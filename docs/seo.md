# SEO

`.com` opens `https://www.oneclickdrive.com/`. The address stays `/`. It does not redirect to `/rent-a-car-dubai`. Dubai is the default market rendered on that root. Choosing a city changes the path, for example `/rent-a-car-abu-dhabi`.

Language adds only a prefix and keeps the same page: `/es`, `/ar/`, `/fr/location-voiture-dubai` is a French exception. Currency is a cookie (`currency=USD`) and the URL does not change.

RutaRent follows the same default: `/` and `/ar` are the Dubai homepage. City, make, and listing paths stay as documented below.

| Page         | URL                                                                                           |
| ------------ | --------------------------------------------------------------------------------------------- |
| Country hub  | `/`, `/morocco/car-rental`, `/saudi-arabia/car-rental`, `/uk/car-rental`, `/spain/car-rental` |
| City catalog | `/rent-a-car-dubai`                                                                           |
| Arabic city  | `/ar/rent-a-car-dubai`                                                                        |
| Make         | `/rent-bmw-car-dubai`                                                                         |
| Model        | `/rent-bmw-4-series-dubai`                                                                    |
| Body type    | `/rent-4x4-suvs-in-dubai`, `/rent-sedan-cars-in-dubai`, `/rent-cheap-economy-cars-dubai`      |
| No deposit   | `/rent-a-car-dubai-without-deposit`                                                           |
| Monthly      | `/rent-a-car-monthly-dubai-deals`                                                             |
| Listing      | `/car/kia-picanto-dubai?id={id}`                                                              |

A keyword that is a known make redirects to the make path. Currency stays in the `gc_currency` cookie and is not part of the canonical URL. Supplier currency is what structured data advertises, so the indexed price does not change when a visitor switches display currency.

Every country stays on `NEXT_PUBLIC_SITE_URL`. Canonical, hreflang, sitemap, and Open Graph use that origin. hreflang includes the language and a region variant such as `en-AE` and `ar-MA`.

## Values to replace later

Set these in `.env.local`. No code change is required.

- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_GTM_ID` (`GTM-XXXX`)
- `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`
- `NEXT_PUBLIC_BING_SITE_VERIFICATION`
- `NEXT_PUBLIC_OG_IMAGE`

Tag Manager renders only when the id is set. `sitemap.xml` is an index. Rent URLs are split into `/sitemap/rent-locations.xml`, `/sitemap/rent-brands.xml`, and `/sitemap/rent-landings.xml`. Blog URLs live in `/sitemap/blog.xml`: the listing, each category, each published article, and each author, in every locale. The sitemap lists every country. The public blog itself shows the country selected in the header. Buy, sell, and yacht catalogs add their own files to that index. `robots.txt` points at the index.

## Dynamic copy from the API

UI chrome comes from `messages/{locale}.json`. Listing titles and descriptions prefer `listing.seo.title[locale]` and `listing.seo.description[locale]` when NestJS sends them. Otherwise localized templates in `messages/{locale}.json` use vehicle and location details, daily/weekly/monthly prices, gearbox, seats, and supplier. Listing titles omit the default RutaRent brand suffix; other rent pages retain it. Slugs stay language-neutral. The catalog request already sends `locale`, so translated names can replace the fixture strings without a route change.
