import JSZip from 'jszip';
import { AndroidPackageConfig, GeneratedFile } from '../types/mkv';
import { generateAndroidCoreFiles } from './androidCoreFiles';
import { generateAndroidKotlinEngine } from './androidKotlinEngine';
import { generateAndroidComposeUi } from './androidComposeUi';

export const ANDROID_FONT_FILES = [
  'dm_sans_regular.ttf',
  'dm_sans_medium.ttf',
  'dm_sans_semibold.ttf',
  'dm_sans_bold.ttf',
  'plus_jakarta_sans_semibold.ttf',
  'plus_jakarta_sans_bold.ttf',
  'plus_jakarta_sans_extrabold.ttf',
  'jetbrains_mono_regular.ttf',
  'jetbrains_mono_semibold.ttf',
] as const;

export function generateFullAndroidProject(config: AndroidPackageConfig): GeneratedFile[] {
  return [
    ...generateAndroidCoreFiles(config),
    ...generateAndroidKotlinEngine(config),
    ...generateAndroidComposeUi(config),
  ];
}

export async function downloadAndroidProjectZip(config: AndroidPackageConfig): Promise<{
  fileName: string;
  fileCount: number;
  sizeBytes: number;
}> {
  const files = generateFullAndroidProject(config);
  const zip = new JSZip();

  for (const file of files) {
    zip.file(file.path, file.content, {
      unixPermissions: file.executable ? '755' : '644',
    });
  }

  let bundledFontsCount = 0;
  await Promise.all(
    ANDROID_FONT_FILES.map(async (fontFile) => {
      try {
        const res = await fetch(`/android-fonts/${fontFile}`);
        if (res.ok) {
          const buf = await res.arrayBuffer();
          zip.file(`app/src/main/res/font/${fontFile}`, buf, { unixPermissions: '644' });
          bundledFontsCount++;
        }
      } catch {
        // Ignore network fetch errors in offline contexts
      }
    })
  );

  const blob = await zip.generateAsync({
    type: 'blob',
    platform: 'UNIX',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  const slug =
    config.appName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'mkv-studio';
  const fileName = `${slug}-android-v${config.versionName}.zip`;

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 4000);

  return {
    fileName,
    fileCount: files.length + bundledFontsCount,
    sizeBytes: blob.size,
  };
}
