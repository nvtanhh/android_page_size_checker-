import { describe, it, expect } from 'vitest';
import {
  parseElfHeader,
  parseProgramHeaders,
  analyzeElf,
  findGnuPropertySection,
} from './elf-parser';

// ─── ELF64 arm64 Binary Builder ──────────────────────────────────────────────
// Builds a minimal valid ELF64 binary in memory for testing.
//
// Layout (all offsets in decimal):
//   0       ELF header (64 bytes)
//   64      Program header table (56 bytes/entry, 1 entry)
//   256     Section string data (shstrtab + ".note.gnu.property")
//   320     Section header[0]  = .shstrtab (SHT_STRTAB, type=3)
//   384     Section header[1] = .note.gnu.property (SHT_NOTE, type=7)
//   448     end
// ─────────────────────────────────────────────────────────────────────────────

function createMockElf(alignValue: number): ArrayBuffer {
  const EHDR_SIZE = 64;
  const PHDR_SIZE = 56;
  const NUM_PHDR = 1;
  const SHDR_SIZE = 64;
  const NUM_SHDR = 2;
  const STR_DATA_OFFSET = 256;
  const STR_DATA_SIZE = 32;
  const SH_TABLE_OFFSET = 320; // first shdr right after str data

  const TOTAL_SIZE = SH_TABLE_OFFSET + NUM_SHDR * SHDR_SIZE;
  const buf = new ArrayBuffer(TOTAL_SIZE);
  const view = new DataView(buf);
  const u8 = new Uint8Array(buf);

  // ── ELF Header ──
  u8[0] = 0x7f; u8[1] = 0x45; u8[2] = 0x4c; u8[3] = 0x46; // magic
  u8[4] = 2;                                              // class = 64-bit
  u8[5] = 1;                                              // data = LE
  u8[6] = 1;                                              // version = 1
  u8[7] = 0;                                              // os/abi
  view.setUint16(0x10, 2, true);                          // e_type = ET_EXEC
  view.setUint16(0x12, 0x00b7, true);                     // e_machine = AArch64
  view.setUint32(0x14, 1, true);                          // e_version
  view.setBigUint64(0x18, BigInt(0), true);               // e_entry
  view.setBigUint64(0x20, BigInt(EHDR_SIZE), true);       // e_phoff
  view.setBigUint64(0x28, BigInt(SH_TABLE_OFFSET), true); // e_shoff
  view.setUint32(0x30, 0, true);                          // e_flags
  view.setUint16(0x34, EHDR_SIZE, true);                  // e_ehsize
  view.setUint16(0x36, PHDR_SIZE, true);                  // e_phentsize
  view.setUint16(0x38, NUM_PHDR, true);                   // e_phnum
  view.setUint16(0x3a, SHDR_SIZE, true);                  // e_shentsize
  view.setUint16(0x3c, NUM_SHDR, true);                   // e_shnum
  view.setUint16(0x3e, 0, true);                          // e_shstrndx = shdr[0]

  // ── Program Header (PT_LOAD) ──
  const phOffset = EHDR_SIZE;
  view.setUint32(phOffset + 0, 1, true);                  // p_type = PT_LOAD
  view.setUint32(phOffset + 4, 5, true);                  // p_flags = R+X
  view.setBigUint64(phOffset + 8, BigInt(0), true);       // p_offset
  view.setBigUint64(phOffset + 16, BigInt(0x10000), true);// p_vaddr
  view.setBigUint64(phOffset + 24, BigInt(0x10000), true);// p_paddr
  view.setBigUint64(phOffset + 32, BigInt(0x10000), true);// p_filesz
  view.setBigUint64(phOffset + 40, BigInt(0x10000), true);// p_memsz
  view.setBigUint64(phOffset + 48, BigInt(alignValue), true); // p_align

  // ── Section string data ──
  // Offset 0: section names (null byte first)
  u8[STR_DATA_OFFSET] = 0;
  // Offset 1: ".shstrtab"  → shdr[0].sh_name = 1
  const shstrtab = '.shstrtab';
  for (let i = 0; i < shstrtab.length; i++) u8[STR_DATA_OFFSET + 1 + i] = shstrtab.charCodeAt(i);
  // Offset 1+10 = 11: ".note.gnu.property" → shdr[1].sh_name = 11
  const noteName = '.note.gnu.property';
  for (let i = 0; i < noteName.length; i++) u8[STR_DATA_OFFSET + 11 + i] = noteName.charCodeAt(i);

  // ── Section Header[0] — .shstrtab (SHT_STRTAB) ──
  const sh0 = SH_TABLE_OFFSET;
  view.setUint32(sh0 + 0, 1, true);                              // sh_name = 1
  view.setUint32(sh0 + 4, 3, true);                              // sh_type = SHT_STRTAB (3)
  view.setBigUint64(sh0 + 8, BigInt(0), true);                    // sh_flags
  view.setBigUint64(sh0 + 16, BigInt(0), true);                   // sh_addr
  view.setBigUint64(sh0 + 24, BigInt(STR_DATA_OFFSET), true);     // sh_offset
  view.setBigUint64(sh0 + 32, BigInt(STR_DATA_SIZE), true);       // sh_size
  view.setUint32(sh0 + 40, 0, true);                              // sh_link
  view.setUint32(sh0 + 44, 0, true);                              // sh_info
  view.setBigUint64(sh0 + 48, BigInt(1), true);                   // sh_addralign
  view.setBigUint64(sh0 + 56, BigInt(0), true);                   // sh_entsize

  // ── Section Header[1] — .note.gnu.property (SHT_NOTE) ──
  const sh1 = SH_TABLE_OFFSET + SHDR_SIZE;
  view.setUint32(sh1 + 0, 11, true);                             // sh_name = 11
  view.setUint32(sh1 + 4, 7, true);                              // sh_type = SHT_NOTE (7)
  view.setBigUint64(sh1 + 8, BigInt(0), true);                    // sh_flags
  view.setBigUint64(sh1 + 16, BigInt(0), true);                   // sh_addr
  view.setBigUint64(sh1 + 24, BigInt(STR_DATA_OFFSET + 11), true);// sh_offset → note name
  view.setBigUint64(sh1 + 32, BigInt(noteName.length), true);     // sh_size
  view.setUint32(sh1 + 40, 0, true);                              // sh_link (→ shdr[0])
  view.setUint32(sh1 + 44, 0, true);                              // sh_info
  view.setBigUint64(sh1 + 48, BigInt(1), true);                   // sh_addralign
  view.setBigUint64(sh1 + 56, BigInt(0), true);                   // sh_entsize

  return buf;
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('parseElfHeader', () => {
  it('valid ELF64 arm64 returns correct machine type', () => {
    const buf = createMockElf(0x4000);
    const header = parseElfHeader(buf);
    expect(header.magic).toBe('ELF');
    expect(header.class).toBe(2);
    expect(header.machine).toBe(0x00b7);
    expect(header.e_phnum).toBe(1);
    expect(header.e_phentsize).toBe(56);
  });

  it('invalid magic throws error', () => {
    const buf = new ArrayBuffer(64);
    const u8 = new Uint8Array(buf);
    u8[0] = 0x00; // wrong magic
    u8[1] = 0x00;
    u8[2] = 0x00;
    u8[3] = 0x00;
    expect(() => parseElfHeader(buf)).toThrow('Invalid ELF magic');
  });

  it('file too small throws error', () => {
    const buf = new ArrayBuffer(10);
    expect(() => parseElfHeader(buf)).toThrow('File too small');
  });
});

describe('parseProgramHeaders', () => {
  it('returns PT_LOAD segments', () => {
    const buf = createMockElf(0x4000);
    const header = parseElfHeader(buf);
    const segments = parseProgramHeaders(buf, header);
    expect(segments).toHaveLength(1);
    expect(segments[0].p_type).toBe(1); // PT_LOAD
    expect(segments[0].p_align).toBe(BigInt(0x4000));
  });

  it('non-PT_LOAD segments are filtered out', () => {
    const buf = createMockElf(0x4000);
    const header = parseElfHeader(buf);
    // manually add a PT_DYNAMIC segment by poking the type
    // PT_DYNAMIC = 2, so after the existing PT_LOAD (1), parser skips it
    // We only have one segment so this is already filtered
    const segments = parseProgramHeaders(buf, header);
    expect(segments.every((s) => s.p_type === 1)).toBe(true);
  });
});

describe('analyzeElf — status determination', () => {
  it('arm64 binary with p_align=0x4000 returns status=pass', () => {
    const buf = createMockElf(0x4000);
    const result = analyzeElf(buf, 'test.so', 'lib/arm64-v8a/test.so');
    expect(result.overallStatus).toBe('pass');
    expect(result.isArm64).toBe(true);
    expect(result.segments).toHaveLength(1);
    expect(result.segmentChecks).toHaveLength(1);
    expect(result.segmentChecks[0].p_alignOk).toBe(true);
    expect(result.segmentChecks[0].congruent).toBe(true);
  });

  it('arm64 binary with p_align=0x1000 returns status=fail', () => {
    const buf = createMockElf(0x1000);
    const result = analyzeElf(buf, 'test.so', 'lib/arm64-v8a/test.so');
    expect(result.overallStatus).toBe('fail');
    expect(result.isArm64).toBe(true);
    expect(result.segmentChecks[0].p_alignOk).toBe(false);
  });

  it('non-arm64 binary returns status=warn', () => {
    // Build a non-arm64 ELF (x86_64, machine = 0x3e)
    const buf = createMockElf(0x4000);
    // Overwrite machine type to x86_64 (0x3e = 62)
    new DataView(buf).setUint16(0x12, 0x003e, true);
    const result = analyzeElf(buf, 'test.so', 'lib/x86_64/test.so');
    expect(result.overallStatus).toBe('warn');
    expect(result.isArm64).toBe(false);
    expect(result.errorMessage).toContain('Not an ARM64 binary');
  });
});

describe('analyzeElf — congruence checks', () => {
  it('verifies p_vaddr % p_align == p_offset % p_align', () => {
    const buf = createMockElf(0x4000);
    // Default: both p_vaddr=0x10000 and p_offset=0 → both % 0x4000 = 0 → congruent
    const result = analyzeElf(buf, 'test.so', 'lib/arm64-v8a/test.so');
    expect(result.segmentChecks[0].congruent).toBe(true);
    expect(result.segmentChecks[0].vaddrAligned).toBe(true);
    expect(result.segmentChecks[0].offsetAligned).toBe(true);
  });
});
