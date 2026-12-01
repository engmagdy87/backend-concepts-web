# Learning log

Notes on frontend concepts practiced in this repo. Newest entries first. Skip chores.

## 2026-12-02 — Settings per environment in a frontend

- A browser app has no secret place: everything in the bundle can be read in DevTools. Vite only exposes variables starting with `VITE_`, and those are **public by design**. Secrets (API keys, Stripe secret key) stay on the backend.
- Vite picks the file by **mode**: `yarn dev` → `.env.development`, `yarn build` → `.env.production`. The value is written into the built JavaScript, so changing it needs a new build (unlike a backend, which reads its env at start).
- Read settings in one place (`src/lib/config.ts`) and check them there, so a missing value fails at once with a clear message instead of `undefined/shop/products` later.
- Personal overrides go in `*.local` files, which git ignores.

## 2026-12-01 — Design tokens and accessible colors

- A **design token** is a named design decision (`primary`, `muted`) instead of a raw value (`#45233F`). Tailwind 4 turns each `--color-*` in `@theme` into classes (`bg-primary`, `text-muted`), so changing a color is one line.
- **Contrast** decides whether text is readable: WCAG AA needs 4.5:1 for normal text and 3:1 for large text and UI parts (input borders, focus rings). Check every pair you use, not only the palette: white on tangerine is 3.0, so the hover text becomes ink (5.1).
- A **focus ring** shows keyboard users where they are. `:focus-visible` shows it for the keyboard and not for mouse clicks.
- Formatting is a tool's job, not a review topic: Prettier formats on `yarn format`, and its Tailwind plugin sorts classes into one standard order.

## 2026-12-01 — Starting a frontend project

- Vite is a dev server with instant reload plus a bundler for production. `yarn build` type-checks (`tsc -b`) and writes static files to `dist/`, which any static host can serve.
- Pin the dev port when the backend allows only certain origins (CORS): `strictPort` makes Vite fail loudly instead of silently moving to another port the API would reject.
- An import alias (`@/` → `src/`) must be set twice: in `vite.config.ts` (so the bundler finds files) and in `tsconfig` `paths` (so TypeScript does).
- Pin the runtime and tools like the backend: `engines` + `.nvmrc` for Node 22, `packageManager` for Yarn. Yarn 4.12 couldn't install TypeScript 7 (its built-in TypeScript patch looked for an old file); 4.19 could.
