# AGENTS

> Full architecture map, algorithm inventory, route list, and test command catalog: [`docs/AGENTS_REFERENCE.md`](docs/AGENTS_REFERENCE.md)
>
> **Doc maintenance:** When counts, file paths, or test commands change, update the reference doc only. Update this file only for new non-negotiable rules or contracts.

## Project Snapshot

- Product: **Bayan Flow** · client-side React SPA (routes in REFERENCE)
- Repo: `https://github.com/ayoub3bidi/bayan-flow` · prod `main` → bayanflow.com · dev `develop` → dev.bayanflow.com
- License: `Elastic-2.0 OR Commercial` (dual-license)
- Hosting: **Cloudflare Workers** (static SPA via `wrangler.jsonc`) — CI deploys through `.github/workflows/deploy-cloudflare.yml`
- Tooling: React 19, Vite 7 (`rolldown-vite`), Tailwind 4, Vitest 3, Remotion 4, i18next `^25.7.1` (en/fr/ar RTL), Pyodide `0.27.5` in worker, Tone.js `^15.1.22`, DiceBear `^10.3.0`, Phosphor Icons, Monaco Editor, Framer Motion, Playwright (SFX generation only)
- Engines: Node `>=24.11.1`, pnpm `>=8.15.9` · alias `@/` → `src/`
- Version: `0.6.0` in `package.json` — **56 algorithms** across **7 categories** (14 sorting, 9 pathfinding, 9 searching, 6 tree traversal, 7 graph, 6 dynamic programming, 5 string); optional Google sign-in when Supabase env vars are set
- **PRs target `develop`**, not `main` (gated by `ensure-pr-source-develop.yml`)
- **Tests**: 230 test files (~2,750 tests)
- **Source**: 314 JS/JSX non-test files, 56 Python (one `.py` per algorithm), 1 `.css`
- **Supabase**: `eu-central-1` region, Postgres 17; 17 migrations — public tables `profiles`, `favorite_algorithms`, `algorithm_notes`, `learning_progress`, `ideas`, `idea_votes`, `waitlist`, `keepalive` + abuse tables `banned_ips`, `trusted_ips`, `signup_events`, `signup_pending` (RLS on, no policies = service-role only); 6 edge functions (`before-signup`, `post-signup`, `platform-access`, `delete-account`, `waitlist-welcome`, `sync-contacts`); `keep-supabase-alive.yml` prevents free-tier pausing

## Routes

| Path                    | Page                          | Auth                                                                                                                |
| ----------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `/`                     | LandingPage (`LandingRoute`)  | Public — a fresh visit with a stored, valid session redirects to `/app` (once per page load; `/#hash` links exempt) |
| `/app`                  | VisualizerApp                 | Public                                                                                                              |
| `/learn`                | LearnPage (learning path)     | Public — progress saved only when signed in                                                                         |
| `/journey`              | Roadmap (Product Journey)     | Public — `/roadmap` redirects here                                                                                  |
| `/v`                    | Redirect to `/` + UTM tags    | Public — short link on exported videos (`utm_source=video_export`)                                                  |
| `/pro`                  | ProComingSoonPage             | Public                                                                                                              |
| `/privacy`              | PrivacyPolicy (LegalDocument) | Public                                                                                                              |
| `/terms`                | TermsOfUse (LegalDocument)    | Public                                                                                                              |
| `/auth/google/callback` | GoogleAuthCallback            | Public (OAuth redirect)                                                                                             |
| `/settings/profile`     | ProfileSettingsPage           | `RequireAuth`                                                                                                       |
| `*`                     | NotFoundPage                  | Public                                                                                                              |

Routes are declared in `src/AppRoutes.jsx`.

## Source Of Truth (registries)

When docs drift, trust runtime config:

- `src/constants/index.js` — categories, algorithm keys, complexity, visual enums, size defaults
- `src/constants/algorithmKnowledge.js` — insight metadata (inventor, year, facts count, YouTube video ID)
- `src/registry/categoryConfig.js` — category wiring, groups, size controls, icon, default algorithm
- `src/registry/visualizerRegistry.js`, `extraVisualizerProps.js`, `videoSceneRegistry.jsx`
- `src/registry/complexityDatasetRegistry.js`, `searchingSubstrate.js`, `graphAlgorithmRegistry.js`
- `src/config/algorithmConfig.js`, `settingsConfig.js`
- `categoryRuntimeCompleteness.test.js` must stay green when registries change

