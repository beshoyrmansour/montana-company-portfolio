# Website health — 17 December 2026

The current checkout has 20 direct dependency updates, an updated `@swc/helpers` override, and a clean full npm vulnerability audit. Next.js remains 16.5.3 with `experimental.agentUpgrade: 'security'`. Changes are local and uncommitted; this report is not deployment acceptance.

## Dependencies

| Package                | Before  | After   |
| ---------------------- | ------- | ------- |
| `@hookform/resolvers`  | 5.9.2   | 7.0.22  |
| `lucide-react`         | 1.59.0  | 1.94.0  |
| `next-intl`            | 4.14.9  | 4.17.4  |
| `react-hook-form`      | 7.90.0  | 7.93.0  |
| `tailwind-merge`       | 3.7.0   | 3.7.3   |
| `@playwright/test`     | 1.64.1  | 1.66.0  |
| `@tailwindcss/postcss` | 4.3.3   | 4.3.5   |
| `@types/node`          | 24.19.2 | 24.19.5 |
| `@types/react`         | 19.3.0  | 19.3.4  |
| `@vitejs/plugin-react` | 6.1.2   | 6.3.1   |
| `autoprefixer`         | 10.6.1  | 10.7.1  |
| `lint-staged`          | 17.6.0  | 17.7.0  |
| `postcss`              | 8.5.30  | 8.5.35  |
| `prettier`             | 3.9.10  | 3.10.3  |
| `sharp`                | 0.35.5  | 0.35.6  |
| `tailwindcss`          | 4.3.3   | 4.3.5   |
| `tsx`                  | 4.23.15 | 4.23.16 |
| `typescript-eslint`    | 8.71.2  | 8.76.0  |
| `vite`                 | 8.3.4   | 8.4.4   |
| `vitest`               | 5.0.5   | 5.1.2   |

The `@swc/helpers` override moved from 0.5.23 to 0.5.24. Transitive fixes were applied with `npm audit fix`, without `--force`. The full audit went from 11 findings (including 2 critical and 1 high) to **0**, including development dependencies. `npm ls --depth=0` passes. No new application dependencies were added.

Three intentional compatibility holds remain in `npm outdated`:

| Package     | Installed | Newest major | Reason                                                                             |
| ----------- | --------- | ------------ | ---------------------------------------------------------------------------------- |
| ESLint      | 9.39.5    | 10.17.0      | Installed React and JSX accessibility plugins do not declare ESLint 10 support.    |
| TypeScript  | 6.0.3     | 7.0.2        | Current typescript-eslint and Next lint config peers require TypeScript below 6.1. |
| @types/node | 24.19.5   | 26.6.12      | Matches the production Node 24 runtime and project engine constraint.              |

Verification used Node 24.22.1 and npm 12.2.2. npm's existing install-script restrictions were preserved. Audit tools were installed only under temporary directories, outside the app dependency tree.

## Repairs

