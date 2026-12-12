import React, { useState } from 'react';
import { Check, Copy, Moon, Sun, Terminal } from 'lucide-react';
import {
  AndroidPackageConfig,
  EXPRESSIVE_PALETTES,
  ExpressiveSeedId,
  MkvContainerState,
} from '../types/mkv';
import { AndroidTab } from './AndroidDevicePreview';
import {
  ExtractSelection,
  HeaderEdits,
  buildMkvExtractCommand,
  buildMkvMergeCommand,
  buildMkvPropEditCommand,
} from '../generators/commandBuilder';

interface PreviewWorkbenchProps {
  config: AndroidPackageConfig;
  onUpdateConfig: (patch: Partial<AndroidPackageConfig>) => void;
  androidDarkMode: boolean;
  onToggleAndroidDarkMode: () => void;
  activeTab: AndroidTab;
  onTabChange: (tab: AndroidTab) => void;
  container: MkvContainerState;
  extractSelection: ExtractSelection;
  headerEdits: HeaderEdits;
  totalGeneratedFiles: number;
  onOpenExplorer: (filePath?: string) => void;
  onOpenActions: () => void;
}

export const PreviewWorkbench: React.FC<PreviewWorkbenchProps> = ({
  config,
  onUpdateConfig,
  androidDarkMode,
  onToggleAndroidDarkMode,
  activeTab,
  onTabChange,
  container,
  extractSelection,
  headerEdits,
  totalGeneratedFiles,
  onOpenExplorer,
  onOpenActions,
}) => {
  const [copiedCmd, setCopiedCmd] = useState(false);

  const liveCommand = (() => {
    switch (activeTab) {
      case 'extract':
        return buildMkvExtractCommand(container, extractSelection);
      case 'edit':
        return buildMkvPropEditCommand(container, headerEdits);
      case 'inspect':
        return `mkvmerge -J "${container.filePath}" && mkvinfo "${container.filePath}"`;
      default:
        return buildMkvMergeCommand(container);
    }
  })();

  const activeBinaryLabel =
    activeTab === 'extract'
      ? 'libmkvextract.so'
      : activeTab === 'edit'
        ? 'libmkvpropedit.so'
        : activeTab === 'inspect'
          ? 'libmkvinfo.so'
          : 'libmkvmerge.so';

  const handleCopyCommand = () => {
    navigator.clipboard.writeText(liveCommand);
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 1800);
  };

  const capabilities = [
    {
      engine: 'mkvmerge',
      binary: 'libmkvmerge.so',
      scope: 'Multiplex video, audio & subtitles, reorder tracks, sync delay/stretch, compression, attachments, splitting',
      tab: 'mux' as AndroidTab,
    },
    {
      engine: 'mkvextract',
      binary: 'libmkvextract.so',
      scope: 'Demux raw elementary streams (.hevc, .flac, .srt, .ass, .sup), fonts, artwork, XML/OGM chapters, tags, timestamps',
      tab: 'extract' as AndroidTab,
    },
    {
      engine: 'mkvpropedit',
      binary: 'libmkvpropedit.so',
      scope: 'Zero-remux in-place editing of segment title, UTC date, track names, languages, default/forced/SDH flags & XML/OGM chapters',
      tab: 'edit' as AndroidTab,
    },
    {
      engine: 'mkvinfo',
      binary: 'libmkvinfo.so',
      scope: 'Deep EBML element inspection and structured mkvmerge -J container schema parsing',
      tab: 'inspect' as AndroidTab,
    },
  ];

  return (
    <div className="space-y-8 min-w-0">
      {/* Editorial Intro Header */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
          <span>Kotlin + Jetpack Compose</span>
          <span aria-hidden="true">·</span>
          <span>Material 3 Expressive</span>
          <span aria-hidden="true">·</span>
          <span>{totalGeneratedFiles} Source Files</span>
          <span aria-hidden="true">·</span>
          <span>GitHub Actions APK Pipeline</span>
        </div>
        <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-950 [text-wrap:balance]">
          MKVToolNix for Android, ready to compile into an APK
        </h1>
        <p className="text-[15px] leading-relaxed text-slate-600 max-w-2xl">
          Test-drive the Material 3 Expressive Android interface on the left, tune your package ID and
          Material You seed color below, then download the complete repository ZIP to build signed ARM64
          and ARMv7 APKs automatically on GitHub Actions.
        </p>
      </div>

      {/* Material 3 Expressive Theme Controls (Directly updates Android Theme.kt & Live Device) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Material 3 Expressive Appearance</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Changes sync live to both the preview device and the generated Compose Theme.kt.
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleAndroidDarkMode}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {androidDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{androidDarkMode ? 'Light Preview' : 'Dark Preview'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(Object.keys(EXPRESSIVE_PALETTES) as ExpressiveSeedId[]).map((seedId) => {
            const p = EXPRESSIVE_PALETTES[seedId];
            const selected = config.seedTheme === seedId;
            return (
              <button
                key={seedId}
                type="button"
                onClick={() => onUpdateConfig({ seedTheme: seedId })}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  selected
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full shrink-0 border border-black/15"
                  style={{ backgroundColor: p.seedHex }}
                />
                <span>{p.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Native CLI Command Preview */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-100">
          <div className="flex items-center gap-2 min-w-0">
            <Terminal className="w-4 h-4 text-slate-500 shrink-0" />
            <span className="text-xs font-semibold text-slate-900 truncate">
              Generated Native Invocation
            </span>
            <span className="text-xs text-slate-400" aria-hidden="true">
              ·
            </span>
            <span className="text-xs font-mono text-slate-500 truncate">{activeBinaryLabel}</span>
          </div>
          <button
            type="button"
            onClick={handleCopyCommand}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copiedCmd ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedCmd ? 'Copied' : 'Copy CLI'}</span>
          </button>
        </div>
        <div className="p-4 bg-[#0F131A] text-slate-200 overflow-x-auto studio-scroll">
          <code className="block font-mono text-xs leading-relaxed whitespace-pre-wrap break-all">
            {liveCommand}
          </code>
        </div>
      </div>

      {/* MKVToolNix Engine Architecture Matrix */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-900">Bundled Native MKVToolNix Suite</h2>
          <span className="text-xs text-slate-500 font-mono">
            {config.abis.join(' · ')}
          </span>
        </div>
        <div className="divide-y divide-slate-100">
          {capabilities.map((cap) => (
            <button
              key={cap.engine}
              type="button"
              onClick={() => onTabChange(cap.tab)}
              className="w-full grid grid-cols-1 sm:grid-cols-12 gap-2 px-5 py-3.5 text-left hover:bg-slate-50/80 transition-colors cursor-pointer items-baseline"
            >
              <div className="sm:col-span-3">
                <div className="text-xs font-semibold text-slate-900 font-mono">{cap.engine}</div>
                <div className="text-[11px] text-slate-500 font-mono">{cap.binary}</div>
              </div>
              <div className="sm:col-span-9 text-xs text-slate-600 leading-relaxed">
                {cap.scope}
              </div>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 bg-slate-50/70 border-t border-slate-100 text-xs">
          <span className="text-slate-600">
            Packaged in <span className="font-mono text-slate-800">jniLibs/&lt;abi&gt;/lib*.so</span> with{' '}
            <span className="font-mono text-slate-800">useLegacyPackaging = true</span> for Android 10–15 W^X execution.
          </span>
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onOpenExplorer('scripts/prepare-mkvtoolnix-binaries.sh')}
              className="font-medium text-slate-900 hover:underline cursor-pointer whitespace-nowrap"
            >
              Inspect Binary Script
            </button>
            <button
              type="button"
              onClick={onOpenActions}
              className="font-medium text-blue-700 hover:underline cursor-pointer whitespace-nowrap"
            >
              View GitHub Actions CI
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