## Category contracts (non-negotiable)

- **Searching:** array vs node-link via `getSearchingSubstrate()` — do not special-case elsewhere
- **Graph algorithms:** node-link vs matrix profiles; Floyd-Warshall matrix max 6 nodes; scenarios from `graphTestScenarios.js` (18 preset scenarios); `GraphScenarioDropdown` when scenario is active
- **Dynamic programming:** DP tables reuse the Floyd-Warshall `matrix` step shape and `GraphAlgorithmMatrixVisualizer` / `GraphAlgorithmMatrixScene`; cell states `current` / `dependency` / `updated` / `path`; size is a named preset (`DP_SIZES`, `dpSize`) that each algorithm maps to its own readable limit
- **Pathfinding:** grid steps; walls/start/end in `usePathfindingVisualization`; grid size uses named presets (`GRID_SIZES.SMALL/MEDIUM/LARGE`)
- **Tree:** `generateTreeForTraversal()`; `treeNodeCount` 3–31, default 15; BST values assigned inorder
- **Sound:** semantic events in `soundEvents.js` only (18 kinds in `SOUND_EVENT_KINDS`) — not from localized descriptions; visualization-only (no UI click sounds); uses Tone.js singleton `soundManager` with 5 synths through master chain (gain → filter → compressor → reverb)
- **Export:** interactive + Remotion parity; `buildExportSoundCues()` from same sound events; WAV assets in `public/video-export/sfx/` (20 pre-rendered files)
- **Feature gating:** Tiered access model — see Auth contracts for Anonymous vs Free tier access; `SignInPromptModal` blocks gated features; `entitlementService.js` is the single authority for all access checks; `src/constants/algorithmEntitlements.js` defines the anonymous-tier algorithm allowlist

## Visualizer UX

- Registry-driven architecture — extend config/registries, not `VisualizerApp` one-offs
- All 6 category hooks called unconditionally in `VisualizerApp` (Rules of Hooks), merged via `useCategoryVisualizations()`
- Completion: brief final state before `ComplexityPanel`
- Regenerate control is category-neutral ("Generate New Input")
- Sorting only category with sort-order controls
- Lazy panels (`PythonCodePanel`, `AlgorithmInsightPanel`) stay optional overlays — Monaco editor, Pyodide worker execution, editable test cases, LeetCode-style pass/fail
- Blocks tab (code panel: Pseudocode | Python | Blocks; desktop ≥1280px only; Free tier): a playground of complete programs for **all 56 algorithms** (14 sorts, 9 searches incl. DFS/BFS-graph, 9 pathfinding, 6 tree traversals, 7 graph, 6 dynamic programming: Fibonacci, Coin Change, LCS, Edit Distance, 0/1 Knapsack, LIS, 5 string: KMP, Rabin-Karp, Boyer-Moore, Z algorithm, Aho-Corasick) in `src/blocks/starters/`; an algorithm without a starter (future categories) shows a disabled "coming soon" tab; no challenges and no Run tests in the tab; Blockly stays in the lazy `BlocksWorkspace` chunk; keep `blocklyNoAmd` in both `vite.config.js` plugin lists; inject with `sounds: false`; block-program playback goes through `consumeRunIfNeeded()`; leaving the tab restores the algorithm's own steps (`reloadSteps`) and Video Export never renders a learner's program — details in REFERENCE
- Full-screen mode (`useFullScreen`) uses same `ControlPanel` + visualizer registry; F key toggle, Escape exits
- Touch: horizontal swipe (`useSwipe`) for manual step navigation; one-time `SwipeTutorial` on mobile
- Video export: horizontal (1920×1080) or vertical (1080×1920) MP4 via `@remotion/web-renderer`; orientation → capability check → render → preview → download
- Complexity panel: interactive SVG chart with log/linear toggle; best/average/worst time + space complexity
- Graph algorithms: `GraphAlgorithmCategoryVisualizer` routes node-link to `GraphVisualizer` and matrix (Floyd-Warshall) to `GraphAlgorithmMatrixVisualizer`; `GraphScenarioDropdown` for preset scenarios
- Searching category: `SearchingCategoryVisualizer` routes array-based to `ArrayVisualizer` and node-link (DFS/BFS graph) to `GraphVisualizer`
- Animation speeds: SLOW 6000ms, MEDIUM 3000ms, FAST 1500ms, VERY_FAST 750ms, ULTRA_FAST 375ms — shown as `0.5×/1×/2×/4×/8×`

