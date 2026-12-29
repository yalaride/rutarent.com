# API contract

The browser calls this Next.js app. This app calls NestJS only from the server. Paths below are the public BFF. NestJS should expose the same paths without the `/api` prefix (`/v1/...`) and wrap payloads in the envelope.

## Envelope

Success:

```json
{
  "success": true,
  "data": {},
  "meta": { "requestId": "uuid", "timestamp": "ISO-8601" }
}
```

Failure:

```json
{
  "success": false,
  "error": "MACHINE_CODE",
  "message": "Human readable message.",
  "meta": { "requestId": "uuid", "timestamp": "ISO-8601" },
  "errors": [{ "field": "email", "constraints": ["Invalid email"] }]
}
```

Prices are integers in minor units (fils, cents). Every currency currently supported uses a two-digit exponent.

## Routes

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/v1/health` | `status`, `service`, `catalog` (`fixture` or `remote`) |
| GET | `/api/v1/reference/languages` | Locales, native names, direction |
| GET | `/api/v1/reference/markets` | Countries, currencies, cities, localized names |
| GET | `/api/v1/reference/currencies` | Codes and fixture units per 1 USD |
| GET | `/api/v1/catalog/makes?country&city` | Makes that have cars in the market |
| GET | `/api/v1/catalog/models?country&city` | Models in the market |
| GET | `/api/v1/catalog/suggestions?country&city&q` | Make, model, body type, and popular-search matches |
| GET | `/api/v1/catalog/search` | Filtered page of listings |
| GET | `/api/v1/catalog/listings/:slug?country&city` | One listing |
| POST | `/api/v1/insights/events` | Listing impressions, clicks, and detail views |
| POST | `/api/v1/enquiries` | Not supported by the backend; returns `501` |

The server-side remote repository maps these BFF routes to backend API-door endpoints:

- Search: `GET /api/v1/search/public/listings` with `market`, `assetType=car`, `offering=rent`, and `locationSlug`.
- Listing detail: `GET /api/v1/listing/public/listings/:id` (UUIDv7).
- Markets/locations/config: `/api/v1/region/public/markets`, `/locations`, and `/markets/config`.
- Tracking: `POST /api/v1/insights/public/events`.

Search query parameters:

`country`, `city`, `locale`, `make`, `model`, `bodyType`, `q`, `deposit=none`, `term=monthly`, `pickup=airport`, `seats`, `sort` (`recommended`, `price_asc`, `price_desc`), `page`, `limit` (max 48).

`bodyType` is one of `economy`, `sedan`, `suv`, `luxury`, `sports`, `van`, `convertible`.

The website translates its legacy `country`/`city` search shape into the backend `market`/`locationSlug` contract. Unsupported legacy filters are omitted. An unknown website market is `400` with code `MARKET_REQUIRED`.

## Enquiry body

`listingId`, `name`, `email`, `phone`, optional `message`.

## Connecting NestJS

Set `API_BASE_URL` to the API-door origin, for example `http://127.0.0.1:9080`. The remote repository uses the `/api/v1/...` API-door paths and validates backend DTOs before mapping them to the website contract. A payload that does not match the expected contract becomes `502` `INVALID_UPSTREAM`.
