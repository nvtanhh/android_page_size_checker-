export const PAGE_SIZE_16KB = 0x4000;
export const MACHINE_AARCH64 = 0x00b7;

export const ACCEPT_EXTENSIONS = ['.apk', '.aab', '.aar', '.so'];

export const ACCEPT_MIME = [
  'application/vnd.android.package-archive',
  'application/zip',
  'application/x-zip-compressed',
  'application/octet-stream',
];

export interface Recommendation {
  title: string;
  body: string;
  code: string | null;
}

export const RECOMMENDATIONS: Recommendation[] = [
  {
    title: 'Update Android NDK',
    body: 'Use NDK r27 or later — enables 16 KB alignment by default for arm64-v8a.',
    code: 'android { ndkVersion = "27.0.12077973" }',
  },
  {
    title: 'CMake Linker Flag',
    body: 'Add the max-page-size linker flag to your library target to enforce 16 KB alignment.',
    code: 'target_link_options(your_library PRIVATE -Wl,-z,max-page-size=16384)',
  },
  {
    title: 'Gradle Configuration',
    body: 'Enable flexible page sizes in your Gradle build for cross-device compatibility.',
    code: 'arguments "-DANDROID_SUPPORT_FLEXIBLE_PAGE_SIZES=ON"',
  },
  {
    title: 'Rebuild & Re-upload',
    body: 'After fixing, rebuild .so files in CI and re-upload your APK/AAB to Play Console.',
    code: null,
  },
];
