# Confluence Colorado — confluenceco.org

Website redesign for [Confluence Colorado](https://confluenceco.org), a Denver-based 501(c)(3) nonprofit connecting youth to land, water, and community through environmental stewardship and outdoor education programs.

> *the confluence of people and place*

## Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + TypeScript (Vite) |
| Styling | Tailwind CSS 3 with custom brand tokens |
| Animation | Framer Motion (scroll-driven) |
| Routing | React Router v6 |
| Icons | Phosphor (`@phosphor-icons/react`) |
| Content | Markdown + YAML (projects, program areas, news) parsed at build with `js-yaml` + `react-markdown` |
| Search | Client-side index over projects, program areas, news, and key pages |
| Translation | Google Website Translator widget (EN/ES) behind a custom control |
| Hosting | Vercel (auto-deploy from `main`) |
| Analytics | Plausible (cookieless, privacy-first) + Vercel Analytics (`@vercel/analytics/react`, mounted at the app root; enabled in the Vercel dashboard) |
| SEO / Social | Open Graph + Twitter Card meta in `index.html`; branded share image at `public/og-image.png` |
| Linting | ESLint (flat config) with `eslint-plugin-jsx-a11y` — accessibility rules over `src` |
| CI/CD | GitHub Actions — lint + type-check + build, and Playwright e2e, on every push/PR |
| E2E tests | Playwright (`npm run test:e2e`), run once per site (Colorado, California) — host routing, link-preview tags, donate, and the Spanish / Google Translate behaviors |
| Payments | Stripe Checkout (hosted redirect via Vercel serverless `/api/*`) — donate flow built (Phase 4): one-time + monthly, optional fee-cover, per-project attribution |
| Email | Mailchimp (Phase 4 — not yet integrated) |

## Local Development

```bash
npm install
npm run dev
```

App runs at `http://localhost:5173`.

### Two sites, one app (Colorado + California)

The same build serves **confluenceco.org** and **confluence-ca.org** (Confluence
California, a program of Confluence Colorado). The request hostname picks the
site config in [`src/site/sites.ts`](src/site/sites.ts): name, lockup word, contact
email, hero photo and scrims, and home copy. Components read it with `useSite()`,
and module-level code reads `CURRENT_SITE`. `main.tsx` sets `<html data-site="co|ca">`
before the first render, and brand colors are CSS variables in `src/index.css`.
California's "Coast" palette overrides them under `[data-site="ca"]`.

**Content scoping.** Projects (front matter) and news posts (`news.yaml`) take an
optional `sites` list, and anything without one shows on Colorado only:

```yaml
sites: [co, ca]   # both sites
sites: [ca]       # California only
```

`src/data/programs.ts` and `news.ts` filter to the current site, so the project
grid, area pages, footer links, related projects, search and "The current" all
follow the filter. A project from the other site returns "Project not found".
Program areas (`areas.yaml`) are shared. When a site has no projects,
`/projects` shows a "programs launching soon" panel instead of an empty grid.

**Routing on the edge.**
- `scripts/prerender-og.mjs` writes California copies of every public route under
  `dist/_sites/ca/`, with the California title, OG/Twitter tags, canonical,
  favicon and Plausible domain. Colorado's output at the dist root is unchanged.
- [`middleware.ts`](middleware.ts) (Vercel Routing Middleware) rewrites
  California-host page requests to `/_sites/ca/…`, and 308s `/admin*` and `/login`
  to www.confluenceco.org.
- `vercel.json` falls back to `/_sites/ca/index.html` for California paths that
  have no prerendered file.
- Site hosts, origins and OG images live in `src/site/sites.json`, which is shared
  by the app, the prerender script and the middleware.
- Analytics: both sites report to the one Plausible site (`confluenceco.org`);
  filter by hostname in the Plausible dashboard to see California alone.

To check California routing on a Vercel preview URL before the domain is
attached, send the preview-only override header:

```bash
curl -s -H "x-confluence-site: ca" https://<preview>.vercel.app/donate | grep og:url
```

To preview California locally:

```bash
VITE_SITE=ca npm run dev
```

## Build & Deploy

```bash
npm run build   # type-check + production build → dist/
npm run preview # preview the production build locally
```

Vercel deploys automatically on every push to `main`. Pull requests get a preview deploy URL via the Vercel GitHub integration.

CI runs on every push and PR — a type-check/build job and a Playwright e2e job:
- `eslint .` — accessibility lint (`eslint-plugin-jsx-a11y`); also `npm run lint:a11y`
- `tsc --noEmit` — type-check
- `vite build` — production build validation
- `npm run test:e2e` — Playwright tests (`e2e/`) against the production build,
  run twice: project `colorado` at `localhost:4173` and project `california` at
  `www.confluence-ca.org:4173` (Chromium maps that host to this machine).
  [`scripts/e2e-server.mjs`](scripts/e2e-server.mjs) serves `dist/` through the
  real `middleware.ts` plus vercel.json's rewrites, so the California project sees
  the same routing as production. `e2e/site.spec.ts` covers per-host behavior
  (`data-site`, lockup, footer, admin redirect, OG/Twitter tags, donate fund and
  return URLs); the rest guard donate flows and the Google Translate / Spanish
  behaviors. Colorado-only specs are excluded from the California project in
  `playwright.config.ts`. Locally these auto-build and serve; run
  `npx playwright install chromium` once first.

## Domain & DNS

DNS cutover is **complete** — `confluenceco.org` points at Vercel and the site
is public and live. The old WordPress site is gone.

**The canonical host is `www.confluenceco.org`.** The apex `confluenceco.org`
**307-redirects to `www`** (apex → www, not the other way around). The
registrable domain is `.confluenceco.org`.

Why the host direction matters when writing code:
- **Cookies** must be set/cleared on the registrable domain (`.confluenceco.org`),
  not just the `www` host — a subdomain can't clear a parent-domain cookie.
  This bit the Google Translate language toggle (the `googtrans` cookie Google
  sets on `.confluenceco.org` survived a `www`-only clear); the translate
  control now writes/clears across host-only + every suffix down to the
  registrable domain. Keep that in mind for any future cookie use.
- **Absolute URLs** (e.g. the Stripe `success_url`/`cancel_url`) that target the
  apex resolve fine but take a 307 hop to `www`; prefer `www.confluenceco.org`
  to skip it.

Records currently set at the registrar (Vercel's post-IP-expansion
recommendations):

| Type | Name | Value |
|---|---|---|
| `A` | `@` | `216.150.1.1` |
| `CNAME` | `www` | `71066fdf5b7e439a.vercel-dns-016.com.` |

(The older `76.76.21.21` apex / `cname.vercel-dns.com` `www` values also work.)
Vercel issues and renews TLS automatically.

## Brand

**Colors** (derived from the official logo):

| Token | Hex | Usage |
|---|---|---|
| `cc-navy` | `#004667` | Primary — nav, footer, headings |
| `cc-sky` | `#009dd6` | River Blue — large display + decorative/brand accents |
| `cc-sky-ink` | `#006d94` | Sky **text on light** backgrounds (AA ≥ 4.5:1) |
| `cc-sky-bright` | `#5cc3ea` | Sky **text on navy/dark** backgrounds (AA ≥ 4.5:1) |
| `cc-orange` | `#b44b00` | Accent — donate button, highlights |
| `cc-sage` | `#6B8F71` | Nature/growth accents (large/decorative) |
| `cc-sage-ink` | `#4a6b51` | Sage **text on light** backgrounds (AA ≥ 4.5:1) |
| `cc-clay` | `#7a4a28` | Earthy brown — Public Health/urban-ag area (AA both ways on light) |
| `cc-sand` | `#F5E6D3` | Backgrounds — cards, warm sections |
| `cc-warm` | `#F8F4F0` | Alternate section backgrounds |
| `cc-slate` | `#2C3E50` | Dark sections |
| `cc-dark` | `#1A1A2E` | Deep — utility bar, high-contrast |
| `cc-stone` | `#5b626e` | Secondary text, captions (AA on white/warm/sand) |

(Tokens are defined in [`tailwind.config.js`](tailwind.config.js).)

> **Contrast note:** `cc-sky` and `cc-sage` are mid-tones that fail WCAG AA for
> small text against both light and dark backgrounds, so they're reserved for
> large display text, fills, and decoration. For body/label text use the `-ink`
> shades on light backgrounds and `cc-sky-bright` on navy/dark.

**Program-area colors** — each of the 6 program areas maps to one brand token (via `colorToken` in [`areas.yaml`](src/content/areas.yaml) → class sets in [`src/components/programs/areaColors.ts`](src/components/programs/areaColors.ts)). The home "What We Do" cards use the same colors.

| Program area | Token |
|---|---|
| Youth Pathways | `cc-orange` |
| Watershed Restoration | `cc-sky` |
| Natural Resource Conservation | `cc-sage` |
| Outdoor Recreation & STREAM | `cc-navy` |
| Community Engagement | `cc-slate` |
| Public Health & Urban Agriculture | `cc-clay` |

**Fonts** (Google Fonts):
- **Jost** — display/headings **and** body (single brand typeface from the logo)
- **Merriweather** — pull quotes and accent text (`font-accent`)

**Logo** — all three treatments (bug, stacked, horizontal) are inline React SVG components in [`src/components/Logo.tsx`](src/components/Logo.tsx). They accept a `variant` prop (`"dark"` swaps navy → white for use on dark backgrounds without losing the blue + orange).

## Information architecture

Two nouns drive the site, and the distinction matters:

- **Program Areas** — the **6 fixed categories** the org organizes its work by: Youth Pathways, Watershed Restoration, Natural Resource Conservation, Outdoor Recreation & STREAM, Community Engagement, Public Health & Urban Agriculture. Defined in [`src/content/areas.yaml`](src/content/areas.yaml). Each has its own color token (see Brand). Live at `/program-areas/:slug` (per-area project list — there is **no** standalone index page; the grid lives atop `/projects`).
- **Projects** — the specific, named initiatives (First Creek, SPRAY Council, LGCP, Green Workforce Pathways, etc.). A growing set. Live at `/projects` (list) and `/projects/:slug` (detail). Each project lists a flat `areas: string[]` — **one or more** program areas it fits into, with **no primary/lead** designation. Project `status` is `active` or `completed`.

> **Naming note:** the product-facing surface says *Projects* and *Program Areas*, but internal code identifiers were deliberately left as `Program` / `programs.ts` / `src/content/programs/*.md` to limit churn. That split is intentional — the rename is *not* incomplete.

Legacy `/programs`, `/programs/:slug`, `/focus-areas*`, and `/program-areas` (index) all redirect (client-side in [`src/routes/redirects.ts`](src/routes/redirects.ts) + server-side in [`vercel.json`](vercel.json)).

## Project Structure

Projects, program areas, and news are **content-driven**: projects are Markdown + YAML
files in `src/content/programs/`, tagged with program areas from `src/content/areas.yaml`.
`src/data/` loads and schema-validates that content at build time. Pages render it through
shared templates — there are no per-project page components.

```
src/
├── content/          # Authoring source (no code)
│   ├── programs/*.md # One file per project (frontmatter + Markdown body)
│   ├── areas.yaml    # Program-area taxonomy (6 areas, each with a color token)
│   └── news.yaml     # News timeline entries
├── data/             # Loads + validates content, builds derived data
│   ├── programs.ts   # Parse/validate project frontmatter → Program[]; programsByArea()
│   ├── areas.ts      # Program areas
│   ├── news.ts       # News posts
│   ├── searchIndex.ts# Client-side search index (projects, program areas, news, pages)
│   └── types.ts
├── components/
│   ├── Logo.tsx      # CCBug, CCStacked, CCHorizontal (inline SVG)
│   ├── Nav.tsx       # Fixed header: utility strip + nav row, dropdown + mobile overlay
│   ├── UtilityBar.tsx       # Slim top strip — translate + search triggers
│   ├── TranslateControl.tsx # EN/ES via Google Website Translator widget
│   ├── SearchModal.tsx      # Site search overlay
│   ├── Footer.tsx
│   ├── Hero.tsx
│   ├── ImpactBar.tsx
│   ├── ProgramCards.tsx     # Home "What We Do" — the 6 program areas (colors aligned to area tokens)
│   ├── TestimonialCarousel.tsx
│   ├── CTASection.tsx
│   ├── programs/     # ProgramHero, ProgramBody, ProgramCard, AreaTag, areaColors, filters, meta, etc.
│   ├── donate/       # Donate flow: FrequencyToggle, AmountSelector, FeeCoverToggle, ImpactFraming, ProgramContext
│   └── news/         # LatestNews, NewsPost
├── pages/            # Route-level pages (templates, not per-project)
│   ├── Home.tsx
│   ├── About.tsx / AboutTeam.tsx
│   ├── Programs.tsx / ProgramDetail.tsx      # /projects + /projects/:slug (Programs.tsx also hosts the program-area grid)
│   ├── ProgramArea.tsx                        # /program-areas/:slug (per-area project list; no index page)
│   ├── Impact.tsx
│   ├── GetInvolved.tsx                        # audience cards → mailto Shane
│   ├── Donate.tsx / DonateThankYou.tsx        # /donate + /donate/thank-you (Stripe Checkout)
│   ├── News.tsx
│   ├── Privacy.tsx                            # /privacy (privacy policy — CCPA/CPA)
│   └── NotFound.tsx                           # friendly 404 — home / search / donate
├── lib/donate.ts         # Shared donate constants + fee math (also imported by the serverless API — keep Vite-free)
├── routes/redirects.ts   # Legacy /programs/* + /focus-areas/* → /projects /program-areas
├── layouts/Layout.tsx    # Nav + Footer wrapper, scroll-to-top on route change
├── hooks/                # useCountUp, useInView, useReducedMotion
└── index.css             # Tailwind base + component layer (btn-*, heading-*, etc.)
```

Serverless functions live at repo-root `api/` (outside `src/`, so they're excluded
from the Vite build and the `tsc`/ESLint pass — Vercel compiles them independently):

- `api/create-checkout-session.ts` — `POST` → creates a Stripe Checkout Session (one-time
  `payment` or monthly `subscription`), returns `{ url }` for a client-side redirect.
- `api/checkout-session.ts` — `GET` → returns a non-sensitive session summary (amount, mode,
  program) to personalize the thank-you page. No PII is exposed.

Both read `STRIPE_SECRET_KEY` (server-only) and pin the Stripe API version. To run the flow
locally, copy `.env.example` → `.env.local` with Stripe **test** keys and use `vercel dev`
(`npm run dev` serves the SPA but not the `api/` functions).

## Build Phases

| Phase | Scope | Status |
|---|---|---|
| 0 — Foundation | Routes, layout, nav, footer, CI, Plausible | Complete |
| 1 — Home Page | Hero, impact bar, program cards, testimonials, CTA | Complete |
| 2 — About & Team | Mission/values, timeline, team grid, partner logos | In progress (placeholder copy) |
| 3 — Projects IA | Content-driven projects + program areas (Markdown/YAML); flat area tagging, per-area colors, detail + per-area templates | Complete |
| 4 — Donate & Get Involved | Get Involved reach-out hub (audience cards → mailto) + Stripe donate flow; Mailchimp pending | Get Involved + Stripe donate flow done; email (Mailchimp) pending |
| 5 — Impact & News | Impact goals page + News timeline | Complete (awaiting real metrics) |
| — Site utilities | Search overlay + EN/ES Google Translate in a top utility bar | Complete |
| 6 — Polish & Launch | A11y audit, SEO, Lighthouse, DNS cutover | DNS cut over — site is **public & live**; A11y AA pass + privacy policy + social/OG share tags done; Lighthouse polish remaining |
| 7 — Post-Launch | Headless CMS, events calendar | Future |

## Content Pending from Shane Wright

The following content is placeholder and needs to be replaced before launch:

- [x] Verbatim mission statement (approved by Shane 2026-05-29 — current copy stands)
- [x] Vision & values statements — approved by Shane 2026-05-29 (current copy stands)
- [x] Org history / key milestones (2022–present) — approved by Shane 2026-05-29 (current copy stands)
- [x] Real impact metrics / outcomes data (ImpactBar numbers) — confirmed by Shane 2026-05-29
- [x] Verbatim testimonial quotes (Beverly Grant, Braylen Aldridge, Cam Juarez) — approved by Shane 2026-05-29
- [x] Team bios + photos (staff, board, program leads) — approved by Shane 2026-05-29
- [x] EIN (footer shows 88-1757678)
- [x] Partner logos — deferred to post-launch (Shane 2026-05-29); not a launch blocker
- [x] Project copy review for all projects (drafted in `src/content/programs/`) — confirmed for now by Shane 2026-05-29
- [x] Donation impact framing copy — provisional copy in [`src/lib/donate.ts`](src/lib/donate.ts) is **good to go for launch** (Shane 2026-05-29). Revisiting preset tiers + refund-policy wording down the road (post-launch refinement, not a blocker).

## Donate Launch Checklist (Stripe dashboard — Ben)

The donate flow is built; these are dashboard-only config tasks (no code) that
Ben owns and that gate the donate **launch**, not the build. Test in Stripe
test mode first, then repeat the per-mode items (receipts) in live mode.
**All complete as of 2026-05-29 — the donate flow is live-ready.**

- [x] `STRIPE_SECRET_KEY` set to a **live** key in Vercel (Production)
- [x] Nonprofit rate approved (2.2% + 30¢) — keeps the fee-cover figure accurate
- [x] Automatic email receipts on (per-mode), with the tax-deductibility statement
- [x] Statement descriptor set (`CONFLUENCE COLO`)
- [x] Checkout/receipt branding — logo, brand color `#004667`, support email
- [x] Bank account connected + payout schedule set
- [x] (Recommended) swap `STRIPE_SECRET_KEY` for a restricted key
- [x] Radar fraud rules — enabled the free built-in defaults (CVC-fail →
  Block, AVS/postal-fail → Block, Request 3DS if supported). Custom rules +
  the review queue need Radar for Fraud Teams ($0.07/txn) — skipped, not worth
  it at our volume. Built-in card-testing rate limiting is automatic on all
  tiers.

## Privacy & Compliance

The site collects personal information in two places — donations (via Stripe)
and, once wired, email sign-ups (via Mailchimp) — which brings it under
California's CCPA/CPRA and Colorado's CPA. A privacy policy is published at
`/privacy` ([`src/pages/Privacy.tsx`](src/pages/Privacy.tsx)) and linked from the
footer.

- **Coverage** — standard nonprofit boilerplate: what we collect, how it's used,
  Stripe as processor (we never see or store full card data), "we do not sell
  your data," CCPA/CPA rights (know / access / correct / delete / opt out of
  sale), data retention, children's privacy, and contact info. Bump the
  `LAST_UPDATED` constant in the page whenever the policy changes.
