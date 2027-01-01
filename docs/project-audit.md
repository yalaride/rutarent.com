# RutaRent web — project audit

Single-file overview of how this site is built, how the repo is organized and progressing, design-system issues, and which routes use (or lack) mock data.

**Snapshot date:** 2026-12-17  
**Package name:** `RutaRent-web` (`package.json`)  
**Brand in UI/config:** RutaRent (repo folder / host may still say voyrent.com)  
**Stack:** Next.js 16 App Router · React 19 · next-intl · Zod · Tailwind 4 · shadcn/Radix  
**Dev server:** `npm run dev` → port **3010**

---

## 1. What this website is

RutaRent web is the **public marketplace frontend** for comparing rental cars across cities, languages, and currencies.

- It is **not** the booking/auth/inventory system. Those belong to a separate **NestJS** API.
- Locally it runs **without NestJS**. Catalog data comes from an in-process fixture (`src/domain/catalog/fleet.ts`) until `API_BASE_URL` is set.
- The browser talks only to this Next app under `/api/v1` (BFF). Server code may call NestJS.

Historical naming in the tree: GleeCars / OneClickDrive / Voyrent / RutaRent. Current product strings largely say **RutaRent**, but cookie names (`gc_currency`, `gc_market`), some docs, and Figma comments still reflect older brands.

---

## 2. How a request flows

```
Browser
  → src/proxy.ts          locale negotiation + URL prefix (/en, /ar, …)
  → src/app/[locale]/…    thin page (params + compose)
  → src/features/*        product UI
  → src/server/*          only I/O boundary (catalog, cookies, HTTP, SEO)
  → src/domain/*          pure types, markets, search rules, fixtures
  → NestJS (optional)     when API_BASE_URL is set
```

**Catalog switch**

| `API_BASE_URL` | Source |
| --- | --- |
| Unset | Fixture fleet + in-process search |
| Set | NestJS via `remote-catalog.ts`, validated with Zod contracts |

**Do not** import `src/domain/catalog/fleet.ts` into Client Components. (There is one known violation today — see §6.)

---

## 3. Folder structure

```
docs/                         Architecture, SEO, API notes, this audit
messages/                     UI copy — en, ar, es, fr, pt
public/                       Static images (hero, brands, blog, CTA, …)
src/
  app/                        Routes only — pages stay thin
    [locale]/
      page.tsx                Locale home (/) — preferred market cookie
      [...slug]/page.tsx      Catch-all rent URLs (city, make, model, landing, listing)
      (shell)/                Shared AppShell layout for marketing/support pages
        car-marketplace/
        company/[city]/[companySlug]/
        contact/
        list-your-rental/
        privacy-policy/
        road-rules/
      layout.tsx              html/fonts/metadata/GTM
      not-found.tsx
    api/v1/                   BFF (health, catalog, reference, enquiries)
    robots.ts
    sitemap.xml/ + sitemap/[id]/
  components/
    ui/                       shadcn primitives (no product logic)
    *                         Section/marketing widgets (often page-specific)
  domain/                     Pure: catalog, geo, routing, currency, enquiries
  features/                   Product UI by capability (home, search, shell, …)
  i18n/                       next-intl routing + message loading
  lib/                        env, site constants, utils
  server/                     Repositories, HTTP client, preferences, SEO
  proxy.ts                    Locale middleware-style entry
```

### Dependency direction (intended)

```
app / features  →  server  →  domain
domain  ↛  server | features | app
Client Components  →  domain types/helpers only (not fleet, not server)
```

### Docs already in the repo

| File | Role |
| --- | --- |
| `docs/architecture.md` | Request path, catalog switch, rendering |
| `docs/folder-structure.md` | Layer rules (partly outdated paths) |
| `docs/seo.md` | Canonical / hreflang / sitemap model |
| `docs/api-contract.md` | BFF envelope + routes |
| `docs/markets-and-i18n.md` | Locales, markets, currency (some URL examples outdated) |
| `docs/catalog-responses.md` | Catalog payload shapes |

---

## 4. Current routes (pages)

