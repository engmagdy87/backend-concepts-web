# Handoff — backend-concepts-web (Nimble)

Written 2026-12-03. Read this first, then `CLAUDE.md` and `../backend-concepts/docs/WORKFLOW.md`.

## Goal

React + Vite shop frontend "Nimble" for the backend-concepts API, built chapter by chapter as a learning project.
All 8 chapters in `docs/PLAN.md` (0 setup → 7 deploy) are built and released. What's left is follow-ups, not new chapters.

## Done

- Chapters 0–7 released (annotated tags + GitHub Releases): `chapter-setup`, `chapter-api-client`, `chapter-catalog`, `chapter-auth`, `chapter-cart`, `chapter-checkout`, `chapter-realtime` (on `edc5b0e`), `chapter-deploy` (on `e843ba4`, marked latest).
- Live site: https://nimble-shop.backend-concepts-web.workers.dev (Cloudflare Worker with static assets).
  - Checked: products load, footer "Live updates on", full page load of `/products/1` at 360 px works (SPA mode).
  - Checked: `access-control-allow-origin` = the site's address on production `/shop/products` and `/socket.io/` (backend agent updated `CORS_ORIGIN` / `FRONTEND_URL` on Railway).
- CI/CD (`.github/workflows/ci.yml`): `check` then `deploy` on pushes to `main`. First automatic deploy (run 47007186985) passed; version `b9623d55…` live at 100%.
  - Secrets set: `CLOUDFLARE_ACCOUNT_ID` (by Claude, from `wrangler whoami`), `CLOUDFLARE_API_TOKEN` (by the user).
- Socket.IO `order:paid` verified locally (order #11): an independent Node client got `order:paid {"orderId":11,"total":19.99}` at 00:47:32.869Z; the My orders tab showed the toast 13 ms later.
- `ws` audit fix: `resolutions: { "ws": "^8.23.1" }` in `package.json`; `yarn npm audit --environment production --severity high --recursive` clean; CI green.

## In progress

Branch `main`. Uncommitted (to be committed and pushed together with this file):

- `src/features/catalog/SortSelect.tsx`: `name="sort"` on the Sort by `<select>` (fixes Chrome "A form field element should have an id or name attribute"). Typecheck, lint, format, build pass. Every other form field already had an id or name (checked in source and in the browser).
- `CHANGELOG.md`: Fixed entry for the above.
- `CLAUDE.md`: chapter table shows `chapter-realtime` and `chapter-deploy` as Released 2026-12-03.
- `HANDOFF.md`: this file.

## Files

- `src/realtime/socket.ts` — the one Socket.IO connection; `auth` as a function; reconnects on login/logout only; refresh-once on a refused handshake; status store for the footer.
- `src/realtime/useLiveUpdates.ts` — events → `invalidateQueries`; toast for `order:paid` (not on `/checkout/success`); refetch on the manager's `reconnect`; skips cart refetch while a cart mutation is pending.
- `src/realtime/LiveStatus.tsx`, `src/components/Footer.tsx` — "Live updates on / Connecting… / off".
- `src/components/toast.ts`, `src/components/Toaster.tsx` — toast store + polite live region, 8 s, pauses on hover/focus, max 3.
- `src/features/orders/` — My orders page (`useOrders`, `OrdersPage`).
- `src/features/checkout/` — Pay button, success and cancel pages.
- `wrangler.jsonc` — Worker `nimble-shop`, `assets.directory: ./dist`, `not_found_handling: single-page-application`.
- `public/_headers` — `/assets/*` immutable for a year; nosniff, referrer policy, `X-Frame-Options: DENY`, permissions policy.
- `vite.config.ts` — `rolldownOptions.output.codeSplitting` puts `node_modules` in a `vendor` chunk (468 kB / 146 kB gzip; app 64 kB).
- `.github/workflows/ci.yml` — checks, then deploy of the checked `dist` artifact with `yarn wrangler deploy`.
- `docs/PLAN.md`, `docs/LEARNING.md`, `CHANGELOG.md`, `README.md` (Deploy section) — kept in step with every commit.
- `../backend-concepts/utils/socket.utils.ts`, `../backend-concepts/services/checkout.service.ts` — read for event names and where `order:paid` is emitted (only from `GET /checkout/success`, after the DB transaction).

## Decisions

- Hosting: Cloudflare, chosen over Netlify and Railway. Deployed with Wrangler CLI, not the dashboard Git connection, so a red CI never goes live.
- Wrangler 4.170 `pages project create` turned the project into a Worker and rewrote 5 files (added `@cloudflare/vite-plugin`, changed `yarn preview` to `wrangler dev`). User chose "Worker, minimal": those edits were reverted; only a small `wrangler.jsonc` was kept. Don't re-add the Vite plugin.
- Wrangler is a dev dependency (same version locally and in CI). The user's own login came from `npx wrangler login` (npx cache, not a global install).
- Deploy job uploads `dist` from `check` as an artifact and deploys that, not a second build; `concurrency: deploy-production`, `cancel-in-progress: false`.
- Socket events only trigger HTTP refetches; no data in events.
- No toast on the success page (it already says "Order #N is paid"). The toast shows in the user's other tabs.
- `chapter-realtime` tag stays on `edc5b0e` even though the `ws` pin came in `e1aa083`; tags are never moved; the release notes say so.

## Constraints

- Never commit before the user says "commit"; push is a separate OK; "go" starts a step; "release" = tags + GitHub Releases.
- Keep end-of-step reports short: what was done, one-line problem, next action.
- Change only this repo; backend changes go as a short written request for the backend agent.
- Never print secrets (tokens, account email). Pipe values straight into `gh secret set`.
- Test accounts exist only in the **local** DB: `nimble-fe-test@example.com` / `nimble-test-123`, `nimble-fe-test2@example.com` / `nimble-test-456`. Don't create accounts or write data on production without asking.
- Don't change the local DB (e.g. making an admin with SQL) without asking.
- Stripe paths `/checkout/success?session_id=…` and `/checkout/cancel` must stay exactly so.
- Typing into Stripe's test form via Chrome MCP: click the iframe, Shift+Tab to Email, then one field per call (Tab between them); 6 Tabs after the name field reach Stripe's Pay button, then Enter.
- Don't use emulation viewport changes during tests (they reload and can log out mid-refresh); use `resize_page`.

## Blocked / open

- `products:changed` never seen live: needs an admin. An admin is made only by SQL (`UPDATE users SET role = 'admin' WHERE email = '…';` per the backend README). Ask the user before doing it locally.
- Logged-in flows on the live site (login, cart, Stripe test payment) not tested: no production test account; ask before creating one.
- `ws` pin: remove when a newer `engine.io-client` (via `yarn up socket.io-client`) allows `ws` ≥ 8.23; as of 2026-12-03 the latest is 6.6.8 with `ws: ~8.21.0`.
- Backend follow-up (not ours): Stripe webhook `checkout.session.completed`, so an order is marked paid even if the tab closes before the success page loads. Request text is in the scratchpad note from this session; offer it to the user again.
- Known gap (in PLAN "Later"): a reload during a token refresh loses the rotated refresh token and logs the user out.

## Next

1. If the uncommitted changes above aren't on `origin/main` yet: run checks, commit, push, watch CI until `check` and `deploy` are green.
2. Ask the user whether to test logged-in flows on the live site (needs a production account) and `products:changed` (needs a local admin via SQL).
3. Offer the backend Stripe webhook request; then periodically check `yarn npm info engine.io-client` to drop the `ws` pin.
