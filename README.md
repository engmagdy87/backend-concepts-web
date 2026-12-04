# backend-concepts-web

React shop frontend for the [backend-concepts](https://github.com/engmagdy87/backend-concepts) API. Built chapter by chapter; see the [plan](docs/PLAN.md).

- **Backend:** [backend-concepts](https://github.com/engmagdy87/backend-concepts) — the Express + TypeScript API this app uses (live docs: [/docs](https://backend-concepts-production.up.railway.app/docs))
- [Plan](docs/PLAN.md) — stack, design, chapters
- [Changelog](CHANGELOG.md) · [Learning log](docs/LEARNING.md) · [Workflow](https://github.com/engmagdy87/backend-concepts/blob/main/docs/WORKFLOW.md) (shared with the backend)

## Setup

Requires **Node 22** (`.nvmrc`; `nvm use` picks it) and Yarn 4 (pinned in `packageManager`; `corepack enable` makes `yarn` use that version).

```bash
yarn install
yarn dev        # http://localhost:3000
```

### API types

`src/api/schema.d.ts` is **generated** from the backend's OpenAPI document; don't edit it by hand. After the backend changes an endpoint, run:

```bash
yarn gen:api                    # from the local backend (http://localhost:3040)
API_URL=https://backend-concepts-production.up.railway.app yarn gen:api   # from the live one
```

Commit the new `schema.d.ts`; `yarn typecheck` then shows every place the change affects. Named shapes can be imported directly: `import type { Product } from '@/api/schema'`. The generator runs through `yarn dlx` with its own TypeScript 5 (it doesn't work with TypeScript 7 yet).

### Server data

Calls go through TanStack Query: `useQuery({ queryKey: queryKeys…, queryFn: () => unwrap(api.GET(…)) })`. Keys live in `src/api/queryKeys.ts`; the shared settings (fresh for 30 s, no retries on 4xx) in `src/api/queryClient.ts`.

### CI

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push to `main` and every pull request (on `main` it then deploys; see Deploy): Node from `.nvmrc`, Yarn 4 via corepack, `yarn install --immutable`, `format:check`, `lint`, `typecheck`, `build`, and `yarn npm audit` (packages that reach the browser, high/critical only). Results are on the repo's **Actions** tab and as ✅ / ❌ next to each commit. Run the same scripts locally before pushing.

### Which API the app calls

| Command                      | Vite mode   | `VITE_API_URL` (file)                                                    |
| ---------------------------- | ----------- | ------------------------------------------------------------------------ |
| `yarn dev`                   | development | `http://localhost:3040` (`.env.development`) — run the backend locally   |
| `yarn build`, `yarn preview` | production  | `https://backend-concepts-production.up.railway.app` (`.env.production`) |

Code reads it through `API_URL` from `@/lib/config` (never `import.meta.env` directly); the app stops with a clear error if it's missing or not a URL. To point `yarn dev` somewhere else without touching the committed files, create `.env.development.local` (git-ignored) with your own `VITE_API_URL`.

These files are committed on purpose: anything starting with `VITE_` is built into the browser code, so it must never be a secret.

The backend's `CORS_ORIGIN` (local and production) allows `http://localhost:3000`, which is why the dev server uses port 3000 and refuses to start on another port (`strictPort`).

| Script              | What it does                                                     |
| ------------------- | ---------------------------------------------------------------- |
| `yarn dev`          | Dev server with instant reload on port 3000                      |
| `yarn typecheck`    | Type-check with TypeScript (strict)                              |
| `yarn lint`         | Lint with oxlint                                                 |
| `yarn format`       | Format every file with Prettier (also sorts Tailwind classes)    |
| `yarn format:check` | Only check formatting, change nothing (for CI)                   |
| `yarn build`        | Type-check, then build static files into `dist/`                 |
| `yarn icons`        | Rebuild the PNG/ICO icons in `public/` from the SVGs in `brand/` |
| `yarn preview`      | Serve the built `dist/` on port 3000                             |

Styling is Tailwind CSS 4. The colors are theme tokens in `src/index.css` (`bg-primary`, `bg-page`, `text-ink`, `text-muted`, `border-line`, …); see [Design](docs/PLAN.md#design-citrus-atelier-palette) for which pairs are allowed.

### Pages and layout

React Router (`src/app/App.tsx`) puts every page inside `Layout` (header, main, footer). Below 1024 px the header shows the logo, cart and a menu button that opens a slide-in menu (`src/components/MobileMenu.tsx`, a native `<dialog>`). Shop, product pages, Log in, Sign up and Cart work (the cart updates at once when you tap − / + / Clear, and downloads a PDF quote), and paying goes through Stripe's test checkout and back to a confirmation page; My orders lists every order with its items and Paid / Not paid status; a live connection to the server (Socket.IO) refreshes products, cart and orders when they change elsewhere and shows its state in the footer; unknown addresses show the 404 page. In `yarn dev`, `/styleguide` shows every color pair, button and badge.

### Admin dashboard

Admins (role `admin`) get a dashboard under `/admin`; customers who open it see the "Admins only" page, and the server answers 403 to them as well. The pages are a separate file (`React.lazy` in `src/app/App.tsx`), downloaded only when an admin opens `/admin`. Code lives in `src/features/admin/`.

- **Home:** order count, paid orders and money taken (over every order, also those of deleted users).
- **Products:** list with search, status filter and sort; add, edit (with image upload), publish switch and delete.
- **Users:** list with search (name or email), Customers / Admins filter, sort and pages; add, edit (password optional), change role, delete. Your own row can't be deleted or demoted, and the server refuses removing the last admin (errors shown by code). Deleted users' orders stay.
- **Orders:** every customer's orders with status filter and paging; each shows its items (title and price as copied at checkout). When the buyer's account was deleted the order stays and the buyer shows as "Deleted user".

### Dark theme

Light and dark follow the device setting. The switch in the header (or the mobile menu) picks Light, Dark or System and is remembered on that device. Colors are role tokens (`bg-page`, `text-ink`, `bg-primary`, …) whose values change under `.dark`, so pages need no `dark:` classes. Text on a colored background uses its `on-*` token (`bg-primary text-on-primary`, `bg-accent text-on-accent`, `bg-danger text-on-danger`). Logic: `src/lib/theme.ts`; the no-flash script is in `index.html`.

### Brand

The shop is **Nimble**. The logo is the `Logo` component (`src/components/Logo.tsx`): an inline SVG bag with a tangerine bolt plus the name in Poppins; `tone="dark"` for plum or dark backgrounds. Source SVGs and what each one is for: [`brand/`](brand/README.md). After changing them, run `yarn icons` to rebuild the favicon, iPhone and manifest icons in `public/`.

Imports from `src` use the `@/` alias: `import App from '@/App.tsx'`.

## Deploy (Cloudflare Workers, static assets)

Live: **https://nimble-shop.backend-concepts-web.workers.dev**

The site is static files (`yarn build` → `dist/`), served from Cloudflare's CDN as a Worker with static assets (Cloudflare's current home for what used to be Pages; no server code of ours runs there). Settings: [`wrangler.jsonc`](wrangler.jsonc). Wrangler (Cloudflare's CLI) is a dev dependency; every push to `main` deploys from GitHub Actions (job `deploy` in [`ci.yml`](.github/workflows/ci.yml)) after the checks pass, using the very build that was checked, so a commit that fails CI never goes live. Pull requests are checked but not deployed. The job needs two repo secrets: `CLOUDFLARE_API_TOKEN` (Cloudflare → My Profile → API Tokens → template **Edit Cloudflare Workers**) and `CLOUDFLARE_ACCOUNT_ID`.

By hand (after `yarn wrangler login` once):

```bash
yarn build && yarn wrangler deploy
```

- The API address is the Railway URL from `.env.production`, built into the files; nothing secret is needed to build.
- **Reloads on `/products/5`, `/orders`, …** work because of `"not_found_handling": "single-page-application"`: a path with no file gets `index.html`, and React Router shows the page (or its own 404).
- `public/_headers`: built files (`/assets/*`, names with a content hash) are cached for a year; basic security headers on every response.
- The backend must allow the site's address: it's in `CORS_ORIGIN` (HTTP and socket) and `FRONTEND_URL` (where Stripe returns) in Railway.
