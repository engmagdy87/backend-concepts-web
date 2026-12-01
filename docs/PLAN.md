# backend-concepts-web — plan

A React shop frontend for the [backend-concepts](../../backend-concepts) API. Built one chapter at a time, like the backend: each chapter is a small plan, built step by step, reviewed, then tagged `chapter-<topic>`.

## Decisions (2026-12-01)

| Topic       | Choice                                                                               | Why                                                                                             |
| ----------- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Stack       | React 19 + Vite + TypeScript (strict)                                                | What most jobs use; Vite is the standard way to build a single-page app (SPA)                   |
| Styling     | Tailwind CSS 4                                                                       | Already familiar from the Svelte projects                                                       |
| Routing     | React Router (declarative mode)                                                      | The common default; URLs drive the pages (`/products?page=2&sort=price`)                        |
| Server data | TanStack Query                                                                       | Caching, loading and error states, refetching. Saves us writing a fetch layer by hand           |
| API types   | `openapi-typescript` + `openapi-fetch`, generated from the backend's `/openapi.json` | The backend already publishes OpenAPI, so the frontend types match it and aren't copied by hand |
| Forms       | `react-hook-form` + `zod`                                                            | Same zod rules as the backend; the backend's 400 `errors` show next to each field               |
| Tokens      | Access token in memory; refresh token in `localStorage`                              | Works with the API as it is. XSS risk is known and accepted for now; HttpOnly cookie is "later" |
| Repo        | Separate repo `backend-concepts-web`                                                 | Own chapters, CI and deploy                                                                     |
| Scope v1    | Shop + auth + cart + checkout + orders + live updates                                | Admin is a later chapter                                                                        |
| Dev port    | 3000                                                                                 | The backend's `CORS_ORIGIN` already allows `http://localhost:3000`                              |
| Hosting     | Free static host (Cloudflare Pages or Netlify), chosen in the deploy chapter         | An SPA is just files                                                                            |

## Design: Citrus Atelier palette

Tailwind 4 theme tokens in `src/index.css` (done in chapter 0, step 2), so classes read `bg-primary`, `bg-page`, `text-muted`, never raw hex values:

```css
@theme {
  --color-primary: #45233f; /* deep plum: nav, headings, primary buttons */
  --color-accent: #f26a3d; /* tangerine: promos, calls to action */
  --color-highlight: #f4d35e; /* lemon: small badges only */
  --color-page: #fff9f1; /* warm cream: page background */
  --color-surface: #ffffff; /* product cards */
  --color-ink: #25232a; /* body text */
  --color-muted: #756b78; /* secondary text */
  --color-line: #eadfd8; /* card borders, dividers */
  --color-success: #3d8062;
  --color-danger: #c83e5b; /* sale, errors */
}
```

Contrast (WCAG AA: 4.5:1 for normal text, 3:1 for large text and UI parts), checked 2026-12-01:

| Pair                                        | Ratio      | Rule                                                                               |
| ------------------------------------------- | ---------- | ---------------------------------------------------------------------------------- |
| White on plum                               | 13.4       | ✅ Primary button, nav                                                             |
| Ink on cream / white                        | 14.8 / 15+ | ✅ Body text                                                                       |
| Mauve on cream / white                      | 4.9 / 5.1  | ✅ Secondary text                                                                  |
| Raspberry on white (and white on raspberry) | 4.9        | ✅ Errors, sale tags                                                               |
| Green on white                              | 4.7        | ✅ Success text. On cream it's exactly at the limit (4.50); prefer white behind it |
| Ink on lemon                                | 10.6       | ✅ Lemon badges always get ink text                                                |
| Ink on tangerine                            | 5.1        | ✅ Text on tangerine is **ink**, not white                                         |
| White on tangerine                          | 3.0        | ⚠️ Large or bold text only. So the button hover changes text to ink                |
| Tangerine text on white / cream             | 3.0 / 2.9  | ❌ Don't use tangerine for text; use it as a background or for icons               |
| Lemon on white                              | 1.5        | ❌ Never lemon text                                                                |
| Pale peach border on white                  | 1.3        | Decorative borders only. **Form inputs use mauve borders** (inputs need 3:1)       |

