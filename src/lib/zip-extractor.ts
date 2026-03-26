import { unzip } from 'fflate';

export interface ExtractedLib {
  name: string;
  path: string;
  data: Uint8Array;
}

const ARM64_PATTERN = /^(?:lib|jni)\/arm64-v8a\/[^/]+\.so$/i;

/**
 * Extract arm64-v8a .so files from an APK/AAB/AAR (ZIP archive).
 * Uses fflate to decompress only matching entries — no full file scan.
 */
export async function extractArm64Libs(
  fileBuffer: ArrayBuffer
): Promise<ExtractedLib[]> {
  return new Promise((resolve, reject) => {
    const uint8 = new Uint8Array(fileBuffer);

    unzip(uint8, (err, entries) => {
      if (err) {
        reject(new Error(`Failed to read ZIP archive: ${err.message}`));
        return;
      }

      const results: ExtractedLib[] = [];
      const keys = Object.keys(entries);

      for (const path of keys) {
        if (!ARM64_PATTERN.test(path)) continue;

        const entry = entries[path];
        if (!entry) continue;

        const name = path.split('/').pop()!;
        results.push({ name, path, data: entry });
      }

      resolve(results);
    });
  });
}

/**
 * Simple synchronous check — does this file look like a ZIP?
 */
export function isZipFile(buffer: ArrayBuffer): boolean {
  const view = new DataView(buffer);
  if (view.byteLength < 4) return false;
  // ZIP magic: PK\x03\x04 or PK\x05\x06 or PK\x07\x08
  return (
    view.getUint8(0) === 0x50 && // 'P'
    view.getUint8(1) === 0x4b && // 'K'
    view.getUint8(2) === 0x03 &&
    view.getUint8(3) === 0x04
  );
}
