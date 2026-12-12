import { MkvAttachment, MkvChapter, MkvContainerState, MkvTrack } from '../types/mkv';

function q(value: string): string {
  return `"${value.replace(/"/g, '\\"')}"`;
}

export function codecToExtension(codecId: string): string {
  if (codecId.includes('HEVC')) return 'hevc';
  if (codecId.includes('AVC')) return 'h264';
  if (codecId.includes('AV1')) return 'ivf';
  if (codecId.includes('VP9')) return 'ivf';
  if (codecId.includes('TRUEHD')) return 'thd';
  if (codecId.includes('EAC3')) return 'eac3';
  if (codecId.includes('AC3')) return 'ac3';
  if (codecId.includes('DTS')) return 'dts';
  if (codecId.includes('FLAC')) return 'flac';
  if (codecId.includes('OPUS')) return 'opus';
  if (codecId.includes('AAC')) return 'aac';
  if (codecId.includes('S_TEXT/UTF8')) return 'srt';
  if (codecId.includes('S_TEXT/ASS')) return 'ass';
  if (codecId.includes('S_TEXT/SSA')) return 'ssa';
  if (codecId.includes('S_TEXT/WEBVTT')) return 'vtt';
  if (codecId.includes('S_HDMV/PGS')) return 'sup';
  if (codecId.includes('S_VOBSUB')) return 'sub';
  return 'bin';
}

export function buildMkvMergeCommand(container: MkvContainerState): string {
  const args: string[] = ['mkvmerge'];
  args.push('-o', q(`/storage/emulated/0/Movies/MKVStudio/${container.outputFileName}`));

  if (container.segmentTitle.trim()) {
    args.push('--title', q(container.segmentTitle.trim()));
  }

  // Group tracks by source file
  const sourceOrder: string[] = [];
  const bySource = new Map<string, MkvTrack[]>();

  for (const track of container.tracks) {
    if (!bySource.has(track.sourceFile)) {
      sourceOrder.push(track.sourceFile);
      bySource.set(track.sourceFile, []);
    }
    bySource.get(track.sourceFile)!.push(track);
  }

  const originalAttachments = container.attachments.filter((a) => !a.isExternal);
  const fileIndexMap = new Map<string, number>();
  let includedIdx = 0;

  sourceOrder.forEach((sourceFile) => {
    const fileTracks = bySource.get(sourceFile) ?? [];
    const enabledTracks = fileTracks.filter((t) => t.enabled);
    if (enabledTracks.length === 0) return;

    const fileIndex = includedIdx++;
    fileIndexMap.set(sourceFile, fileIndex);

    const videoIds = enabledTracks.filter((t) => t.type === 'video').map((t) => (t.isExternal ? 0 : t.id));
    const audioIds = enabledTracks.filter((t) => t.type === 'audio').map((t) => (t.isExternal ? 0 : t.id));
    const subIds = enabledTracks.filter((t) => t.type === 'subtitles').map((t) => (t.isExternal ? 0 : t.id));

    if (videoIds.length > 0) args.push('--video-tracks', videoIds.join(','));
    else args.push('--no-video');

    if (audioIds.length > 0) args.push('--audio-tracks', audioIds.join(','));
    else args.push('--no-audio');

    if (subIds.length > 0) args.push('--subtitle-tracks', subIds.join(','));
    else args.push('--no-subtitles');

    if (fileIndex === 0 && originalAttachments.length > 0) {
      const enabledOrig = originalAttachments.filter((a) => a.enabled).map((a) => a.id);
      if (enabledOrig.length === 0) {
        args.push('--no-attachments');
      } else if (enabledOrig.length < originalAttachments.length) {
        args.push('--attachments', enabledOrig.join(','));
      }
    }

    for (const track of enabledTracks) {
      const localId = track.isExternal ? 0 : track.id;

      if (track.language) {
        args.push('--language', `${localId}:${track.language}`);
      }
      if (track.name.trim()) {
        args.push('--track-name', `${localId}:${q(track.name.trim())}`);
      }
      args.push('--default-track-flag', `${localId}:${track.defaultTrack ? 'yes' : 'no'}`);
      args.push('--forced-display-flag', `${localId}:${track.forcedTrack ? 'yes' : 'no'}`);
      args.push('--track-enabled-flag', `${localId}:${track.trackEnabledFlag ? 'yes' : 'no'}`);
      args.push('--commentary-flag', `${localId}:${track.commentaryFlag ? 'yes' : 'no'}`);
      args.push('--hearing-impaired-flag', `${localId}:${track.hearingImpairedFlag ? 'yes' : 'no'}`);
      if (track.delayMs !== 0 || track.stretchFactor.trim()) {
        const stretch = track.stretchFactor.trim() ? `,${track.stretchFactor.trim()}` : '';
        args.push('--sync', `${localId}:${track.delayMs}${stretch}`);
      }
      if (track.compression !== 'default') {
        args.push('--compression', `${localId}:${track.compression}`);
      }
      if (track.type === 'video' && track.displayDimensions && track.displayDimensions !== track.pixelDimensions) {
        args.push('--display-dimensions', `${localId}:${track.displayDimensions}`);
      }
    }

    args.push('(', q(fileIndex === 0 ? container.filePath : `/storage/emulated/0/Download/${sourceFile}`), ')');
  });

  // External attachments
  for (const att of container.attachments.filter((a) => a.enabled && a.isExternal)) {
    args.push('--attachment-name', q(att.fileName));
    if (att.description) args.push('--attachment-description', q(att.description));
    if (att.contentType) args.push('--attachment-mime-type', q(att.contentType));
    args.push('--attach-file', q(`/storage/emulated/0/Download/${att.fileName}`));
  }

  const trackOrderPairs: string[] = [];
  for (const track of container.tracks.filter((t) => t.enabled)) {
    const fIdx = fileIndexMap.get(track.sourceFile);
    if (fIdx !== undefined) {
      trackOrderPairs.push(`${fIdx}:${track.isExternal ? 0 : track.id}`);
    }
  }

  // Splitting
  if (container.split.mode !== 'none' && container.split.value.trim()) {
    if (container.split.mode === 'chapters') {
      args.push('--split', 'chapters:all');
    } else {
      args.push('--split', `${container.split.mode}:${container.split.value.trim()}`);
    }
    if (container.split.maxFiles > 0) {
      args.push('--split-max-files', String(container.split.maxFiles));
    }
    if (container.split.linkFiles) {
      args.push('--link');
    }
  }

  if (trackOrderPairs.length > 1) {
    args.push('--track-order', trackOrderPairs.join(','));
  }

  return args.join(' ');
}

