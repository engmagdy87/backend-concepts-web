# backend-concepts-web

React shop frontend for the [backend-concepts](https://github.com/engmagdy87/backend-concepts) API. Built chapter by chapter; see the [plan](docs/PLAN.md).

- **Backend:** [backend-concepts](https://github.com/engmagdy87/backend-concepts) — the Express + TypeScript API this app uses (live docs: [/docs](https://backend-concepts-production.up.railway.app/docs))
- [Plan](docs/PLAN.md) — stack, design, chapters

## Setup

Requires **Node 22** (`.nvmrc`; `nvm use` picks it) and Yarn 4 (pinned in `packageManager`; `corepack enable` makes `yarn` use that version).

```bash
yarn install
yarn dev        # http://localhost:3000
```

The backend should run on `http://localhost:3040`. Its `CORS_ORIGIN` already allows `http://localhost:3000`, which is why the dev server uses port 3000 and refuses to start on another port (`strictPort`).

| Script | What it does |
| --- | --- |
| `yarn dev` | Dev server with instant reload on port 3000 |
| `yarn typecheck` | Type-check with TypeScript (strict) |
| `yarn lint` | Lint with oxlint |
| `yarn build` | Type-check, then build static files into `dist/` |
| `yarn preview` | Serve the built `dist/` on port 3000 |

Imports from `src` use the `@/` alias: `import App from '@/App.tsx'`.