## Ship It test ladder

| Phase   | Command                                                                 |
| ------- | ----------------------------------------------------------------------- |
| Iterate | `pnpm vitest run <touched tests>`                                       |
| Gate    | `pnpm lint` → `pnpm format:check` → `pnpm test:coverage` → `pnpm build` |

## i18n / user-facing changes

Audit all three locales (en/fr/ar) + pseudocode strings + export fallbacks when renaming categories or algorithms. Arabic is RTL — check app UI and Remotion export. Translation detection order: `localStorage` → `navigator` → `htmlTag`, cached in localStorage. Pseudocode is English source of truth, FR/AR generated via `localize.js`. Step builders never call `i18n.t`: descriptions and badge texts are `{ key, params }` descriptors (`getAlgorithmDescription` / `describeText`), translated at render by `resolveStepDescription` so a language switch updates the current step.

## Design agent workflow

Project-local skills in `.cursor/skills/` (use together on UI work):

| Skill                  | Role                                                                                            |
| ---------------------- | ----------------------------------------------------------------------------------------------- |
| `bayan-ui-constraints` | **Wins on conflicts** — keep `src/index.css` tokens, Inter, Phosphor icons, `ThemeContext`, RTL |
| `ui-ux-pro-max`        | UX checklists + design-system search (`--stack react`)                                          |
| `bayan-visual-qa`      | Post-change browser QA on `/`, `/app`, `/roadmap`                                               |
| `bayan-i18n-rtl`       | Locale + RTL audit after copy/layout changes                                                    |

