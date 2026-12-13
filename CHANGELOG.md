# Changelog — MKV Studio

All notable changes to **MKV Studio** are documented in this file.

## [v1.7.0] — Android 17 (API 37) & Material 3 Expressive 1.5 Edition
- **Android 17 (API 37) Target & Toolchain**: Upgraded to `compileSdk = 37`, `targetSdk = 37`, AGP `9.1.1`, Gradle `9.3.1`, Compose BOM `2026.12.00`, official Jetpack Compose Material 3 `1.5.0`, and 16 KB / W^X read-only ELF compliance verification.
- **Official Material 3 Expressive 1.5 Design System**: Adopted `MaterialExpressiveTheme(motionScheme = MotionScheme.expressive())`, official `MaterialShapes` (`RoundedPolygon`) stream badges, animated `LinearWavyProgressIndicator` / `CircularWavyProgressIndicator`, shape-morphing `ContainedLoadingIndicator`, connected morphing `ButtonGroup` / `ToggleButton` controls, collapsible `MediumFlexibleTopAppBar`, `HorizontalFloatingToolbar` + floating dock navigation, morphing pill↔squircle primary CTAs, and checkmark-morphing expressive switches.
- **Android 16/17 Live Updates Notifications (`NotificationCompat.ProgressStyle`)**: Active mux/extract/patch jobs request promoted ongoing Live Update status-bar chips with multi-stage progress segments and instant cancel controls.
- **Adaptive Large-Screen & Multi-Window Ready**: Full `WindowSizeClass` + `NavigationSuiteScaffold` adaptivity (Floating Dock on phones, Navigation Rail on foldables/landscape, Two-Pane master-detail on tablets), `PredictiveBackHandler` choreography, Android Photo Picker (`PickVisualMedia`) for cover art, multi-window drag-and-drop MKV/subtitle input, dynamic system contrast levels, `SharedTransitionLayout`, and rich Android 17 semantic haptics.

## [v1.6.0] — Zero-Copy In-Place Editing, Direct Storage, Guard & Advanced MKVToolNix
- **Full In-Place `mkvpropedit` Suite (Zero Remux / Zero Full-File Rewrite)**: Add/replace/rename/delete cover art and attachments, generate/clear track statistics tags, patch video display dimensions/cropping/3D stereo/HDR10 colorimetry, edit global XML tags, patch Segment/Prev/Next linking UIDs, and set Matroska v4 flags + BCP 47 IETF languages directly in milliseconds.
- **Direct Storage Access (All Files)**: Optional `MANAGE_EXTERNAL_STORAGE` access in Settings resolves SAF files straight to writable POSIX paths so `mkvpropedit` patches headers, cover art, tags, and chapters directly on disk with zero staging copy or full-file rewrite.
- **Interactive Notification Controls & Low-Battery Queue Guard**: Cancel active jobs directly from the Android notification shade, receive completion alerts, and guard heavy remux jobs when battery drops below 15% while unplugged.
- **Advanced MKVToolNix Settings**: Toggleable Pro controls in Settings for Lossless Trim (`--split parts:`), Audio Core Stripping / AAC SBR, Video Geometry/Crop/FPS/HDR10, Matroska v4 Flags & BCP 47, Subtitle Charset / WebM / Tag Sanitizer, Live Command Preview & Custom CLI Flags, plus Container Health Audit & YouTube Chapter Paste-Import.
- **Clean Inline Error UI (Zero Routine Toasts)**: Removed routine pop-up snackbar toasts and replaced necessary errors and low-battery warnings with an integrated Material 3 Expressive inline banner below the top bar.

## [v1.5.2] — Structured Inspector, Compact Controls & Full MD3E APK Parity

### Added
- **Structured Container Inspector**: Replaced raw JSON dump with a clean, scannable **Structured** inspection view grouped into Android 16 segmented cards (**Container & Segment**, **Media Streams**, **Embedded Attachments**, and **Chapters**) alongside **EBML Tree**, live real-time search filtering, and one-tap structured report copy.