- **No cookie banner needed** — both analytics tools are privacy-respecting:
  Plausible is cookieless and Vercel Analytics sets no cross-site tracking
  cookies. The site sets no advertising/tracking cookies.
- **Before launch** — the policy is boilerplate; have counsel skim it, and
  confirm the Stripe receipt carries the tax-deductibility statement (see the
  Donate checklist above).

## SEO & Social sharing

- **Meta** — title, description, Open Graph, and Twitter Card tags live in
  [`index.html`](index.html). Because the site is a client-rendered SPA, every
  route shares the homepage's card; per-page cards would require
  prerendering/SSR.
- **Share image** — `public/og-image.png` (1200×630 @2×) is a branded logo +
  tagline card that unfurls when a link is pasted into Slack, iMessage,
  Facebook, LinkedIn, X, etc.

## Facebook → The current

New Facebook Page posts become draft news entries for admins to review at
`/admin/news`.

- **Sync** — [`api/social/sync.ts`](api/social/sync.ts) runs daily at 15:00 UTC (Vercel
  Cron), or on demand from the **Check Facebook now** button. It fetches Page posts
  newer than the latest `news.yaml` date through the Graph API. Each post's images
  are copied into the `social-post-images` Supabase bucket (Facebook CDN links
  expire), Claude drafts a title, slug, alt text and tags while keeping the
  author's own wording, and the post is queued in `social_posts` as `pending`.
  Text-less posts are skipped. Up to 5 posts are drafted per run.
