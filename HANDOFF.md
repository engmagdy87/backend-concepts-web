# Handoff — backend-concepts-web (Nimble)

Written 2026-12-04. Read this first, then `CLAUDE.md` and `../backend-concepts/docs/WORKFLOW.md`.

## Goal

React + Vite shop frontend "Nimble" for the backend-concepts API, built chapter by chapter as a learning project.
Chapters 0–8 in `docs/PLAN.md` are built. Chapter 8 (admin dashboard) is released with this file; what's left is follow-ups.

## Done

- Chapters 0–7 released earlier (`chapter-setup` … `chapter-deploy`). Chapter 8 → `chapter-admin`, tagged on the commit that adds this file.
- Live site: https://nimble-shop.backend-concepts-web.workers.dev. Every push to `main` deploys after CI; run 47245096458 (commit `94888ab`) passed.
- Chapter 8, all checked locally in Chrome at 360 / 768 / 1280, both themes (details per step in `docs/PLAN.md`):
  - Access: `RequireAuth` → `RequireAdmin`; customers get "Admins only" and never download the admin chunk (`React.lazy`).
  - Dashboard header inside `/admin`: Home / Products / Orders, "Admin" badge, "View shop" in the account menu.
  - Home: product, user and sales cards (`/admin/stats`), numbers matched against the API.
  - Products: search, Published / Drafts filter, sort, pages in the address; publish switch (optimistic, Undo toast on hide).
  - Add / edit form (`/admin/products/new`, `/admin/products/:id`) with zod rules, server field errors, photo picker in the same Save.
  - Delete with "Delete for good?" Delete / Keep (focus on Keep); in the table the row's last 3 cells merge while asking.
  - Orders: every customer's orders, Paid / Not paid filter, items in `<details>`.
  - Cart: hidden products show "No longer available" + Remove, Pay locked; checkout 409 handled.
  - Live: an admin save makes an open guest shop tab refetch (seen by Claude); the user saw a renamed product update live in the grid and product page.
- Removed `@tanstack/react-query-devtools`.

## In progress

Nothing. `main` = `origin/main` after this file's commit.

## Files

- `src/features/admin/AdminArea.tsx` — admin routes (lazy chunk).
- `src/features/admin/AdminHomePage.tsx`, `AdminProductsPage.tsx`, `AdminProductFormPage.tsx`, `AdminOrdersPage.tsx` — the pages.
- `src/features/admin/useAdminProducts.ts` — list, count, one product, publish (optimistic), save (+ photo), delete.
- `src/features/admin/ImagePicker.tsx`, `DeleteProductButton.tsx`, `PublishSwitch.tsx` — admin controls.
- `src/features/admin/adminProductParams.ts`, `adminOrderParams.ts` — filters / sort / page in the address.
- `src/features/admin/useForbidden.ts` — 403 → "Admins only" + refetch `/auth/me`.
- `src/features/auth/RequireAdmin.tsx`, `src/features/auth/useAuth.ts` (`useMeQuery`, `useIsAdmin`).
- `src/components/Header.tsx` (`area` shop / admin), `nav.ts`, `FilterTabs.tsx`, `SortSelect.tsx`, `toast.ts` / `Toaster.tsx` (tones + action button).
- `src/features/cart/CartPage.tsx`, `useCart.ts` (`removeLine`, `isUnavailable`), `src/features/checkout/` (409).
- `src/api/queryKeys.ts` — admin product keys live under `['products','admin',…]` (lists vs detail); other admin data under `['admin',…]`.
- `../backend-concepts/utils/socket.utils.ts` — `emitProductsChanged` (add, update, delete, photo).

## Decisions

- Photo upload is part of the add / edit form (user's request): one Save sends the product, then the photo. Rejected: a separate upload step; a multipart create on the backend (cleaner all-or-nothing, but a backend change). If only the photo fails, the product is kept and the edit page opens with the file still picked.
- Hide = Undo toast, not a warning popup (one tap back; popups get clicked blindly). Delete = confirm question (no undo possible).
- Delete question in the table: merged cells (`colSpan={3}`). Rejected: wrapping in the column (tall stack), one-line (stretched the column), floating over the row (covered the row).
- Dashboard header replaces the shop's links inside `/admin`; "View shop" lives in the account menu (user's option 1). No sub-tabs.
- Unsaved changes: `beforeunload` only. `useBlocker` needs React Router's data mode (`createBrowserRouter`); left for later.
- Tests were dropped as a chapter (user: "drop chapter 8 and renumber").

## Constraints

- Never commit before the user says "commit"; push is a separate OK; "go" starts a step.
- Short end-of-step reports: what was done, one-line problem, next action.
- Change only this repo; backend changes go as short written requests for the backend agent.
- Never print secrets. Local admin credentials were given in chat for local testing only; never write them to files.
- Don't change the local DB without asking. Tests that would write (add, delete, photo upload) were faked in the browser with an openapi-fetch `onRequest` middleware returning a `Response`; publish toggles were put back. Direct MySQL access was refused by the auto-mode classifier: use the API.
- Test customers (local only): `nimble-fe-test@example.com`, `nimble-fe-test2@example.com` (passwords in the earlier handoff history / ask the user).
- Use `resize_page`, not viewport emulation, in Chrome tests.

## Blocked / open

- Production admin account: none yet. Needed for the production live check (PLAN chapter 8 step 8). The user or the backend agent creates it.
- `README.md` "Pages and layout" doesn't describe the admin dashboard yet (missed in chapter 8).
- "Deleted user" row on admin Orders (`user: null`) only type-checked, never seen in the browser.
- Product #53 "Glass Bottles" appeared in the local DB during the session; not created by Claude.
- Older items still open: `ws` pin in `package.json`; backend Stripe webhook request; reload during token refresh can log out (PLAN "Later").

## Next

1. Update the README (admin dashboard section) and check the "Deleted user" row with a faked response.
2. Once a production admin exists: log in on the live site and repeat the live check there.
3. Pick the next follow-up with the user (later items: in-app unsaved-changes guard via data router, live admin Orders, upload progress).