### Changed
- **Compact Remove-Input Button**: Replaced the oversized Material 3 `IconButton` on the Media Summary card with a sleek, compact `24dp` red circular close button (and compacted sheet/list close controls) so Material 3 minimum-size inflation never bloats icon circles.
- **Streamlined Floating Action Button**: Removed the extra chevron options dropdown arrow from the floating primary action bar on **Mux**, **Headers**, and **Chapters** for a clean, single full-pill action button.

### Fixed
- **Full Material 3 Expressive Parity in Android APK**:
  - Switched **Mux**, **Extract**, **Headers**, and **Chapters** to true overlay floating action docks so scrolling content glides smoothly behind both the translucent action dock and the detached floating pill navigation bar.
  - Added spring press-scale feedback (`expressivePressClickable`) across primary CTAs, connected button groups, toolstrip actions, checkboxes, toggle pills, and navigation tabs.
  - Upgraded **Connected Morphing Button Groups** to borderless `primaryContainer` active pills with wider spring weight morphing (`1.22f` vs `0.93f`), aligned **Android 16 Tri-Tone Palette Swatches** with unobscured outer selection rings, standardized `28dp` bottom-sheet drag handles, added embedded cover-art radial ambient glow fallback, and upgraded Snackbars to full-pill `CircleShape`.

## [v1.5.1] — Web Preview Visual Parity (Exact Fonts & Lucide Icons)

### Changed
- **Bundled Custom Typography**: Bundled official **Plus Jakarta Sans** (display/titles), **DM Sans** (UI body/labels), and **JetBrains Mono** (technical codecs, sizes, timestamps, JSON/EBML) directly in `app/src/main/res/font/` for 100% offline typographic parity with the web preview.
- **1:1 Lucide Stroke Icon System**: Replaced all hand-approximated icons and mixed filled Material icons with exact 2px rounded-cap Lucide vector paths across every tab, toolbar, sheet, and button (`Settings` gear, `Scissors`, `FileVideo`, `FileAudio`, `Subtitles`, `Sliders`, `Play`, `Plus`, `X`, `Check`, `Trash2`, `Search`, `ArrowUp/Down`, `RefreshCw`, `AlertTriangle`).
- **Exact Dual-Tone Logo & Shape Badges**: Updated `StudioLogoMark` to render the exact white + accent dual-tone M-Stream mark with bottom capsule, and upgraded the Subtitles badge to an exact 45°-rotated rounded diamond matching the web preview.
- **Palette & Toolbar Parity**: Replaced Amber with **Amethyst** in Settings tri-tone swatches, matched the detached Floating Pill Action Toolbar (stacked icon-over-label pills + adjacent rotating `+` button), and added capability chips to the Welcome Canvas.

## [v1.5.0] — Complete Material 3 Expressive Edition

### Added
- **Material 3 Expressive Organic Shape System**: Added custom expressive geometric shapes (**Scalloped SoftBurst / Cookie**, **Clover**, **Slanted Pill**, and **Squircle**) powering shape-coded stream icons (Video squircle, Audio clover, Subtitles rounded diamond, Attachments scalloped cookie) and a slowly rotating SoftBurst halo on the Welcome Canvas.
- **Tactile Press Shape-Morphing & Haptics Toggle**: Interactive buttons and checkboxes now spring-morph corner radii on press/check with crisp haptic feedback (with a persisted **Tactile Haptics** toggle in Settings).
- **Floating Pill Action Toolbar on Mux**: Replaced the static 4-box toolstrip with a sleek floating Material 3 Expressive pill toolbar featuring an expandable **+ More** squircle-to-circle toggle revealing **+ Cover**, **+ Font**, and **+ Chapter** shortcuts without crowding the bottom dock.
- **Interactive Chapter Timeline Scrubber**: Tapping any chapter segment on the **Chapter Timeline** springs open a floating callout pill with title, start/end time, and duration while highlighting the matching chapter row below.
- **Inspector Instant Search Bar**: Added a pill-shaped real-time search bar to filter **Identify JSON** and **EBML Tree** output by codec, language, HDR, or UID with live match counts.
- **Expressive Job Completion SoftBurst Badge**: Completed jobs now display a scalloped checkmark badge alongside elapsed time and input/output size delta.
- **Android 16 Tri-Tone Palette Swatches**: Upgraded Settings Appearance swatches into 3-tone color rings (Primary, Secondary Container, Tertiary) alongside **Material You Dynamic Color** and **Tactile Haptics**.

