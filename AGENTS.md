# AGENTS.md

Operating notes for AI agents working in this repo. Donray is the owner;
he decides, you execute. He verifies your work as a habit — be precise.

## Workflow

- **One PR per task.** Small, focused PRs. Merge once CI is green, no
  extra review pass needed from Donray. Exception: the Jan 1, 2027
  design audit is one giant PR, approved by Donray. That PR stays draft
  and must not merge without his explicit visual approval of
  before/after desktop and 390px screenshots. See
  `docs/design-audit-2027-01-01.md`.
- **Run formatting before the first push:** `npx oxfmt .`
- **PR bodies must follow `.github/pull_request_template.md`** (What / Why /
  How). The API does not auto-apply the template the way the web UI does,
  so include it by hand when creating a PR programmatically.
- **Screenshots gate PRs but are never committed.** Take local Playwright
  screenshots to review UI changes, show them in chat, keep them out of
  the repo.
- **Release flow:** version bumps (`npm version patch`) trigger an Amplify
  build automatically. Never put `[skip-cd]` on release commits.
- **Accessibility is a CI gate.** axe-core scans against WCAG 2.2 AA in
  `e2e/a11y.spec.ts`. New interactive elements need real touch targets
  (44px minimum, Apple HIG).
- **Page rhythm:** content pages use `pt-24 pb-16` below the fixed header;
  homepage sections use `gap-20 sm:gap-24 lg:gap-28` with `pb-20 lg:pb-24`
  at the end. Secondary pages get this from `PageShell`
  (`src/components/page-header.tsx`); do not hand-roll containers.

## Design system (locked Jan 1, 2027 audit)

Full spec and checklist: `docs/design-audit-2027-01-01.md`. Rules that
must not revert:

- **One secondary-page system.** Blog, principles, uses, analytics,
  version, privacy, terms, project, and 404 pages use `PageShell` +
  `PageHeader` (mono khaki eyebrow with dot and hairline, display serif
  title, quiet description) and `PageSectionHeading` for sections.
  `wide` shell is only for genuinely wide data (analytics). No accent
  bars, no per-page header variants, no giant highlight boxes.
- **Editorial over cards.** Lists and stats use hairline rules
  (`divide-y`/`border-y`) instead of boxed cards where scanability
  holds: blog index, uses, analytics, version, live stats. `Card`
  remains only for genuinely grouped panels, shadowless, and
  `CardTitle` is a real heading (choose the level with `as`).
- **Homepage editorial language is the reference:** display serif
  headings, mono khaki eyebrows, hairlines, warm neutral palette.
  Decorative elements must mean something: no unexplained bars or
  blank tiles. Project icons sit centered (`object-contain`) in
  bordered tiles; a project without an image gets an intentional
  initials mark, never an empty tile.
- **CTA labels:** sentence case, destination-specific ("Visit site",
  "Project details", "View archived site"), in every locale. Visible
  label and accessible name agree; the accessible name starts with the
  visible text. Icon-only links are only for universally recognized
  destinations (email, GitHub, LinkedIn). Anything else, like the
  footer coffee link, carries a visible text label.
- **Component defaults encode accessibility.** Every `Button` size is
  at least 44px tall (icon is 44x44); call sites must not shrink them.
  `Badge` wraps long localized labels instead of clipping. Unused
  primitives are deleted, not kept "just in case" (drawer, separator,
  tooltip, and section-subheader were removed in the audit; re-add
  from shadcn if a real need appears).
- **Content is never hidden by animation.** Headings do not animate.
  Motion initial states keep opacity 1 and only offset transform, so
  print, no-JS, reduced motion, and full-page screenshots taken before
  scrolling show everything. Do not reintroduce opacity-0 entrances
  or IntersectionObserver-gated visibility.
- **Calm failure states.** A failed background fetch (version
  releases, live stats) is a quiet inline status with a retry action
  where feasible, never a duplicate alarming error toast on top of
  inline status. Error toasts dedupe identical messages, cap at 3,
  and respect safe-area insets; the version reload toast sits below
  them in stacking order.
- **Print and forced colors are basics, not extras.** Print is light,
  chrome and toasts hidden, content fully visible. Forced-colors mode
  keeps borders and focus visible. Theme-color and color-scheme cover
  dark as well as light. Code blocks use dual Shiki themes
  (github-light/github-dark) switched by the `.dark` class.
