# RAE Movies

Browse and search movies and cast from [TMDB](https://www.themoviedb.org/).
Live at [movies.rae-dev.com](https://movies.rae-dev.com).

Built with Next.js (App Router), React, TanStack Query, nuqs, Tailwind CSS and
daisyUI. Hosted on Vercel.

## Setup

You need Node 26, pnpm (the version in `package.json`) and a TMDB API read
access token.

Create `.env.local`:

```
TMDB_BASE_URL=https://api.themoviedb.org/3
TMDB_TOKEN=your-read-access-token
```

Then install and start the dev server on <http://localhost:3000>:

```
pnpm install
```

```
pnpm dev
```

## Scripts

| Command           | What it does                  |
| ----------------- | ----------------------------- |
| `pnpm lint`       | Biome lint and format check   |
| `pnpm type-check` | TypeScript, no output         |
| `pnpm test`       | Vitest                        |
| `pnpm build`      | Lint, then a production build |

## Deployment

Vercel builds a preview for every pull request and deploys `main` to
production. The Vercel project needs:

- `TMDB_BASE_URL` and `TMDB_TOKEN`
- `ENABLE_EXPERIMENTAL_COREPACK=1`, so it uses the pnpm version in
  `package.json`
- no Install Command or Build Command override

## Dependencies

pnpm waits 7 days before installing a newly published version
(`pnpm-workspace.yaml`).

This product uses the TMDB API but is not endorsed or certified by TMDB.