### Improved
- **Collapsing Expressive Top Bar**: Smooth spring-driven tonal elevation and spacing transition when scrolling across all 5 tabs.
- **Expressive Sheet Drag Handles**: Standardized bottom sheet drag pills, `28dp` top corners, and spring state transitions across Track Properties and Settings.

## [v1.4.0] — Material 3 Expressive Foundation

### Added
- **Expressive Spring Motion & Predictive Back**: Replaced linear tweens with Material 3 Expressive spatial & effects spring physics across accordions, tabs, shape morphing, and progress transitions, plus `enableOnBackInvokedCallback` support for Android 14–16 predictive back gestures.
- **Detached Floating Pill Navigation Bar**: Replaced the docked bottom bar with an elevated floating Material 3 Expressive pill hovering above gesture insets with a soft scrim fade underneath and automatic IME hide while typing.
- **Expressive SplitButtons for Primary Actions**: Upgraded **Mux**, **Headers**, and **Chapters** sticky actions to a Material 3 Expressive SplitButton — tap the main pill to run immediately, or tap the attached chevron segment to toggle **Overwrite Original MKV** vs **Save as New MKV** (and **Configure Split** on Mux) in one tap.
- **Connected Morphing Button Groups**: Upgraded Track Filters, Extractor Filters, Edit Sub-Tabs (**Headers | Chapters**), and Settings Theme Mode to Material 3 Expressive connected button groups where the active segment morphs smoothly into a wider pill via spring physics.
- **Animated Wavy Progress & Shape-Morphing Loaders**: Added sinusoidal Material 3 Expressive Wavy Progress bars on active **Jobs** and file imports (which flatten smoothly at 100%) and contained shape-morphing clover/squircle/cookie loaders during media probing and track size scans.
- **Android 16 Segmented Card Stacks**: Grouped adjacent rows in Tracks, Attachments, Appended Parts, Headers, Chapters, Jobs, and Settings with large `22dp` outer corners, tight `5dp` inner corners, and `2.5dp` structural seams.
- **Cover-Art Ambient Glow & Visual Composition Breakdown Bar**: Automatically samples the vibrant dominant color from attached cover artwork to cast a subtle radial ambient tint behind the Mux hero card, paired with a multi-colored **Video / Audio / Subtitles / Attachments** storage composition bar on **Mux** and **Inspect**.

### Improved
- **Emphasized Variable Typography Scale**: Upgraded display, hero, and section headers with bolder weight contrast, tighter optical tracking, and crisp tabular numerals (`tnum`).

## [v1.3.0] — Modern UI Overhaul, Settings & ARM64-Only Build

### Added
- **New Minimal Modern Logo**: Sleek architectural M-Stream adaptive & monochrome app icon with matching top-bar brand mark and notification icon.
- **Full Settings Sheet (Appearance, About & In-App Changelog)**: Moved About & live MKVToolNix engine versions into Settings, added a full versioned Changelog viewer inside the app, plus live Appearance customization (**System / Dark / OLED Pure Black / Light** + **Material You Dynamic / Cobalt / Emerald / Crimson / Amber**).
- **Sticky Bottom Action Bars & Collapsible Accordions**: Pinned one-thumb primary action bars on **Mux**, **Extract**, **Headers**, and **Chapters**, plus collapsible **Append**, **Attachments**, **Splitting**, and **Storage** cards.
- **Welcome Canvas, Recent Files & Cover Art Previews**: Clean empty state with persisted Recent Files for 1-tap reopening and live cover artwork thumbnail previews inside the Container Summary and Attachments.
- **Color-Coded Stream Cards & Pro Editor Upgrades**: Color-coded Video/Audio/Subtitle badges, crisp metadata micro-chips, proportional track size bars, quick ISO language picker chips, dirty **"Edited"** header indicators, visual chapter timeline bar with auto-incrementing timestamps, extractor filters/extension badges, syntax-colored Inspector JSON with Copy, and Jobs status chips, elapsed duration, size delta, pulsing active dots, expandable CLI logs, and Clear Finished.