- German article bodies now survive schema parsing. Filled 15 missing German values in authored page data; proper names/brand terms remain unchanged where appropriate. Recursive content audit: 705 localized objects with no missing locale values. All 93 message leaves have key and interpolation parity across en/ar/fr/de. This measures authored data, not every hardcoded JSX string.
- Content validation now covers all six page JSON files. Added German-body and structured-data regressions, and fixed Vitest alias ordering so content imports resolve correctly.
- Product varieties use `ProductGroup` with `hasVariant`; current department bylines use `Organization`. These match [Schema.org's variant relationship](https://schema.org/hasVariant) and [Google's Article author types](https://developers.google.com/search/docs/appearance/structured-data/article).
- Shared colors, badges, calendar/filter labels, header accessible names, export description lists, footer headings, and carousel heading structure were repaired. Deleted two unused legacy components after verifying no callers; React Hooks checks now retain their normal error severity. Lint has zero warnings/errors.
- Homepage uses 13 smaller WebP copies (including the logo), with original assets retained. Hero loading priority is explicit; below-fold product/certification images no longer compete as priority downloads. Certificate images have dimensions.
- Latin fonts retain current-content glyphs and standard Latin/accent/punctuation ranges, with variable weights 400–700; Signika's unused grade axis is fixed to its default. Required glyphs and axes were asserted, and browser rendering was inspected. Arabic fonts are unchanged. Regeneration details are in `src/assets/fonts/README.md`.
- Removed `public/llms.txt`, which shadowed the maintained route. A browser request test now verifies the rendered full-content link.

## Verification

| Gate                       | Result                                                                 |
| -------------------------- | ---------------------------------------------------------------------- |
| `npm run lint`             | PASS; zero warnings/errors                                             |
| `npm run typecheck`        | PASS                                                                   |
| `npm run content:validate` | PASS                                                                   |
| `npm run routes:check`     | PASS                                                                   |
| `npm test`                 | PASS; 14 tests in 3 files                                              |
| `npm run build`            | PASS; content/route/SEO guardrails, 591 generated pages                |
| `npm run test:e2e`         | PASS; 44 desktop/Pixel 5 emulation checks                              |
| Full HTTP sitemap crawl    | PASS; 320 pages, no failures                                           |
| axe WCAG 2/2.1 A/AA checks | PASS; 24 cases, zero violations, runtime errors or horizontal overflow |
| `npm audit`                | PASS; zero vulnerabilities                                             |
| `npm ls --depth=0`         | PASS                                                                   |

The crawl checked HTTP status, canonical URLs, all five hreflang entries, one H1, descriptions, JSON-LD parsing, and referenced local image existence. Accessibility coverage used 1440px and 390px viewports on home, about, catalog, product, news index/article, contact, markets, export, Arabic home/contact, and a German article. Screenshots were inspected for the desktop hero, mobile hero/footer, and Arabic RTL hero. The contact test verifies draft preservation and retry using mocked API responses; it does not send real inquiries.

## Performance

Lighthouse 13.9.0, local production server, fresh Chromium sessions, default simulated mobile and desktop preset. These are single-run laboratory measurements, not field Core Web Vitals or deployed measurements. The baseline was measured after the first health repairs and before image/font optimization.

| Mode    | Performance | LCP         | Page transfer  |
| ------- | ----------- | ----------- | -------------- |
| Mobile  | 70 → 88     | 7.6s → 3.9s | 6.34 → 2.93 MB |
| Desktop | 95 → 100    | 1.4s → 0.7s | 6.03 → 2.73 MB |

Final scores on both profiles: Accessibility **100**, SEO **100**, Agentic Browsing **100**, Best Practices **96**. Layout shift is **0**. Mobile Speed Index improved from 6.5s to 1.5s; total blocking time was 3ms in the final run. Mobile transfer fell by about 54%.

Best Practices loses points only because `/_vercel/insights/script.js` returns 404 on the local Next server. The real production script endpoint was checked separately and returned HTTP 200; analytics was not disabled to improve the local score.

## Remaining findings and limits

**P0: 0 found. P1: 1 known localization issue. P2: 2 follow-ups.**

- **P1 — authored UI translation:** `src/app/[locale]/export/[country-slug]/page.tsx:80` and `:183` still contain English metadata/headings on non-English routes; labels include “Lead Time”, “Shipping Route”, and “Certifications”. `src/app/[locale]/page.tsx:349` contains an English certification paragraph. Arabic/French/German native-language review and translation of these existing hardcoded strings remain a separate copy pass. Complete JSON key coverage must not be represented as complete translated UI coverage.
- **P2 — mobile LCP:** the simulated 3.9s LCP remains above the 2.5s good threshold. Image/font work materially improved it, but further mobile work and deployed field measurement are warranted. Vercel runtime image optimization remains disabled because the existing project configuration records prior quota-related HTTP 402 failures.
- **P2 — local deployment tooling:** the session reports Vercel CLI 65.7.0 with 69.4.0 available. Strongly recommend `npm i -g vercel@latest` before deployment work. No global CLI installation was changed.

The live homepage was checked read-only: HTTPS resolves to `https://www.montanaeg.com/en` with correct production canonical/OG origin and HSTS, content-type, frame, referrer and permissions headers. Local `BASE_URL` defaults to the non-www origin; existing production configuration correctly supplies www. No origin configuration was changed.

Independent SEO/i18n reviewers could not start because their configured model was unavailable (`Unknown model lmstudio/qwen/qwen3-coder-30b`). The audits were completed directly; there is no claim of independent review. The missing OpenWolf always-on rule file and unavailable handoff-observations command were handled using the available OpenWolf skill and project files.

No deployment, push, real email delivery, physical-device, Safari, Firefox, manual screen-reader certification, or field performance check was performed. Business claims, certification validity, new author identities, Wikidata/directory listings, and per-market commercial copy require owner input rather than invented content.

Local logs and screenshots are in `/private/tmp/montana-health-checks/`; these are temporary artifacts. Core checks can be reproduced with the package scripts above. The earlier Next upgrade's success telemetry was already sent exactly once; this health pass did not resend it.
