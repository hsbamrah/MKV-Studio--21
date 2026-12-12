import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode, Search } from 'lucide-react';
import { GeneratedFile, ProjectFileCategory } from '../types/mkv';

interface ProjectFileExplorerProps {
  files: GeneratedFile[];
  selectedPath: string;
  onSelectPath: (path: string) => void;
}

const CATEGORY_LABELS: Record<ProjectFileCategory, string> = {
  'github-actions': 'GitHub Actions CI',
  'native-scripts': 'Native Binary Scripts',
  gradle: 'Gradle & Dependencies',
  'kotlin-engine': 'Kotlin MKV Engine',
  'compose-ui': 'Compose Material 3 UI',
  'android-res': 'Manifest & Resources',
  docs: 'Documentation',
};

const CATEGORY_ORDER: ProjectFileCategory[] = [
  'github-actions',
  'native-scripts',
  'gradle',
  'kotlin-engine',
  'compose-ui',
  'android-res',
  'docs',
];

export const ProjectFileExplorer: React.FC<ProjectFileExplorerProps> = ({
  files,
  selectedPath,
  onSelectPath,
}) => {
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const filteredFiles = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return files;
    return files.filter(
      (f) =>
        f.path.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q) ||
        f.content.toLowerCase().includes(q)
    );
  }, [files, query]);

  const grouped = useMemo(() => {
    const map = new Map<ProjectFileCategory, GeneratedFile[]>();
    for (const cat of CATEGORY_ORDER) map.set(cat, []);
    for (const file of filteredFiles) {
      map.get(file.category)?.push(file);
    }
    return map;
  }, [filteredFiles]);

  const activeFile =
    files.find((f) => f.path === selectedPath) ?? filteredFiles[0] ?? files[0];

  const lines = useMemo(() => activeFile.content.split('\n'), [activeFile]);

  const handleCopy = () => {
    navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadSingle = () => {
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.path.split('/').pop() || 'file.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            Android Project Explorer
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Inspect every generated Kotlin, Jetpack Compose, Gradle, shell script, and GitHub Actions workflow file included in the ZIP archive.
          </p>
        </div>
        <div className="text-xs text-slate-500 tabular-nums">
          {files.length} files · {files.reduce((acc, f) => acc + f.content.split('\n').length, 0).toLocaleString()} lines of source
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-slate-200 rounded-2xl overflow-hidden min-h-[680px]">
        {/* Left File Tree Sidebar */}
        <aside className="lg:col-span-4 xl:col-span-3 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col max-h-[680px]">
          <div className="p-3 border-b border-slate-100">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter files or symbols..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-slate-400"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto studio-scroll p-2 space-y-4">
            {filteredFiles.length === 0 ? (
              <div className="px-3 py-8 text-center text-xs text-slate-500">
                No files match &ldquo;{query}&rdquo;.
              </div>
            ) : (
              CATEGORY_ORDER.map((cat) => {
                const items = grouped.get(cat) ?? [];
                if (items.length === 0) return null;
                return (
                  <div key={cat} className="space-y-0.5">
                    <div className="px-2.5 py-1 text-[11px] font-semibold text-slate-500 flex items-center justify-between">
                      <span>{CATEGORY_LABELS[cat]}</span>
                      <span className="tabular-nums text-slate-400">{items.length}</span>
                    </div>
                    {items.map((file) => {
                      const active = file.path === activeFile.path;
                      const shortName = file.path.split('/').pop() ?? file.path;
                      return (
                        <button
                          key={file.path}
                          type="button"
                          onClick={() => onSelectPath(file.path)}
                          className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                            active
                              ? 'bg-slate-900 text-white font-medium'
                              : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <FileCode
                            className={`w-3.5 h-3.5 shrink-0 ${
                              active ? 'text-slate-300' : 'text-slate-400'
                            }`}
                          />
                          <span className="truncate font-mono text-[11.5px]">{shortName}</span>
                        </button>
                      );
                    })}
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Code Viewer */}
        <section className="lg:col-span-8 xl:col-span-9 flex flex-col min-w-0 max-h-[680px]">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
            <div className="min-w-0">
              <div className="font-mono text-xs font-semibold text-slate-900 truncate">
                {activeFile.path}
              </div>
              <div className="text-xs text-slate-500 mt-0.5 truncate">
                {activeFile.description}
                {activeFile.executable ? ' · chmod 755' : ''}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadSingle}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Raw File</span>
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto studio-scroll bg-[#0F131A] text-slate-200 p-4">
            <table className="w-full border-collapse font-mono text-xs leading-relaxed">
              <tbody>
                {lines.map((line, i) => (
                  <tr key={i} className="hover:bg-white/[0.03]">
                    <td className="select-none pr-4 text-right text-slate-600 tabular-nums align-top w-10">
                      {i + 1}
                    </td>
                    <td className="whitespace-pre text-slate-200">{line || ' '}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
