# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- Vite 8 + React 19 + TypeScript 7 (strict) project; dev server on port 3000 (`strictPort`); `@/` import alias for `src/`; Node 22 and Yarn 4 pinned
- Tailwind CSS 4 with the Citrus Atelier colors as theme tokens (`bg-primary`, `bg-page`, `text-ink`, `text-muted`, `border-line`, …); cream page, ink text at 16px, plum headings, plum keyboard focus ring, hand cursor on buttons
- Prettier (with Tailwind class sorting): `yarn format`, `yarn format:check`; oxlint for linting (`yarn lint`)
- Temporary palette check page (buttons, badges, product card, messages, input)
