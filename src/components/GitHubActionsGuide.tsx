import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Terminal } from 'lucide-react';
import { AndroidPackageConfig, GeneratedFile } from '../types/mkv';

interface GitHubActionsGuideProps {
  config: AndroidPackageConfig;
  workflowFile: GeneratedFile;
  onInspectFile: (path: string) => void;
}

export const GitHubActionsGuide: React.FC<GitHubActionsGuideProps> = ({
  config,
  workflowFile,
  onInspectFile,
}) => {
  const [githubUser, setGithubUser] = useState('your-username');
  const slug =
    config.appName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'mkv-studio';
  const [repoName, setRepoName] = useState(slug);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const pushCommands = `unzip ${slug}-android-v${config.versionName}.zip -d ${repoName}
cd ${repoName}
git init
git add .
git commit -m "Initial ${config.appName} Android package"
git branch -M main
git remote add origin https://github.com/${githubUser}/${repoName}.git
git push -u origin main`;

  const keytoolCommands = `keytool -genkeypair -v -keystore release.jks \\
  -keyalg RSA -keysize 2048 -validity 10000 -alias mkvstudio
base64 -w0 release.jks > keystore.base64.txt`;

  const stages = [
    {
      index: '01',
      title: 'JDK 17, Android SDK & Toolchain Setup',
      detail: `Uses the runner's preinstalled Android SDK (with automatic official cmdline-tools fallback), accepts SDK licenses for Platform ${config.compileSdk}, and sets up JDK 17 + Gradle 8.11.1.`,
      duration: '~35 sec',
    },
    {
      index: '02',
      title: 'Native MKVToolNix Android Bundling',
      detail: `Queries Termux x11 + main indices for ${config.abis.join(', ')}, resolves the exact 25-library ELF DT_NEEDED closure for mkvmerge/mkvextract/mkvpropedit/mkvinfo, flattens versioned SONAMEs to lib*.so, and patches DT_RUNPATH=$ORIGIN.`,
      duration: '~50 sec',
    },
    {
      index: '03',
      title: 'APK Compilation & R8 Optimization',
      detail: `Compiles Kotlin 2.1.0 + Jetpack Compose Material 3 Expressive sources with compileSdk ${config.compileSdk}, targetSdk ${config.targetSdk}, and useLegacyPackaging = true for Android 10–15 W^X execution.`,
      duration: '~2m 15s',
    },
    {
      index: '04',
      title: 'Signing, Artifacts & Tag Releases',
      detail:
        'Optionally signs the release APK when ANDROID_KEYSTORE_BASE64 secrets are present, uploads Debug & Release APKs for 30 days, and attaches them to a GitHub Release on v* tags.',
      duration: '~20 sec',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-950">
          GitHub Actions APK Build Pipeline
        </h1>
        <p className="text-sm text-slate-600 max-w-3xl">
          Zero local Android Studio or NDK installation required. The complete Android project, GitHub Actions workflow, and pre-packaged ZIP archive (<span className="font-mono text-slate-800">android-package/{slug}-android-v{config.versionName}.zip</span>) are automatically synced into this workspace root—just use AI Studio&apos;s built-in GitHub sync button to push directly and trigger APK compilation.
        </p>
      </div>

      {/* AI Studio GitHub Link Auto-Sync Banner */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="text-sm font-semibold text-emerald-950">
            AI Studio GitHub Link Auto-Sync Enabled
          </div>
          <p className="text-xs text-emerald-800 leading-relaxed">
            Every build automatically writes <span className="font-mono">app/</span>, <span className="font-mono">gradle/</span>, <span className="font-mono">scripts/</span>, <span className="font-mono">.github/workflows/build-apk.yml</span>, and <span className="font-mono">android-package/{slug}-android-v{config.versionName}.zip</span> to the repository root so pushing from AI Studio immediately builds and releases the APK on GitHub.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onInspectFile('.github/workflows/build-apk.yml')}
          className="px-3 py-1.5 rounded-lg bg-emerald-900 text-white text-xs font-semibold hover:bg-emerald-800 whitespace-nowrap shrink-0 cursor-pointer"
        >
          View Workflow
        </button>
      </div>

      {/* Pipeline Stages Grid */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-900">Automated Workflow Stages</h2>
          <span className="text-xs text-slate-500 font-mono">
            .github/workflows/build-apk.yml · ubuntu-latest
          </span>
        </div>
        <div className="divide-y divide-slate-100">
          {stages.map((s) => (
            <div key={s.index} className="grid grid-cols-1 md:grid-cols-12 gap-3 px-5 py-4 items-baseline">
              <div className="md:col-span-4 flex items-baseline gap-3">
                <span className="font-mono text-xs font-semibold text-slate-400 tabular-nums">
                  {s.index}.
                </span>
                <span className="text-sm font-semibold text-slate-900">{s.title}</span>
              </div>
              <div className="md:col-span-6 text-xs text-slate-600 leading-relaxed">{s.detail}</div>
              <div className="md:col-span-2 text-xs font-mono text-slate-500 md:text-right tabular-nums">
                {s.duration}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Git Push & Signing Setup */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Push to GitHub */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">1. Push Package to GitHub</h2>
            <button
              type="button"
              onClick={() => copyText('push', pushCommands)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {copiedId === 'push' ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedId === 'push' ? 'Copied' : 'Copy Commands'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                GitHub Username
              </label>
              <input
                type="text"
                value={githubUser}
                onChange={(e) => setGithubUser(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-mono outline-none focus:border-slate-400"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                Repository Name
              </label>
              <input
                type="text"
                value={repoName}
                onChange={(e) => setRepoName(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-mono outline-none focus:border-slate-400"
              />
            </div>
          </div>

          <pre className="p-4 rounded-xl bg-[#0F131A] text-slate-200 font-mono text-xs leading-relaxed overflow-x-auto studio-scroll">
            {pushCommands}
          </pre>
        </div>

        {/* Optional Release Signing */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              2. Optional Release Signing Secrets
            </h2>
            <button
              type="button"
              onClick={() => copyText('keytool', keytoolCommands)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {copiedId === 'keytool' ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedId === 'keytool' ? 'Copied' : 'Copy Keytool'}</span>
            </button>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Debug APKs are automatically signed and ready to sideload immediately. To produce signed Release APKs, generate a keystore and add these 4 repository secrets under{' '}
            <span className="font-medium text-slate-800">Settings → Secrets and variables → Actions</span>:
          </p>

          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs font-mono text-slate-700 py-1">
            <span>ANDROID_KEYSTORE_BASE64</span>
            <span>ANDROID_KEYSTORE_PASSWORD</span>
            <span>ANDROID_KEY_ALIAS</span>
            <span>ANDROID_KEY_PASSWORD</span>
          </div>

          <pre className="p-4 rounded-xl bg-[#0F131A] text-slate-200 font-mono text-xs leading-relaxed overflow-x-auto studio-scroll">
            {keytoolCommands}
          </pre>
        </div>
      </div>

      {/* Live Workflow YAML Preview */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-slate-500" />
            <span className="text-xs font-semibold font-mono text-slate-900">
              {workflowFile.path}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onInspectFile('scripts/prepare-mkvtoolnix-binaries.sh')}
              className="flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-950 cursor-pointer"
            >
              <span>Inspect Native Binary Script</span>
              <ExternalLink className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => copyText('yaml', workflowFile.content)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {copiedId === 'yaml' ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedId === 'yaml' ? 'Copied' : 'Copy YAML'}</span>
            </button>
          </div>
        </div>
        <pre className="p-5 bg-[#0F131A] text-slate-200 font-mono text-xs leading-relaxed overflow-x-auto max-h-[420px] studio-scroll">
          {workflowFile.content}
        </pre>
      </div>
    </div>
  );
};