Optional add-on: **[Impeccable](https://github.com/pbakaus/impeccable)** — installed in `.cursor/skills/impeccable/` with pre-edit hook (`.cursor/hooks.json`). Root context: `PRODUCT.md`, `DESIGN.md`, `.impeccable/design.json`, `.impeccable/config.json`. Run `/impeccable <command>` in Cursor; `bayan-ui-constraints` wins on token conflicts. High-value commands: `audit`, `polish`, `harden`, `adapt`, `clarify`, `critique` (landing/roadmap). Skip `typeset` font swaps unless user requests rebrand.

## Adding algorithms or categories

See reference doc for full checklists (JS, Python, pseudocode, sound, insight, tests, registries). Keep graph algorithm commits scoped to one algorithm when possible. Algorithms follow dual-export pattern: visualization function → `steps[]` array + `*Pure` function for testing.

## Auth contracts (non-negotiable)

- **OIDC only** — Google sign-in via Supabase Auth; no email/password flows through v0.6.0
- **OAuth UX** — Google Identity Services (PKCE popup on `/auth/google/callback`); web uses `signInWithIdToken`, not `signInWithOAuth`; `googleIdentity.js` manages GIS script loading, nonce creation, and popup flow
- **Service layer** — `src/services/authService.js`, `profileService.js`, `entitlementService.js`, `accessService.js`, `googleTokenExchange.js`; components use `AuthContext` / `useAuth`, never import Supabase directly
- **Platform access** — signed-in users pass through `checkPlatformAccess()` → Supabase Edge Function `platform-access` (account ban gate); **fail-open** on transport/invoke errors, **fail-closed** only when `allowed: false` + `reason: account_banned`; signup path uses `before-signup` / `post-signup` hooks (ban logic fail-closed)
- **Postgres-portable schema** — `profiles` keyed to `auth.users`; RLS on public tables; client-writable columns: `display_name`, `avatar_preference` only; `avatar_url` is OAuth/trigger-populated (not client-writable); `plan` is service role only. Through 0.6.0: **no** LemonSqueezy, subscriptions, referrals, or `user_sessions` tables in tree
- **Pro through 0.6.0** — waitlist demand only (`/pro` + `waitlist`); no checkout or Pro entitlements beyond waitlist capture
- **Analytics (PostHog)** — `src/services/analytics.js` + `analyticsEvents.js`; SPA pageviews via `capture_pageview: 'history_change'`; `disable_surveys: true`; session replay sampled (`sampleRate: 0.2`). Consent: `cookieless_mode: 'on_reject'` + `opt_out_capturing_by_default` — undecided/declined visitors are counted cookieless (no replay, no identify), Accept opts in to cookies; DNT/GPC never loads PostHog (requires cookieless enabled in the PostHog project). Identity: never `resetUser()` on a same-user `SIGNED_IN` (Supabase re-emits it); `sign_in_completed` fires once per user-initiated sign-in (in `AuthProvider.signInWithGoogle`) with `is_new_user`. `visualization_started` fires from `consumeRunIfNeeded()` once per run for all users. Growth events: `waitlist_joined`, `upgrade_limit_hit` (plus existing `sign_in_completed`; `sign_in_failed` carries the failing `step` — google/supabase). Anonymous viz limit stays hardcoded at `12` (no feature-flag A/B)
- **Email (Resend)** — `waitlist-welcome` (one styled transactional email per waitlist join); `sync-contacts` on `SIGNED_IN` upserts the contact **and** sends a one-time Free-account welcome (`profiles.welcome_email_sent_at`). No broadcasts, digests, referral, or Pro-nudge sends in 0.6.0. Stay under Resend free daily cap (100/day)
- **Profile settings** — private route `/settings/profile` (`RequireAuth`); `updateProfile()` in `profileService.js`; security boundary = RLS row scope + `REVOKE UPDATE` + `GRANT UPDATE (display_name, avatar_preference)`; tabbed UI (Profile tab only); DiceBear notionists avatar fallback
- **Session** — `getSession()`, `onAuthStateChange()`; `AuthProvider` in `src/main.jsx`; request-dedup via `requestRef`
- **Tiered access model** — Anonymous (no account) gets limited access to drive sign-in conversion; Free account (Google sign-in) unlocks the full platform
- **Anonymous tier (no account):**
  - 21 of 56 algorithms (curated starter set across all 7 categories; see `src/constants/algorithmEntitlements.js`)
  - 12 full runs per browser (localStorage counter `anon_viz_count`, cleared on sign-in), then `session_limit` sign-in gate
  - A run = one generated `steps` array, counted once in `VisualizerApp` `consumeRunIfNeeded()` on the first play, manual step-forward, or timeline seek; pause/resume, step-back, and replay of the same steps are free. Any new way to advance a visualization must go through that helper
  - During the trial everything interactive works: manual stepping, all speeds, category controls (grid size, sort order, node counts, graph scenarios), timeline scrub, complexity panel
  - No Code Panel, Insight Panel, Video Export, Sound, Fullscreen, or Favorites
  - Every sign-in gate fires `upgrade_modal_viewed` with `trigger` = gate name (via `openGatedFeature`)
- **Free tier (Google sign-in):**
  - All 56 algorithms, unlimited visualizations
  - Manual controls, all 5 speed presets
  - Full complexity panel access, all category-specific controls
  - Code Panel, Insight Panel (with My Notes tab), Sound, Fullscreen
  - Favorite algorithms: up to 20 slots (`FREE_TIER_FAVORITE_SLOT_LIMIT` in `src/constants/personalLearning.js`); stored in Supabase `favorite_algorithms`
  - Per-algorithm study notes: stored in Supabase `algorithm_notes`; sanitized HTML via `notesService.js`
  - Self-service account deletion: Profile Settings danger zone → Supabase Edge Function `delete-account` (CASCADE removes profile, favorites, notes)
  - Video Export: unlimited for Free tier with mandatory watermark; Pro tier adds watermark customization/removal
- **Auth PRs must not reduce Free tier functionality** — only Anonymous tier can be further restricted
- **Secrets** — publishable anon key via `VITE_*` only; service role key never in repo or client bundle
- **CSP** — Supabase origin in `connect-src`; Google profile photos in `img-src` (lh3.googleusercontent.com); GIS scripts/connect/frame in respective directives; asserted via `scripts/cspHeaders.js` at build time
- **Tests** — mock Supabase in Vitest (`src/test/supabaseMock.js`, wired in `src/test/setup.js`); mock includes `authStateChangeCallbackRef` for testing auth state changes
- **Auth pages:** `GoogleAuthCallback.jsx` (handles OAuth redirect), `PrivacyPolicy.jsx`, `TermsOfUse.jsx` (both use shared `LegalDocument` component with content from `src/content/legal/`)

## Learning path contract (non-negotiable)

- **Path source** — `src/constants/learningPath.js` (units, node order, `+N more` categories); `learningPath.test.js` keeps 39 core + off-path = all algorithms. Node ids (`category.algorithmKey`, `lesson.bigO`) are stored in `learning_progress.node_id`: never rename one
- **Deep link** — `/app?category=<cat>&algo=<key>`, applied in `VisualizerApp` once auth has settled, then stripped; unknown pairs are ignored; anonymous + locked algorithm → category default + `algorithm_lock` gate
- **Done** — a run of the algorithm's own steps reaching `isComplete` (never a learner's Blocks program), or the last Big O lesson card; signed-in only via `useLearningProgress`
- **Storage** — `learning_progress` is insert-only for clients (RLS own rows, `revoke all` + `grant select, insert`), 100-row cap trigger, cascades on account delete; pgTAP in `supabase/tests/learning_progress.test.sql`
- **Coming next** — Pro nodes link to `/pro?source=app` and only show features `/pro` already lists

