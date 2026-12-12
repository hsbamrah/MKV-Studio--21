import { useEffect, useMemo, useState } from 'react';
import { Check, Download, Loader2 } from 'lucide-react';
import {
  AndroidPackageConfig,
  DEFAULT_PACKAGE_CONFIG,
  MkvContainerState,
  MkvJob,
} from './types/mkv';
import { SAMPLE_CONTAINERS, formatBytes } from './data/sampleContainers';
import { ExtractSelection, HeaderEdits } from './generators/commandBuilder';
import { downloadAndroidProjectZip, generateFullAndroidProject } from './generators/projectBundler';
import { AndroidDevicePreview, AndroidTab } from './components/AndroidDevicePreview';
import { PreviewWorkbench } from './components/PreviewWorkbench';
import { ProjectFileExplorer } from './components/ProjectFileExplorer';
import { GitHubActionsGuide } from './components/GitHubActionsGuide';
import { PackageConfigPanel } from './components/PackageConfigPanel';

type WorkspaceSection = 'preview' | 'files' | 'actions' | 'config';

function makeInitialHeaderEdits(container: MkvContainerState): HeaderEdits {
  const trackEdits: HeaderEdits['trackEdits'] = {};
  for (const t of container.tracks) {
    if (t.isExternal) continue;
    trackEdits[t.id] = {
      name: t.name,
      language: t.language,
      defaultTrack: t.defaultTrack,
      forcedTrack: t.forcedTrack,
      trackEnabledFlag: t.trackEnabledFlag,
      commentaryFlag: t.commentaryFlag,
      hearingImpairedFlag: t.hearingImpairedFlag,
    };
  }
  return {
    segmentTitle: container.segmentTitle,
    dateUtc: container.dateUtc,
    trackEdits,
    deleteAttachmentIds: [],
    removeChapters: false,
    removeTags: false,
  };
}

function makeInitialExtractSelection(container: MkvContainerState): ExtractSelection {
  const defaultAudio = container.tracks.find((t) => t.type === 'audio')?.id;
  const defaultSub = container.tracks.find((t) => t.type === 'subtitles')?.id;
  return {
    trackIds: [defaultAudio, defaultSub].filter((id): id is number => id !== undefined),
    attachmentIds: container.attachments.slice(0, 1).map((a) => a.id),
    extractChapters: true,
    chaptersSimpleOgm: false,
    extractTags: false,
    extractCuesheet: false,
    extractTimestampsV2: false,
    outputDir: '/storage/emulated/0/Download/MKVStudio_Extracted',
  };
}

