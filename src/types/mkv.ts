export type TargetAbi = 'arm64-v8a' | 'armeabi-v7a' | 'x86_64';

export type BinarySourceMode = 'termux-prebuilt' | 'ndk-source-build';

export type ExpressiveSeedId = 'cobalt' | 'terracotta' | 'emerald' | 'amethyst' | 'slate';

export interface ExpressivePalette {
  id: ExpressiveSeedId;
  name: string;
  seedHex: string;
  // Material 3 Expressive Dark tonal tokens for Android preview
  dark: {
    surface: string;
    surfaceContainerLow: string;
    surfaceContainer: string;
    surfaceContainerHigh: string;
    primary: string;
    onPrimary: string;
    primaryContainer: string;
    onPrimaryContainer: string;
    secondaryContainer: string;
    onSecondaryContainer: string;
    tertiary: string;
    onSurface: string;
    onSurfaceVariant: string;
    outlineVariant: string;
  };
  // Material 3 Expressive Light tonal tokens for Android preview
  light: {
    surface: string;
    surfaceContainerLow: string;
    surfaceContainer: string;
    surfaceContainerHigh: string;
    primary: string;
    onPrimary: string;
    primaryContainer: string;
    onPrimaryContainer: string;
    secondaryContainer: string;
    onSecondaryContainer: string;
    tertiary: string;
    onSurface: string;
    onSurfaceVariant: string;
    outlineVariant: string;
  };
}

export interface AndroidPackageConfig {
  appName: string;
  applicationId: string;
  versionName: string;
  versionCode: number;
  minSdk: number;
  targetSdk: number;
  compileSdk: number;
  abis: TargetAbi[];
  binaryMode: BinarySourceMode;
  mkvToolNixVersion: string;
  seedTheme: ExpressiveSeedId;
  enableDynamicColor: boolean;
  includeSigningStep: boolean;
  includeReleasePublish: boolean;
}

export type ProjectFileCategory =
  | 'github-actions'
  | 'gradle'
  | 'native-scripts'
  | 'kotlin-engine'
  | 'compose-ui'
  | 'android-res'
  | 'docs';

export interface GeneratedFile {
  path: string;
  content: string;
  language: 'kotlin' | 'yaml' | 'bash' | 'xml' | 'gradle' | 'toml' | 'properties' | 'markdown' | 'proguard';
  category: ProjectFileCategory;
  executable?: boolean;
  description: string;
}

// MKVToolNix domain models (matching mkvmerge -J JSON schema)
export type TrackType = 'video' | 'audio' | 'subtitles';

export interface MkvTrack {
  id: number;
  uid: string;
  sourceFile: string;
  type: TrackType;
  codec: string;
  codecId: string;
  name: string;
  language: string;
  languageIetf?: string;
  enabled: boolean; // Selected for muxing
  defaultTrack: boolean;
  forcedTrack: boolean;
  trackEnabledFlag: boolean;
  commentaryFlag: boolean;
  hearingImpairedFlag: boolean;
  originalFlag?: boolean;
  visualImpairedFlag?: boolean;
  textDescriptionsFlag?: boolean;
  delayMs: number;
  stretchFactor: string;
  compression: 'default' | 'none' | 'zlib';
  // Video specifics
  pixelDimensions?: string;
  displayDimensions?: string;
  defaultDuration?: string;
  frameRate?: string;
  hdrFormat?: string;
  stereoMode?: number;
  cropLeft?: number;
  cropTop?: number;
  cropRight?: number;
  cropBottom?: number;
  colourMatrix?: number;
  colourRange?: number;
  colourTransfer?: number;
  colourPrimaries?: number;
  maxCll?: number;
  maxFall?: number;
  maxLuminance?: string;
  minLuminance?: string;
  // Audio specifics
  channels?: number;
  samplingFrequency?: number;
  bitDepth?: number;
  reduceToCore?: boolean;
  aacIsSbr?: boolean;
  // Subtitle specifics
  encoding?: string;
  subCharset?: string;
  sizeBytes: number;
  isExternal?: boolean;
}

export interface MkvAttachment {
  id: number;
  fileName: string;
  contentType: string;
  description: string;
  sizeBytes: number;
  enabled: boolean;
  isExternal?: boolean;
}

export interface MkvChapter {
  uid: string;
  startTime: string; // HH:MM:SS.nnn
  endTime: string;
  title: string;
  language: string;
  hidden: boolean;
  enabled: boolean;
}

export interface MkvSplitConfig {
  mode: 'none' | 'size' | 'duration' | 'timestamps' | 'chapters' | 'parts';
  value: string;
  maxFiles: number;
  linkFiles: boolean;
}