- **Scrollable regions are reachable.** MDX tables and code blocks
  scroll inside focusable, labelled regions (`createMdxComponents`
  takes localized labels); table headers carry `scope="col"`.

## Copy, analytics, locale, orientation rules

- **Truthful positioning.** Father-and-son hero stays visible with its
  natural soft warm grade. Search/social snippet stays plain with no
  player-coach claim there; on-site player-coach only where
  substantiated. Headline stays minimalist role plus company, no
  project metrics. Human-facing location is "NYC Metro" everywhere,
  including schema and llms.txt.
- **Analytics honesty.** One methodology everywhere; unique visitors
  are always labeled estimated, with limits stated beside the numbers,
  not buried. Historical CDN requests are never presented as page
  views or compared with tracked numbers.
- **Locale completeness.** Every user-facing string ships in en, es,
  zh, and tl with no English placeholders and no em dashes. Blog
  bodies stay English with `lang="en"` on localized routes, and the
  English-only note is hidden on English pages. Eyebrows, retry
  labels, and scroll-region labels are strings too.
- **Orientation.** Nav order matches homepage order; header works at
  768px and 200% zoom in all locales with a visible current-location
  state. Project pages have back and next actions and show
  discontinued or maintenance status on cards and detail pages.
  Unknown routes and blog slugs are real, branded, localized 404s.
- **No Bombadil.** Do not add a Bombadil package or CI check to this
  repo. Accessibility CI is axe-core WCAG 2.2 AA plus the unit tests
  that lock the defaults above.

## Stack

- Next.js 16 (App Router, static-first), React 19, TypeScript
- Tailwind CSS v4, shadcn/ui, Lucide icons, Framer Motion
- Vitest + Testing Library for unit tests, Playwright for e2e
- Hosting: AWS Amplify (us-east-1). Analytics: DynamoDB (`donray-dev-page-views`).

## Internationalization (mandatory)

The site ships in 4 locales: English (`en`, unprefixed URLs), Spanish (`es`),
Simplified Chinese (`zh`), Tagalog (`tl`). Blog post bodies stay in English;
everything else is translated.

**When you add or change any user-facing string, you MUST:**

1. Add the English string to `messages/en.json`.
2. Run `npm run translations:sync` to propagate the new key to the other
   locales (English placeholder).
3. Translate the placeholder values in `messages/es.json`, `messages/zh.json`,
   and `messages/tl.json` yourself. Do not leave English placeholders.
4. Run `npm run check:translations` before pushing. CI's "Translation
   completeness" check blocks the PR on missing keys, broken ICU
   placeholders, or em dashes.

**Translation rules:** preserve every key and ICU placeholder (`{count}`,
`<link>`, etc.) exactly; no em dashes in any language; keep proper nouns,
product names, tech terms, URLs, and emails untranslated; Simplified Chinese
only (never Traditional). See `scripts/check-translations.mjs` for the
enforced rules.

## Conventions

- **Version reload toast** (`src/components/version-reload-toast.tsx`, hook `src/hooks/use-new-version.ts`): mounted once in `ClientLayout`; polls `GET /api/version` every 15 min (plus on visibility/focus regain) and shows a dismissible bottom-right toast when a newer deploy is detected.
- **Evaluate features for value; scrap low-value or risky ideas.** Donray
  would rather cut than ship something marginal.
- **No em dashes in user-facing copy.** They read as AI-written. Use
  commas, colons, parentheses, or split the sentence instead.
- **Copy must stay truthful.** Human-facing location is "NYC Metro".
  Don't invent metrics, testimonials, or experience claims — use only
  what Donray has verified.
- **Security headers live in `next.config.ts`.** If you add an external
  fetch (API, font, script), update the CSP `connect-src`/`script-src`
  accordingly or CI's e2e tests will catch it.
- **The `/api/track` endpoint is rate-limited** (see `src/lib/analytics.ts`).
  Don't add unauthenticated write endpoints without abuse protection.

## Blog

Posts live in `src/content/blog/*.mdx` with frontmatter (`title`, `date`,
`excerpt`). They render via `next-mdx-remote` with:

