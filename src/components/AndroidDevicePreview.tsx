import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Bookmark,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Database,
  Download,
  FileAudio,
  FileVideo,
  FolderOpen,
  History,
  Image as ImageIcon,
  Layers,
  Link2,
  Loader2,
  Paperclip,
  Play,
  Plus,
  Scissors,
  Search,
  Settings,
  Sliders,
  Subtitles,
  Terminal,
  Trash2,
  Type,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import {
  AdvancedMkvSettings,
  DEFAULT_ADVANCED_MKV_SETTINGS,
  EXPRESSIVE_PALETTES,
  ExpressiveSeedId,
  MkvChapter,
  MkvContainerState,
  MkvJob,
  MkvTrack,
} from '../types/mkv';
import { ISO_LANGUAGES, createExternalTrackFromFile, formatBytes, formatDuration } from '../data/sampleContainers';
import {
  ExtractSelection,
  HeaderEdits,
  buildMkvExtractCommand,
  buildMkvMergeCommand,
  buildMkvPropEditCommand,
  codecToExtension,
} from '../generators/commandBuilder';

export type AndroidTab = 'mux' | 'extract' | 'edit' | 'inspect' | 'jobs';

interface AndroidDevicePreviewProps {
  appName: string;
  versionName?: string;
  versionCode?: number;
  mkvToolNixVersion?: string;
  seedTheme: ExpressiveSeedId;
  darkMode: boolean;
  activeTab: AndroidTab;
  onTabChange: (tab: AndroidTab) => void;
  container: MkvContainerState;
  onUpdateContainer: (updater: (prev: MkvContainerState) => MkvContainerState) => void;
  extractSelection: ExtractSelection;
  onUpdateExtractSelection: (updater: (prev: ExtractSelection) => ExtractSelection) => void;
  headerEdits: HeaderEdits;
  onUpdateHeaderEdits: (updater: (prev: HeaderEdits) => HeaderEdits) => void;
  jobs: MkvJob[];
  onRunJob: (title: string, tool: MkvJob['tool'], command: string, summary: string) => void;
  onCancelJob: (jobId: string) => void;
  onSelectSample: (sampleId: string) => void;
  sampleOptions: { id: string; fileName: string }[];
}

const QUICK_LANGS = ['eng', 'jpn', 'hin', 'tam', 'tel', 'spa', 'fre', 'ger', 'kor', 'und'];

const BCP47_OPTIONS = [
  { code: 'en', label: 'English (en)' },
  { code: 'en-US', label: 'English (United States)' },
  { code: 'en-GB', label: 'English (United Kingdom)' },
  { code: 'ja-JP', label: 'Japanese (Japan)' },
  { code: 'hi-IN', label: 'Hindi (India)' },
  { code: 'ta-IN', label: 'Tamil (India)' },
  { code: 'te-IN', label: 'Telugu (India)' },
  { code: 'ml-IN', label: 'Malayalam (India)' },
  { code: 'kn-IN', label: 'Kannada (India)' },
  { code: 'bn-IN', label: 'Bengali (India)' },
  { code: 'mr-IN', label: 'Marathi (India)' },
  { code: 'es-ES', label: 'Spanish (Spain)' },
  { code: 'es-419', label: 'Spanish (Latin America)' },
  { code: 'fr-FR', label: 'French (France)' },
  { code: 'de-DE', label: 'German (Germany)' },
  { code: 'it-IT', label: 'Italian (Italy)' },
  { code: 'pt-BR', label: 'Portuguese (Brazil)' },
  { code: 'ru-RU', label: 'Russian (Russia)' },
  { code: 'ko-KR', label: 'Korean (South Korea)' },
  { code: 'zh-Hans', label: 'Chinese (Simplified)' },
  { code: 'zh-Hant', label: 'Chinese (Traditional)' },
  { code: 'ar-SA', label: 'Arabic' },
  { code: 'tr-TR', label: 'Turkish (Turkey)' },
  { code: 'vi-VN', label: 'Vietnamese' },
  { code: 'th-TH', label: 'Thai' },
  { code: 'id-ID', label: 'Indonesian' },
  { code: 'pl-PL', label: 'Polish' },
  { code: 'nl-NL', label: 'Dutch' },
  { code: 'uk-UA', label: 'Ukrainian' },
  { code: 'und', label: 'Undetermined (und)' },
];

const SUBTITLE_CHARSET_OPTIONS = [
  { code: 'UTF-8', label: 'UTF-8 (Unicode — Recommended)' },
  { code: 'UTF-16LE', label: 'UTF-16 Little Endian' },
  { code: 'UTF-16BE', label: 'UTF-16 Big Endian' },
  { code: 'WINDOWS-1252', label: 'Windows-1252 (Western European)' },
  { code: 'ISO-8859-1', label: 'ISO-8859-1 (Latin-1)' },
  { code: 'WINDOWS-1250', label: 'Windows-1250 (Central European)' },
  { code: 'WINDOWS-1251', label: 'Windows-1251 (Cyrillic)' },
  { code: 'WINDOWS-1253', label: 'Windows-1253 (Greek)' },
  { code: 'WINDOWS-1254', label: 'Windows-1254 (Turkish)' },
  { code: 'WINDOWS-1255', label: 'Windows-1255 (Hebrew)' },
  { code: 'WINDOWS-1256', label: 'Windows-1256 (Arabic)' },
  { code: 'SHIFT_JIS', label: 'Shift_JIS (Japanese)' },
  { code: 'EUC-KR', label: 'EUC-KR (Korean)' },
  { code: 'GB18030', label: 'GB18030 (Simplified Chinese)' },
  { code: 'BIG5', label: 'Big5 (Traditional Chinese)' },
  { code: 'TIS-620', label: 'TIS-620 (Thai)' },
];

const CHANGELOG_ITEMS = [
  {
    version: 'v1.7.0',
    title: 'Android 17 (API 37) & Material 3 Expressive 1.5 Edition',
    bullets: [
      'Upgraded target & compile SDK to Android 17 (API 37), AGP 9.1.1, Gradle 9.3.1, Kotlin 2.2.10 & Compose Material 3 1.5.0',
      'Official MaterialExpressiveTheme (MotionScheme.expressive), MediumFlexibleTopAppBar, HorizontalFloatingToolbar, LinearWavyProgressIndicator, ContainedLoadingIndicator & MaterialShapes',
      'Android 16/17 Live Updates promoted progress notifications (NotificationCompat.ProgressStyle) for active mux/extract/patch jobs',
      'Full Predictive Back gesture choreography, System Photo Picker for Cover Art & Multi-Window Drag-and-Drop MKV/track input',
      'Adaptive WindowSizeClass layouts (Floating Pill Dock, Foldable NavigationRail & Tablet Two-Pane Inspector) + Dynamic Contrast (System/Standard/Medium/High)',
      'Android 17 semantic haptics, pill-to-squircle morphing CTA, checkmark-morphing switches & 16 KB ELF page-size compliance',
    ],
  },
  {
    version: 'v1.6.0',
    title: 'Zero-Copy In-Place Engine, Direct Storage & Advanced Toolkit',
    bullets: [
      'True Zero-Copy In-Place mkvpropedit via Direct Storage Access — patches headers, attachments, tags & chapters in milliseconds without rewriting the MKV',
      'All 6 In-Place capabilities: Cover Art/Attachment add/replace/rename/delete, Track Statistics Tags, Video Geometry/Crop/3D/HDR10, Global XML Tags, Segment Linking UIDs, and Matroska v4 Flags + BCP 47 IETF',
      'Interactive Job Notification Cancel & Completion actions plus Low-Battery Queue Guard',
      '7 optional power features toggleable in Settings → Advanced MKVToolNix Settings (Lossless Trim, Audio Core/SBR, Video HDR/FPS, v4 Flags, WebM/Charset/Sanitizer, Pro CLI Mode, Container Health Audit & YouTube Chapter Paste)',
      'Removed floating routine toasts; integrated dismissible Inline Error & Battery Banners directly into the UI',
    ],
  },
  {
    version: 'v1.5.2',
    title: 'Structured Inspector, Compact Controls & Full MD3E Parity',
    bullets: [
      'Structured Container Inspector (Container, Media Streams, Attachments & Chapters) replacing raw JSON',
      'Compact 24dp remove-input close button on Media Summary card',
      'Streamlined single-pill floating action button without extra chevron dropdown arrow',
      'Full Material 3 Expressive APK parity: overlay floating docks, press-scale springs, primaryContainer pills, unobscured Tri-Tone swatches & pill snackbars',
    ],
  },
  {
    version: 'v1.5.1',
    title: 'Web Preview Visual Parity (Fonts & Lucide Icons)',
    bullets: [
      'Bundled Plus Jakarta Sans, DM Sans & JetBrains Mono fonts offline in APK',
      '100% exact 2px Lucide stroke icons across all tabs, buttons, and sheets',
      'Matched dual-tone M-Stream logo, rotated diamond badges & Amethyst palette',
      'Aligned Floating Pill Action Toolbar & Welcome Canvas capability chips',
    ],
  },
  {
    version: 'v1.5.0',
    title: 'Complete Material 3 Expressive Edition',
    bullets: [
      'Organic geometric shape badges: squircle video, clover audio, diamond subs & SoftBurst completion seal',
      'Tactile press corner-morphing checkboxes & persisted Tactile Haptics toggle in Settings',
      'Floating Pill Action Toolbar on Mux with rotating squircle-to-circle + More drawer',
      'Interactive Chapter Timeline scrubber with floating spring callout & row highlight',
      'Inspector instant Search Pill with live JSON & EBML match filtering',
      'Android 16 Tri-Tone Palette Swatches, 28dp sheet drag handles & rotating SoftBurst welcome halo',
    ],
  },
  {
    version: 'v1.4.0',
    title: 'Material 3 Expressive Edition',
    bullets: [
      'Expressive spring physics & Android Predictive Back support',
      'Android 16 segmented card stacks (22dp outer / 5dp inner seams)',
      'Emphasized variable typography with tabular numerals & tight tracking',
      'Detached floating pill bottom navigation bar with soft bottom scrim',
      'Expressive SplitButtons on Mux, Headers & Chapters (Overwrite / Save Copy)',
      'Connected morphing ButtonGroups on Track Filters, Edit tabs, Inspect & Theme',
      'Animated sinusoidal wavy progress bar & shape-morphing clover/squircle loader',
      'Dynamic cover-art ambient glow & visual container composition bar',
    ],
  },
  {
    version: 'v1.3.0',
    title: 'Modern UI Overhaul & ARM64-Only',
    bullets: [
      'Minimal M-Stream logo & scroll-aware top bar with Settings sheet',
      'Theme Switcher (System, Dark, OLED Pure Black, Light) & 5 accent palettes',
      'Pinned sticky action bars, collapsible accordions & compact Media Summary strip',
      'Welcome Canvas with Recent Files + live Cover Art thumbnail previews',
      'Color-coded track badges, proportion bars, micro-chips & quick ISO language chips',
      'Jobs overhaul (elapsed time, size delta, Clear Finished & collapsible logs)',
      'Header dirty badges, visual Chapter timeline & syntax-colored Inspector',
      'ARM64-v8a-only release builds + Changelog & About inside Settings',
    ],
  },
  {
    version: 'v1.2.0',
    title: 'Overwrite Original MKV',
    bullets: [
      'One-tap Overwrite Original MKV toggle persisted across sessions',
      'Zero-copy atomic swap / SAF write-back with temp cache cleanup',
    ],
  },
  {
    version: 'v1.1.0',
    title: 'Cover Art, Cache Hygiene & Version Info',
    bullets: [
      'Dedicated + Cover picker auto-tagging cover.jpg / cover.png / cover.webp',
      'Remove Input button & live MKVToolNix binary version queries',
    ],
  },
  {
    version: 'v1.0.0',
    title: 'Initial Android Release',
    bullets: ['Native mkvmerge, mkvextract, mkvpropedit & mkvinfo Android engine'],
  },
];

function segmentedRadiusClass(index: number, count: number): string {
  if (count <= 1) return 'rounded-[20px]';
  if (index === 0) return 'rounded-t-[20px] rounded-b-[5px]';
  if (index === count - 1) return 'rounded-t-[5px] rounded-b-[20px]';
  return 'rounded-[5px]';
}

const ExpressiveMorphingLoader: React.FC<{
  containerColor: string;
  color: string;
  size?: number;
}> = ({ containerColor, color, size = 28 }) => (
  <div
    className="rounded-full flex items-center justify-center shrink-0"
    style={{ width: size, height: size, backgroundColor: containerColor }}
  >
    <svg
      width={Math.round(size * 0.62)}
      height={Math.round(size * 0.62)}
      viewBox="0 0 24 24"
      fill="none"
      className="animate-spin"
      style={{ animationDuration: '2.2s' }}
    >
      <path
        d="M12 2.2C14.7 2.2 15.6 4.7 17.7 6.3C19.8 7.9 21.8 9.3 21.8 12C21.8 14.7 19.3 15.6 17.7 17.7C16.1 19.8 14.7 21.8 12 21.8C9.3 21.8 8.4 19.3 6.3 17.7C4.2 16.1 2.2 14.7 2.2 12C2.2 9.3 4.7 8.4 6.3 6.3C7.9 4.2 9.3 2.2 12 2.2Z"
        fill={color}
      />
    </svg>
  </div>
);

