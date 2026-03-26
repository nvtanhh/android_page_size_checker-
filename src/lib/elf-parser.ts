import type { ElfHeader, ProgramHeader, SectionHeader, SegmentCheck, ElfAnalysisResult } from './types';

// ─── Constants ───────────────────────────────────────────────────────────────

const ELF_MAGIC = [0x7f, 0x45, 0x4c, 0x46]; // \x7F ELF
const ELFCLASS64 = 2;
const EM_AARCH64 = 0x00b7; // 183 — ARM64 machine type
const PT_LOAD = 1;
const SHN_NOTE = 7;
const PAGE_SIZE_16KB = BigInt(0x4000); // 16384

// ─── Helpers ────────────────────────────────────────────────────────────────

function readUint32LE(dataView: DataView, offset: number): number {
  return dataView.getUint32(offset, true); // little-endian
}

function readBigUint64LE(dataView: DataView, offset: number): bigint {
  // Manual implementation to avoid BigInt compatibility issues
  const lo = dataView.getUint32(offset, true);
  const hi = dataView.getUint32(offset + 4, true);
  return BigInt(lo) + (BigInt(hi) << BigInt(32));
}

function hexPad(value: bigint, width: number = 8): string {
  return '0x' + value.toString(16).toUpperCase().padStart(width, '0');
}

// ─── Validation ─────────────────────────────────────────────────────────────

function validateMagic(dataView: DataView): boolean {
  for (let i = 0; i < 4; i++) {
    if (dataView.getUint8(i) !== ELF_MAGIC[i]) return false;
  }
  return true;
}

// ─── ELF Header Parsing ────────────────────────────────────────────────────

/**
 * Parse ELF64 header from an ArrayBuffer.
 * Throws on invalid/unexpected data.
 */
export function parseElfHeader(buffer: ArrayBuffer): ElfHeader {
  const view = new DataView(buffer);

  if (view.byteLength < 64) {
    throw new Error('File too small to be a valid ELF');
  }

  if (!validateMagic(view)) {
    throw new Error('Invalid ELF magic — not a valid ELF file');
  }

  const elfClass = view.getUint8(4) as 1 | 2;
  if (elfClass !== ELFCLASS64) {
    throw new Error(`Unsupported ELF class: ${elfClass} (only 64-bit supported)`);
  }

  const machine = view.getUint16(18, true); // e_machine

  const e_phoff = readBigUint64LE(view, 0x20);
  const e_phentsize = view.getUint16(0x36, true);
  const e_phnum = view.getUint16(0x38, true);
  const e_shoff = readBigUint64LE(view, 0x28);
  const e_shentsize = view.getUint16(0x3a, true);
  const e_shnum = view.getUint16(0x3c, true);
  const e_shstrndx = view.getUint16(0x3e, true);

  return {
    magic: 'ELF',
    class: elfClass,
    machine,
    e_phoff,
    e_phentsize,
    e_phnum,
    e_shoff,
    e_shentsize,
    e_shstrndx,
    e_shnum,
  };
}

// ─── Program Header Parsing ────────────────────────────────────────────────

/**
 * Parse all PT_LOAD program headers from an ELF binary.
 */
export function parseProgramHeaders(buffer: ArrayBuffer, header: ElfHeader): ProgramHeader[] {
  const view = new DataView(buffer);
  const results: ProgramHeader[] = [];

  for (let i = 0; i < header.e_phnum; i++) {
    const offset = Number(header.e_phoff) + i * header.e_phentsize;

    if (offset + 56 > view.byteLength) break; // Safety guard

    const p_type = view.getUint32(offset, true);
    if (p_type !== PT_LOAD) continue;

    const p_flags = view.getUint32(offset + 4, true);
    const p_offset = readBigUint64LE(view, offset + 8);
    const p_vaddr = readBigUint64LE(view, offset + 16);
    const p_paddr = readBigUint64LE(view, offset + 24);
    const p_filesz = readBigUint64LE(view, offset + 32);
    const p_memsz = readBigUint64LE(view, offset + 40);
    const p_align = readBigUint64LE(view, offset + 48);

    results.push({ p_type, p_flags, p_offset, p_vaddr, p_paddr, p_filesz, p_memsz, p_align });
  }

  return results;
}

// ─── Section Header Parsing ────────────────────────────────────────────────

function parseSectionHeaders(buffer: ArrayBuffer, header: ElfHeader): SectionHeader[] {
  const view = new DataView(buffer);
  const results: SectionHeader[] = [];

  for (let i = 0; i < header.e_shnum; i++) {
    const offset = Number(header.e_shoff) + i * header.e_shentsize;

    if (offset + 64 > view.byteLength) break;

    const sh_name = view.getUint32(offset, true);
    const sh_type = view.getUint32(offset + 4, true);
    const sh_flags = readBigUint64LE(view, offset + 8);
    const sh_addr = readBigUint64LE(view, offset + 16);
    const sh_offset = readBigUint64LE(view, offset + 24);
    const sh_size = readBigUint64LE(view, offset + 32);
    const sh_link = view.getUint32(offset + 40, true);
    const sh_info = view.getUint32(offset + 44, true);

    results.push({ sh_name, sh_type, sh_addr, sh_offset, sh_size, sh_link, sh_info });
  }

  return results;
}

