# Architecture

RutaRent web is the public marketplace. It is a Next.js App Router application. The NestJS API is a separate service and is not required to run this app.

## Request path

1. `src/proxy.ts` negotiates the locale and prefixes the URL (`/en`, `/ar`, ...).
2. Server Components render the page from the market in the path: `/{locale}/{country}/{city}`.
3. Catalog reads go through `src/server/catalog/catalog.ts`. Zod contracts live in `src/domain/catalog/contract.ts`. The NestJS HTTP calls and DTO mapping live in `src/server/catalog/remote-catalog.ts`.
4. The browser calls only this origin, under `/api/v1`. Those route handlers use the same repository; the website server calls NestJS through the API door.

Public rent URLs, canonical tags, hreflang, sitemap, and country-host redirects are documented in `docs/seo.md`.

## Catalog source

`API_BASE_URL` is the switch.

- Unset: the repository serves the in-process fixture in `src/domain/catalog/fleet.ts`.
- Set: the repository calls the actual public Search, Listing, and Region API-door routes and maps their DTOs to the website catalog contract.

Do not import the fixture fleet into a Client Component. Prices, search, and suggestions must keep going through the repository so the UI does not grow a second data source.

## Rendering

Cache Components and Partial Prefetching are off, so a client navigation unmounts the previous page. Market pages prerender from `generateStaticParams`. Display currency is a cookie, so prices render inside `<Suspense>`. Search query strings are request data and render inside `<Suspense>` on the search page.

## Editorial content

Sanity holds the blog. Studio is mounted at `/studio`. Editors create a country, then categories in that country, then blog posts, and assign an author. The project has `staging` and `production` datasets. Server reads go through `src/server/sanity` and use `NEXT_PUBLIC_SANITY_DATASET`. The public listing is `/blog`, each category is `/blog/category/[slug]`, each article is `/blog/[slug]`, and each author is `/blog/author/[slug]`. The listing hero shows posts with **Feature this blog** turned on. Category cards use the image stored on the Sanity category. Each article can carry FAQs from Sanity; those sit below the post, then other posts in the same category for that country. Public blog pages follow the country saved in the header. Catalog I/O stays on the marketplace repository. Setup is in `docs/sanity.md`.

## What this app does not own

Authentication and supplier inventory belong to NestJS. The enquiry route returns `501` because the backend has no public enquiry endpoint. Currency reference codes come from Region market configuration; exchange rates remain local display estimates because the backend has no FX endpoint.