## Ideas board contract (non-negotiable)

- **The database is the authority** — RLS + the `ideas_*` triggers enforce credits (Free 1 / Pro 10 per UTC calendar month, auto-rejected ones count), lengths and auto-moderation; client checks are UX only
- **Admin** — `public.is_admin()` (reads `profiles.is_admin`) is the only admin gate; never put an email or user id in a migration; the client admin toggle is cosmetic
- **Moderation lists** change in the JS (`ideaModeration.js`) and a new SQL migration together; `ideaModeration.sqlParity.test.js` must stay green
- **Pro weighting is private** — public list sorts by raw votes; the weighted score appears only in the admin Board tab
- **Anonymous** visitors can read but not vote or suggest; no realtime (refetch on open)
- **Free/Pro per idea** — the suggester proposes `is_pro`, the admin decides; only `is_pro` ideas show the "Pro plan" chip

## Workflow rules

- Minimal diff; no unrelated edits; preserve user-authored changes
- Sync registries across JS, Python, pseudocode, sound, export, and tests
- Run focused tests while iterating; full gate before Ship It handoff
- Generators should accept `rng` param for deterministic test output
- Sound is silent on initial load, reset, step-back, algorithm changes, and regeneration — only forward playback and manual stepping
- Do NOT add UI click sounds (panels, buttons, toggles, export) — visualization steps only
- When adding net-new visual step states, add corresponding `SOUND_EVENT_KINDS` entry and align `buildExportSoundCues.test.js`
- When adding a graph algorithm, keep commits scoped to one algorithm; update `graphAlgorithmRegistry.js` profile, `graphAlgorithmGenerators.js` if new generator needed, and `graphTestScenarios.js` if new scenarios needed

## Build-time env vars

| Variable                    | Required  | Purpose                                                          |
| --------------------------- | --------- | ---------------------------------------------------------------- |
| `VITE_GIT_BRANCH`           | CI        | Deploy context; `isProductionMainBranch()` gates noindex/robots  |
| `VITE_SUPABASE_URL`         | Auth      | Supabase project URL                                             |
| `VITE_SUPABASE_ANON_KEY`    | Auth      | Publishable anon key                                             |
| `VITE_GOOGLE_WEB_CLIENT_ID` | Auth      | Google OAuth client ID                                           |
| `VITE_POSTHOG_API_KEY`      | Analytics | PostHog project token                                            |
| `VITE_POSTHOG_API_HOST`     | Analytics | PostHog host (prod uses reverse proxy `https://e.bayanflow.com`) |
| `VITE_PYODIDE_CDN_BASE`     | Optional  | Override default jsDelivr CDN for Pyodide                        |
| `VITE_DEV_SITE_URL`         | CI        | Dev site URL for build metadata                                  |

## CI workflow summary

- `ci.yml` — push/PR to main/develop: quality (lint + format + audit) → test (coverage + Codecov) → build (with `VITE_GIT_BRANCH` + `VITE_DEV_SITE_URL`)
- `deploy-cloudflare.yml` — triggered by CI completion on main/develop: build + `wrangler deploy` (production/staging envs)
- `deploy-supabase-functions.yml` — triggered by CI completion on main/develop: deploy `before-signup`, `post-signup`, `waitlist-welcome` (all `--no-verify-jwt`), `platform-access`, `delete-account`, `sync-contacts`
- `preview-cloudflare.yml` — PR to develop: lint → test → build → `wrangler versions upload` → comment PR with preview URL + QR code; cleanup on PR close
- `ensure-pr-source-develop.yml` — blocks PRs to `main` unless head is `develop` or user in `ALLOWED_MERGERS`
- `release.yml` — GitHub release on `v*` tags
- `keep-supabase-alive.yml` — weekly ping to prevent free-tier project hibernation
- `stale.yml`, `labeler.yml`, `semgrep.yml`, `osv-scanner.yml` — repo hygiene, SAST, and dependency vulnerability scanning
