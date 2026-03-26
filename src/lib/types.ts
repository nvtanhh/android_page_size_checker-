// ELF Types

export interface ElfHeader {
  magic: string;
  class: 1 | 2;
  machine: number;
  e_phoff: bigint;
  e_phentsize: number;
  e_phnum: number;
  e_shoff: bigint;
  e_shentsize: number;
  e_shstrndx: number;
  e_shnum: number;
}

export interface ProgramHeader {
  p_type: number;
  p_flags: number;
  p_offset: bigint;
  p_vaddr: bigint;
  p_paddr: bigint;
  p_filesz: bigint;
  p_memsz: bigint;
  p_align: bigint;
}

export interface SectionHeader {
  sh_name: number;
  sh_type: number;
  sh_addr: bigint;
  sh_offset: bigint;
  sh_size: bigint;
  sh_link: number;
  sh_info: number;
}

// Analysis result types

export interface SegmentCheck {
  segmentIndex: number;
  p_vaddr: string;
  p_offset: string;
  p_align: string;
  p_alignOk: boolean;
  vaddrAligned: boolean;
  offsetAligned: boolean;
  congruent: boolean;
}

export type OverallStatus = 'pass' | 'fail' | 'warn';

export interface ElfAnalysisResult {
  fileName: string;
  filePath: string;
  fileSize: number;
  machineType: number;
  isArm64: boolean;
  segments: ProgramHeader[];
  segmentChecks: SegmentCheck[];
  hasGnuProperty: boolean;
  overallStatus: OverallStatus;
  errorMessage?: string;
}

// App state types

export type AnalysisStatus = 'idle' | 'extracting' | 'parsing' | 'done' | 'error';

export interface AnalysisState {
  status: AnalysisStatus;
  currentFile: string;
  progress: number;
  results: ElfAnalysisResult[];
  errorMessage?: string;
}