// ─── GNU Property Check ────────────────────────────────────────────────────

/**
 * Check if the ELF binary has a .note.gnu.property section.
 * This signals ARM64 BTI/PAC readiness.
 */
export function findGnuPropertySection(buffer: ArrayBuffer, header: ElfHeader): boolean {
  const view = new DataView(buffer);

  // Get string table section header
  if (header.e_shstrndx >= header.e_shnum) return false;
  const strTabOffset = Number(header.e_shoff) + header.e_shstrndx * header.e_shentsize;
  if (strTabOffset + 64 > view.byteLength) return false;

  const strTab = parseSectionHeaders(buffer, header)[header.e_shstrndx];
  if (!strTab) return false;

  // Iterate sections looking for type == SHN_NOTE
  const sections = parseSectionHeaders(buffer, header);

  for (let i = 0; i < sections.length; i++) {
    const sh = sections[i];
    if (sh.sh_type !== SHN_NOTE) continue;
    if (sh.sh_offset === BigInt(0) || sh.sh_size === BigInt(0)) continue;

    // Read section name from string table
    const nameOffset = Number(strTab.sh_offset) + sh.sh_name;
    const strTabEnd = Number(strTab.sh_offset) + Number(strTab.sh_size);
    if (nameOffset >= strTabEnd) continue;

    const nameBytes: number[] = [];
    let pos = nameOffset;
    while (pos < strTabEnd) {
      const byte = view.getUint8(pos);
      if (byte === 0) break;
      nameBytes.push(byte);
      pos++;
    }

    const name = String.fromCharCode(...nameBytes);
    if (name === '.note.gnu.property') return true;
  }

  return false;
}

// ─── Segment Checks ─────────────────────────────────────────────────────────

/**
 * Run all 16KB page compatibility checks on PT_LOAD segments.
 */
function checkSegments(segments: ProgramHeader[]): SegmentCheck[] {
  return segments.map((seg, index) => {
    const p_align = seg.p_align;
    const p_alignOk = p_align >= PAGE_SIZE_16KB;
    const vaddrAligned = p_align === BigInt(0) || seg.p_vaddr % p_align === BigInt(0);
    const offsetAligned = p_align === BigInt(0) || seg.p_offset % p_align === BigInt(0);
    const congruent =
      p_align === BigInt(0) ||
      (seg.p_vaddr % p_align === seg.p_offset % p_align);

    return {
      segmentIndex: index,
      p_vaddr: hexPad(seg.p_vaddr),
      p_offset: hexPad(seg.p_offset),
      p_align: hexPad(p_align),
      p_alignOk,
      vaddrAligned,
      offsetAligned,
      congruent,
    };
  });
}

// ─── Main Analyzer ─────────────────────────────────────────────────────────

/**
 * Full ELF analysis: parse header, check segments, check GNU property.
 * Returns ElfAnalysisResult with overall pass/fail/warn status.
 */
export function analyzeElf(
  buffer: ArrayBuffer,
  fileName: string,
  filePath: string
): ElfAnalysisResult {
  let header: ElfHeader;
  try {
    header = parseElfHeader(buffer);
  } catch (err) {
    return {
      fileName,
      filePath,
      fileSize: buffer.byteLength,
      machineType: 0,
      isArm64: false,
      segments: [],
      segmentChecks: [],
      hasGnuProperty: false,
      overallStatus: 'fail',
      errorMessage: err instanceof Error ? err.message : 'Failed to parse ELF header',
    };
  }

  const isArm64 = header.machine === EM_AARCH64;

  if (!isArm64) {
    return {
      fileName,
      filePath,
      fileSize: buffer.byteLength,
      machineType: header.machine,
      isArm64: false,
      segments: [],
      segmentChecks: [],
      hasGnuProperty: false,
      overallStatus: 'warn',
      errorMessage: `Not an ARM64 binary (machine type: 0x${header.machine.toString(16).toUpperCase()}). Only arm64-v8a is checked.`,
    };
  }

  const segments = parseProgramHeaders(buffer, header);

  if (segments.length === 0) {
    return {
      fileName,
      filePath,
      fileSize: buffer.byteLength,
      machineType: header.machine,
      isArm64: true,
      segments: [],
      segmentChecks: [],
      hasGnuProperty: false,
      overallStatus: 'fail',
      errorMessage: 'No PT_LOAD segments found — cannot verify alignment',
    };
  }

  const segmentChecks = checkSegments(segments);
  const hasGnuProperty = findGnuPropertySection(buffer, header);

  // Overall: fail if any segment fails alignment checks
  const allChecksPass = segmentChecks.every(
    (c) => c.p_alignOk && c.vaddrAligned && c.offsetAligned && c.congruent
  );

  let overallStatus: 'pass' | 'fail' | 'warn' = 'pass';
  if (!allChecksPass) {
    overallStatus = 'fail';
  } else if (!hasGnuProperty) {
    overallStatus = 'warn';
  }

  return {
    fileName,
    filePath,
    fileSize: buffer.byteLength,
    machineType: header.machine,
    isArm64: true,
    segments,
    segmentChecks,
    hasGnuProperty,
    overallStatus,
  };
}