Primary button: plum background, white text; on hover tangerine background with ink text; visible focus ring in **plum** with a 2px gap (a tangerine ring is only 2.9:1 on cream, below the 3:1 a focus indicator needs).

## Responsive

**Mobile first:** plain Tailwind classes are the phone layout; `sm:` / `md:` / `lg:` add the bigger layouts on top. Default Tailwind breakpoints: `sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px.

| Part                  | Phone                                                               | Tablet (`md`)                  | Desktop (`lg`+)                                       |
| --------------------- | ------------------------------------------------------------------- | ------------------------------ | ----------------------------------------------------- |
| Header                | Logo, cart icon with badge, menu button → slide-in menu             | Same                           | Full nav links inline, account menu                   |
| Product grid          | 1 column (2 from `sm`)                                              | 3 columns                      | 4 columns, content max width ≈1280px, centred         |
| Filters + sort        | "Filters" button → bottom sheet; search box on top                  | Same                           | Sidebar on the left, always visible                   |
| Pagination            | Prev / Next + "Page 2 of 5"                                         | Page numbers                   | Page numbers                                          |
| Product page          | Image on top, details below, sticky "Add to cart" bar at the bottom | Image and details side by side | Same, more room                                       |
| Cart                  | Stacked lines; summary + "Pay" at the bottom                        | Same                           | Lines on the left, summary card on the right (sticky) |
| Orders                | Cards per order                                                     | Cards                          | Table-like list                                       |
| Forms (login, signup) | Full width                                                          | Centred card, max ≈420px       | Same                                                  |

Rules:

- Touch targets at least 44×44px (buttons, +/− in the cart, menu items).
- Images: fixed aspect ratio (`aspect-square`, `object-cover`) so the grid doesn't jump while loading; `loading="lazy"`; width and height set.
- Fluid text sizes for headings only; body text stays 16px (also stops iOS zooming into inputs).
- No horizontal scroll at 320px width.
- Menus and bottom sheets: close on Esc and on outside tap, trap focus while open, lock page scroll.
- Check every chapter at 360px, 768px and 1280px (Chrome device toolbar) before review.

## Folder layout (target)

```
src/
  app/            # providers (QueryClient, Router, Auth), layout, routes list
  api/            # generated schema.d.ts, client (openapi-fetch + auth + refresh), query keys
  features/
    catalog/      # product list, filters, product page
    auth/         # login, signup, auth store, RequireAuth
    cart/         # cart page, add/remove hooks, quote download
    checkout/     # start checkout, success/cancel pages
    orders/       # my orders
    realtime/     # socket.io client, event → query invalidation
  components/     # shared UI (Button, Input, Pagination, Spinner, ErrorMessage)
  lib/            # small helpers (money format, image URL)
```

Code is grouped by **feature**, not by file type: everything about the cart lives in `features/cart/`.

## Chapters

### 0. Setup — `chapter-setup`

1. ✅ (2026-12-01) Vite React TS template, port 3000, strict TS, path alias `@/`. Versions: Vite 8, React 19.3, TypeScript 7 (the new native compiler), Yarn 4.19 (4.12 couldn't install TypeScript 7), Node 22. The template ships **oxlint** (a fast Rust linter) instead of ESLint.
2. ✅ (2026-12-01) Tailwind 4 (Vite plugin) with the Citrus Atelier tokens (see Design); oxlint kept for linting; Prettier for formatting, with `prettier-plugin-tailwindcss` sorting classes (`yarn format`, `yarn format:check`).
3. `.env`: `VITE_API_URL=http://localhost:3040` (+ `.env.example`).
4. Responsive app shell: header (logo, links, cart badge placeholder, mobile menu), centred content container, 404 page.
5. GitHub remote (you create it or OK `gh repo create`), CI: install, type-check, lint, build.

