# Android 16KB Page Size Checker

Validate APK, AAB, AAR, and `.so` files for Android 15+ **16 KB page size compatibility** — directly in your browser.

## Features

- **100% client-side** — files never leave your device
- **Supports APK, AAB, AAR, and .so** files
- **arm64-v8a** ELF binary analysis
- **PT_LOAD segment checks**: p_align ≥ 0x4000, p_vaddr alignment, p_offset alignment, congruence
- **.note.gnu.property** section detection (BTI/PAC awareness)
- **Detailed ELF segment table** with pass/fail/warn per segment
- **Developer fix recommendations** when alignment issues are found
- Dark GitHub Primer theme

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Run tests
npm test
```

## Deploy

### Vercel (recommended)

```bash
npx vercel --prod
```

Or connect your GitHub repo to Vercel for automatic deployments.

### Cloudflare Pages

```bash
npm run build
# Upload the `dist/` folder to Cloudflare Pages
```

## How It Works

1. Drop or select an APK/AAB/AAR/.so file
2. Click **Analyze File**
3. View results per `.so` library:
   - **PASS** — 16 KB aligned, ready for Android 15+ devices
   - **FAIL** — misaligned, will crash on 16 KB page devices
   - **WARN** — aligned but missing `.note.gnu.property` section

## 16 KB Alignment Requirements

For Android 15+ devices with 16 KB page size:

| Check | Requirement |
|---|---|
| `p_align` | `≥ 0x4000` (16384) |
| `p_vaddr % p_align` | `== 0` |
| `p_offset % p_align` | `== 0` |
| **Congruence** | `p_vaddr % p_align == p_offset % p_align` |

## Fixes

If your libraries fail alignment checks:

1. **Update NDK** to r27 or later (enables 16 KB alignment by default)
2. **CMake**: add `-Wl,-z,max-page-size=16384` to linker flags
3. **Gradle**: set `android.native.buildOutput=binary`
4. Rebuild and re-upload to Play Console

## Tech Stack

- React 19 + TypeScript (strict mode)
- Vite 6
- Tailwind CSS v4
- `fflate` — browser ZIP extraction
- Pure TypeScript ELF64 parser (no WASM)

## License

MIT