export interface AdvancedMkvSettings {
  trimClipEnabled: boolean;
  audioAdvancedEnabled: boolean;
  videoGeometryHdrEnabled: boolean;
  matroskaV4FlagsEnabled: boolean;
  subWebmSanitizerEnabled: boolean;
  proCliModeEnabled: boolean;
  healthAuditAndChapterToolsEnabled: boolean;
}

export const DEFAULT_ADVANCED_MKV_SETTINGS: AdvancedMkvSettings = {
  trimClipEnabled: false,
  audioAdvancedEnabled: false,
  videoGeometryHdrEnabled: false,
  matroskaV4FlagsEnabled: false,
  subWebmSanitizerEnabled: false,
  proCliModeEnabled: false,
  healthAuditAndChapterToolsEnabled: false,
};

export interface MkvContainerState {
  id: string;
  fileName: string;
  filePath: string;
  fileSizeBytes: number;
  durationSec: number;
  segmentTitle: string;
  muxingApp: string;
  writingApp: string;
  dateUtc: string;
  segmentUid: string;
  prevSegmentUid?: string;
  nextSegmentUid?: string;
  outputFileName: string;
  tracks: MkvTrack[];
  attachments: MkvAttachment[];
  chapters: MkvChapter[];
  split: MkvSplitConfig;
  globalTagsCount: number;
}

export type MkvJobTool = 'mkvmerge' | 'mkvextract' | 'mkvpropedit' | 'mkvinfo';

export type MkvJobStatus = 'queued' | 'running' | 'completed' | 'cancelled';

export interface MkvJob {
  id: string;
  title: string;
  tool: MkvJobTool;
  command: string;
  status: MkvJobStatus;
  progress: number;
  startedAt: string;
  outputSummary: string;
  logs: string[];
}

