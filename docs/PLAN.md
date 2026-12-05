# backend-concepts-web — plan

**Nimble**: a React shop frontend for the [backend-concepts](../../server) API. Built one chapter at a time, like the backend: each chapter is a small plan, built step by step, reviewed, then tagged `chapter-<topic>`.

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
| Scope v1    | Shop + auth + cart + checkout + orders + live updates                                | Admin is a later chapter (chapter 8, products only, added 2026-12-03)                           |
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

### Dark theme (2026-12-02)

Follows the device by default; a **Light / Dark / System** switch (header from `lg`, mobile menu) overrides it and is remembered per device (`localStorage` key `nimble-theme`). `src/lib/theme.ts` puts `.dark` on `<html>`; a small script in `index.html` does the same before the page draws, so there's no white flash. The tokens keep their names; `.dark` in `src/index.css` swaps the values:

| Token                           | Light     | Dark      | Dark contrast                     |
| ------------------------------- | --------- | --------- | --------------------------------- |
| `page`                          | `#FFF9F1` | `#1C1720` | —                                 |
| `surface`                       | `#FFFFFF` | `#26202B` | —                                 |
| `ink`                           | `#25232A` | `#F4EDE6` | 15.2 on page, 13.7 on surface     |
| `muted`                         | `#756B78` | `#B4A9B7` | 7.8 / 7.0                         |
| `primary`                       | `#45233F` | `#E7C3DE` | 11.1 / 10.0 (also the focus ring) |
| `on-primary`                    | `#FFFFFF` | `#2A1626` | 10.7 on primary                   |
| `accent`                        | `#F26A3D` | same      | 5.8 on page                       |
| `on-accent` (also on highlight) | `#25232A` | `#2A1626` | 5.6 on accent, 12.0 on highlight  |
| `highlight`                     | `#F4D35E` | same      | —                                 |
| `success`                       | `#3D8062` | `#6FC59B` | 7.7 on surface                    |
| `danger`                        | `#C83E5B` | `#F2819A` | 6.3 on surface                    |
| `on-danger`                     | `#FFFFFF` | `#2A1626` | 6.8 on danger                     |
| `line`                          | `#EADFD8` | `#3B3341` | decorative only                   |

Rule: text on a colored background always uses its `on-*` token (`bg-primary text-on-primary`, `bg-accent text-on-accent`, `bg-highlight text-on-accent`, `bg-danger text-on-danger`), never `text-white` or `text-ink`: `ink` turns light in dark mode (2.6:1 on tangerine). The logo follows `primary` by itself; the favicon has its own dark version.

## Responsive

**Mobile first:** plain Tailwind classes are the phone layout; `sm:` / `md:` / `lg:` add the bigger layouts on top. Default Tailwind breakpoints: `sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px.

| Part                  | Phone                                                                            | Tablet (`md`)                  | Desktop (`lg`+)                                       |
| --------------------- | -------------------------------------------------------------------------------- | ------------------------------ | ----------------------------------------------------- |
| Header                | Logo, cart icon with badge, menu button → slide-in menu                          | Same                           | Full nav links inline, account menu                   |
| Product grid          | 2 columns (changed from 1 on 2026-12-02: one card filled the whole phone screen) | 3 columns                      | 4 columns, content max width ≈1280px, centred         |
| Filters + sort        | "Filters" button → bottom sheet; search box on top                               | Same                           | Sidebar on the left, always visible                   |
| Pagination            | Prev / Next + "Page 2 of 5"                                                      | Page numbers                   | Page numbers                                          |
| Product page          | Image on top, details below, sticky "Add to cart" bar at the bottom              | Image and details side by side | Same, more room                                       |
| Cart                  | Stacked lines; summary + "Pay" at the bottom                                     | Same                           | Lines on the left, summary card on the right (sticky) |
| Orders                | Cards per order                                                                  | Cards                          | Table-like list                                       |
| Forms (login, signup) | Full width                                                                       | Centred card, max ≈420px       | Same                                                  |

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
  app/            # App (routes), Layout
  api/            # generated schema.d.ts, client (openapi-fetch + auth + refresh), query keys
  features/
    catalog/      # product list, filters, product page
    auth/         # login, signup, auth store, RequireAuth
    cart/         # cart page, add/remove hooks, quote download
    checkout/     # start checkout, success/cancel pages
    orders/       # my orders
    realtime/     # socket.io client, event → query invalidation
  components/     # shared UI: Header, MobileMenu, Footer, Logo, nav links; later Button, Input, Pagination, …
  pages/          # pages that belong to no feature: 404, placeholders, style guide
  lib/            # small helpers (config, money format, image URL)
```

Code is grouped by **feature**, not by file type: everything about the cart lives in `features/cart/`.

## Chapters

### 0. Setup — `chapter-setup`

