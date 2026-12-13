# MKV Studio — MKVToolNix for Android

A native **Material 3 Expressive** Android application powered by full **MKVToolNix** CLI engines (`mkvmerge`, `mkvextract`, `mkvpropedit`, `mkvinfo`), ready to compile into installable APKs via **GitHub Actions**.

## Included MKVToolNix Capabilities

- **Multiplexer (`mkvmerge`)**: Combine video, audio, and subtitle files (MKV, WebM, MP4, SRT, ASS, PGS, FLAC, Opus, AAC, AC-3, DTS); reorder tracks; edit names, BCP-47 languages, Default/Forced/Enabled/Commentary/Hearing-Impaired flags; set A/V delay & stretch; configure compression, display dimensions, attachments, and splitting (size, duration, timestamps, chapters).
- **Extractor (`mkvextract`)**: Demux individual video, audio, and subtitle streams into native formats (`.h264`, `.hevc`, `.ivf`, `.aac`, `.flac`, `.opus`, `.srt`, `.ass`, `.sup`), plus attachments (fonts/cover art), chapters (XML or OGM), tags, cuesheets, and timestamps v2.
- **In-Place Header Editor (`mkvpropedit`)**: Instantly modify container title, date, track names, languages, and track flags without remuxing gigabytes of video data.
- **Chapter Editor**: Create, edit, and serialize standard Matroska XML chapter editions and write them directly into containers.
- **Container Inspector (`mkvmerge -J` / `mkvinfo`)**: Inspect Matroska segment properties, codec IDs, attachments, and EBML tree structure.
- **Foreground Job Queue**: Run long-running jobs safely in the background with live progress notifications, cancellation, and full stdout/stderr command logs.

## Build the APK with GitHub Actions (Zero Local SDK Needed)

1. Unzip this package and push it to a new GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial MKV Studio Android package"
   git branch -M main
   git remote add origin https://github.com/<your-username>/mkv-studio.git
   git push -u origin main
   ```
2. Open the **Actions** tab in your GitHub repository.
3. The **Build MKV Studio Android APK** workflow automatically:
   - Fetches Android-native MKVToolNix binaries (`arm64-v8a`) into `app/src/main/jniLibs/` as W^X-compliant `libmkv*.so` executables.
   - Compiles the Kotlin + Jetpack Compose Material 3 Expressive APK using Gradle 8.11.1.
   - Uploads ready-to-install Debug & Release APKs under **Workflow Artifacts**.

### Optional: Automatic Release Signing

To sign release APKs automatically in GitHub Actions, add these four repository secrets under **Settings → Secrets and variables → Actions**:
- `ANDROID_KEYSTORE_BASE64`: Base64-encoded `.jks` keystore (`base64 -w0 release.jks`)
- `ANDROID_KEYSTORE_PASSWORD`: Keystore password
- `ANDROID_KEY_ALIAS`: Key alias name
- `ANDROID_KEY_PASSWORD`: Key password

Push a tag like `git tag v1.6.0 && git push origin v1.6.0` to automatically publish a GitHub Release with attached APKs.
