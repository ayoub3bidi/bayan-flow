# AGENTS Reference (Bayan Flow)

> Exhaustive agent lookup: inventories, architecture map, CI detail, test catalog, and add-algorithm checklists.
> The lean always-on guide is **[`AGENTS.md`](../AGENTS.md)** — update _this_ file when factual inventory changes; update the root file only for behavioral rules.

## Project Snapshot

- Product: `Bayan Flow` (Bayan / بيان = clarity in Arabic)
- Package name: `bayan-flow`
- App type: client-side React SPA with routes `/`, `/app`, `/learn`, `/journey` (`/roadmap` redirects), `/v` (video short link → `/` with UTM tags), `/pro`, `/settings/profile`, `/privacy`, `/terms`
- Version target in `package.json`: `0.6.0`
- License: `Elastic-2.0 OR Commercial` (see `LICENSE`, `COMMERCIAL_LICENSE.md`, `TRADEMARK.md`, `NOTICE`)
- Repository/homepage:
  - `https://github.com/ayoub3bidi/bayan-flow`
  - Production: `https://bayanflow.com` (`main`)
  - Dev/beta: `https://dev.bayanflow.com` (`develop`)
  - Contact: `contact@bayanflow.com`
- Tooling: React 19, React Router 7, Rolldown Vite 7, Tailwind CSS 4, Vitest 3, React Testing Library, Framer Motion, Remotion 4 (`remotion`, `@remotion/web-renderer`, `@remotion/media`), i18next, Monaco Editor, Tone.js, @phosphor-icons/react, react-icons (SimpleIcons for brand logos), Octokit, Playwright (export SFX script only)
- Python execution: Pyodide `0.27.5` loaded client-side in a worker
- Engines: Node `>=24.11.1`, pnpm `>=8.15.9` (CI uses pnpm 9)
- Contribution flow: PRs target `develop`, not `main`; PRs to `main` are gated by `.github/workflows/ensure-pr-source-develop.yml`
- Algorithm inventory: **56** algorithms across **7** categories (14 sorting, 9 pathfinding, 9 searching, 6 tree traversal, 7 graph algorithms, 6 dynamic programming, 5 string)
- Python parity: **56** `.py` files under `src/algorithms/python/` (one per algorithm)
- Test surface: **222** test files (~**2,900** tests, per `pnpm vitest run`)
- Source surface: **295** non-test `*.js` / `*.jsx` files under `src/`, **56** Python files under `src/algorithms/python/`, **1** `src/index.css`
- Path alias: `@/` → `src/` (Vite + Vitest)

## Source Of Truth

- Treat runtime registries and config files as the source of truth when docs drift:
  - `src/constants/index.js` — category keys, algorithm keys, complexity maps, visual state enums, size defaults
  - `src/constants/algorithmKnowledge.js` — insight metadata registry (translated copy lives in locales)
  - `src/constants/githubRepo.js` — GitHub owner/name/URL constants for the repo badge
  - `src/registry/categoryConfig.js` — per-category wiring (defaults, i18n, size controls, groups, features)
  - `src/registry/categoryMeta.js` — data-only category fields (`i18nPrefix`, `i18nTabKey`, `icon`, `algorithmKeys`) spread into `CATEGORY_CONFIG`; landing, SEO and counts import this, never `categoryConfig` (keeps algorithm code out of the entry chunk; `categoryConfig.test.js` guards drift)
  - `src/registry/visualizerRegistry.js`
  - `src/registry/extraVisualizerProps.js`
  - `src/registry/videoSceneRegistry.jsx`
  - `src/registry/complexityDatasetRegistry.js`
  - `src/registry/searchingSubstrate.js`
  - `src/registry/graphAlgorithmRegistry.js` — profiles, scenarios, `GRAPH_ALGORITHM_KEYS`, `GRAPH_ALGORITHM_GROUPS`
  - `src/config/algorithmConfig.js` — `useAlgorithmConfig()`, `buildAlgorithmsForCategory()`, `buildGroupsForCategory()`
  - `src/config/settingsConfig.js` — `useSettingsConfig()` (grid size + speed option labels)
  - `src/motion/chromeMotion.js` — shared chrome UI motion presets (drawers/modals/menus/marketing); do not invent local spring params for chrome
- `docs/ARCHITECTURE.md`, `docs/DEVELOPMENT.md`, `README.md`, and `CONTRIBUTING.md` are useful, but they can lag behind the live category/runtime wiring.
- Runtime completeness tests are important because the app depends heavily on synchronized registries (`categoryRuntimeCompleteness.test.js`).

## Current Feature Surface

### Categories and algorithms

- Categories:
  - `sorting`
  - `pathfinding`
  - `searching`
  - `treeTraversal`
  - `graphAlgorithm`
  - `dynamicProgramming`
  - `stringAlgorithms`
- Sorting algorithms (14):
  - `bubbleSort`, `quickSort`, `mergeSort`, `selectionSort`, `insertionSort`, `heapSort`, `shellSort`, `radixSort`, `countingSort`, `bucketSort`, `cycleSort`, `combSort`, `timSort`, `bogoSort`
- Pathfinding algorithms (9):
  - `bfs`, `dijkstra`, `aStar`, `bidirectionalSearch`, `greedyBestFirstSearch`, `jumpPointSearch`, `bellmanFord`, `idaStar`, `dStarLite`
- Searching algorithms (9):
  - array substrate: `linearSearch`, `binarySearch`, `ternarySearch`, `jumpSearch`, `interpolationSearch`, `exponentialSearch`, `fibonacciSearch`
  - node-link substrate: `depthFirstSearch`, `breadthFirstSearchGraph`
- Tree traversal algorithms (6):
  - `inorderTraversal`, `preorderTraversal`, `postorderTraversal`, `levelOrderTraversal`, `zigzagLevelOrderTraversal`, `morrisTraversal`
- Graph algorithms (7):
  - `topologicalSort`, `kahnAlgorithm`, `kruskalAlgorithm`, `primAlgorithm`, `tarjanAlgorithm`, `kosarajuAlgorithm`, `floydWarshallAlgorithm`
- Dynamic programming algorithms (6):
  - `fibonacci`, `coinChange`, `lcs`, `editDistance`, `knapsack`, `lis`
- String algorithms (5):
  - `kmp`, `rabinKarp`, `boyerMoore`, `zAlgorithm`, `ahoCorasick`

### Shared product features

