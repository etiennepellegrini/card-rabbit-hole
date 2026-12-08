# The Card Rabbit Hole — agent maintenance

## Canonical source and workflow
- Repository: https://github.com/etiennepellegrini/card-rabbit-hole (main).
- Published guide: https://etiennepellegrini.github.io/card-rabbit-hole/
- Purpose: personal, low-friction learning guide for card handling, cardistry, sleight of hand and card magic. Practice often in short bursts; statuses and persistent lesson notes are primary, journal entirely optional.
- At the start of every task, retrieve the latest main branch and read this file. Inspect the actual source before edits. Make targeted changes, preserve the visual design, validate, commit descriptively and verify the branch and published site. Reconcile unexpected upstream edits rather than overwriting them. The old Space HTML and native Page are archival snapshots; do not maintain them. No duplicate README.
- GitHub Pages: deploy from main, / (root). .nojekyll keeps the files static; branch commits publish automatically once Pages is enabled. Use HTTPS and relative asset paths. No framework, build system, package manager, backend, analytics or sync.

## Structure
- index.html: all CSS, app shell, vanilla JS, hash navigation and PWA registration. Loads ./curriculum.json before initializing the UI or practice data.
- curriculum.json: canonical, human-readable strict JSON (schemaVersion 2), all lessons, disciplines, categories, roadmap, articles and references. Edit this file directly; do not duplicate the data in HTML. No build step.
- manifest.webmanifest: relative start_url, id and scope; standalone display and existing dark green theme.
- sw.js: narrowly scoped offline service worker.
- icons/: 192 and 512 PNG install icons (512 is maskable-safe), 180 PNG Apple touch icon.
- .nojekyll: static Pages publishing.
- AGENTS.md: this maintenance contract.

## Curriculum and reference schema
Disciplines own categories; both have stable ids and names, discipline starters reference lesson IDs. Lessons contain immutable lowercase kebab-case id, name, discipline, category, type, difficulty, description, before, prerequisites (IDs of associated starting lessons; before text specifies optional/alternative skills), tutorials (first is primary; {label,url}), target, troubleshooting, and optional aliases and deckRule. Search id/name/aliases before adding: add an ID only for a genuinely new skill and reuse that lesson everywhere. Never recycle a removed ID. Preserve existing IDs and detailed practice targets.
- The first direct YouTube video is the default; additional direct YouTube tutorials are selectable in the same player. Keep the external watch fallback synchronized with the selected video; keep non-video references as links. Use direct HTTPS tutorial links, give author credit and preserve qualifications/sources. Remote thumbnails and videos need internet.
- Roadmap periods, home and articles use [label](#lesson/id) and other local hash routes or HTTPS links. Preserve #home, #lessons (including filters), #lesson/id, #roadmap, #notes, #note/id, #journal and #backup routes. Article sections support p, item, rank, check, callout, table, wearTable and deckDiagram blocks (shapes, press, alternate). Only inline links and **bold** are parsed; use stable section/check IDs. deckWear.rowIds joins lessons to a single shared lookup table. Preserve diagrams and longer prose. Use standard JSON escaping.
- Increase GUIDE_VERSION and update GUIDE_UPDATED for every published curriculum or UI release; the app uses GUIDE_VERSION to detect updates on resume. Do not conflate guide release with practice backup version.

## Practice data and privacy
Browser localStorage key: card-rabbit-hole-v3. Backup format "card-rabbit-hole", version 3 (practice schema, not curriculum version). A sparse progress object keyed by immutable lesson IDs stores status (not-started, learning, reliable), difficulties and next. Missing IDs default to not-started and empty notes. Journal entries contain id,date,lesson,deck,clean,attempts,note; journal never sets status. Preferences store catalog filters/view and mobile board tab; lastExport records the last export request. Exports also include guideVersion and read-only lessonContext (names, categories, difficulty, practice targets and prerequisite IDs) for coaching; never import it into curriculum. Unknown lesson IDs in progress or journal are retained and reported. No v1/v2 migration needed for this clean start.
- Routine curriculum edits require no practice migration: preserve IDs, storage key and backup format. Do not embed personal practice data in the curriculum, commit backup JSON, transmit it, or import it into canonical definitions. Personal curriculum notes already in the guide are intentional.
- Import validates and previews a full personal-data replacement; require explicit confirmation, offer export first. Reset clears only local personal data after confirmation. Storage is browser/origin scoped, may differ between installed apps, devices and local files. JSON is portable, not cloud sync.

## PWA and release behavior
- Register ./sw.js from index.html; default scope is repository root. All paths must remain relative to /card-rabbit-hole/. Use HTTPS (localhost works for testing).
- Worker precaches index.html, curriculum.json and install assets at install, claims clients, and uses network-first navigation with cache:'no-store' and a cached HTML fallback. Both /card-rabbit-hole/ and /card-rabbit-hole/index.html share the offline index key; hashes stay client-side. Use network-first for curriculum.json as well, with its own offline fallback. Cache only successful app HTML and curriculum responses, never YouTube or other remote resources. Keep the worker small.
- The cache name prefix card-rabbit-hole-pwa- belongs only to this app. Bump its version when worker behavior or static install assets change; activation deletes only older caches with that prefix. Routine curriculum edits need no worker change because HTML and curriculum JSON are network-first. Increment GUIDE_VERSION in index.html for releases even if only the JSON changes. Never clear localStorage or unrelated caches. Online resume checks the latest guide version and offers a refresh; do not force reload during active editing. CDN deployment can briefly lag.
- New installations may need one successful online visit and worker activation before offline launch works.

## Validation before commit
- Parse curriculum.json as strict JSON; check unique IDs, discipline/category and prerequisite references, prerequisite cycles, local article/roadmap links, deck row IDs and primary tutorials. Verify no unintended curriculum or personal-data schema changes. Check JS syntax and manifest JSON/icon sizes.
- Use a real browser at desktop and phone widths, served under /card-rabbit-hole/ on localhost or the published HTTPS site. Check hash deep links/Back, search and filters, catalog/board, reversible statuses, persistent notes, empty journal recommendations, backup round trip, malformed and unknown-ID imports, newly added lessons, and direct video fallback. Test representative video playback online if feasible.
- For worker/hosting changes, inspect registration and scope, install assets, offline reload after first online visit, cached fallback at both root/index.html, online reload with newer curriculum, cache version cleanup without touching another cache or localStorage, and persistent notes/statuses across updates. Verify installation eligibility when supported; distinguish physical-device tests from browser simulation. Avoid repeating extensive unrelated tests for small curriculum edits.
- After commit, verify GitHub content and check published HTTPS URL once Pages deploys. If unable to configure Pages or test hosted/video/device behavior, explicitly state what remains unverified and provide exact steps.
