import React from 'react';
import { RotateCcw } from 'lucide-react';
import {
  AndroidPackageConfig,
  DEFAULT_PACKAGE_CONFIG,
  EXPRESSIVE_PALETTES,
  ExpressiveSeedId,
  TargetAbi,
} from '../types/mkv';

interface PackageConfigPanelProps {
  config: AndroidPackageConfig;
  onUpdateConfig: (patch: Partial<AndroidPackageConfig>) => void;
  onResetConfig: () => void;
}

const ALL_ABIS: { id: TargetAbi; label: string; detail: string }[] = [
  { id: 'arm64-v8a', label: 'arm64-v8a', detail: 'Modern 64-bit Android phones & tablets (Recommended)' },
  { id: 'armeabi-v7a', label: 'armeabi-v7a', detail: 'Legacy 32-bit ARM devices' },
  { id: 'x86_64', label: 'x86_64', detail: 'Android Studio emulators & Chromebooks' },
];

export const PackageConfigPanel: React.FC<PackageConfigPanelProps> = ({
  config,
  onUpdateConfig,
  onResetConfig,
}) => {
  const toggleAbi = (abi: TargetAbi) => {
    const exists = config.abis.includes(abi);
    if (exists && config.abis.length === 1) return; // Always keep at least one ABI
    onUpdateConfig({
      abis: exists ? config.abis.filter((a) => a !== abi) : [...config.abis, abi],
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            Android Package Configuration
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Customize your Gradle coordinates, SDK targets, native ABI architectures, and GitHub Actions workflow options. All generated Kotlin and YAML files update immediately.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetConfig}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Defaults</span>
        </button>
      </div>

      {/* App Identity & Versioning */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <h2 className="text-sm font-semibold text-slate-900">Application Identity &amp; SDK Levels</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">App Name</label>
            <input
              type="text"
              value={config.appName}
              onChange={(e) => onUpdateConfig({ appName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:border-slate-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Application ID (Package Name)
            </label>
            <input
              type="text"
              value={config.applicationId}
              onChange={(e) =>
                onUpdateConfig({
                  applicationId: e.target.value.replace(/[^a-zA-Z0-9._]/g, ''),
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono outline-none focus:border-slate-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Version Name</label>
            <input
              type="text"
              value={config.versionName}
              onChange={(e) => onUpdateConfig({ versionName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono outline-none focus:border-slate-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Version Code</label>
            <input
              type="number"
              min={1}
              value={config.versionCode}
              onChange={(e) =>
                onUpdateConfig({ versionCode: Math.max(1, parseInt(e.target.value, 10) || 1) })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono tabular-nums outline-none focus:border-slate-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Min SDK</label>
            <select
              value={config.minSdk}
              onChange={(e) => onUpdateConfig({ minSdk: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono bg-white outline-none focus:border-slate-500"
            >
              <option value={26}>API 26 (Android 8.0)</option>
              <option value={28}>API 28 (Android 9)</option>
              <option value={29}>API 29 (Android 10)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Target SDK</label>
            <select
              value={config.targetSdk}
              onChange={(e) => onUpdateConfig({ targetSdk: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono bg-white outline-none focus:border-slate-500"
            >
              <option value={35}>API 35 (Android 15)</option>
              <option value={36}>API 36 (Android 16)</option>
              <option value={37}>API 37 (Android 17)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Compile SDK</label>
            <select
              value={config.compileSdk}
              onChange={(e) => onUpdateConfig({ compileSdk: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono bg-white outline-none focus:border-slate-500"
            >
              <option value={35}>API 35 (Android 15)</option>
              <option value={36}>API 36 (Android 16)</option>
              <option value={37}>API 37 (Android 17)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Native ABIs & Binary Bundling */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <h2 className="text-sm font-semibold text-slate-900">
          Native MKVToolNix ABIs &amp; Packaging Strategy
        </h2>

        <div className="space-y-2">
          {ALL_ABIS.map((abi) => {
            const active = config.abis.includes(abi.id);
            return (
              <label
                key={abi.id}
                className="flex items-center justify-between gap-4 p-3 rounded-xl border border-slate-200 hover:bg-slate-50/70 cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => toggleAbi(abi.id)}
                    className="w-4 h-4 accent-slate-900 rounded"
                  />
                  <div>
                    <div className="text-xs font-mono font-semibold text-slate-900">{abi.label}</div>
                    <div className="text-xs text-slate-500">{abi.detail}</div>
                  </div>
                </div>
              </label>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => onUpdateConfig({ binaryMode: 'termux-prebuilt' })}
            className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
              config.binaryMode === 'termux-prebuilt'
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <div className="text-xs font-semibold">Termux Android Native ELF (Recommended)</div>
            <div
              className={`text-[11px] mt-1 leading-relaxed ${
                config.binaryMode === 'termux-prebuilt' ? 'text-slate-300' : 'text-slate-500'
              }`}
            >
              Fetches prebuilt ARM64/ARMv7 mkvtoolnix &amp; shared libs in ~45s inside GitHub Actions.
            </div>
          </button>

          <button
            type="button"
            onClick={() => onUpdateConfig({ binaryMode: 'ndk-source-build' })}
            className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
              config.binaryMode === 'ndk-source-build'
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <div className="text-xs font-semibold">NDK Toolchain Entry Script</div>
            <div
              className={`text-[11px] mt-1 leading-relaxed ${
                config.binaryMode === 'ndk-source-build' ? 'text-slate-300' : 'text-slate-500'
              }`}
            >
              Routes CI through scripts/build-mkvtoolnix-ndk.sh with automatic safe fallback.
            </div>
          </button>
        </div>
      </div>

      {/* Material 3 Expressive & CI Options */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <h2 className="text-sm font-semibold text-slate-900">
          Material 3 Expressive &amp; Release Automation
        </h2>

        <div className="flex flex-wrap gap-2">
          {(Object.keys(EXPRESSIVE_PALETTES) as ExpressiveSeedId[]).map((seedId) => {
            const p = EXPRESSIVE_PALETTES[seedId];
            const selected = config.seedTheme === seedId;
            return (
              <button
                key={seedId}
                type="button"
                onClick={() => onUpdateConfig({ seedTheme: seedId })}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border cursor-pointer ${
                  selected
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full border border-black/15"
                  style={{ backgroundColor: p.seedHex }}
                />
                <span>{p.name}</span>
              </button>
            );
          })}
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-100">
          <label className="flex items-center gap-3 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={config.enableDynamicColor}
              onChange={(e) => onUpdateConfig({ enableDynamicColor: e.target.checked })}
              className="w-4 h-4 accent-slate-900 rounded"
            />
            <span>Enable Android 12+ Material You Wallpaper Dynamic Color (with curated Expressive fallback)</span>
          </label>
          <label className="flex items-center gap-3 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={config.includeSigningStep}
              onChange={(e) => onUpdateConfig({ includeSigningStep: e.target.checked })}
              className="w-4 h-4 accent-slate-900 rounded"
            />
            <span>Include optional Release APK keystore signing step in GitHub Actions workflow</span>
          </label>
          <label className="flex items-center gap-3 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={config.includeReleasePublish}
              onChange={(e) => onUpdateConfig({ includeReleasePublish: e.target.checked })}
              className="w-4 h-4 accent-slate-900 rounded"
            />
            <span>Automatically publish GitHub Releases with attached APKs when pushing v* tags</span>
          </label>
        </div>

        <div className="text-[11px] text-slate-500 pt-1">
          Default config preset: {DEFAULT_PACKAGE_CONFIG.applicationId} · MKVToolNix v
          {config.mkvToolNixVersion}
        </div>
      </div>
    </div>
  );
};