export default function App() {
  const [section, setSection] = useState<WorkspaceSection>('preview');
  const [config, setConfig] = useState<AndroidPackageConfig>(DEFAULT_PACKAGE_CONFIG);
  const [androidDarkMode, setAndroidDarkMode] = useState(true);
  const [androidTab, setAndroidTab] = useState<AndroidTab>('mux');

  const [container, setContainer] = useState<MkvContainerState>(() =>
    structuredClone(SAMPLE_CONTAINERS[0])
  );
  const [extractSelection, setExtractSelection] = useState<ExtractSelection>(() =>
    makeInitialExtractSelection(SAMPLE_CONTAINERS[0])
  );
  const [headerEdits, setHeaderEdits] = useState<HeaderEdits>(() =>
    makeInitialHeaderEdits(SAMPLE_CONTAINERS[0])
  );

  const [jobs, setJobs] = useState<MkvJob[]>([]);
  const [selectedFilePath, setSelectedFilePath] = useState('.github/workflows/build-apk.yml');
  const [downloading, setDownloading] = useState(false);
  const [downloadBanner, setDownloadBanner] = useState<string | null>(null);

  const generatedFiles = useMemo(() => generateFullAndroidProject(config), [config]);

  const workflowFile = useMemo(
    () =>
      generatedFiles.find((f) => f.path === '.github/workflows/build-apk.yml') ??
      generatedFiles[0],
    [generatedFiles]
  );

  // Advance simulated MKVToolNix foreground jobs smoothly
  useEffect(() => {
    const hasRunning = jobs.some((j) => j.status === 'running');
    if (!hasRunning) return;
    const timer = window.setInterval(() => {
      setJobs((prev) =>
        prev.map((job) => {
          if (job.status !== 'running') return job;
          const step = job.tool === 'mkvpropedit' ? 34 : 18;
          const nextPct = Math.min(100, job.progress + step);
          if (nextPct >= 100) {
            return {
              ...job,
              progress: 100,
              status: 'completed',
              logs: [
                ...job.logs,
                'Progress: 100%',
                job.tool === 'mkvpropedit'
                  ? 'The changes are written to the file.'
                  : 'Multiplexing/extraction completed cleanly (exit code 0).',
              ],
            };
          }
          return {
            ...job,
            progress: nextPct,
            logs: [...job.logs, `Progress: ${nextPct}%`],
          };
        })
      );
    }, 420);
    return () => window.clearInterval(timer);
  }, [jobs]);

  const handleUpdateConfig = (patch: Partial<AndroidPackageConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleSelectSample = (sampleId: string) => {
    const found = SAMPLE_CONTAINERS.find((c) => c.id === sampleId);
    if (!found) return;
    const cloned = structuredClone(found);
    setContainer(cloned);
    setExtractSelection(makeInitialExtractSelection(cloned));
    setHeaderEdits(makeInitialHeaderEdits(cloned));
  };

  const handleRunJob = (
    title: string,
    tool: MkvJob['tool'],
    command: string,
    outputSummary: string
  ) => {
    const newJob: MkvJob = {
      id: `job-${Date.now()}`,
      title,
      tool,
      command,
      status: 'running',
      progress: 8,
      startedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      outputSummary,
      logs: [
        `$ ${command}`,
        `${tool} v${config.mkvToolNixVersion} (Android ${config.abis[0]})`,
        'Progress: 8%',
      ],
    };
    setJobs((prev) => [newJob, ...prev]);
  };

  const handleCancelJob = (jobId: string) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? { ...j, status: 'cancelled', logs: [...j.logs, 'Process terminated by user.'] }
          : j
      )
    );
  };

  const handleDownloadZip = async () => {
    setDownloading(true);
    try {
      const result = await downloadAndroidProjectZip(config);
      setDownloadBanner(
        `Downloaded ${result.fileName} (${result.fileCount} files · ${formatBytes(result.sizeBytes)})`
      );
      setTimeout(() => setDownloadBanner(null), 5000);
    } finally {
      setDownloading(false);
    }
  };

  const navLinks: { id: WorkspaceSection; label: string }[] = [
    { id: 'preview', label: 'Android Preview' },
    { id: 'files', label: 'Project Files' },
    { id: 'actions', label: 'GitHub Actions' },
    { id: 'config', label: 'Package Config' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-[#111318]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1380px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark + New App Logo */}
          <button
            type="button"
            onClick={() => setSection('preview')}
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0 cursor-pointer"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <svg
              viewBox="0 0 108 108"
              className="w-8 h-8 rounded-[9px] shrink-0 shadow-sm"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="mkvLogoBg" x1="10%" y1="8%" x2="90%" y2="92%">
                  <stop offset="0%" stopColor="#111827" />
                  <stop offset="100%" stopColor="#090D16" />
                </linearGradient>
              </defs>
              <rect width="108" height="108" rx="24" fill="url(#mkvLogoBg)" />
              <path
                d="M32 75 L32 34 L54 56"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M54 56 L76 34 L76 75"
                fill="none"
                stroke="#A8C7FA"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect x="47.5" y="66.5" width="13" height="9.5" rx="4.2" fill="#FFFFFF" />
            </svg>
            <span>{config.appName || 'MKV Studio'}</span>
          </button>

          {/* Zone 2: 4 Clean Single-Line Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            {navLinks.map((link) => {
              const active = section === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => setSection(link.id)}
                  className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-slate-950 text-slate-950'
                      : 'border-transparent text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action Button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={downloading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {downloading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>Download Android ZIP</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Strip */}
        <div className="md:hidden flex items-center gap-5 px-6 overflow-x-auto border-t border-slate-100 text-xs font-medium">
          {navLinks.map((link) => {
            const active = section === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => setSection(link.id)}
                className={`py-2.5 border-b-2 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-slate-950 text-slate-950'
                    : 'border-transparent text-slate-500'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Download confirmation notice */}
      {downloadBanner && (
        <div className="bg-emerald-950 text-emerald-50 text-xs py-2.5 px-6">
          <div className="max-w-[1380px] mx-auto flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{downloadBanner} — unzip and push to GitHub to trigger APK compilation.</span>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1380px] w-full mx-auto px-6 py-8 lg:py-10">
        {section === 'preview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 xl:col-span-4">
              <AndroidDevicePreview
                appName={config.appName}
                versionName={config.versionName}
                versionCode={config.versionCode}
                mkvToolNixVersion={config.mkvToolNixVersion}
                seedTheme={config.seedTheme}
                darkMode={androidDarkMode}
                activeTab={androidTab}
                onTabChange={setAndroidTab}
                container={container}
                onUpdateContainer={setContainer}
                extractSelection={extractSelection}
                onUpdateExtractSelection={setExtractSelection}
                headerEdits={headerEdits}
                onUpdateHeaderEdits={setHeaderEdits}
                jobs={jobs}
                onRunJob={handleRunJob}
                onCancelJob={handleCancelJob}
                onSelectSample={handleSelectSample}
                sampleOptions={SAMPLE_CONTAINERS.map((c) => ({
                  id: c.id,
                  fileName: c.fileName,
                }))}
              />
            </div>

            <div className="lg:col-span-7 xl:col-span-8">
              <PreviewWorkbench
                config={config}
                onUpdateConfig={handleUpdateConfig}
                androidDarkMode={androidDarkMode}
                onToggleAndroidDarkMode={() => setAndroidDarkMode((d) => !d)}
                activeTab={androidTab}
                onTabChange={setAndroidTab}
                container={container}
                extractSelection={extractSelection}
                headerEdits={headerEdits}
                totalGeneratedFiles={generatedFiles.length}
                onOpenExplorer={(path) => {
                  if (path) setSelectedFilePath(path);
                  setSection('files');
                }}
                onOpenActions={() => setSection('actions')}
              />
            </div>
          </div>
        )}

        {section === 'files' && (
          <ProjectFileExplorer
            files={generatedFiles}
            selectedPath={selectedFilePath}
            onSelectPath={setSelectedFilePath}
          />
        )}

        {section === 'actions' && (
          <GitHubActionsGuide
            config={config}
            workflowFile={workflowFile}
            onInspectFile={(path) => {
              setSelectedFilePath(path);
              setSection('files');
            }}
          />
        )}

        {section === 'config' && (
          <PackageConfigPanel
            config={config}
            onUpdateConfig={handleUpdateConfig}
            onResetConfig={() => setConfig(DEFAULT_PACKAGE_CONFIG)}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1380px] mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            {config.appName} · {config.applicationId} · Target API {config.targetSdk}
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setSection('files')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Browse {generatedFiles.length} Source Files
            </button>
            <button
              type="button"
              onClick={() => setSection('actions')}
              className="hover:text-slate-900 cursor-pointer"
            >
              GitHub Actions Setup
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
