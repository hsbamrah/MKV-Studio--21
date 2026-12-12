import JSZip from 'jszip';
import { AndroidPackageConfig, GeneratedFile } from '../types/mkv';
import { generateAndroidCoreFiles } from './androidCoreFiles';
import { generateAndroidKotlinEngine } from './androidKotlinEngine';
import { generateAndroidComposeUi } from './androidComposeUi';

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
    fileCount: files.length,
    sizeBytes: blob.size,
  };
}