| Route | File | What it renders |
| --- | --- | --- |
| `/{locale}` | `[locale]/page.tsx` | Home for preferred market (`MarketHome`) |
| `/{locale}/…` catch-all | `[locale]/[...slug]/page.tsx` | Country/city home, filtered search, listing detail |
| `/{locale}/car-marketplace` | `(shell)/car-marketplace` | Marketing marketplace story |
| `/{locale}/list-your-rental` | `(shell)/list-your-rental` | Dealer / supplier plans landing |
| `/{locale}/contact` | `(shell)/contact` | Contact form UI |
| `/{locale}/privacy-policy` | `(shell)/privacy-policy` | Privacy copy |
| `/{locale}/road-rules` | `(shell)/road-rules` | Driving rules by country |
| `/{locale}/company/{city}/{companySlug}` | `(shell)/company/…` | Supplier page + filtered cars |

Rent URL shapes (see `docs/seo.md` and `src/domain/routing/rent-paths.ts`): city hubs like `/rent-a-car-dubai`, makes, models, landings, listing detail paths.

### Linked but **not implemented** as routes

These appear in UI but have **no** `page.tsx`:

- `/blog` and individual blog posts (BlogSection fallbacks)
- `/pricing` (DealerBanner `pricingHref`)

Footer also surfaces labels like “sell my car” without a matching route wired.

---

## 5. How the repo is progressing

Rough trajectory from git history + current code:

1. **Core marketplace shell** — locale routing, markets, fixture catalog, search, listing detail, BFF stubs.
2. **SEO layer** — metadata, hreflang, sitemap index, robots, JSON-LD; currently **site-wide noindex** (`robots.ts`, layout, `robotsFor`).
3. **Design-token pass** — Figma-aligned CSS variables in `globals.css` + Tailwind theme (`css-token` / `design-update` work).
4. **Marketing / growth pages** — car-marketplace, list-your-rental, contact, privacy, road-rules, company pages.
5. **Brand rename** — GleeCars → Voyrent → RutaRent (still incomplete in cookies, some comments, stale docs).
6. **Next step (implied by architecture)** — point `API_BASE_URL` at NestJS; replace fixture catalog, FX rates, enquiries `501`, and static marketing counts with live data.

**What works locally without API**

- Browse markets, search fixture cars, open listing pages, company pages derived from fixture suppliers.
- Static marketing pages and i18n copy.

**What is still stubbed / fake**

- Enquiry submission (API returns `501` until remote catalog).
- Contact form succeeds in the browser only (no POST).
- Browse-by-type car **counts**, blog posts, dealer plan prices (hardcoded).
- Currency conversion rates are illustrative fixtures.

---

## 6. Architecture / code-structure issues

1. **Layer violation:** `src/features/shell/header-nav.tsx` imports `listingsForMarket` from `fleet.ts` directly for brand counts. Rules say all catalog I/O goes through `src/server/catalog`.
2. **Docs drift:** `docs/folder-structure.md` and parts of `markets-and-i18n.md` still describe `/{locale}/{country}/{city}` trees; real routing is rent-path + `[...slug]`.
3. **Dual UI homes:** Product UI lives in both `src/features/*` and `src/components/*` with unclear boundaries (e.g. listing cards in features, galleries in components).
4. **Typos in paths:** `mian-slider`, `broswer-car-section` — rename debt.
5. **Company page does heavy lifting in the route file** (~540 lines): fetch, filter, sort, map cards — should be server feature/module.
6. **Fake commercial math on cards:** company page invents “-26%” and `dailyOriginalMinor = daily * 1.35` client-side of display mapping.
7. **Cookie prefix `gc_`** still reflects GleeCars while brand is RutaRent.
8. **Site-wide noindex** is intentional for now; remember to restore indexing + sitemap link before launch.

---

## 7. Design system — what exists

### Tokens (`src/app/globals.css`)

- Figma-derived **color roles** (`--ds-background-*`, `--ds-text-*`, `--ds-border-*`, `--ds-primary`, status colors).
- **Typography scale** (`--text-title` … `--text-caption`) exposed as Tailwind `text-h1`, `text-body`, etc.
- **Spacing** (`--spacing-space-*`), **radius**, **shadows**, container `1440`.
- Bridged into **shadcn** variables (`--primary`, `--background`, …).
- Fonts: Google Sans Flex + Noto Sans Arabic on the locale layout.

