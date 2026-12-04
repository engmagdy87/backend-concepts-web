# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- Vite 8 + React 19 + TypeScript 7 (strict) project; dev server on port 3000 (`strictPort`); `@/` import alias for `src/`; Node 22 and Yarn 4 pinned
- Tailwind CSS 4 with the Citrus Atelier colors as theme tokens (`bg-primary`, `bg-page`, `text-ink`, `text-muted`, `border-line`, …); cream page, ink text at 16px, plum headings, plum keyboard focus ring, hand cursor on buttons
- Prettier (with Tailwind class sorting): `yarn format`, `yarn format:check`; oxlint for linting (`yarn lint`)
- API address per mode: `yarn dev` calls `http://localhost:3040`, builds call `https://backend-concepts-production.up.railway.app` (`.env.development` / `.env.production`), read through `API_URL` in `src/lib/config.ts`, which stops the app if it's missing or not a URL
- Brand: the shop is called **Nimble**. Logo symbol (shopping bag + tangerine bolt) as a `Logo` component (inline SVG + the name as real text; `tone="light"` / `"dark"`), source SVGs in `brand/`
- Icons: `favicon.svg` (switches to a cream bag in dark mode), `favicon.ico` (16/32/48), `apple-touch-icon.png` (180), web manifest icons (192, 512, maskable 512) and `site.webmanifest`; `yarn icons` rebuilds the PNG/ICO files from `brand/` with sharp
- Poppins (400/500/600/700, latin) as the app font, self-hosted with `@fontsource/poppins`
- Page title "Nimble", description and `theme-color`
- App shell with React Router: header (logo, Shop / My orders links, Log in, cart icon with a count badge placeholder), page container, footer, skip-to-content link
- Mobile menu below 1024 px: a slide-in panel on the native `<dialog>` (focus stays inside, Esc / backdrop tap / link tap closes it, focus returns to the menu button, page scroll locked)
- Current page link: plum, semibold, tangerine underline (`aria-current="page"`)
- 404 page for unknown addresses; placeholder pages saying which chapter builds them (all replaced since); page titles per route (`Shop · Nimble`)
- Dark theme: follows the device by default; a Light / Dark / System switch in the header (from 1024 px) and the mobile menu, remembered on the device. Applied before the page draws (no white flash); the browser bar color follows it
- Text-on-color tokens `on-primary`, `on-accent`, `on-danger`, so buttons and badges stay readable in both themes
- API types generated from the backend's OpenAPI document: `yarn gen:api` writes `src/api/schema.d.ts` (paths, query options, bodies, responses, and named shapes like `Product`, `User`, `CartItem`, `Order`). `openapi-fetch` added for the typed client
- Typed API client (`src/api/client.ts`, `openapi-fetch`) on `API_URL`, and one error type for failed calls: `unwrap(...)` returns the data or throws an `ApiError` with `status`, the backend's `message` and per-field `fieldErrors` (status 0 = server unreachable)
- TanStack Query for server data (`src/api/queryClient.ts`): 30 s fresh time, retries only for network and server errors (never 4xx); all cache keys in `src/api/queryKeys.ts`; Query devtools in `yarn dev` only. The style guide shows the API status from `GET /health`
- Shop page: published products from the API in a grid (2 columns on phones, 3 on tablets, 4 on desktops), 12 per page, with photo, title and price (USD). Page links keep the page in the address (`?page=2`) and the Back button works; phones show Previous / "Page 2 of 4" / Next. Shimmer placeholder cards on every new list request (first load, page, sort or filter change; still blocks with reduced motion), an error message with "Try again", and an empty state for a page past the end
- Shop sorting (Featured, price low/high, name A–Z/Z–A) and a price filter (min / max USD, checked before applying), both kept in the address (`?sort=price-asc&minPrice=10&maxPrice=60`); changing them goes back to page 1. Filters sit in a sidebar from 1024 px and in a bottom sheet on smaller screens; an active price filter shows as a removable chip
- Add to cart: a round cart button on every product card (next to the price) and an "Add to cart" button on the product page (in a bar fixed to the bottom of the screen on phones). Shows "Adding…", then "Added" for 2 s, and the header count updates at once from the server's answer; logged out, it opens the login page and comes back
- Continuous deploy: after every check passes on a push to `main`, GitHub Actions puts the same build live on Cloudflare (`deploy` job: one at a time, the live URL shown on the commit; pull requests are never deployed). Uses `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repo secrets
- Deployed to Cloudflare (a Worker with static assets, `wrangler.jsonc`, SPA mode so reloads on any page work): https://nimble-shop.backend-concepts-web.workers.dev. `public/_headers` (built files cached for a year, basic security headers); deploy steps in the README; Wrangler as a dev dependency, so local and CI use the same version. Libraries are built into their own `vendor` file (468 kB, 146 kB gzipped; our code is 64 kB), so a deploy usually changes only the small file and the build no longer warns about size
- Live updates: when an admin adds, changes or deletes a product, the shop list, product pages and cart refresh by themselves (a deleted product's page shows "Page not found"). When an order is paid, My orders and the cart refresh in every open tab of that user, and a message "Order #N is paid" appears (not on the success page, which already says it). After a lost connection comes back, the app refetches what it may have missed. A cart change still being saved is never overwritten by a live refresh
- Toast messages (`showToast`, `<Toaster />`): top right under the header, announced to screen readers, close button, disappear after 8 s (not while hovered or focused), at most 3
- Live connection to the server (Socket.IO, `src/realtime/socket.ts`): one socket for the whole app, opened once the saved login is restored; guests connect without a token, logged-in users send theirs in the handshake. Logging in or out reconnects as the new person; a refreshed token keeps the same socket. An expired token at reconnect is refreshed once, then it connects again. The footer shows "Live updates on" / "Connecting…" / "off" with a dot
- My orders (`/orders`): every order, newest first, with its number, date and time, item count, total and a **Paid** / **Not paid** badge; the items with quantity, price each and line total (titles link to the product); unpaid orders explain "Checkout was started but not finished. Nothing was charged."; loading, error and "No orders yet" states. Replaces the placeholder page
- Payment cancelled page (`/checkout/cancel`, where Stripe's Back link goes): "Nothing was charged and your cart is unchanged", with **Back to cart** and **Continue shopping**; no request
- Payment success page (`/checkout/success`, where Stripe returns): confirms the payment with the backend, then shows "Thank you! Your payment went through" with the order number, **View my orders** and **Continue shopping**; the cart (now empty) and orders are fetched again. Also handles "not complete yet" (with **Check again**), an unknown payment, a link without a payment id, and the server being unreachable
- Pay: a **Pay $…** button in the cart summary starts Stripe Checkout and takes you to Stripe's secure payment page (test card hint in `yarn dev`); it waits for cart changes still being saved, shows a spinner, and works again if you come back with the browser's Back button
- Cart page: **Download quote (PDF)** in the summary saves the cart as `nimble-quote-<date>.pdf` (lines and total, made by the server); shows "Preparing quote…" while it loads and waits for cart changes still being saved
- Cart page: − / + buttons on every line (at 1, − becomes a bin and removes the line) and **Clear cart** with a confirm step ("Yes, clear" / "Keep items"). Changes show at once and go back if the server refuses, with a message above the lines; quick taps are sent one after another, so none is lost
- The shop shows what's already in your cart: a product card's cart button carries a count badge ("2"), and a product page that's in the cart shows the same − / + as the cart page instead of "Add to cart"; in the phone bottom bar a **Go to cart** button sits next to it (on larger screens the header cart icon is enough). Removing the last one brings "Add to cart" back
- Cart page (`/cart`): each line with photo, title (links to the product), price each, quantity and line total; a summary with the number of items and the subtotal (beside the lines on desktop, below them on phones); loading, error and empty ("Continue shopping") states. The header cart icon shows how many items are in the cart
- Cart and My orders need login: logged out, they open the login page and come back after logging in; logging out while on them goes to the shop. A saved login is restored first, so a reload never bounces to the login page
- Account menu: on desktop "Hi, <name>" opens a small menu (closes on Esc or a click outside) with **Log out** and **Log out on all devices**; the mobile menu has the same two buttons. "All devices" makes the server revoke every refresh token of the account
- Sign up (`/signup`): first and last name, email, password (with the eye button and an "8 to 72 characters" hint), checked with the backend's own rules before sending. A taken email shows next to the field with a "Log in with this email" link (which fills in the email on the login page). After signing up you're logged in automatically and go back to where you came from
- Shared `FormField` (label, input, hint or error, wired for screen readers) used by both login and sign-up
- Stay logged in: a reload logs you back in quietly with the saved refresh token (no "Log in" flicker in the header); when the 15-minute access token runs out, the app refreshes once and repeats the request, so it never shows; several requests at once share one refresh. Tabs stay in step: logging out in one tab logs out the others, logging in picks up in the others, and tabs never use the same refresh token twice (a browser lock), which the backend would treat as theft
- Log in (`/login`): email + password form checked before sending; the backend's answers shown in plain words (wrong email or password, too many tries, server unreachable); goes back to the page that sent you. The access token is sent only to endpoints that need login (account, cart, orders, checkout, admin); shop and other public requests go without it, so they need no extra CORS preflight. An eye button shows or hides the password (`PasswordInput`, reused on sign-up). The header (and mobile menu) shows "Hi, <first name>" and Log out; logging out also tells the server to drop this device's refresh token
- Product page (`/products/:id`): large photo, title, price and description; shows at once when the product was already in a loaded list; "Back to shop" returns to the same list (page, sort, filters, search); unknown or draft products and addresses like `/products/abc` show "Page not found". Every new page starts at the top, and **Shop** stays highlighted on product pages
- Shop search (`?q=`): finds products by title or description as you type, after a 300 ms pause (one request, not one per letter); works with sorting and filters; clear button; "2 products for “shirt”" count and a no-match message. Typing doesn't fill the Back button; Enter and Clear do
- Shared `Drawer` component (native `<dialog>`, from the right or the bottom); the mobile menu uses it
- GitHub Actions CI (`.github/workflows/ci.yml`): on every push to `main` and every pull request, clean install (`--immutable`), format check, lint, type-check, production build, and a security audit of the packages that reach the browser (high/critical)
- Style guide page at `/styleguide` (development only) with the palette, buttons, badges, card, messages and input
- Admin area, step 1: an **Admin** link (header and mobile menu) only for admins; `/admin` guarded twice (logged in, then `role = admin` from `GET /auth/me`); customers get an "Admins only" page; an admin frame with a Products tab; the admin pages are a separate lazily loaded file that customers never download

### Removed

- Query devtools (the floating flower button in `yarn dev`) and the `@tanstack/react-query-devtools` package: it covered the footer, and the cache can be read in the browser's own tools

### Security

- `ws` (used by socket.io-client, only outside the browser) pinned to `^8.23.1` with Yarn `resolutions` for GHSA-37g9-w4hg-h9qr (high: memory exhaustion via pong responses); engine.io-client 6.6.8 still asks for `~8.21.0`. Remove the pin once a newer engine.io-client allows the fixed version

### Fixed

- Opening a second product page could crash (`list.data.find is not a function`): the instant display looked through every cached product query, including single products; it now only looks at product lists
- The shop's **Sort by** dropdown had no `name`, so Chrome warned "A form field element should have an id or name attribute"; it's now `name="sort"` (every other field already had one)
- The cart page no longer swaps a cart already on screen for an error box when a background refresh fails