export interface ExtractSelection {
  trackIds: number[];
  attachmentIds: number[];
  extractChapters: boolean;
  chaptersSimpleOgm: boolean;
  extractTags: boolean;
  extractCuesheet: boolean;
  extractTimestampsV2: boolean;
  outputDir: string;
}

export function buildMkvExtractCommand(
  container: MkvContainerState,
  selection: ExtractSelection
): string {
  const args: string[] = ['mkvextract', q(container.filePath)];
  const baseName = container.fileName.replace(/\.[^.]+$/, '');
  const outDir = selection.outputDir.replace(/\/$/, '');

  const selectedTracks = container.tracks.filter(
    (t) => !t.isExternal && selection.trackIds.includes(t.id)
  );
  if (selectedTracks.length > 0) {
    args.push('tracks');
    for (const track of selectedTracks) {
      const ext = codecToExtension(track.codecId);
      const outPath = `${outDir}/${baseName}_track${track.id}_${track.language}.${ext}`;
      args.push(`${track.id}:${q(outPath)}`);
    }
  }

  const selectedAttachments = container.attachments.filter(
    (a) => !a.isExternal && selection.attachmentIds.includes(a.id)
  );
  if (selectedAttachments.length > 0) {
    args.push('attachments');
    for (const att of selectedAttachments) {
      args.push(`${att.id}:${q(`${outDir}/${att.fileName}`)}`);
    }
  }

  if (selection.extractChapters) {
    args.push('chapters');
    if (selection.chaptersSimpleOgm) {
      args.push('-s', q(`${outDir}/${baseName}_chapters.txt`));
    } else {
      args.push(q(`${outDir}/${baseName}_chapters.xml`));
    }
  }

  if (selection.extractTags) {
    args.push('tags', q(`${outDir}/${baseName}_tags.xml`));
  }

  if (selection.extractCuesheet) {
    args.push('cuesheet', q(`${outDir}/${baseName}.cue`));
  }

  if (selection.extractTimestampsV2 && selectedTracks.length > 0) {
    args.push('timestamps_v2');
    for (const track of selectedTracks) {
      args.push(`${track.id}:${q(`${outDir}/${baseName}_track${track.id}_timestamps.txt`)}`);
    }
  }

  return args.join(' ');
}

export interface HeaderEdits {
  segmentTitle: string;
  dateUtc: string;
  trackEdits: Record<
    number,
    {
      name: string;
      language: string;
      defaultTrack: boolean;
      forcedTrack: boolean;
      trackEnabledFlag: boolean;
      commentaryFlag: boolean;
      hearingImpairedFlag: boolean;
    }
  >;
  deleteAttachmentIds: number[];
  removeChapters: boolean;
  removeTags: boolean;
}

