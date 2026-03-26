import { analyzeElf } from './elf-parser';
import { extractArm64Libs } from './zip-extractor';
import type { ElfAnalysisResult } from './types';

const APK_TYPES = ['.apk', '.aab', '.aar'];

function getFileType(fileName: string): 'apk' | 'direct-so' | 'unknown' {
  const lower = fileName.toLowerCase();
  if (APK_TYPES.some((t) => lower.endsWith(t))) return 'apk';
  if (lower.endsWith('.so')) return 'direct-so';
  return 'unknown';
}

/**
 * Orchestrate the full analysis: extract ZIP → parse ELF → check 16KB.
 */
export async function checkFile(
  file: File,
  onProgress: (currentFile: string, progress: number) => void
): Promise<ElfAnalysisResult[]> {
  const fileType = getFileType(file.name);
  const results: ElfAnalysisResult[] = [];

  if (fileType === 'unknown') {
    onProgress(`Unsupported file type`, 100);
    return [
      {
        fileName: file.name,
        filePath: '',
        fileSize: file.size,
        machineType: 0,
        isArm64: false,
        segments: [],
        segmentChecks: [],
        hasGnuProperty: false,
        overallStatus: 'fail',
        errorMessage: `Unsupported file type. Please upload an APK, AAB, AAR, or .so file.`,
      },
    ];
  }

  if (fileType === 'direct-so') {
    onProgress(`Analyzing ${file.name}`, 20);
    const buffer = await file.arrayBuffer();
    onProgress(`Parsing ELF headers...`, 60);
    const result = analyzeElf(buffer, file.name, file.name);
    onProgress(`Done`, 100);
    return [result];
  }

  // APK/AAB/AAR — extract .so first
  onProgress(`Reading archive...`, 10);
  const buffer = await file.arrayBuffer();

  onProgress(`Extracting arm64-v8a libraries...`, 30);
  const libs = await extractArm64Libs(buffer);

  if (libs.length === 0) {
    onProgress(`No arm64-v8a libraries found`, 100);
    return [
      {
        fileName: file.name,
        filePath: '',
        fileSize: file.size,
        machineType: 0,
        isArm64: false,
        segments: [],
        segmentChecks: [],
        hasGnuProperty: false,
        overallStatus: 'warn',
        errorMessage:
          'No arm64-v8a .so libraries found in this archive. Only arm64-v8a is checked.',
      },
    ];
  }

  for (let i = 0; i < libs.length; i++) {
    const lib = libs[i];
    onProgress(`Analyzing ${lib.name} (${i + 1}/${libs.length})`, 40 + Math.round((i / libs.length) * 60));
    const result = analyzeElf(lib.data.buffer, lib.name, lib.path);
    results.push(result);
  }

  onProgress(`Analysis complete`, 100);
  return results;
}
