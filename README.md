# RutaRent

Public marketplace for comparing rental cars across cities, languages, and currencies.

## Scripts

```bash
npm run dev
npm run typecheck
npm run lint
npm run build
```

The dev server listens on port 3010.

## Configuration

Copy `.env.example` to `.env.local`. Leave `API_BASE_URL` empty to use the fixture catalog. Set it to the NestJS origin when that service is ready. See `docs/architecture.md` and `docs/api-contract.md`.

Sanity Studio is at `/studio`. Local uses the `staging` dataset; production uses `production`. See `docs/sanity.md`.