### Primitives (`src/components/ui/`)

button, badge, card, dialog, sheet, select, input, textarea, label, skeleton, separator, popover, dropdown-menu, command, input-group, like-button.

### Intended usage

Prefer semantic utilities: `bg-background-primary`, `text-text-secondary`, `border-border-default`, `text-h4`, `gap-space-16`, `rounded-12`, `shadow-medium`.

---

## 8. Design system mistakes / inconsistencies

| Issue | Evidence / impact |
| --- | --- |
| **Raw Tailwind vs tokens** | Widespread `text-[14px]`, `text-[24px]`, `gap-[60px]`, `py-12`, `lg:text-[3rem]` instead of `text-body` / `space-*` / `text-h*`. |
| **Hardcoded hex outside tokens** | e.g. scrollbar `#aaaaaa` in `globals.css`; some one-off colors in components. |
| **`bg-white` instead of `bg-background-primary`** | e.g. `market-home.tsx` brand slider wrapper — breaks if dark/theme tokens change. |
| **Parallel color systems** | shadcn (`bg-primary`, `bg-background`) and Figma DS (`bg-background-primary`, `text-text-primary`) mixed on the same screens. |
| **Spacing API ignored** | Tokens define `space-40` / `space-80`, but many sections use arbitrary `py-8 sm:py-12 lg:py-16` or magic `280px` paddings. |
| **Typography not using scale** | Lots of `text-3xl` / `sm:text-[36px]` instead of `text-h2` / `text-h4`. |
| **Dark mode half-defined** | `.dark` overrides exist, but product is light-first; many components force light assumptions. |
| **Inconsistent radius** | Mix of `rounded-full`, `rounded-2xl`, `rounded-[var(--radius-24)]`, and shadcn `--radius`. |
| **Component file naming** | `Dealer-Banner.tsx`, `App-Download-CTA.tsx`, `Landing-Section-faqs.tsx` (Pascal + kebab) vs camel/kebab elsewhere. |
| **Marketing sections as cards/grids** | Marketplace benefits, pricing plans, blog — dense multi-block first viewports on some landings vs “one composition” product home. |
| **Placeholder / dead CTAs** | Blog and pricing links 404; weakens trust and SEO once indexing is on. |
| **Brand residue** | Figma comment still says “GleeOneDrive”; social `sameAs` URLs point at rutarent.com placeholders; contact email domain is rizitech.com. |
| **`cn` npm package** | `package.json` depends on `cn` **and** likely local `clsx`/`cn` helper patterns — easy to confuse with `src/lib/utils` `cn`. |

---

## 9. Mock / fixture data map

### Global catalog fixture (when `API_BASE_URL` unset)

| Source | Used by |
| --- | --- |
| `src/domain/catalog/fleet.ts` | Home listings, search, listing detail, company pages, header brand counts, BFF catalog routes |
| `src/domain/geo/markets.ts` | Markets / cities / currencies |
| `src/domain/currency/*` | Display FX (illustrative) |
| `src/domain/catalog/road-rules.ts` | Road rules page |

### Section-level hardcoded mocks (even on “live” pages)

| Mock | Location |
| --- | --- |
| Fake body-type **counts** (488, 608, …) | `features/catalog/broswer-car-section.tsx` |
| Blog fallback posts + images | `components/blog/Blog-Section.tsx` |
| FAQ copy | `messages/*` via `Landing-Section-faqs` (content, not API) |
| Dealer pricing `DUMMY_PLANS_DATA` | `components/dealer-plans/pricing-plans-section.tsx` |
| Invented discounts / original prices | company page + some listing card mapping |
| App store hrefs to generic stores | `AppDownloadCta` defaults |
| Contact form “sent” without backend | `features/contact/contact-screen.tsx` |

---

## 10. Which pages have **no** catalog mock data?

