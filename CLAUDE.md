# backend-concepts-web

React + Vite + TypeScript shop frontend for the [backend-concepts](https://github.com/engmagdy87/backend-concepts) API. A learning project, built chapter by chapter: explain in plain language, keep things simple, label advanced topics "later".

## Rules

Follow the shared workflow guide: https://github.com/engmagdy87/backend-concepts/blob/main/docs/WORKFLOW.md (local copy: `../server/docs/WORKFLOW.md`). In short:

- **Never commit before the user has reviewed the change.** Leave it uncommitted, summarize it, wait for "commit". **Push is a separate OK.** "Go" starts a step; it isn't a commit OK.
- One step at a time on `main`. Check each step: `yarn typecheck`, `yarn lint`, `yarn format:check`, `yarn build`, and run the app in a browser (360 / 768 / 1280 px).
- Commit messages: one clear line, what and why.
- Docs go in the same commit as the feature: `CHANGELOG.md` (`[Unreleased]`), `docs/LEARNING.md` (newest first, skip chores), `README.md`, and the plan (`docs/PLAN.md`: mark steps `✅ (date)` with what was checked).
- Read `HANDOFF.md` first when it exists; write it when the user asks for a handoff.
- Change only this repo. A backend change is written as a short request for the backend agent.

## Chapter tags

`chapter-<name>`, once per finished chapter, on the commit that finishes it (annotated tag + GitHub Release; see the workflow guide). Never `v1.0.0`, never move an old tag. Chapters (from `docs/PLAN.md`):

| Chapter              | Tag                   | Status              |
| -------------------- | --------------------- | ------------------- |
| 0. Setup             | `chapter-setup`       | Released 2026-12-02 |
| 1. API client        | `chapter-api-client`  | Released 2026-12-02 |
| 2. Catalog           | `chapter-catalog`     | Released 2026-12-02 |
| 3. Auth              | `chapter-auth`        | Released 2026-12-03 |
| 4. Cart              | `chapter-cart`        | Released 2026-12-03 |
| 5. Checkout + orders | `chapter-checkout`    | Released 2026-12-03 |
| 6. Live updates      | `chapter-realtime`    | Released 2026-12-03 |
| 7. Deploy            | `chapter-deploy`      | Released 2026-12-03 |
| 8. Admin dashboard   | `chapter-admin`       | Released 2026-12-04 |
| 9. Admin users       | `chapter-admin-users` | Released 2026-12-05 |
| 10. My account       | `chapter-my-account`  | Released 2026-12-05 |

## Facts

- API: `http://localhost:3040` in `yarn dev` (`.env.development`), https://backend-concepts-production.up.railway.app in builds (`.env.production`). Read it only via `API_URL` from `@/lib/config`.
- Dev server: `http://localhost:3000` (`strictPort`; in the backend's `CORS_ORIGIN` and local `FRONTEND_URL`).
- Stripe returns to `/checkout/success?session_id=…` and `/checkout/cancel`: these paths must stay exactly so.
- API types: `src/api/schema.d.ts` is generated (`yarn gen:api`); never edit it by hand. Regenerate when the backend agent reports an endpoint change, then fix what `yarn typecheck` flags.
- Brand: **Nimble**. Logo = `Logo` component (`tone` for light/dark); icon sources in `brand/`, rebuilt with `yarn icons`. Font: Poppins (`@fontsource`).
- Light + dark theme: never hard-code `text-white` / `text-ink` on a colored background; use `text-on-primary`, `text-on-accent`, `text-on-danger`. Check new color pairs in both themes (`/styleguide` + the theme switch).
- Colors: Citrus Atelier tokens in `src/index.css`; contrast rules in `docs/PLAN.md` → Design.
