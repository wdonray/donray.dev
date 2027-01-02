# Design audit, Jan 1, 2027: spec and checklist

Approved direction: implement the Jan 1, 2027 audit as one giant PR.
This is the one approved exception to the one-PR-per-task rule in
`AGENTS.md`. Donray reviews each change with before/after desktop and
390px screenshots before production.

## Approval gate

- The PR stays **draft** until Donray gives explicit visual approval.
- **No merge without visual approval**, even when CI is green. The
  usual auto-merge convention does not apply to this PR.
- Screenshots gate the review but are never committed to the repo.
- No deploy, version bump, or release from this branch before approval.

## Locked rules

- Father-and-son hero stays visible, natural soft warm grade.
- Search/social snippet plain, no player-coach there; on-site
  player-coach only where substantiated.
- Headline minimalist role plus company, no project metrics.
- Analytics UI discloses estimates and limits beside the numbers.
- All user-facing strings translated en/es/zh/tl; blog bodies English
  with `lang="en"` on localized routes.
- No Bombadil package or CI change.
- No em dashes in user-facing copy.
- Screenshots are review artifacts only, never committed.

## Batch 1: truth and positioning

- [x] One analytics methodology everywhere; estimated uniques labeled;
      absolute claims removed.
- [x] Live stats qualifier beside the numbers.
- [x] Years, Uses Vue claim, axe coverage claim, resume label and
      filename corrected where safe.
- [x] Principles ending routes conversations, not job pitches.
- [x] Schema and llms.txt location granularity matches visible
      NYC Metro; unsubstantiated extra claims removed.

## Batch 2: orientation and states

- [x] Header works at 768px and 200% zoom in all locales; current
      location state visible.
- [x] Nav order matches homepage order.
- [x] Project back and next actions; discontinued status on cards.
- [x] Branded localized 404; unknown blog slug is a real 404; global
      error escape.
- [x] Skip link, focus-visible system, mobile header focus safety,
      reduced motion, accessible names, 44px targets.

## Batch 3: duplication, metadata, locales

- [x] Player-coach and team-size repetition reduced; hero CTA intent
      qualified.
- [x] Project and blog duplication shortened; blog ending next step;
      English note hidden on English pages.
- [x] Page-specific metadata and localized OG title and alt.
- [x] Tagalog review, hardcoded strings, Privacy language clause,
      analytics chart table and summary.

## Batch 4: visual system and docs

- [x] One secondary-page header, type, and container system aligned to
      the homepage editorial language: `PageShell` and `PageHeader`
      (display serif titles, mono khaki eyebrow, hairline) for blog,
      principles, uses, analytics, version, privacy, terms, project, and
      404 pages, with consistent container edges and padding tokens.
- [x] Editorial de-carding where hairline rules suffice: blog index,
      uses, analytics, version, live stats, table of contents. Cards that
      remain are shadowless; `CardTitle` is a real heading.
- [x] Featured PatternSpell decorative bars removed. Blank project
      tiles replaced with intentional initials marks; project icons are
      centered with consistent bordered tiles on cards and detail pages.
- [x] CTA label and case system: sentence case, destination-specific
      labels in all locales; visible label and accessible name agree.
- [x] Calm version offline inline status with retry; no duplicate
      error toast for a version fetch failure. Toasts dedupe, cap at 3,
      and respect safe-area insets and stacking order.
- [x] Footer coffee decision: keep it as a labeled visible link
      ("Buy me a coffee" with icon), not a mystery icon among social
      profiles. Accessible name starts with the visible label.
- [x] Component defaults encode 44px targets (Button default, small,
      large, and icon sizes); badges wrap long localized labels; unused
      primitives deleted (drawer, separator, tooltip, section-subheader).
- [x] Print and forced-colors basics; theme-color and color-scheme
      cover dark; MDX tables and code are focusable labelled scroll
      regions with `scope="col"` headers; dual Shiki themes for dark code.
- [x] Homepage section headings do not depend on animation opacity:
      headings are static and motion initial states keep opacity 1, so
      print, no-JS, reduced motion, and full-page screenshots show all
      content without IntersectionObserver firing.
- [x] Docs and agent rules updated (`AGENTS.md` design, copy,
      accessibility, analytics, locale, and orientation rules, plus this
      file) so progress cannot revert.

## Verification

Run before requesting visual review, and record results in the PR:

- [ ] `npx oxfmt` on changed files (formatting check clean).
- [ ] `npm run lint`
- [ ] `npm run typecheck`
- [ ] `npm run check:translations`
- [ ] `npm run test:unit`
- [ ] Production build (`npm run build`).
- [ ] E2E and accessibility (`npm run test:e2e`, axe-core WCAG 2.2 AA).
- [ ] Before/after full-page screenshots, desktop 1440 and mobile
      390: home, blog index and post, project, principles, uses,
      analytics state, version state, 404, menu and language, tablet
      Tagalog. Screenshots shown in chat, never committed.
- [ ] Design critic compares the build to this spec element by element
      before Donray review.
- [ ] Donray explicit visual approval recorded before the PR leaves
      draft or merges.
