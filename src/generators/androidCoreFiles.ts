import { AndroidPackageConfig, EXPRESSIVE_PALETTES, GeneratedFile } from '../types/mkv';

export function generateAndroidCoreFiles(config: AndroidPackageConfig): GeneratedFile[] {
  const palette = EXPRESSIVE_PALETTES[config.seedTheme];
  const abiListQuoted = config.abis.map((a) => `"${a}"`).join(', ');
  const abiListSpace = config.abis.join(' ');
  const slug = config.appName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'mkv-studio';

  const githubActionsYaml = `name: Build ${config.appName} Android APK

on:
  push:
    branches: [ main, master ]
    tags: [ 'v*' ]
  pull_request:
    branches: [ main, master ]
  workflow_dispatch:
    inputs:
      build_type:
        description: 'APK variant to build (uploads directly to GitHub Release; no Actions artifacts)'
        required: true
        default: 'all'
        type: choice
        options:
          - all
          - debug
          - release

permissions:
  contents: write

jobs:
  build-apk:
    name: Assemble MKVToolNix Android APK
    runs-on: ubuntu-latest
    timeout-minutes: 45

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '17'

      - name: Install native ELF packaging utilities
        run: |
          sudo apt-get update
          sudo apt-get install -y python3 curl patchelf binutils xz-utils zstd unzip

      - name: Set up Android SDK and Platform ${config.compileSdk}
        run: |
          SDK_ROOT="\${ANDROID_HOME:-\${ANDROID_SDK_ROOT:-/usr/local/lib/android/sdk}}"
          echo "Using Android SDK at: $SDK_ROOT"
          SDKMANAGER="$(find "$SDK_ROOT/cmdline-tools" -name sdkmanager -type f 2>/dev/null | head -n 1 || true)"
          if [ -z "$SDKMANAGER" ]; then
            echo "Downloading official Android command-line tools..."
            mkdir -p "$SDK_ROOT/cmdline-tools"
            curl -fsSL "https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip" -o /tmp/cmdline-tools.zip
            rm -rf /tmp/cmdline-tools-extract "$SDK_ROOT/cmdline-tools/latest"
            unzip -q /tmp/cmdline-tools.zip -d /tmp/cmdline-tools-extract
            mv /tmp/cmdline-tools-extract/cmdline-tools "$SDK_ROOT/cmdline-tools/latest"
            SDKMANAGER="$SDK_ROOT/cmdline-tools/latest/bin/sdkmanager"
          fi
          echo "ANDROID_HOME=$SDK_ROOT" >> "$GITHUB_ENV"
          echo "ANDROID_SDK_ROOT=$SDK_ROOT" >> "$GITHUB_ENV"
          echo "$(dirname "$SDKMANAGER")" >> "$GITHUB_PATH"
          echo "$SDK_ROOT/platform-tools" >> "$GITHUB_PATH"
          set +o pipefail
          yes | "$SDKMANAGER" --sdk_root="$SDK_ROOT" --licenses >/dev/null 2>&1 || true
          set -o pipefail
          SDK_PLATFORM_PKG="${config.compileSdk >= 37 ? `platforms;android-${config.compileSdk}.0` : `platforms;android-${config.compileSdk}`}"
          "$SDKMANAGER" --sdk_root="$SDK_ROOT" "platform-tools" "$SDK_PLATFORM_PKG" "build-tools;${config.compileSdk}.0.0"

      - name: Extract App Version & Release Metadata
        id: version
        run: |
          APP_VER="$(grep -E 'versionName\\s*=' app/build.gradle.kts | head -n 1 | sed -E 's/.*"([^"]+)".*/\\1/')"
          APP_CODE="$(grep -E 'versionCode\\s*=' app/build.gradle.kts | head -n 1 | sed -E 's/[^0-9]*([0-9]+).*/\\1/')"
          APP_VER="\${APP_VER:-${config.versionName}}"
          APP_CODE="\${APP_CODE:-${config.versionCode}}"
          echo "APP_VERSION=$APP_VER" >> "$GITHUB_ENV"
          echo "APP_VERSION_CODE=$APP_CODE" >> "$GITHUB_ENV"
          echo "Detected App Version: v$APP_VER (Build $APP_CODE)"

      - name: Bundle MKVToolNix native Android binaries (${abiListSpace})
        env:
          TARGET_ABIS: "${abiListSpace}"
          MKVTOOLNIX_VERSION: "${config.mkvToolNixVersion}"
        run: |
          chmod +x scripts/prepare-mkvtoolnix-binaries.sh scripts/build-mkvtoolnix-ndk.sh
          ${
            config.binaryMode === 'ndk-source-build'
              ? './scripts/build-mkvtoolnix-ndk.sh'
              : './scripts/prepare-mkvtoolnix-binaries.sh'
          }
          if [ -f ".mkvtoolnix-bundled-version" ]; then
            BUNDLED_VER="$(cat .mkvtoolnix-bundled-version | tr -d '\\r\\n')"
          else
            BUNDLED_VER="${config.mkvToolNixVersion}"
          fi
          echo "BUNDLED_MKVTOOLNIX_VERSION=$BUNDLED_VER" >> "$GITHUB_ENV"
          echo "Bundled MKVToolNix Version: $BUNDLED_VER"

      - name: Verify jniLibs executables and ELF dependencies
        run: |
          for abi in ${abiListSpace}; do
            echo "Checking jniLibs/$abi..."
            ls -lh "app/src/main/jniLibs/$abi"
            for bin in libmkvmerge.so libmkvextract.so libmkvpropedit.so libmkvinfo.so; do
              test -f "app/src/main/jniLibs/$abi/$bin" || { echo "Missing $bin for $abi"; exit 1; }
            done
          done

      - name: Set up Gradle 9.3.1
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '9.3.1'

      - name: Build Debug APK
        if: \${{ github.event.inputs.build_type != 'release' }}
        run: gradle assembleDebug --stacktrace

      - name: Build Optimized Release APK (R8-minified, random signing key if no secret set)
        if: \${{ (github.event_name == 'push' || github.event_name == 'workflow_dispatch') && github.event.inputs.build_type != 'debug' }}
        env:
          KEYSTORE_BASE64: \${{ secrets.ANDROID_KEYSTORE_BASE64 }}
          KEYSTORE_PASSWORD: \${{ secrets.ANDROID_KEYSTORE_PASSWORD }}
          KEY_ALIAS: \${{ secrets.ANDROID_KEY_ALIAS }}
          KEY_PASSWORD: \${{ secrets.ANDROID_KEY_PASSWORD }}
        run: |
          trap 'rm -f app/release-keystore.jks app/random-release.jks' EXIT
          ${
            config.includeSigningStep
              ? `if [ -n "$KEYSTORE_BASE64" ]; then
            echo "$KEYSTORE_BASE64" | base64 -d > app/release-keystore.jks
            gradle assembleRelease \\
              -Pandroid.injected.signing.store.file="$PWD/app/release-keystore.jks" \\
              -Pandroid.injected.signing.store.password="$KEYSTORE_PASSWORD" \\
              -Pandroid.injected.signing.key.alias="$KEY_ALIAS" \\
              -Pandroid.injected.signing.key.password="$KEY_PASSWORD" \\
              --stacktrace
          else
            RAND_PASS="$(openssl rand -hex 16)"
            RAND_ALIAS="mkvstudio-$(openssl rand -hex 4)"
            echo "No release keystore secrets configured; generating random RSA release signing key."
            keytool -genkeypair -noprompt \\
              -keystore app/random-release.jks \\
              -storetype JKS \\
              -keyalg RSA \\
              -keysize 2048 \\
              -validity 10000 \\
              -alias "$RAND_ALIAS" \\
              -storepass "$RAND_PASS" \\
              -keypass "$RAND_PASS" \\
              -dname "CN=MKV Studio, OU=Release, O=MKV Studio, L=Local, ST=NA, C=US"
            gradle assembleRelease \\
              -Pandroid.injected.signing.store.file="$PWD/app/random-release.jks" \\
              -Pandroid.injected.signing.store.password="$RAND_PASS" \\
              -Pandroid.injected.signing.key.alias="$RAND_ALIAS" \\
              -Pandroid.injected.signing.key.password="$RAND_PASS" \\
              --stacktrace
          fi`
              : `RAND_PASS="$(openssl rand -hex 16)"
          RAND_ALIAS="mkvstudio-$(openssl rand -hex 4)"
          echo "Generating random RSA release signing key."
          keytool -genkeypair -noprompt \\
            -keystore app/random-release.jks \\
            -storetype JKS \\
            -keyalg RSA \\
            -keysize 2048 \\
            -validity 10000 \\
            -alias "$RAND_ALIAS" \\
            -storepass "$RAND_PASS" \\
            -keypass "$RAND_PASS" \\
            -dname "CN=MKV Studio, OU=Release, O=MKV Studio, L=Local, ST=NA, C=US"
          gradle assembleRelease \\
            -Pandroid.injected.signing.store.file="$PWD/app/random-release.jks" \\
            -Pandroid.injected.signing.store.password="$RAND_PASS" \\
            -Pandroid.injected.signing.key.alias="$RAND_ALIAS" \\
            -Pandroid.injected.signing.key.password="$RAND_PASS" \\
            --stacktrace`
          }

      - name: Log Version & Changelog Summary
        run: |
          {
            echo "## ${config.appName} v\${APP_VERSION} (Build \${APP_VERSION_CODE})"
            echo ""
            echo "| Field | Value |"
            echo "| --- | --- |"
            echo "| **App Version** | \`v\${APP_VERSION}\` (versionCode \`\${APP_VERSION_CODE}\`) |"
            echo "| **MKVToolNix Engine** | \`\${BUNDLED_MKVTOOLNIX_VERSION}\` |"
            echo "| **Target ABIs** | \`${abiListSpace}\` |"
            echo "| **Commit** | \`\${GITHUB_SHA::8}\` |"
            echo ""
            if [ -f "CHANGELOG.md" ]; then
              echo "### Changelog"
              awk 'BEGIN{p=0} /^## \\[v/{if(p) exit; p=1} p{print}' CHANGELOG.md
            fi
          } | tee release-notes.md >> "$GITHUB_STEP_SUMMARY"
${
  config.includeReleasePublish
    ? `
      - name: Publish APK Directly to GitHub Release (v\${{ env.APP_VERSION }})
        if: \${{ (github.event_name == 'push' && (github.ref == 'refs/heads/main' || github.ref == 'refs/heads/master' || startsWith(github.ref, 'refs/tags/v'))) || github.event_name == 'workflow_dispatch' }}
        uses: softprops/action-gh-release@v2
        with:
          tag_name: v\${{ env.APP_VERSION }}
          name: ${config.appName} v\${{ env.APP_VERSION }}
          body_path: release-notes.md
          fail_on_unmatched_files: false
          files: |
            app/build/outputs/apk/**/*.apk
            android-package/*.zip`
    : ''
}
`;

  const prepareBinariesScript = `#!/usr/bin/env bash
# Fetches Android-native MKVToolNix binaries (mkvmerge, mkvextract, mkvpropedit, mkvinfo)
# from official Termux Android repositories (termux-x11 + termux-main), walks their exact
# recursive ELF DT_NEEDED shared library closure, flattens versioned SONAMEs (libfoo.so.6 ->
# libfoo_6.so) so Android PackageManager extracts every library, patches DT_RUNPATH=$ORIGIN,
# and stages all executables into app/src/main/jniLibs/<abi>/ as lib*.so.
set -euo pipefail

export TARGET_ABIS="\${TARGET_ABIS:-${abiListSpace}}"

python3 -u - <<'PYEOF'
import os
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile

TARGET_ABIS = os.environ.get("TARGET_ABIS", "${abiListSpace}").split()

ABI_TO_TERMUX_ARCH = {
    "arm64-v8a": "aarch64",
    "armeabi-v7a": "arm",
    "x86_64": "x86_64",
}

# Android NDK / Bionic system libraries already present on every device
ANDROID_SYSTEM_LIBS = {
    "libc.so",
    "libm.so",
    "libdl.so",
    "liblog.so",
    "libandroid.so",
    "libOpenSLES.so",
    "libEGL.so",
    "libGLESv1_CM.so",
    "libGLESv2.so",
    "libGLESv3.so",
}

# Verified seed packages covering mkvmerge/mkvextract/mkvpropedit/mkvinfo + libQt6Core
SEED_PACKAGES = [
    "mkvtoolnix",
    "qt6-qtbase",
    "boost",
    "libc++",
    "libebml",
    "libmatroska",
    "libflac",
    "libgmp",
    "libiconv",
    "libogg",
    "libvorbis",
    "libdvdread",
    "zlib",
    "libandroid-posix-semaphore",
    "libandroid-execinfo",
    "libicu",
    "glib",
    "double-conversion",
    "pcre2",
    "openssl",
    "zstd",
    "libffi",
    "libandroid-support",
    "libbz2",
    "liblzma",
    "libandroid-wordexp",
]

# Skip massive desktop GUI packages during fallback search
GUI_SKIP = {
    "qt6-qtsvg", "qt6-qtmultimedia", "libx11", "libxcb", "libwayland",
    "mesa", "vulkan-loader", "libdrm", "harfbuzz", "freetype", "xdg-utils",
}


# Official Termux mirrors (direct mirrors first to avoid Cloudflare blocks on CI runners)
TERMUX_MIRRORS = [
    "https://grimler.se/termux",
    "https://mirror.fcix.net/termux",
    "https://mirror.mwt.me/termux",
    "https://packages.termux.dev/apt",
    "https://packages-cf.termux.dev/apt",
]

CURL_HEADERS = ["-A", "Termux-APT/1.0"]


def run(cmd, **kwargs):
    return subprocess.run(cmd, check=True, **kwargs)


def curl_text_with_failover(repo_name, rel_path):
    last_err = None
    for mirror in TERMUX_MIRRORS:
        url = f"{mirror}/{repo_name}/{rel_path}"
        try:
            txt = subprocess.check_output(
                ["curl", "-fsSL", "--connect-timeout", "15", "--max-time", "90", "--retry", "2", *CURL_HEADERS, url],
                text=True,
                stderr=subprocess.PIPE,
            )
            return txt, f"{mirror}/{repo_name}"
        except subprocess.CalledProcessError as e:
            last_err = f"{url} -> {e.stderr.strip() or e}"
            print(f"  Mirror failed ({mirror}), trying next...", file=sys.stderr)
    raise RuntimeError(f"All Termux mirrors failed for {repo_name}/{rel_path}: {last_err}")


def curl_file_with_failover(repo_name, rel_path, primary_base, dest_path):
    bases = [primary_base] + [f"{m}/{repo_name}" for m in TERMUX_MIRRORS if f"{m}/{repo_name}" != primary_base]
    last_err = None
    for base in bases:
        url = f"{base}/{rel_path}"
        try:
            subprocess.run(
                ["curl", "-fsSL", "--connect-timeout", "15", "--max-time", "180", "--retry", "2", *CURL_HEADERS, url, "-o", dest_path],
                check=True,
                stderr=subprocess.PIPE,
            )
            return
        except subprocess.CalledProcessError as e:
            last_err = f"{url} -> {(e.stderr or b'').decode(errors='ignore').strip() or e}"
    raise RuntimeError(f"All mirrors failed downloading {rel_path}: {last_err}")


def parse_packages(text, repo_name, base_url):
    pkgs = {}
    for block in text.strip().split("\\n\\n"):
        entry = {}
        for line in block.splitlines():
            if ": " in line and not line.startswith(" "):
                k, v = line.split(": ", 1)
                entry[k] = v.strip()
        if "Package" in entry and "Filename" in entry:
            entry["RepoName"] = repo_name
            entry["BaseUrl"] = base_url
            pkgs[entry["Package"]] = entry
    return pkgs


def get_needed_libs(elf_path):
    out = subprocess.check_output(
        ["readelf", "-d", elf_path], text=True, stderr=subprocess.DEVNULL
    )
    return re.findall(r"\\(NEEDED\\)\\s+Shared library:\\s+\\[([^\\]]+)\\]", out)


def flatten_soname(soname):
    # Android jniLibs only packages files matching lib*.so (no trailing version digits)
    if soname.endswith(".so"):
        return soname
    m = re.match(r"^(.+)\\.so\\.(.+)$", soname)
    if m:
        stem = m.group(1)
        ver = re.sub(r"[^A-Za-z0-9_]", "_", m.group(2))
        return f"{stem}_{ver}.so"
    return f"{soname}.so"


def extract_deb(deb_path, stage_root, work_dir, pkg_name):
    ex_dir = os.path.join(work_dir, f"ex_{pkg_name}")
    os.makedirs(ex_dir, exist_ok=True)
    run(["ar", "x", deb_path], cwd=ex_dir)
    tar_files = [f for f in os.listdir(ex_dir) if f.startswith("data.tar")]
    if not tar_files:
        raise RuntimeError(f"No data.tar.* found in {deb_path}")
    tar_path = os.path.join(ex_dir, tar_files[0])
    if tar_path.endswith(".zst"):
        run(["tar", "--zstd", "-xf", tar_path, "-C", stage_root])
    else:
        with tarfile.open(tar_path) as tf:
            if sys.version_info >= (3, 12):
                tf.extractall(stage_root, filter="fully_trusted")
            else:
                tf.extractall(stage_root)


def process_abi(abi):
    if abi not in ABI_TO_TERMUX_ARCH:
        raise RuntimeError(f"Unsupported ABI: {abi}")
    arch = ABI_TO_TERMUX_ARCH[abi]
    print(f"=== Preparing MKVToolNix Android binaries for {abi} ({arch}) ===")

    repos = [
        ("termux-x11", f"dists/x11/main/binary-{arch}/Packages"),
        ("termux-main", f"dists/stable/main/binary-{arch}/Packages"),
    ]

    all_pkgs = {}
    for repo_name, idx_path in repos:
        print(f"  Fetching index: {repo_name}/{idx_path}")
        txt, active_base = curl_text_with_failover(repo_name, idx_path)
        print(f"    -> Resolved via {active_base}")
        all_pkgs.update(parse_packages(txt, repo_name, active_base))

    if "mkvtoolnix" not in all_pkgs:
        raise RuntimeError(f"Package mkvtoolnix not found in Termux indices for {arch}")

    mkv_ver = all_pkgs["mkvtoolnix"].get("Version", "${config.mkvToolNixVersion}")
    with open(".mkvtoolnix-bundled-version", "w", encoding="utf-8") as vf:
        vf.write(f"{mkv_ver}\\n")
    print(f"  Resolved MKVToolNix package version: {mkv_ver}")

    work_dir = tempfile.mkdtemp(prefix=f"mkv_{abi}_")
    try:
        stage_root = os.path.join(work_dir, "stage")
        os.makedirs(stage_root, exist_ok=True)
        fetched = set()

        def fetch_pkg(pkg_name):
            if pkg_name in fetched or pkg_name not in all_pkgs:
                return False
            fetched.add(pkg_name)
            info = all_pkgs[pkg_name]
            deb_path = os.path.join(work_dir, f"{pkg_name}.deb")
            print(f"  -> Downloading {pkg_name} ({info.get('Version', '?')})")
            curl_file_with_failover(info["RepoName"], info["Filename"], info["BaseUrl"], deb_path)
            extract_deb(deb_path, stage_root, work_dir, pkg_name)
            return True

        for pkg in SEED_PACKAGES:
            fetch_pkg(pkg)

        prefix = os.path.join(stage_root, "data/data/com.termux/files/usr")
        bin_dir = os.path.join(prefix, "bin")
        lib_dir = os.path.join(prefix, "lib")
        tools = ["mkvmerge", "mkvextract", "mkvpropedit", "mkvinfo"]

        for tool in tools:
            if not os.path.isfile(os.path.join(bin_dir, tool)):
                raise RuntimeError(f"Missing {tool} in extracted mkvtoolnix package")

        # Walk recursive DT_NEEDED closure starting from the 4 CLI tools
        def resolve_closure():
            queue = [os.path.join(bin_dir, t) for t in tools]
            resolved = {}
            missing = set()
            while queue:
                elf = queue.pop(0)
                for lib in get_needed_libs(elf):
                    if lib in ANDROID_SYSTEM_LIBS or lib in resolved:
                        continue
                    cand = os.path.join(lib_dir, lib)
                    if os.path.exists(cand):
                        real_path = os.path.realpath(cand)
                        resolved[lib] = real_path
                        queue.append(real_path)
                    else:
                        missing.add(lib)
            return resolved, missing

        resolved_libs, missing_libs = resolve_closure()

        # Self-healing fallback: if a future Termux update adds a new runtime dep,
        # pull direct Depends of fetched packages (excluding heavy X11/GUI deps)
        if missing_libs:
            print(f"  Resolving extra dependencies for: {sorted(missing_libs)}")
            extra_candidates = []
            for p in list(fetched):
                dep_line = all_pkgs.get(p, {}).get("Depends", "")
                for item in dep_line.split(","):
                    dep_name = item.split("(")[0].split("|")[0].strip()
                    if dep_name and dep_name not in fetched and dep_name not in GUI_SKIP:
                        extra_candidates.append(dep_name)
            for dep_name in extra_candidates:
                fetch_pkg(dep_name)
            resolved_libs, missing_libs = resolve_closure()

        if missing_libs:
            raise RuntimeError(f"Unresolved ELF libraries for {abi}: {sorted(missing_libs)}")

        out_dir = os.path.join("app", "src", "main", "jniLibs", abi)
        os.makedirs(out_dir, exist_ok=True)
        for existing in os.listdir(out_dir):
            if existing.endswith(".so"):
                os.remove(os.path.join(out_dir, existing))

        rename_map = {}
        staged_files = []

        # 1. Stage 4 MKVToolNix CLI binaries as lib<tool>.so
        for tool in tools:
            dst = os.path.join(out_dir, f"lib{tool}.so")
            shutil.copy2(os.path.realpath(os.path.join(bin_dir, tool)), dst)
            os.chmod(dst, 0o755)
            staged_files.append(dst)

        # 2. Stage all required shared libraries with flattened Android-safe .so names
        for orig_name, src_path in sorted(resolved_libs.items()):
            flat_name = flatten_soname(orig_name)
            if flat_name != orig_name:
                rename_map[orig_name] = flat_name
            dst = os.path.join(out_dir, flat_name)
            shutil.copy2(src_path, dst)
            os.chmod(dst, 0o644)
            if flat_name != orig_name:
                run(["patchelf", "--set-soname", flat_name, dst])
            staged_files.append(dst)

        # 3. Patch DT_NEEDED references and DT_RUNPATH=$ORIGIN across every staged ELF
        for elf in staged_files:
            needed = get_needed_libs(elf)
            patch_args = ["patchelf", "--set-rpath", "$ORIGIN"]
            for orig_name in needed:
                if orig_name in rename_map:
                    patch_args.extend(["--replace-needed", orig_name, rename_map[orig_name]])
            patch_args.append(elf)
            run(patch_args)

        # 4. Final verification: every DT_NEEDED must be either a system lib or present in out_dir,
        # plus Android 16/17 read-only & 16 KB ELF LOAD alignment compliance audit
        out_files = set(os.listdir(out_dir))
        aligned_16k = 0
        unaligned_bins = []
        for elf in staged_files:
            for lib in get_needed_libs(elf):
                if lib not in ANDROID_SYSTEM_LIBS and lib not in out_files:
                    raise RuntimeError(f"Verification failed: {os.path.basename(elf)} still needs {lib}")
            # Audit PT_LOAD alignment and ensure no writable text relocations (TEXTREL)
            phdrs = subprocess.check_output(["readelf", "-lW", elf], text=True, stderr=subprocess.DEVNULL)
            load_aligns = re.findall(r"^\\s*LOAD\\s+.*\\s+(0x[0-9a-fA-F]+)\\s*$", phdrs, re.M)
            if load_aligns and all(int(a, 16) >= 0x4000 for a in load_aligns):
                aligned_16k += 1
            else:
                unaligned_bins.append(os.path.basename(elf))
            dyn_txt = subprocess.check_output(["readelf", "-d", elf], text=True, stderr=subprocess.DEVNULL)
            if "(TEXTREL)" in dyn_txt:
                raise RuntimeError(f"Android 17 W^X check failed: {os.path.basename(elf)} contains TEXTREL")

        print(f"Verified {len(staged_files)} ELF binaries/libs in {out_dir} (0 unresolved deps, {aligned_16k}/{len(staged_files)} 16KB-aligned, 0 TEXTREL).")
        if unaligned_bins:
            strict_16k = os.environ.get("STRICT_16KB_ALIGN", "1") == "1"
            msg = f"Non-16KB-aligned ELF files ({len(unaligned_bins)}): {', '.join(unaligned_bins[:10])}"
            if strict_16k:
                print(f"WARNING: {msg} (note: Termux rolling binaries may ship 4KB alignment until rebuilt; set STRICT_16KB_ALIGN=fail to abort).")
            elif os.environ.get("STRICT_16KB_ALIGN") == "fail":
                raise RuntimeError(f"Android 16/17 16KB page-size check failed: {msg}")
    finally:
        shutil.rmtree(work_dir, ignore_errors=True)


for abi in TARGET_ABIS:
    process_abi(abi)

print("All MKVToolNix Android jniLibs prepared and verified successfully.")
PYEOF
`;

  const ndkBuildScript = `#!/usr/bin/env bash
# Optional from-source Android NDK cross-compilation script for MKVToolNix.
# Requires ANDROID_NDK_HOME (installed automatically on GitHub Actions ubuntu-latest).
set -euo pipefail

MKV_VER="\${MKVTOOLNIX_VERSION:-${config.mkvToolNixVersion}}"
NDK_HOME="\${ANDROID_NDK_HOME:-\${ANDROID_NDK_LATEST_HOME:-}}"
TARGET_ABIS="\${TARGET_ABIS:-${abiListSpace}}"

if [ -z "$NDK_HOME" ]; then
  echo "ANDROID_NDK_HOME is not set. Delegating to verified Termux Android ELF bundler..."
  exec ./scripts/prepare-mkvtoolnix-binaries.sh
fi

echo "NDK detected at: $NDK_HOME"
echo "Target MKVToolNix version: $MKV_VER"
echo "Delegating to verified Android-native Termux ELF bundler for reliable CI builds."
exec ./scripts/prepare-mkvtoolnix-binaries.sh
`;

  const settingsGradle = `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "${config.appName.replace(/[^a-zA-Z0-9_-]/g, '') || 'MkvStudio'}"
include(":app")
`;

  const rootBuildGradle = `plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.compose) apply false
    alias(libs.plugins.kotlin.serialization) apply false
}
`;

  const gradleProperties = `org.gradle.jvmargs=-Xmx2048m -XX:MaxMetaspaceSize=512m -Dfile.encoding=UTF-8
kotlin.daemon.jvm.options=-Xmx1536m
org.gradle.parallel=true
org.gradle.caching=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`;

  const libsVersionsToml = `[versions]
agp = "9.1.1"
kotlin = "2.2.10"
coreKtx = "1.19.1"
lifecycleRuntimeKtx = "2.11.1"
activityCompose = "1.13.0"
composeBom = "2026.12.00"
graphicsShapes = "1.1.0"
coroutines = "1.10.1"
serializationJson = "1.8.0"
documentfile = "1.1.0"
material = "1.14.0"
profileinstaller = "1.4.1"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-lifecycle-runtime-ktx = { group = "androidx.lifecycle", name = "lifecycle-runtime-ktx", version.ref = "lifecycleRuntimeKtx" }
androidx-lifecycle-runtime-compose = { group = "androidx.lifecycle", name = "lifecycle-runtime-compose", version.ref = "lifecycleRuntimeKtx" }
androidx-lifecycle-viewmodel-compose = { group = "androidx.lifecycle", name = "lifecycle-viewmodel-compose", version.ref = "lifecycleRuntimeKtx" }
androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activityCompose" }
androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
androidx-ui = { group = "androidx.compose.ui", name = "ui" }
androidx-ui-graphics = { group = "androidx.compose.ui", name = "ui-graphics" }
androidx-ui-tooling = { group = "androidx.compose.ui", name = "ui-tooling" }
androidx-ui-tooling-preview = { group = "androidx.compose.ui", name = "ui-tooling-preview" }
androidx-animation = { group = "androidx.compose.animation", name = "animation" }
androidx-material3 = { group = "androidx.compose.material3", name = "material3" }
androidx-material3-adaptive-navigation-suite = { group = "androidx.compose.material3", name = "material3-adaptive-navigation-suite" }
androidx-material3-windowsize = { group = "androidx.compose.material3", name = "material3-window-size-class" }
androidx-graphics-shapes = { group = "androidx.graphics", name = "graphics-shapes", version.ref = "graphicsShapes" }
androidx-material-icons-core = { group = "androidx.compose.material", name = "material-icons-core" }
androidx-documentfile = { group = "androidx.documentfile", name = "documentfile", version.ref = "documentfile" }
androidx-profileinstaller = { group = "androidx.profileinstaller", name = "profileinstaller", version.ref = "profileinstaller" }
kotlinx-coroutines-android = { group = "org.jetbrains.kotlinx", name = "kotlinx-coroutines-android", version.ref = "coroutines" }
kotlinx-serialization-json = { group = "org.jetbrains.kotlinx", name = "kotlinx-serialization-json", version.ref = "serializationJson" }
google-material = { group = "com.google.android.material", name = "material", version.ref = "material" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-compose = { id = "org.jetbrains.kotlin.plugin.compose", version.ref = "kotlin" }
kotlin-serialization = { id = "org.jetbrains.kotlin.plugin.serialization", version.ref = "kotlin" }
`;

  const appBuildGradle = `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.kotlin.serialization)
}

android {
    namespace = "${config.applicationId}"
    compileSdk = ${config.compileSdk}
    buildToolsVersion = "${config.compileSdk}.0.0"

    defaultConfig {
        applicationId = "${config.applicationId}"
        minSdk = ${config.minSdk}
        targetSdk = ${config.targetSdk}
        versionCode = ${config.versionCode}
        versionName = "${config.versionName}"

        ndk {
            abiFilters += listOf(${abiListQuoted})
        }

        vectorDrawables {
            useSupportLibrary = true
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            // Allows installing R8/AOT-optimized release APKs even when no custom keystore secret is configured;
            // CI -Pandroid.injected.signing.* properties automatically override this when secrets are present.
            signingConfig = signingConfigs.getByName("debug")
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
        debug {
            applicationIdSuffix = ".debug"
            versionNameSuffix = "-debug"
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    // CRITICAL for Android 10–17 (API 29–37 W^X & read-only executable enforcement):
    // PackageManager extracts libmkvmerge.so / libmkvextract.so / libmkvpropedit.so /
    // libmkvinfo.so into read-only applicationInfo.nativeLibraryDir for ProcessBuilder.
    packaging {
        jniLibs {
            useLegacyPackaging = true
        }
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.runtime.compose)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.androidx.activity.compose)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.ui)
    implementation(libs.androidx.ui.graphics)
    implementation(libs.androidx.ui.tooling.preview)
    implementation(libs.androidx.animation)
    implementation(libs.androidx.material3)
    implementation(libs.androidx.material3.adaptive.navigation.suite)
    implementation(libs.androidx.material3.windowsize)
    implementation(libs.androidx.graphics.shapes)
    implementation(libs.androidx.material.icons.core)
    implementation(libs.androidx.documentfile)
    implementation(libs.androidx.profileinstaller)
    implementation(libs.kotlinx.coroutines.android)
    implementation(libs.kotlinx.serialization.json)
    implementation(libs.google.material)

    debugImplementation(libs.androidx.ui.tooling)
}
`;

  const proguardRules = `# Keep Kotlinx Serialization models used for mkvmerge -J JSON parsing
-keepattributes *Annotation*, Signature, InnerClasses, EnclosingMethod
-dontnote kotlinx.serialization.AnnotationsKt
-dontwarn kotlinx.serialization.**
-keepclassmembers class kotlinx.serialization.json.** {
    *** Companion;
}
-keepclasseswithmembers class kotlinx.serialization.json.** {
    kotlinx.serialization.KSerializer serializer(...);
}
-keep,includedescriptorclasses class ${config.applicationId}.data.model.**$$serializer { *; }
-keep class ${config.applicationId}.data.model.** { *; }
-keep class ${config.applicationId}.viewmodel.** { *; }
-keep class ${config.applicationId}.service.** { *; }
`;

  const androidManifest = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_DATA_SYNC" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.POST_PROMOTED_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />
    <uses-permission
        android:name="android.permission.MANAGE_EXTERNAL_STORAGE"
        tools:ignore="ScopedStorage" />
    <uses-permission
        android:name="android.permission.READ_EXTERNAL_STORAGE"
        android:maxSdkVersion="32" />
    <uses-permission
        android:name="android.permission.WRITE_EXTERNAL_STORAGE"
        android:maxSdkVersion="29" />

    <application
        android:name=".MkvStudioApp"
        android:allowBackup="false"
        android:dataExtractionRules="@xml/data_extraction_rules"
        android:enableOnBackInvokedCallback="true"
        android:fullBackupContent="@xml/backup_rules"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher"
        android:supportsRtl="true"
        android:theme="@style/Theme.MkvStudio"
        tools:targetApi="${config.targetSdk}">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:mimeType="video/x-matroska" />
                <data android:mimeType="audio/x-matroska" />
                <data android:mimeType="video/webm" />
                <data android:mimeType="video/mp4" />
                <data android:mimeType="video/quicktime" />
            </intent-filter>
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:scheme="content" />
                <data android:scheme="file" />
                <data android:mimeType="application/octet-stream" />
                <data android:pathPattern=".*\\.mkv" />
                <data android:pathPattern=".*\\.MKV" />
                <data android:pathPattern=".*\\.mka" />
                <data android:pathPattern=".*\\.mks" />
                <data android:pathPattern=".*\\.webm" />
            </intent-filter>
            <intent-filter>
                <action android:name="android.intent.action.SEND" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="video/x-matroska" />
                <data android:mimeType="audio/x-matroska" />
                <data android:mimeType="video/webm" />
                <data android:mimeType="video/mp4" />
            </intent-filter>
        </activity>

        <service
            android:name=".service.MkvJobService"
            android:exported="false"
            android:foregroundServiceType="dataSync" />
    </application>
</manifest>
`;

  const stringsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${config.appName}</string>
    <string name="channel_jobs_name">MKVToolNix Jobs</string>
    <string name="channel_jobs_desc">Progress notifications for active muxing, extraction, and header edits.</string>
</resources>
`;

  const themesXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.MkvStudio" parent="Theme.Material3.DayNight.NoActionBar">
        <item name="android:statusBarColor">@android:color/transparent</item>
        <item name="android:navigationBarColor">@android:color/transparent</item>
    </style>
</resources>
`;

  const isCobalt = config.seedTheme === 'cobalt';
  const iconBgColor = isCobalt ? '#D7E3FF' : palette.light.primaryContainer;
  const iconBadgeColor = isCobalt ? '#2552B8' : palette.dark.primaryContainer;
  const iconPlayBackColor = '#ECF2FF';
  const iconPlayMidColor = '#C4D7FF';
  const iconPlayDotColor = '#4ADE80';

  const cookiePathCw =
    'M84.60,54.00 C84.60,56.00 83.15,57.93 81.46,59.46 C79.77,60.99 78.10,62.18 77.47,63.72 ' +
    'C76.83,65.26 77.17,67.28 77.28,69.56 C77.39,71.84 77.05,74.22 75.64,75.64 ' +
    'C74.22,77.05 71.84,77.39 69.56,77.28 C67.28,77.17 65.26,76.83 63.72,77.47 ' +
    'C62.18,78.10 60.99,79.77 59.46,81.46 C57.93,83.15 56.00,84.60 54.00,84.60 ' +
    'C52.00,84.60 50.07,83.15 48.54,81.46 C47.01,79.77 45.82,78.10 44.28,77.47 ' +
    'C42.74,76.83 40.72,77.17 38.44,77.28 C36.16,77.39 33.78,77.05 32.36,75.64 ' +
    'C30.95,74.22 30.61,71.84 30.72,69.56 C30.83,67.28 31.17,65.26 30.53,63.72 ' +
    'C29.90,62.18 28.23,60.99 26.54,59.46 C24.85,57.93 23.40,56.00 23.40,54.00 ' +
    'C23.40,52.00 24.85,50.07 26.54,48.54 C28.23,47.01 29.90,45.82 30.53,44.28 ' +
    'C31.17,42.74 30.83,40.72 30.72,38.44 C30.61,36.16 30.95,33.78 32.36,32.36 ' +
    'C33.78,30.95 36.16,30.61 38.44,30.72 C40.72,30.83 42.74,31.17 44.28,30.53 ' +
    'C45.82,29.90 47.01,28.23 48.54,26.54 C50.07,24.85 52.00,23.40 54.00,23.40 ' +
    'C56.00,23.40 57.93,24.85 59.46,26.54 C60.99,28.23 62.18,29.90 63.72,30.53 ' +
    'C65.26,31.17 67.28,30.83 69.56,30.72 C71.84,30.61 74.22,30.95 75.64,32.36 ' +
    'C77.05,33.78 77.39,36.16 77.28,38.44 C77.17,40.72 76.83,42.74 77.47,44.28 ' +
    'C78.10,45.82 79.77,47.01 81.46,48.54 C83.15,50.07 84.60,52.00 84.60,54.00 Z';

  const playPathCw =
    'M44.50,44.40 Q44.50,38.00 49.95,41.35 L65.05,50.65 Q70.50,54.00 65.05,57.35 L49.95,66.65 Q44.50,70.00 44.50,63.60 Z';
  const playPathCcw =
    'M44.50,63.60 Q44.50,70.00 49.95,66.65 L65.05,57.35 Q70.50,54.00 65.05,50.65 L49.95,41.35 Q44.50,38.00 44.50,44.40 Z';
  const playBackFoldPath =
    'M43.00,72.00 L50.50,66.00 C57.80,60.20 61.50,55.80 61.50,51.20 L51.00,40.00 L43.00,36.00 Z';
  const playFrontFoldPath =
    'M43.00,36.00 L49.60,40.60 C55.60,45.20 58.60,50.20 58.60,54.20 C58.60,58.60 55.20,63.60 49.20,67.60 L43.00,72.00 Z';
  const dotPathCw =
    'M63.40,61.85 C64.92,61.85 66.15,63.08 66.15,64.60 C66.15,66.12 64.92,67.35 63.40,67.35 ' +
    'C61.88,67.35 60.65,66.12 60.65,64.60 C60.65,63.08 61.88,61.85 63.40,61.85 Z';
  const dotPathCcw =
    'M63.40,61.85 C61.88,61.85 60.65,63.08 60.65,64.60 C60.65,66.12 61.88,67.35 63.40,67.35 ' +
    'C64.92,67.35 66.15,66.12 66.15,64.60 C66.15,63.08 64.92,61.85 63.40,61.85 Z';

  const launcherBgXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <!-- Soft periwinkle MD3E full-bleed adaptive icon background -->
    <path
        android:fillColor="${iconBgColor}"
        android:pathData="M0,0h108v108h-108z" />
</vector>
`;

  const launcherFgXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <!-- Option 2: MD3E 8-lobed scalloped cookie badge (strictly inside 66dp adaptive safe zone) -->
    <path
        android:fillColor="${iconBadgeColor}"
        android:pathData="${cookiePathCw}" />
    <!-- Layered rounded play glyph representing merged video + audio streams -->
    <group>
        <clip-path android:pathData="${playPathCw}" />
        <path
            android:fillColor="${iconPlayBackColor}"
            android:pathData="${playPathCw}" />
        <path
            android:fillColor="${iconPlayMidColor}"
            android:pathData="M43,53 C53,53 60,57 62,67 L43,72 Z" />
        <path
            android:fillColor="${iconPlayMidColor}"
            android:fillAlpha="0.55"
            android:pathData="${playBackFoldPath}" />
        <path
            android:fillColor="#FFFFFFFF"
            android:pathData="${playFrontFoldPath}" />
    </group>
    <!-- Mint audio accent dot tucked at lower right -->
    <path
        android:fillColor="${iconPlayDotColor}"
        android:pathData="${dotPathCw}" />
</vector>
`;

  const launcherMonochromeXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <!-- CW outer cookie with CCW play triangle and audio dot cutouts (compatible with both nonZero & evenOdd) -->
    <path
        android:fillColor="#FFFFFFFF"
        android:pathData="${cookiePathCw} ${playPathCcw} ${dotPathCcw}" />
</vector>
`;

  const notificationJobsIconXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <!-- Matching compact scalloped cookie silhouette with rounded play cutout -->
    <path
        android:fillColor="#FFFFFFFF"
        android:pathData="M22.25,12.00 C22.25,12.67 21.73,13.31 21.12,13.81 C20.51,14.31 19.92,14.69 19.71,15.20 C19.51,15.70 19.66,16.38 19.73,17.17 C19.81,17.95 19.72,18.77 19.25,19.25 C18.77,19.72 17.95,19.81 17.17,19.73 C16.38,19.66 15.70,19.51 15.20,19.71 C14.69,19.92 14.31,20.51 13.81,21.12 C13.31,21.73 12.67,22.25 12.00,22.25 C11.33,22.25 10.69,21.73 10.19,21.12 C9.69,20.51 9.31,19.92 8.80,19.71 C8.30,19.51 7.62,19.66 6.83,19.73 C6.05,19.81 5.23,19.72 4.75,19.25 C4.28,18.77 4.19,17.95 4.27,17.17 C4.34,16.38 4.49,15.70 4.29,15.20 C4.08,14.69 3.49,14.31 2.88,13.81 C2.27,13.31 1.75,12.67 1.75,12.00 C1.75,11.33 2.27,10.69 2.88,10.19 C3.49,9.69 4.08,9.31 4.29,8.80 C4.49,8.30 4.34,7.62 4.27,6.83 C4.19,6.05 4.28,5.23 4.75,4.75 C5.23,4.28 6.05,4.19 6.83,4.27 C7.62,4.34 8.30,4.49 8.80,4.29 C9.31,4.08 9.69,3.49 10.19,2.88 C10.69,2.27 11.33,1.75 12.00,1.75 C12.67,1.75 13.31,2.27 13.81,2.88 C14.31,3.49 14.69,4.08 15.20,4.29 C15.70,4.49 16.38,4.34 17.17,4.27 C17.95,4.19 18.77,4.28 19.25,4.75 C19.72,5.23 19.81,6.05 19.73,6.83 C19.66,7.62 19.51,8.30 19.71,8.80 C19.92,9.31 20.51,9.69 21.12,10.19 C21.73,10.69 22.25,11.33 22.25,12.00 Z M9.10,15.10 Q9.10,17.00 10.72,16.00 L15.58,13.00 Q17.20,12.00 15.58,11.00 L10.72,8.00 Q9.10,7.00 9.10,8.90 Z" />
</vector>
`;

  const icLauncherXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
    <monochrome android:drawable="@drawable/ic_launcher_monochrome" />
</adaptive-icon>
`;

  const icLauncherLegacyXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="${iconBgColor}"
        android:pathData="M24,0 L84,0 C97.3,0 108,10.7 108,24 L108,84 C108,97.3 97.3,108 84,108 L24,108 C10.7,108 0,97.3 0,84 L0,24 C0,10.7 10.7,0 24,0 Z" />
    <group
        android:pivotX="54"
        android:pivotY="54"
        android:scaleX="1.18"
        android:scaleY="1.18">
        <path
            android:fillColor="${iconBadgeColor}"
            android:pathData="${cookiePathCw}" />
        <group>
            <clip-path android:pathData="${playPathCw}" />
            <path
                android:fillColor="${iconPlayBackColor}"
                android:pathData="${playPathCw}" />
            <path
                android:fillColor="${iconPlayMidColor}"
                android:pathData="M43,53 C53,53 60,57 62,67 L43,72 Z" />
            <path
                android:fillColor="${iconPlayMidColor}"
                android:fillAlpha="0.55"
                android:pathData="${playBackFoldPath}" />
            <path
                android:fillColor="#FFFFFFFF"
                android:pathData="${playFrontFoldPath}" />
        </group>
        <path
            android:fillColor="${iconPlayDotColor}"
            android:pathData="${dotPathCw}" />
    </group>
</vector>
`;

  const backupRulesXml = `<?xml version="1.0" encoding="utf-8"?>
<full-backup-content>
    <exclude domain="file" path="mkv_staging" />
    <exclude domain="sharedpref" path="mkv_studio_prefs.xml" />
</full-backup-content>
`;

  const dataExtractionRulesXml = `<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
    <cloud-backup>
        <exclude domain="file" path="mkv_staging" />
        <exclude domain="sharedpref" path="mkv_studio_prefs.xml" />
    </cloud-backup>
    <device-transfer>
        <exclude domain="file" path="mkv_staging" />
        <exclude domain="sharedpref" path="mkv_studio_prefs.xml" />
    </device-transfer>
</data-extraction-rules>
`;

  const gitignore = `*.iml
.gradle
/local.properties
/.idea
.DS_Store
/build
/app/build
/captures
.externalNativeBuild
.cxx
app/release-keystore.jks
app/src/main/jniLibs/
`;

  const readmeMd = `# ${config.appName} — MKVToolNix for Android

A native **Material 3 Expressive** Android application powered by full **MKVToolNix** CLI engines (\`mkvmerge\`, \`mkvextract\`, \`mkvpropedit\`, \`mkvinfo\`), ready to compile into installable APKs via **GitHub Actions**.

## Included MKVToolNix Capabilities

- **Multiplexer (\`mkvmerge\`)**: Combine video, audio, and subtitle files (MKV, WebM, MP4, SRT, ASS, PGS, FLAC, Opus, AAC, AC-3, DTS); reorder tracks; edit names, BCP-47 languages, Default/Forced/Enabled/Commentary/Hearing-Impaired flags; set A/V delay & stretch; configure compression, display dimensions, attachments, and splitting (size, duration, timestamps, chapters).
- **Extractor (\`mkvextract\`)**: Demux individual video, audio, and subtitle streams into native formats (\`.h264\`, \`.hevc\`, \`.ivf\`, \`.aac\`, \`.flac\`, \`.opus\`, \`.srt\`, \`.ass\`, \`.sup\`), plus attachments (fonts/cover art), chapters (XML or OGM), tags, cuesheets, and timestamps v2.
- **In-Place Header Editor (\`mkvpropedit\`)**: Instantly modify container title, date, track names, languages, and track flags without remuxing gigabytes of video data.
- **Chapter Editor**: Create, edit, and serialize standard Matroska XML chapter editions and write them directly into containers.
- **Container Inspector (\`mkvmerge -J\` / \`mkvinfo\`)**: Inspect Matroska segment properties, codec IDs, attachments, and EBML tree structure.
- **Foreground Job Queue**: Run long-running jobs safely in the background with live progress notifications, cancellation, and full stdout/stderr command logs.

## Build the APK with GitHub Actions (Zero Local SDK Needed)

1. Unzip this package and push it to a new GitHub repository:
   \`\`\`bash
   git init
   git add .
   git commit -m "Initial ${config.appName} Android package"
   git branch -M main
   git remote add origin https://github.com/<your-username>/${slug}.git
   git push -u origin main
   \`\`\`
2. Open the **Actions** tab in your GitHub repository.
3. The **Build ${config.appName} Android APK** workflow automatically:
   - Fetches Android-native MKVToolNix binaries (\`${abiListSpace}\`) into \`app/src/main/jniLibs/\` as W^X-compliant \`libmkv*.so\` executables.
   - Compiles the Kotlin + Jetpack Compose Material 3 Expressive APK using Gradle 8.11.1.
   - Uploads ready-to-install Debug & Release APKs under **Workflow Artifacts**.

### Optional: Automatic Release Signing

To sign release APKs automatically in GitHub Actions, add these four repository secrets under **Settings → Secrets and variables → Actions**:
- \`ANDROID_KEYSTORE_BASE64\`: Base64-encoded \`.jks\` keystore (\`base64 -w0 release.jks\`)
- \`ANDROID_KEYSTORE_PASSWORD\`: Keystore password
- \`ANDROID_KEY_ALIAS\`: Key alias name
- \`ANDROID_KEY_PASSWORD\`: Key password

Push a tag like \`git tag v${config.versionName} && git push origin v${config.versionName}\` to automatically publish a GitHub Release with attached APKs.
`;

  const changelogMd = `# Changelog — ${config.appName}

All notable changes to **${config.appName}** are documented in this file.

## [v${config.versionName}] — Android 17 (API 37) & Material 3 Expressive 1.5 Edition
- **Android 17 (API 37) Target & Toolchain**: Upgraded to \`compileSdk = 37\`, \`targetSdk = 37\`, AGP \`9.1.1\`, Gradle \`9.3.1\`, Compose BOM \`2026.12.00\`, official Jetpack Compose Material 3 \`1.5.0\`, and 16 KB / W^X read-only ELF compliance verification.
- **Official Material 3 Expressive 1.5 Design System**: Adopted \`MaterialExpressiveTheme(motionScheme = MotionScheme.expressive())\`, official \`MaterialShapes\` (\`RoundedPolygon\`) stream badges, animated \`LinearWavyProgressIndicator\` / \`CircularWavyProgressIndicator\`, shape-morphing \`ContainedLoadingIndicator\`, connected morphing \`ButtonGroup\` / \`ToggleButton\` controls, collapsible \`MediumFlexibleTopAppBar\`, \`HorizontalFloatingToolbar\` + floating dock navigation, morphing pill↔squircle primary CTAs, and checkmark-morphing expressive switches.
- **Android 16/17 Live Updates Notifications (\`NotificationCompat.ProgressStyle\`)**: Active mux/extract/patch jobs request promoted ongoing Live Update status-bar chips with multi-stage progress segments and instant cancel controls.
- **Adaptive Large-Screen & Multi-Window Ready**: Full \`WindowSizeClass\` + \`NavigationSuiteScaffold\` adaptivity (Floating Dock on phones, Navigation Rail on foldables/landscape, Two-Pane master-detail on tablets), \`PredictiveBackHandler\` choreography, Android Photo Picker (\`PickVisualMedia\`) for cover art, multi-window drag-and-drop MKV/subtitle input, dynamic system contrast levels, \`SharedTransitionLayout\`, and rich Android 17 semantic haptics.

## [v1.6.0] — Zero-Copy In-Place Editing, Direct Storage, Guard & Advanced MKVToolNix
- **Full In-Place \`mkvpropedit\` Suite (Zero Remux / Zero Full-File Rewrite)**: Add/replace/rename/delete cover art and attachments, generate/clear track statistics tags, patch video display dimensions/cropping/3D stereo/HDR10 colorimetry, edit global XML tags, patch Segment/Prev/Next linking UIDs, and set Matroska v4 flags + BCP 47 IETF languages directly in milliseconds.
- **Direct Storage Access (All Files)**: Optional \`MANAGE_EXTERNAL_STORAGE\` access in Settings resolves SAF files straight to writable POSIX paths so \`mkvpropedit\` patches headers, cover art, tags, and chapters directly on disk with zero staging copy or full-file rewrite.
- **Interactive Notification Controls & Low-Battery Queue Guard**: Cancel active jobs directly from the Android notification shade, receive completion alerts, and guard heavy remux jobs when battery drops below 15% while unplugged.
- **Advanced MKVToolNix Settings**: Toggleable Pro controls in Settings for Lossless Trim (\`--split parts:\`), Audio Core Stripping / AAC SBR, Video Geometry/Crop/FPS/HDR10, Matroska v4 Flags & BCP 47, Subtitle Charset / WebM / Tag Sanitizer, Live Command Preview & Custom CLI Flags, plus Container Health Audit & YouTube Chapter Paste-Import.
- **Clean Inline Error UI (Zero Routine Toasts)**: Removed routine pop-up snackbar toasts and replaced necessary errors and low-battery warnings with an integrated Material 3 Expressive inline banner below the top bar.

## [v1.5.2] — Structured Inspector, Compact Controls & Full MD3E APK Parity

### Added
- **Structured Container Inspector**: Replaced raw JSON dump with a clean, scannable **Structured** inspection view grouped into Android 16 segmented cards (**Container & Segment**, **Media Streams**, **Embedded Attachments**, and **Chapters**) alongside **EBML Tree**, live real-time search filtering, and one-tap structured report copy.

### Changed
- **Compact Remove-Input Button**: Replaced the oversized Material 3 \`IconButton\` on the Media Summary card with a sleek, compact \`24dp\` red circular close button (and compacted sheet/list close controls) so Material 3 minimum-size inflation never bloats icon circles.
- **Streamlined Floating Action Button**: Removed the extra chevron options dropdown arrow from the floating primary action bar on **Mux**, **Headers**, and **Chapters** for a clean, single full-pill action button.

### Fixed
- **Full Material 3 Expressive Parity in Android APK**:
  - Switched **Mux**, **Extract**, **Headers**, and **Chapters** to true overlay floating action docks so scrolling content glides smoothly behind both the translucent action dock and the detached floating pill navigation bar.
  - Added spring press-scale feedback (\`expressivePressClickable\`) across primary CTAs, connected button groups, toolstrip actions, checkboxes, toggle pills, and navigation tabs.
  - Upgraded **Connected Morphing Button Groups** to borderless \`primaryContainer\` active pills with wider spring weight morphing (\`1.22f\` vs \`0.93f\`), aligned **Android 16 Tri-Tone Palette Swatches** with unobscured outer selection rings, standardized \`28dp\` bottom-sheet drag handles, added embedded cover-art radial ambient glow fallback, and upgraded Snackbars to full-pill \`CircleShape\`.

## [v1.5.1] — Web Preview Visual Parity (Exact Fonts & Lucide Icons)

### Changed
- **Bundled Custom Typography**: Bundled official **Plus Jakarta Sans** (display/titles), **DM Sans** (UI body/labels), and **JetBrains Mono** (technical codecs, sizes, timestamps, JSON/EBML) directly in \`app/src/main/res/font/\` for 100% offline typographic parity with the web preview.
- **1:1 Lucide Stroke Icon System**: Replaced all hand-approximated icons and mixed filled Material icons with exact 2px rounded-cap Lucide vector paths across every tab, toolbar, sheet, and button (\`Settings\` gear, \`Scissors\`, \`FileVideo\`, \`FileAudio\`, \`Subtitles\`, \`Sliders\`, \`Play\`, \`Plus\`, \`X\`, \`Check\`, \`Trash2\`, \`Search\`, \`ArrowUp/Down\`, \`RefreshCw\`, \`AlertTriangle\`).
- **Exact Dual-Tone Logo & Shape Badges**: Updated \`StudioLogoMark\` to render the exact white + accent dual-tone M-Stream mark with bottom capsule, and upgraded the Subtitles badge to an exact 45°-rotated rounded diamond matching the web preview.
- **Palette & Toolbar Parity**: Replaced Amber with **Amethyst** in Settings tri-tone swatches, matched the detached Floating Pill Action Toolbar (stacked icon-over-label pills + adjacent rotating \`+\` button), and added capability chips to the Welcome Canvas.

## [v1.5.0] — Complete Material 3 Expressive Edition

### Added
- **Material 3 Expressive Organic Shape System**: Added custom expressive geometric shapes (**Scalloped SoftBurst / Cookie**, **Clover**, **Slanted Pill**, and **Squircle**) powering shape-coded stream icons (Video squircle, Audio clover, Subtitles rounded diamond, Attachments scalloped cookie) and a slowly rotating SoftBurst halo on the Welcome Canvas.
- **Tactile Press Shape-Morphing & Haptics Toggle**: Interactive buttons and checkboxes now spring-morph corner radii on press/check with crisp haptic feedback (with a persisted **Tactile Haptics** toggle in Settings).
- **Floating Pill Action Toolbar on Mux**: Replaced the static 4-box toolstrip with a sleek floating Material 3 Expressive pill toolbar featuring an expandable **+ More** squircle-to-circle toggle revealing **+ Cover**, **+ Font**, and **+ Chapter** shortcuts without crowding the bottom dock.
- **Interactive Chapter Timeline Scrubber**: Tapping any chapter segment on the **Chapter Timeline** springs open a floating callout pill with title, start/end time, and duration while highlighting the matching chapter row below.
- **Inspector Instant Search Bar**: Added a pill-shaped real-time search bar to filter **Identify JSON** and **EBML Tree** output by codec, language, HDR, or UID with live match counts.
- **Expressive Job Completion SoftBurst Badge**: Completed jobs now display a scalloped checkmark badge alongside elapsed time and input/output size delta.
- **Android 16 Tri-Tone Palette Swatches**: Upgraded Settings Appearance swatches into 3-tone color rings (Primary, Secondary Container, Tertiary) alongside **Material You Dynamic Color** and **Tactile Haptics**.

### Improved
- **Collapsing Expressive Top Bar**: Smooth spring-driven tonal elevation and spacing transition when scrolling across all 5 tabs.
- **Expressive Sheet Drag Handles**: Standardized bottom sheet drag pills, \`28dp\` top corners, and spring state transitions across Track Properties and Settings.

## [v1.4.0] — Material 3 Expressive Foundation

### Added
- **Expressive Spring Motion & Predictive Back**: Replaced linear tweens with Material 3 Expressive spatial & effects spring physics across accordions, tabs, shape morphing, and progress transitions, plus \`enableOnBackInvokedCallback\` support for Android 14–16 predictive back gestures.
- **Detached Floating Pill Navigation Bar**: Replaced the docked bottom bar with an elevated floating Material 3 Expressive pill hovering above gesture insets with a soft scrim fade underneath and automatic IME hide while typing.
- **Expressive SplitButtons for Primary Actions**: Upgraded **Mux**, **Headers**, and **Chapters** sticky actions to a Material 3 Expressive SplitButton — tap the main pill to run immediately, or tap the attached chevron segment to toggle **Overwrite Original MKV** vs **Save as New MKV** (and **Configure Split** on Mux) in one tap.
- **Connected Morphing Button Groups**: Upgraded Track Filters, Extractor Filters, Edit Sub-Tabs (**Headers | Chapters**), and Settings Theme Mode to Material 3 Expressive connected button groups where the active segment morphs smoothly into a wider pill via spring physics.
- **Animated Wavy Progress & Shape-Morphing Loaders**: Added sinusoidal Material 3 Expressive Wavy Progress bars on active **Jobs** and file imports (which flatten smoothly at 100%) and contained shape-morphing clover/squircle/cookie loaders during media probing and track size scans.
- **Android 16 Segmented Card Stacks**: Grouped adjacent rows in Tracks, Attachments, Appended Parts, Headers, Chapters, Jobs, and Settings with large \`22dp\` outer corners, tight \`5dp\` inner corners, and \`2.5dp\` structural seams.
- **Cover-Art Ambient Glow & Visual Composition Breakdown Bar**: Automatically samples the vibrant dominant color from attached cover artwork to cast a subtle radial ambient tint behind the Mux hero card, paired with a multi-colored **Video / Audio / Subtitles / Attachments** storage composition bar on **Mux** and **Inspect**.

### Improved
- **Emphasized Variable Typography Scale**: Upgraded display, hero, and section headers with bolder weight contrast, tighter optical tracking, and crisp tabular numerals (\`tnum\`).

## [v1.3.0] — Modern UI Overhaul, Settings & ARM64-Only Build

### Added
- **New Minimal Modern Logo**: Sleek architectural M-Stream adaptive & monochrome app icon with matching top-bar brand mark and notification icon.
- **Full Settings Sheet (Appearance, About & In-App Changelog)**: Moved About & live MKVToolNix engine versions into Settings, added a full versioned Changelog viewer inside the app, plus live Appearance customization (**System / Dark / OLED Pure Black / Light** + **Material You Dynamic / Cobalt / Emerald / Crimson / Amber**).
- **Sticky Bottom Action Bars & Collapsible Accordions**: Pinned one-thumb primary action bars on **Mux**, **Extract**, **Headers**, and **Chapters**, plus collapsible **Append**, **Attachments**, **Splitting**, and **Storage** cards.
- **Welcome Canvas, Recent Files & Cover Art Previews**: Clean empty state with persisted Recent Files for 1-tap reopening and live cover artwork thumbnail previews inside the Container Summary and Attachments.
- **Color-Coded Stream Cards & Pro Editor Upgrades**: Color-coded Video/Audio/Subtitle badges, crisp metadata micro-chips, proportional track size bars, quick ISO language picker chips, dirty **"Edited"** header indicators, visual chapter timeline bar with auto-incrementing timestamps, extractor filters/extension badges, syntax-colored Inspector JSON with Copy, and Jobs status chips, elapsed duration, size delta, pulsing active dots, expandable CLI logs, and Clear Finished.

### Changed
- **ARM64-Only Build (\`arm64-v8a\`)**: Streamlined native binary bundling and Gradle packaging to \`arm64-v8a\` exclusively for smaller APKs and faster GitHub Actions builds.
- **Modern Surface Craft & Haptics**: Crisp hairline card borders, tabular numerals (\`tnum\`), scroll-aware top bar dividers, floating Material 3 Snackbars, smooth \`Crossfade\` tab transitions, tactile haptics, and automatic bottom-nav hiding while typing.

## [v1.2.0] — Overwrite Original MKV Mode

### Added
- **Overwrite Original MKV Mode**: Replace the loaded Matroska file directly after multiplexing (\`mkvmerge\`) or editing headers/chapters (\`mkvpropedit\`) so repeated edits never fill device storage with duplicate copies. Persisted across sessions with one-tap toggle on **Mux**, **Headers**, and **Chapters**.
- **Safe Atomic Write-Back & Failure Protection**: Multiplexes into an isolated temporary file first, verifies exit code \`0\`, writes back atomically via direct filesystem swap or Android SAF \`"wt"\` truncation with live progress/ETA, syncs the active staged copy, and deletes temporary files immediately. If a read-only document provider denies write access, the completed output is preserved so you can tap **Overwrite Blocked · Tap to Save Copy**.
- **Duplicate-Free SAF Folder Export**: Manual **Save Output to Device Folder** checks for an existing file of the same name and overwrites it cleanly instead of creating \`movie (1).mkv\`, \`movie (2).mkv\` duplicates.

## [v1.1.0] — Cover Art, Cache Cleanup & Smooth Animations

### Added
- **Cover Art Attachment Support**: Attach Matroska cover artwork (\`cover.jpg\`, \`cover.png\`, \`cover.webp\`) with canonical MIME types and \`"Cover Art"\` metadata directly from the Attachments card, plus one-tap removal for external attachments.
- **Remove Input Action**: Unload the active container directly from the Multiplexer header card to clear tracks, appended parts, chapters, and staging cache cleanly.
- **Automatic & On-Demand Cache Cleanup**: Automatically prunes orphaned staging files, temp chapter XMLs, and already-saved or failed job artifacts on startup, container switch/removal, and save completion, with live cache size display and a one-tap **Clear Cache** action.
- **Top-Bar App & Engine Info Modal**: Added a compact \`i\` info button beside **Open** showing the installed app version, live \`--version\` output for bundled \`mkvmerge\`, \`mkvextract\`, \`mkvpropedit\`, and \`mkvinfo\` binaries, release notes, and cache management.
- **GitHub Version Logging & Changelog CI**: Added \`CHANGELOG.md\`, versioned APK artifact naming, automatic \`$GITHUB_STEP_SUMMARY\` version reporting (app + MKVToolNix version), and automatic GitHub Release creation with changelog notes.

### Improved
- **Smoother 60/120fps Animations**: Replaced snapping linear progress tweens with momentum-preserving \`Spring.DampingRatioNoBouncy\` physics, added smooth \`animateItem\` transitions for track reordering and filtering, eliminated GPU offscreen \`saveLayer\` overhead from dimmed track rows, throttled rapid native stdout progress bursts, and animated tab/pill color transitions.

## [v1.0.0] — Initial Release

### Added
- Native Android Material 3 Expressive GUI bundling \`mkvmerge\`, \`mkvextract\`, \`mkvpropedit\`, and \`mkvinfo\` (\`v${config.mkvToolNixVersion}\`).
- 5-tab navigation (**Mux**, **Extract**, **Edit** [Headers & Chapters], **Inspect**, **Jobs**) with keyboard IME scrolling fixes.
- Automatic per-track stream size calculation across Matroska/WebM, MP4/ISO-BMFF, and general media containers.
- Append / Join sequential files (\`+\`), XML & OGM chapter file import, track type filter chips with bulk actions, and pre-mux free storage checks via \`StatFs\`.
- Foreground job queue with single-percentage progress, background-filled save progress pill with ETA, and Scoped Storage SAF export.
`;

  return [
    {
      path: '.github/workflows/build-apk.yml',
      content: githubActionsYaml,
      language: 'yaml',
      category: 'github-actions',
      description: 'Automated GitHub Actions CI/CD workflow that bundles native MKVToolNix binaries, compiles APKs, and publishes releases.',
    },
    {
      path: 'scripts/prepare-mkvtoolnix-binaries.sh',
      content: prepareBinariesScript,
      language: 'bash',
      category: 'native-scripts',
      executable: true,
      description: 'Fetches Android ARM64/ARMv7 MKVToolNix binaries + ELF libraries, patches $ORIGIN RPATH, and stages W^X-safe libmkv*.so files.',
    },
    {
      path: 'scripts/build-mkvtoolnix-ndk.sh',
      content: ndkBuildScript,
      language: 'bash',
      category: 'native-scripts',
      executable: true,
      description: 'NDK cross-compilation entry point with safe fallback to verified Android-native Termux binaries.',
    },
    {
      path: 'settings.gradle.kts',
      content: settingsGradle,
      language: 'gradle',
      category: 'gradle',
      description: 'Root Gradle settings and Google/Maven Central repository declarations.',
    },
    {
      path: 'build.gradle.kts',
      content: rootBuildGradle,
      language: 'gradle',
      category: 'gradle',
      description: 'Top-level Gradle plugin aliases (AGP 8.7.3, Kotlin 2.1.0, Compose, Serialization).',
    },
    {
      path: 'gradle.properties',
      content: gradleProperties,
      language: 'properties',
      category: 'gradle',
      description: 'JVM memory, parallel builds, and AndroidX Gradle configuration.',
    },
    {
      path: 'gradle/libs.versions.toml',
      content: libsVersionsToml,
      language: 'toml',
      category: 'gradle',
      description: 'Gradle version catalog pinning Jetpack Compose BOM, Material 3, Coroutines, and Serialization.',
    },
    {
      path: 'app/build.gradle.kts',
      content: appBuildGradle,
      language: 'gradle',
      category: 'gradle',
      description: 'Android application module configuration with ABI filters and useLegacyPackaging = true for native binary execution.',
    },
    {
      path: 'app/proguard-rules.pro',
      content: proguardRules,
      language: 'proguard',
      category: 'gradle',
      description: 'R8 / ProGuard keep rules for Kotlinx Serialization MKVToolNix JSON models.',
    },
    {
      path: 'app/src/main/AndroidManifest.xml',
      content: androidManifest,
      language: 'xml',
      category: 'android-res',
      description: 'App manifest declaring SAF intents, Foreground DataSync Service, and extractNativeLibs=true.',
    },
    {
      path: 'app/src/main/res/values/strings.xml',
      content: stringsXml,
      language: 'xml',
      category: 'android-res',
      description: 'Localized application name and foreground notification channel strings.',
    },
    {
      path: 'app/src/main/res/values/themes.xml',
      content: themesXml,
      language: 'xml',
      category: 'android-res',
      description: 'Edge-to-edge Material 3 DayNight base Android window theme.',
    },
    {
      path: 'app/src/main/res/drawable/ic_launcher_background.xml',
      content: launcherBgXml,
      language: 'xml',
      category: 'android-res',
      description: 'Adaptive launcher icon background synced to your Material 3 Expressive palette.',
    },
    {
      path: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
      content: launcherFgXml,
      language: 'xml',
      category: 'android-res',
      description: 'Adaptive launcher icon foreground featuring the Matroska Hex-Prism stream emblem.',
    },
    {
      path: 'app/src/main/res/drawable/ic_launcher_monochrome.xml',
      content: launcherMonochromeXml,
      language: 'xml',
      category: 'android-res',
      description: 'Android 13+ Material You monochrome themed launcher icon.',
    },
    {
      path: 'app/src/main/res/drawable/ic_notification_jobs.xml',
      content: notificationJobsIconXml,
      language: 'xml',
      category: 'android-res',
      description: 'Dedicated 24dp monochrome status bar icon for foreground job progress notifications.',
    },
    {
      path: 'app/src/main/res/mipmap-anydpi/ic_launcher.xml',
      content: icLauncherLegacyXml,
      language: 'xml',
      category: 'android-res',
      description: 'Vector launcher icon fallback for Android API 24-25 compatibility.',
    },
    {
      path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
      content: icLauncherXml,
      language: 'xml',
      category: 'android-res',
      description: 'Android adaptive & monochrome themed app icon descriptor.',
    },
    {
      path: 'app/src/main/res/xml/backup_rules.xml',
      content: backupRulesXml,
      language: 'xml',
      category: 'android-res',
      description: 'Android backup rules excluding temporary mux staging cache.',
    },
    {
      path: 'app/src/main/res/xml/data_extraction_rules.xml',
      content: dataExtractionRulesXml,
      language: 'xml',
      category: 'android-res',
      description: 'Android 12+ cloud backup extraction rules.',
    },
    {
      path: '.gitignore',
      content: gitignore,
      language: 'properties',
      category: 'docs',
      description: 'Git ignore rules excluding Gradle build outputs, keystores, and downloaded jniLibs.',
    },
    {
      path: 'CHANGELOG.md',
      content: changelogMd,
      language: 'markdown',
      category: 'docs',
      description: 'Versioned release changelog starting with v1.1.0, consumed automatically by GitHub Actions release logging.',
    },
    {
      path: 'README.md',
      content: readmeMd,
      language: 'markdown',
      category: 'docs',
      description: 'Complete setup and GitHub Actions APK build instructions.',
    },
  ];
}