export const EXPRESSIVE_PALETTES: Record<ExpressiveSeedId, ExpressivePalette> = {
  cobalt: {
    id: 'cobalt',
    name: 'Cobalt Expressive',
    seedHex: '#3B64F4',
    dark: {
      surface: '#11131A',
      surfaceContainerLow: '#191C24',
      surfaceContainer: '#1F232D',
      surfaceContainerHigh: '#292E3B',
      primary: '#B4C5FF',
      onPrimary: '#00297A',
      primaryContainer: '#1D43B8',
      onPrimaryContainer: '#DCE1FF',
      secondaryContainer: '#36415E',
      onSecondaryContainer: '#D7E2FF',
      tertiary: '#E5B8F4',
      onSurface: '#E3E2EC',
      onSurfaceVariant: '#C4C6D6',
      outlineVariant: '#434756',
    },
    light: {
      surface: '#FAF8FF',
      surfaceContainerLow: '#F3F2FC',
      surfaceContainer: '#ECEBF7',
      surfaceContainerHigh: '#E5E4F0',
      primary: '#254EDB',
      onPrimary: '#FFFFFF',
      primaryContainer: '#DCE1FF',
      onPrimaryContainer: '#00164F',
      secondaryContainer: '#DCE2F9',
      onSecondaryContainer: '#131C32',
      tertiary: '#784A8B',
      onSurface: '#1A1B23',
      onSurfaceVariant: '#444654',
      outlineVariant: '#C5C6D4',
    },
  },
  emerald: {
    id: 'emerald',
    name: 'Mineral Emerald',
    seedHex: '#0D7A5F',
    dark: {
      surface: '#0F1513',
      surfaceContainerLow: '#171D1B',
      surfaceContainer: '#1C2320',
      surfaceContainerHigh: '#262E2B',
      primary: '#7EDAB9',
      onPrimary: '#003828',
      primaryContainer: '#00513C',
      onPrimaryContainer: '#9AF7D5',
      secondaryContainer: '#314C42',
      onSecondaryContainer: '#CEE9DC',
      tertiary: '#A7CBE3',
      onSurface: '#DFE4E0',
      onSurfaceVariant: '#BFC9C3',
      outlineVariant: '#3F4944',
    },
    light: {
      surface: '#F5FBF7',
      surfaceContainerLow: '#EFF5F1',
      surfaceContainer: '#E9EFEA',
      surfaceContainerHigh: '#E3EAE5',
      primary: '#006B50',
      onPrimary: '#FFFFFF',
      primaryContainer: '#9AF7D5',
      onPrimaryContainer: '#002116',
      secondaryContainer: '#CFE9DC',
      onSecondaryContainer: '#092018',
      tertiary: '#3F6377',
      onSurface: '#171D1A',
      onSurfaceVariant: '#404944',
      outlineVariant: '#BFC9C3',
    },
  },
  terracotta: {
    id: 'terracotta',
    name: 'Sienna Clay',
    seedHex: '#B64628',
    dark: {
      surface: '#1A1210',
      surfaceContainerLow: '#221917',
      surfaceContainer: '#271D1B',
      surfaceContainerHigh: '#322724',
      primary: '#FFB5A0',
      onPrimary: '#5F1603',
      primaryContainer: '#842B12',
      onPrimaryContainer: '#FFDBD1',
      secondaryContainer: '#5D4037',
      onSecondaryContainer: '#FFDBD1',
      tertiary: '#DFC38C',
      onSurface: '#F0DFDB',
      onSurfaceVariant: '#D8C2BC',
      outlineVariant: '#53433F',
    },
    light: {
      surface: '#FFF8F6',
      surfaceContainerLow: '#FDF1EE',
      surfaceContainer: '#F7EAE6',
      surfaceContainerHigh: '#F1E3DF',
      primary: '#A23A1E',
      onPrimary: '#FFFFFF',
      primaryContainer: '#FFDBD1',
      onPrimaryContainer: '#3B0900',
      secondaryContainer: '#F8DDD6',
      onSecondaryContainer: '#2C150F',
      tertiary: '#705B2E',
      onSurface: '#221917',
      onSurfaceVariant: '#53433F',
      outlineVariant: '#D8C2BC',
    },
  },
  amethyst: {
    id: 'amethyst',
    name: 'Plum Studio',
    seedHex: '#7A49B7',
    dark: {
      surface: '#151218',
      surfaceContainerLow: '#1D1A21',
      surfaceContainer: '#221F26',
      surfaceContainerHigh: '#2D2931',
      primary: '#DCB8FF',
      onPrimary: '#45127B',
      primaryContainer: '#5D2F93',
      onPrimaryContainer: '#F0DBFF',
      secondaryContainer: '#4C4159',
      onSecondaryContainer: '#EBDDF7',
      tertiary: '#F3B7C3',
      onSurface: '#E7E0EA',
      onSurfaceVariant: '#CCC3D1',
      outlineVariant: '#4A4450',
    },
    light: {
      surface: '#FDF7FF',
      surfaceContainerLow: '#F7F1FA',
      surfaceContainer: '#F1EBF4',
      surfaceContainerHigh: '#EBE5EE',
      primary: '#7546AC',
      onPrimary: '#FFFFFF',
      primaryContainer: '#F0DBFF',
      onPrimaryContainer: '#2A0054',
      secondaryContainer: '#EBDDF7',
      onSecondaryContainer: '#20182A',
      tertiary: '#80515C',
      onSurface: '#1D1A21',
      onSurfaceVariant: '#4A4450',
      outlineVariant: '#CCC3D1',
    },
  },
  slate: {
    id: 'slate',
    name: 'Monolith Slate',
    seedHex: '#3B556E',
    dark: {
      surface: '#111417',
      surfaceContainerLow: '#191C1F',
      surfaceContainer: '#1D2024',
      surfaceContainerHigh: '#272A2E',
      primary: '#9ECAFB',
      onPrimary: '#003256',
      primaryContainer: '#144973',
      onPrimaryContainer: '#D0E4FF',
      secondaryContainer: '#3B4856',
      onSecondaryContainer: '#D6E4F3',
      tertiary: '#D5BEE5',
      onSurface: '#E1E2E6',
      onSurfaceVariant: '#C2C7CF',
      outlineVariant: '#42474E',
    },
    light: {
      surface: '#F7F9FC',
      surfaceContainerLow: '#F1F4F8',
      surfaceContainer: '#EBEEF3',
      surfaceContainerHigh: '#E5E8ED',
      primary: '#30618D',
      onPrimary: '#FFFFFF',
      primaryContainer: '#D0E4FF',
      onPrimaryContainer: '#001D35',
      secondaryContainer: '#D6E4F3',
      onSecondaryContainer: '#101D2A',
      tertiary: '#695779',
      onSurface: '#191C1F',
      onSurfaceVariant: '#42474E',
      outlineVariant: '#C2C7CF',
    },
  },
};

export const DEFAULT_PACKAGE_CONFIG: AndroidPackageConfig = {
  appName: 'MKV Studio',
  applicationId: 'com.mkvstudio.android',
  versionName: '1.7.0',
  versionCode: 10,
  minSdk: 26,
  targetSdk: 37,
  compileSdk: 37,
  abis: ['arm64-v8a'],
  binaryMode: 'termux-prebuilt',
  mkvToolNixVersion: '104.0',
  seedTheme: 'cobalt',
  enableDynamicColor: false,
  includeSigningStep: true,
  includeReleasePublish: true,
};