- Playback: manual vs autoplay (`VISUALIZATION_MODES`), five speed presets (`ANIMATION_SPEEDS`)
- Mobile: horizontal swipe for manual step forward/back (`useSwipe`), one-time swipe tutorial (`SwipeTutorial`)
- Full-screen visualization mode (`useFullScreen`) reuses the same control panel and visualizer registry
- Light/dark theme with system preference fallback (`ThemeContext`, `ThemeToggle`, `useTheme`)
- i18n: English, French, Arabic with RTL (`rtlManager`, `LanguageSwitcher`); Arabic UI font IBM Plex Sans Arabic (`@fontsource/ibm-plex-sans-arabic`, Arabic subsets imported in `src/main.jsx`)
- Optional visualization sound (Tone.js); persisted in `localStorage` under `bayan-flow:sound-enabled`
- Code panel (lazy): Python + pseudocode tabs in one panel (`PythonCodePanel`), Monaco editor, Pyodide worker execution, editable custom test cases, predefined tests (`TestCasesPanel`, `OutputConsole`)
- Blocks tab (#234): the code panel has **Pseudocode | Python | Blocks** tabs; the Blocks tab exists only at ≥1280px. It opens on the **complete** program for the algorithm (a playground: no challenges, no solution button) for **all 56 algorithms**: 14 sorts, the 7 array searches, DFS / BFS-graph, 9 pathfinding, 6 tree traversals, the 7 Graph algorithms, the 6 DP problems (Fibonacci, Coin Change, LCS, Edit Distance, 0/1 Knapsack, LIS), KMP, Rabin-Karp, Boyer-Moore, the Z algorithm and Aho-Corasick (`src/blocks/starters/`). String programs (`bf_define_string`, kind `string`) run on the visualizer's `stringContext` as `(text, pattern)`, or `(text, patterns)` for Aho-Corasick; their executed form traces reads of `text` / `pattern` / `s` / `goto` / `out` and reads and writes of `lps` / `hashes` / `z` / `fail` (`__bf.sget` / `__bf.sset`), and `buildStringProgramSteps` pairs the reads into LPS and search comparisons on the strip, passing when the returned list equals `kmpPure`. `rabin_karp_search` goes to `buildRabinKarpProgramSteps`: `hashes[s]` writes fill the hash row, reads before the first write (hashing) and unpaired text reads (rolling) are skipped, and a text/pattern read pair is a character check (a mismatch in a window whose hash equals the pattern's is a `collision`). `boyer_moore_search` goes to `buildBoyerMooreProgramSteps`: its `last` table is a dict and is not traced; a `pattern[j]` read followed by a `text[i]` read is a comparison (window `i − j`), a `text[i]` read on its own is the `last` lookup (helper `dependency` under `i`, value from `lastOccurrencePure`), and pattern reads while the table is built are skipped. `aho_corasick_search` goes to `buildAhoCorasickProgramSteps`: the trie is the input's automaton (`createTrieView`; the starter adds nodes in pattern order, so ids match), a `goto[node]` read marks the node (repeat reads of the current node are skipped), a `fail` write draws that link, a `fail` read during the search follows it (`patternShift`), and an `out[state]` read after a `text[i]` read is the new state, reporting its patterns as matches ending at `i`; it passes when the returned `[start, patternIndex]` pairs equal `ahoCorasickPure`. The tracer records int queue cells as-is (trie node ids). An algorithm without a starter (future categories) shows the tab muted with a "Soon" badge and a "Blocks coming soon for this algorithm" empty state (not docked). Blocks sit beside read-only generated Python at ≥1600px and above it at 1280–1599px. Run records the program's steps in the Pyodide worker and they play in the sorting, searching, pathfinding, tree or graph visualizer (the distance matrix for Floyd-Warshall) with the producing block and Python line highlighted. Searches run on the visualizer's array and `targetValue`; pathfinding programs run on the visualizer's grid, start and end; tree programs run on the visualizer's tree (`treeContext` from `useTreeTraversalVisualization`); graph programs run on the visualizer's graph (`graphContext` from `useGraphAlgorithmVisualization`, or from `useSearchingVisualization` for DFS / BFS-graph). Toolbar: **Reset** (back to the starter; the first click arms it as "Click again to reset" for 3s, the second resets, since it can't be undone) only; the Python tab is one click away. The workspace persists under `bayan-flow:blocks-workspace:v2:<algo>`. The Python tab is unchanged (editor, Run, Reset, test cases)
- Algorithm insight panel with history, intuition, facts, optional YouTube embed (`AlgorithmInsightPanel`, `InsightFloatingActionButton`)
- Pseudocode: localized strings and syntax highlighting inside `PythonCodePanel` (`pseudocodeHighlight.js`, `pseudocode/localize.js`) — not a separate overlay
- Auto-hiding color legend on visualizers (`AutoHidingLegend`)
- Complexity panel after completion; exported video includes a complexity segment
- Video export: horizontal/vertical orientation, MP4/H.264 via `@remotion/web-renderer`, progress modal, corner watermark, 1.5 s hook card, live operation counters, 2 s closing card (brand + `bayanflow.com/v`, a route that redirects to `/?utm_source=video_export&utm_medium=video`), export audio cues via `@remotion/media`; locked Pro options in the modal (race mode, code track, branding, export studio) link to `/pro?source=app` and fire `export_pro_option_clicked` (`option`)
- Landing page with hero, features, algorithm-type grid, GitHub repo badge (Octokit live stats)
- Product Journey page (`/journey`, formerly `/roadmap`) driven by `src/data/roadmapData.js`
- Learning path (`/learn`): Duolingo-style units from `src/constants/learningPath.js`, deep links into `/app`, a Big O lesson, progress in Supabase `learning_progress`
- Document title syncs with route/i18n (`DocumentTitle`)
- Side FABs: `FloatingActionButton` (code/pseudocode panel), `InsightFloatingActionButton` (insight panel)
- Feature gating: `SignInPromptModal` blocks Code Panel, Insight Panel, Video Export, Sound, and Fullscreen until the user signs in with Google
- Profile settings (signed-in): `/settings/profile` — edit `display_name`, toggle `avatar_preference` (`google` \| `generated`); `RequireAuth` guard; `profileService.updateProfile()`

## Auth and Supabase

- Supabase project: `bayan-flow` (`eu-central-1`); migrations in `supabase/migrations/`
- Client: `src/lib/supabaseClient.js` (anon key via `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` only)
- Services: `src/services/authService.js`, `src/services/profileService.js`, `src/services/entitlementService.js`, `src/services/accessService.js`, `src/services/waitlistService.js`, `src/services/favoritesService.js`, `src/services/notesService.js`, `src/services/ideasService.js`
- Hooks: `src/hooks/useFavorites.js`, `src/hooks/useNoteAutosave.js`, `src/hooks/useIdeasBoard.js`
- Constants: `src/constants/personalLearning.js` (favorite slot limits, idea credits, note length cap)
- Components: `src/components/FavoritesDropdown.jsx`, `src/components/AlgorithmNotesTab.jsx`, `src/components/NoteEditor.jsx` (lazy TipTap)
- Edge Functions (deployed via `deploy-supabase-functions.yml` after green CI):
  - `supabase/functions/before-signup/` — signup ban gate (fail-closed)
  - `supabase/functions/post-signup/` — post-signup side effects
  - `supabase/functions/platform-access/` — signed-in ban check (`accessService.checkPlatformAccess()`; fail-open on transport)
  - `supabase/functions/waitlist-welcome/` — Pro waitlist confirmation email via Resend (fail-open; invoked after client insert)
  - `supabase/functions/sync-contacts/` — JWT-authenticated Resend contact upsert + one-time Free welcome email on sign-in (fail-open; identity from JWT only; atomic claim on `profiles.welcome_email_sent_at`; Resend segment via `RESEND_SEGMENT_ID` or legacy `RESEND_AUDIENCE_ID`)
  - `supabase/functions/delete-account/` — self-service account deletion
- Shared email HTML: `supabase/functions/_shared/transactionalEmails.ts`
- **Not in 0.6.0:** LemonSqueezy webhook, subscriptions / usage_events / referrals / user_sessions tables (dropped via `20260720180000_drop_premature_saas_scaffolding.sql`); no viz-limit email, weekly digest, Pro nudge, or referral invite sends (Pro nudge + referral templates may exist in Resend as parked drafts for later)
- Analytics: `src/services/analytics.js`, `src/services/analyticsEvents.js` — PostHog SPA pageviews + growth events `waitlist_joined`, `upgrade_limit_hit`; surveys disabled in SDK. PostHog inits on mount via `PostHogProvider` (cookieless until consent, `setAnalyticsConsent()` on banner choice); `posthog-js` is a lazy `import()` after the DNT/GPC/env/localhost gates, and calls made before it loads are queued and flushed after consent is applied. Funnel events: `visualization_started` (once per run, `is_authenticated`), `upgrade_modal_viewed` (`trigger`), `sign_in_clicked` (`source`), `sign_in_completed` (`is_new_user`), `video_export_completed`, `video_shared` (`platform`), `export_pro_option_clicked` (`option`: `race` / `codeTrack` / `branding` / `studio`). Dev and prod share PostHog project 517091 — filter insights on `$host`
- Context: `src/contexts/AuthProvider.jsx`, `src/hooks/useAuth.js`
- Avatar resolution: `src/utils/resolveUserAvatar.js` (`resolveUserAvatar`, `resolveDisplayName`, DiceBear notionists style). DiceBear is lazy: `resolveUserAvatar` returns `src: ''` for generated avatars and `generateAvatarDataUri()` is async
- Components: `src/components/UserMenu.jsx`, `src/components/UserAvatar.jsx`, `src/components/RequireAuth.jsx`
- Page: `src/pages/ProfileSettingsPage.jsx`

### `public.profiles` schema

| Column                  | Client writable | Notes                                                                          |
| ----------------------- | --------------- | ------------------------------------------------------------------------------ |
| `id`                    | no              | PK, FK → `auth.users`                                                          |
| `email`                 | no              | Set by `handle_new_user` trigger                                               |
| `plan`                  | no              | `free` \| `pro`; service role / webhook only                                   |
| `provider`              | no              | Set on signup                                                                  |
| `created_at`            | no              |                                                                                |
| `display_name`          | yes             | Editable on profile settings page                                              |
| `avatar_url`            | no              | OAuth / trigger-populated HTTPS URL                                            |
| `avatar_preference`     | yes             | `google` (default) \| `generated`                                              |
| `welcome_email_sent_at` | no              | Set atomically by `sync-contacts` when claiming the one-time welcome send      |
| `is_admin`              | no              | Ideas board moderator; flipped by hand in the dashboard (never in a migration) |

Future (post-0.6.0, not shipped): `username` (unique, set-once RLS), public `/u/:username` route; any referral/billing columns — new migrations then, not restore of dropped scaffolding. Through 0.6.0 Pro remains waitlist-only.

### Personal learning tables

| Table                 | PK                                   | Client access                     |
| --------------------- | ------------------------------------ | --------------------------------- |
| `favorite_algorithms` | `(user_id, category, algorithm_key)` | SELECT / INSERT / DELETE own rows |
| `algorithm_notes`     | `(user_id, category, algorithm_key)` | SELECT / INSERT / UPDATE own rows |

Migration: `supabase/migrations/*_personal_learning_favorites_notes.sql`. Free tier: 20 favorite slots (`getFavoriteSlotLimit` in `entitlementService.js`); notes unlimited per algorithm with HTML sanitization (`noteHtmlSanitizer.js`).

### `public.waitlist` (Pro demand validation)

| Column       | Client writable | Notes                                         |
| ------------ | --------------- | --------------------------------------------- |
| `id`         | no              | PK                                            |
| `user_id`    | yes (on insert) | Nullable; FK → `profiles` when signed in      |
| `email`      | yes (on insert) | Unique, normalized lowercase in service layer |
| `source`     | yes (on insert) | `landing` \| `app` \| `direct`                |
| `created_at` | no              |                                               |

Insert-only RLS for `anon` + `authenticated`; no client SELECT. Public count via `waitlist_public_count()` RPC. Welcome email via `waitlist-welcome` edge function (Resend).

Migrations: `20260710140000_pro_waitlist.sql`, `20260710150000_pro_waitlist_attribution.sql` (if base table applied without attribution columns), `20260710160000_drop_waitlist_pitch_variant.sql`.

### Ideas board (`public.ideas`, `public.idea_votes`)

Migrations: `supabase/migrations/20261201120000_ideas_board.sql` (rollback SQL in its PR), `20261202130000_ideas_is_pro.sql`. DB tests: `supabase/tests/ideas.test.sql` (pgTAP; run on a local stack with `supabase test db`, never on the shared project).

| Table        | PK                   | Client access                                                                                                                          |
| ------------ | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `ideas`      | `id`                 | SELECT: anon published only; authenticated published + own + all for admins. INSERT `(title, body, status, is_pro)`; UPDATE admin only |
| `idea_votes` | `(idea_id, user_id)` | SELECT / INSERT / DELETE own rows; INSERT only on published ideas                                                                      |

- Statuses: published = `considering` / `planned` / `in_progress` / `shipped`; private = `pending` / `rejected` / `auto_rejected` / `merged` (author + admins only). Seeded ideas carry `pro_key` and render `pro.features.<key>` translations
- `is_pro` (Free/Pro plan per idea): the suggester proposes it on insert, admins change it (Queue before approving, Board tab after); seeded ideas are `true`; published Pro ideas show a "Pro plan" chip
- `ideas_before_insert` (trigger): forces `author_id = auth.uid()`, title 8–80 / body 15–500, runs `idea_moderation_rule()` (`auto_rejected` + `moderation_rule`, never blocks); admins inserting a non-`pending` status publish directly (no author, no credit)
- `ideas_after_insert` (trigger): monthly credit (calendar month, UTC) — Free 1, Pro 10 by `profiles.plan`; auto-rejected suggestions count; AFTER so bulk inserts are counted
- `ideas_before_update` (trigger): approve (`pending` → published) adds the author's vote; merge adds it to `merged_into` (must be published)
- RPCs: `idea_vote_totals()` (counts + Pro counts only, anon + authenticated), `admin_idea_authors()` (name + plan, empty unless admin), `is_admin()` (the only admin gate in RLS)
- Writes also require `is_active_profile()` (banned users can't suggest or vote)
- Client: `ideasService.js` → `useIdeasBoard.js` (refetch on open, optimistic votes with rollback, admins load on mount for the tab badge) → `IdeasPanel.jsx` (opened from the "Feature ideas" pill in `Header` on desktop, the ✦ button in `ControlPanel` on phones; the panel reports the admin pending count via `onPendingCountChange`); anonymous sign-in bar opens `openGatedFeature('ideas')`
- Moderation parity: `src/utils/ideaModeration.js` (client copy) ↔ `idea_moderation_rule()`; shared cases in `src/utils/ideaModeration.cases.json`; `ideaModeration.sqlParity.test.js` diffs the word lists and checks every case is in the pgTAP file
- Analytics: `ideas_panel_opened` (`signed_in`), `idea_suggested` (`verdict`, `rule`), `idea_voted` (`action`)

### RLS and column grants

- `profiles_select_own` — `SELECT` where `auth.uid() = id`
- `profiles_update_own` — `UPDATE` where `auth.uid() = id`
- `REVOKE UPDATE` on table for `authenticated`; `GRANT UPDATE (display_name, avatar_preference)` only

### Profile service API

- `getProfile(userId)` → `{ display_name, avatar_url, avatar_preference, plan, email, is_banned, is_admin }` or null (`AuthProvider` exposes `profile.isAdmin`, cosmetic only)
- `updateProfile(userId, { displayName, avatarPreference })` — trims display name; validates `avatarPreference`; never touches `plan`, `avatar_url`, etc.

### Profile-related tests

- `pnpm vitest run src/services/profileService.test.js`
- `pnpm vitest run src/services/favoritesService.test.js src/services/notesService.test.js`
- `pnpm vitest run src/hooks/useFavorites.test.js src/hooks/useNoteAutosave.test.js`
- `pnpm vitest run src/components/FavoritesDropdown.test.jsx src/components/AlgorithmNotesTab.test.jsx`
- `pnpm vitest run src/pages/ProfileSettingsPage.test.jsx`
- `pnpm vitest run src/services/ideasService.test.js src/components/IdeasPanel.test.jsx src/utils/ideaModeration.test.js src/utils/ideaModeration.sqlParity.test.js`
- `pnpm vitest run src/contexts/AuthProvider.test.jsx src/utils/resolveUserAvatar.test.js src/components/UserMenu.test.jsx`

## Architecture Map

### App entry and providers

- `src/main.jsx` — router, `ThemeProvider`, RTL init
- `src/contexts/ThemeContext.jsx`, `src/contexts/ThemeContextDefinition.js`
- `src/i18n/index.js` — three locales, browser language detection, `localStorage` cache; only `en` (the fallback) is bundled, `fr`/`ar` load through an inline `import()` backend, and `main.jsx` renders after `i18nReady` (via `.then()`, not top-level `await`, which would split the entry into dozens of chunks). Tests preload `fr`/`ar` in `src/test/setup.js`

### Pages

- `src/pages/LandingPage.jsx` — served through `LandingRoute` in `src/AppRoutes.jsx`: returning signed-in visitors (`hasStoredSession()` + hydrated auth) go to `/app` on a fresh visit
- `src/AppRoutes.jsx` wraps every route in `ErrorBoundary` (reset on path change) with a localized `RouteErrorFallback` (Reload / Back to Home), so a crashing page or a failed lazy chunk never blanks the app
- `src/pages/VisualizerApp.jsx` — main visualizer shell and top-level state
- `src/pages/Roadmap.jsx` — Product Journey, served at `/journey`
- `src/pages/LearnPage.jsx` — learning path; `src/components/learn/` (`PathNode`, `BigOLesson`, `learnHelpers`), `src/hooks/useLearningProgress.js`, `src/services/learningPathService.js`
- `src/pages/ProComingSoonPage.jsx` — Pro waitlist teaser + email capture (`/pro`)
- `src/pages/ProfileSettingsPage.jsx` — signed-in display name + avatar preference

### Category registry and runtime wiring

- `src/registry/categoryConfig.js`
- `src/config/algorithmConfig.js`
- `src/config/settingsConfig.js`
- `src/hooks/useCategoryVisualizations.js`
- `src/registry/visualizerRegistry.js`
- `src/registry/extraVisualizerProps.js`
- `src/registry/videoSceneRegistry.jsx`
- `src/registry/complexityDatasetRegistry.js`

### Category hooks

- `src/hooks/useSortingVisualization.js`
- `src/hooks/usePathfindingVisualization.js`
- `src/hooks/useSearchingVisualization.js`
- `src/hooks/useTreeTraversalVisualization.js`
- `src/hooks/useGraphAlgorithmVisualization.js`
- `src/hooks/useDynamicProgrammingVisualization.js`

### Shared hooks

- `src/hooks/useVisualization.js` — shared step playback, sound emission, completion timing
- `src/hooks/usePythonExecution.js` — Pyodide worker lifecycle
- `src/hooks/useFullScreen.js`
- `src/hooks/useSwipe.js` — touch swipe for manual stepping
- `src/hooks/useTheme.js`

### Main UI surfaces (visualizer)

- `src/components/Header.jsx`, `src/components/Footer.jsx`
- `src/components/SettingsPanel.jsx` — category tabs, size controls, speed, export orientation
- `src/components/ControlPanel.jsx` — play/pause, step, reset, shuffle, sort order, sound toggle
- `src/components/AlgorithmDropdown.jsx`, `src/components/GraphScenarioDropdown.jsx`
- `src/components/ComplexityPanel.jsx`
- `src/components/FloatingActionButton.jsx`, `src/components/InsightFloatingActionButton.jsx`
- `src/components/PythonCodePanel.jsx` (lazy), `src/components/AlgorithmInsightPanel.jsx` (lazy)
- `src/components/ExportProgressModal.jsx`
- `src/components/OutputConsole.jsx`, `src/components/TestCasesPanel.jsx`
- `src/components/AutoHidingLegend.jsx`, `src/components/SwipeTutorial.jsx`
- `src/components/SignInPromptModal.jsx`
- `src/components/IdeasPanel.jsx` — Ideas board side panel / phone sheet (user + admin views)
- `src/components/ProWaitlistBanner.jsx` — dismissible Pro waitlist CTA (landing + app)
- `src/components/LanguageSwitcher.jsx`, `src/components/ThemeToggle.jsx`, `src/components/DocumentTitle.jsx`
- `src/components/GitHubRepoBadge.jsx`

### Landing and roadmap components

- `src/components/landing/` — `Hero`, `HeroVisualizerDemo`, `AlgorithmTypes`, `Features`, `ProPreview`, `ClaritySection`, `FAQ`, `FinalCTA`, `TechPattern`, `SocialProofStrip` (toggle `SHOW_LANDING_SOCIAL_PROOF`), `landingCounts` (registry-derived counts for copy)
- `src/components/roadmap/` — `RoadmapHero`, `Timeline`, `TimelineItem`
- `src/components/ui/` — shared `Button`, `Container`, `Section`

### Visualizers

- `src/components/ArrayVisualizer.jsx` — renders `ArrayBarChart.jsx` (bar view, default) or `ArrayBox.jsx` (numbered box view)
  - Array view (`ARRAY_VIEWS.BARS | BOXES`) is a per-browser preference (`bayan-flow:array-view`), toggled in `ControlPanel` for sorting + array searching, available to every tier
  - Element identity: `withElementIds()` in `src/utils/elementIds.js` adds `ids` to each sorting step (`useSortingVisualization`); bars are keyed by id so swaps slide and overwrites resize in place. Never key bars by value
  - Array row is always `dir="ltr"` (index 0 on the left), including Arabic, matching the export
  - Export parity: `arrayView` flows `exportVideo` → `inputProps` → `SortingScene` (bars interpolate slot/height from `step.ids`)
- `src/components/GridVisualizer.jsx`, `src/components/GridCell.jsx`
- `src/components/SearchingCategoryVisualizer.jsx`
- `src/components/GraphVisualizer.jsx`
- `src/components/TreeVisualizer.jsx`
- `src/components/GraphAlgorithmCategoryVisualizer.jsx`
- `src/components/GraphAlgorithmMatrixVisualizer.jsx` — shared matrix/table renderer (`cornerLabel`, optional `legendItems`; cell colours in `src/utils/matrixCellStyles.js`)
- `src/components/DynamicProgrammingVisualizer.jsx` — DP tables through the matrix renderer

### Video export

- `src/video/useVideoExporter.js`, `src/video/AlgorithmVideo.jsx`
- Scenes: `IntroScene` (hook card), `SortingScene`, `PathfindingScene`, `SearchingVideoScene`, `GraphSearchingScene`, `TreeTraversalScene`, `GraphAlgorithmVideoScene`, `GraphAlgorithmScene`, `GraphAlgorithmMatrixScene`, `ComplexityScene`, `EndCardScene` (closing card + `CounterPills`)
- `src/video/buildExportCounters.js` — running operation totals per step, counted from `getSoundEventsForStep()` (compare, swap, visit, edgeConsider, matrixUpdate, patternShift); computed once in `useVideoExporter` and passed as `inputProps.counters`
- `src/video/VideoWatermarkOverlay.jsx`
- `src/video/exportLanguage.js`, `src/video/videoExportTheme.js`, `src/video/constants.js`
- `src/video/audio/buildExportSoundCues.js`, `src/video/audio/exportAudioAssets.js`, `src/video/audio/mixExportAudio.js`
- Static export SFX: `public/video-export/sfx/` — 20 pre-rendered WAV files (regenerated via `pnpm run generate:export-sfx`)

### Python and pseudocode

- `src/hooks/usePythonExecution.js` — also `runVisualization` / `warmUp` / `vizResult` for block programs
- `src/workers/pyodide.worker.js` — `run-viz` message → `viz-steps`
- `src/workers/blocksTracer.js` — Python `__bf` tracer source + caps (25k events, 1M loop ticks), sent with each `run-viz`; `__bf_run(code, fn_name, input, target, …)` returns `finalArray` (sorts) or `result` index (searches)
- `src/blocks/` — `definitions.js` (custom blocks + i18n messages; `bf_call` / `bf_call_value` are JS blocks whose arity lives in `extraState.args`, no mutator UI), `generators.js` (display vs exec Python, line↔block map; helper hats `bf_define_helper` are emitted before the main function), `starters/` (`builders.js` JSON helpers, `sorting.js`, `searching.js`, `pathfinding.js`, `tree.js`, `index.js` with `getBlocksStarter` + `toolboxFor`, which derives each flyout from the blocks its program uses; no Blockly import), `programSteps.js` (`buildProgramSteps` for sorts, `buildSearchProgramSteps` for searches → `withElementIds` steps; `buildPathProgramSteps` for paths → grid steps; `treeToDict` + `buildTreeProgramSteps` for traversals → tree steps). Hats: `bf_define_sort` / `bf_define_search` / `bf_define_path` / `bf_define_tree` carry the whole signature in one `NAME` label (`bubble_sort(arr)`; a second field would render a gap before the parentheses). The generator takes the name before `(`; a missing `NAME` means `bubble_sort(arr)`, for workspaces saved before phase 2
- `src/components/BlocksWorkspace.jsx` — lazy Blockly injection (RTL, theme, collapsible toolbox in the stacked layout); no trash can and no zooming (no buttons, wheel or pinch; the wheel scrolls); starters are tidied (`cleanUp`) and every load is fit to the view (`zoomToFit`, capped at 100%); Blockly messages load through `src/blocks/blocklyLocales.js` (falls back to English; if English fails too the workspace shows a retry)
- `src/algorithms/python/**`, `src/algorithms/python/index.js`, `src/algorithms/python/testCases.js`
- `src/algorithms/pseudocode/**` — `strings.en.js`, `strings.fr.js`, `strings.ar.js`, `localize.js`, `index.js`

### Audio

- `src/utils/soundEvents.js` — semantic event derivation (`SOUND_EVENT_KINDS`)
- `src/utils/soundManager.js` — Tone.js playback singleton
- `src/utils/soundFrequencies.js`, `src/utils/toneInstrumentPresets.js`
- `src/utils/masterChain.js` — shared effects bus (gain → filter → compressor → reverb)
- `src/utils/categoryPalettes.js` — per-category instrument and chord mappings
- `src/utils/scaleQuantizer.js` — pentatonic note selection for melodic cues

### Utility generators and helpers

- `src/utils/arrayHelpers.js`, `src/utils/gridHelpers.js`, `src/utils/treeGenerators.js`
- `src/utils/graphSearchGenerators.js`, `src/utils/graphAlgorithmGenerators.js`, `src/utils/graphTestScenarios.js`
- `src/utils/graphMatrixLayout.js`, `src/utils/dStarLiteHelpers.js`, `src/utils/PriorityQueue.js`
- `src/utils/resolveStepDescription.js`, `src/utils/pseudocodeHighlight.js`
- `src/utils/rtlManager.js`, `src/utils/algorithmTranslations.js`
- `src/utils/deployContext.js` — `isProductionMainBranch()` from `VITE_GIT_BRANCH`
- `src/utils/formatGitHubCount.js`

### Data

- `src/data/roadmapData.js`

### Test infrastructure

- `src/test/setup.js` — global Vitest setup (i18n init, constants/Tone/soundManager/framer-motion mocks)
- `src/test/testUtils.jsx` — `renderWithI18n()` helper
- `src/test/framerMotionMock.jsx` — shared Framer Motion test double

### Public static assets

- `public/manifest.json`, `public/sitemap.xml`, `public/robots.txt`, `public/logo.svg`
- `public/_headers` — security headers, cache rules, and `workers.dev` noindex for Cloudflare Workers static assets
- `public/ui/sfx/` — interactive UI one-shot sounds (e.g. theme toggle); loaded via Web Audio in `src/utils/themeSwitchSound.js`
- `public/video-export/sfx/` — 20 pre-rendered Remotion export WAV files (see Export sound contract)
- `public/blockly-media/` — Blockly sprites/cursors vendored from `blockly@13.4.0` (no `.mp3`), plus Blockly's Apache-2.0 `LICENSE`; referenced via `media: '/blockly-media/'`

### Build, CI, and repo config

- `vite.config.js`, `vitest.config.js` (`@/` alias, jsdom, sequential forks for memory)
- `eslint.config.js`, `wrangler.jsonc`, `codecov.yml`
- `scripts/render-tone-export-sfx.mjs` — Playwright + Tone.Offline WAV generation
- `.github/workflows/ci.yml`, `deploy-cloudflare.yml`, `deploy-supabase-functions.yml`, `preview-cloudflare.yml`, `ensure-pr-source-develop.yml`, `release.yml`, `stale.yml`, `semgrep.yml`, `.github/labeler.yml`

## Runtime Pattern

- `VisualizerApp` owns top-level UI state:
  - active category (`algorithmType`)
  - selected algorithm per category (`selectedAlgorithms`)
  - size state: `arraySize`, `gridSize`, `searchGraphNodeCount`, `treeNodeCount`, `graphNodeCount`
  - graph scenario selection for graph algorithms
  - sorting order (`SORT_ORDERS`)
  - speed, playback mode (`VISUALIZATION_MODES`), sound preference, full-screen state
  - export flow, lazy panel visibility (`PythonCodePanel`, `AlgorithmInsightPanel`)
  - gated feature state (`gatedFeature`, `pendingFeatureRef`) for sign-in gating
- All category hooks are called unconditionally in `VisualizerApp` to preserve React Rules of Hooks.
- `CATEGORY_CONFIG` is the central registry for:
  - default algorithm
  - translation prefix and tab label
  - icon (Phosphor)
  - `sizeBinding`: `array` | `grid` | `tree` | `graph`
  - algorithm lookup and data generation
  - feature flags (e.g. `hasDataRefresh`)
  - size control metadata (slider vs preset buttons)
  - grouped dropdown definitions (`groupDefs`)
  - complexity dataset key
- `useAlgorithmConfig()` derives translated dropdown data from `CATEGORY_CONFIG`.
- Each category hook computes steps and runtime state; `useCategoryVisualizations()` exposes them as a map keyed by `ALGORITHM_TYPES`.
- `VISUALIZER_REGISTRY` selects the interactive renderer.
- `getExtraVisualizerProps()` centralizes category-specific props for visualizer components.
- `VIDEO_SCENE_RENDERERS` selects the Remotion scene.
- `COMPLEXITY_DATASETS` must stay aligned with `CATEGORY_CONFIG[category].complexityDataset`.
- Visualization sound is emitted from the shared playback layer through `getSoundEventsForStep()`, not from category-specific UI controls.

## Category-Specific Contracts

### Searching Substrate Contract

- Source of truth: `src/registry/searchingSubstrate.js`
- Array search algorithms use `ArrayVisualizer` through `SearchingCategoryVisualizer`.
- Node-link graph search algorithms use `GraphVisualizer` through `SearchingCategoryVisualizer`.
- Do not special-case searching substrate in unrelated components; branch through `getSearchingSubstrate()` / `isNodeLinkSearchingAlgorithm()`.
- Node-link searching uses `DEFAULT_SEARCH_GRAPH_NODE_COUNT` (12) and `SEARCH_GRAPH_NODE_COUNT` (slider 5–24), separate from pathfinding grid size and graph-algorithm node count.
- Searching video export routes array-shaped steps to `SortingScene` and node-link shaped steps to `GraphSearchingScene` via `SearchingVideoScene`.

### Graph Algorithm Contract

- Registry: `src/registry/graphAlgorithmRegistry.js`
- Representations:
  - `GRAPH_REPRESENTATIONS.NODE_LINK`
  - `GRAPH_REPRESENTATIONS.MATRIX`
- Profiles (`GRAPH_ALGORITHM_PROFILES`): directed/weighted flags, representation, scenario support, deterministic input generation via `createInput()`
- Groups (`GRAPH_ALGORITHM_GROUPS`): topological ordering, MST, SCC, shortest paths
- Input shape for node-link graph algorithms:
  - `{ nodes, edges, adjacency, directed, weighted }`
- Step shape for node-link graph algorithms:
  - `{ nodes, edges, nodeStates, edgeStates, stackOrder, outputOrder, graphArtifacts, description, representation, directed, weighted }`
- Step shape for matrix graph algorithms:
  - `{ matrix, description, representation, directed, weighted, graphArtifacts }`
- `matrix` shape:
  - `{ rowLabels, columnLabels, cells, cellStates }`
- Floyd-Warshall is the matrix-path exception and has a smaller max node-count range (`max: 6`).
- Preset scenarios are fixed datasets in `graphTestScenarios.js`. When a scenario is selected, UI must not imply that `graphNodeCount` still changes the active graph (`GraphScenarioDropdown`).

### Dynamic Programming Contract

- Algorithms live in `src/algorithms/dynamicProgramming/` (steps fn + `*Pure`); `createDynamicProgrammingInput(key, size)` maps the size preset to the algorithm's input.
- `sizeBinding: 'dp'` with `dpSize` in `VisualizerApp`: named presets `DP_SIZES` (`small` / `medium` / `large`, default `medium`), rendered as labelled buttons (`sizeControl.optionLabelPrefix`). Each algorithm maps presets to its readable limit (Fibonacci n = 6 / 9 / 12; Coin Change amount 8 / 14 / 20; LCS and Edit Distance strings 4×5 / 6×6 / 8×8 over `ABCD`, both from `createLcsInput`; 0/1 Knapsack 3 / 4 / 6 items with W = 5 / 7 / 8, weights 1..⌈W/2⌉+1 and values 1..9; W stops at 8 so the two-digit table stays readable at 390px; LIS n = 6 / 9 / 12 values in 1..20).
- Step shape: `{ matrix: { rowLabels, columnLabels, cells, cellStates }, description, graphArtifacts: { badges } }`, the same `matrix` shape as Floyd-Warshall. Cell states: `default`, `current` (cell being written), `dependency` (cells it reads), `updated` (just written), `path` (answer / backtrack).
- Interactive: `DynamicProgrammingVisualizer` → `GraphAlgorithmMatrixVisualizer` (corner `matrix.cornerLabel ?? 'i'`, legend); below 640px, tables of 1–2 rows wider than 7 columns wrap into 7-column chunks under an index row (`wrapTableRow`). LIS is a 2-row strip (`a[i]` above `dp[i]`) whose highlights cover both rows of a column; its backtrack steps to the nearest earlier column with dp one smaller and a smaller value. Export: `GraphAlgorithmMatrixScene` (prefers `matrix.cornerLabel` over its `cornerLabel` prop). 2D tables (LCS, Edit Distance) put the strings on the axes with `cornerLabel: 'a \\ b'` and backtrack with `path` cells (Edit Distance adds a `script` badge: `A` keep, `A→B` substitute, `−A` delete, `+B` insert); 0/1 Knapsack puts items on the rows and capacities 0..W on the columns (`cornerLabel: 'i \\ w'`), shows `w`, `v` and `W` as badges, reads skip (above) and take (above, weight to the left) as `dependency`, and backtracks to an `items = {…}` badge; backtrack steps carry no `updated` cell so they play `matrixConsider`. The table frame is `dir="ltr"` in Arabic.
- Sound: `dependency` / `current` → `matrixConsider`, `updated` → `matrixUpdate`, final `path` step → `complete` (no new WAVs).
- `hasDataRefresh` is a function of the key: false only for `FIXED_INPUT_DP_ALGORITHMS` (Fibonacci); Coin Change, LCS, Edit Distance, 0/1 Knapsack and LIS draw a new random input.

### String Algorithms Contract

- Algorithms live in `src/algorithms/stringAlgorithms/` (steps fn + `*Pure`); `createStringInput(key, size, rng)` draws a text over `ABC` with a bordered pattern planted once or twice (at least one match); for `rabinKarp` it retries (≤30 draws, same `rng`) until the text has 1–2 false hash matches.
- `sizeBinding: 'string'` with `stringSize` in `VisualizerApp`: presets `STRING_SIZES` (`small` / `medium` / `large`, default `medium`) map to text 12 / 18 / 24 and pattern 3 / 4 / 5.
- Step shape: `{ strip: { phase, labels?, text, textStates, pattern, patternStates, offset, helper: { label, values, states, align? }, pointers: [{ id, row: 'text' | 'pattern', index }] }, description, graphArtifacts: { badges } }`. `offset` is the text index under `pattern[0]`; `helper.align: 'text'` pins the helper row to the top row (KMP's LPS phase), otherwise it slides with the pattern. Cell states: `default`, `comparing`, `match`, `mismatch`, `found`, `collision` (Rabin-Karp false hash match), `dependency` (Boyer-Moore: the text character looked up and its last copy in the pattern after the jump), `dim`; helper cells `current`, `dependency`, `updated`. The legend is per algorithm (`getCharStripLegendStates`).
- KMP runs two phases: `preprocess` (top row = pattern, sliding row = its prefix at `i − len`, LPS filled in place) then `search`.
- Rabin-Karp hashes with A = 1, B = 2, C = 3 in base 10 mod 13 (`RABIN_KARP_BASE` / `RABIN_KARP_MOD`, same in `rabin_karp_search.py`), so a hash is the window read as digits, mod 13. Its helper row is `hash`, `align: 'text'`, one cell per window (`null` until rolled); the current window's cell is `current` (hash differs, skip) or `match` (equal, check characters), and lasting marks are `found` / `collision`. `hash(P)` and `matches` are badges.
- Boyer-Moore (bad character rule only; the good-suffix rule is insight copy) compares each window right to left. Its helper row is `last`, `align: 'text'`, `null` until read: on a mismatch at text index `i` (or at `s + m` after a match) the cell under `i` gets `last[T[i]]` (−1 when the pattern lacks it) in state `dependency`, and the step is drawn at the new offset. Shifts: `max(1, j − last[c])` on a mismatch, `m − last[T[s + m]]` after a match (1 at the text's end), the same in `boyer_moore_search.py` and the Blocks starter. The whole table is the `last: A=… B=… C=…` badge. It uses the shared generator: about 9 in 10 inputs contain a jump of 3 or more.
- Z algorithm runs on one top row, `S = pattern + '$' + text` (`labels: { text: 'S', pattern: 'P$' }`); the sliding row is S's prefix (`pattern + '$'`) at `offset = i`, so each comparison `S[i + k]` vs `S[k]` lines up and `$` stays `dim`. Its helper row is the Z array, `align: 'text'` (`Z[0]` stays `null`): a write is `updated`, a value copied inside the Z-box marks the source `Z[i − L]` and the target `dependency`. The box shows as `L` / `R` text pointers (pointers on one cell share a label, `i` first so the window follows it) and a `Z-box = [L, R]` badge. `Z[i] = m` past the separator is a match at text index `i − m − 1`; that step sets `soundEvent: targetFound` because the `$` cell keeps the pattern row from being all `found`. The Blocks program builds `s` by appending and keeps the run in `length`, so the strip sees `s` read pairs, `z[i − left]` copy reads and one `z[i]` write per position (`buildZProgramSteps`).
- Aho-Corasick takes several patterns: `createStringInput('ahoCorasick', size, rng)` returns `{ text, patterns }` (text 12 / 16 / 20, 2 / 3 / 4 distinct patterns of 2–3 characters, up to 4 on large), cut from one bordered seed so failure links often point past the root, each planted in its own slot so all occur. Steps add `trie: { nodes: [{ id, x, y, label, terminal? }], edges: [{ from, to, kind: 'child' | 'fail', state? }], nodeStates }` (positions from `layoutTree` on the full trie, so nodes never move; node label = its edge character, root `ε`; node states reuse the strip palette: `current`, `match` (path from the root), `dependency` (failure target), `found`). Three phases: `build` (top row = the pattern being inserted, labelled `P1..`), `fail` (BFS; top row = the node's string, bottom row = its failure target under the shared suffix), `search` (bottom row = the current node's string ending at the last text index read, so following a failure link shrinks it and slides it right; helper row `out`, `align: 'text'`, counts matches ending at each index). Matches are `[start, patternIndex]` sorted by start then pattern (`ahoCorasickPure`, `aho_corasick_search.py`). Sounds are explicit `soundEvent`s: `compare` (insert, goto, no edge), `patternShift` (failure link set or followed), `targetFound` (each output, output links included).
- Render: `CharStripSvg` (one SVG body) inside `StringAlgorithmVisualizer` (framer-motion slide) and `StringAlgorithmScene` (Remotion, slides over the first 30% of a step). `charStripLayout.js` shows a window of the text when cells would drop below `minCell` (phones). The strip is `dir="ltr"`; generated text is Latin only (Arabic glyphs can't be split into cells). A step with `trie` adds `TrieSvg` under the strip in the same SVG (taller viewBox interactively; strip height 250 in the export): child edges solid, failure links dashed curves with arrowheads (links to the root faint, the active one in the accent colour), a double ring on nodes where a pattern ends.
- Sound is derived from strip states in `soundEvents.js`: helper `dependency` (a jump) → `patternShift` (`patternShift.wav`; regenerating rewrites every WAV with tiny non-deterministic differences, so commit only the new file), helper `updated` → `matrixUpdate`, `collision` on the pattern row → `hashCollision` (`hashCollision.wav`), helper `current` (Rabin-Karp skip) → `patternShift`, compared cell → `compare` (pitch rises with the matched prefix), helper `match` without a pointer (equal hashes) → `compare`, all-`found` pattern → `targetFound`, final step → `complete` / `noResult`.

### Pathfinding Contract

- Pathfinding algorithms operate on grid steps and are rendered by `GridVisualizer` / `PathfindingScene`.
- `CATEGORY_CONFIG[PATHFINDING].generateData()` creates an empty grid template; randomized start/end and walls are owned by `usePathfindingVisualization`.
- `gridSize` uses named presets from `GRID_SIZES`, not the array-size slider.

### Tree Traversal Contract

- Tree traversal data comes from `generateTreeForTraversal()`.
- `sizeBinding: 'tree'` with `treeNodeCount` (default 15, slider 3–31).
- Visual state includes nodes, edges, node states, visit order, optional queue order, and optional level scan direction.
- Keep tree generator and traversal tests aligned when changing node shape or traversal ordering.

## User-Facing Surface

- Locales:
  - `src/i18n/locales/en/translation.json`
  - `src/i18n/locales/fr/translation.json`
  - `src/i18n/locales/ar/translation.json`
- Pseudocode strings:
  - `src/algorithms/pseudocode/strings.en.js`
  - `src/algorithms/pseudocode/strings.fr.js`
  - `src/algorithms/pseudocode/strings.ar.js`
- Python snippets:
  - `src/algorithms/python/*.py`
  - `src/algorithms/python/index.js`
  - `src/algorithms/python/testCases.js`
- `featureGate` i18n namespace: feature labels and sign-in prompt strings in all three locale files
- Insight copy: `insight_panel.algorithms.<key>.*` keys in all three locale files; metadata in `algorithmKnowledge.js`
- User-facing category labels are reused in multiple places. If you rename one, audit:
  - all locale files
  - pseudocode strings if algorithm names/descriptions change
  - `src/registry/videoSceneRegistry.jsx`
  - landing/roadmap/README/docs copy that mentions the category by name
  - export title fallbacks and complexity labels
- Arabic is RTL. Check layout direction-sensitive changes in both app UI and Remotion export.

## Visualizer UX Rules

- Preserve the registry-driven architecture. Prefer extending config/registry files over adding special-case branches in `VisualizerApp`.
- Completion UX should preserve the final visualization state briefly before showing `ComplexityPanel`.
- Graph algorithm parity must cover both:
  - interactive visualization
  - Remotion export
- Floyd-Warshall must remain aligned across:
  - `GraphAlgorithmCategoryVisualizer`
  - `GraphAlgorithmVideoScene`
  - `GraphAlgorithmMatrixScene`
  - `GraphAlgorithmMatrixVisualizer`
- The shared regenerate action is category-neutral and should stay described as input regeneration, not array regeneration.
- The shared control uses `Generate New Input` copy and a refresh-style icon because the same action regenerates arrays, grids, trees, and graphs depending on the active category.
- Sorting is the only category with sort-order controls.
- Full-screen mode uses the same `ControlPanel` and visualizer registry as normal mode.
- Lazy panels (`PythonCodePanel`, `AlgorithmInsightPanel`) must remain optional overlays and should not block the main visualization path.
- Blocks mode contracts:
  - Blocks are the source of truth; Python is generated one way (shown read-only beside the blocks). The Python tab keeps the reference `.py`.
  - Steps come from the generator's exec pass (`__bf.gt/lt/ge/le/cmp_target/swap/get/set/shuffle/is_sorted/tick` calls carrying block ids), never from tracing arbitrary Python. Only operations on `arr` are traced (compare, swap, read, write, shuffle, sorted check); helper lists (`[0] * n`, buckets, slices) are plain Python, matching the JS visualizations, which only show `arr`. Search steps come from target compares only (reads in formulas are skipped). Display code stays clean (no `global`, no `= None`); `arr`, `target`, `grid`, `start`, `end`, `heapq` and helper names are reserved so learner variables can't shadow them.
  - Path programs (`bf_define_path`, `def name(grid, start, end)` → path as a list of `(row, col)` cells, `[]` when the end is reached) trace only the frontier and costs: `__bf.push` / `push_priority` / `relax` → `open` (OPEN), `pop` / `pop_min` → `visit` (CLOSED), `pop_last` → `leave` (CLOSED, IDA*'s backtrack). Events carry `cell`, not an array copy. Parent maps, visited sets and the returned path are plain Python. `neighbors`, `walkable` and `manhattan` are untraced helpers emitted via `provideFunction_` (not reserved, or they'd be renamed `neighbors2`). Helper calls in path programs pass every argument (`build_path(parent, cell)`); sort/search helper calls get `arr` prepended. Verdict: a returned list is solved when it runs start → end through free cells, each 4-adjacent to the previous (`isValidGridPath`); a valid path longer than the BFS shortest (`shortestPathLength`) still passes but the final step and the output say so (`blocksPathLonger`, `run_path_longer`; expected for greedy search). The grid has no walls in the app yet: JPS skips forced-neighbour checks and D* Lite plans once (both marked `shortcut:` in `starters/pathfinding.js`); add those when walls can be drawn.
  - Tree programs (`bf_define_tree`, `def name(root)` → node values in visit order, returned with an explicit `return result`) take the tree as nested dicts `{"value", "left", "right"}` (`treeToDict`); node values are unique (1..n), so a value names a node. Traced: `bf_visit` (`result.append(node["value"])`) → `output` (VISITING then VISITED, like the JS traversals); `push` / `pop` / `pop_last` on nodes → `open` / `visit` / `leave` events carrying the node value in `cell`, mirrored as the queue strip (hidden once `pop_last` shows the list is a stack; the starting `[root]` literal is untraced); `bf_set_child` → `thread` / `unthread` (extra `{from, to}` edge, Morris). Compare nodes with `bf_is` (`is` / `is not`): `==` on a threaded Morris tree recurses forever. `root` is reserved. Pre/in/post-order starters are recursive (`walk(node, result)` helper, like the `.py` references); level-order and zigzag use a queue. Verdict: solved when the returned list equals `pureTreeTraversalAlgorithms[algo]` mapped to values; otherwise the final step and the output show both orders (`blocksTreeWrongOrder`, `run_tree_wrong_order`). A right order that leaves Morris threads in the tree also fails (`blocksTreeThreadsLeft`, `run_tree_threads_left`): without the unthread, Morris still visits in order but corrupts the tree. Zigzag's scan-direction badge is derived, not traced: each level's direction comes from the layout `x` of its first two visits (a one-node level alternates by depth).
  - Graph programs (`bf_define_graph`, one kind for DFS / BFS-graph and the 7 Graph algorithms; the hat's `NAME` label is the whole signature and is emitted verbatim) see nodes by their **labels** (`A, B, …`; the id when labels repeat), via `graphToArgs` per family: `[graph, start, goal]` for DFS / BFS-graph, `[nodes, edges]` (edges as `[from, to, weight]`) for Kruskal, Prim and Floyd-Warshall, `[graph]` (node → neighbours, id order) otherwise. `graph`, `nodes`, `edges` and `goal` are reserved. Traced: `bf_for_neighbor` (`for v in graph[node]` / `reversed(...)`) and `bf_for_edge` → `edge` events (edge active, then visited, or rejected for a spanning-tree edge that is never selected); `push` / `pop` / `bf_pop_top` (`stack.pop()` as a value) / `push_priority` / `pop_min` on node names → the stack/queue, on edge lists → Prim's frontier edges; `bf_mark` (`s.add(node)`) → `mark` (current, on the recursion stack; carries the set's name, so Kosaraju's second set means pass 2); `bf_emit` (`answer.append(x)`) → `output` (a node joins the order, an edge is selected, a list is a component); `bf_cell_get` / `bf_cell_set` on the distance matrix → `read` / `write` with the written value (a write right after reading `dist[i][k]`, `dist[k][j]` shows as an improvement through `k`). In graph programs only, `bf_list_set` (`d[key] = value`) → `store` with the variable's name, key and value; stores add no step, they feed the badges. `bf_set_remove`, `bf_new_set`, `bf_sort_by_weight` and `bf_matrix` are plain. Topological sort, Tarjan and Kosaraju starters are recursive helpers with explicit arguments, like the tree `walk`; Tarjan numbers nodes with `index[node] = len(index)` (no `nonlocal`); topological sort uses `order` as its finished set. `__bf_run` maps `inf` to `None` in a returned value (JSON has no infinity). Verdicts accept any valid answer: a valid topological order, or `None` when the graph has a cycle (Kahn's cycle scenario); the same SCC partition; a spanning tree with the expected edge count and total weight whose edges exist and form no cycle; the expected distance matrix; a start → goal path along edges (BFS also notes a longer-than-shortest path, `run_graph_path_longer`). Otherwise the final step and the output show both answers (`blocksGraphWrong`, `run_graph_wrong`). Badges are built per step: Kosaraju's pass, the recursion stack / queue / SCC stack, Kahn's in-degrees (stores into `in_degree`), Tarjan's index/low-link (stores into `index` and `low`), order / finish stack, total weight and SCC list. A learner who renames `in_degree`, `index` or `low` just loses that badge.
  - DP programs (`bf_define_dp`, kind `dp`; the hat's `NAME` label is the whole signature: `fibonacci(n)`, `coin_change(coins, amount)`, `longest_common_subsequence(a, b)`) take `dpProgramArgs(key, dpContext)` (`[n]`, `[coins, amount]`, `[a, b]`). The table is named `dp`: reads and writes of the list `dp[i]` are traced (`__bf.get` / `__bf.set`, with an ∞-safe snapshot), and a 2D `dp[i][j]` uses the traced cell blocks (`bf_cell_get` / `bf_cell_set`); other lists and the strings stay plain. `[x] * n` is `bf_fill` (Coin Change's `[∞] * (amount + 1)`), `max(a, b)` is `bf_max`. `buildDpProgramSteps(events, key, dpContext, returned)` draws on each problem's own step maker (`makeFibonacciStep`, `makeCoinChangeStep`, `makeLcsStep`), with reads since the last write as `dependency` cells. Verdicts: Fibonacci returns `fibonacciPure(n)`; Coin Change returns the fewest coins or -1; LCS returns any common subsequence of the optimal length (the tracer passes a returned string as `text`). A wrong answer shows got vs expected (`blocksGraphWrong`, `run_graph_wrong`).
  - Worker contract: `runVisualization(code, args, { functionName, kind })` → `__bf_run(code, fn_name, args_json, kind, …)`; `args` is `[arr]`, `[arr, target]`, `[grid, [r, c], [r, c]]` (start/end become tuples), `[root]` or a graph family's args (see graph programs). A path comes back in `finalArray` as `[r, c]` lists, a traversal as a list of values, a graph answer as nested lists (`None` for a missing answer or an infinite distance).
  - Starters sort in place like `src/algorithms/sorting/*.js` (not the `src/algorithms/python/*.py` references, some of which return new lists). Each stays under the 25k-event cap at the max input size (100); bogo sort gives up after 1000 shuffles like the JS version. Pathfinding starters stay far below it on the largest grid (35×35: ≤2.7k events; IDA\* ≈200 on an empty grid but it blows up with random walls).
  - Blockly stays out of the main bundle (lazy `BlocksWorkspace`). `vite.config.js` `blocklyNoAmd` strips Blockly's UMD AMD branch (Monaco's loader installs a global `define.amd`); keep it in both `plugins` and `optimizeDeps.rolldownOptions.plugins`.
  - Inject with `sounds: false` (no UI sounds) and local `media` (CSP).
  - Split: the divider between the workspace and its Python is draggable (and arrow keys on the focused divider); Python's share (20–70%, default 33%) is stored under `bayan-flow:blocks-python-percent`.
  - Full screen is disabled while docked (button disabled with a tooltip; `useFullScreen({ canEnter })` ignores F), since it would hide the panel; exiting still works.
  - Header: while docked, `body:has([data-docked]) header[role='banner']` (in `src/index.css`) lifts the header above the panel so the language and account menus open over it.
  - Docking: on the Blocks tab of a supported algorithm the drawer docks non-modally at `min(60vw, 100vw - 820px)` (settings sidebar hidden, `<main>` padded with a 300ms `padding-inline-end` transition, an icon-only Exit Blocks (✕, `aria-label`/`title` "Exit Blocks") button replaces the backdrop click). While docked, the control panel's gear opens the settings as a start-edge drawer (`SettingsSheet placement="side"`, below the header, over the visualizer only) so the input can change without leaving Blocks; it closes when the dock closes. Escape inside another dialog (the drawer) is ignored by the code panel (`isInOtherDialog`). Below 1600px blocks and Python stack and the toolbox is a collapsible category (an open flyout would cover the narrow workspace). Below 1280px there is no Blocks tab.
  - Block-program playback goes through the active category's `visualization.loadSteps` and `consumeRunIfNeeded()` (`visualization_started` carries `source: 'blocks'`). Program steps are recognised by their `blockId` key (`isProgramRun` in `VisualizerApp`). Leaving the Blocks tab (close, another tab, below 1280px: `onDockChange(null)`) calls the category's `reloadSteps()` so the learner's program never stays labelled as the algorithm; Video Export is disabled while program steps are loaded (`isExportDisabled`, tooltip `controls.exportUnavailableBlocks`). A result whose input changed during the run ("Generate New Input" while Pyodide loads) is dropped with `run_input_changed`. A result that arrives after the learner left Blocks (closed the panel, another tab) is dropped silently (`isBlocksActiveRef`).
  - Sort verdict: solved only when the returned array is ascending **and** a rearrangement of the input (writing `0` everywhere is "in order" but fails with `blocksValuesChanged` / `run_values_changed`).
  - No-return sentinel: graph programs' executed form ends with `return __bf.NO_RETURN` (display code unchanged); `__bf_run` reports `noReturn: true` and the verdict fails (`blocksGraphNoReturn`, `run_graph_no_return`), so a program that falls off its end can't pass where `None` is the right answer (a cyclic graph's topological order).
  - `blocks_tab_opened` (`algorithm_key`, `supported`) fires when the Blocks tab is selected; `blocks_program_run` (`algorithm_key`, `success`) fires every run.
  - Persistence: only edits are written to `bayan-flow:blocks-workspace:v2:<algo>` (an untouched algorithm keeps getting the latest starter); Reset removes the key; a stored workspace without blocks is ignored. Re-injection (theme, language, the 1600px layout switch) restores the in-memory workspace JSON, so block ids that already-played steps refer to stay valid.
  - New algorithms: add a starter in `src/blocks/starters/` (the coverage test in `starters/index.test.js` lists which keys must have one) and run `src/blocks/tracer.python.test.js`.
- Swipe stepping applies only in manual playback mode on touch devices.
- The step progress bar is seekable for everyone (anonymous trial included): an invisible full-width range input drives seeking, a circular grab handle (`seek-thumb`) marks the fill edge, and `controls.dragToSeek` microcopy sits under the bar. For anonymous users a seek on a fresh run consumes one trial credit via `VisualizerApp` `consumeRunIfNeeded()` (`session_limit` gate once the 12 runs are used).

## Sound And Export Notes

- Sound enable/disable UI lives in `src/components/ControlPanel.jsx`.
- Persisted sound preference and shared sound toggle state live in `src/pages/VisualizerApp.jsx` (`bayan-flow:sound-enabled`).
- Semantic sound event derivation lives in `src/utils/soundEvents.js` (`SOUND_EVENT_KINDS`: compare, swap, pivot, complete, visit, frontier, targetFound, pathFound, noResult, edgeConsider, edgeSelect, cycle, matrixConsider, matrixUpdate, componentComplete, passComplete, patternShift, hashCollision).
- Actual Tone.js playback state lives in the singleton `soundManager`, routed through `createMasterChain()` and category-specific palettes/chords from `categoryPalettes.js`.
- Pentatonic note selection for melodic micro-events uses `scaleQuantizer.js`.
- If you touch sound UX, keep the enabled state synchronized with `soundManager.getIsEnabled()` and local storage.
- Sound is visualization-only: do not add click, settings, panel, export-button, fullscreen, or regeneration sounds.
- Do not infer sound from localized `description` text. Use stable visual state or explicit semantic step metadata.
- `useVisualization` is responsible for emitting sound during intentional forward playback/manual stepping. Initial load, reset, step-back, algorithm changes, and passive regeneration should stay silent.
- `soundManager` should create Tone instruments lazily after sound is enabled, not at module import.
- Interactive playback and export audio should consume the same sound events so they do not drift.
- Pre-rendered export WAV assets live under `public/video-export/sfx/`; regenerate with `pnpm run generate:export-sfx` after changing instrument presets or event kinds.
- Graph algorithm and Floyd-Warshall matrix sound parity must cover both interactive visualization and Remotion export.
- Export uses `@remotion/web-renderer`, supports horizontal and vertical orientations, and renders MP4/H.264 when the browser supports it.
- Export audio is pre-mixed into one WAV before rendering (`buildExportAudioUrl()` in `src/video/audio/mixExportAudio.js`) and played by a single `@remotion/media` `<Audio>` in `AlgorithmVideo`.
- `AlgorithmVideo` plays, in order: hook card (`INTRO_DURATION_FRAMES`), the steps (title, step counter, localized description, up to 2 counter pills), complexity scene (`COMPLEXITY_DURATION_FRAMES`), closing card (`END_CARD_DURATION_FRAMES`). Each segment after the hook card sits in a Remotion `<Sequence>`, so scenes and the sound track read frames from their own start (the mixed WAV starts with step 1). `getExportTiming()` counts all three fixed segments against `MAX_EXPORT_SECONDS`. The watermark is a top-right corner badge inside the header bar (no large centred label; bottom corners would cover bars and grids) and is hidden on the closing card. Counters also count array steps that highlight a comparison when a higher-priority sound (pivot, target found) replaced the compare event.
- `buildExportSoundCues()` should schedule cues from `getSoundEventsForStep()` and must not special-case translated copy.
- Export pills and rounded bars: give the element a fixed `height` and set `borderRadius` to half of it. `@remotion/web-renderer` draws `borderRadius: 999` as an oval, not a pill. Text that may wrap uses `textWrap: 'balance'`, which the renderer honours.
- Step text is translated at render, never at step build: `getAlgorithmDescription()` / `describeText()` (`src/utils/algorithmTranslations.js`) return a `{ key, params }` descriptor (params may nest descriptors), and every caption and badge goes through `resolveStepDescription(value, lng?)`. The visualizers resolve on each render, so switching language re-translates the current step; Remotion scenes pass the normalized export language (`exportLanguage.js`). Literal strings (e.g. DP `a = "…"` badges) pass through. Tests read text with `stepText()` (`src/test/stepText.js`).

## CI, Deployment, And Build-Time Env

- CI (`.github/workflows/ci.yml`) on push/PR to `main` and `develop` — Node **24.11.1**, pnpm **9**:
  1. **Quality** — `pnpm lint`, `pnpm format:check`
  2. **Test** — `pnpm test:coverage` (Codecov upload via `codecov.yml`, PR lcov comment)
  3. **Build** — `pnpm build` with `VITE_GIT_BRANCH`, `VITE_DEV_SITE_URL`
  4. **Deploy** — Cloudflare Workers (`main` → production, `develop` → staging); PR previews via `preview-cloudflare.yml` (separate workflow)
  5. **All-checks-pass** — aggregate gate for branch protection
- Other workflows:
  - `deploy-cloudflare.yml` — production/staging deploy after CI succeeds on `main`/`develop`
  - `preview-cloudflare.yml` — PR preview URLs on `bayan-flow-staging`
  - `ensure-pr-source-develop.yml` — blocks PRs to `main` unless head is `develop` or author is in `ALLOWED_MERGERS` secret
  - `release.yml` — GitHub release on `v*` tags
  - `stale.yml`, `labeler.yml` — repo hygiene
- Cloudflare SPA routing in `wrangler.jsonc` (`not_found_handling: single-page-application`); branch context sets `VITE_GIT_BRANCH` at build time.
- Optional `VITE_PYODIDE_CDN_BASE` overrides the default jsDelivr Pyodide CDN (`src/constants/pyodideCdn.js`).
- `src/utils/deployContext.js` — `isProductionMainBranch()` gates production-only UI (e.g. certain landing content).
- GitHub repo constants: `src/constants/githubRepo.js`.

## Adding Or Changing A Category

1. Add/update the category key in `src/constants/index.js` (`ALGORITHM_TYPES`, complexity map if needed).
2. Add the data-only fields to `CATEGORY_META` in `src/registry/categoryMeta.js`, then the `CATEGORY_CONFIG` entry in `src/registry/categoryConfig.js`.
3. Wire the hook unconditionally in `src/pages/VisualizerApp.jsx`.
4. Add the hook result in `src/hooks/useCategoryVisualizations.js`.
5. Register the visualizer in `src/registry/visualizerRegistry.js`.
6. Register extra props in `src/registry/extraVisualizerProps.js`.
7. Register the Remotion scene and title fallback in `src/registry/videoSceneRegistry.jsx`.
8. Ensure `src/registry/complexityDatasetRegistry.js` contains the dataset key.
9. Add settings config/i18n entries where needed.
10. Add or update tests for category config, runtime completeness, visualizer selection, export scene selection, and settings UI.
11. Add a runner for the category hook in `src/registry/generatorSmoke.test.jsx` (the test fails until one exists). Build hook inputs once per case, outside the render.

## Adding A New Algorithm

1. Add the JS implementation under the relevant `src/algorithms/<category>/` folder.
2. Export/register it from that category's `index.js`.
3. Add constants/complexity metadata in `src/constants/index.js`.
4. Add insight metadata in `src/constants/algorithmKnowledge.js` (if insight panel coverage is desired).
5. Add i18n entries in all three locale files.
6. Add English pseudocode in `src/algorithms/pseudocode/strings.en.js` that describes what the JS visualization does (French and Arabic are generated by `localize.js`: add a phrase pair for each new phrase), and pin its distinguishing choices in `src/algorithms/pseudocode/parity.test.js`.
7. Add Python code in `src/algorithms/python/` and register it in `src/algorithms/python/index.js`.
8. Add Python test cases in `src/algorithms/python/testCases.js`.
9. Add/update semantic sound-event coverage in `src/utils/soundEvents.js` when the algorithm introduces new visual action states.
10. Update `algorithmKeys` in `categoryMeta.js` and `groupDefs` in `categoryConfig.js` (and the graph profile if applicable).
11. Add or extend tests for algorithm logic, registry wiring, hook behavior, visualizers, export scenes, Python index, complexity metadata, pseudocode, sound events, and insight metadata.
12. `src/registry/generatorSmoke.test.jsx` must stay green: the algorithm terminates at min/default/max size (and every graph scenario) and its default-size run fits the export limit.

### Generator and export guardrails

- Step generators run synchronously on the main thread; a non-terminating loop freezes the tab and hangs the smoke test. Loops driven by a queue without decrease-key (`src/utils/PriorityQueue.js`) must skip stale or already-consistent entries and carry an iteration bound (see `dStarLite.js`).
- Export pacing comes from `getExportTiming()` in `src/video/constants.js`: 1.5 s per step when the video fits in 10 minutes, faster down to 0.2 s per step, and blocked in the format dialog above that. Scenes must derive all timing from the `framesPerStep` prop.
- Export scenes may render any Unicode inside `<svg>` (Remotion `>= 4.0.458`, asserted by `src/video/remotionSvgEncoding.test.js`). Keep `remotion`, `@remotion/media` and `@remotion/web-renderer` on the same exact version.
- Export audio is always mixed in; it does not follow the playback Sound toggle.
- `@remotion/web-renderer` draws every DOM element on every frame, but rasterises an `<svg>` once with its children. Scenes with many cells or shapes draw them inside one `<svg>` (see `PathfindingScene.jsx`: a 35×35 grid of `<div>`s rendered at 7.7× real time, one `<svg>` at 1.2×).
- `generatorSmoke.test.jsx` runs each generator under a watchdog thread that kills the test process after 20 s and names the case, because Vitest timeouts cannot interrupt a synchronous infinite loop.
- Never mount one media element per step or cue in an export composition. `@remotion/media` keeps an iterator per element in a cache sized to half of system RAM, so ~2,000 per-step `<Audio>` elements crashed near-limit exports. Add new sounds as cues to the pre-mixed track instead.

## Adding A New Graph Algorithm

1. Add the algorithm implementation in `src/algorithms/graphAlgorithm/`.
2. Export it from `src/algorithms/graphAlgorithm/index.js`.
3. Register its profile in `src/registry/graphAlgorithmRegistry.js` (`GRAPH_ALGORITHM_PROFILES`, scenarios, groups).
4. Add its constant and complexity entry in `src/constants/index.js`.
5. Add insight metadata in `src/constants/algorithmKnowledge.js`.
6. Add i18n entries in all three locale files.
7. Add English pseudocode in `src/algorithms/pseudocode/strings.en.js` that describes what the JS visualization does (French and Arabic are generated by `localize.js`: add a phrase pair for each new phrase), and pin its distinguishing choices in `src/algorithms/pseudocode/parity.test.js`.
8. Add Python code in `src/algorithms/python/` and register it in `src/algorithms/python/index.js`.
9. Add Python test cases in `src/algorithms/python/testCases.js`.
10. Add/update graph or matrix sound-event coverage in `src/utils/soundEvents.js`.
11. Add or extend tests for JS logic, graph profile/scenario wiring, hook behavior, visualizers, export scenes, Python index, complexity metadata, pseudocode, sound events, and insight metadata.

## Testing Workflow

- Vitest runs in jsdom with `@/` path alias; tests use sequential forks to reduce memory pressure (`vitest.config.js`).
- Setup: `src/test/setup.js` (global mocks for constants, Tone, soundManager, framer-motion, gridHelpers).
- Helper: `renderWithI18n()` from `src/test/testUtils.jsx` for component tests needing i18n.
- Coverage config: `codecov.yml` (patch target 70%; several presentational components excluded from coverage totals).

### Fast targeted checks while iterating

**Registry and runtime (run first for wiring changes):**

- `pnpm vitest run src/registry/categoryConfig.test.js`
- `pnpm vitest run src/registry/categoryRuntimeCompleteness.test.js`
- `pnpm vitest run src/registry/visualizerRegistry.test.js`
- `pnpm vitest run src/registry/extraVisualizerProps.test.js`
- `pnpm vitest run src/registry/videoSceneRegistry.test.jsx`
- `pnpm vitest run src/registry/complexityDatasetRegistry.test.js`
- `pnpm vitest run src/registry/graphAlgorithmRegistry.test.js`
- `pnpm vitest run src/registry/searchingSubstrate.test.js`

**Config and constants:**

- `pnpm vitest run src/config/algorithmConfig.test.jsx`
- `pnpm vitest run src/config/settingsConfig.test.jsx`
- `pnpm vitest run src/constants/index.test.js`
- `pnpm vitest run src/constants/algorithmKnowledge.test.js`
- `pnpm vitest run src/constants/githubRepo.test.js`

**Hooks:**

- `pnpm vitest run src/hooks/useCategoryVisualizations.test.js`
- `pnpm vitest run src/hooks/useVisualization.test.js`
- `pnpm vitest run src/hooks/useGraphAlgorithmVisualization.test.js`
- `pnpm vitest run src/hooks/useSortingVisualization.test.js`
- `pnpm vitest run src/hooks/usePathfindingVisualization.test.js`
- `pnpm vitest run src/hooks/useSearchingVisualization.test.js`
- `pnpm vitest run src/hooks/useTreeTraversalVisualization.test.js`
- `pnpm vitest run src/hooks/usePythonExecution.test.js`
- `pnpm vitest run src/hooks/useSwipe.test.js`
- `pnpm vitest run src/hooks/useTheme.test.js`

**Core visualizer shell:**

- `pnpm vitest run src/pages/VisualizerApp.test.jsx`
- `pnpm vitest run src/components/SettingsPanel.test.jsx`
- `pnpm vitest run src/components/ControlPanel.test.jsx`
- `pnpm vitest run src/components/PythonCodePanel.test.jsx`
- `pnpm vitest run src/components/AlgorithmInsightPanel.test.jsx`
- `pnpm vitest run src/components/AlgorithmDropdown.test.jsx`
- `pnpm vitest run src/components/GraphScenarioDropdown.test.jsx`

**Visualizers and panels:**

- `pnpm vitest run src/components/GraphVisualizer.test.jsx`
- `pnpm vitest run src/components/GraphAlgorithmCategoryVisualizer.test.jsx`
- `pnpm vitest run src/components/GraphAlgorithmMatrixVisualizer.test.jsx`
- `pnpm vitest run src/components/ComplexityPanel.test.jsx`
- `pnpm vitest run src/components/AutoHidingLegend.test.jsx`
- `pnpm vitest run src/components/TestCasesPanel.test.jsx`
- `pnpm vitest run src/components/ExportProgressModal.test.jsx`
- `pnpm vitest run src/components/SignInPromptModal.test.jsx`

**Video export:**

- `pnpm vitest run src/video/AlgorithmVideo.test.jsx`
- `pnpm vitest run src/video/AlgorithmVideo.renderer.test.jsx`
- `pnpm vitest run src/video/useVideoExporter.test.js`
- `pnpm vitest run src/video/GraphAlgorithmVideoScene.test.jsx`
- `pnpm vitest run src/video/GraphAlgorithmMatrixScene.test.jsx`
- `pnpm vitest run src/video/GraphAlgorithmScene.test.jsx`
- `pnpm vitest run src/video/ComplexityScene.test.jsx`
- `pnpm vitest run src/video/audio/buildExportSoundCues.test.js`

**Sound:**

- `pnpm vitest run src/utils/soundEvents.test.js`
- `pnpm vitest run src/utils/soundManager.test.js`
- `pnpm vitest run src/utils/masterChain.test.js`

**Algorithms and Python/pseudocode:**

- `pnpm vitest run src/algorithms/graphAlgorithm/*.test.js`
- `pnpm vitest run src/algorithms/sorting/algorithms.test.js`
- `pnpm vitest run src/algorithms/pathfinding/pathfinding.test.js`
- `pnpm vitest run src/algorithms/searching/index.test.js`
- `pnpm vitest run src/algorithms/treeTraversal/*.test.js`
- `pnpm vitest run src/algorithms/python/index.test.js`
- `pnpm vitest run src/algorithms/pseudocode/index.test.js`
- `pnpm vitest run src/algorithms/pseudocode/parity.test.js`

**Blocks tab:**

- `pnpm vitest run src/blocks src/hooks/usePythonExecution.test.js src/components/PythonCodePanel.test.jsx src/pages/VisualizerApp.test.jsx src/services/analyticsEvents.blocks.test.js`
- The tracer (`src/workers/blocksTracer.js`) runs in Pyodide in the app. `src/blocks/tracer.python.test.js` runs it under `python3` in Vitest (skipped when python3 is missing; CI's ubuntu-latest has it): every starter's `execCode` on fixed seeded inputs (every graph scenario too) must be judged solved by the panel's step builders, plus the loop/event limits, recursion, `inf` → `None` and the no-return sentinel. Still check Run in the browser after changing the tracer

**Landing, roadmap, and i18n:**

- `pnpm vitest run src/pages/LandingPage.test.jsx`
- `pnpm vitest run src/pages/Roadmap.test.jsx`
- `pnpm vitest run src/components/landing/*.test.jsx`
- `pnpm vitest run src/components/roadmap/*.test.jsx`
- `pnpm vitest run src/i18n/i18n.test.js`
- `pnpm vitest run src/data/roadmapData.test.js`

### Before handing off a branch

- `pnpm test:run`
- `pnpm build`
- `pnpm lint`
- `pnpm format:check`

Use focused tests first for registry/category changes, then broaden to the full suite before handoff when the change touches shared runtime behavior.

## Workflow Rules For This Repo

- Do not rewrite user-authored changes.
- Keep shared registries synchronized; this codebase relies on configuration completeness more than ad hoc branching.
- When changing a user-facing label or category concept, audit all locales and export fallbacks, not just the visible screen you touched.
- When changing an algorithm, keep JS logic, UI, export, i18n, pseudocode, Python snippets, Python tests, complexity metadata, and insight metadata category-consistent. The JS visualization is the source of truth: pseudocode, the `*Pure` function, the Python file and the Blocks starter follow it (same early exits, pivot/gap rules, visit order and tie-breaks), and `parity.test.js` pins them.
- When changing visual step states, keep `soundEvents` and export audio cue tests aligned with the new visual behavior.
- Do not reintroduce controller/settings sounds; sound should come from visualization steps only.
- Treat silence as intentional: if a new step has no sound, make sure that is a deliberate choice rather than an omitted event mapping.
- For net-new graph algorithms, keep commits scoped to one completed algorithm at a time.
- If a shared helper is required, add it in the earliest commit that needs it.
- Prefer existing hooks, registries, helpers, and component patterns over one-off branches.
- Keep deterministic generators deterministic in tests by accepting/passing an `rng` where existing utilities do.

## Agent-Readiness Endpoints

### Static files (served from `public/`)

| File                                      | Content-Type               | Purpose                                                              |
| ----------------------------------------- | -------------------------- | -------------------------------------------------------------------- |
| `/.well-known/api-catalog`                | `application/linkset+json` | RFC 9727 API catalog with `linkset` array                            |
| `/.well-known/mcp/server-card.json`       | `application/json`         | MCP Server Card (SEP-1649) with `serverInfo`, endpoint, capabilities |
| `/.well-known/oauth-authorization-server` | `application/json`         | OAuth discovery (Supabase issuer) with `agent_auth` block            |
| `/.well-known/oauth-protected-resource`   | `application/json`         | RFC 9728 Protected Resource Metadata                                 |
| `/.well-known/agent-card.json`            | `application/json`         | Agent card with capabilities and features                            |
| `/.well-known/agent-skills/index.json`    | `application/json`         | Agent skills catalog                                                 |
| `/auth.md`                                | `text/markdown`            | Agent registration / authentication guide                            |
| `/llms.txt`                               | `text/plain`               | Machine-readable site description for AI agents                      |

### Link headers (in `public/_headers`)

The `/*` section includes `Link` headers pointing to:

- `</.well-known/api-catalog>; rel="api-catalog"`
- `</.well-known/oauth-protected-resource>; rel="oauth-protected-resource"`
- `</.well-known/mcp/server-card.json>; rel="mcp-server-card"`
- `</auth.md>; rel="auth-md"`
- `</llms.txt>; rel="llms-txt"`

### CORS

All `/.well-known/*` paths include `Access-Control-Allow-Origin: *` for cross-origin agent discovery.