### 1. API client — `chapter-api-client`

1. `yarn gen:api`: `openapi-typescript $VITE_API_URL/openapi.json -o src/api/schema.d.ts`.
2. `openapi-fetch` client with base URL; one place that turns errors (`{ message, errors }`) into a typed `ApiError`.
3. TanStack Query provider + devtools; query keys in one file.

### 2. Catalog — `chapter-catalog`

1. `/` product list with `GET /shop/products`. Page, sort, order, min/max price, `q` all live **in the URL** (`useSearchParams`), so links and the back button work.
2. Search box with debounce (≈300 ms); pagination from `meta`.
3. `/products/:id` product page; 404 state.
4. Images: `imageUrl` is a path (`/images/…`), so prefix `VITE_API_URL`; placeholder when `null`.
5. Loading skeletons, empty and error states.

### 3. Auth — `chapter-auth`

1. Signup and login forms (zod rules match the backend: email, password 8–72, names 1–100). Show the backend's 400 / 401 / 409 / 429 messages.
2. Auth store: access token in memory, refresh token in `localStorage`, user from `GET /auth/me`.
3. On app start: if a refresh token exists, call `/auth/refresh` to log in silently.
4. On a 401: refresh **once** (all requests waiting share one refresh), retry, else log out. Always save the newest refresh token (rotation).
5. Logout (`/auth/logout`), "log out everywhere" (`/auth/logout-all`), `RequireAuth` route guard that comes back to the page you wanted.

### 4. Cart — `chapter-cart`

1. `/cart` page with `GET /cart`; header badge with item count.
2. Add on product cards and page, +1 / −1 / clear; optimistic update with rollback on error.
3. "Add to cart" when logged out → login page, then back.
4. Download quote PDF (`GET /cart/quote` with the token → blob → download).

### 5. Checkout + orders — `chapter-checkout`

1. **Backend change first** (in backend-concepts): Stripe should return the browser to the **frontend**, not the API. Add `FRONTEND_URL`; `success_url` = `${FRONTEND_URL}/checkout/success?session_id=…`, `cancel_url` = `${FRONTEND_URL}/checkout/cancel`. The API's `GET /checkout/success` stays and is called by the frontend page.
2. "Pay" button → `POST /checkout` → `window.location = url`.
3. `/checkout/success` page calls the API with `session_id` and shows paid / not paid (402) / unknown (404); refreshes the cart and orders.
4. `/checkout/cancel` page; `/orders` page (newest first, with items).

### 6. Live updates — `chapter-realtime`

1. `socket.io-client` to `VITE_API_URL`, `auth: { token }`; reconnect with the new token after a refresh or login/logout.
2. `products:changed` → refetch product queries. `order:paid` → toast + refetch orders.

### 7. Deploy — `chapter-deploy`

1. Static host (Cloudflare Pages or Netlify, free); SPA fallback so `/products/5` loads on reload.
2. `VITE_API_URL` = the Railway URL; add the frontend URL to the backend's `CORS_ORIGIN` and `FRONTEND_URL` in Railway.

## Backend changes this needs

| Change                                   | Chapter | Why                                                           |
| ---------------------------------------- | ------- | ------------------------------------------------------------- |
| `FRONTEND_URL` for Stripe success/cancel | 5       | Today Stripe returns to the API, which shows JSON, not a page |
| Production frontend URL in `CORS_ORIGIN` | 7       | Browser calls from the deployed site                          |

## Later (on purpose)

Admin area (products, image upload, users), PWA / installable app, tests (Vitest + Testing Library + MSW, then Playwright), refresh token in an HttpOnly cookie + CSRF, SSR / Next.js, accessibility audit, i18n, dark mode.

## Working rules

- One step at a time; nothing is committed before you review it and say "commit".
- Each chapter updates `CHANGELOG.md` and `docs/LEARNING.md`.
- Keep this plan up to date as chapters finish.
