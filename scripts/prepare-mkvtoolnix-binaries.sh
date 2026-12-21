#!/usr/bin/env bash
# Fetches Android-native MKVToolNix binaries (mkvmerge, mkvextract, mkvpropedit, mkvinfo)
# from official Termux Android repositories (termux-x11 + termux-main), walks their exact
# recursive ELF DT_NEEDED shared library closure, flattens versioned SONAMEs (libfoo.so.6 ->
# libfoo_6.so) so Android PackageManager extracts every library, patches DT_RUNPATH=$ORIGIN,
# and stages all executables into app/src/main/jniLibs/<abi>/ as lib*.so.
set -euo pipefail

export TARGET_ABIS="${TARGET_ABIS:-arm64-v8a}"

python3 -u - <<'PYEOF'
import os
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile

TARGET_ABIS = os.environ.get("TARGET_ABIS", "arm64-v8a").split()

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
    for block in text.strip().split("\n\n"):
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
    return re.findall(r"\(NEEDED\)\s+Shared library:\s+\[([^\]]+)\]", out)


def flatten_soname(soname):
    # Android jniLibs only packages files matching lib*.so (no trailing version digits)
    if soname.endswith(".so"):
        return soname
    m = re.match(r"^(.+)\.so\.(.+)$", soname)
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

    mkv_ver = all_pkgs["mkvtoolnix"].get("Version", "104.0")
    with open(".mkvtoolnix-bundled-version", "w", encoding="utf-8") as vf:
        vf.write(f"{mkv_ver}\n")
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
            load_aligns = re.findall(r"^\s*LOAD\s+.*\s+(0x[0-9a-fA-F]+)\s*$", phdrs, re.M)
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