### Changed
- **ARM64-Only Build (`arm64-v8a`)**: Streamlined native binary bundling and Gradle packaging to `arm64-v8a` exclusively for smaller APKs and faster GitHub Actions builds.
- **Modern Surface Craft & Haptics**: Crisp hairline card borders, tabular numerals (`tnum`), scroll-aware top bar dividers, floating Material 3 Snackbars, smooth `Crossfade` tab transitions, tactile haptics, and automatic bottom-nav hiding while typing.

## [v1.2.0] — Overwrite Original MKV Mode

### Added
- **Overwrite Original MKV Mode**: Replace the loaded Matroska file directly after multiplexing (`mkvmerge`) or editing headers/chapters (`mkvpropedit`) so repeated edits never fill device storage with duplicate copies. Persisted across sessions with one-tap toggle on **Mux**, **Headers**, and **Chapters**.
- **Safe Atomic Write-Back & Failure Protection**: Multiplexes into an isolated temporary file first, verifies exit code `0`, writes back atomically via direct filesystem swap or Android SAF `"wt"` truncation with live progress/ETA, syncs the active staged copy, and deletes temporary files immediately. If a read-only document provider denies write access, the completed output is preserved so you can tap **Overwrite Blocked · Tap to Save Copy**.
- **Duplicate-Free SAF Folder Export**: Manual **Save Output to Device Folder** checks for an existing file of the same name and overwrites it cleanly instead of creating `movie (1).mkv`, `movie (2).mkv` duplicates.

## [v1.1.0] — Cover Art, Cache Cleanup & Smooth Animations

### Added
- **Cover Art Attachment Support**: Attach Matroska cover artwork (`cover.jpg`, `cover.png`, `cover.webp`) with canonical MIME types and `"Cover Art"` metadata directly from the Attachments card, plus one-tap removal for external attachments.
- **Remove Input Action**: Unload the active container directly from the Multiplexer header card to clear tracks, appended parts, chapters, and staging cache cleanly.
- **Automatic & On-Demand Cache Cleanup**: Automatically prunes orphaned staging files, temp chapter XMLs, and already-saved or failed job artifacts on startup, container switch/removal, and save completion, with live cache size display and a one-tap **Clear Cache** action.
- **Top-Bar App & Engine Info Modal**: Added a compact `i` info button beside **Open** showing the installed app version, live `--version` output for bundled `mkvmerge`, `mkvextract`, `mkvpropedit`, and `mkvinfo` binaries, release notes, and cache management.
- **GitHub Version Logging & Changelog CI**: Added `CHANGELOG.md`, versioned APK artifact naming, automatic `$GITHUB_STEP_SUMMARY` version reporting (app + MKVToolNix version), and automatic GitHub Release creation with changelog notes.

### Improved
- **Smoother 60/120fps Animations**: Replaced snapping linear progress tweens with momentum-preserving `Spring.DampingRatioNoBouncy` physics, added smooth `animateItem` transitions for track reordering and filtering, eliminated GPU offscreen `saveLayer` overhead from dimmed track rows, throttled rapid native stdout progress bursts, and animated tab/pill color transitions.

## [v1.0.0] — Initial Release

### Added
- Native Android Material 3 Expressive GUI bundling `mkvmerge`, `mkvextract`, `mkvpropedit`, and `mkvinfo` (`v104.0`).
- 5-tab navigation (**Mux**, **Extract**, **Edit** [Headers & Chapters], **Inspect**, **Jobs**) with keyboard IME scrolling fixes.
- Automatic per-track stream size calculation across Matroska/WebM, MP4/ISO-BMFF, and general media containers.
- Append / Join sequential files (`+`), XML & OGM chapter file import, track type filter chips with bulk actions, and pre-mux free storage checks via `StatFs`.
- Foreground job queue with single-percentage progress, background-filled save progress pill with ETA, and Scoped Storage SAF export.
