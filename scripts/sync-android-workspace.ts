import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';
import { DEFAULT_PACKAGE_CONFIG } from '../src/types/mkv';
import { ANDROID_FONT_FILES, generateFullAndroidProject } from '../src/generators/projectBundler';

const WORKSPACE_ROOT = process.cwd();
const PACKAGE_DIR = path.join(WORKSPACE_ROOT, 'android-package');
const FONTS_SRC_DIR = path.join(WORKSPACE_ROOT, 'public', 'android-fonts');
const MANIFEST_PATH = path.join(PACKAGE_DIR, '.synced-files.json');

const BASE_WEB_GITIGNORE = [
  '# Web / AI Studio workspace',
  'node_modules/',
  'build/',
  'dist/',
  'coverage/',
  '.DS_Store',
  '*.log',
  '.env*',
  '!.env.example',
];

function mergeGitignore(androidIgnoreContent: string): string {
  const androidLines = androidIgnoreContent
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const seen = new Set<string>();
  const merged: string[] = [];

  for (const line of BASE_WEB_GITIGNORE) {
    if (!seen.has(line)) {
      seen.add(line);
      merged.push(line);
    }
  }

  merged.push('', '# Android / Gradle');
  for (const line of androidLines) {
    if (!seen.has(line)) {
      seen.add(line);
      merged.push(line);
    }
  }

  return `${merged.join('\n')}\n`;
}

function writeIfChanged(targetPath: string, content: string | Buffer, executable = false): boolean {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const nextBuf = Buffer.isBuffer(content) ? content : Buffer.from(content, 'utf8');
  let changed = true;
  if (fs.existsSync(targetPath)) {
    const prevBuf = fs.readFileSync(targetPath);
    if (prevBuf.equals(nextBuf)) {
      changed = false;
    }
  }
  if (changed) {
    fs.writeFileSync(targetPath, nextBuf);
  }
  if (executable) {
    try {
      fs.chmodSync(targetPath, 0o755);
    } catch {
      // Ignore chmod failures on filesystems without POSIX mode bits
    }
  }
  return changed;
}

async function syncAndroidWorkspace() {
  const config = DEFAULT_PACKAGE_CONFIG;
  const files = generateFullAndroidProject(config);

  const previousPaths: string[] = fs.existsSync(MANIFEST_PATH)
    ? (JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')) as string[])
    : [];

  const nextRelativePaths: string[] = [];
  let writtenCount = 0;

  // 1. Write all generated Android files directly into the workspace root so
  // AI Studio's GitHub sync pushes the ready-to-build Android project + Actions workflow.
  for (const file of files) {
    if (file.path === '.gitignore') {
      const merged = mergeGitignore(file.content);
      if (writeIfChanged(path.join(WORKSPACE_ROOT, '.gitignore'), merged)) {
        writtenCount++;
      }
      continue;
    }

    const absPath = path.join(WORKSPACE_ROOT, file.path);
    nextRelativePaths.push(file.path);
    if (writeIfChanged(absPath, file.content, Boolean(file.executable))) {
      writtenCount++;
    }
  }

  // 2. Sync bundled TTF fonts (Plus Jakarta Sans, DM Sans, JetBrains Mono) into app/src/main/res/font/
  const fontBuffers: { relPath: string; data: Buffer }[] = [];
  for (const fontFile of ANDROID_FONT_FILES) {
    const srcFont = path.join(FONTS_SRC_DIR, fontFile);
    if (fs.existsSync(srcFont)) {
      const data = fs.readFileSync(srcFont);
      const relPath = `app/src/main/res/font/${fontFile}`;
      nextRelativePaths.push(relPath);
      fontBuffers.push({ relPath, data });
      if (writeIfChanged(path.join(WORKSPACE_ROOT, relPath), data)) {
        writtenCount++;
      }
    }
  }

  // Prune any previously synced files that are no longer part of the generated project
  const nextSet = new Set(nextRelativePaths);
  for (const oldRel of previousPaths) {
    if (!nextSet.has(oldRel)) {
      const oldAbs = path.join(WORKSPACE_ROOT, oldRel);
      if (fs.existsSync(oldAbs)) {
        fs.rmSync(oldAbs, { force: true });
      }
    }
  }

  // 3. Build the standalone ZIP archive into android-package/ so the ZIP itself
  // also syncs directly to GitHub alongside the unpacked Android sources.
  const zip = new JSZip();
  for (const file of files) {
    zip.file(file.path, file.content, {
      unixPermissions: file.executable ? '755' : '644',
      date: new Date('2026-01-01T00:00:00.000Z'),
    });
  }
  for (const font of fontBuffers) {
    zip.file(font.relPath, font.data, {
      unixPermissions: '644',
      date: new Date('2026-01-01T00:00:00.000Z'),
    });
  }

  const zipBuffer = await zip.generateAsync({
    type: 'nodebuffer',
    platform: 'UNIX',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  const slug =
    config.appName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'mkv-studio';
  const zipFileName = `${slug}-android-v${config.versionName}.zip`;

  fs.mkdirSync(PACKAGE_DIR, { recursive: true });
  // Remove stale version ZIPs so only the current release archive is tracked
  for (const entry of fs.readdirSync(PACKAGE_DIR)) {
    if (entry.endsWith('.zip') && entry !== zipFileName) {
      fs.rmSync(path.join(PACKAGE_DIR, entry), { force: true });
    }
  }

  const zipAbsPath = path.join(PACKAGE_DIR, zipFileName);
  const zipChanged = writeIfChanged(zipAbsPath, zipBuffer);
  if (zipChanged) writtenCount++;

  writeIfChanged(MANIFEST_PATH, `${JSON.stringify(nextRelativePaths.sort(), null, 2)}\n`);

  console.log(
    `[sync-android] Synced ${nextRelativePaths.length} Android files (${fontBuffers.length} fonts) + android-package/${zipFileName} (${(
      zipBuffer.length / 1024
    ).toFixed(1)} KB, ${writtenCount} updated).`
  );
}

syncAndroidWorkspace().catch((err) => {
  console.error('[sync-android] Failed to sync Android workspace:', err);
  process.exit(1);
});