1. ✅ (2026-12-01) Vite React TS template, port 3000, strict TS, path alias `@/`. Versions: Vite 8, React 19.3, TypeScript 7 (the new native compiler), Yarn 4.19 (4.12 couldn't install TypeScript 7), Node 22. The template ships **oxlint** (a fast Rust linter) instead of ESLint.
2. ✅ (2026-12-01) Tailwind 4 (Vite plugin) with the Citrus Atelier tokens (see Design); oxlint kept for linting; Prettier for formatting, with `prettier-plugin-tailwindcss` sorting classes (`yarn format`, `yarn format:check`).
3. ✅ (2026-12-02) API URL per Vite mode, both files committed (public values): `.env.development` → `http://localhost:3040` (`yarn dev`), `.env.production` → `https://backend-concepts-production.up.railway.app` (`yarn build` / `yarn preview`). Typed in `src/env.d.ts`, read and checked once in `src/lib/config.ts` (`API_URL`). Personal overrides: `.env.development.local` (git-ignored). No `.env.example` needed.
   3b. ✅ (2026-12-02) Brand: name **Nimble**; logo symbol from ChatGPT (`brand/`), `Logo` component, favicon set (`favicon.svg` with dark mode, `favicon.ico`, `apple-touch-icon.png`, manifest icons + `site.webmanifest`, rebuilt by `yarn icons`), Poppins self-hosted. Checked: icons at 16/32/180/512 px, all files served (200), logo on cream and plum, no console errors.
4. ✅ (2026-12-02) Responsive app shell: React Router 8 (declarative), `Layout` with header (logo, Shop / My orders, Log in, cart badge placeholder), mobile menu on `<dialog>` below `lg`, `page-container` utility, footer, skip link, 404 page, placeholder pages, `/styleguide` (dev only). Checked at 320/360/768/1280 px: no sideways scroll, tap targets ≥ 44 px, menu opens with focus inside and closes on Esc / backdrop / link with focus back on the button, scroll locked while open, no console errors.
   4b. ✅ (2026-12-02) Dark theme (see Design → Dark theme): `.dark` token values, `on-*` text tokens, `ThemeSwitcher` (Light / Dark / System) in the header and mobile menu, saved per device, no-flash script in `index.html`, browser bar color follows the theme. Checked in Chrome: device dark → dark; Light chosen + device dark → light, also after reload; saved Dark + device light → dark before React starts (no flash); System follows the device again; all three icons stay 20 px in the menu.
5. ✅ (2026-12-02) GitHub remote (`engmagdy87/backend-concepts-web`, public) and CI (`.github/workflows/ci.yml`, same pattern as the backend): `--immutable` install, format check, lint, type-check, build, production audit. Checked: every step run on a fresh clone of the repo (passes; build contains the Railway URL); audit has no findings.

### 1. API client — `chapter-api-client`

1. ✅ (2026-12-02) `yarn gen:api` → `src/api/schema.d.ts` (committed): `openapi-typescript` 7.13 with `--root-types` (named `Product`, `User`, `CartItem`, `Order`, `PageMeta`, `ValidationError`, `Message`, `OrderItem`), formatted by Prettier. Runs via `yarn dlx` with its own TypeScript 5.9 (it needs the TS 5 compiler API, gone in TS 7; a `packageExtensions` override didn't work because TypeScript is a peer dependency). Source: local backend by default, `API_URL=` for another; local and live documents were identical (30 operations). Checked: types match the API (`imageUrl: string | null`, `role: 'customer' | 'admin'`), typecheck/lint/format/build pass, `yarn install --immutable` passes.
2. ✅ (2026-12-02) `src/api/client.ts` (`createClient<paths>` on `API_URL`) + `src/api/errors.ts` (`ApiError` with `status`, `message`, `fieldErrors`; `unwrap()` returns data or throws; status 0 = unreachable). Checked against the local API in the browser: list ok, `limit=500` → 400 with `fieldErrors.limit`, unknown id → 404 "Product not found", `/cart` without token → 401, dead port → status 0. Checked at compile time: wrong path, `sort: 'password'` and a wrong field name are type errors.
3. ✅ (2026-12-02) TanStack Query: `queryClient` (staleTime 30 s, retry only for status 0 / 5xx, max 2), `queryKeys` (health, products all/list/detail, me, cart, orders; `ProductListQuery` type from the schema), provider in `main.tsx`, devtools lazy-loaded in dev only. First real query: API status on `/styleguide`. Checked: shows "online"; devtools button in dev and absent from `dist/`; a 404 is fetched once, a dead server 3 times.

### 2. Catalog — `chapter-catalog`

Steps re-cut on 2026-12-02 into smaller pieces:

1. ✅ (2026-12-02) Product grid on `/`: `useProducts` (TanStack Query, previous page kept while loading), `ProductCard` (white photo area in both themes, lazy image, whole card clickable), `Pagination` (Previous / Next + numbers from `sm`, "Page 2 of 4" on phones, keeps other URL options), `?page` in the URL (bad values → 1), scroll to top on page change, skeletons, `ErrorState` with Try again, empty state past the last page. `formatPrice` (USD) and `imageSrc` in `src/lib/`. Checked: 40 products, 12 per page; page links, Back button and `?page=99`; 2 columns at 320 px; error state with a dev server pointed at a dead API (port 3001), then Try again.
2. ✅ (2026-12-02) Sort (`<select>`: Featured, price ↑↓, name ↑↓ → API `sort` + `order`) and price filter (min/max, Apply, inline errors) in the URL via `useCatalogParams` (forgiving parsing, page reset on change). Sidebar from `lg` (grid 3 → 4 columns at `xl`), bottom sheet below `lg` using the new shared `Drawer` (also used by the mobile menu), removable price chip, "Clear filters", empty state for no matches. Checked: sort from page 2 → page 1 and prices descending; 50–20 → error, no request; 50–200 → 10 products all in range + chip; chip removes the filter and clears the inputs; phone: sheet opens with focus inside, Apply closes it and filters (100–1000 → 9); menu still opens and closes; cards in a row have equal heights; no sideways scroll at 360 px. Then (user request): shimmer skeletons (`skeleton` utility in `index.css`, theme colors, still with reduced motion) on every new list request instead of dimming the old list; checked on Slow 3G: 12 shimmer cards, "Loading products…" status, count kept.
3. ✅ (2026-12-02) `SearchBox` (`role="search"`, 300 ms debounce, Enter searches at once, clear button returns focus, max 100 chars) → `?q=` via `useCatalogParams` (`update(..., { replace })`), count "N products for “q”", combined no-match message + "Clear search and filters". Checked: typing "phone" letter by letter → exactly 1 request, page 2 → 1, sort kept, no history entries; "zzzqqq" → no-match message; Clear → all 40 and focus back in the box; "%" is plain text (0 results); Enter adds a history entry and Back restores the previous search in the box; phone layout at 360 px.
4. ✅ (2026-12-02) `/products/:id`: `useProduct` (placeholder from any loaded list), photo + title + price + description (2 columns from `md`), shimmer while loading, "Back to shop" to the exact list (`Link` state), 404 / bad id → NotFoundPage (no request for a bad id), error state; `Layout` scrolls to top on path change; `MainNavLink` keeps Shop current on product pages. Checked: from page 2 sorted, the product opens at the top and Back returns to `/?page=2&sort=price-desc`; on Slow 3G the title shows at 400 ms from the cache; `/products/999999` → Page not found after one request, `/products/abc` → no request; Shop/My orders marked correctly; phone (dark) and desktop layouts.

### 3. Auth — `chapter-auth`

Steps re-cut on 2026-12-02:

1. ✅ (2026-12-02) Log in: `session.ts` (access token in memory, refresh token in `localStorage` key `nimble-refresh-token`), Bearer middleware on `api`, `useLogin` / `useMe` / `useLogout`, `/login` with react-hook-form + zod (email valid, password present; 400 field errors on fields, other errors in a top alert), return to `state.from`, `AccountLinks` ("Hi, first name" + Log out) in header and mobile menu, shared form styles (`src/components/form.ts`). Test user (local DB only): `nimble-fe-test@example.com` / `nimble-test-123`. Checked: empty form → two field errors, no request; wrong password → "Invalid email or password"; right password → home, header "Hi, Nimble", refresh token stored and no access token in storage; Log out → "Log in" back, storage cleared, server refuses the old refresh token (401); phone layout. Then (user request): eye button to show/hide the password (`PasswordInput`: `aria-label` Show/Hide password, `aria-pressed`, 44 px target); checked: toggles text/password, login still works. Then (user question): the token goes only to endpoints that need it (`needsLogin` in `client.ts`, same 20 operations as the backend's OpenAPI `security`); checked in the network log while logged in: `/auth/me` has `Authorization`, shop list/detail requests have none and no `OPTIONS` preflight.
2. ✅ (2026-12-02) Stay logged in: session status `restoring` / `loggedIn` / `loggedOut`; restore on load via `/auth/refresh`; `refreshSession()` shared by concurrent callers and serialized across tabs with `navigator.locks`; client middleware waits while restoring, keeps a copy of protected requests and on 401 refreshes once and retries; `storage` event syncs logout/login across tabs; `/auth/me` 404 (account deleted) ends the session; header shows a placeholder while restoring. Checked: reload keeps "Hi, Nimble" with no "Log in" flash; dead access token + 3 parallel protected requests → 3×401, exactly 1 refresh, 3 retries 200, token rotated; second tab restores on open; logout in tab 1 logs out tab 2; login in tab 1 logs in tab 2; a rejected saved token → logged out and storage cleared.
3. ✅ (2026-12-03) Sign-up: `SignupPage` with zod rules like the backend (names 1–100 trimmed, email ≤ 255, password 8–72 with a hint), 409 → error on the email field + "Log in with this email" (prefills `/login`), 400 field errors on fields, 429/offline in a top alert; `useSignup` = sign-up then login, `AccountCreatedError` if only the login fails; shared `FormField` + `FormAlert`, login page refactored onto them. Second test user (local only): `nimble-fe-test2@example.com` / `nimble-test-456`. Checked: empty → 4 field errors; bad email + short password → 2 errors with `aria-invalid`; taken email → field error + link that prefills login; new email → logged in as "Hi, Second" and back home; login still works after the refactor; phone layout.
4. ✅ (2026-12-03) `RequireAuth` around `/cart` and `/orders` (restoring → wait; arrived logged out → `/login` with `from`; logged out on the page → `/`), `useLogoutEverywhere` (`POST /auth/logout-all`, then forget locally), desktop `AccountMenu` dropdown (Log out, Log out on all devices; Esc / outside click / choice closes it, focus back on the button), same buttons in the mobile menu. Checked: cart icon while logged out → login → back on `/cart`; reload on `/orders` logged in stays there; Log out on `/orders` → `/`; then `/orders` → login with `from`; menu Esc/outside close; "Log out on all devices" → a second login's refresh token is refused (401); mobile menu layout.

### 4. Cart — `chapter-cart`

Steps re-cut on 2026-12-03:

1. ✅ (2026-12-03) Cart page + header badge: `useCart` (`GET /cart`, only when logged in) and `cartTotals` (in cents), `CartPage` with lines (photo, linked title, price each, qty, line total), summary (items, subtotal; sticky on desktop), skeleton, error and empty states; header badge = sum of quantities (`99+` cap). Checked with the test user's cart (5 ×2, 7, 31 added through the API): 3 lines, $19.98 + $49.99 + $199.99 = $269.96, badge "Cart, 4 items"; desktop and phone layouts.
2. ✅ (2026-12-03) `useAddToCart` (`POST /cart/items`, answer written into the cart cache), `AddToCartButton` (`icon` on cards above the card link; `full` on the product page, in a fixed bottom bar on phones with safe-area padding), Adding… / Added (2 s) / error states, hidden status for screen readers, logged out → `/login` with `from`. Fixed on the way: `useProduct` placeholder searched every `['products']` query and crashed on cached single products → now only `queryKeys.products.lists` with an array check. Checked: product page add 4 → 5 and card add 5 → 6 (card click stays on the shop), no extra `GET /cart` after adding; product A then B opens without errors; logged out: badge 0, Add → `/login` (from `/products/7`) → back on `/products/7`; phone bottom bar.
3. ✅ (2026-12-03) +1 / −1 / clear on the cart page: `useChangeCart` (`POST /cart/items`, `DELETE /cart/items`, `DELETE /cart`), optimistic (`cancelQueries`, guess in `onMutate`, rollback in `onError`), all cart mutations share key `['cart', 'change']` and `scope: { id: 'cart' }` so requests run one at a time, only the last answer is written to the cache; `QuantityStepper` (bin icon at 1), `ClearCart` with a confirm step (focus on "Yes, clear"); an error message above the lines; the page keeps a loaded cart when a refetch fails. Found: the backend loses an add when two arrive together (read-then-write) → fixed by the backend agent the same day (10 parallel adds → 10); the scope stays so answers arrive in order. Checked: 3 fast + → 5, 6, 7, 8 on screen, no jump back, 8 after reload; 4 fast − → 4; bin removes the iPhone line at once; subtotal $109.94 right; forced 401 → 1 → 2 → 1 + message, cart still shown; Clear → empty at once and after reload; card adds (2+1+1) → badge 4; phone layout. Then (user request): show what's in the cart in the shop: `useCartQuantity`, `QuantityStepper` moved to its own file, `ProductCartControl` on the product page (Add to cart when 0; otherwise the stepper, plus a "Go to cart" button in the phone bar only: the header icon covers larger screens; focus moves to + after adding), count badge on the card button (label "Add one more …, 2 in cart"). Checked: cards show "1" on the three products in the cart; palette page shows the stepper, + → 2 and header 4; phone: Chanel Add → stepper with focus on +, header 5; bin → "Add to cart" back, header 4. Go to cart fits the 360 px bar (no overflow); desktop shows no cart link.
4. ✅ (2026-12-03) Quote PDF: `useDownloadQuote` (`GET /cart/quote` with `parseAs: 'blob'`, same scope as cart changes), `saveFile` in `src/lib/download.ts` (object URL + temporary `<a download>`), file named `nimble-quote-<local date>.pdf` (the backend's `Content-Disposition` isn't exposed to other sites), button in the summary with a loading state and error line. Checked: "Preparing quote…" then back; saved file is a real PDF (`%PDF-`, application/pdf) named for today (a UTC-date bug caught and fixed); its lines and total match the cart (9.99 + 39.98 + 49.99 = 99.96).

### 5. Checkout + orders — `chapter-checkout`

1. ✅ Backend change done by the backend agent (2026-12-02, uncommitted there at the time): `FRONTEND_URL` set → Stripe returns to `${FRONTEND_URL}/checkout/success?session_id=cs_…` and `${FRONTEND_URL}/checkout/cancel`; unset → back to the API as before. Local `FRONTEND_URL` = `http://localhost:3000`.
2. ✅ (2026-12-03) "Pay" button → `POST /checkout` (Bearer token) → `201 { data: { orderId, url } }` → `window.location.href = url`. `400` "Cart is empty". Done as `useStartCheckout` (same mutation scope as cart changes; only `https:` addresses followed) + `PayButton` in the cart summary (busy until the page leaves; `pageshow` + `persisted` resets it after Back; test card hint in dev only). Checked: "Pay $99.96" → spinner → checkout.stripe.com (Sandbox) with the same 3 lines and $99.96; Back → page restored from bfcache, button "Pay $99.96" enabled again, still logged in.
3. ✅ (2026-12-03) `/checkout/success` (path must be exactly this): read `session_id` from the URL → `GET /checkout/success?session_id=…` (public, no token). `200 { data: { orderId } }` paid → refetch cart + orders; `402` not paid; `404` unknown session; `400` missing/bad id. Safe to call twice (React StrictMode runs effects twice in dev). Done as `useConfirmPayment` (a query keyed by session id, `staleTime: Infinity`, invalidates cart + orders after a 200) and `CheckoutSuccessPage` (no `cs_` id → no request; pending; paid; 402 + Check again; 404 / other; network or 5xx + Try again). Checked: no id and `abc` → "incomplete link", no request; `cs_test_nope` → 404 "couldn't find"; real test payment (4242…, Stripe Sandbox) → "Order #5 is paid", header cart badge gone; reload → same answer; request sent without token and without preflight; phone layout.
4. ✅ (2026-12-03) `/checkout/cancel` (exact path): "Payment cancelled, your cart is unchanged". No API call. Done as `CheckoutCancelPage`; the success page's card moved to `CheckoutPanel.tsx` and both pages share it. Checked: added the palette (cart 1) → Pay → Stripe's Back link → `/checkout/cancel` "Payment cancelled", cart still 1; success page still answers `cs_test_nope` with "couldn't find" after the move.
5. ✅ (2026-12-03) `/orders` page (newest first, with items). Done as `useOrders` (`GET /orders`, only when logged in) and `OrdersPage` (cards: number, local date/time via `formatDateTime`, item count, total, Paid / Not paid badge, items with links unless the product is gone, a line for unpaid orders; skeleton, error, empty). `ComingSoonPage` removed (no placeholders left). Checked with the test user: #9, #7, #5 Paid ($99.96, 4 items), #4, #1 (newest first; test checkouts as Not paid); phone layout; light and dark themes.

### 6. Live updates — `chapter-realtime`

1. ✅ (2026-12-03) `socket.io-client` to `VITE_API_URL`, `auth: { token }`; reconnect with the new token after a refresh or login/logout. Done as `src/realtime/socket.ts` (one socket, `autoConnect: false`, `auth` as a function so reconnects send the current token; reconnects when the person changes, not on a token refresh; a refused handshake refreshes once and retries) and a footer `LiveStatus`. Checked: connects after `/auth/refresh` (one connection); logout → new guest handshake `40{}`; login → new connection after `/auth/login`; footer shows "Live updates on".
2. ✅ (2026-12-03) `products:changed` → refetch product queries. `order:paid` → toast + refetch orders. Done as `useLiveUpdates` in the Layout (invalidate products + cart / orders + cart; toast except on the success page; refetch after an automatic reconnect; no cart refetch while a cart change is saving) and a small `Toaster`. Checked: a real test payment (order #11) in one tab; an independent Node Socket.IO client logged in as the same user received `order:paid {orderId: 11, total: 19.99}`, and 13 ms later the second tab (My orders) showed the toast "Order #11 is paid" and refetched (recorded in the page, no tab switch, so not a focus refetch); no toast on the success page. `products:changed` not yet seen live (needs an admin change): check it with Postman.

### 7. Deploy — `chapter-deploy`

1. ✅ (2026-12-03) Static host (Cloudflare Pages or Netlify, free); SPA fallback so `/products/5` loads on reload. **Decided (2026-12-03):** Cloudflare, deployed with Wrangler. `wrangler pages project create` (4.170) turns new projects into a **Worker with static assets** (Cloudflare's current Pages) and rewrote 5 files with its Vite plugin; we kept only a minimal `wrangler.jsonc` (`assets.directory: ./dist`, `not_found_handling: single-page-application`). Live: https://nimble-shop.backend-concepts-web.workers.dev. GitHub Actions deploys after the checks pass (needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets).
2. ✅ (2026-12-03) `VITE_API_URL` is already the Railway URL (`.env.production`); add the frontend URL to the backend's `CORS_ORIGIN` and `FRONTEND_URL` in Railway. Done by the backend agent. Checked: `access-control-allow-origin` is the site's address for `/shop/products` and `/socket.io/`; on the live site products load, the footer shows "Live updates on", and a full page load of `/products/1` works at 360 px.
3. ✅ (2026-12-03) Continuous deploy: a `deploy` job in `ci.yml` after `check`, only on pushes to `main`, deploys the checked `dist` (artifact) with `yarn wrangler deploy`; `CLOUDFLARE_ACCOUNT_ID` secret set, `CLOUDFLARE_API_TOKEN` added by the user. Checked: first run (47007186985) `check` ✅ then `deploy` ✅; Cloudflare uploaded only the 2 changed files and the new version serves 100%.

### 8. Admin dashboard — `chapter-admin`

Manage the shop from the app instead of Postman / `/docs`. **Revised 2026-12-04 (user review):** `/admin` is a dashboard with its own header (**Home** · **Products** · **Orders**; "View shop" in the account menu), not shop pages with sub-tabs; Home shows statistics; publish / hide moved forward from step 5 into the list. Uses the backend's existing `/admin/products…` endpoints: no backend change.

Before starting: an admin account in the **local** database (made by hand: `UPDATE users SET role = 'admin' WHERE email = '…';`, see the backend README). The user runs it or OKs it. Production needs its own admin later (Railway, via the backend agent or the user).

1. ✅ (2026-12-04) Admin access. `isAdmin` from `GET /auth/me` (`role`). A `RequireAdmin` route: logged out → login and back; logged in but not admin → an "Admins only" page (not a crash, not the 404). An **Admin** link in the header and mobile menu only for admins. `/admin` gets its own layout (title, sub-nav: Products). The admin pages load as a separate file (`React.lazy`), so shoppers never download them. The guard is only for the screen: the server's 403 is the real protection, and a 403 shows the "Admins only" page too. Done: checked in Chrome. Customer → `/admin` shows "Admins only", no Admin link, and `AdminArea` is never downloaded. Logged out → `/admin` → login → back to `/admin` → `/admin/products`. As admin: an Admin link in the header and mobile menu (current page marked), the Products tab marked, a full page load works, `/admin/nope` → 404, nothing scrolls sideways at 360 px. Build: `AdminArea` is its own 1.3 kB file. A 403 from an admin request shows "Admins only" from step 2, where the first admin request is made. **Revised:** inside `/admin`, admins get a dashboard header (logo + Admin badge, Home / Products, no cart; "View shop" in the account menu, user's choice over a header link); the sub-tabs (`AdminLayout`) were removed. Customers at `/admin` still see "Admins only" in the shop's header.
2. ✅ (2026-12-04) Product list `/admin/products`. A table: photo, title, price, **Published** / **Draft**, actions. Paging, search (`q`), a Published / Drafts / All filter (`isPublished`) and sorting, all kept in the address like the shop (`?page=2&status=draft&q=lamp`). Phones: each row stacks into a card. Loading, error and empty states; a **New product** button. Done: the **New product** button and row actions wait for steps 3 and 5 (their pages don't exist yet). Sort defaults to newest first; the shop's `SortSelect` moved to `src/components/` and takes its options. Checked in Chrome as admin: 48 products (40 published + 8 drafts); Drafts sends `isPublished=false` and shows 8 Draft rows; Published 40; price high → low; page 3 of 48 shows 8; search "watch" → 4; no match → "No products match." + Show all; table at 1280 / 768, cards at 360, no sideways scroll; light and dark. A faked 403 (client middleware) shows "Admins only" and refetches `/auth/me`. Admin file now 8.2 kB. **Added from step 5:** a Published ↔ Draft switch on every row (`role="switch"`, named after the product), optimistic in every admin list, rolled back with a toast if the server refuses. Checked: #52 Draft → Published appears in `GET /shop/products`, back to Draft disappears; a faked 500 (middleware `onRequest`, nothing sent) flips back and shows "Couldn't publish “Rolex Cellini Moonphase”". Hiding shows "“…” is hidden from the shop" with **Undo** (user asked about a confirm popup; Undo chosen: hiding is reversible). Checked: #51 hidden under the Published filter (row leaves the list, shop no longer lists it), Undo → published again and back in the shop. **Cart follow-up (after the backend's 409, 2026-12-04):** hidden lines show "No longer available" with Remove (one `DELETE /cart/items` per unit; the API has no remove-line), left out of the total; the summary explains and locks Pay; a 409 at checkout shows the server's message and refetches the cart; an old checkout error clears when the cart changes. Checked with the test customer: 2 × #51 hidden → marked, Pay locked, `POST /checkout` 409 from the API; with #50 added: "Remove it to pay for the rest", Remove → server cart only #50, Pay unlocked; hiding #50 via the API marked the open cart live; a faked 409 showed the message and refetched `/cart`; 360 px no sideways scroll. Test data restored (8 drafts, test cart empty).
3. ✅ (2026-12-04) Home `/admin`: statistics from the endpoints that exist (products total / published / drafts via `meta.totalItems` with `limit=1`; users total / customers / admins from `GET /admin/users`), each linking to where you act on it; an "Orders and sales" card says it comes with the backend endpoint. Checked: 48 = 40 + 8 products, 4 users = 3 customers + 1 admin. Admin data is dropped from the cache on logout.
4. ✅ (2026-12-04) Orders `/admin/orders`: every customer's orders (who, when, total, Paid / Not paid) with paging and a status filter; order and revenue numbers on Home. Backend added `GET /admin/orders` and `GET /admin/stats` (types regenerated). Done: table (order + date, customer name + email, items as an open/close list, total, status) from 768 px, cards on phones; All / Paid / Not paid in the address (`?status=paid`); Home's "Sales" card (money taken, orders, paid, not paid, each linking to the filtered list); an Orders link in the dashboard header. `FilterTabs` and `OrderStatusBadge` are now shared; a `useForbidden` hook handles 403 on both admin lists. Checked: Home $289.87 · 11 orders · 4 paid · 7 not paid, equal to summing the list (11 orders, 4 paid, $289.87); Paid filter → 4 rows, all Paid; items open; cards at 360 with no sideways scroll. Backend change (2026-12-04): deleting a user keeps their orders (`userId` and `user` null, still counted in `/admin/stats`); they show as "Deleted user" (types regenerated). Note: `order:paid` goes only to the buyer, so the admin list refreshes on focus / revisit, not live.
5. ✅ (2026-12-04) Create and edit: `/admin/products/new` and `/admin/products/:id`. One form for both (react-hook-form + zod with the backend's rules: title 1–255 characters, price ≥ 0 with at most 2 decimals, description required, Published switch). `PUT` replaces the whole product, so the form always sends every field. The backend's 400 field errors show next to each field. After saving: back to the list with a toast, and the admin and shop product queries are refreshed. Leaving with unsaved changes asks first. Done: `/admin/products/new` and `/admin/products/:id`, one form (title, price, description, "Show in the shop", off = draft) with the backend's rules checked on leaving a field, plus whole cents for the price; the server's 400 field errors go next to their fields; saving goes back to the list with a toast ("Added" / "Saved", draft or in the shop, "Edit again"); "New product" button and titles as edit links on the list; unknown or bad id → Page not found; closing the tab with unsaved changes asks first. Checked: empty submit → 3 field messages, `9.999` → price message; #52 opened with its real values and saved unchanged (real PUT, data identical); add faked in the browser (no test product written): a 400 put "Too long for the server" under Title, then 201 → list + "Added “Test lamp” · It is in the shop", body trimmed and price sent as 12.5; `/admin/products/99999` and `/abc` → Page not found; beforeunload only while the form has changes; 360 px light theme, no sideways scroll. Not covered: links inside the app don't ask about unsaved changes (needs React Router's data mode).
6. ✅ (2026-12-04) Image upload (edit page). Pick a file or drop it; a preview right away; checked before sending (JPEG, PNG or WebP, at most 2 MB) with the same message the server would give. Sent as `multipart/form-data` (field `image`); the new image replaces the old one. A spinner while it uploads (`fetch` reports no upload progress; that's "later"). Changed on the user's request: the photo is part of the add / edit form, not a separate step. One Save sends the product (`POST` / `PUT`), then the photo (`POST /admin/products/{id}/image`, multipart) to its id. If only the photo fails, the product stays saved: adding opens its edit page with the photo still picked and a message; Save again retries. Picker: choose or drop, preview before saving, JPEG / PNG / WebP up to 2 MB checked before sending, "don't use this file". Checked (uploads and adds faked in the browser, so no photo was replaced in the local data): a .txt file and a 2.5 MB PNG refused with their messages; a PNG previewed with name and size; add + upload 413 → `/admin/products/999` with the photo still picked, the 413 message and "saved, but its photo didn't upload"; Save again → PUT then upload → list + "Saved"; the upload was multipart with field `image` and the token; drop on the zone highlights it and previews; edit #51 shows its current photo; 360 px light theme, no sideways scroll.
7. ✅ (2026-12-04) Quick actions in the list. ~~Publish / hide in one tap~~ (done in step 2). Delete with a confirm step ("Delete “Lamp”?" / "Keep"), like Clear cart. Past orders keep their copied title and price, so deleting is safe for history. Done: a bin on every list row (table and phone card) and a "Delete this product" section on the edit page; the button turns into "Delete for good?" Delete / Keep in place, focus on Keep; success → toast "Deleted “…”" (edit page goes back to the list); failure → error toast, product stays; afterwards product lists, the shop and the cart refresh. Checked (DELETE faked in the browser, nothing deleted): Keep sends nothing; a 500 shows "Couldn't delete “Glass Bottles” · Database is down" and the row stays; edit #52 → Delete → `DELETE /admin/products/52` → list + "Deleted “Rolex Cellini Moonphase”"; in the table, while asking, the row's price, switch and bin cells merge into one cell (`colSpan={3}`) holding the question, so no column changes width: measured 80 / 272 / 118 / 172 / 76 px at 768 and 80 / 545 / 209 / 304 / 76 at 1280, the same before and during (earlier tries wrapped it into a tall stack, then widened the column, then covered the row); Keep puts focus back on the bin; at 360 px it takes the card's full width, no sideways scroll, both themes.
8. ✅ (2026-12-04, local) Live check. Edit a price in the admin tab while the shop is open in another: the shop updates without a reload (`products:changed`; closes the check left open in chapter 6). Then on production, once a production admin exists. Checked locally: the backend sends `products:changed` on add, update, delete and photo upload (also on a save with no changes). A logged-out shop tab in a separate browser profile, open on `/products/51`, fetched `/shop/products/51` again right after the admin tab saved #51, without a reload (saved unchanged, so no data changed). Visible change confirmed by the user (2026-12-04): renaming a product in the admin showed the new name live, as a customer, in the product grid and on the product page. Not yet: production (no production admin yet).

Checked like every chapter: type-check, lint, format, build, and Chrome at 360 / 768 / 1280 px in both themes, as an admin and as a customer (no Admin link; `/admin` shows "Admins only").

### 9. Admin users — `chapter-admin-users`

Manage users from the dashboard. Backend contract: `../server/docs/ADMIN-USERS-CONTRACT.md` (paged list with search / role / sort, add, edit with optional password, role change, delete, safety rules).

1. Users page `/admin/users`: table from 768 px, cards on phones; search (name or email), All / Customers / Admins, sort, pages, all in the address. "Users" in the dashboard header; Home's counts come from `meta.totalItems`.
2. Add and edit `/admin/users/new`, `/admin/users/:id` (zod: email, names, password 8–72, optional on edit); `EMAIL_IN_USE` shows under Email.
3. Role select in the list; delete with a confirm step. Error codes map to messages (`CANNOT_DELETE_SELF`, `CANNOT_CHANGE_OWN_ROLE`, `LAST_ADMIN_DELETE`, `LAST_ADMIN_DEMOTE`); your own row has no bin and a locked role.

Status (2026-12-05): built against the contract; types regenerated from the live backend with `yarn gen:api` (2026-12-05); type-check, lint, format and build pass. Browser check at 360 / 768 / 1280 px and Postman against the live site: ✅ done by the user (2026-12-05).

### 10. My account — `chapter-my-account`

Customers manage their own account. Backend contract: `../server/docs/MY-ACCOUNT-CONTRACT.md` (edit profile, change password, delete account, one order, paged orders).

1. My orders with pages: `GET /orders` now answers `{ data, meta }`; page in the address (`?page=2`, 10 per page); each order links to its page.
2. One order `/orders/:id`: the same card as the list; a missing or someone else's order (404 `ORDER_NOT_FOUND`) shows "Order not found" with a way back.
3. Account page `/account` (menu item "My account", desktop menu and mobile menu): profile form (name, email; a changed email asks for the current password), change password (current, new, confirm; new token pair stored, other devices logged out), delete my account (danger zone, password + confirm step; then tokens and caches dropped, back to the shop). Errors by code: `WRONG_PASSWORD`, `CURRENT_PASSWORD_REQUIRED`, `SAME_PASSWORD`, `EMAIL_IN_USE`, `LAST_ADMIN_DELETE`, `TOO_MANY_ATTEMPTS`, `USER_NOT_FOUND`.

Status (2026-12-05): built against the contract; types regenerated from the live backend with `yarn gen:api` (2026-12-05); type-check, lint, format and build pass. Browser check at 360 / 768 / 1280 px and Postman against the live site: ✅ done by the user (2026-12-05).

## Backend changes this needs

| Change                                                                         | Chapter | Why                                                                                                                                                       |
| ------------------------------------------------------------------------------ | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `FRONTEND_URL` for Stripe success/cancel                                       | 5       | ✅ Done (backend agent, 2026-12-02). Production value set at deploy (chapter 7)                                                                           |
| Production frontend URL in `CORS_ORIGIN`                                       | 7       | ✅ Done (backend agent, 2026-12-03). Browser calls from the deployed site                                                                                 |
| An admin account (SQL, local and Railway)                                      | 8       | Admin pages need a user with `role = 'admin'`; no endpoint creates the first one                                                                          |
| `GET /admin/orders` (all users, paged, status filter, buyer) + totals for Home | 8       | ✅ Done (backend agent, 2026-12-04). The dashboard's Orders page and sales numbers; `GET /orders` lists only the caller's own                             |
| Checkout refuses hidden products (409), + refused on hidden lines              | 8       | ✅ Done (backend agent, 2026-12-04). A product hidden after it went into a cart can still be bought; then the cart marks such lines "No longer available" |

## Later (on purpose)

Admin pages for users and orders, upload progress bar, PWA / installable app, tests (Vitest + Testing Library + MSW, then Playwright; dropped as a chapter on 2026-12-03), refresh token in an HttpOnly cookie + CSRF, SSR / Next.js, accessibility audit, i18n.

Known gap (found 2026-12-03): a reload while a refresh is in flight loses the rotated refresh token (the server already used the old one; the page is gone before it saves the new one), so the next load sends the old token, gets 401 and logs out. Rare for real users. A possible fix is on the backend: answer a reuse inside the 10 s grace with the same new pair instead of 401 (some auth servers do this).

## Working rules

- One step at a time; nothing is committed before you review it and say "commit".
- Each chapter updates `CHANGELOG.md` and `docs/LEARNING.md`.
- Keep this plan up to date as chapters finish.
