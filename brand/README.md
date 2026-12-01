# Nimble brand sources

Source SVGs for the logo and icons (designed with ChatGPT, 2026-12-02). Colors: plum `#45233F`, tangerine `#F26A3D`, cream `#FFF9F1`. Name set in Poppins SemiBold.

| File                           | Use                                                                                                                              |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `nimble-symbol.svg`            | Symbol for light backgrounds (plum bag, tangerine bolt)                                                                          |
| `nimble-symbol-dark.svg`       | Symbol for dark backgrounds (cream bag)                                                                                          |
| `nimble-app-icon.svg`          | Cream symbol on a full plum square: iPhone home screen and app icons (the system rounds the corners itself)                      |
| `nimble-favicon-tile.svg`      | Cream symbol on a rounded plum tile, large (scale 0.95) so it stays readable at 16 px: `favicon.ico` (Safari and older browsers) |
| `nimble-app-icon-maskable.svg` | Same, symbol smaller so Android's round/squircle masks never cut it                                                              |

`yarn icons` builds the files in `public/` from these (PNG + ICO). `public/favicon.svg` is hand-written: it switches to the cream bag when the browser is in dark mode.