- **Syntax highlighting** via `rehype-pretty-code` (Shiki, dual `github-light`/`github-dark` themes)
- **Anchor links** on h2/h3 via `rehype-slug` + `rehype-autolink-headings`
- **Table of contents** via `getHeadings()` in `src/lib/blog.ts`
- **Reading time** via the `reading-time` package

To add a post: create the `.mdx` file, no code changes needed. The index,
RSS feed, sitemap, and JSON-LD pick it up automatically. Element styling
lives in `src/components/mdx-components.tsx` (`createMdxComponents`
with localized scroll-region labels).

**Posts are written through the `blog-writer` skill**
(`~/workspace/skills/blog-writer/SKILL.md`): it interviews Donray to extract
a real take (grills until the information-gain test is answerable), presents
an outline for his approval, drafts in his voice, and runs the safety check
below before writing the file. Donray is the author; the skill is the writer.

### Writing standards (research-backed, Oct 2026)

Every post must pass the **information gain test**: can Donray point to one
new datapoint, real story, or original take that doesn't exist elsewhere?
If not, don't publish. AI can write generic advice; only he has his
experience.

**Structure (for humans and AI engines):**

- Answer the core question in the first 40-60 words (featured snippets + AI citations).
- Direct, self-contained answer in the first sentence or two of every section, before context or story. Each section should be quotable standalone.
- 3-5 H2 sections, 1,000-2,000 words. Table of contents is automatic.
- End with an FAQ section (5-8 real questions, direct answers) where it fits. Add FAQPage JSON-LD for the post.
- A "Citable Statistics" table where real numbers exist (his onboarding metrics, review counts). Statistics lift AI citation visibility ~30-40%.

**Voice (anti-slop):**

- First person, specific stories, real constraints (team size, deadlines, trade-offs). "With a team of 3 owning onboarding for 1,365 companies" beats generic advice every time.
- No AI tells: no em dashes, no "delve/landscape/tapestry", no "not just X, but Y", no rule-of-three adjective lists, no throat-clearing intros.
- Opinions with teeth beat safe takes. Failures and retrospectives are un-sloppable.
- Never publish Justworks internals. Patterns and metrics at altitude.

**Pre-publish safety check (hard gate, every post):**

- No names: no colleagues, reports, managers, anyone identifiable.
- No specific teams identified ("my team" at most; composites and
  timeline-shifting where needed, but details de-anonymize, so when in
  doubt, cut).
- No feature work: no unreleased features, roadmaps, internal metrics,
  financials, or anything not public.
- No comp details: no pay packages, no salary numbers, his or anyone's.
- Nothing disparaging about the employer, colleagues, customers, or
  competitors.
- Three-rooms test: would Donray say this in front of a client, in line at
  the grocery store, at dinner with friends?
- Nothing written hot: if a draft argues with anyone, it gets a cooling-off
  read first.
- Deleting doesn't unpublish: treat every post as permanent.
- If anything is borderline, stop and ask Donray. Never decide alone.

**Themes (repeat these, build identity):** player-coach leadership, frontend
architecture decisions, onboarding/billing UX lessons, small-team leverage,
engineering career craft. Roughly 70% technical, 30% management/opinion.

**Cadence:** one solid post every 2 weeks, sustained. A scheduled nudge
(`blog-topic-nudge`, every other Saturday morning) reviews recent frontend
and AI news and brings Donray 3-5 topic ideas; he picks one (or brings his
own) and the `blog-writer` skill takes it from there. Missing weeks is fine;
abandoning the blog is the failure mode.

## Testing

- `npm run test:unit` — Vitest (`*.test.ts(x)` next to source)
- `npm run test:e2e` — Playwright against a production build
- `npm test` — both
- Add tests for new behavior, especially security and analytics logic.

## Auto-merge convention

- This repo has GitHub "Allow auto-merge" and "Automatically delete head branches" turned on. A repo workflow (`.github/workflows/auto-merge.yml`) enables auto-merge on every PR automatically (merge method `--merge`); agents do not need to add the `auto-merge` label or run `gh pr merge --auto` themselves.
- Auto-merge only fires when the `main` ruleset's required checks are green (Build, Lint, Unit tests, E2E tests, semantic-title).
- Never disable auto-merge on someone else's PR.