export function buildMkvPropEditCommand(
  container: MkvContainerState,
  edits: HeaderEdits
): string {
  const args: string[] = ['mkvpropedit', q(container.filePath)];
  let hasEdits = false;

  const infoArgs: string[] = [];
  if (edits.segmentTitle !== container.segmentTitle) {
    infoArgs.push('--set', `title=${q(edits.segmentTitle)}`);
  }
  if (edits.dateUtc !== container.dateUtc && edits.dateUtc.trim()) {
    infoArgs.push('--set', `date=${q(edits.dateUtc)}`);
  }
  if (infoArgs.length > 0) {
    args.push('--edit', 'info', ...infoArgs);
    hasEdits = true;
  }

  for (const track of container.tracks.filter((t) => !t.isExternal)) {
    const patch = edits.trackEdits[track.id];
    if (!patch) continue;
    const tArgs: string[] = [];
    if (patch.name !== track.name) tArgs.push('--set', `name=${q(patch.name)}`);
    if (patch.language !== track.language) tArgs.push('--set', `language=${patch.language}`);
    if (patch.defaultTrack !== track.defaultTrack)
      tArgs.push('--set', `flag-default=${patch.defaultTrack ? 1 : 0}`);
    if (patch.forcedTrack !== track.forcedTrack)
      tArgs.push('--set', `flag-forced=${patch.forcedTrack ? 1 : 0}`);
    if (patch.trackEnabledFlag !== track.trackEnabledFlag)
      tArgs.push('--set', `flag-enabled=${patch.trackEnabledFlag ? 1 : 0}`);
    if (patch.commentaryFlag !== track.commentaryFlag)
      tArgs.push('--set', `flag-commentary=${patch.commentaryFlag ? 1 : 0}`);
    if (patch.hearingImpairedFlag !== track.hearingImpairedFlag)
      tArgs.push('--set', `flag-hearing-impaired=${patch.hearingImpairedFlag ? 1 : 0}`);

    if (tArgs.length > 0) {
      args.push('--edit', `track:@${track.id + 1}`, ...tArgs);
      hasEdits = true;
    }
  }

  for (const attId of edits.deleteAttachmentIds) {
    args.push('--delete-attachment', String(attId));
    hasEdits = true;
  }

  if (edits.removeChapters) {
    args.push('--chapters', '""');
    hasEdits = true;
  }

  if (edits.removeTags) {
    args.push('--tags', 'all:');
    hasEdits = true;
  }

  if (!hasEdits) {
    args.push('--edit', 'info', '--set', `title=${q(edits.segmentTitle)}`);
  }

  return args.join(' ');
}

export function serializeChaptersXml(chapters: MkvChapter[]): string {
  const atoms = chapters
    .map(
      (ch, idx) => `    <ChapterAtom>
      <ChapterUID>${100000 + idx}</ChapterUID>
      <ChapterTimeStart>${ch.startTime}000000</ChapterTimeStart>
      <ChapterTimeEnd>${ch.endTime}000000</ChapterTimeEnd>
      <ChapterFlagHidden>${ch.hidden ? 1 : 0}</ChapterFlagHidden>
      <ChapterFlagEnabled>${ch.enabled ? 1 : 0}</ChapterFlagEnabled>
      <ChapterDisplay>
        <ChapterString>${ch.title.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</ChapterString>
        <ChapterLanguage>${ch.language}</ChapterLanguage>
      </ChapterDisplay>
    </ChapterAtom>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE Chapters SYSTEM "matroskachapters.dtd">
<Chapters>
  <EditionEntry>
    <EditionFlagHidden>0</EditionFlagHidden>
    <EditionFlagDefault>1</EditionFlagDefault>
${atoms}
  </EditionEntry>
</Chapters>`;
}

export function buildMkvInfoJsonPreview(container: MkvContainerState, attachments: MkvAttachment[]): string {
  const payload = {
    container: {
      recognized: true,
      supported: true,
      type: 'Matroska',
      properties: {
        container_type: 17,
        date_utc: container.dateUtc,
        duration: container.durationSec * 1_000_000_000,
        is_providing_timestamps: true,
        muxing_application: container.muxingApp,
        segment_uid: container.segmentUid,
        title: container.segmentTitle,
        writing_application: container.writingApp,
      },
    },
    file_name: container.filePath,
    tracks: container.tracks.map((t) => ({
      codec: t.codec,
      id: t.id,
      type: t.type,
      properties: {
        codec_id: t.codecId,
        default_track: t.defaultTrack,
        enabled_track: t.trackEnabledFlag,
        forced_track: t.forcedTrack,
        flag_commentary: t.commentaryFlag,
        flag_hearing_impaired: t.hearingImpairedFlag,
        language: t.language,
        track_name: t.name,
        uid: Number(t.uid) || t.id + 1,
        ...(t.pixelDimensions ? { pixel_dimensions: t.pixelDimensions } : {}),
        ...(t.channels ? { audio_channels: t.channels, audio_sampling_frequency: t.samplingFrequency } : {}),
      },
    })),
    attachments: attachments.map((a) => ({
      id: a.id,
      file_name: a.fileName,
      content_type: a.contentType,
      description: a.description,
      size: a.sizeBytes,
    })),
    chapters: [{ num_entries: container.chapters.length }],
    global_tags: [{ num_entries: container.globalTagsCount }],
  };
  return JSON.stringify(payload, null, 2);
}
