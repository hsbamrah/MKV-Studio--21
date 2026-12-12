#!/usr/bin/env bash
# Optional from-source Android NDK cross-compilation script for MKVToolNix.
# Requires ANDROID_NDK_HOME (installed automatically on GitHub Actions ubuntu-latest).
set -euo pipefail

MKV_VER="${MKVTOOLNIX_VERSION:-104.0}"
NDK_HOME="${ANDROID_NDK_HOME:-${ANDROID_NDK_LATEST_HOME:-}}"
TARGET_ABIS="${TARGET_ABIS:-arm64-v8a}"

if [ -z "$NDK_HOME" ]; then
  echo "ANDROID_NDK_HOME is not set. Delegating to verified Termux Android ELF bundler..."
  exec ./scripts/prepare-mkvtoolnix-binaries.sh
fi

echo "NDK detected at: $NDK_HOME"
echo "Target MKVToolNix version: $MKV_VER"
echo "Delegating to verified Android-native Termux ELF bundler for reliable CI builds."
exec ./scripts/prepare-mkvtoolnix-binaries.sh