Interpretation: **the page does not load the vehicle fixture / catalog repository**. It is static marketing, i18n copy, or client-only UI.

| Page | Catalog / fleet mock? | Other mock / stub? | Notes |
| --- | --- | --- | --- |
| **Contact** `/contact` | **No** | Client-only success; no enquiry API call | Safest “no mock catalog” page |
| **Privacy policy** `/privacy-policy` | **No** | None — copy from `messages` | Pure content |
| **Car marketplace** `/car-marketplace` | **No** | Static icons/images + i18n; FAQ from messages | No cars listed |
| **List your rental** `/list-your-rental` | **No** | **Yes** — `DUMMY_PLANS_DATA` for pricing tiers | Marketing + fake plans |
| **Road rules** `/road-rules` | **No** (not fleet) | **Yes** — full hardcoded `road-rules.ts` dataset | Domain fixture, not cars |

### Pages that **do** use catalog mock (fixture when API unset)

| Page | Data |
| --- | --- |
| Home `/` and city/country hubs via `[...slug]` | `searchCatalog` / `listMakes` / listings |
| Search / filtered rent URLs | Same catalog search |
| Listing detail | `getListingForPath` |
| Company `/company/{city}/{slug}` | City catalog search, filtered by supplier slug |

Home **also** embeds non-catalog mocks (browse counts, blog, FAQ, dealer banner).

### Routes with **no page implementation at all**

| Linked URL | Status |
| --- | --- |
| `/blog`, `/blog/...` | Section only — **no page** |
| `/pricing` | Banner link — **no page** |

---

## 11. BFF surface (`/api/v1`)

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/health` | Reports `fixture` vs `remote` |
| GET | `/reference/languages` | Locales |
| GET | `/reference/markets` | Countries/cities |
| GET | `/reference/currencies` | Fixture rates |
| GET | `/catalog/search` | Search |
| GET | `/catalog/listings/[slug]` | Listing |
| GET | `/catalog/suggestions` | Typeahead |
| POST | `/enquiries` | `501` until remote API |

---

## 12. Locales & markets

- **Locales:** `en`, `es`, `ar`, `fr`, `pt` (`messages/*.json`).
- **RTL:** Arabic via `textDirection` / layout.
- **Markets:** defined in `src/domain/geo/markets.ts` (multi-country; Dubai-centric SEO defaults documented in `docs/seo.md`).
- Adding a locale requires `LOCALES`, every `LocalizedName`, a messages file, and `src/i18n/request.ts` together.

---

## 13. SEO status (current)

- Canonical / hreflang / Open Graph builders exist in `src/server/seo/metadata.ts`.
- Sitemap index + split rent sitemaps exist.
- **Indexing is currently off site-wide:**
  - `robots.ts` → `Disallow: /` (no sitemap line)
  - Locale layout → `robots: { index: false, follow: false }`
  - `robotsFor()` always returns noindex

---

## 14. Suggested cleanup order (not started)

1. Fix header-nav to use `listMakes` / server counts only (drop direct `fleet` import).
2. Replace browse-category fake counts with catalog aggregates or hide counts.
3. Either build `/blog` + `/pricing` or remove the links.
4. Wire contact + enquiries to the BFF when NestJS is ready.
5. Normalize classnames to DS tokens; kill `bg-white` / raw `text-[Npx]` in shared surfaces.
6. Rename typo folders (`mian-slider`, `broswer-car-section`).
7. Update stale docs to match rent-path routing.
8. Before launch: restore robots allow + sitemap + `robotsFor(indexable)`.

---

## 15. Quick reference — “where do I change X?”

| Change | Place |
| --- | --- |
| New public page | `src/app/[locale]/…` + feature under `features/` or section under `components/` |
| Catalog / search behavior | `src/domain/catalog/*` + `src/server/catalog/*` |
| URL shape / SEO path | `src/domain/routing/*` + `docs/seo.md` |
| Copy | All files in `messages/` |
| Colors / type / space | `src/app/globals.css` (+ Tailwind theme) |
| Site name / org JSON-LD | `src/lib/config/site.ts` |
| Fixture vs API | `.env` → `API_BASE_URL` |