const SOFT_BURST_PATH = (() => {
  const lobes = 10;
  const steps = 60;
  const pts: string[] = [];
  for (let i = 0; i < steps; i++) {
    const theta = (i / steps) * Math.PI * 2;
    const r = 10.2 + 1.5 * Math.cos(lobes * theta);
    const x = 12 + r * Math.cos(theta);
    const y = 12 + r * Math.sin(theta);
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return `${pts.join(' ')} Z`;
})();

const SoftBurstBadge: React.FC<{
  bg: string;
  size: number;
  spin?: boolean;
  children?: React.ReactNode;
}> = ({ bg, size, spin = false, children }) => (
  <div
    className="relative flex items-center justify-center shrink-0"
    style={{ width: size, height: size }}
  >
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={spin ? 'animate-spin' : undefined}
      style={spin ? { animationDuration: '20s' } : undefined}
    >
      <path d={SOFT_BURST_PATH} fill={bg} />
    </svg>
    {children && <div className="absolute inset-0 flex items-center justify-center">{children}</div>}
  </div>
);

const TriToneSwatch: React.FC<{
  primary: string;
  secondary: string;
  tertiary: string;
  selected: boolean;
}> = ({ primary, secondary, tertiary, selected }) => (
  <div
    className="w-7 h-7 rounded-full flex items-center justify-center transition-transform duration-200"
    style={{
      border: selected ? `2px solid ${primary}` : '1.5px solid transparent',
      transform: selected ? 'scale(1.06)' : 'scale(1)',
    }}
  >
    <svg width="20" height="20" viewBox="0 0 20 20" className="rounded-full overflow-hidden">
      <path d="M0,0 H20 V10 H0 Z" fill={primary} />
      <path d="M0,10 H10 V20 H0 Z" fill={secondary} />
      <path d="M10,10 H20 V20 H10 Z" fill={tertiary} />
    </svg>
  </div>
);

const ExpressiveWavyProgress: React.FC<{
  progress: number;
  color: string;
  trackColor: string;
}> = ({ progress, color, trackColor }) => {
  const clamped = Math.max(0, Math.min(100, progress));
  const amp = clamped >= 98 ? 0 : clamped <= 1 ? 1.8 : 2.3;
  const width = 220;
  const activeX = (width * clamped) / 100;
  const wavePath = useMemo(() => {
    const step = 3;
    const pts: string[] = [];
    for (let x = 0; x <= activeX; x += step) {
      const y = 6 + Math.sin((x / 18) * Math.PI * 2) * amp;
      pts.push(`${x === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    if (pts.length === 0) return 'M0,6 L2,6';
    return pts.join(' ');
  }, [activeX, amp]);

  return (
    <div className="w-full h-3 flex items-center overflow-hidden">
      <svg viewBox="0 0 220 12" preserveAspectRatio="none" className="w-full h-3">
        <line
          x1={Math.min(width, activeX + 4)}
          y1="6"
          x2={width}
          y2="6"
          stroke={trackColor}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d={wavePath}
          stroke={color}
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    </div>
  );
};

interface ConnectedOption<T extends string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
}

function ConnectedButtonGroup<T extends string>({
  options,
  selected,
  onSelect,
  activeBg,
  activeFg,
  idleBg,
  idleFg,
}: {
  options: readonly ConnectedOption<T>[];
  selected: T;
  onSelect: (id: T) => void;
  activeBg: string;
  activeFg: string;
  idleBg: string;
  idleFg: string;
}) {
  return (
    <div className="flex items-center gap-[2.5px] w-full">
      {options.map((opt, idx) => {
        const isSelected = opt.id === selected;
        const radiusClass = isSelected
          ? 'rounded-full'
          : idx === 0
            ? 'rounded-l-full rounded-r-[6px]'
            : idx === options.length - 1
              ? 'rounded-r-full rounded-l-[6px]'
              : 'rounded-[6px]';
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onSelect(opt.id)}
            className={`flex items-center justify-center gap-1 py-1.5 px-1.5 text-[10px] cursor-pointer transition-all duration-300 ease-out whitespace-nowrap overflow-hidden ${radiusClass} ${
              isSelected ? 'flex-[1.22] font-bold' : 'flex-[0.93] font-semibold'
            }`}
            style={{
              backgroundColor: isSelected ? activeBg : idleBg,
              color: isSelected ? activeFg : idleFg,
            }}
          >
            {opt.icon}
            <span className="truncate">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

const CompositionBar: React.FC<{
  videoBytes: number;
  audioBytes: number;
  subBytes: number;
  attachmentBytes: number;
  colors: { videoFg: string; audioFg: string; subFg: string; attachmentFg: string };
  mutedColor: string;
  trackBg: string;
}> = ({ videoBytes, audioBytes, subBytes, attachmentBytes, colors, mutedColor, trackBg }) => {
  const total = videoBytes + audioBytes + subBytes + attachmentBytes;
  if (total <= 0) return null;
  const segs = [
    { label: 'Video', bytes: videoBytes, color: colors.videoFg },
    { label: 'Audio', bytes: audioBytes, color: colors.audioFg },
    { label: 'Subs', bytes: subBytes, color: colors.subFg },
    { label: 'Attach', bytes: attachmentBytes, color: colors.attachmentFg },
  ].filter((s) => s.bytes > 0);

  return (
    <div className="space-y-1.5 pt-1">
      <div className="flex gap-[2px] h-[7px] rounded-full overflow-hidden" style={{ backgroundColor: trackBg }}>
        {segs.map((seg) => (
          <div
            key={seg.label}
            className="h-full rounded-[3px] transition-all duration-300"
            style={{
              flex: Math.max(0.035, seg.bytes / total),
              backgroundColor: seg.color,
            }}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[9.5px] tabular-nums">
        {segs.map((seg) => {
          const pct = Math.max(1, Math.round((seg.bytes * 100) / total));
          return (
            <span key={seg.label} className="flex items-center gap-1" style={{ color: mutedColor }}>
              <span className="w-[6px] h-[6px] rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
              <span className="font-semibold">
                {seg.label} {pct}%
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
};

const ExpressiveActionPill: React.FC<{
  label: string;
  icon: React.ReactNode;
  disabled?: boolean;
  onClick: () => void;
  primaryBg: string;
  primaryFg: string;
}> = ({ label, icon, disabled, onClick, primaryBg, primaryFg }) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onClick}
    className="flex items-center gap-1.5 px-3.5 py-2 rounded-full active:rounded-[12px] text-[11px] font-extrabold tracking-[-0.01em] shrink-0 cursor-pointer active:scale-95 transition-all duration-150 disabled:opacity-40"
    style={{ backgroundColor: primaryBg, color: primaryFg }}
  >
    {icon}
    <span>{label}</span>
  </button>
);

const ExpressiveSwitchThumb: React.FC<{
  checked: boolean;
  onToggle: () => void;
  primary: string;
  onPrimary: string;
  trackOff: string;
  thumbOff: string;
  borderOff: string;
  compact?: boolean;
}> = ({ checked, onToggle, primary, onPrimary, trackOff, thumbOff, borderOff, compact = false }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={onToggle}
    className={`${compact ? 'w-10 h-5.5' : 'w-11 h-6'} rounded-full p-0.5 transition-colors duration-200 cursor-pointer shrink-0 flex items-center`}
    style={{
      backgroundColor: checked ? primary : trackOff,
      border: `1.5px solid ${checked ? primary : borderOff}`,
    }}
  >
    <span
      className={`${compact ? 'w-4 h-4' : 'w-[18px] h-[18px]'} rounded-full flex items-center justify-center transition-transform duration-200 ${
        checked ? (compact ? 'translate-x-[17px]' : 'translate-x-[19px]') : 'translate-x-0'
      }`}
      style={{
        backgroundColor: checked ? onPrimary : thumbOff,
        color: checked ? primary : trackOff,
      }}
    >
      {checked ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : <X className="w-2.5 h-2.5 stroke-[2.8]" />}
    </span>
  </button>
);

const StudioLogoSvg: React.FC<{ size?: number; accent: string }> = ({ size = 28, accent }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className="shrink-0">
    <defs>
      <linearGradient id="previewLogoBg" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#151C2B" />
        <stop offset="100%" stopColor="#090D16" />
      </linearGradient>
    </defs>
    <rect x="0.5" y="0.5" width="31" height="31" rx="8.5" fill="url(#previewLogoBg)" stroke="rgba(255,255,255,0.14)" />
    <path
      d="M8.5 21.5V9.2L16 16.2L23.5 9.2V21.5"
      stroke="#F8FAFC"
      strokeWidth="3.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M10 25.2H22" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

function parseTsSeconds(ts: string): number {
  const clean = ts.trim().split('.')[0] || '';
  const parts = clean.split(':').map((n) => parseInt(n, 10) || 0);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

export const AndroidDevicePreview: React.FC<AndroidDevicePreviewProps> = ({
  appName,
  versionName = '1.7.0',
  versionCode = 10,
  mkvToolNixVersion = '104.0',
  seedTheme,
  darkMode,
  activeTab,
  onTabChange,
  container,
  onUpdateContainer,
  extractSelection,
  onUpdateExtractSelection,
  headerEdits,
  onUpdateHeaderEdits,
  jobs,
  onRunJob,
  onCancelJob,
  onSelectSample,
  sampleOptions,
}) => {
  const [localThemeMode, setLocalThemeMode] = useState<'system' | 'dark' | 'oled' | 'light'>('system');
  const [localContrastLevel, setLocalContrastLevel] = useState<'system' | 'standard' | 'medium' | 'high'>('system');
  const [localAccent, setLocalAccent] = useState<ExpressiveSeedId>(seedTheme);
  const [isDragOverPhone, setIsDragOverPhone] = useState(false);

  useEffect(() => {
    setLocalAccent(seedTheme);
  }, [seedTheme]);

  const effectiveDark =
    localThemeMode === 'system' ? darkMode : localThemeMode === 'dark' || localThemeMode === 'oled';
  const isOled = localThemeMode === 'oled';
  const palette = EXPRESSIVE_PALETTES[localAccent];
  const baseT = effectiveDark ? palette.dark : palette.light;
  const t = useMemo(() => {
    const base = !effectiveDark
      ? baseT
      : isOled
        ? {
            ...baseT,
            surface: '#000000',
            surfaceContainerLow: '#0A0D13',
            surfaceContainer: '#111620',
            surfaceContainerHigh: '#19202E',
            outlineVariant: '#293448',
          }
        : {
            ...baseT,
            surface: '#0D1117',
            surfaceContainerLow: '#131923',
            surfaceContainer: '#19212E',
            surfaceContainerHigh: '#212B3B',
            outlineVariant: '#334157',
          };
    if (localContrastLevel === 'high') {
      return {
        ...base,
        onSurface: effectiveDark ? '#FFFFFF' : '#000000',
        onSurfaceVariant: effectiveDark ? '#E2E8F0' : '#1E293B',
        outlineVariant: effectiveDark ? '#94A3B8' : '#475569',
      };
    }
    if (localContrastLevel === 'medium') {
      return {
        ...base,
        onSurfaceVariant: effectiveDark ? '#CBD5E1' : '#334155',
        outlineVariant: effectiveDark ? '#64748B' : '#64748B',
      };
    }
    return base;
  }, [baseT, effectiveDark, isOled, localContrastLevel]);

  const hairline =
    localContrastLevel === 'high'
      ? `${t.outlineVariant}CC`
      : localContrastLevel === 'medium'
        ? `${t.outlineVariant}99`
        : `${t.outlineVariant}60`;
  const streamColors = useMemo(
    () =>
      effectiveDark
        ? {
            videoBg: '#132642',
            videoFg: '#7CB8FF',
            audioBg: '#0E2B1E',
            audioFg: '#4ADE80',
            subBg: '#312208',
            subFg: '#FBBF24',
            attachmentBg: '#27173D',
            attachmentFg: '#C084FC',
            okBg: '#0E2B1E',
            okFg: '#4ADE80',
          }
        : {
            videoBg: '#DBEAFE',
            videoFg: '#1D4ED8',
            audioBg: '#D1FAE5',
            audioFg: '#047857',
            subBg: '#FEF3C7',
            subFg: '#B45309',
            attachmentBg: '#F3E8FF',
            attachmentFg: '#7E22CE',
            okBg: '#D1FAE5',
            okFg: '#047857',
          },
    [effectiveDark]
  );

  const [editingTrackId, setEditingTrackId] = useState<number | null>(null);
  const [editSubTab, setEditSubTab] = useState<'headers' | 'chapters'>('headers');
  const [trackFilter, setTrackFilter] = useState<'all' | 'video' | 'audio' | 'subtitles'>('all');
  const [extractFilter, setExtractFilter] = useState<'all' | 'video' | 'audio' | 'subtitles'>('all');
  const [appendedFiles, setAppendedFiles] = useState<{ id: string; fileName: string; sizeBytes: number }[]>([]);
  const [showContainerPicker, setShowContainerPicker] = useState(false);
  const [showSettingsSheet, setShowSettingsSheet] = useState(false);
  const [changelogOpen, setChangelogOpen] = useState(false);
  const [overwriteOriginal, setOverwriteOriginal] = useState(true);
  const [cacheUsageBytes, setCacheUsageBytes] = useState(18_450_000);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);
  const [coverAmbientRgb, setCoverAmbientRgb] = useState<string | null>(null);
  const [titleDrawerOpen, setTitleDrawerOpen] = useState(false);
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({});
  const [scrolled, setScrolled] = useState(false);
  const [atBottom, setAtBottom] = useState(false);
  const scrollBodyRef = useRef<HTMLDivElement>(null);
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [directStorageEnabled, setDirectStorageEnabled] = useState(true);
  const [lowBatteryGuardEnabled, setLowBatteryGuardEnabled] = useState(true);
  const [advancedSettings, setAdvancedSettings] = useState<AdvancedMkvSettings>(DEFAULT_ADVANCED_MKV_SETTINGS);
  const [advancedSettingsOpen, setAdvancedSettingsOpen] = useState(false);
  const [muxWebmMode, setMuxWebmMode] = useState(false);
  const [muxStripGlobalTags, setMuxStripGlobalTags] = useState(false);
  const [muxStripTrackTags, setMuxStripTrackTags] = useState(false);
  const [muxGenChaptersOnAppend, setMuxGenChaptersOnAppend] = useState(false);
  const [customMuxCliArgs, setCustomMuxCliArgs] = useState('');
  const [customPropEditCliArgs, setCustomPropEditCliArgs] = useState('');
  const [copiedMuxCli, setCopiedMuxCli] = useState(false);
  const [copiedPropCli, setCopiedPropCli] = useState(false);
  const [uidsExpanded, setUidsExpanded] = useState(false);
  const [prevUidDraft, setPrevUidDraft] = useState('');
  const [nextUidDraft, setNextUidDraft] = useState('');
  const [trackStatsAction, setTrackStatsAction] = useState<'none' | 'add' | 'delete'>('none');
  const [globalTagsExpanded, setGlobalTagsExpanded] = useState(false);
  const [globalTags, setGlobalTags] = useState({ title: '', director: '', dateReleased: '', imdb: '', summary: '' });
  const [propEditAttOps, setPropEditAttOps] = useState<
    { opId: string; type: 'ADD' | 'REPLACE' | 'UPDATE'; targetId?: number; fileName: string }[]
  >([]);
  const [renamingAttId, setRenamingAttId] = useState<number | null>(null);
  const [renameAttDraft, setRenameAttDraft] = useState('');
  const [expandedVideoIds, setExpandedVideoIds] = useState<Record<number, boolean>>({});
  const [pasteChaptersOpen, setPasteChaptersOpen] = useState(false);
  const [pasteChaptersDraft, setPasteChaptersDraft] = useState('');
  const [copiedChapterFmt, setCopiedChapterFmt] = useState<'ogm' | 'xml' | null>(null);
  const [newChTitle, setNewChTitle] = useState('');
  const [newChStart, setNewChStart] = useState('01:55:00.000');
  const [newChEnd, setNewChEnd] = useState('02:10:00.000');
  const [inspectMode, setInspectMode] = useState<'structured' | 'ebml'>('structured');
  const [inspectSearch, setInspectSearch] = useState('');
  const [moreActionsOpen, setMoreActionsOpen] = useState(false);
  const [selectedChapterUid, setSelectedChapterUid] = useState<string | null>(null);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [copiedInspector, setCopiedInspector] = useState(false);
  const [clearedJobIds, setClearedJobIds] = useState<Set<string>>(new Set());
  const [saveStates, setSaveStates] = useState<
    Record<string, { status: 'saving' | 'saved'; progress: number; etaSec: number; isOverwrite?: boolean }>
  >({});
  const [expandedSizeTrackIds, setExpandedSizeTrackIds] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setMoreActionsOpen(false);
  }, [activeTab, editSubTab]);

  useEffect(() => {
    if (!coverPreviewUrl) {
      setCoverAmbientRgb(null);
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, 16, 16);
        const data = ctx.getImageData(0, 0, 16, 16).data;
        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let wSum = 0;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;
          const weight = 0.25 + sat * 2.2;
          rSum += r * weight;
          gSum += g * weight;
          bSum += b * weight;
          wSum += weight;
        }
        if (wSum > 0) {
          setCoverAmbientRgb(
            `${Math.round(rSum / wSum)}, ${Math.round(gSum / wSum)}, ${Math.round(bSum / wSum)}`
          );
        }
      } catch {
        setCoverAmbientRgb(null);
      }
    };
    img.src = coverPreviewUrl;
    return () => {
      cancelled = true;
    };
  }, [coverPreviewUrl]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const el = scrollBodyRef.current;
      if (!el) return;
      setScrolled(el.scrollTop > 4);
      setAtBottom(el.scrollTop + el.clientHeight >= el.scrollHeight - 20);
    });
    return () => cancelAnimationFrame(raf);
  }, [
    activeTab,
    editSubTab,
    container.filePath,
    container.id,
    container.tracks.length,
    container.chapters.length,
    container.attachments.length,
    trackFilter,
    extractFilter,
    openAccordions,
    titleDrawerOpen,
  ]);

  const compositionBytes = useMemo(() => {
    const video = container.tracks
      .filter((tr) => tr.type === 'video')
      .reduce((acc, tr) => acc + Math.max(0, tr.sizeBytes), 0);
    const audio = container.tracks
      .filter((tr) => tr.type === 'audio')
      .reduce((acc, tr) => acc + Math.max(0, tr.sizeBytes), 0);
    const subtitles = container.tracks
      .filter((tr) => tr.type === 'subtitles')
      .reduce((acc, tr) => acc + Math.max(0, tr.sizeBytes), 0);
    const attachments = container.attachments.reduce((acc, a) => acc + Math.max(0, a.sizeBytes), 0);
    return { video, audio, subtitles, attachments };
  }, [container.tracks, container.attachments]);

  const saveTimersRef = useRef<Record<string, number>>({});
  const autoOverwriteStartedRef = useRef<Set<string>>(new Set());
  const chapterImportInputRef = useRef<HTMLInputElement>(null);
  const coverImageInputRef = useRef<HTMLInputElement>(null);
  const externalTrackInputRef = useRef<HTMLInputElement>(null);

  const parsePastedYoutubeChapters = (raw: string) => {
    const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const items: { sec: number; title: string }[] = [];
    for (const line of lines) {
      const m = line.match(/^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})(?:\.\d+)?\s*[-–:|]?\s*(.*)$/);
      if (m) {
        const h = m[1] ? parseInt(m[1], 10) : 0;
        const mn = parseInt(m[2], 10);
        const s = parseInt(m[3], 10);
        items.push({ sec: h * 3600 + mn * 60 + s, title: (m[4] || '').trim() });
      }
    }
    if (items.length === 0) {
      setInlineError('No valid timestamps found. Use lines like "00:00 Intro".');
      return;
    }
    const fmt = (sec: number) => {
      const hh = String(Math.floor(sec / 3600)).padStart(2, '0');
      const mm = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
      const ss = String(sec % 60).padStart(2, '0');
      return `${hh}:${mm}:${ss}.000`;
    };
    const parsed: MkvChapter[] = items.map((it, idx) => {
      const nextSec = items[idx + 1]?.sec ?? Math.max(container.durationSec, it.sec + 60);
      return {
        uid: `yt-${Date.now()}-${idx}`,
        startTime: fmt(it.sec),
        endTime: fmt(Math.max(it.sec, nextSec)),
        title: it.title || `Chapter ${idx + 1}`,
        language: 'eng',
        hidden: false,
        enabled: true,
      };
    });
    onUpdateContainer((p) => ({ ...p, chapters: parsed }));
    setPasteChaptersDraft('');
    setPasteChaptersOpen(false);
    setInlineError(null);
  };

  useEffect(() => {
    const timers = saveTimersRef.current;
    return () => {
      Object.values(timers).forEach((id) => window.clearInterval(id));
    };
  }, []);

  const visibleJobs = useMemo(
    () => jobs.filter((j) => !clearedJobIds.has(j.id)),
    [jobs, clearedJobIds]
  );

  const simulatedFreeSpaceBytes = 48_500_000_000;
  const estimatedOutputBytes = useMemo(() => {
    const trackBytes = container.tracks
      .filter((tr) => tr.enabled)
      .reduce((acc, tr) => acc + Math.max(0, tr.sizeBytes), 0);
    const attBytes = container.attachments
      .filter((a) => a.enabled)
      .reduce((acc, a) => acc + Math.max(0, a.sizeBytes), 0);
    const appendBytes = appendedFiles.reduce((acc, f) => acc + f.sizeBytes, 0);
    const raw = trackBytes + attBytes + appendBytes;
    return raw > 0 ? Math.round(raw * 1.02) : 0;
  }, [container.tracks, container.attachments, appendedFiles]);

  const filteredTracks = useMemo(
    () =>
      trackFilter === 'all'
        ? container.tracks
        : container.tracks.filter((tr) => tr.type === trackFilter),
    [container.tracks, trackFilter]
  );

  const visibleExtractTracks = useMemo(
    () =>
      container.tracks
        .filter((tr) => !tr.isExternal)
        .filter((tr) => extractFilter === 'all' || tr.type === extractFilter),
    [container.tracks, extractFilter]
  );

  const handleBulkSelectTracks = (selected: boolean) => {
    onUpdateContainer((prev) => ({
      ...prev,
      tracks: prev.tracks.map((tr) =>
        trackFilter === 'all' || tr.type === trackFilter ? { ...tr, enabled: selected } : tr
      ),
    }));
  };

  const handleKeepDefaultTracksOnly = () => {
    onUpdateContainer((prev) => ({
      ...prev,
      tracks: prev.tracks.map((tr) =>
        trackFilter === 'all' || tr.type === trackFilter
          ? { ...tr, enabled: tr.defaultTrack || tr.type === 'video' }
          : tr
      ),
    }));
  };

  const handleQuickAppendPart = () => {
    const partNum = appendedFiles.length + 2;
    const base = container.fileName.replace(/\.[^.]+$/, '');
    setAppendedFiles((prev) => [
      ...prev,
      {
        id: `part-${Date.now()}-${partNum}`,
        fileName: `${base}_Part${partNum}.mkv`,
        sizeBytes: Math.round(container.fileSizeBytes * 0.48),
      },
    ]);
    setOpenAccordions((p) => ({ ...p, append: true }));
  };

  const handleImportChaptersFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '').trim();
      const parsed: MkvChapter[] = [];
      if (text.includes('<ChapterAtom')) {
        const atomRegex = /<ChapterAtom>([\s\S]*?)<\/ChapterAtom>/gi;
        let match: RegExpExecArray | null;
        let idx = 0;
        while ((match = atomRegex.exec(text)) !== null) {
          const blk = match[1];
          const getTag = (tag: string) => {
            const m = new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`, 'i').exec(blk);
            return m ? m[1].trim() : '';
          };
          const start = getTag('ChapterTimeStart').replace(/(\.\d{3})\d+$/, '$1') || '00:00:00.000';
          const end = getTag('ChapterTimeEnd').replace(/(\.\d{3})\d+$/, '$1') || start;
          parsed.push({
            uid: `imp-${Date.now()}-${idx}`,
            startTime: start,
            endTime: end,
            title: getTag('ChapterString') || `Chapter ${idx + 1}`,
            language: getTag('ChapterLanguage') || 'eng',
            hidden: getTag('ChapterFlagHidden') === '1',
            enabled: getTag('ChapterFlagEnabled') !== '0',
          });
          idx++;
        }
      }
      if (parsed.length > 0) {
        onUpdateContainer((prev) => ({ ...prev, chapters: parsed }));
      } else {
        setInlineError('Could not parse chapters from selected file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleAddExternalFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    onUpdateContainer((prev) => {
      let nextId = prev.tracks.reduce((max, tr) => Math.max(max, tr.id), -1) + 1;
      const added: MkvTrack[] = [];
      for (let i = 0; i < files.length; i++) {
        added.push(createExternalTrackFromFile(files[i], nextId++));
      }
      return { ...prev, tracks: [...prev.tracks, ...added] };
    });
    e.target.value = '';
  };

  const handleAddCoverFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const rawExt = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
    const ext = rawExt === 'png' ? 'png' : rawExt === 'webp' ? 'webp' : 'jpg';
    const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
    const objectUrl = URL.createObjectURL(file);
    setCoverPreviewUrl(objectUrl);
    onUpdateContainer((prev) => {
      const nextId = prev.attachments.reduce((m, a) => Math.max(m, a.id), 0) + 1;
      const filtered = prev.attachments.filter(
        (a) => !(a.isExternal && a.fileName.toLowerCase().startsWith('cover.'))
      );
      return {
        ...prev,
        attachments: [
          {
            id: nextId,
            fileName: `cover.${ext}`,
            contentType: mime,
            description: 'Cover Art',
            sizeBytes: file.size || 248_000,
            enabled: true,
            isExternal: true,
          },
          ...filtered,
        ],
      };
    });
    e.target.value = '';
  };

  const handleQuickAddFontAttachment = () => {
    onUpdateContainer((prev) => {
      const nextId = prev.attachments.reduce((m, a) => Math.max(m, a.id), 0) + 1;
      return {
        ...prev,
        attachments: [
          ...prev.attachments,
          {
            id: nextId,
            fileName: `InterDisplay-SemiBold-${nextId}.ttf`,
            contentType: 'application/x-truetype-font',
            description: 'Subtitle font',
            sizeBytes: 312_000,
            enabled: true,
            isExternal: true,
          },
        ],
      };
    });
  };

  const handleRemoveInput = () => {
    setAppendedFiles([]);
    setCoverPreviewUrl(null);
    setCacheUsageBytes(0);
    onUpdateContainer((prev) => ({
      ...prev,
      id: '',
      fileName: 'No Matroska file loaded',
      filePath: '',
      fileSizeBytes: 0,
      durationSec: 0,
      segmentTitle: '',
      outputFileName: 'output_muxed.mkv',
      tracks: [],
      attachments: [],
      chapters: [],
    }));
  };

  const handleQuickAddPresetTrack = (kind: 'sub' | 'audio' | 'font') => {
    if (kind === 'font') {
      onUpdateContainer((prev) => {
        const nextId = prev.attachments.reduce((m, a) => Math.max(m, a.id), 0) + 1;
        return {
          ...prev,
          attachments: [
            ...prev.attachments,
            {
              id: nextId,
              fileName: `RobotoFlex-Medium-${nextId}.ttf`,
              contentType: 'application/x-truetype-font',
              description: 'Added subtitle font',
              sizeBytes: 342_100,
              enabled: true,
              isExternal: true,
            },
          ],
        };
      });
      return;
    }

    onUpdateContainer((prev) => {
      const nextId = prev.tracks.reduce((m, tr) => Math.max(m, tr.id), -1) + 1;
      const added: MkvTrack =
        kind === 'sub'
          ? {
              id: nextId,
              uid: String(Date.now() + nextId),
              sourceFile: `Spanish_Forced_${nextId}.srt`,
              type: 'subtitles',
              codec: 'SubRip / SRT',
              codecId: 'S_TEXT/UTF8',
              name: 'Spanish (Latin America)',
              language: 'spa',
              enabled: true,
              defaultTrack: false,
              forcedTrack: true,
              trackEnabledFlag: true,
              commentaryFlag: false,
              hearingImpairedFlag: false,
              delayMs: 0,
              stretchFactor: '',
              compression: 'zlib',
              encoding: 'UTF-8',
              sizeBytes: 94_200,
              isExternal: true,
            }
          : {
              id: nextId,
              uid: String(Date.now() + nextId),
              sourceFile: `Japanese_FLAC_2.0_${nextId}.flac`,
              type: 'audio',
              codec: 'FLAC',
              codecId: 'A_FLAC',
              name: 'Japanese 2.0 Lossless',
              language: 'jpn',
              enabled: true,
              defaultTrack: false,
              forcedTrack: false,
              trackEnabledFlag: true,
              commentaryFlag: false,
              hearingImpairedFlag: false,
              delayMs: 0,
              stretchFactor: '',
              compression: 'default',
              channels: 2,
              samplingFrequency: 48000,
              sizeBytes: 285_000_000,
              isExternal: true,
            };
      return { ...prev, tracks: [...prev.tracks, added] };
    });
  };

  const handleSimulateSaveJob = (jobId: string, isOverwrite = false) => {
    if (saveStates[jobId]?.status === 'saving') return;
    if (saveTimersRef.current[jobId]) {
      window.clearInterval(saveTimersRef.current[jobId]);
    }
    const totalDurationMs = isOverwrite ? 1600 : 2400;
    const startedAt = Date.now();
    setSaveStates((prev) => ({
      ...prev,
      [jobId]: { status: 'saving', progress: 5, etaSec: 2, isOverwrite },
    }));
    saveTimersRef.current[jobId] = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const pct = Math.min(100, Math.round((elapsed / totalDurationMs) * 100));
      const remSec = Math.max(0, Math.ceil((totalDurationMs - elapsed) / 1000));
      if (pct >= 100) {
        window.clearInterval(saveTimersRef.current[jobId]);
        delete saveTimersRef.current[jobId];
        setSaveStates((prev) => ({
          ...prev,
          [jobId]: { status: 'saved', progress: 100, etaSec: 0, isOverwrite },
        }));
      } else {
        setSaveStates((prev) => ({
          ...prev,
          [jobId]: { status: 'saving', progress: pct, etaSec: remSec, isOverwrite },
        }));
      }
    }, 90);
  };

  useEffect(() => {
    jobs.forEach((job) => {
      if (
        job.status === 'completed' &&
        job.title.toLowerCase().includes('overwrite') &&
        !autoOverwriteStartedRef.current.has(job.id)
      ) {
        autoOverwriteStartedRef.current.add(job.id);
        handleSimulateSaveJob(job.id, true);
      }
    });
  }, [jobs]);

  const hasLoadedInput = Boolean(container.filePath);
  const isSplitActive = container.split.mode !== 'none';
  const canOverwriteMux = hasLoadedInput && !isSplitActive;
  const overwriteMuxActive = overwriteOriginal && canOverwriteMux;
  const editingTrack = useMemo(
    () => container.tracks.find((tr) => tr.id === editingTrackId) ?? null,
    [container.tracks, editingTrackId]
  );
  const runningJobsCount = visibleJobs.filter((j) => j.status === 'running').length;

  const moveTrack = (index: number, delta: number) => {
    onUpdateContainer((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.tracks.length) return prev;
      const next = [...prev.tracks];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, tracks: next };
    });
  };

  const updateTrackById = (id: number, patch: Partial<MkvTrack>) => {
    onUpdateContainer((prev) => ({
      ...prev,
      tracks: prev.tracks.map((tr) => (tr.id === id ? { ...tr, ...patch } : tr)),
    }));
  };

  const handleStartMux = () => {
    const cmd = buildMkvMergeCommand(container);
    const enabledCount = container.tracks.filter((tr) => tr.enabled).length;
    const title = overwriteMuxActive
      ? `Overwrite ${container.fileName}`
      : `Mux ${container.outputFileName}`;
    onRunJob(title, 'mkvmerge', cmd, `${enabledCount} tracks`);
    onTabChange('jobs');
  };

  const handleStartExtract = () => {
    const cmd = buildMkvExtractCommand(container, extractSelection);
    const total =
      extractSelection.trackIds.length +
      extractSelection.attachmentIds.length +
      (extractSelection.extractChapters ? 1 : 0) +
      (extractSelection.extractTags ? 1 : 0) +
      (extractSelection.extractCuesheet ? 1 : 0);
    onRunJob(`Extract ${total} asset${total === 1 ? '' : 's'}`, 'mkvextract', cmd, extractSelection.outputDir);
    onTabChange('jobs');
  };

  const handleApplyHeaders = () => {
    const baseCmd = buildMkvPropEditCommand(container, headerEdits);
    const extraParts: string[] = [];
    if (prevUidDraft.trim()) extraParts.push(`--edit info --set prev-uid=${prevUidDraft.trim()}`);
    if (nextUidDraft.trim()) extraParts.push(`--edit info --set next-uid=${nextUidDraft.trim()}`);
    if (trackStatsAction === 'add') extraParts.push('--add-track-statistics-tags');
    if (trackStatsAction === 'delete') extraParts.push('--delete-track-statistics-tags');
    if (Object.values(globalTags).some((v) => v.trim())) extraParts.push('--tags global:/data/cache/tags_global.xml');
    propEditAttOps.forEach((op) => {
      if (op.type === 'ADD') extraParts.push(`--attachment-name "${op.fileName}" --add-attachment "${op.fileName}"`);
      if (op.type === 'REPLACE') extraParts.push(`--replace-attachment ${op.targetId}:"${op.fileName}"`);
      if (op.type === 'UPDATE') extraParts.push(`--attachment-name "${op.fileName}" --update-attachment ${op.targetId}`);
    });
    if (customPropEditCliArgs.trim()) extraParts.push(customPropEditCliArgs.trim());
    const cmd = [baseCmd, ...extraParts].join(' ');
    onUpdateContainer((prev) => ({
      ...prev,
      segmentTitle: headerEdits.segmentTitle,
      dateUtc: headerEdits.dateUtc,
      tracks: prev.tracks.map((tr) => {
        const patch = headerEdits.trackEdits[tr.id];
        return patch ? { ...tr, ...patch } : tr;
      }),
      attachments: prev.attachments.filter((a) => !headerEdits.deleteAttachmentIds.includes(a.id)),
      chapters: headerEdits.removeChapters ? [] : prev.chapters,
    }));
    onRunJob(
      overwriteOriginal && directStorageEnabled
        ? `In-Place Patch: ${container.fileName}`
        : overwriteOriginal
          ? `Overwrite headers: ${container.fileName}`
          : `Edit headers (copy): ${container.fileName}`,
      'mkvpropedit',
      cmd,
      directStorageEnabled && overwriteOriginal ? 'Zero-copy EBML patch' : 'Header patch'
    );
    setPropEditAttOps([]);
    setTrackStatsAction('none');
    onTabChange('jobs');
  };

  const handleApplyChapters = () => {
    const cmd = `mkvpropedit "${container.filePath}" --chapters "/data/cache/chapters_edited.xml"`;
    onRunJob(
      overwriteOriginal ? `Overwrite ${container.chapters.length} chapters` : `Write ${container.chapters.length} chapters`,
      'mkvpropedit',
      cmd,
      container.fileName
    );
    onTabChange('jobs');
  };

  const streamBadge = (type: MkvTrack['type']) => {
    if (type === 'video') {
      return (
        <div
          className="w-7 h-7 rounded-[10px] flex items-center justify-center shrink-0"
          style={{ backgroundColor: streamColors.videoBg, color: streamColors.videoFg }}
        >
          <FileVideo className="w-3.5 h-3.5" />
        </div>
      );
    }
    if (type === 'audio') {
      return (
        <div className="relative w-7 h-7 flex items-center justify-center shrink-0" style={{ color: streamColors.audioFg }}>
          <svg width="28" height="28" viewBox="0 0 24 24" className="absolute inset-0">
            <path
              d="M12 1.8C15.1 1.8 16 4.4 18.2 6.2C20.4 8 22.2 9.4 22.2 12C22.2 14.6 19.6 16 18.2 18.2C16.8 20.4 14.6 22.2 12 22.2C9.4 22.2 8 19.6 5.8 18.2C3.6 16.8 1.8 14.6 1.8 12C1.8 9.4 4.4 8 5.8 5.8C7.2 3.6 8.9 1.8 12 1.8Z"
              fill={streamColors.audioBg}
            />
          </svg>
          <FileAudio className="w-3.5 h-3.5 relative z-10" />
        </div>
      );
    }
    return (
      <div className="relative w-7 h-7 flex items-center justify-center shrink-0" style={{ color: streamColors.subFg }}>
        <svg width="28" height="28" viewBox="0 0 24 24" className="absolute inset-0">
          <rect
            x="4.2"
            y="4.2"
            width="15.6"
            height="15.6"
            rx="4.2"
            transform="rotate(45 12 12)"
            fill={streamColors.subBg}
          />
        </svg>
        <Subtitles className="w-3.5 h-3.5 relative z-10" />
      </div>
    );
  };

  const streamBarColor = (type: MkvTrack['type']) =>
    type === 'video' ? streamColors.videoFg : type === 'audio' ? streamColors.audioFg : streamColors.subFg;

  const renderTrackSizeBtn = (track: MkvTrack) => {
    const showShare = Boolean(expandedSizeTrackIds[track.id]);
    const total = track.isExternal ? 0 : container.fileSizeBytes;
    const pct = total > 0 ? Math.min(100, Math.max(0, (track.sizeBytes * 100) / total)) : 0;
    const pctLabel = pct > 0 && pct < 1 ? '<1%' : `${Math.round(pct)}%`;
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setExpandedSizeTrackIds((prev) => ({ ...prev, [track.id]: !prev[track.id] }));
        }}
        className="px-1.5 py-0.5 rounded-[7px] text-[9.5px] font-mono font-semibold tabular-nums shrink-0 cursor-pointer"
        style={{ backgroundColor: t.surfaceContainerHigh, color: t.primary }}
      >
        {showShare && total > 0 ? `${formatBytes(track.sizeBytes)} · ${pctLabel}` : formatBytes(track.sizeBytes)}
      </button>
    );
  };

  const selectedTrackCount = container.tracks.filter((tr) => tr.enabled).length;
  const extractSelectedCount =
    extractSelection.trackIds.length +
    extractSelection.attachmentIds.length +
    (extractSelection.extractChapters ? 1 : 0) +
    (extractSelection.extractTags ? 1 : 0) +
    (extractSelection.extractCuesheet ? 1 : 0);

  const hasGlobalTagEdits = Object.values(globalTags).some((v) => v.trim().length > 0);
  const segmentDirty =
    headerEdits.segmentTitle !== container.segmentTitle ||
    headerEdits.dateUtc !== container.dateUtc ||
    prevUidDraft.trim().length > 0 ||
    nextUidDraft.trim().length > 0;
  const dirtyTrackCount = container.tracks
    .filter((tr) => !tr.isExternal)
    .filter((tr) => {
      const e = headerEdits.trackEdits[tr.id];
      if (!e) return false;
      return (
        e.name !== tr.name ||
        e.language !== tr.language ||
        e.defaultTrack !== tr.defaultTrack ||
        e.forcedTrack !== tr.forcedTrack ||
        e.commentaryFlag !== tr.commentaryFlag ||
        e.hearingImpairedFlag !== tr.hearingImpairedFlag
      );
    }).length;
  const totalHeaderEdits =
    (segmentDirty ? 1 : 0) +
    dirtyTrackCount +
    propEditAttOps.length +
    headerEdits.deleteAttachmentIds.length +
    (trackStatsAction !== 'none' ? 1 : 0) +
    (hasGlobalTagEdits ? 1 : 0) +
    (headerEdits.removeTags ? 1 : 0) +
    (headerEdits.removeChapters ? 1 : 0);

  const navItems: { id: AndroidTab; label: string; icon: React.ReactNode }[] = [
    { id: 'mux', label: 'Mux', icon: <Layers className="w-4 h-4" /> },
    { id: 'extract', label: 'Extract', icon: <Download className="w-4 h-4" /> },
    { id: 'edit', label: 'Edit', icon: <Sliders className="w-4 h-4" /> },
    { id: 'inspect', label: 'Inspect', icon: <Database className="w-4 h-4" /> },
    { id: 'jobs', label: 'Jobs', icon: <Clock className="w-4 h-4" /> },
  ];

  const structuredContainerRows = useMemo(
    () =>
      [
        { label: 'File Name', value: container.fileName, mono: true },
        ...(container.segmentTitle ? [{ label: 'Segment Title', value: container.segmentTitle, mono: false }] : []),
        { label: 'Container Format', value: 'Matroska', mono: false },
        { label: 'Duration', value: formatDuration(container.durationSec), mono: true },
        { label: 'File Size', value: formatBytes(container.fileSizeBytes), mono: true },
        ...(container.muxingApp ? [{ label: 'Muxing App', value: container.muxingApp, mono: true }] : []),
        ...(container.writingApp ? [{ label: 'Writing App', value: container.writingApp, mono: true }] : []),
        ...(container.dateUtc ? [{ label: 'Date UTC', value: container.dateUtc, mono: true }] : []),
        ...(container.segmentUid ? [{ label: 'Segment UID', value: container.segmentUid, mono: true }] : []),
        ...(container.globalTagsCount > 0
          ? [{ label: 'Global Tags', value: `${container.globalTagsCount} entries`, mono: true }]
          : []),
      ],
    [container]
  );

  const structuredReportText = useMemo(() => {
    const lines: string[] = ['=== Container & Segment ==='];
    structuredContainerRows.forEach((r) => lines.push(`${r.label}: ${r.value}`));
    lines.push('', `=== Media Streams (${container.tracks.length}) ===`);
    container.tracks.forEach((tr) => {
      const parts = [
        tr.type.toUpperCase(),
        tr.codec,
        tr.codecId,
        tr.language.toUpperCase(),
        tr.pixelDimensions,
        tr.channels ? `${tr.channels}ch${tr.samplingFrequency ? ` ${(tr.samplingFrequency / 1000).toFixed(1)}kHz` : ''}` : undefined,
        formatBytes(tr.sizeBytes),
      ].filter(Boolean);
      lines.push(`#${tr.id} ${tr.name || tr.codec} — ${parts.join(' · ')}`);
    });
    if (container.attachments.length > 0) {
      lines.push('', `=== Attachments (${container.attachments.length}) ===`);
      container.attachments.forEach((att) =>
        lines.push(`${att.fileName} (${att.contentType}, ${formatBytes(att.sizeBytes)})`)
      );
    }
    if (container.chapters.length > 0) {
      lines.push('', `=== Chapters (${container.chapters.length}) ===`);
      container.chapters.forEach((ch, idx) =>
        lines.push(`${String(idx + 1).padStart(2, '0')}. ${ch.title} [${ch.startTime} → ${ch.endTime}]`)
      );
    }
    return lines.join('\n');
  }, [container, structuredContainerRows]);

  return (
    <div className="flex flex-col items-center">
      <input
        ref={externalTrackInputRef}
        type="file"
        multiple
        accept=".mkv,.mp4,.webm,.srt,.ass,.ssa,.vtt,.sup,.aac,.ac3,.eac3,.flac,.opus,.dts,.mp3,.m4a"
        className="hidden"
        onChange={handleAddExternalFile}
      />
      <input
        ref={chapterImportInputRef}
        type="file"
        accept=".xml,.txt,.ogm"
        className="hidden"
        onChange={handleImportChaptersFile}
      />
      <input
        ref={coverImageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleAddCoverFile}
      />

      {/* Physical Android 17 Phone Shell (supports Multi-Window Drag-and-Drop MKV/Track/Cover) */}
      <div className="relative w-full max-w-[404px] rounded-[42px] p-[10px] shadow-[0_24px_60px_-20px_rgba(15,23,42,0.42)] border border-slate-800/80 bg-[#11151E]">
        <div
          className="relative flex flex-col h-[756px] w-full rounded-[32px] overflow-hidden transition-colors duration-200"
          style={{ backgroundColor: t.surface, color: t.onSurface }}
          onDragOver={(e) => {
            e.preventDefault();
            if (!isDragOverPhone) setIsDragOverPhone(true);
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setIsDragOverPhone(false);
            }
          }}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragOverPhone(false);
            const dropped = Array.from(e.dataTransfer.files);
            if (dropped.length === 0) return;
            const first = dropped[0];
            if (first.type.startsWith('image/')) {
              const url = URL.createObjectURL(first);
              setCoverPreviewUrl(url);
              onUpdateContainer((prev) => ({
                ...prev,
                attachments: [
                  ...prev.attachments.filter((a) => !/^cover\./i.test(a.fileName)),
                  {
                    id: Date.now(),
                    fileName: `cover.${first.name.split('.').pop() || 'jpg'}`,
                    contentType: first.type || 'image/jpeg',
                    sizeBytes: first.size || 240_000,
                    description: 'Cover Art',
                    enabled: true,
                  },
                ],
              }));
            } else {
              const nextId = container.tracks.reduce((max, tr) => Math.max(max, tr.id), -1) + 1;
              const newTrack = createExternalTrackFromFile(first, nextId);
              onUpdateContainer((prev) => ({ ...prev, tracks: [...prev.tracks, newTrack] }));
            }
          }}
        >
          {/* Android 17 Status Bar with Live Updates Promoted Progress Chip */}
          {(() => {
            const activeLiveJob = jobs.find((j) => j.status === 'running');
            return (
              <div className="flex items-center justify-between px-5 pt-3 pb-1 text-[11px] font-medium tabular-nums select-none">
                <div className="flex items-center gap-1.5">
                  <span>09:41</span>
                  {activeLiveJob && (
                    <button
                      type="button"
                      onClick={() => onTabChange('jobs')}
                      title="Android 17 Live Update Notification — tap to view job"
                      className="flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold cursor-pointer"
                      style={{ backgroundColor: t.primary, color: t.onPrimary }}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                      <span>{activeLiveJob.progress}%</span>
                    </button>
                  )}
                </div>
                <div className="w-3.5 h-3.5 rounded-full bg-black/80 ring-1 ring-white/10" />
                <div className="flex items-center gap-1.5 opacity-85">
                  <span>5G</span>
                  <span>94%</span>
                </div>
              </div>
            );
          })()}

          {/* Pinned Top App Bar — both "MKV Studio" and MKV title stay pinned at all scroll positions */}
          <div
            className="transition-colors duration-200"
            style={{
              backgroundColor: scrolled ? t.surfaceContainerLow : t.surface,
              borderBottom: scrolled ? `1px solid ${hairline}` : '1px solid transparent',
            }}
          >
            <div className="flex items-center justify-between gap-2 px-3.5 py-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <StudioLogoSvg size={28} accent={t.primary} />
                <div className="min-w-0">
                  <div className="text-[16px] font-extrabold tracking-tight truncate leading-tight">
                    {appName}
                  </div>
                  <div
                    className="text-[10.5px] leading-snug line-clamp-2 break-all"
                    style={{ color: t.onSurfaceVariant }}
                  >
                    {hasLoadedInput
                      ? container.fileName
                      : 'Matroska Toolkit · ARM64 · API 37'}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowSettingsSheet(true)}
                  aria-label="Settings"
                  title="Settings, Theme, Changelog & About"
                  className="w-8 h-8 rounded-full flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
                  style={{
                    backgroundColor: t.surfaceContainerHigh,
                    color: t.onSurfaceVariant,
                    border: `1px solid ${hairline}`,
                  }}
                >
                  <Settings className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowContainerPicker((v) => !v)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[13px] text-[11.5px] font-semibold transition-transform active:scale-95 whitespace-nowrap cursor-pointer"
                  style={{
                    backgroundColor: t.secondaryContainer,
                    color: t.onSecondaryContainer,
                  }}
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>Open</span>
                </button>
              </div>
            </div>
          </div>
          <datalist id="studio-iso-langs">
            {ISO_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </datalist>
          <datalist id="studio-bcp47-langs">
            {BCP47_OPTIONS.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </datalist>
          <datalist id="studio-sub-charsets">
            {SUBTITLE_CHARSET_OPTIONS.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </datalist>

          {/* Integrated Inline Error Banner (replaces floating routine toasts) */}
          {inlineError && (
            <div
              className="mx-3.5 mt-1 mb-0.5 px-3 py-2 rounded-[16px] flex items-center gap-2 text-[10.5px]"
              style={{
                backgroundColor: effectiveDark ? '#4A1217' : '#FFDAD6',
                color: effectiveDark ? '#FFDAD6' : '#410002',
              }}
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span className="flex-1 min-w-0 font-semibold leading-snug">{inlineError}</span>
              <button
                type="button"
                onClick={() => setInlineError(null)}
                className="p-0.5 rounded-full cursor-pointer shrink-0 opacity-80 hover:opacity-100"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Sample Container Picker */}
          {showContainerPicker && (
            <div
              className="mx-3.5 my-1.5 p-2.5 rounded-2xl space-y-1.5"
              style={{
                backgroundColor: t.surfaceContainerHigh,
                border: `1px solid ${hairline}`,
              }}
            >
              <div className="flex items-center justify-between px-1">
                <span className="text-[10.5px] font-semibold" style={{ color: t.onSurfaceVariant }}>
                  Open Sample Container
                </span>
                <button
                  type="button"
                  onClick={() => setShowContainerPicker(false)}
                  className="p-0.5 opacity-75 hover:opacity-100 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              {sampleOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onSelectSample(opt.id);
                    setShowContainerPicker(false);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-left text-[11.5px] font-medium cursor-pointer"
                  style={{
                    backgroundColor: opt.id === container.id ? t.primaryContainer : t.surfaceContainerLow,
                    color: opt.id === container.id ? t.onPrimaryContainer : t.onSurface,
                  }}
                >
                  <span className="truncate">{opt.fileName}</span>
                  {opt.id === container.id && <Check className="w-3.5 h-3.5 shrink-0 ml-2" />}
                </button>
              ))}
            </div>
          )}

          {/* Main Tab Content Area */}
          <div className="flex-1 min-h-0 flex flex-col relative">
            {/* Edit sub-tabs — Connected Morphing ButtonGroup */}
            {activeTab === 'edit' && hasLoadedInput && (
              <div className="px-3.5 pt-1.5 pb-1">
                <ConnectedButtonGroup
                  options={[
                    { id: 'headers' as const, label: 'Headers', icon: <Sliders className="w-3 h-3 shrink-0" /> },
                    {
                      id: 'chapters' as const,
                      label: `Chapters (${container.chapters.length})`,
                      icon: <Bookmark className="w-3 h-3 shrink-0" />,
                    },
                  ]}
                  selected={editSubTab}
                  onSelect={setEditSubTab}
                  activeBg={t.primaryContainer}
                  activeFg={t.onPrimaryContainer}
                  idleBg={t.surfaceContainer}
                  idleFg={t.onSurfaceVariant}
                />
              </div>
            )}

            {/* Scrollable Body (content glides cleanly behind floating dock & detached pill bar) */}
            <div
              ref={scrollBodyRef}
              onScroll={(e) => {
                const el = e.currentTarget;
                const isScrolled = el.scrollTop > 4;
                const isAtBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 20;
                setScrolled((prev) => (prev === isScrolled ? prev : isScrolled));
                setAtBottom((prev) => (prev === isAtBottom ? prev : isAtBottom));
              }}
              className={`flex-1 overflow-y-auto studio-scroll px-3.5 pt-2 space-y-2.5 ${
                hasLoadedInput && (activeTab === 'mux' || activeTab === 'extract' || activeTab === 'edit')
                  ? 'pb-[148px]'
                  : 'pb-[86px]'
              }`}
            >
              {/* TAB 1: MUX */}
              {activeTab === 'mux' &&
                (!hasLoadedInput ? (
                  <div className="space-y-3 py-3">
                    <div
                      className="rounded-[22px] p-5 text-center space-y-3"
                      style={{
                        backgroundColor: t.surfaceContainer,
                        backgroundImage: `linear-gradient(145deg, ${t.primary}${effectiveDark ? '24' : '16'} 0%, ${t.surfaceContainer} 65%)`,
                        border: `1px solid ${t.primary}${effectiveDark ? '38' : '2E'}`,
                      }}
                    >
                      <div className="flex justify-center">
                        <SoftBurstBadge bg={t.primaryContainer} size={76} spin>
                          <StudioLogoSvg size={44} accent={t.primary} />
                        </SoftBurstBadge>
                      </div>
                      <div>
                        <div className="text-[16px] font-bold">Open a Media Container</div>
                        <div className="text-[11px] mt-1 leading-relaxed" style={{ color: t.onSurfaceVariant }}>
                          Losslessly remux MKV, WebM, or MP4 streams, edit headers in-place, embed cover art, and extract tracks.
                        </div>
                      </div>
                      <div className="flex flex-wrap justify-center gap-1.5">
                        {['Lossless Remux', 'In-Place Edit', 'Stream Extract'].map((cap) => (
                          <span
                            key={cap}
                            className="px-2 py-0.5 rounded-md text-[9.5px] font-bold"
                            style={{ backgroundColor: t.primaryContainer, color: t.onPrimaryContainer }}
                          >
                            {cap}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowContainerPicker(true)}
                        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-[14px] text-xs font-bold cursor-pointer"
                        style={{ backgroundColor: t.primary, color: t.onPrimary }}
                      >
                        <FolderOpen className="w-4 h-4" />
                        <span>Open MKV / WebM / MP4</span>
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 px-1 text-xs font-bold tracking-[-0.01em]">
                        <History className="w-3.5 h-3.5" style={{ color: t.primary }} />
                        <span>Recent Files</span>
                      </div>
                      <div className="space-y-[2.5px]">
                        {sampleOptions.map((opt, idx) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              onSelectSample(opt.id);
                            }}
                            className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-left cursor-pointer active:scale-[0.99] transition-transform ${segmentedRadiusClass(idx, sampleOptions.length)}`}
                            style={{ backgroundColor: t.surfaceContainer, border: `1px solid ${hairline}` }}
                          >
                            <div
                              className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0"
                              style={{ backgroundColor: `${t.primaryContainer}99`, color: t.onPrimaryContainer }}
                            >
                              <Layers className="w-3.5 h-3.5" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-[11.5px] font-bold truncate">{opt.fileName}</div>
                              <div className="text-[10px]" style={{ color: t.onSurfaceVariant }}>
                                Matroska · Tap to reopen
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Expressive Media Summary Hero Card with Cover-Art Ambient Tinting & Composition Bar */}
                    <div
                      className="rounded-[22px] p-3.5 space-y-2.5 relative overflow-hidden"
                      style={{
                        backgroundColor: t.surfaceContainer,
                        border: `1px solid ${coverAmbientRgb ? `rgba(${coverAmbientRgb}, 0.45)` : `${t.primary}${effectiveDark ? '3D' : '30'}`}`,
                        backgroundImage: coverAmbientRgb
                          ? `radial-gradient(circle at 12% 8%, rgba(${coverAmbientRgb}, ${effectiveDark ? 0.34 : 0.22}), transparent 66%)`
                          : `linear-gradient(145deg, ${t.primary}${effectiveDark ? '24' : '16'} 0%, ${t.surfaceContainer} 68%)`,
                      }}
                    >
                      <div className="flex items-center gap-2.5">
                        {coverPreviewUrl && (
                          <img
                            src={coverPreviewUrl}
                            alt="Cover"
                            className="w-11 h-14 rounded-xl object-cover shrink-0 border shadow-sm"
                            style={{ borderColor: hairline }}
                          />
                        )}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="text-[13.5px] font-extrabold tracking-[-0.02em] truncate">
                            {container.fileName}
                          </div>
                          <div className="flex flex-wrap gap-1 tabular-nums">
                            <span
                              className="px-1.5 py-0.5 rounded-md text-[9.5px] font-mono font-bold"
                              style={{ backgroundColor: t.primaryContainer, color: t.onPrimaryContainer }}
                            >
                              MKV
                            </span>
                            <span
                              className="px-1.5 py-0.5 rounded-md text-[9.5px] font-mono font-semibold"
                              style={{ backgroundColor: t.surfaceContainerHigh, color: t.onSurfaceVariant }}
                            >
                              {formatDuration(container.durationSec)}
                            </span>
                            <span
                              className="px-1.5 py-0.5 rounded-md text-[9.5px] font-mono font-semibold"
                              style={{ backgroundColor: t.surfaceContainerHigh, color: t.onSurfaceVariant }}
                            >
                              {formatBytes(container.fileSizeBytes)}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveInput}
                          title="Remove input"
                          className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 cursor-pointer active:scale-90 transition-transform"
                          style={{
                            backgroundColor: effectiveDark ? '#93000AC7' : '#FFDAD6',
                            color: effectiveDark ? '#FFDAD6' : '#410002',
                          }}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>

                      <CompositionBar
                        videoBytes={compositionBytes.video}
                        audioBytes={compositionBytes.audio}
                        subBytes={compositionBytes.subtitles}
                        attachmentBytes={compositionBytes.attachments}
                        colors={streamColors}
                        mutedColor={t.onSurfaceVariant}
                        trackBg={t.surfaceContainerHigh}
                      />

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={!canOverwriteMux}
                          onClick={() => setOverwriteOriginal((v) => !v)}
                          className="flex-1 flex items-center gap-2 px-2.5 py-1.5 rounded-[11px] text-[10.5px] font-semibold cursor-pointer min-w-0"
                          style={{
                            backgroundColor: overwriteMuxActive ? `${t.primaryContainer}88` : t.surfaceContainerLow,
                            color: overwriteMuxActive ? t.onPrimaryContainer : t.onSurfaceVariant,
                            border: `1px solid ${overwriteMuxActive ? `${t.primary}66` : hairline}`,
                          }}
                        >
                          <span
                            className="w-4 h-4 rounded-[5px] flex items-center justify-center shrink-0"
                            style={{
                              backgroundColor: overwriteMuxActive ? t.primary : 'transparent',
                              border: `1.5px solid ${overwriteMuxActive ? t.primary : t.outlineVariant}`,
                              color: t.onPrimary,
                            }}
                          >
                            {overwriteMuxActive && <Check className="w-2.5 h-2.5" />}
                          </span>
                          <span className="truncate">
                            {isSplitActive
                              ? 'Overwrite off (split)'
                              : overwriteMuxActive
                                ? 'Overwrite original MKV'
                                : 'Save as new MKV'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setTitleDrawerOpen((v) => !v)}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-[11px] text-[10.5px] font-semibold shrink-0 cursor-pointer"
                          style={{
                            backgroundColor: titleDrawerOpen ? t.secondaryContainer : t.surfaceContainerHigh,
                            color: titleDrawerOpen ? t.onSecondaryContainer : t.onSurfaceVariant,
                            border: `1px solid ${hairline}`,
                          }}
                        >
                          <span>Title</span>
                          <ChevronDown className={`w-3 h-3 transition-transform ${titleDrawerOpen ? 'rotate-180' : ''}`} />
                        </button>
                      </div>

                      {titleDrawerOpen && (
                        <div className="space-y-2 pt-1">
                          <input
                            type="text"
                            value={container.segmentTitle}
                            onChange={(e) => onUpdateContainer((p) => ({ ...p, segmentTitle: e.target.value }))}
                            placeholder="Segment Title"
                            className="w-full px-2.5 py-1.5 rounded-[10px] text-[11.5px] outline-none"
                            style={{
                              backgroundColor: t.surfaceContainerLow,
                              border: `1px solid ${hairline}`,
                              color: t.onSurface,
                            }}
                          />
                          {!overwriteMuxActive && (
                            <input
                              type="text"
                              value={container.outputFileName}
                              onChange={(e) => onUpdateContainer((p) => ({ ...p, outputFileName: e.target.value }))}
                              placeholder="output_muxed.mkv"
                              className="w-full px-2.5 py-1.5 rounded-[10px] text-[11px] font-mono outline-none"
                              style={{
                                backgroundColor: t.surfaceContainerLow,
                                border: `1px solid ${hairline}`,
                                color: t.onSurface,
                              }}
                            />
                          )}
                        </div>
                      )}
                    </div>

                    {/* M3E Floating Pill Action Toolbar + Expanding + More Drawer */}
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <div
                          className="flex-1 grid grid-cols-4 gap-0.5 p-1 rounded-full"
                          style={{
                            backgroundColor: t.surfaceContainerHigh,
                            border: `1px solid ${hairline}`,
                          }}
                        >
                          {[
                            { label: 'Audio', icon: <FileAudio className="w-3.5 h-3.5" />, color: streamColors.audioFg, fn: () => handleQuickAddPresetTrack('audio') },
                            { label: 'Sub', icon: <Subtitles className="w-3.5 h-3.5" />, color: streamColors.subFg, fn: () => handleQuickAddPresetTrack('sub') },
                            { label: 'File', icon: <FileVideo className="w-3.5 h-3.5" />, color: streamColors.videoFg, fn: () => externalTrackInputRef.current?.click() },
                            { label: 'Append', icon: <Link2 className="w-3.5 h-3.5" />, color: t.primary, fn: handleQuickAppendPart },
                          ].map((act) => (
                            <button
                              key={act.label}
                              type="button"
                              onClick={act.fn}
                              className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-full text-[9.5px] font-bold cursor-pointer active:scale-95 transition-transform"
                              style={{ color: t.onSurface }}
                            >
                              <span style={{ color: act.color }}>{act.icon}</span>
                              <span>{act.label}</span>
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => setMoreActionsOpen((v) => !v)}
                          aria-label="More add options"
                          title="Cover Art & Font Attachments"
                          className={`w-10 h-10 flex items-center justify-center shrink-0 cursor-pointer transition-all duration-200 active:scale-95 ${
                            moreActionsOpen ? 'rounded-full' : 'rounded-[14px]'
                          }`}
                          style={{
                            backgroundColor: moreActionsOpen ? t.primary : t.primaryContainer,
                            color: moreActionsOpen ? t.onPrimary : t.onPrimaryContainer,
                          }}
                        >
                          <Plus
                            className={`w-4 h-4 transition-transform duration-200 ${moreActionsOpen ? 'rotate-45' : ''}`}
                          />
                        </button>
                      </div>

                      {moreActionsOpen && (
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setMoreActionsOpen(false);
                              coverImageInputRef.current?.click();
                            }}
                            className="flex items-center justify-center gap-1.5 py-2 rounded-full text-[10.5px] font-bold cursor-pointer active:scale-95 transition-transform"
                            style={{
                              backgroundColor: t.secondaryContainer,
                              color: t.onSecondaryContainer,
                            }}
                          >
                            <ImageIcon className="w-3.5 h-3.5" />
                            <span>+ Cover Art</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMoreActionsOpen(false);
                              handleQuickAddFontAttachment();
                            }}
                            className="flex items-center justify-center gap-1.5 py-2 rounded-full text-[10.5px] font-bold cursor-pointer active:scale-95 transition-transform"
                            style={{
                              backgroundColor: t.surfaceContainerHigh,
                              color: t.onSurface,
                              border: `1px solid ${hairline}`,
                            }}
                          >
                            <Paperclip className="w-3.5 h-3.5" />
                            <span>+ Attachment</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Track Filter Connected Morphing ButtonGroup + Bulk Actions */}
                    <div className="space-y-1.5">
                      <ConnectedButtonGroup
                        options={[
                          { id: 'all' as const, label: `All (${container.tracks.length})` },
                          { id: 'video' as const, label: `Video (${container.tracks.filter((x) => x.type === 'video').length})` },
                          { id: 'audio' as const, label: `Audio (${container.tracks.filter((x) => x.type === 'audio').length})` },
                          { id: 'subtitles' as const, label: `Subs (${container.tracks.filter((x) => x.type === 'subtitles').length})` },
                        ]}
                        selected={trackFilter}
                        onSelect={setTrackFilter}
                        activeBg={t.primaryContainer}
                        activeFg={t.onPrimaryContainer}
                        idleBg={t.surfaceContainerHigh}
                        idleFg={t.onSurfaceVariant}
                      />
                      <div className="flex items-center justify-between text-[10.5px] px-0.5 tabular-nums">
                        <span style={{ color: t.onSurfaceVariant }}>
                          {selectedTrackCount}/{container.tracks.length} selected · Tap to edit
                        </span>
                        <div className="flex items-center gap-2.5 font-bold">
                          <button type="button" onClick={() => handleBulkSelectTracks(true)} className="cursor-pointer" style={{ color: t.primary }}>
                            All
                          </button>
                          <button type="button" onClick={() => handleBulkSelectTracks(false)} className="cursor-pointer" style={{ color: t.onSurfaceVariant }}>
                            None
                          </button>
                          <button type="button" onClick={handleKeepDefaultTracksOnly} className="cursor-pointer" style={{ color: t.tertiary }}>
                            Defaults
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Android 16 Segmented Track Stack */}
                    <div className="space-y-[2.5px]">
                      {filteredTracks.map((track, idx) => {
                        const realIdx = container.tracks.findIndex((x) => x.id === track.id);
                        const refBytes = Math.max(
                          container.fileSizeBytes,
                          container.tracks.reduce((a, b) => a + b.sizeBytes, 0)
                        );
                        const ratio = refBytes > 0 ? Math.max(2, Math.min(100, (track.sizeBytes * 100) / refBytes)) : 0;

                        return (
                          <div
                            key={`${track.uid}-${track.id}`}
                            onClick={() => setEditingTrackId(track.id)}
                            className={`overflow-hidden cursor-pointer transition-opacity ${segmentedRadiusClass(idx, filteredTracks.length)}`}
                            style={{
                              backgroundColor: t.surfaceContainer,
                              border: `1px solid ${hairline}`,
                              opacity: track.enabled ? 1 : 0.55,
                            }}
                          >
                            <div className="flex items-center gap-2 p-2.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateTrackById(track.id, { enabled: !track.enabled });
                                }}
                                className={`w-[20px] h-[20px] flex items-center justify-center shrink-0 cursor-pointer transition-all duration-200 active:scale-90 ${
                                  track.enabled ? 'rounded-full scale-105' : 'rounded-[5px]'
                                }`}
                                style={{
                                  backgroundColor: track.enabled ? t.primary : 'transparent',
                                  border: `1.5px solid ${track.enabled ? t.primary : t.outlineVariant}`,
                                  color: t.onPrimary,
                                }}
                              >
                                {track.enabled && <Check className="w-3 h-3" />}
                              </button>

                              {streamBadge(track.type)}

                              <div className="flex-1 min-w-0 space-y-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[12px] font-semibold truncate">
                                    {track.name || `${track.codec} #${track.id}`}
                                  </span>
                                  {renderTrackSizeBtn(track)}
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  <span
                                    className="px-1.5 py-0.5 rounded-[5px] text-[9px] font-mono font-semibold"
                                    style={{ backgroundColor: t.surfaceContainerHigh, color: t.onSurfaceVariant }}
                                  >
                                    {track.codec.slice(0, 14)}
                                  </span>
                                  <span
                                    className="px-1.5 py-0.5 rounded-[5px] text-[9px] font-mono font-semibold uppercase"
                                    style={{ backgroundColor: t.surfaceContainerHigh, color: t.onSurfaceVariant }}
                                  >
                                    {track.language}
                                  </span>
                                  {track.defaultTrack && (
                                    <span
                                      className="px-1.5 py-0.5 rounded-[5px] text-[9px] font-bold"
                                      style={{ backgroundColor: t.primaryContainer, color: t.onPrimaryContainer }}
                                    >
                                      DEFAULT
                                    </span>
                                  )}
                                  {track.forcedTrack && (
                                    <span
                                      className="px-1.5 py-0.5 rounded-[5px] text-[9px] font-bold"
                                      style={{ backgroundColor: streamColors.subBg, color: streamColors.subFg }}
                                    >
                                      FORCED
                                    </span>
                                  )}
                                  {track.delayMs !== 0 && (
                                    <span
                                      className="px-1.5 py-0.5 rounded-[5px] text-[9px] font-mono font-bold"
                                      style={{ backgroundColor: t.secondaryContainer, color: t.onSecondaryContainer }}
                                    >
                                      {track.delayMs > 0 ? '+' : ''}
                                      {track.delayMs}ms
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div
                                className="flex flex-col rounded-lg overflow-hidden shrink-0"
                                style={{ backgroundColor: t.surfaceContainerHigh, border: `1px solid ${hairline}` }}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  type="button"
                                  disabled={realIdx <= 0}
                                  onClick={() => moveTrack(realIdx, -1)}
                                  className="px-1 py-0.5 disabled:opacity-25 cursor-pointer"
                                >
                                  <ArrowUp className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={realIdx >= container.tracks.length - 1}
                                  onClick={() => moveTrack(realIdx, 1)}
                                  className="px-1 py-0.5 disabled:opacity-25 cursor-pointer"
                                >
                                  <ArrowDown className="w-3 h-3" />
                                </button>
                              </div>
                            </div>

                            {/* 2.5px track size proportion bar */}
                            {ratio > 0 && (
                              <div className="h-[2.5px] w-full" style={{ backgroundColor: t.surfaceContainerLow }}>
                                <div
                                  className="h-full"
                                  style={{ width: `${ratio}%`, backgroundColor: streamBarColor(track.type) }}
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Collapsible Accordions — Android 16 Segmented Stack */}
                    <div className="space-y-[2.5px]">
                      {[
                        {
                          key: 'append',
                        title: 'Append / Join Files',
                        badge: appendedFiles.length ? `+${appendedFiles.length} part` : 'None',
                        highlighted: appendedFiles.length > 0,
                        icon: <Link2 className="w-3.5 h-3.5" />,
                        body: (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10.5px]" style={{ color: t.onSurfaceVariant }}>
                                Join multi-part files sequentially (+)
                              </span>
                              <button
                                type="button"
                                onClick={handleQuickAppendPart}
                                className="px-2 py-1 rounded-lg text-[10px] font-semibold cursor-pointer"
                                style={{ backgroundColor: t.secondaryContainer, color: t.onSecondaryContainer }}
                              >
                                + Append
                              </button>
                            </div>
                            {appendedFiles.map((part, idx) => (
                              <div
                                key={part.id}
                                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-[11px]"
                                style={{ backgroundColor: t.surfaceContainerLow, border: `1px solid ${hairline}` }}
                              >
                                <span className="truncate font-medium">
                                  +{idx + 2} {part.fileName}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setAppendedFiles((p) => p.filter((x) => x.id !== part.id))}
                                  className="p-0.5 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3 text-rose-400" />
                                </button>
                              </div>
                            ))}
                          </div>
                        ),
                      },
                      {
                        key: 'attachments',
                        title: 'Attachments & Cover',
                        badge: coverPreviewUrl
                          ? `Cover · ${container.attachments.length}`
                          : container.attachments.length
                            ? `${container.attachments.length} file(s)`
                            : 'None',
                        highlighted: container.attachments.length > 0,
                        icon: <Paperclip className="w-3.5 h-3.5" />,
                        body: (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2.5">
                              <div
                                className="w-11 h-14 rounded-lg flex items-center justify-center overflow-hidden shrink-0"
                                style={{ backgroundColor: t.surfaceContainerHigh, border: `1px solid ${hairline}` }}
                              >
                                {coverPreviewUrl ? (
                                  <img src={coverPreviewUrl} alt="Cover" className="w-full h-full object-cover" />
                                ) : (
                                  <ImageIcon className="w-4 h-4 opacity-50" />
                                )}
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => coverImageInputRef.current?.click()}
                                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10.5px] font-semibold cursor-pointer"
                                  style={{ backgroundColor: t.primaryContainer, color: t.onPrimaryContainer }}
                                >
                                  <ImageIcon className="w-3 h-3" />
                                  <span>+ Cover</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleQuickAddPresetTrack('font')}
                                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10.5px] font-semibold cursor-pointer"
                                  style={{ backgroundColor: t.secondaryContainer, color: t.onSecondaryContainer }}
                                >
                                  <Type className="w-3 h-3" />
                                  <span>Font / File</span>
                                </button>
                              </div>
                            </div>
                            {container.attachments.map((a) => (
                              <div
                                key={a.id}
                                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-[11px]"
                                style={{ backgroundColor: t.surfaceContainerLow, border: `1px solid ${hairline}` }}
                              >
                                <span className="truncate">{a.fileName}</span>
                                <span className="text-[10px] font-mono shrink-0" style={{ color: t.onSurfaceVariant }}>
                                  {formatBytes(a.sizeBytes)}
                                </span>
                              </div>
                            ))}
                          </div>
                        ),
                      },
                      {
                        key: 'splitting',
                        title: 'Output Splitting',
                        badge: isSplitActive ? `${container.split.mode}: ${container.split.value || 'all'}` : 'Off',
                        highlighted: isSplitActive,
                        icon: <Scissors className="w-3.5 h-3.5" />,
                        body: (
                          <div className="space-y-2">
                            <div className="flex flex-wrap gap-1">
                              {(['none', 'size', 'duration', 'chapters', ...(advancedSettings.trimClipEnabled ? (['parts'] as const) : [])] as const).map((m) => (
                                <button
                                  key={m}
                                  type="button"
                                  onClick={() =>
                                    onUpdateContainer((p) => ({
                                      ...p,
                                      split: {
                                        ...p.split,
                                        mode: m,
                                        value:
                                          m === 'size'
                                            ? '4000M'
                                            : m === 'duration'
                                              ? '00:30:00'
                                              : m === 'parts'
                                                ? '00:01:00-00:05:00,+00:10:00-00:12:30'
                                                : '',
                                      },
                                    }))
                                  }
                                  className="px-2 py-1 rounded-lg text-[10px] font-semibold capitalize cursor-pointer"
                                  style={{
                                    backgroundColor:
                                      container.split.mode === m ? t.secondaryContainer : t.surfaceContainerHigh,
                                    color:
                                      container.split.mode === m ? t.onSecondaryContainer : t.onSurfaceVariant,
                                  }}
                                >
                                  {m === 'parts' ? 'Trim Parts' : m}
                                </button>
                              ))}
                            </div>
                            {(container.split.mode === 'size' ||
                              container.split.mode === 'duration' ||
                              container.split.mode === 'parts') && (
                              <input
                                type="text"
                                value={container.split.value}
                                onChange={(e) =>
                                  onUpdateContainer((p) => ({
                                    ...p,
                                    split: { ...p.split, value: e.target.value },
                                  }))
                                }
                                className="w-full px-2.5 py-1.5 rounded-lg text-[11px] font-mono outline-none"
                                style={{
                                  backgroundColor: t.surfaceContainerLow,
                                  border: `1px solid ${hairline}`,
                                  color: t.onSurface,
                                }}
                              />
                            )}
                          </div>
                        ),
                      },
                      ...(advancedSettings.subWebmSanitizerEnabled
                        ? [
                            {
                              key: 'output_opts',
                              title: 'Output Options & Sanitizer',
                              badge:
                                [muxWebmMode, muxStripGlobalTags, muxStripTrackTags, muxGenChaptersOnAppend].filter(Boolean)
                                  .length > 0
                                  ? `${[muxWebmMode, muxStripGlobalTags, muxStripTrackTags, muxGenChaptersOnAppend].filter(Boolean).length} active`
                                  : 'Default',
                              highlighted:
                                muxWebmMode || muxStripGlobalTags || muxStripTrackTags || muxGenChaptersOnAppend,
                              icon: <Sliders className="w-3.5 h-3.5" />,
                              body: (
                                <div className="flex flex-wrap gap-1.5">
                                  {[
                                    { label: 'WebM Mode', active: muxWebmMode, toggle: () => setMuxWebmMode((v) => !v) },
                                    { label: 'Strip Global Tags', active: muxStripGlobalTags, toggle: () => setMuxStripGlobalTags((v) => !v) },
                                    { label: 'Strip Track Tags', active: muxStripTrackTags, toggle: () => setMuxStripTrackTags((v) => !v) },
                                    { label: 'Auto-Chapters', active: muxGenChaptersOnAppend, toggle: () => setMuxGenChaptersOnAppend((v) => !v) },
                                  ].map((opt) => (
                                    <button
                                      key={opt.label}
                                      type="button"
                                      onClick={opt.toggle}
                                      className="px-2 py-1 rounded-[9px] text-[10px] font-semibold cursor-pointer"
                                      style={{
                                        backgroundColor: opt.active ? t.primaryContainer : t.surfaceContainerHigh,
                                        color: opt.active ? t.onPrimaryContainer : t.onSurfaceVariant,
                                      }}
                                    >
                                      {opt.label}
                                    </button>
                                  ))}
                                </div>
                              ),
                            },
                          ]
                        : []),
                      ...(advancedSettings.proCliModeEnabled
                        ? [
                            {
                              key: 'pro_cli',
                              title: 'Pro CLI & Custom Flags',
                              badge: customMuxCliArgs.trim() ? 'Custom' : 'Preview',
                              highlighted: customMuxCliArgs.trim().length > 0,
                              icon: <Terminal className="w-3.5 h-3.5" />,
                              body: (
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-semibold" style={{ color: t.onSurfaceVariant }}>
                                      Live mkvmerge Command
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        navigator.clipboard?.writeText(
                                          `${buildMkvMergeCommand(container)}${customMuxCliArgs.trim() ? ` ${customMuxCliArgs.trim()}` : ''}`
                                        );
                                        setCopiedMuxCli(true);
                                        window.setTimeout(() => setCopiedMuxCli(false), 1400);
                                      }}
                                      className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-bold cursor-pointer"
                                      style={{
                                        backgroundColor: copiedMuxCli ? t.primaryContainer : t.surfaceContainerHigh,
                                        color: copiedMuxCli ? t.onPrimaryContainer : t.onSurfaceVariant,
                                      }}
                                    >
                                      {copiedMuxCli ? <Check className="w-2.5 h-2.5" /> : <Copy className="w-2.5 h-2.5" />}
                                      <span>{copiedMuxCli ? 'Copied' : 'Copy'}</span>
                                    </button>
                                  </div>
                                  <pre
                                    className="p-2 rounded-xl text-[9px] font-mono overflow-x-auto"
                                    style={{ backgroundColor: t.surfaceContainerLow, border: `1px solid ${hairline}` }}
                                  >
                                    {buildMkvMergeCommand(container)}
                                    {customMuxCliArgs.trim() ? ` ${customMuxCliArgs.trim()}` : ''}
                                  </pre>
                                  <input
                                    type="text"
                                    value={customMuxCliArgs}
                                    onChange={(e) => setCustomMuxCliArgs(e.target.value)}
                                    placeholder="Custom flags e.g. --clusters-in-meta-seek"
                                    className="w-full px-2.5 py-1.5 rounded-lg text-[10.5px] font-mono outline-none"
                                    style={{
                                      backgroundColor: t.surfaceContainerLow,
                                      border: `1px solid ${hairline}`,
                                      color: t.onSurface,
                                    }}
                                  />
                                </div>
                              ),
                            },
                          ]
                        : []),
                      {
                        key: 'storage',
                        title: 'Storage Check',
                        badge: `${formatBytes(simulatedFreeSpaceBytes)} free`,
                        highlighted: false,
                        icon: <Database className="w-3.5 h-3.5" />,
                        body: (
                          <div className="flex items-center justify-between text-[11px] tabular-nums">
                            <div>
                              <div>Est. output: {formatBytes(estimatedOutputBytes)}</div>
                              <div style={{ color: t.onSurfaceVariant }}>
                                Free space: {formatBytes(simulatedFreeSpaceBytes)}
                              </div>
                            </div>
                            {cacheUsageBytes > 0 && (
                              <button
                                type="button"
                                onClick={() => setCacheUsageBytes(0)}
                                className="px-2.5 py-1 rounded-lg text-[10px] font-semibold cursor-pointer"
                                style={{ backgroundColor: t.secondaryContainer, color: t.onSecondaryContainer }}
                              >
                                Clear {formatBytes(cacheUsageBytes)}
                              </button>
                            )}
                          </div>
                        ),
                      },
                    ].map((acc, idx, arr) => {
                      const open = Boolean(openAccordions[acc.key]);
                      return (
                        <div
                          key={acc.key}
                          className={`overflow-hidden ${segmentedRadiusClass(idx, arr.length)}`}
                          style={{ backgroundColor: t.surfaceContainer, border: `1px solid ${hairline}` }}
                        >
                          <button
                            type="button"
                            onClick={() => setOpenAccordions((p) => ({ ...p, [acc.key]: !p[acc.key] }))}
                            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left cursor-pointer"
                          >
                            <div
                              className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0"
                              style={{
                                backgroundColor: t.surfaceContainerHigh,
                                color: acc.highlighted ? t.primary : t.onSurfaceVariant,
                              }}
                            >
                              {acc.icon}
                            </div>
                            <span className="flex-1 text-[12px] font-bold truncate">{acc.title}</span>
                            <span
                              className="px-1.5 py-0.5 rounded-full text-[9.5px] font-semibold tabular-nums"
                              style={{
                                backgroundColor: acc.highlighted ? t.primaryContainer : t.surfaceContainerHigh,
                                color: acc.highlighted ? t.onPrimaryContainer : t.onSurfaceVariant,
                              }}
                            >
                              {acc.badge}
                            </span>
                            <ChevronDown
                              className={`w-3.5 h-3.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                              style={{ color: t.onSurfaceVariant }}
                            />
                          </button>
                          {open && (
                            <div className="px-3 pb-3 pt-2" style={{ borderTop: `1px solid ${hairline}` }}>
                              {acc.body}
                            </div>
                          )}
                        </div>
                      );
                    })}
                    </div>
                  </>
                ))}

              {/* TAB 2: EXTRACT */}
              {activeTab === 'extract' && hasLoadedInput && (
                <>
                  <div className="space-y-1.5">
                    <ConnectedButtonGroup
                      options={[
                        { id: 'all' as const, label: 'All' },
                        { id: 'video' as const, label: 'Video' },
                        { id: 'audio' as const, label: 'Audio' },
                        { id: 'subtitles' as const, label: 'Subs' },
                      ]}
                      selected={extractFilter}
                      onSelect={setExtractFilter}
                      activeBg={t.primaryContainer}
                      activeFg={t.onPrimaryContainer}
                      idleBg={t.surfaceContainerHigh}
                      idleFg={t.onSurfaceVariant}
                    />
                    <div className="flex items-center justify-between text-[10.5px] px-0.5 tabular-nums">
                      <span style={{ color: t.onSurfaceVariant }}>
                        {extractSelectedCount} selected for demux
                      </span>
                      <div className="flex gap-2.5 font-bold">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateExtractSelection((p) => ({
                              ...p,
                              trackIds: Array.from(new Set([...p.trackIds, ...visibleExtractTracks.map((x) => x.id)])),
                            }))
                          }
                          className="cursor-pointer"
                          style={{ color: t.primary }}
                        >
                          All
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateExtractSelection((p) => ({
                              ...p,
                              trackIds: p.trackIds.filter((id) => !visibleExtractTracks.some((x) => x.id === id)),
                            }))
                          }
                          className="cursor-pointer"
                          style={{ color: t.onSurfaceVariant }}
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-[2.5px]">
                    {visibleExtractTracks.map((track, idx) => {
                      const checked = extractSelection.trackIds.includes(track.id);
                      const ext = `.${codecToExtension(track.codecId)}`;
                      return (
                        <div
                          key={track.id}
                          onClick={() =>
                            onUpdateExtractSelection((p) => ({
                              ...p,
                              trackIds: checked ? p.trackIds.filter((i) => i !== track.id) : [...p.trackIds, track.id],
                            }))
                          }
                          className={`flex items-center gap-2.5 p-2.5 cursor-pointer transition-colors ${segmentedRadiusClass(idx, visibleExtractTracks.length)}`}
                          style={{
                            backgroundColor: checked ? `${t.primaryContainer}66` : t.surfaceContainer,
                            border: `1px solid ${checked ? `${t.primary}77` : hairline}`,
                          }}
                        >
                          <span
                            className={`w-[20px] h-[20px] flex items-center justify-center shrink-0 transition-all duration-200 ${
                              checked ? 'rounded-full scale-105' : 'rounded-[5px]'
                            }`}
                            style={{
                              backgroundColor: checked ? t.primary : 'transparent',
                              border: `1.5px solid ${checked ? t.primary : t.outlineVariant}`,
                              color: t.onPrimary,
                            }}
                          >
                            {checked && <Check className="w-3 h-3" />}
                          </span>
                          {streamBadge(track.type)}
                          <div className="flex-1 min-w-0">
                            <div className="text-[12px] font-bold truncate">{track.name || track.codec}</div>
                            <div className="text-[10px] font-mono tabular-nums" style={{ color: t.onSurfaceVariant }}>
                              {track.language.toUpperCase()} · {formatBytes(track.sizeBytes)}
                            </div>
                          </div>
                          <span
                            className="px-2 py-1 rounded-[8px] text-[10.5px] font-mono font-bold shrink-0"
                            style={{
                              backgroundColor: checked ? t.primary : t.surfaceContainerHigh,
                              color: checked ? t.onPrimary : t.primary,
                            }}
                          >
                            {ext}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {/* TAB 3: EDIT (HEADERS & CHAPTERS) */}
              {activeTab === 'edit' && hasLoadedInput && editSubTab === 'headers' && (
                <>
                  {/* Zero-Copy In-Place Status Banner (#33) */}
                  <div
                    className="rounded-[18px] px-3 py-2.5 flex items-center gap-2.5"
                    style={{
                      backgroundColor: directStorageEnabled ? streamColors.okBg : t.surfaceContainerHigh,
                      border: `1px solid ${directStorageEnabled ? `${streamColors.okFg}55` : hairline}`,
                    }}
                  >
                    <Zap className="w-4 h-4 shrink-0" style={{ color: directStorageEnabled ? streamColors.okFg : t.primary }} />
                    <div className="flex-1 min-w-0">
                      <div
                        className="text-[11px] font-bold"
                        style={{ color: directStorageEnabled ? streamColors.okFg : t.onSurface }}
                      >
                        {directStorageEnabled ? 'Zero-Copy In-Place Active' : 'SAF Stream Mode'}
                      </div>
                      <div
                        className="text-[9.5px] leading-snug"
                        style={{ color: directStorageEnabled ? streamColors.okFg : t.onSurfaceVariant }}
                      >
                        {directStorageEnabled
                          ? 'Patches EBML bytes directly on disk — zero full-file rewrite.'
                          : 'Enable Direct Storage to patch MKVs in-place without copying.'}
                      </div>
                    </div>
                    {!directStorageEnabled && (
                      <button
                        type="button"
                        onClick={() => setDirectStorageEnabled(true)}
                        className="px-2.5 py-1 rounded-full text-[9.5px] font-bold shrink-0 cursor-pointer"
                        style={{ backgroundColor: t.primary, color: t.onPrimary }}
                      >
                        Enable
                      </button>
                    )}
                  </div>

                  {/* 1. Segment Info & Linking UIDs (#19) */}
                  <div
                    className="rounded-[20px] p-3 space-y-2"
                    style={{
                      backgroundColor: t.surfaceContainer,
                      border: `1px solid ${segmentDirty ? `${t.primary}88` : hairline}`,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">Segment Info &amp; UIDs</span>
                      <div className="flex items-center gap-1.5">
                        {segmentDirty && (
                          <span
                            className="px-1.5 py-0.5 rounded-md text-[9px] font-bold"
                            style={{ backgroundColor: t.primaryContainer, color: t.onPrimaryContainer }}
                          >
                            EDITED
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setUidsExpanded((v) => !v)}
                          className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-semibold cursor-pointer"
                          style={{
                            backgroundColor: uidsExpanded ? t.secondaryContainer : t.surfaceContainerHigh,
                            color: uidsExpanded ? t.onSecondaryContainer : t.onSurfaceVariant,
                          }}
                        >
                          <Link2 className="w-2.5 h-2.5" />
                          <span>UIDs</span>
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={headerEdits.segmentTitle}
                      onChange={(e) => onUpdateHeaderEdits((p) => ({ ...p, segmentTitle: e.target.value }))}
                      placeholder="Segment Title"
                      className="w-full px-2.5 py-1.5 rounded-[10px] text-xs outline-none"
                      style={{
                        backgroundColor: t.surfaceContainerLow,
                        border: `1px solid ${hairline}`,
                        color: t.onSurface,
                      }}
                    />
                    {uidsExpanded && (
                      <div className="space-y-1.5 pt-1">
                        <input
                          type="text"
                          value={prevUidDraft}
                          onChange={(e) => setPrevUidDraft(e.target.value)}
                          placeholder="Previous Segment UID (32 hex)"
                          className="w-full px-2.5 py-1.5 rounded-[10px] text-[10.5px] font-mono outline-none"
                          style={{ backgroundColor: t.surfaceContainerLow, border: `1px solid ${hairline}`, color: t.onSurface }}
                        />
                        <input
                          type="text"
                          value={nextUidDraft}
                          onChange={(e) => setNextUidDraft(e.target.value)}
                          placeholder="Next Segment UID (32 hex)"
                          className="w-full px-2.5 py-1.5 rounded-[10px] text-[10.5px] font-mono outline-none"
                          style={{ backgroundColor: t.surfaceContainerLow, border: `1px solid ${hairline}`, color: t.onSurface }}
                        />
                      </div>
                    )}
                  </div>

                  {/* 2. Instant In-Place Cover Art & Attachments (#15) */}
                  <div
                    className="rounded-[20px] p-3 space-y-2"
                    style={{ backgroundColor: t.surfaceContainer, border: `1px solid ${hairline}` }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">In-Place Cover &amp; Attachments</span>
                      <span
                        className="px-1.5 py-0.5 rounded-full text-[9px] font-semibold"
                        style={{
                          backgroundColor: propEditAttOps.length > 0 ? t.primaryContainer : t.surfaceContainerHigh,
                          color: propEditAttOps.length > 0 ? t.onPrimaryContainer : t.onSurfaceVariant,
                        }}
                      >
                        {propEditAttOps.length > 0 ? `${propEditAttOps.length} queued` : `${container.attachments.length} embedded`}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setPropEditAttOps((p) => [
                            ...p,
                            { opId: `att-${Date.now()}`, type: 'ADD', fileName: 'cover.jpg' },
                          ])
                        }
                        className="flex items-center gap-1 px-2.5 py-1 rounded-[10px] text-[10px] font-bold cursor-pointer"
                        style={{ backgroundColor: t.primaryContainer, color: t.onPrimaryContainer }}
                      >
                        <ImageIcon className="w-3 h-3" />
                        <span>+ Cover</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPropEditAttOps((p) => [
                            ...p,
                            { opId: `att-${Date.now()}`, type: 'ADD', fileName: `SubtitleFont_${p.length + 1}.ttf` },
                          ])
                        }
                        className="flex items-center gap-1 px-2.5 py-1 rounded-[10px] text-[10px] font-bold cursor-pointer"
                        style={{ backgroundColor: t.secondaryContainer, color: t.onSecondaryContainer }}
                      >
                        <Type className="w-3 h-3" />
                        <span>Font / File</span>
                      </button>
                    </div>
                    {propEditAttOps.map((op) => (
                      <div
                        key={op.opId}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-[10px]"
                        style={{ backgroundColor: `${t.primaryContainer}66`, border: `1px solid ${t.primary}44` }}
                      >
                        <span className="font-mono font-bold" style={{ color: t.primary }}>
                          {op.type}
                        </span>
                        <span className="flex-1 truncate">{op.fileName}</span>
                        <button
                          type="button"
                          onClick={() => setPropEditAttOps((p) => p.filter((x) => x.opId !== op.opId))}
                          className="p-0.5 rounded-full cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                    {container.attachments.filter((a) => !a.isExternal).map((att) => {
                      const marked = headerEdits.deleteAttachmentIds.includes(att.id);
                      const isRenaming = renamingAttId === att.id;
                      return (
                        <div
                          key={att.id}
                          className="px-2.5 py-1.5 rounded-xl space-y-1.5"
                          style={{
                            backgroundColor: marked ? (effectiveDark ? '#4A1217' : '#FFDAD6') : t.surfaceContainerLow,
                            border: `1px solid ${hairline}`,
                          }}
                        >
                          <div className="flex items-center gap-1.5 text-[10.5px]">
                            <span className="flex-1 truncate font-semibold">
                              #{att.id} · {att.fileName}
                            </span>
                            {!marked && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPropEditAttOps((p) => [
                                      ...p,
                                      { opId: `rep-${Date.now()}`, type: 'REPLACE', targetId: att.id, fileName: `updated_${att.fileName}` },
                                    ])
                                  }
                                  className="px-1.5 py-0.5 rounded-full text-[9px] font-bold cursor-pointer"
                                  style={{ backgroundColor: t.primaryContainer, color: t.onPrimaryContainer }}
                                >
                                  Replace
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (isRenaming) setRenamingAttId(null);
                                    else {
                                      setRenamingAttId(att.id);
                                      setRenameAttDraft(att.fileName);
                                    }
                                  }}
                                  className="px-1.5 py-0.5 rounded-full text-[9px] font-semibold cursor-pointer"
                                  style={{ backgroundColor: t.surfaceContainerHigh, color: t.onSurfaceVariant }}
                                >
                                  Rename
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateHeaderEdits((p) => ({
                                  ...p,
                                  deleteAttachmentIds: marked
                                    ? p.deleteAttachmentIds.filter((i) => i !== att.id)
                                    : [...p.deleteAttachmentIds, att.id],
                                }))
                              }
                              className="p-1 rounded-full cursor-pointer"
                            >
                              {marked ? <X className="w-3 h-3" /> : <Trash2 className="w-3 h-3 text-rose-400" />}
                            </button>
                          </div>
                          {isRenaming && !marked && (
                            <div className="flex gap-1.5">
                              <input
                                type="text"
                                value={renameAttDraft}
                                onChange={(e) => setRenameAttDraft(e.target.value)}
                                className="flex-1 px-2 py-1 rounded-lg text-[10px] outline-none"
                                style={{ backgroundColor: t.surfaceContainer, border: `1px solid ${hairline}`, color: t.onSurface }}
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  if (renameAttDraft.trim()) {
                                    setPropEditAttOps((p) => [
                                      ...p,
                                      { opId: `upd-${Date.now()}`, type: 'UPDATE', targetId: att.id, fileName: renameAttDraft.trim() },
                                    ]);
                                  }
                                  setRenamingAttId(null);
                                }}
                                className="px-2 py-1 rounded-lg text-[9.5px] font-bold cursor-pointer"
                                style={{ backgroundColor: t.primary, color: t.onPrimary }}
                              >
                                Queue
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* 3. Track Statistics (#16) & Global XML Tags (#18) */}
                  <div
                    className="rounded-[20px] p-3 space-y-2"
                    style={{ backgroundColor: t.surfaceContainer, border: `1px solid ${hairline}` }}
                  >
                    <div className="text-xs font-bold">Track Statistics &amp; XML Tags</div>
                    <ConnectedButtonGroup
                      options={[
                        { id: 'none' as const, label: 'No Change' },
                        { id: 'add' as const, label: 'Update Stats' },
                        { id: 'delete' as const, label: 'Clear Stats' },
                      ]}
                      selected={trackStatsAction}
                      onSelect={setTrackStatsAction}
                      activeBg={t.primaryContainer}
                      activeFg={t.onPrimaryContainer}
                      idleBg={t.surfaceContainerHigh}
                      idleFg={t.onSurfaceVariant}
                    />
                    <button
                      type="button"
                      onClick={() => setGlobalTagsExpanded((v) => !v)}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-[10.5px] font-semibold cursor-pointer"
                      style={{
                        backgroundColor: globalTagsExpanded || hasGlobalTagEdits ? `${t.secondaryContainer}88` : t.surfaceContainerLow,
                        border: `1px solid ${hairline}`,
                      }}
                    >
                      <span>Patch Global XML Tags (--tags global:)</span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform ${globalTagsExpanded ? 'rotate-180' : ''}`} />
                    </button>
                    {globalTagsExpanded && (
                      <div className="space-y-1.5">
                        <input
                          type="text"
                          value={globalTags.title}
                          onChange={(e) => setGlobalTags((p) => ({ ...p, title: e.target.value }))}
                          placeholder="TAG: TITLE"
                          className="w-full px-2.5 py-1.5 rounded-lg text-[10.5px] outline-none"
                          style={{ backgroundColor: t.surfaceContainerLow, border: `1px solid ${hairline}`, color: t.onSurface }}
                        />
                        <div className="grid grid-cols-2 gap-1.5">
                          <input
                            type="text"
                            value={globalTags.director}
                            onChange={(e) => setGlobalTags((p) => ({ ...p, director: e.target.value }))}
                            placeholder="DIRECTOR"
                            className="px-2.5 py-1.5 rounded-lg text-[10.5px] outline-none"
                            style={{ backgroundColor: t.surfaceContainerLow, border: `1px solid ${hairline}`, color: t.onSurface }}
                          />
                          <input
                            type="text"
                            value={globalTags.dateReleased}
                            onChange={(e) => setGlobalTags((p) => ({ ...p, dateReleased: e.target.value }))}
                            placeholder="DATE_RELEASED"
                            className="px-2.5 py-1.5 rounded-lg text-[10.5px] font-mono outline-none"
                            style={{ backgroundColor: t.surfaceContainerLow, border: `1px solid ${hairline}`, color: t.onSurface }}
                          />
                        </div>
                        <input
                          type="text"
                          value={globalTags.imdb}
                          onChange={(e) => setGlobalTags((p) => ({ ...p, imdb: e.target.value }))}
                          placeholder="IMDB ID (e.g. tt15239678)"
                          className="w-full px-2.5 py-1.5 rounded-lg text-[10.5px] font-mono outline-none"
                          style={{ backgroundColor: t.surfaceContainerLow, border: `1px solid ${hairline}`, color: t.onSurface }}
                        />
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => onUpdateHeaderEdits((p) => ({ ...p, removeTags: !p.removeTags }))}
                        className="py-1.5 rounded-[10px] text-[10px] font-semibold cursor-pointer"
                        style={{
                          backgroundColor: headerEdits.removeTags ? t.primaryContainer : t.surfaceContainerHigh,
                          color: headerEdits.removeTags ? t.onPrimaryContainer : t.onSurfaceVariant,
                        }}
                      >
                        Strip All Tags
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateHeaderEdits((p) => ({ ...p, removeChapters: !p.removeChapters }))}
                        className="py-1.5 rounded-[10px] text-[10px] font-semibold cursor-pointer"
                        style={{
                          backgroundColor: headerEdits.removeChapters ? t.primaryContainer : t.surfaceContainerHigh,
                          color: headerEdits.removeChapters ? t.onPrimaryContainer : t.onSurfaceVariant,
                        }}
                      >
                        Strip Chapters
                      </button>
                    </div>
                  </div>

                  {/* 4. Per-Track Headers: Matroska v4 Flags (#20) + Video Geometry & HDR10 (#17) */}
                  {(() => {
                    const headerTracks = container.tracks.filter((tr) => !tr.isExternal);
                    return (
                      <div className="space-y-[2.5px]">
                        {headerTracks.map((track, idx) => {
                          const edit = headerEdits.trackEdits[track.id] ?? {
                            name: track.name,
                            language: track.language,
                            defaultTrack: track.defaultTrack,
                            forcedTrack: track.forcedTrack,
                            trackEnabledFlag: track.trackEnabledFlag,
                            commentaryFlag: track.commentaryFlag,
                            hearingImpairedFlag: track.hearingImpairedFlag,
                          };
                          const isDirty =
                            edit.name !== track.name ||
                            edit.language !== track.language ||
                            edit.defaultTrack !== track.defaultTrack ||
                            edit.forcedTrack !== track.forcedTrack;
                          const patchTrack = (partial: Partial<typeof edit>) => {
                            onUpdateHeaderEdits((p) => ({
                              ...p,
                              trackEdits: { ...p.trackEdits, [track.id]: { ...edit, ...partial } },
                            }));
                          };
                          const videoOpen = Boolean(expandedVideoIds[track.id]);
                          return (
                            <div
                              key={track.id}
                              className={`p-3 space-y-2 ${segmentedRadiusClass(idx, headerTracks.length)}`}
                              style={{
                                backgroundColor: t.surfaceContainer,
                                border: `1px solid ${isDirty ? `${t.primary}88` : hairline}`,
                              }}
                            >
                              <div className="flex items-center gap-2">
                                {streamBadge(track.type)}
                                <span className="text-xs font-bold flex-1 truncate">
                                  Track #{track.id} · {track.codec}
                                </span>
                                {isDirty && (
                                  <span
                                    className="px-1.5 py-0.5 rounded-md text-[9px] font-bold"
                                    style={{ backgroundColor: t.primaryContainer, color: t.onPrimaryContainer }}
                                  >
                                    EDITED
                                  </span>
                                )}
                              </div>
                              <input
                                type="text"
                                value={edit.name}
                                onChange={(e) => patchTrack({ name: e.target.value })}
                                placeholder="Track Name"
                                className="w-full px-2.5 py-1.5 rounded-[10px] text-[11.5px] outline-none"
                                style={{
                                  backgroundColor: t.surfaceContainerLow,
                                  border: `1px solid ${hairline}`,
                                  color: t.onSurface,
                                }}
                              />
                              <div className="grid grid-cols-2 gap-1.5">
                                <input
                                  type="text"
                                  list="studio-iso-langs"
                                  value={edit.language}
                                  onChange={(e) => patchTrack({ language: e.target.value })}
                                  placeholder="ISO (eng)"
                                  className="px-2 py-1.5 rounded-[10px] text-[11px] font-mono outline-none"
                                  style={{
                                    backgroundColor: t.surfaceContainerLow,
                                    border: `1px solid ${hairline}`,
                                    color: t.onSurface,
                                  }}
                                />
                                <input
                                  type="text"
                                  list="studio-bcp47-langs"
                                  value={track.languageIetf ?? ''}
                                  onChange={(e) => updateTrackById(track.id, { languageIetf: e.target.value })}
                                  placeholder="BCP 47 (en-US)"
                                  className="px-2 py-1.5 rounded-[10px] text-[11px] font-mono outline-none"
                                  style={{
                                    backgroundColor: t.surfaceContainerLow,
                                    border: `1px solid ${hairline}`,
                                    color: t.onSurface,
                                  }}
                                />
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {[
                                  { label: 'Default', active: edit.defaultTrack, onClick: () => patchTrack({ defaultTrack: !edit.defaultTrack }) },
                                  { label: 'Forced', active: edit.forcedTrack, onClick: () => patchTrack({ forcedTrack: !edit.forcedTrack }) },
                                  { label: 'Enabled', active: edit.trackEnabledFlag, onClick: () => patchTrack({ trackEnabledFlag: !edit.trackEnabledFlag }) },
                                  { label: 'SDH', active: edit.hearingImpairedFlag, onClick: () => patchTrack({ hearingImpairedFlag: !edit.hearingImpairedFlag }) },
                                  { label: 'Commentary', active: edit.commentaryFlag, onClick: () => patchTrack({ commentaryFlag: !edit.commentaryFlag }) },
                                  { label: 'Original', active: Boolean(track.originalFlag), onClick: () => updateTrackById(track.id, { originalFlag: !track.originalFlag }) },
                                  { label: 'Visual Imp.', active: Boolean(track.visualImpairedFlag), onClick: () => updateTrackById(track.id, { visualImpairedFlag: !track.visualImpairedFlag }) },
                                  { label: 'Text Desc.', active: Boolean(track.textDescriptionsFlag), onClick: () => updateTrackById(track.id, { textDescriptionsFlag: !track.textDescriptionsFlag }) },
                                ].map((f) => (
                                  <button
                                    key={f.label}
                                    type="button"
                                    onClick={f.onClick}
                                    className="px-2 py-1 rounded-[9px] text-[9.5px] font-semibold cursor-pointer"
                                    style={{
                                      backgroundColor: f.active ? t.primaryContainer : t.surfaceContainerHigh,
                                      color: f.active ? t.onPrimaryContainer : t.onSurfaceVariant,
                                    }}
                                  >
                                    {f.label}
                                  </button>
                                ))}
                              </div>

                              {track.type === 'video' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedVideoIds((p) => ({ ...p, [track.id]: !p[track.id] }))
                                    }
                                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-[10px] font-semibold cursor-pointer"
                                    style={{
                                      backgroundColor: videoOpen ? `${t.secondaryContainer}88` : t.surfaceContainerLow,
                                      border: `1px solid ${hairline}`,
                                    }}
                                  >
                                    <span>Geometry, Crop, 3D &amp; HDR10 Tags</span>
                                    <ChevronDown className={`w-3 h-3 transition-transform ${videoOpen ? 'rotate-180' : ''}`} />
                                  </button>
                                  {videoOpen && (
                                    <div className="space-y-1.5">
                                      <input
                                        type="text"
                                        value={track.displayDimensions ?? ''}
                                        onChange={(e) => updateTrackById(track.id, { displayDimensions: e.target.value })}
                                        placeholder="Display Dims (e.g. 3840x2160)"
                                        className="w-full px-2.5 py-1 rounded-lg text-[10.5px] font-mono outline-none"
                                        style={{ backgroundColor: t.surfaceContainerLow, border: `1px solid ${hairline}`, color: t.onSurface }}
                                      />
                                      <div className="grid grid-cols-4 gap-1">
                                        {(['cropLeft', 'cropTop', 'cropRight', 'cropBottom'] as const).map((ck, ci) => (
                                          <input
                                            key={ck}
                                            type="number"
                                            value={track[ck] ?? 0}
                                            onChange={(e) => updateTrackById(track.id, { [ck]: parseInt(e.target.value, 10) || 0 })}
                                            placeholder={['L', 'T', 'R', 'B'][ci]}
                                            className="px-1.5 py-1 rounded-lg text-[10px] font-mono outline-none"
                                            style={{ backgroundColor: t.surfaceContainerLow, border: `1px solid ${hairline}`, color: t.onSurface }}
                                          />
                                        ))}
                                      </div>
                                      <div className="flex flex-wrap gap-1">
                                        {[
                                          { mode: undefined, lbl: '3D Off' },
                                          { mode: 1, lbl: 'Side-by-Side' },
                                          { mode: 3, lbl: 'Top-Bottom' },
                                        ].map((st) => (
                                          <button
                                            key={st.lbl}
                                            type="button"
                                            onClick={() => updateTrackById(track.id, { stereoMode: st.mode })}
                                            className="px-2 py-0.5 rounded-lg text-[9.5px] font-semibold cursor-pointer"
                                            style={{
                                              backgroundColor: track.stereoMode === st.mode ? t.secondaryContainer : t.surfaceContainerHigh,
                                              color: track.stereoMode === st.mode ? t.onSecondaryContainer : t.onSurfaceVariant,
                                            }}
                                          >
                                            {st.lbl}
                                          </button>
                                        ))}
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const active = track.colourPrimaries === 9 && track.colourTransfer === 16;
                                            updateTrackById(
                                              track.id,
                                              active
                                                ? { colourPrimaries: undefined, colourTransfer: undefined, colourMatrix: undefined, colourRange: undefined }
                                                : { colourPrimaries: 9, colourTransfer: 16, colourMatrix: 9, colourRange: 1 }
                                            );
                                          }}
                                          className="px-2 py-0.5 rounded-lg text-[9.5px] font-bold cursor-pointer"
                                          style={{
                                            backgroundColor:
                                              track.colourPrimaries === 9 && track.colourTransfer === 16
                                                ? t.primaryContainer
                                                : t.surfaceContainerHigh,
                                            color:
                                              track.colourPrimaries === 9 && track.colourTransfer === 16
                                                ? t.onPrimaryContainer
                                                : t.onSurfaceVariant,
                                          }}
                                        >
                                          HDR10 PQ
                                        </button>
                                      </div>
                                      <div className="grid grid-cols-2 gap-1.5">
                                        <input
                                          type="number"
                                          value={track.maxCll ?? ''}
                                          onChange={(e) => updateTrackById(track.id, { maxCll: parseInt(e.target.value, 10) || undefined })}
                                          placeholder="MaxCLL (1000)"
                                          className="px-2 py-1 rounded-lg text-[10px] font-mono outline-none"
                                          style={{ backgroundColor: t.surfaceContainerLow, border: `1px solid ${hairline}`, color: t.onSurface }}
                                        />
                                        <input
                                          type="number"
                                          value={track.maxFall ?? ''}
                                          onChange={(e) => updateTrackById(track.id, { maxFall: parseInt(e.target.value, 10) || undefined })}
                                          placeholder="MaxFALL (400)"
                                          className="px-2 py-1 rounded-lg text-[10px] font-mono outline-none"
                                          style={{ backgroundColor: t.surfaceContainerLow, border: `1px solid ${hairline}`, color: t.onSurface }}
                                        />
                                      </div>
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}

                  {/* Optional Pro CLI Preview for Headers */}
                  {advancedSettings.proCliModeEnabled && (
                    <div
                      className="rounded-[20px] p-3 space-y-2"
                      style={{ backgroundColor: t.surfaceContainer, border: `1px solid ${hairline}` }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold">Live mkvpropedit Command</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(
                              `${buildMkvPropEditCommand(container, headerEdits)}${customPropEditCliArgs.trim() ? ` ${customPropEditCliArgs.trim()}` : ''}`
                            );
                            setCopiedPropCli(true);
                            window.setTimeout(() => setCopiedPropCli(false), 1400);
                          }}
                          className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-bold cursor-pointer"
                          style={{
                            backgroundColor: copiedPropCli ? t.primaryContainer : t.surfaceContainerHigh,
                            color: copiedPropCli ? t.onPrimaryContainer : t.onSurfaceVariant,
                          }}
                        >
                          {copiedPropCli ? <Check className="w-2.5 h-2.5" /> : <Copy className="w-2.5 h-2.5" />}
                          <span>{copiedPropCli ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <pre
                        className="p-2 rounded-xl text-[9px] font-mono overflow-x-auto"
                        style={{ backgroundColor: t.surfaceContainerLow, border: `1px solid ${hairline}` }}
                      >
                        {buildMkvPropEditCommand(container, headerEdits)}
                        {customPropEditCliArgs.trim() ? ` ${customPropEditCliArgs.trim()}` : ''}
                      </pre>
                      <input
                        type="text"
                        value={customPropEditCliArgs}
                        onChange={(e) => setCustomPropEditCliArgs(e.target.value)}
                        placeholder="Extra mkvpropedit flags"
                        className="w-full px-2.5 py-1.5 rounded-lg text-[10.5px] font-mono outline-none"
                        style={{ backgroundColor: t.surfaceContainerLow, border: `1px solid ${hairline}`, color: t.onSurface }}
                      />
                    </div>
                  )}
                </>
              )}

              {activeTab === 'edit' && hasLoadedInput && editSubTab === 'chapters' && (
                <>
                  {/* Interactive Chapter Timeline Scrubber */}
                  {container.chapters.length > 0 && (() => {
                    const selectedChapter = container.chapters.find((c) => c.uid === selectedChapterUid) ?? null;
                    const colors = [
                      streamColors.videoFg,
                      streamColors.audioFg,
                      streamColors.subFg,
                      t.primary,
                      t.tertiary,
                    ];
                    return (
                      <div
                        className="rounded-[20px] p-3 space-y-2"
                        style={{
                          backgroundColor: t.surfaceContainer,
                          backgroundImage: `linear-gradient(145deg, ${t.primary}${effectiveDark ? '22' : '14'} 0%, ${t.surfaceContainer} 68%)`,
                          border: `1px solid ${t.primary}${effectiveDark ? '38' : '2B'}`,
                        }}
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold">Chapter Timeline</span>
                          <span className="font-mono text-[10px]" style={{ color: t.onSurfaceVariant }}>
                            {selectedChapter ? 'Tap segment to toggle' : `${container.chapters.length} markers · Tap`}
                          </span>
                        </div>
                        <div className="flex gap-1 h-4 items-center">
                          {container.chapters.map((ch, idx) => {
                            const s = parseTsSeconds(ch.startTime);
                            const e = Math.max(s + 60, parseTsSeconds(ch.endTime));
                            const isSel = selectedChapterUid === ch.uid;
                            return (
                              <button
                                key={ch.uid}
                                type="button"
                                onClick={() => setSelectedChapterUid(isSel ? null : ch.uid)}
                                title={`${ch.title} (${ch.startTime})`}
                                style={{
                                  flex: Math.max(1, e - s),
                                  backgroundColor: colors[idx % colors.length],
                                  opacity: selectedChapterUid && !isSel ? 0.45 : 0.95,
                                }}
                                className={`cursor-pointer transition-all duration-200 ${
                                  isSel ? 'h-4 rounded-full' : 'h-2.5 rounded-[4px] hover:opacity-100'
                                }`}
                              />
                            );
                          })}
                        </div>
                        {selectedChapter && (() => {
                          const durSec = Math.max(
                            0,
                            parseTsSeconds(selectedChapter.endTime) - parseTsSeconds(selectedChapter.startTime)
                          );
                          return (
                            <div
                              className="flex items-center justify-between gap-2 px-3 py-2 rounded-full"
                              style={{
                                backgroundColor: t.primaryContainer,
                                color: t.onPrimaryContainer,
                              }}
                            >
                              <div className="min-w-0">
                                <div className="text-[11px] font-extrabold truncate">{selectedChapter.title}</div>
                                <div className="text-[9.5px] font-mono tabular-nums opacity-85">
                                  {selectedChapter.startTime} → {selectedChapter.endTime}
                                  {durSec > 0 ? ` · ${formatDuration(durSec)}` : ''}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => setSelectedChapterUid(null)}
                                className="p-1 rounded-full shrink-0 cursor-pointer"
                                style={{ backgroundColor: `${t.onPrimaryContainer}1A` }}
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          );
                        })()}
                        {advancedSettings.healthAuditAndChapterToolsEnabled && (
                          <div className="grid grid-cols-2 gap-1.5 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                const ogm = container.chapters
                                  .map((c, i) => `CHAPTER${String(i + 1).padStart(2, '0')}=${c.startTime}\nCHAPTER${String(i + 1).padStart(2, '0')}NAME=${c.title}`)
                                  .join('\n');
                                navigator.clipboard?.writeText(ogm);
                                setCopiedChapterFmt('ogm');
                                window.setTimeout(() => setCopiedChapterFmt(null), 1400);
                              }}
                              className="flex items-center justify-center gap-1 py-1 rounded-xl text-[9.5px] font-bold cursor-pointer"
                              style={{
                                backgroundColor: copiedChapterFmt === 'ogm' ? t.primaryContainer : t.surfaceContainerHigh,
                                color: copiedChapterFmt === 'ogm' ? t.onPrimaryContainer : t.onSurfaceVariant,
                              }}
                            >
                              {copiedChapterFmt === 'ogm' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedChapterFmt === 'ogm' ? 'Copied OGM' : 'Copy OGM'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const xml = `<Chapters><EditionEntry>${container.chapters
                                  .map((c) => `<ChapterAtom><ChapterTimeStart>${c.startTime}</ChapterTimeStart><ChapterDisplay><ChapterString>${c.title}</ChapterString></ChapterDisplay></ChapterAtom>`)
                                  .join('')}</EditionEntry></Chapters>`;
                                navigator.clipboard?.writeText(xml);
                                setCopiedChapterFmt('xml');
                                window.setTimeout(() => setCopiedChapterFmt(null), 1400);
                              }}
                              className="flex items-center justify-center gap-1 py-1 rounded-xl text-[9.5px] font-bold cursor-pointer"
                              style={{
                                backgroundColor: copiedChapterFmt === 'xml' ? t.primaryContainer : t.surfaceContainerHigh,
                                color: copiedChapterFmt === 'xml' ? t.onPrimaryContainer : t.onSurfaceVariant,
                              }}
                            >
                              {copiedChapterFmt === 'xml' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedChapterFmt === 'xml' ? 'Copied XML' : 'Copy XML'}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  <div
                    className="rounded-[16px] p-3 space-y-2"
                    style={{ backgroundColor: t.surfaceContainer, border: `1px solid ${hairline}` }}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-semibold">Add Chapter</span>
                      <div className="flex items-center gap-1">
                        {advancedSettings.healthAuditAndChapterToolsEnabled && (
                          <button
                            type="button"
                            onClick={() => setPasteChaptersOpen((v) => !v)}
                            className="px-2 py-1 rounded-lg text-[9.5px] font-bold cursor-pointer"
                            style={{
                              backgroundColor: pasteChaptersOpen ? t.primaryContainer : t.surfaceContainerHigh,
                              color: pasteChaptersOpen ? t.onPrimaryContainer : t.onSurfaceVariant,
                            }}
                          >
                            Paste List
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => chapterImportInputRef.current?.click()}
                          className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold cursor-pointer"
                          style={{ backgroundColor: t.secondaryContainer, color: t.onSecondaryContainer }}
                        >
                          <Upload className="w-3 h-3" />
                          <span>XML/OGM</span>
                        </button>
                      </div>
                    </div>
                    {pasteChaptersOpen && advancedSettings.healthAuditAndChapterToolsEnabled && (
                      <div className="space-y-1.5">
                        <textarea
                          rows={3}
                          value={pasteChaptersDraft}
                          onChange={(e) => setPasteChaptersDraft(e.target.value)}
                          placeholder={'00:00 Intro\n04:32 Main Scene\n12:15 Finale'}
                          className="w-full px-2.5 py-1.5 rounded-[10px] text-[10.5px] font-mono outline-none resize-none"
                          style={{ backgroundColor: t.surfaceContainerLow, border: `1px solid ${hairline}`, color: t.onSurface }}
                        />
                        <button
                          type="button"
                          onClick={() => parsePastedYoutubeChapters(pasteChaptersDraft)}
                          className="px-3 py-1 rounded-full text-[10px] font-bold cursor-pointer"
                          style={{ backgroundColor: t.primary, color: t.onPrimary }}
                        >
                          Parse &amp; Import
                        </button>
                      </div>
                    )}
                    <input
                      type="text"
                      value={newChTitle}
                      onChange={(e) => setNewChTitle(e.target.value)}
                      placeholder={`Chapter ${container.chapters.length + 1}`}
                      className="w-full px-2.5 py-1.5 rounded-[10px] text-xs outline-none"
                      style={{
                        backgroundColor: t.surfaceContainerLow,
                        border: `1px solid ${hairline}`,
                        color: t.onSurface,
                      }}
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        value={newChStart}
                        onChange={(e) => setNewChStart(e.target.value)}
                        className="px-2 py-1.5 rounded-[10px] text-[10.5px] font-mono outline-none"
                        style={{ backgroundColor: t.surfaceContainerLow, border: `1px solid ${hairline}`, color: t.onSurface }}
                      />
                      <input
                        type="text"
                        value={newChEnd}
                        onChange={(e) => setNewChEnd(e.target.value)}
                        className="px-2 py-1.5 rounded-[10px] text-[10.5px] font-mono outline-none"
                        style={{ backgroundColor: t.surfaceContainerLow, border: `1px solid ${hairline}`, color: t.onSurface }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateContainer((p) => ({
                          ...p,
                          chapters: [
                            ...p.chapters,
                            {
                              uid: `ch-${Date.now()}`,
                              startTime: newChStart,
                              endTime: newChEnd,
                              title: newChTitle.trim() || `Chapter ${p.chapters.length + 1}`,
                              language: 'eng',
                              hidden: false,
                              enabled: true,
                            },
                          ],
                        }));
                        setNewChStart(newChEnd);
                        setNewChTitle('');
                      }}
                      className="w-full py-1.5 rounded-[10px] text-[11px] font-bold cursor-pointer"
                      style={{ backgroundColor: t.primaryContainer, color: t.onPrimaryContainer }}
                    >
                      + Add Chapter
                    </button>
                  </div>

                  <div className="space-y-[2.5px]">
                    {container.chapters.map((ch, idx) => {
                      const isSel = selectedChapterUid === ch.uid;
                      return (
                        <div
                          key={ch.uid}
                          onClick={() => setSelectedChapterUid(isSel ? null : ch.uid)}
                          className={`flex items-center justify-between gap-2 px-3 py-2.5 cursor-pointer transition-colors ${segmentedRadiusClass(idx, container.chapters.length)}`}
                          style={{
                            backgroundColor: isSel ? `${t.primaryContainer}77` : t.surfaceContainer,
                            border: `1px solid ${isSel ? t.primary : hairline}`,
                          }}
                        >
                          <div className="min-w-0">
                            <div className="text-[11.5px] font-bold truncate">
                              {String(idx + 1).padStart(2, '0')}. {ch.title}
                            </div>
                            <div className="text-[10px] font-mono tabular-nums" style={{ color: t.onSurfaceVariant }}>
                              {ch.startTime} → {ch.endTime}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (isSel) setSelectedChapterUid(null);
                              onUpdateContainer((p) => ({
                                ...p,
                                chapters: p.chapters.filter((c) => c.uid !== ch.uid),
                              }));
                            }}
                            className="p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {/* TAB 4: INSPECT */}
              {activeTab === 'inspect' && hasLoadedInput && (
                <>
                  {/* 2x3 Media Spec Grid + Composition Bar */}
                  <div
                    className="rounded-[22px] p-3.5 space-y-2.5"
                    style={{
                      backgroundColor: t.surfaceContainer,
                      backgroundImage: `linear-gradient(145deg, ${t.primary}${effectiveDark ? '22' : '15'} 0%, ${t.surfaceContainer} 68%)`,
                      border: `1px solid ${t.primary}${effectiveDark ? '38' : '2D'}`,
                    }}
                  >
                    <div className="text-xs font-extrabold tracking-[-0.01em]">Container Specification</div>
                    <div className="grid grid-cols-3 gap-1.5 tabular-nums">
                      {[
                        { k: 'Container', v: 'Matroska' },
                        { k: 'Duration', v: formatDuration(container.durationSec) },
                        { k: 'Size', v: formatBytes(container.fileSizeBytes) },
                        { k: 'Tracks', v: String(container.tracks.length) },
                        { k: 'Attach.', v: String(container.attachments.length) },
                        { k: 'Chapters', v: String(container.chapters.length) },
                      ].map((item) => (
                        <div
                          key={item.k}
                          className="px-2 py-1.5 rounded-[12px]"
                          style={{ backgroundColor: t.surfaceContainerLow, border: `1px solid ${hairline}` }}
                        >
                          <div className="text-[9px]" style={{ color: t.onSurfaceVariant }}>
                            {item.k}
                          </div>
                          <div className="text-[11.5px] font-bold truncate">{item.v}</div>
                        </div>
                      ))}
                    </div>
                    <CompositionBar
                      videoBytes={compositionBytes.video}
                      audioBytes={compositionBytes.audio}
                      subBytes={compositionBytes.subtitles}
                      attachmentBytes={compositionBytes.attachments}
                      colors={streamColors}
                      mutedColor={t.onSurfaceVariant}
                      trackBg={t.surfaceContainerHigh}
                    />
                  </div>

                  {/* Optional Advanced Feature: Container Health Audit */}
                  {advancedSettings.healthAuditAndChapterToolsEnabled && (() => {
                    const findings: { title: string; detail: string }[] = [];
                    const defAudio = container.tracks.filter((x) => x.type === 'audio' && x.defaultTrack).length;
                    if (defAudio > 1) findings.push({ title: `Multiple Default Audio (${defAudio})`, detail: 'Keep only one Default audio track for consistent player selection.' });
                    const defSub = container.tracks.filter((x) => x.type === 'subtitles' && x.defaultTrack).length;
                    if (defSub > 1) findings.push({ title: `Multiple Default Subtitles (${defSub})`, detail: 'Keep a single Default subtitle or mark forced tracks as Forced.' });
                    if (!container.segmentTitle.trim()) findings.push({ title: 'Missing Segment Title', detail: 'Add a Segment Title in Edit → Headers.' });
                    const undTracks = container.tracks.filter((x) => x.language.toLowerCase() === 'und').length;
                    if (undTracks > 0) findings.push({ title: `${undTracks} Undetermined Language Track(s)`, detail: 'Assign ISO / BCP 47 language codes.' });
                    return (
                      <div
                        className="rounded-[20px] p-3 space-y-2"
                        style={{
                          backgroundColor: t.surfaceContainer,
                          border: `1px solid ${findings.length === 0 ? `${streamColors.okFg}55` : `${streamColors.subFg}66`}`,
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold">Container Health Audit</span>
                          <span
                            className="px-2 py-0.5 rounded-md text-[9px] font-bold"
                            style={{
                              backgroundColor: findings.length === 0 ? streamColors.okBg : streamColors.subBg,
                              color: findings.length === 0 ? streamColors.okFg : streamColors.subFg,
                            }}
                          >
                            {findings.length === 0 ? 'ALL OK' : `${findings.length} NOTICE${findings.length === 1 ? '' : 'S'}`}
                          </span>
                        </div>
                        {findings.length === 0 ? (
                          <div className="text-[10.5px]" style={{ color: streamColors.okFg }}>
                            Track flags, languages, and container metadata all passed.
                          </div>
                        ) : (
                          findings.map((f) => (
                            <div
                              key={f.title}
                              className="px-2.5 py-2 rounded-xl flex items-start gap-2"
                              style={{ backgroundColor: streamColors.subBg, color: streamColors.subFg }}
                            >
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                              <div>
                                <div className="text-[10.5px] font-bold">{f.title}</div>
                                <div className="text-[9.5px] opacity-90">{f.detail}</div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    );
                  })()}

                  {/* Connected ButtonGroup (Structured | EBML Tree) + Copy */}
                  {(() => {
                    const ebmlText = `+ EBML head\n|+ Doc type: matroska\n+ Segment (${formatBytes(container.fileSizeBytes)})\n|+ Segment information\n| + Title: ${container.segmentTitle}\n| + Muxing application: ${container.muxingApp}\n|+ Tracks (${container.tracks.length})\n${container.tracks
                      .map((tr) => `| + Track #${tr.id}: ${tr.type} · ${tr.codec} (${tr.language})`)
                      .join('\n')}`;
                    const q = inspectSearch.trim().toLowerCase();

                    const filteredContainerRows = q
                      ? structuredContainerRows.filter(
                          (r) => r.label.toLowerCase().includes(q) || r.value.toLowerCase().includes(q)
                        )
                      : structuredContainerRows;
                    const filteredTracks = q
                      ? container.tracks.filter(
                          (tr) =>
                            tr.name.toLowerCase().includes(q) ||
                            tr.codec.toLowerCase().includes(q) ||
                            tr.codecId.toLowerCase().includes(q) ||
                            tr.language.toLowerCase().includes(q) ||
                            tr.type.toLowerCase().includes(q) ||
                            (tr.pixelDimensions || '').toLowerCase().includes(q) ||
                            (tr.hdrFormat || '').toLowerCase().includes(q) ||
                            `#${tr.id}`.includes(q)
                        )
                      : container.tracks;
                    const filteredAttachments = q
                      ? container.attachments.filter(
                          (a) =>
                            a.fileName.toLowerCase().includes(q) ||
                            a.contentType.toLowerCase().includes(q) ||
                            a.description.toLowerCase().includes(q)
                        )
                      : container.attachments;
                    const filteredChapters = q
                      ? container.chapters.filter(
                          (c) =>
                            c.title.toLowerCase().includes(q) ||
                            c.startTime.toLowerCase().includes(q) ||
                            c.endTime.toLowerCase().includes(q) ||
                            c.language.toLowerCase().includes(q)
                        )
                      : container.chapters;

                    const structuredMatchCount =
                      filteredContainerRows.length +
                      filteredTracks.length +
                      filteredAttachments.length +
                      filteredChapters.length;

                    const ebmlLines = ebmlText.split('\n');
                    const matchedEbmlLines = q
                      ? ebmlLines.filter((l) => l.toLowerCase().includes(q))
                      : ebmlLines;
                    const ebmlDisplay =
                      matchedEbmlLines.length > 0
                        ? matchedEbmlLines.join('\n')
                        : `No EBML elements matching "${inspectSearch.trim()}"`;

                    return (
                      <>
                        <div className="flex items-center gap-1.5">
                          <div className="flex-1 min-w-0">
                            <ConnectedButtonGroup
                              options={[
                                { id: 'structured' as const, label: 'Structured' },
                                { id: 'ebml' as const, label: 'EBML Tree' },
                              ]}
                              selected={inspectMode}
                              onSelect={setInspectMode}
                              activeBg={t.primaryContainer}
                              activeFg={t.onPrimaryContainer}
                              idleBg={t.surfaceContainerHigh}
                              idleFg={t.onSurfaceVariant}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(
                                inspectMode === 'structured' ? structuredReportText : ebmlText
                              );
                              setCopiedInspector(true);
                              window.setTimeout(() => setCopiedInspector(false), 1500);
                            }}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10px] font-bold cursor-pointer active:scale-95 transition-transform shrink-0"
                            style={{
                              backgroundColor: copiedInspector ? t.primaryContainer : t.surfaceContainerHigh,
                              color: copiedInspector ? t.onPrimaryContainer : t.onSurfaceVariant,
                              border: `1px solid ${hairline}`,
                            }}
                          >
                            <Copy className="w-3 h-3" />
                            <span>{copiedInspector ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>

                        {/* Inspector Instant Search Pill */}
                        <div
                          className="flex items-center gap-2 px-3 py-1.5 rounded-full"
                          style={{
                            backgroundColor: t.surfaceContainerHigh,
                            border: `1px solid ${q ? t.primary : hairline}`,
                          }}
                        >
                          <Search className="w-3.5 h-3.5 shrink-0" style={{ color: q ? t.primary : t.onSurfaceVariant }} />
                          <input
                            type="text"
                            value={inspectSearch}
                            onChange={(e) => setInspectSearch(e.target.value)}
                            placeholder="Filter codec, language, resolution, tag..."
                            className="flex-1 min-w-0 bg-transparent text-[11px] outline-none"
                            style={{ color: t.onSurface }}
                          />
                          {q && (
                            <>
                              <span
                                className="px-1.5 py-0.5 rounded-full text-[9px] font-mono font-bold tabular-nums shrink-0"
                                style={{ backgroundColor: t.primaryContainer, color: t.onPrimaryContainer }}
                              >
                                {inspectMode === 'structured' ? structuredMatchCount : matchedEbmlLines.length}
                              </span>
                              <button
                                type="button"
                                onClick={() => setInspectSearch('')}
                                className="p-0.5 rounded-full cursor-pointer shrink-0"
                                style={{ color: t.onSurfaceVariant }}
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </>
                          )}
                        </div>

                        {inspectMode === 'structured' ? (
                          q && structuredMatchCount === 0 ? (
                            <div
                              className="p-4 rounded-[18px] text-center text-[11px]"
                              style={{
                                backgroundColor: t.surfaceContainer,
                                border: `1px solid ${hairline}`,
                                color: t.onSurfaceVariant,
                              }}
                            >
                              No matching container fields or streams for &ldquo;{inspectSearch.trim()}&rdquo;.
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {/* 1. Container & Segment */}
                              {filteredContainerRows.length > 0 && (
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between px-0.5">
                                    <span className="text-[11.5px] font-extrabold tracking-[-0.01em]">
                                      Container &amp; Segment
                                    </span>
                                    <span
                                      className="px-1.5 py-0.5 rounded-md text-[9px] font-mono font-bold tabular-nums"
                                      style={{ backgroundColor: t.primaryContainer, color: t.onPrimaryContainer }}
                                    >
                                      {filteredContainerRows.length}
                                    </span>
                                  </div>
                                  <div className="space-y-[2.5px]">
                                    {filteredContainerRows.map((row, idx) => (
                                      <div
                                        key={row.label}
                                        className={`flex items-center gap-2.5 px-3 py-2 ${segmentedRadiusClass(idx, filteredContainerRows.length)}`}
                                        style={{
                                          backgroundColor: t.surfaceContainer,
                                          border: `1px solid ${hairline}`,
                                        }}
                                      >
                                        <span
                                          className="w-24 shrink-0 text-[10px] font-medium truncate"
                                          style={{ color: t.onSurfaceVariant }}
                                        >
                                          {row.label}
                                        </span>
                                        <span
                                          className={`flex-1 min-w-0 text-[10.5px] font-semibold truncate ${
                                            row.mono ? 'font-mono' : ''
                                          }`}
                                        >
                                          {row.value}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* 2. Media Streams */}
                              {filteredTracks.length > 0 && (
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between px-0.5">
                                    <span className="text-[11.5px] font-extrabold tracking-[-0.01em]">
                                      Media Streams
                                    </span>
                                    <span
                                      className="px-1.5 py-0.5 rounded-md text-[9px] font-mono font-bold tabular-nums"
                                      style={{ backgroundColor: t.primaryContainer, color: t.onPrimaryContainer }}
                                    >
                                      {filteredTracks.length}
                                    </span>
                                  </div>
                                  <div className="space-y-[2.5px]">
                                    {filteredTracks.map((tr, idx) => {
                                      const pct =
                                        container.fileSizeBytes > 0
                                          ? ((tr.sizeBytes / container.fileSizeBytes) * 100).toFixed(1)
                                          : null;
                                      const techPairs: { k: string; v: string }[] = [
                                        ...(tr.pixelDimensions ? [{ k: 'Resolution', v: tr.pixelDimensions }] : []),
                                        ...(tr.frameRate ? [{ k: 'Frame Rate', v: tr.frameRate }] : []),
                                        ...(tr.hdrFormat ? [{ k: 'HDR', v: tr.hdrFormat }] : []),
                                        ...(tr.channels ? [{ k: 'Channels', v: `${tr.channels}ch` }] : []),
                                        ...(tr.samplingFrequency
                                          ? [{ k: 'Sample Rate', v: `${(tr.samplingFrequency / 1000).toFixed(1)} kHz` }]
                                          : []),
                                        {
                                          k: 'Stream Size',
                                          v: `${formatBytes(tr.sizeBytes)}${pct ? ` (${pct}%)` : ''}`,
                                        },
                                        ...(tr.delayMs !== 0 ? [{ k: 'Delay', v: `${tr.delayMs} ms` }] : []),
                                      ];
                                      return (
                                        <div
                                          key={tr.id}
                                          className={`p-3 space-y-2 ${segmentedRadiusClass(idx, filteredTracks.length)}`}
                                          style={{
                                            backgroundColor: t.surfaceContainer,
                                            border: `1px solid ${hairline}`,
                                          }}
                                        >
                                          <div className="flex items-center gap-2.5">
                                            {streamBadge(tr.type)}
                                            <div className="min-w-0 flex-1">
                                              <div className="flex items-center gap-1.5">
                                                <span className="text-[11.5px] font-bold truncate">
                                                  {tr.name || tr.codec}
                                                </span>
                                                <span
                                                  className="px-1.5 py-0.5 rounded-md text-[8.5px] font-mono font-semibold shrink-0"
                                                  style={{
                                                    backgroundColor: t.surfaceContainerHigh,
                                                    color: t.onSurfaceVariant,
                                                  }}
                                                >
                                                  #{tr.id}
                                                </span>
                                              </div>
                                              <div
                                                className="text-[9.5px] font-mono truncate"
                                                style={{ color: t.onSurfaceVariant }}
                                              >
                                                {tr.codec} · {tr.codecId}
                                              </div>
                                            </div>
                                          </div>
                                          <div className="flex flex-wrap gap-1">
                                            <span
                                              className="px-1.5 py-0.5 rounded-md text-[8.5px] font-bold uppercase"
                                              style={{ backgroundColor: t.primaryContainer, color: t.onPrimaryContainer }}
                                            >
                                              {tr.type}
                                            </span>
                                            <span
                                              className="px-1.5 py-0.5 rounded-md text-[8.5px] font-mono font-semibold uppercase"
                                              style={{ backgroundColor: t.surfaceContainerHigh, color: t.onSurfaceVariant }}
                                            >
                                              {tr.language}
                                            </span>
                                            {tr.defaultTrack && (
                                              <span
                                                className="px-1.5 py-0.5 rounded-md text-[8.5px] font-bold"
                                                style={{ backgroundColor: t.primaryContainer, color: t.onPrimaryContainer }}
                                              >
                                                DEFAULT
                                              </span>
                                            )}
                                            {tr.forcedTrack && (
                                              <span
                                                className="px-1.5 py-0.5 rounded-md text-[8.5px] font-bold"
                                                style={{ backgroundColor: t.primaryContainer, color: t.onPrimaryContainer }}
                                              >
                                                FORCED
                                              </span>
                                            )}
                                            {tr.hearingImpairedFlag && (
                                              <span
                                                className="px-1.5 py-0.5 rounded-md text-[8.5px] font-semibold"
                                                style={{ backgroundColor: t.surfaceContainerHigh, color: t.onSurfaceVariant }}
                                              >
                                                SDH / HI
                                              </span>
                                            )}
                                            {tr.commentaryFlag && (
                                              <span
                                                className="px-1.5 py-0.5 rounded-md text-[8.5px] font-semibold"
                                                style={{ backgroundColor: t.surfaceContainerHigh, color: t.onSurfaceVariant }}
                                              >
                                                COMMENTARY
                                              </span>
                                            )}
                                          </div>
                                          <div
                                            className="rounded-[11px] px-2.5 py-2 space-y-1 tabular-nums"
                                            style={{
                                              backgroundColor: t.surfaceContainerLow,
                                              border: `1px solid ${hairline}`,
                                            }}
                                          >
                                            {techPairs.map((pair) => (
                                              <div
                                                key={pair.k}
                                                className="flex items-center justify-between gap-2 text-[9.5px]"
                                              >
                                                <span style={{ color: t.onSurfaceVariant }}>{pair.k}</span>
                                                <span className="font-mono font-semibold">{pair.v}</span>
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}

                              {/* 3. Embedded Attachments */}
                              {filteredAttachments.length > 0 && (
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between px-0.5">
                                    <span className="text-[11.5px] font-extrabold tracking-[-0.01em]">
                                      Embedded Attachments
                                    </span>
                                    <span
                                      className="px-1.5 py-0.5 rounded-md text-[9px] font-mono font-bold tabular-nums"
                                      style={{ backgroundColor: t.primaryContainer, color: t.onPrimaryContainer }}
                                    >
                                      {filteredAttachments.length}
                                    </span>
                                  </div>
                                  <div className="space-y-[2.5px]">
                                    {filteredAttachments.map((att, idx) => (
                                      <div
                                        key={att.id}
                                        className={`flex items-center gap-2.5 px-3 py-2.5 ${segmentedRadiusClass(idx, filteredAttachments.length)}`}
                                        style={{
                                          backgroundColor: t.surfaceContainer,
                                          border: `1px solid ${hairline}`,
                                        }}
                                      >
                                        <SoftBurstBadge bg={streamColors.attachmentBg} size={30}>
                                          <Paperclip className="w-3.5 h-3.5" style={{ color: streamColors.attachmentFg }} />
                                        </SoftBurstBadge>
                                        <div className="min-w-0 flex-1">
                                          <div className="flex items-center gap-1.5">
                                            <span className="text-[11px] font-bold truncate">{att.fileName}</span>
                                            {att.fileName.toLowerCase().startsWith('cover.') && (
                                              <span
                                                className="px-1.5 py-0.5 rounded-md text-[8.5px] font-bold shrink-0"
                                                style={{ backgroundColor: t.primaryContainer, color: t.onPrimaryContainer }}
                                              >
                                                COVER
                                              </span>
                                            )}
                                          </div>
                                          <div
                                            className="text-[9.5px] font-mono truncate"
                                            style={{ color: t.onSurfaceVariant }}
                                          >
                                            {att.contentType} · {formatBytes(att.sizeBytes)}
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* 4. Chapters */}
                              {filteredChapters.length > 0 && (
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between px-0.5">
                                    <span className="text-[11.5px] font-extrabold tracking-[-0.01em]">
                                      Chapters
                                    </span>
                                    <span
                                      className="px-1.5 py-0.5 rounded-md text-[9px] font-mono font-bold tabular-nums"
                                      style={{ backgroundColor: t.primaryContainer, color: t.onPrimaryContainer }}
                                    >
                                      {filteredChapters.length}
                                    </span>
                                  </div>
                                  <div className="space-y-[2.5px]">
                                    {filteredChapters.map((ch, idx) => (
                                      <div
                                        key={ch.uid}
                                        className={`flex items-center gap-2.5 px-3 py-2 ${segmentedRadiusClass(idx, filteredChapters.length)}`}
                                        style={{
                                          backgroundColor: t.surfaceContainer,
                                          border: `1px solid ${hairline}`,
                                        }}
                                      >
                                        <span
                                          className="px-1.5 py-0.5 rounded-md text-[9px] font-mono font-bold tabular-nums shrink-0"
                                          style={{ backgroundColor: t.primaryContainer, color: t.onPrimaryContainer }}
                                        >
                                          {String(idx + 1).padStart(2, '0')}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                          <div className="text-[11px] font-bold truncate">{ch.title}</div>
                                          <div
                                            className="text-[9.5px] font-mono tabular-nums"
                                            style={{ color: t.onSurfaceVariant }}
                                          >
                                            {ch.startTime} → {ch.endTime}
                                          </div>
                                        </div>
                                        <span
                                          className="px-1.5 py-0.5 rounded-md text-[8.5px] font-mono uppercase shrink-0"
                                          style={{ backgroundColor: t.surfaceContainerHigh, color: t.onSurfaceVariant }}
                                        >
                                          {ch.language}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          )
                        ) : (
                          <pre
                            className="p-3 rounded-[18px] text-[9.5px] font-mono overflow-x-auto leading-relaxed"
                            style={{ backgroundColor: t.surfaceContainerLow, border: `1px solid ${hairline}` }}
                          >
                            {ebmlDisplay}
                          </pre>
                        )}
                      </>
                    );
                  })()}
                </>
              )}

              {/* TAB 5: JOBS */}
              {activeTab === 'jobs' && (
                <>
                  <div className="flex items-center justify-between px-0.5">
                    <span className="text-xs font-semibold">Job Queue ({visibleJobs.length})</span>
                    {visibleJobs.some((j) => j.status !== 'running') && (
                      <button
                        type="button"
                        onClick={() => {
                          setClearedJobIds((prev) => {
                            const next = new Set(prev);
                            visibleJobs.filter((j) => j.status !== 'running').forEach((j) => next.add(j.id));
                            return next;
                          });
                        }}
                        className="flex items-center gap-1 px-2 py-1 rounded-[9px] text-[10px] font-semibold cursor-pointer"
                        style={{
                          backgroundColor: t.surfaceContainerHigh,
                          color: t.onSurfaceVariant,
                          border: `1px solid ${hairline}`,
                        }}
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Clear Finished</span>
                      </button>
                    )}
                  </div>

                  {visibleJobs.length === 0 ? (
                    <div
                      className="rounded-[20px] p-6 text-center space-y-1.5"
                      style={{
                        backgroundColor: t.surfaceContainer,
                        backgroundImage: `linear-gradient(145deg, ${t.primary}${effectiveDark ? '20' : '14'} 0%, ${t.surfaceContainer} 68%)`,
                        border: `1px solid ${t.primary}${effectiveDark ? '36' : '2A'}`,
                      }}
                    >
                      <Clock className="w-5 h-5 mx-auto opacity-50" />
                      <div className="text-xs font-semibold">No Jobs Yet</div>
                      <div className="text-[10.5px]" style={{ color: t.onSurfaceVariant }}>
                        Start a mux, extract, or header patch to track live progress.
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-[2.5px]">
                      {visibleJobs.map((job, idx) => {
                        const saveInfo = saveStates[job.id];
                        const isRunning = job.status === 'running';
                        const isSaving = saveInfo?.status === 'saving';
                        const isSaved = saveInfo?.status === 'saved';
                        const isActive = isRunning || isSaving;

                        const statusBadge = isRunning
                          ? { label: 'Running', bg: t.primaryContainer, fg: t.onPrimaryContainer }
                          : isSaving
                            ? { label: saveInfo.isOverwrite ? 'Overwriting' : 'Saving', bg: t.secondaryContainer, fg: t.onSecondaryContainer }
                            : job.status === 'completed'
                              ? { label: isSaved && saveInfo?.isOverwrite ? 'Overwritten' : 'Completed', bg: streamColors.okBg, fg: streamColors.okFg }
                              : { label: job.status, bg: t.surfaceContainerHigh, fg: t.onSurfaceVariant };

                        return (
                          <div
                            key={job.id}
                            className={`p-3 space-y-2 ${segmentedRadiusClass(idx, visibleJobs.length)}`}
                            style={{
                              backgroundColor: t.surfaceContainer,
                              border: `1px solid ${isActive ? `${t.primary}80` : hairline}`,
                            }}
                          >
                            <div className="flex items-center gap-2.5">
                              {isActive ? (
                                <ExpressiveMorphingLoader
                                  containerColor={t.primaryContainer}
                                  color={t.primary}
                                  size={28}
                                />
                              ) : job.status === 'completed' ? (
                                <SoftBurstBadge bg={streamColors.okBg} size={28}>
                                  <Check className="w-3.5 h-3.5" style={{ color: streamColors.okFg }} />
                                </SoftBurstBadge>
                              ) : null}
                              <div className="flex-1 min-w-0">
                                <div className="text-[12px] font-extrabold tracking-[-0.01em] truncate">{job.title}</div>
                                <div className="text-[10px] tabular-nums" style={{ color: isActive ? t.primary : t.onSurfaceVariant }}>
                                  {isRunning
                                    ? `Muxing streams... ${job.progress}%`
                                    : isSaving
                                      ? `${saveInfo.isOverwrite ? 'Overwriting original' : 'Saving'}... ${saveInfo.progress}%`
                                      : `${job.tool} · 4.2s · ${formatBytes(estimatedOutputBytes || container.fileSizeBytes)}`}
                                </div>
                              </div>
                              <span
                                className="px-2 py-0.5 rounded-full text-[9.5px] font-bold capitalize shrink-0"
                                style={{ backgroundColor: statusBadge.bg, color: statusBadge.fg }}
                              >
                                {statusBadge.label}
                              </span>
                            </div>

                            {/* Expressive Wavy Progress Indicator ONLY while active */}
                            {isActive && (
                              <ExpressiveWavyProgress
                                progress={isSaving ? saveInfo.progress : job.progress}
                                color={t.primary}
                                trackColor={t.surfaceContainerHigh}
                              />
                            )}

                            <div className="flex items-center justify-end gap-2">
                              {isRunning ? (
                                <button
                                  type="button"
                                  onClick={() => onCancelJob(job.id)}
                                  className="px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer"
                                  style={{ backgroundColor: '#93000A', color: '#FFDAD6' }}
                                >
                                  Cancel
                                </button>
                              ) : job.status === 'completed' && !isSaved && !isSaving ? (
                                <button
                                  type="button"
                                  onClick={() => handleSimulateSaveJob(job.id, false)}
                                  className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer"
                                  style={{ backgroundColor: t.primary, color: t.onPrimary }}
                                >
                                  <FolderOpen className="w-3 h-3" />
                                  <span>Save</span>
                                </button>
                              ) : isSaved ? (
                                <span className="flex items-center gap-1 text-[10px] font-semibold" style={{ color: streamColors.okFg }}>
                                  <Check className="w-3 h-3" />
                                  <span>{saveInfo?.isOverwrite ? 'In-place' : 'Saved'}</span>
                                </span>
                              ) : (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" style={{ color: t.primary }} />
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Floating Expressive Action — compact button while scrolling, expands to full summary dock at end of page */}
            {hasLoadedInput && (activeTab === 'mux' || activeTab === 'extract' || activeTab === 'edit') && (
              <div className="absolute bottom-[74px] inset-x-3 z-10 pointer-events-none flex justify-end">
                <div
                  className={`pointer-events-auto flex items-center transition-all duration-200 ${
                    atBottom
                      ? 'w-full justify-between gap-2 px-3 py-2 rounded-[24px] shadow-xl'
                      : 'justify-end rounded-full shadow-xl'
                  }`}
                  style={
                    atBottom
                      ? {
                          backgroundColor: t.surfaceContainerHigh,
                          border: `1px solid ${hairline}`,
                        }
                      : undefined
                  }
                >
                  {activeTab === 'mux' && (
                    <>
                      {atBottom && (
                        <div className="min-w-0 tabular-nums pl-0.5">
                          <div className="text-[11.5px] font-extrabold tracking-[-0.01em] truncate">
                            ~{formatBytes(estimatedOutputBytes)} · {selectedTrackCount}/{container.tracks.length}
                          </div>
                          <div className="text-[9.5px] truncate" style={{ color: t.onSurfaceVariant }}>
                            {overwriteMuxActive ? `Replaces ${container.fileName}` : container.outputFileName}
                          </div>
                        </div>
                      )}
                      <ExpressiveActionPill
                        label={overwriteMuxActive ? 'Mux & Overwrite' : 'Start Mux'}
                        icon={<Play className="w-3.5 h-3.5" />}
                        disabled={selectedTrackCount === 0}
                        onClick={handleStartMux}
                        primaryBg={t.primary}
                        primaryFg={t.onPrimary}
                      />
                    </>
                  )}

                  {activeTab === 'extract' && (
                    <>
                      {atBottom && (
                        <div className="min-w-0 tabular-nums pl-0.5">
                          <div className="text-[11.5px] font-extrabold tracking-[-0.01em] truncate">
                            {extractSelectedCount} asset{extractSelectedCount === 1 ? '' : 's'} selected
                          </div>
                          <div className="text-[9.5px] truncate" style={{ color: t.onSurfaceVariant }}>
                            Demux with mkvextract
                          </div>
                        </div>
                      )}
                      <ExpressiveActionPill
                        label="Extract"
                        icon={<Download className="w-3.5 h-3.5" />}
                        disabled={extractSelectedCount === 0}
                        onClick={handleStartExtract}
                        primaryBg={t.primary}
                        primaryFg={t.onPrimary}
                      />
                    </>
                  )}

                  {activeTab === 'edit' && editSubTab === 'headers' && (
                    <>
                      {atBottom && (
                        <div className="min-w-0 tabular-nums pl-0.5">
                          <div className="text-[11.5px] font-extrabold tracking-[-0.01em] truncate">
                            {totalHeaderEdits > 0 ? `${totalHeaderEdits} pending change${totalHeaderEdits === 1 ? '' : 's'}` : 'Headers ready'}
                          </div>
                          <div className="text-[9.5px] truncate" style={{ color: t.onSurfaceVariant }}>
                            {overwriteOriginal && directStorageEnabled ? 'Zero-copy EBML patch on disk' : 'Instant in-place mkvpropedit'}
                          </div>
                        </div>
                      )}
                      <ExpressiveActionPill
                        label={overwriteOriginal && directStorageEnabled ? 'Patch In-Place' : overwriteOriginal ? 'Overwrite' : 'Save Copy'}
                        icon={<Zap className="w-3.5 h-3.5" />}
                        onClick={handleApplyHeaders}
                        primaryBg={t.primary}
                        primaryFg={t.onPrimary}
                      />
                    </>
                  )}

                  {activeTab === 'edit' && editSubTab === 'chapters' && (
                    <>
                      {atBottom && (
                        <div className="min-w-0 tabular-nums pl-0.5">
                          <div className="text-[11.5px] font-extrabold tracking-[-0.01em] truncate">
                            {container.chapters.length} chapters
                          </div>
                          <div className="text-[9.5px] truncate" style={{ color: t.onSurfaceVariant }}>
                            {overwriteOriginal && directStorageEnabled ? 'Zero-copy direct chapter patch' : overwriteOriginal ? 'Writes into source MKV' : 'Writes to copy'}
                          </div>
                        </div>
                      )}
                      <ExpressiveActionPill
                        label="Write Chapters"
                        icon={<Bookmark className="w-3.5 h-3.5" />}
                        onClick={handleApplyChapters}
                        primaryBg={t.primary}
                        primaryFg={t.onPrimary}
                      />
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Track Editor Bottom Sheet with Quick ISO Language Chips */}
          {editingTrack && (
            <div className="absolute inset-0 z-20 flex flex-col justify-end bg-black/55">
              <div
                className="rounded-t-[24px] p-4 space-y-3 max-h-[82%] overflow-y-auto studio-scroll"
                style={{ backgroundColor: t.surfaceContainerLow, color: t.onSurface }}
              >
                <div className="flex items-center gap-2.5">
                  {streamBadge(editingTrack.type)}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold truncate">Track #{editingTrack.id} Properties</div>
                    <div className="text-[10.5px] truncate" style={{ color: t.onSurfaceVariant }}>
                      {editingTrack.codec} · {editingTrack.sourceFile}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingTrackId(null)}
                    className="p-1.5 rounded-full cursor-pointer"
                    style={{ backgroundColor: t.surfaceContainerHigh }}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <input
                  type="text"
                  value={editingTrack.name}
                  onChange={(e) => updateTrackById(editingTrack.id, { name: e.target.value })}
                  placeholder="Track Name"
                  className="w-full px-3 py-2 rounded-xl text-xs outline-none"
                  style={{ backgroundColor: t.surfaceContainer, border: `1px solid ${hairline}`, color: t.onSurface }}
                />

                <div className="space-y-1.5">
                  <div className="text-[10.5px]" style={{ color: t.onSurfaceVariant }}>
                    Quick Language (ISO 639-2)
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {QUICK_LANGS.map((code) => {
                      const active = editingTrack.language.toLowerCase() === code;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => updateTrackById(editingTrack.id, { language: code })}
                          className="px-2 py-1 rounded-[9px] text-[10px] font-mono font-bold uppercase cursor-pointer"
                          style={{
                            backgroundColor: active ? t.primaryContainer : t.surfaceContainerHigh,
                            color: active ? t.onPrimaryContainer : t.onSurfaceVariant,
                          }}
                        >
                          {code}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={editingTrack.language}
                    onChange={(e) => updateTrackById(editingTrack.id, { language: e.target.value })}
                    className="px-2.5 py-2 rounded-xl text-xs outline-none"
                    style={{ backgroundColor: t.surfaceContainer, border: `1px solid ${hairline}`, color: t.onSurface }}
                  >
                    {ISO_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    value={editingTrack.delayMs}
                    onChange={(e) => updateTrackById(editingTrack.id, { delayMs: parseInt(e.target.value, 10) || 0 })}
                    placeholder="Delay (ms)"
                    className="px-2.5 py-2 rounded-xl text-xs font-mono outline-none"
                    style={{ backgroundColor: t.surfaceContainer, border: `1px solid ${hairline}`, color: t.onSurface }}
                  />
                </div>

                {advancedSettings.matroskaV4FlagsEnabled && (
                  <input
                    type="text"
                    list="studio-bcp47-langs"
                    value={editingTrack.languageIetf ?? ''}
                    onChange={(e) => updateTrackById(editingTrack.id, { languageIetf: e.target.value })}
                    placeholder="BCP 47 Language IETF (e.g. en-US, ja-JP)"
                    className="w-full px-3 py-2 rounded-xl text-xs font-mono outline-none"
                    style={{ backgroundColor: t.surfaceContainer, border: `1px solid ${hairline}`, color: t.onSurface }}
                  />
                )}

                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: 'Default', key: 'defaultTrack' as const },
                    { label: 'Forced', key: 'forcedTrack' as const },
                    { label: 'Enabled', key: 'trackEnabledFlag' as const },
                    { label: 'SDH', key: 'hearingImpairedFlag' as const },
                    { label: 'Commentary', key: 'commentaryFlag' as const },
                    ...(advancedSettings.matroskaV4FlagsEnabled
                      ? [
                          { label: 'Original', key: 'originalFlag' as const },
                          { label: 'Visual Imp.', key: 'visualImpairedFlag' as const },
                          { label: 'Text Desc.', key: 'textDescriptionsFlag' as const },
                        ]
                      : []),
                  ].map((f) => {
                    const active = Boolean(editingTrack[f.key]);
                    return (
                      <button
                        key={f.key}
                        type="button"
                        onClick={() => updateTrackById(editingTrack.id, { [f.key]: !active })}
                        className="px-2.5 py-1 rounded-[10px] text-[10.5px] font-semibold cursor-pointer"
                        style={{
                          backgroundColor: active ? t.primaryContainer : t.surfaceContainerHigh,
                          color: active ? t.onPrimaryContainer : t.onSurfaceVariant,
                        }}
                      >
                        {f.label}
                      </button>
                    );
                  })}
                </div>

                {advancedSettings.audioAdvancedEnabled && editingTrack.type === 'audio' && (
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateTrackById(editingTrack.id, { reduceToCore: !editingTrack.reduceToCore })}
                      className="px-2.5 py-1 rounded-[10px] text-[10px] font-semibold cursor-pointer"
                      style={{
                        backgroundColor: editingTrack.reduceToCore ? t.secondaryContainer : t.surfaceContainerHigh,
                        color: editingTrack.reduceToCore ? t.onSecondaryContainer : t.onSurfaceVariant,
                      }}
                    >
                      Strip Core (--reduce-to-core)
                    </button>
                    <button
                      type="button"
                      onClick={() => updateTrackById(editingTrack.id, { aacIsSbr: !editingTrack.aacIsSbr })}
                      className="px-2.5 py-1 rounded-[10px] text-[10px] font-semibold cursor-pointer"
                      style={{
                        backgroundColor: editingTrack.aacIsSbr ? t.secondaryContainer : t.surfaceContainerHigh,
                        color: editingTrack.aacIsSbr ? t.onSecondaryContainer : t.onSurfaceVariant,
                      }}
                    >
                      HE-AAC SBR
                    </button>
                  </div>
                )}

                {advancedSettings.subWebmSanitizerEnabled && editingTrack.type === 'subtitles' && (
                  <input
                    type="text"
                    list="studio-sub-charsets"
                    value={editingTrack.subCharset ?? ''}
                    onChange={(e) => updateTrackById(editingTrack.id, { subCharset: e.target.value })}
                    placeholder="Subtitle Charset (UTF-8 / Windows-1252)"
                    className="w-full px-3 py-2 rounded-xl text-xs font-mono outline-none"
                    style={{ backgroundColor: t.surfaceContainer, border: `1px solid ${hairline}`, color: t.onSurface }}
                  />
                )}

                {advancedSettings.videoGeometryHdrEnabled && editingTrack.type === 'video' && (
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={editingTrack.defaultDuration ?? ''}
                      onChange={(e) => updateTrackById(editingTrack.id, { defaultDuration: e.target.value })}
                      placeholder="FPS / Default Duration (e.g. 24000/1001p)"
                      className="w-full px-3 py-2 rounded-xl text-xs font-mono outline-none"
                      style={{ backgroundColor: t.surfaceContainer, border: `1px solid ${hairline}`, color: t.onSurface }}
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="number"
                        value={editingTrack.maxCll ?? ''}
                        onChange={(e) => updateTrackById(editingTrack.id, { maxCll: parseInt(e.target.value, 10) || undefined })}
                        placeholder="MaxCLL (nits)"
                        className="px-2.5 py-1.5 rounded-xl text-xs font-mono outline-none"
                        style={{ backgroundColor: t.surfaceContainer, border: `1px solid ${hairline}`, color: t.onSurface }}
                      />
                      <input
                        type="number"
                        value={editingTrack.maxFall ?? ''}
                        onChange={(e) => updateTrackById(editingTrack.id, { maxFall: parseInt(e.target.value, 10) || undefined })}
                        placeholder="MaxFALL (nits)"
                        className="px-2.5 py-1.5 rounded-xl text-xs font-mono outline-none"
                        style={{ backgroundColor: t.surfaceContainer, border: `1px solid ${hairline}`, color: t.onSurface }}
                      />
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setEditingTrackId(null)}
                  className="w-full py-2.5 rounded-[14px] text-xs font-bold cursor-pointer"
                  style={{ backgroundColor: t.primary, color: t.onPrimary }}
                >
                  Done
                </button>
              </div>
            </div>
          )}

          {/* Settings Sheet (Appearance + Contrast + Storage + Changelog + About & ARM64 API 37 Engines) */}
          {showSettingsSheet && (
            <div className="absolute inset-0 z-30 flex flex-col justify-end bg-black/55">
              <div
                className="rounded-t-[28px] px-4 pt-2.5 pb-4 space-y-3 max-h-[86%] overflow-y-auto studio-scroll"
                style={{ backgroundColor: t.surfaceContainerLow, color: t.onSurface }}
              >
                <div className="flex justify-center">
                  <div className="w-9 h-1 rounded-full opacity-35" style={{ backgroundColor: t.onSurfaceVariant }} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-base font-extrabold tracking-[-0.015em]">Settings</span>
                  <button
                    type="button"
                    onClick={() => setShowSettingsSheet(false)}
                    className="p-1.5 rounded-full cursor-pointer"
                    style={{ backgroundColor: t.surfaceContainerHigh }}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Appearance */}
                <div
                  className="rounded-[20px] p-3 space-y-2.5"
                  style={{ backgroundColor: t.surfaceContainer, border: `1px solid ${hairline}` }}
                >
                  <div className="text-xs font-bold">Appearance</div>
                  <ConnectedButtonGroup
                    options={[
                      { id: 'system' as const, label: 'System' },
                      { id: 'dark' as const, label: 'Dark' },
                      { id: 'oled' as const, label: 'OLED' },
                      { id: 'light' as const, label: 'Light' },
                    ]}
                    selected={localThemeMode}
                    onSelect={setLocalThemeMode}
                    activeBg={t.primaryContainer}
                    activeFg={t.onPrimaryContainer}
                    idleBg={t.surfaceContainerHigh}
                    idleFg={t.onSurfaceVariant}
                  />
                  <div className="text-[10px] font-semibold" style={{ color: t.onSurfaceVariant }}>
                    Contrast Level
                  </div>
                  <ConnectedButtonGroup
                    options={[
                      { id: 'system' as const, label: 'System' },
                      { id: 'standard' as const, label: 'Standard' },
                      { id: 'medium' as const, label: 'Medium' },
                      { id: 'high' as const, label: 'High' },
                    ]}
                    selected={localContrastLevel}
                    onSelect={setLocalContrastLevel}
                    activeBg={t.primaryContainer}
                    activeFg={t.onPrimaryContainer}
                    idleBg={t.surfaceContainerHigh}
                    idleFg={t.onSurfaceVariant}
                  />
                  <div className="grid grid-cols-4 gap-1.5">
                    {(
                      [
                        { id: 'cobalt', label: 'Cobalt', p: '#60A5FA', s: '#1E3A5F', tr: '#A5B4FC' },
                        { id: 'emerald', label: 'Emerald', p: '#34D399', s: '#123B2B', tr: '#5EEAD4' },
                        { id: 'terracotta', label: 'Crimson', p: '#FB7185', s: '#4C1D2A', tr: '#FDBA74' },
                        { id: 'amethyst', label: 'Amethyst', p: '#C084FC', s: '#3B1E54', tr: '#F0ABFC' },
                      ] as const
                    ).map((sw) => {
                      const sel = localAccent === sw.id;
                      return (
                        <button
                          key={sw.id}
                          type="button"
                          onClick={() => setLocalAccent(sw.id)}
                          className="flex flex-col items-center gap-1 py-2 rounded-[16px] cursor-pointer transition-colors"
                          style={{
                            backgroundColor: sel ? t.surfaceContainerHigh : t.surfaceContainerLow,
                            border: `1.5px solid ${sel ? sw.p : hairline}`,
                          }}
                        >
                          <TriToneSwatch primary={sw.p} secondary={sw.s} tertiary={sw.tr} selected={sel} />
                          <span className="text-[9.5px] font-bold">{sw.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Storage, Direct Access & Power (#33 & #37) */}
                <div
                  className="rounded-[20px] p-3 space-y-2.5"
                  style={{ backgroundColor: t.surfaceContainer, border: `1px solid ${hairline}` }}
                >
                  <div className="text-xs font-bold">Storage, Power &amp; Interaction</div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold">Direct Storage Access</span>
                        <span
                          className="px-1.5 py-0.5 rounded-md text-[8.5px] font-mono font-bold"
                          style={{
                            backgroundColor: directStorageEnabled ? streamColors.okBg : t.surfaceContainerHigh,
                            color: directStorageEnabled ? streamColors.okFg : t.onSurfaceVariant,
                          }}
                        >
                          {directStorageEnabled ? 'ZERO-COPY' : 'SAF MODE'}
                        </span>
                      </div>
                      <div className="text-[10px]" style={{ color: t.onSurfaceVariant }}>
                        In-place EBML patching without copying whole MKVs
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDirectStorageEnabled((v) => !v)}
                      className="px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer shrink-0"
                      style={{
                        backgroundColor: directStorageEnabled ? t.secondaryContainer : t.primary,
                        color: directStorageEnabled ? t.onSecondaryContainer : t.onPrimary,
                      }}
                    >
                      {directStorageEnabled ? 'Active' : 'Enable'}
                    </button>
                  </div>
                  <div className="h-px" style={{ backgroundColor: hairline }} />
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <div>
                      <div className="font-semibold">Low-Battery Queue Guard</div>
                      <div className="text-[10px]" style={{ color: t.onSurfaceVariant }}>
                        Warn before heavy muxing below 15% unplugged
                      </div>
                    </div>
                    <ExpressiveSwitchThumb
                      checked={lowBatteryGuardEnabled}
                      onToggle={() => setLowBatteryGuardEnabled((v) => !v)}
                      primary={t.primary}
                      onPrimary={t.onPrimary}
                      trackOff={t.surfaceContainerHigh}
                      thumbOff={t.onSurfaceVariant}
                      borderOff={hairline}
                    />
                  </div>
                  <div className="h-px" style={{ backgroundColor: hairline }} />
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <div>
                      <div className="font-semibold">Tactile Haptics</div>
                      <div className="text-[10px]" style={{ color: t.onSurfaceVariant }}>
                        Android 17 semantic haptics on toggles &amp; actions
                      </div>
                    </div>
                    <ExpressiveSwitchThumb
                      checked={hapticsEnabled}
                      onToggle={() => setHapticsEnabled((v) => !v)}
                      primary={t.primary}
                      onPrimary={t.onPrimary}
                      trackOff={t.surfaceContainerHigh}
                      thumbOff={t.onSurfaceVariant}
                      borderOff={hairline}
                    />
                  </div>
                  <div className="h-px" style={{ backgroundColor: hairline }} />
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <div>
                      <div className="font-semibold">Temporary Cache</div>
                      <div className="text-[10px]" style={{ color: t.onSurfaceVariant }}>
                        {cacheUsageBytes > 0 ? `${formatBytes(cacheUsageBytes)} reclaimable` : 'Clean (0 B)'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCacheUsageBytes(0)}
                      className="px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer"
                      style={{ backgroundColor: t.secondaryContainer, color: t.onSecondaryContainer }}
                    >
                      Clear Cache
                    </button>
                  </div>
                </div>

                {/* Advanced MKVToolNix Settings Accordion */}
                {(() => {
                  const advItems: { key: keyof AdvancedMkvSettings; title: string; sub: string }[] = [
                    { key: 'trimClipEnabled', title: 'Lossless Trim & Clip Cutting', sub: '--split parts: in Mux Splitting' },
                    { key: 'audioAdvancedEnabled', title: 'Audio Core Strip & HE-AAC SBR', sub: '--reduce-to-core & --aac-is-sbr' },
                    { key: 'videoGeometryHdrEnabled', title: 'Video Crop, FPS & HDR10 (Mux)', sub: 'Crop, 3D, FPS & MaxCLL/MaxFALL' },
                    { key: 'matroskaV4FlagsEnabled', title: 'Matroska v4 Flags & BCP 47 (Mux)', sub: 'IETF language, Original, Visual Imp.' },
                    { key: 'subWebmSanitizerEnabled', title: 'Sub Charset, WebM & Sanitizer', sub: '--webm, charset & strip global/track tags' },
                    { key: 'proCliModeEnabled', title: 'Pro CLI Preview & Custom Flags', sub: 'Live command box + custom flags' },
                    { key: 'healthAuditAndChapterToolsEnabled', title: 'Health Audit & Chapter Tools', sub: 'Inspector Audit + YouTube Paste & OGM/XML' },
                  ];
                  const enabledCount = advItems.filter((i) => advancedSettings[i.key]).length;
                  return (
                    <div
                      className="rounded-[20px] overflow-hidden"
                      style={{ backgroundColor: t.surfaceContainer, border: `1px solid ${hairline}` }}
                    >
                      <button
                        type="button"
                        onClick={() => setAdvancedSettingsOpen((v) => !v)}
                        className="w-full flex items-center justify-between px-3 py-2.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Sliders className="w-3.5 h-3.5 shrink-0" style={{ color: t.primary }} />
                          <span className="text-xs font-bold truncate">Advanced MKVToolNix Settings</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold"
                            style={{
                              backgroundColor: enabledCount > 0 ? t.primaryContainer : t.surfaceContainerHigh,
                              color: enabledCount > 0 ? t.onPrimaryContainer : t.onSurfaceVariant,
                            }}
                          >
                            {enabledCount > 0 ? `${enabledCount}/7 ON` : 'OFF'}
                          </span>
                          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${advancedSettingsOpen ? 'rotate-180' : ''}`} />
                        </div>
                      </button>
                      {advancedSettingsOpen && (
                        <div className="px-3 pb-3 pt-2 space-y-2" style={{ borderTop: `1px solid ${hairline}` }}>
                          {advItems.map((item) => {
                            const on = advancedSettings[item.key];
                            return (
                              <div key={item.key} className="flex items-center justify-between gap-2 text-[10.5px]">
                                <div className="min-w-0">
                                  <div className="font-semibold truncate">{item.title}</div>
                                  <div className="text-[9.5px] truncate" style={{ color: t.onSurfaceVariant }}>
                                    {item.sub}
                                  </div>
                                </div>
                                <ExpressiveSwitchThumb
                                  checked={on}
                                  onToggle={() => setAdvancedSettings((p) => ({ ...p, [item.key]: !p[item.key] }))}
                                  primary={t.primary}
                                  onPrimary={t.onPrimary}
                                  trackOff={t.surfaceContainerHigh}
                                  thumbOff={t.onSurfaceVariant}
                                  borderOff={hairline}
                                  compact
                                />
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Changelog Accordion */}
                <div
                  className="rounded-[20px] overflow-hidden"
                  style={{ backgroundColor: t.surfaceContainer, border: `1px solid ${hairline}` }}
                >
                  <button
                    type="button"
                    onClick={() => setChangelogOpen((v) => !v)}
                    className="w-full flex items-center justify-between px-3 py-2.5 cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <History className="w-3.5 h-3.5" style={{ color: t.primary }} />
                      <span className="text-xs font-bold">Changelog</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className="px-2 py-0.5 rounded-full text-[9.5px] font-mono font-bold"
                        style={{ backgroundColor: t.primaryContainer, color: t.onPrimaryContainer }}
                      >
                        v{versionName}
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform ${changelogOpen ? 'rotate-180' : ''}`} />
                    </div>
                  </button>
                  {changelogOpen && (
                    <div className="px-3 pb-3 pt-2 space-y-[2.5px]" style={{ borderTop: `1px solid ${hairline}` }}>
                      {CHANGELOG_ITEMS.map((rel, idx) => (
                        <div
                          key={rel.version}
                          className={`p-2.5 space-y-1 ${segmentedRadiusClass(idx, CHANGELOG_ITEMS.length)}`}
                          style={{ backgroundColor: t.surfaceContainerLow, border: `1px solid ${hairline}` }}
                        >
                          <div className="flex items-center gap-1.5">
                            <span
                              className="px-1.5 py-0.5 rounded-full text-[9px] font-mono font-bold"
                              style={{ backgroundColor: t.primaryContainer, color: t.onPrimaryContainer }}
                            >
                              {rel.version}
                            </span>
                            <span className="text-[11px] font-bold">{rel.title}</span>
                          </div>
                          <div className="text-[10px] space-y-0.5" style={{ color: t.onSurfaceVariant }}>
                            {rel.bullets.map((b) => (
                              <div key={b}>• {b}</div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* About & ARM64 Native Engines */}
                <div
                  className="rounded-[20px] p-3 space-y-2.5"
                  style={{ backgroundColor: t.surfaceContainer, border: `1px solid ${hairline}` }}
                >
                  <div className="flex items-center gap-2.5">
                    <StudioLogoSvg size={36} accent={t.primary} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-extrabold tracking-[-0.01em] truncate">{appName}</div>
                      <div className="text-[10.5px] font-mono" style={{ color: t.primary }}>
                        v{versionName} (Build {versionCode})
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span
                        className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold"
                        style={{ backgroundColor: t.primaryContainer, color: t.onPrimaryContainer }}
                      >
                        API 37
                      </span>
                      <span
                        className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold"
                        style={{ backgroundColor: t.surfaceContainerHigh, color: t.onSurfaceVariant }}
                      >
                        arm64-v8a
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1.5 pt-1" style={{ borderTop: `1px solid ${hairline}` }}>
                    <div className="text-[11px] font-bold">MKVToolNix Native Engines</div>
                    <div className="space-y-[2.5px]">
                      {(['mkvmerge', 'mkvextract', 'mkvpropedit', 'mkvinfo'] as const).map((tool, idx) => (
                        <div
                          key={tool}
                          className={`flex items-center justify-between px-2.5 py-1.5 text-[10px] font-mono ${segmentedRadiusClass(idx, 4)}`}
                          style={{ backgroundColor: t.surfaceContainerLow, border: `1px solid ${hairline}` }}
                        >
                          <span>
                            {tool} v{mkvToolNixVersion}
                          </span>
                          <span style={{ color: t.primary }}>READY</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Multi-Window Drag-and-Drop Overlay (solid tonal surface, zero blur) */}
          {isDragOverPhone && (
            <div className="absolute inset-0 z-40 flex items-center justify-center p-6 bg-black/50 pointer-events-none">
              <div
                className="w-full rounded-[28px] p-6 text-center space-y-2 shadow-2xl"
                style={{
                  backgroundColor: t.primaryContainer,
                  color: t.onPrimaryContainer,
                  border: `2px solid ${t.primary}`,
                }}
              >
                <FolderOpen className="w-8 h-8 mx-auto" />
                <div className="text-sm font-extrabold">Drop to Import into MKV Studio</div>
                <div className="text-[11px] opacity-85">
                  Drop an MKV/MP4, audio/subtitle track, or cover art image.
                </div>
              </div>
            </div>
          )}

          {/* Detached Solid Tonal Floating Pill Navigation Bar (zero backdrop blur) */}
          <div className="absolute bottom-0 inset-x-0 z-10 pointer-events-none pt-3 pb-1.5 px-3">
            <div
              className="pointer-events-auto grid grid-cols-5 px-1.5 py-1.5 rounded-full shadow-2xl"
              style={{
                backgroundColor: t.surfaceContainerHigh,
                border: `1px solid ${hairline}`,
              }}
            >
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onTabChange(item.id);
                      setScrolled(false);
                    }}
                    className="flex flex-col items-center gap-0.5 py-0.5 cursor-pointer active:scale-95 transition-transform"
                  >
                    <div
                      className="relative flex items-center justify-center w-12 h-[26px] rounded-full transition-all duration-300"
                      style={{
                        backgroundColor: active ? t.secondaryContainer : 'transparent',
                        color: active ? t.onSecondaryContainer : t.onSurfaceVariant,
                      }}
                    >
                      {item.icon}
                      {item.id === 'jobs' && runningJobsCount > 0 && (
                        <span
                          className="absolute -top-0.5 right-1.5 text-[8.5px] font-bold tabular-nums px-1 rounded-full"
                          style={{ backgroundColor: t.primary, color: t.onPrimary }}
                        >
                          {runningJobsCount}
                        </span>
                      )}
                    </div>
                    <span
                      className="text-[9.5px] whitespace-nowrap tracking-[-0.01em]"
                      style={{
                        fontWeight: active ? 800 : 500,
                        color: active ? t.onSurface : t.onSurfaceVariant,
                      }}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Gesture Handle */}
            <div className="flex justify-center pt-2">
              <div className="w-28 h-1 rounded-full opacity-35" style={{ backgroundColor: t.onSurface }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