- **Publish** — [`api/social/publish.ts`](api/social/publish.ts) makes one commit on
  `main` through the GitHub API. The commit prepends the entry to
  `src/content/news.yaml` and adds the image as `public/news/<slug>.<ext>`.
  Vercel deploys that commit like any other push. Git stays the source of
  truth for the public feed.
- **Env (Vercel Production)** — `FB_PAGE_ID`; `FB_PAGE_TOKEN`, a Page token with
  `pages_read_engagement` (use a Meta *system user* token so it doesn't expire
  after about 60 days); `GITHUB_TOKEN`, a fine-grained PAT scoped to this repo
  with Contents read/write; `GITHUB_REPO` (`bwright77/confluence-co`); and the
  existing `ANTHROPIC_API_KEY`, `CRON_SECRET`, and `SUPABASE_*`. Optional:
  `FB_GRAPH_VERSION` (default `v23.0`).

## Accessibility

All components are built to WCAG 2.1 AA targets:
- Skip-to-content link on every page
- Visible focus indicators (`focus-visible` with `cc-sky` outline)
- ARIA labels on all interactive elements and landmark regions
- `prefers-reduced-motion` — all animations and auto-advance disabled
- Semantic HTML throughout
- **Color contrast** — text meets AA (≥ 4.5:1); see the contrast note under
  [Brand](#brand) for the `-ink` / `-bright` text shades
- **Keyboard** — desktop nav dropdowns open via click/Enter and close on
  Esc/blur; the mobile menu and search overlay trap focus, close on Esc, and
  restore focus to their trigger on close (`useFocusTrap`)
- **Carousel** — the testimonials auto-advance has a visible pause/play control
  (WCAG 2.2.2) in addition to the reduced-motion halt
- **Enforced in CI** — `eslint-plugin-jsx-a11y` runs on every push/PR via
  `npm run lint` (see [Build & Deploy](#build--deploy))

## Translation (EN/ES)

The site offers English/Spanish via the **Google Website Translator** widget,
driven by a custom control ([`src/components/TranslateControl.tsx`](src/components/TranslateControl.tsx))
— the real Google widget is rendered hidden and its `<select>` is driven
programmatically. Google rewrites the live DOM (wraps text in `<font>`, injects
a banner, sets the `googtrans` cookie), which conflicts with React in a few
predictable ways. The smoke tests in [`e2e/translate.spec.ts`](e2e/translate.spec.ts)
guard each one. **When adding or changing UI, keep these rules in mind:**

1. **Conditionally-mounted text isn't translated.** Google translates on its
   initial pass; nodes mounted only on interaction (`{open && <…>}`) stay in
   English while the page is Spanish. Always render UI text and hide it with CSS
   (`hidden`/`display:none`) — don't unmount. (Bit the nav dropdown, search
   overlay, and projects filter empty-state.) Always-in-DOM-but-CSS-hidden
   (opacity/visibility, like the mobile menu) is fine.
2. **Animated/updating text nodes freeze.** When Google wraps a node React is
   updating, the count stops. Mark the changing element `translate="no"` (digits
   need no translation); keep labels/`aria-label` outside it. (Count-up stats.)
3. **The injected banner** is suppressed in [`src/index.css`](src/index.css) by
   hiding the whole `.skiptranslate` banner wrapper and resetting `body { top }`
   — hide the wrapper, not a specific child, since Google renames the markup.
4. **Cookies** are set/cleared across the registrable domain `.confluenceco.org`
   (the canonical host is `www`; see [Domain & DNS](#domain--dns)) — clearing
   only the `www` host leaves a stale cookie and the page stays translated.
5. **Genuinely runtime strings** (e.g. "No results for *query*", a Donate error)
   can't be pre-rendered and are left to Google's mutation observer.
6. `translate="no"` is intentional on the brand wordmark, the translate
   control's own dropdown, and the footer address — leave those untranslated.

> The e2e tests assert DOM contracts (e.g. "this text is in the DOM at load"),
> not Google's live output. Always verify a translation change by switching to
> **Español** on `www.confluenceco.org`.

## Contact

Shane Wright, Executive Director — shane@confluenceco.org — (303) 815-7613
# mobettagreen
