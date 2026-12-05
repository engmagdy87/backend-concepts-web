# Learning log

Notes on frontend concepts practiced in this repo. Newest entries first. Skip chores.

## 2026-12-05 — My account: a password confirms the risky changes

- Name changes are low-risk; changing the email, the password or deleting the account asks for the current password again. A stolen open tab shouldn't be enough to take over or erase an account. The extra field appears only when it's needed (email differs from the saved one).
- A "wrong password" answer is a 400 with a `code`, never a 401: this client treats 401 as "access token expired", refreshes and retries, which would hide the real message. Pick error status codes with the client's rules in mind, and read `error.code`.
- After changing the password the server logs out every device and answers with a fresh token pair for this one. Store it exactly like a login (`setSession`), or the next request fails.
- After a save, put the server's answer into the cache (`setQueryData`) instead of refetching: the header's "Hi, name" updates at once.
- After deleting the account, drop everything cached for the user (me, cart, orders) so the next person on this browser sees nothing stale.
- "Not found" and "not yours" look the same (404) on purpose: the server never confirms that someone else's order exists.
- The page number lives in the address (`?page=2`), so reload, back and sharing keep the place; `keepPreviousData` keeps the old page on screen while the next loads.
- Hand-written types for endpoints the generated schema doesn't know yet: one small file, one cast of the client, removed after `yarn gen:api`.

## 2026-12-05 — Errors with a code, and rules the server owns

- A message is for people and can change; a `code` (`LAST_ADMIN_DELETE`) is for the program. Read `error.code` to decide what to show, fall back to `error.message` when there's no code.
- The safety rules (can't delete yourself, can't remove the last admin) are enforced by the server. The UI hides or locks what it can (no bin on your own row), but still shows the server's refusal clearly: the UI is a hint, the server is the rule.
- Counting without loading everything: `limit=1` and read `meta.totalItems` (Home's user counts, one request per role).
- A password field when editing means "leave empty = unchanged". Leave the key out of the request instead of sending `""`.
- No generated types yet for new endpoints: write the types from the contract in one file, cast the client once, and delete that file after `yarn gen:api`.

## 2026-12-04 — Delete: ask, because there's no undo

- Hiding got an Undo toast; deleting gets a question. The API can't bring a product back, so the safe moment is before the request.
- The question replaces the button in place (no popup), and focus starts on "Keep": a stray Enter does nothing harmful.
- After deleting, drop the product's own cache entry (`removeQueries`) instead of refetching a page that would only 404.

## 2026-12-04 — A photo in the same Save

- The API takes a product as JSON and its photo as a separate multipart request that needs the product's id. One click can still do both, one after the other.
- Two requests can half-succeed. Say exactly what was saved, keep what wasn't (the picked file), and make "Save" the retry. Don't create the product twice.
- Check type and size in the browser first: a 10 MB file is refused at once instead of after uploading it.
- A file is shown before uploading with `URL.createObjectURL` (a `blob:` address in memory), freed with `revokeObjectURL` when replaced.
- `FormData` body: the browser sets `Content-Type: multipart/form-data; boundary=…` itself. Never set it by hand.

## 2026-12-04 — One form to add and edit a product

- Same page for New and Edit: the route decides (`/new` or `/:id`). Edit waits for the product, then opens the form filled in. `key={id}` gives every product a fresh form.
- The price stays text while you type, so an empty box is "" (not 0) and "9.999" can be refused. It becomes a number only when saving.
- Rules are checked twice. In the browser (zod) for fast feedback, and on the server (the real rule). A server 400 still lands next to its field.
- `beforeunload` covers closing or reloading the tab. Links inside the app aren't covered: that needs React Router's `useBlocker`, which only works in its data mode (`createBrowserRouter`). Later.
- Separate cache keys for the lists and for one product (`['products','admin','list',…]` vs `['products','admin','detail',id]`). The publish switch rewrites list pages only, never a single product.

## 2026-12-04 — When a product leaves the shop while it's in a cart

- The server is the rule (checkout answers 409); the screen explains it before you hit it: mark the line, leave it out of the total, lock Pay, offer Remove.
- Key on the status (409), not the message text; show the server's message as it is.
- A race is still possible (hidden a second before Pay), so the 409 handler fetches the cart again and the line gets marked.
- No "remove whole line" endpoint: send one "remove 1" per unit, one after another. Fine for short lines; a real shop would ask for a bulk endpoint.
- An error belongs to one attempt: clear it when the cart changes, or it repeats a warning the page already shows.

## 2026-12-04 — Orders for the whole shop

- A new endpoint from the backend means: regenerate the types (`yarn gen:api`), then let the compiler show what to use. `AdminOrder` arrived typed, buyer included.
- Totals come from the server (`GET /admin/stats`), not from adding up one page of the list: a page holds 20 orders, the shop may have thousands.
- Checked the numbers two ways: the Home card and the sum of the order list must agree.
- `<details>` / `<summary>` gives an open/close list for free: keyboard, screen readers, no state in React.
- Once a pattern repeats in a third place (filter tabs, status badge, 403 handling), it becomes a shared component or hook.

## 2026-12-04 — Undo instead of "Are you sure?"

- Confirm popups belong to actions you can't take back (delete). For reversible ones, act at once and offer Undo: the normal case stays one tap, the mistake is still one tap away.
- A popup on every toggle trains people to click "Yes" blindly, which weakens the one on Delete too.
- The Undo runs the same mutation the other way. It keeps working even when the row has already left a filtered list (the mutation doesn't need its component).
- Hiding a product in the UI isn't the whole rule: the server must also refuse to sell it from carts that already hold it. The frontend can only ask for that (backend request).

## 2026-12-04 — A dashboard is its own place

- Admins think in tasks (Home, Products, Orders), not shop pages: inside `/admin` the same `Layout` swaps the header's links and drops the cart, instead of stacking sub-tabs under the shop's menu.
- Home's numbers come from what the API already has: `limit=1` and read `meta.totalItems`, so counting costs one tiny request per number.
- An on/off setting is a switch (`role="switch"`, `aria-checked`), named after its row ("Show “Lamp” in the shop"), so a list of switches still makes sense to a screen reader.
- PUT replaces the whole product, so even a one-field change sends every field back.
- Optimistic toggle: flip it in every cached list at once (`setQueriesData`), keep the old lists, put them back on error, then refetch.
- Testing a failure: middleware `onResponse` runs after the real request (the server still changed!); `onRequest` returning a `Response` fakes it without sending anything.

## 2026-12-04 — An admin list: same tools, different needs

- The shop's address-as-state pattern carries over: `?status=draft&sort=price-desc&q=watch&page=2` survives reload, Back and shared links. Defaults stay out of the address.
- A query string is text: the API wants `isPublished=true`, not a boolean, so the page maps "Drafts" → `'false'`.
- Different users, different defaults: shoppers see "Featured", admins see "Newest first" (they look for what they just added). The sort `<select>` became a shared component that takes its options.
- A real `<table>` where there's room (screen readers move by row and column), cards on phones where four columns don't fit.
- Admin lists use keys under `['products', …]`, so the existing `products:changed` socket event refreshes them for free.
- Test a 403 you can't cause for real: in dev, import the API client in the browser and add a middleware that answers 403, then remove it again.

## 2026-12-04 — Admin pages: a guard for the screen, the server for security

- Two guards in a row: `RequireAuth` (who are you?) then `RequireAdmin` (are you allowed?), the same 401 / 403 split as the backend.
- Wait for the role before deciding: while `GET /auth/me` loads, show nothing, or an admin sees "Admins only" flash.
- A customer gets a page that says why, at the same address, not a silent redirect or a 404.
- The frontend check only hides things; anyone can change the browser's code. The real protection is the server answering 403 on every `/admin` request.
- `React.lazy(() => import(...))` puts the admin pages in their own file. It's downloaded only when an admin opens `/admin`, so shoppers don't pay for it.

## 2026-12-03 — Continuous deploy

- CI checks, CD ships: one workflow, two jobs. `deploy` has `needs: check`, so a red check means nothing goes live.
- Deploy the build that was checked (upload it as an artifact, download it in `deploy`), not a second build that could differ.
- `if: github.event_name == 'push' && github.ref == 'refs/heads/main'`: pull requests (also from forks) never get the secrets or deploy.
- `concurrency` with `cancel-in-progress: false`: two quick pushes deploy one after the other, never at the same time.
- An API token with only the permissions it needs (edit Workers), stored as a GitHub secret; the workflow file only names it.

## 2026-12-03 — Getting ready to deploy

- A React app is just files after `yarn build`; any static host with a CDN serves it, no server of our own.
- **SPA fallback:** `/products/5` doesn't exist as a file. The host must answer with `index.html` so React Router can draw the page. On Cloudflare that's `"not_found_handling": "single-page-application"` in `wrangler.jsonc`.
- Cloudflare Pages is now part of Workers: a "Worker with static assets" serves files from the CDN with no server code. A new `*.workers.dev` subdomain needs a few minutes for its HTTPS certificate (the TLS handshake fails until then).
- Read what a CLI changed: `wrangler pages project create` also edited `package.json`, `vite.config.ts` and more. `git status` / `git diff` before committing caught it.
- File names with a content hash (`index-BtKeal0V.js`) can be cached "forever" (`immutable`): a new build gives new names. `index.html` itself is never cached long, so it always points to the newest files.
- Splitting libraries into a `vendor` file: users download it once and keep it while only our code changes between deploys.
- `VITE_*` values are baked into the build: the production API URL is in the files, so it must never be a secret.

## 2026-12-03 — Live updates: news → fresh data

- The socket says _what_ changed, never the new data: the handler only calls `invalidateQueries`, and TanStack Query refetches over HTTP. Queries on screen refetch at once; the others are marked old and refetch when shown. One source of truth (the API), and guests never see an unpublished product through the socket.
- Query keys from general to specific pay off here: `['products']` refreshes every list _and_ every product page in one call.
- News sent while the connection is down is **lost** (Socket.IO doesn't replay it). So after an automatic reconnect (the manager's `reconnect` event, not `connect`, which also fires on the first connect and on login), refetch what could have changed.
- Two tabs of one user both get `order:paid` (the server sends it to the user's room, every socket of that user is in it). The tab on the success page skips the toast: it already says thank you.
- Don't let a refresh race a save: while a cart change is being sent, skip the live cart refetch; the change refetches when it ends.
- A toast is a `role="status"` region that's always in the page (a live region added together with its text is often not read out). It pauses while hovered or focused (WCAG: enough time to read).

## 2026-12-03 — A live connection (Socket.IO)

- **HTTP for asking, a socket for news.** The app still loads everything over HTTP; the socket only carries "something changed" from the server, which HTTP can't do without asking again and again (polling).
- A browser can't add an `Authorization` header to a socket, so the token goes in the handshake: `io(url, { auth })`. Passing `auth` as a **function** means every reconnect sends the token as it is right then, not the one from page load.
- The server checks the token **only at connect**. So the socket must reconnect when the _person_ changes (login → joins the private room, logout → leaves it), but not when the access token is merely refreshed.
- `autoConnect: false` + connect after the saved login is restored: otherwise the first connection would be a guest and be thrown away a moment later.
- A refused handshake (expired token) is not retried by Socket.IO (`socket.active` is false); a lost network is. So: refresh once, then connect again.
- Socket.IO starts with HTTP long-polling and upgrades to a WebSocket; in the Network tab that's the `socket.io/?EIO=4&transport=polling` requests, then a `websocket` one.
- `useSyncExternalStore` lets React read a value that lives outside React (the socket status) without copying it into state.

## 2026-12-03 — My orders

- An order is a **snapshot**: title and price are copied at checkout, so a later price change or a deleted product (`productId: null`, no link then) never rewrites history.
- Dates come as UTC text (`2026-12-03T00:04:00Z`); `Intl.DateTimeFormat` shows them in the user's own time zone and language style ("Dec 3, 2026, 2:04 AM"), and `<time dateTime=…>` keeps the exact value for machines.
- Status needs words, not only color: "Paid" / "Not paid" badges (color helps, but color-blind users and screen readers get the text), plus one sentence for unpaid orders so "Not paid" doesn't look like a problem.
- The success page already invalidated `['orders']`, so after paying, My orders is fresh without a reload.

## 2026-12-03 — Coming back from Stripe

- Stripe's redirect only says "the user came back", not "they paid": the page asks the backend (`GET /checkout/success?session_id=…`), which checks with Stripe and only then marks the order paid and empties the cart. Never trust the URL alone.
- A **query**, not a mutation: asking "is this paid?" twice is safe (the backend only changes a still-`pending` order), so React running effects twice in development, a reload or a second tab can't double anything. Checked: reload → same answer, still order #5.
- After the answer, **invalidate** the cart and orders: the server changed them, so our cached copies are old. The header badge went from 4 to nothing on its own.
- One page, several honest answers: paid, not paid yet (`402`, "Check again"), unknown (`404`), a broken link (no `cs_…` id: no request at all), server unreachable (retry). Each says what happened to the cart.
- The endpoint is public, so the request goes without a token and needs no CORS preflight.
- Cancelling needs no request: Stripe's Back link simply opens `/checkout/cancel`, and the cart was never touched (the server only empties it after a confirmed payment). The page's job is reassurance: nothing charged, cart unchanged, a way back.

## 2026-12-03 — Paying with Stripe Checkout

- **Hosted checkout:** the app never sees card details. `POST /checkout` turns the cart into a `pending` order and returns a Stripe address; the browser goes there (`window.location.assign`) and Stripe sends it back to `/checkout/success` or `/checkout/cancel`. Less to secure, and Stripe handles cards, wallets and 3-D Secure.
- Only leave for an `https:` address: a redirect to whatever the server sends is a classic hole (`javascript:` URLs).
- Leaving the page means the button should stay "busy" after success too, not flash back to "Pay".
- **Back/forward cache (bfcache):** pressing Back on Stripe can restore our page exactly as it was, spinner included, without reloading. The `pageshow` event with `event.persisted` says "restored from cache", so the button resets.
- Each Pay click makes a new `pending` order on the server; the cart is only emptied once the payment is confirmed. Unpaid orders stay `pending` (the orders page will show them).

## 2026-12-03 — Downloading a file that needs login

- A plain `<a href>` can't send the `Authorization` header, so the app fetches the PDF itself (`parseAs: 'blob'`), makes an in-memory address (`URL.createObjectURL`), clicks a temporary `<a download>` and frees the memory after (`revokeObjectURL`). Errors still come back as JSON, so the usual messages work.
- The server's file name (`Content-Disposition`) can't be read from another site unless the server allows it (`Access-Control-Expose-Headers`), so the app names the file itself.
- `toISOString()` is the **UTC** date: at night it can be yesterday or tomorrow for the user. The test caught `2026-12-02` on the 3rd; `toLocaleDateString('en-CA')` gives the local `YYYY-MM-DD`.
- The download shares the cart's mutation scope, so a quote asked for right after a tap waits until that change is saved, and never shows the old cart.

## 2026-12-03 — Changing the cart instantly (optimistic updates)

- **Optimistic update:** change the cache first (`onMutate`), send the request, and if it fails put the saved copy back (`onError`). The number changes the moment you tap; the server's answer then replaces the guess. Checked: a forced failure showed 1 → 2 → 1 and a message.
- `cancelQueries` before the guess: a `GET /cart` already on its way would land after it and put the old number back.
- **Fast taps found a backend bug:** 3 quick "+" sent 3 requests, all answered 201, but only 2 were saved. The server reads the quantity and writes it back + 1; two requests at the same moment both write "4" (a _lost update_). The backend agent fixed it (10 adds at once → 10). The app also sends cart changes **one at a time** (TanStack `scope: { id: 'cart' }`). The screen still updates at once, because only the requests wait in line.
- With requests in a line, only the **last** answer is written into the cache (`isMutating(...) === 1`): an earlier answer doesn't know about the taps still waiting, and would make the number jump back for a moment.
- If a refetch fails while a cart is already on screen, keep showing it (data first, then error) instead of swapping the whole page for an error box.
- **Show state where the decision is made:** the shop only said "Add to cart", even for something already in it. A small hook (`useCartQuantity`) reads the one cart query, so the card badge, the product page stepper, the cart page and the header can't disagree. The stepper moved into its own component (`QuantityStepper`) to be reused.
- "View cart" next to the stepper was redundant on desktop (the header icon is right there and common shops don't do it). On phones the bottom bar is where the thumb is, so it keeps a **Go to cart** button there, the spot where **Checkout** can go later.
- When a button replaces itself (Add → stepper), focus falls to the page; moving it to the new + keeps keyboard users in place.
- A destructive action gets a second click ("Remove every item?"), with focus moved to the answer so keyboard users can reply at once. At quantity 1, "−" becomes a bin icon so removing the line is no surprise.

## 2026-12-03 — Add to cart

- The API answers an add with the **whole new cart**, so the app puts that answer straight into the cache (`setQueryData`): the badge and cart page update at once, with no second request (checked in the network log).
- A button inside a card that is one big link: give the button `relative z-10` so it sits above the link's full-size `::after`, or the click opens the product instead of adding.
- Feedback in three states: "Adding…" (button disabled, so no double add), "Added" for 2 s, or an error under the button. An icon-only button's label doesn't change, so a hidden `role="status"` line tells screen readers "… added to cart".
- On phones the main action lives in a bar fixed to the bottom (thumb reach), with `env(safe-area-inset-bottom)` for phones with a home bar, and the page gets bottom padding so the bar never covers content.
- A bug from chapter 2 showed up only now: a query-key prefix (`['products']`) matched more than intended (single products too). Narrower keys (`['products', 'list']`) and a type check fixed it. Testing new features walks old paths in new orders.

## 2026-12-03 — Showing the cart

- One query (`['cart']`) feeds both the cart page and the header badge, so they can never disagree; it's only enabled when logged in (guests have no cart).
- **Money in cents:** add up `Math.round(price * 100) * quantity` as whole numbers and divide once at the end. Floats drift (`0.1 + 0.2 = 0.30000000000000004`); the backend sums in cents for Stripe too.
- The badge counts **items** (sum of quantities), not lines: 2 mascaras + 1 perfume = 3, which is what a shopper expects. Long numbers are capped (`99+`) so the badge never grows out of the icon.
- Same layout idea as the product page: lines and summary side by side on desktop, stacked on phones, with the summary card sticky so the total stays visible while scrolling.

## 2026-12-03 — Protected pages and logging out everywhere

- A **route guard** (`RequireAuth` around the cart and orders routes) has three answers: still restoring → wait; logged out → the login page with `state.from` so login comes back; logged in → the page.
- Two "logged out" cases need different answers: **arrived** logged out → log in; **became** logged out on the page (Log out, or another tab) → the shop. The guard remembers that this visit was logged in, using React's "adjust state while rendering" pattern (a ref read during render is fragile, and the linter says so).
- First attempt (navigate to the shop inside the Log out button) lost the race: the guard re-rendered on "logged out" before the navigation, and sent the user to login. Putting the decision in one place (the guard) fixed it and removed a duplicate list of protected paths.
- "Log out on all devices" = `POST /auth/logout-all`: the server revokes every refresh token of the account. Other devices notice within 15 minutes (their access token runs out and the refresh fails). Checked with a second login from the command line: its token was refused (401).
- A small dropdown (disclosure pattern): a button with `aria-expanded` + `aria-controls`, a panel that closes on Esc (focus back on the button), on a click outside and after choosing.

## 2026-12-03 — A sign-up form

- Check with the **same rules as the backend** (email, password 8–72, names 1–100) so most mistakes are caught before a request, but still handle the server's answer: it has the final say (409 "email taken" can only come from the database).
- Put each error where the user looks: field problems under their field (`aria-invalid` + `aria-describedby` so screen readers read them), form-wide problems (429, offline) in one alert at the top.
- A hint ("8 to 72 characters") shown before the mistake saves a round of errors; it's linked to the field the same way the error is.
- Sign-up returns the new user, not tokens, so the app logs in right after with the same password. If that second step fails, say what happened ("account created, please log in") instead of a generic error.
- When two forms repeat the same markup (label + input + error), extract it once (`FormField`); the second form got shorter and the first one more consistent.

## 2026-12-02 — Staying logged in (refresh tokens in the browser)

- After a reload the in-memory access token is gone, but the refresh token in `localStorage` can buy a new pair. While that's running the session is **restoring**: show a quiet placeholder, not "Log in", or the header flickers.
- When the access token expires mid-use, the API answers **401**. The client then refreshes once and repeats the request (a middleware keeps a copy of the request, because a body can be read only once). The user never notices.
- **One refresh, not ten:** requests that fail together must share a single refresh. Rotation makes each refresh token single-use, and the backend treats a reused token (after a 10 s grace) as theft and logs out every device.
- Tabs share `localStorage`, so they must not refresh at the same moment with the same token. The **Web Locks API** (`navigator.locks.request`) makes them take turns; each reads the newest token inside the lock. The `storage` event tells other tabs about logins and logouts.
- If a refresh fails because the network is down, keep the token (it may still be good) but act logged out; if the server says 401, the login is over: clear it.
- Testing trap: importing a module by hand in DevTools can give you a **second copy** of it (Vite adds `?t=` to hot-updated files), so a test can change the wrong copy and "pass". Import the exact URL the app uses, and confirm with the network log.

## 2026-12-02 — Logging in from a browser

- Two tokens, two places: the **access token** (15 min) lives only in memory and goes out as `Authorization: Bearer …` on every request (one `openapi-fetch` middleware); the **refresh token** (7 days) goes to `localStorage` so a reload can get a new access token. Trade-off: page scripts can read `localStorage`; an HttpOnly cookie is safer but needs the backend (later).
- Send the token **only where it's needed**: an `Authorization` header turns a simple cross-origin GET into one that needs a CORS **preflight** (an extra `OPTIONS` request first), and shared caches won't store the answer. Public shop requests go without it; the list of protected endpoints matches the backend's OpenAPI `security` (20 operations). Checked in the network log: shop requests have no token and no preflight.
- The session lives outside React (a tiny store) because the API client needs it too; components read it with `useSyncExternalStore`. The user's details come from `GET /auth/me` through TanStack Query like any other data.
- Forms: `react-hook-form` handles the fields, `zod` the rules (the same library as the backend). Login only checks "both present", like the backend: a login form shouldn't teach the password policy.
- Show the server's answer in plain words: 401 → "Invalid email or password" at the top of the form, a 400 field error next to its field, 429 → "too many tries", status 0 → "can't reach the server".
- Logging out = forget locally **and** tell the server (`/auth/logout`), then drop every cached query that belonged to the user. Check it: the old refresh token is refused (401) afterwards.

## 2026-12-02 — A product page

- **Reuse what's in the cache:** the list already has the product's title, price and photo, so `placeholderData` shows them at once while the detail request runs. Opening a product feels instant even on a slow network.
- Check the address before asking the API: `/products/abc` can't be a product, so it's "not found" without a request. A 404 from the API (unknown or draft product) gets the same page.
- "Back to shop" should return to the **same list**: the card passes its address (page, sort, filters, search) in the link's `state`, and the product page links back to it. `key={id}` gives each product a fresh page.
- The simple router mode keeps the old scroll position on a new page; a small effect on the path scrolls to the top.
- Library limits show up in testing: `NavLink` drops `aria-current` when it decides it isn't active, so "Shop is current on /products/7" needed a plain `Link` marked by hand.

## 2026-12-02 — Search as you type (debounce)

- **Debounce:** wait until typing pauses (300 ms) before searching. Typing "phone" sends one request instead of five, and results don't flicker through "p", "ph", "pho"…
- The address is still the truth (`?q=phone`), but the box keeps its own text while you type; it only re-reads the address when that changes from outside (Back button, Clear filters).
- History: debounced searches **replace** the current entry, so Back doesn't step through every half-typed word; Enter and Clear **add** an entry, like a real search.
- A timer in an effect restarts whenever the effect's dependencies change. A callback prop that's new on every render would keep resetting it, so keep the latest callback in a ref and depend only on the text.
- Measure, don't assume: counting the real requests (one for five keystrokes) proves the debounce works.

## 2026-12-02 — Sorting and filtering in the address

- Every list option lives in the URL (`?sort=price-asc&minPrice=10`), with friendly names for people (`price-asc`) mapped to what the API wants (`sort=price&order=asc`) in one place.
- Changing a sort or filter **resets the page**: page 3 of the old list means nothing in the new one.
- Read URL values forgivingly (unknown sort → Featured, `minPrice=abc` → ignored, min above max → max dropped), so a hand-edited link never shows an error the API would give.
- Apply number filters on a button, not on every keystroke: typing "150" shouldn't load the lists for "1" and "15" first. Check the values before sending (no negatives, max ≥ min) and say what's wrong next to the fields.
- A native `<select>` gives keyboard support, screen-reader support and the phone's own picker for free.
- When two features need the same behavior (menu, filter sheet), extract it once: one `Drawer` on `<dialog>`, sliding from the right or the bottom.
- Show loading on **every** new request, not just the first: dimming the old list was too easy to miss. A shimmer skeleton in the final card shape says "new results coming" without layout jumps; `isPlaceholderData` tells a new list (show it) from a quiet background refresh (don't). Screen readers get a "Loading products…" status instead.
- Grid cards only line up if each card fills its cell (`h-full`); otherwise short titles make short cards.

## 2026-12-02 — A product list with pages in the address

- Keep list options **in the URL** (`?page=2`), not in component state: a link or refresh opens the same page, and the Back button goes to the previous page for free. React Router's `useSearchParams` reads it; links just change the query.
- Read the URL forgivingly: people type it, so `?page=abc` becomes page 1 instead of an error.
- `placeholderData: keepPreviousData` keeps the old page on screen (dimmed) while the next one loads, instead of flashing skeletons on every click.
- Four states for every list: loading (skeleton cards in the final shape, so nothing jumps), error (the ApiError message + Try again), empty (with a way back), and data.
- A whole card can be one link without nesting: the title link gets `::after { inset: 0 }` so its click area covers the card; screen readers still hear just the title.
- Test with the real screen sizes: one product per row filled a whole phone screen; shops use two.

## 2026-12-02 — Server data with TanStack Query

- Data from the server isn't like other state: it can be stale, loading or failed, and many components want the same thing. TanStack Query keeps it in one **cache** keyed by an array (`['products', 'list', { page: 2 }]`) and gives each component `isPending` / `isError` / `data`.
- **Stale time:** how long data counts as fresh. 30 s means going back to a page shows it at once without a new request; after that, it's refetched in the background.
- **Retry only when it can help:** network trouble or a 5xx might pass on the next try; a 400/401/404 will fail the same way, so retrying only delays the error message.
- **Query keys in one file**, general → specific, so a whole group can be refreshed at once (`['products']` covers every list and product page).
- Dev tools shouldn't ship: a `lazy()` import behind `import.meta.env.DEV` is removed from the production build completely (checked in `dist/`).

## 2026-12-02 — A typed API client and one error type

- `openapi-fetch` never throws for HTTP errors; it returns `{ data }` or `{ error }`. Data libraries (TanStack Query, next step) expect a function that **throws** on failure, so a small `unwrap()` turns the result into "data, or throw".
- One error class (`ApiError`: `status`, `message`, `fieldErrors`) for every failure, so every page handles errors the same way. The backend's own message is used when it sends one; otherwise a friendly default per status.
- A network failure (server down, offline, CORS) isn't an HTTP status at all: `fetch` throws. It becomes `ApiError` with status `0` and a "can't reach the server" message.
- Test both sides: real calls against the local API (ok, 400 with field errors, 404, 401, server down), and compile-time mistakes (wrong path, wrong `sort` value, wrong field name) that TypeScript must reject.

## 2026-12-02 — Types generated from the API

- OpenAPI is a **description** of an API (one JSON file), not a library. The backend's `/docs` page draws it; the frontend reads the same file to **generate TypeScript types**. Hand-written types drift from the real API; generated ones can't, as long as you regenerate after backend changes.
- `openapi-typescript` turns `/openapi.json` into `schema.d.ts`: every path, its query options, bodies and responses, plus named shapes (`Product`, `User`). Nothing runs in the browser from it: a `.d.ts` file is types only.
- Commit the generated file: builds and CI then don't need a running backend, and a diff of `schema.d.ts` shows exactly what changed in the API.
- `openapi-fetch` is the request library (the axios alternative): a thin layer over the browser's `fetch` that uses those types, so a wrong path, a wrong query value or a wrong field name is a TypeScript error.
- A tool can lag behind a new compiler: the generator needs TypeScript 5's API, which TypeScript 7 dropped. `yarn dlx` runs it in a throwaway mini-project with its own pinned TypeScript 5, without touching ours.

## 2026-12-02 — CI for a frontend

- Same idea as the backend's CI: a fresh machine checks every push, so "works on my laptop" problems (a file not committed, a lock file out of date) show up as a red ❌ before a host or a teammate sees them.
- A frontend adds two checks: **format** (`prettier --check`: fails instead of rewriting) and **lint** (oxlint), so style and common mistakes never reach review.
- The build runs in production mode, so CI also proves the bundle builds with `.env.production` (the live API address).
- The audit looks only at production packages: for a frontend those are the ones shipped to every visitor's browser; dev tools like `sharp` never leave the build machine.
- Try it before pushing: clone the repo into an empty folder and run the same commands. That's how a missing file gets caught locally.

## 2026-12-02 — Dark theme

- Name colors by **role**, not by look (`page`, `ink`, `primary`, not `cream`, `black`, `plum`). Then a dark theme is just new values for the same names (CSS variables under `.dark`), and no page needs `dark:` classes.
- Pairs that worked in light can fail in dark: `ink` becomes light, so light text on tangerine would be 2.6:1. Text on a colored background gets its own token (`on-primary`, `on-accent`, `on-danger`) that is right in both themes.
- Dark isn't "invert": a very dark warm plum (`#1C1720`) instead of black, a lighter plum for headings and buttons, softer green and pink for messages. Check every pair again.
- Three choices, not two: Light, Dark, **System** (follow the device, and keep following it when it changes at sunset: a `matchMedia` change listener).
- The **flash of the wrong theme**: React starts after the page has drawn, so a saved "dark" would flash white first. A few lines of plain script in `index.html` set the class before anything draws.
- One choice, two switches (header + mobile menu): keep it in a tiny store outside React and read it with `useSyncExternalStore`, so both always agree.
- `color-scheme: dark` makes the browser's own parts (scrollbars, form controls) dark too.

## 2026-12-02 — App shell: routing, layout and an accessible mobile menu

- A **router** maps addresses to components without reloading the page. One layout route (`<Layout>` with `<Outlet />`) wraps every page in the same header and footer; `path="*"` catches unknown addresses for the 404 page.
- `NavLink` knows if it points to the current page and sets `aria-current="page"`, which screen readers announce. The visible highlight must be clear on its own: a cream background on a white header wasn't, so the current link gets bold text and a tangerine underline.
- The native **`<dialog>`** with `showModal()` does most of an accessible menu for free: focus moves in and stays inside, Esc closes it, the page behind is inert, and focus goes back to the button. Left for us: closing on a backdrop tap (a click whose target is the dialog itself), closing on a link tap, and locking page scroll (`html:has(dialog[open]) { overflow: hidden }`).
- Mobile first in practice: phones get logo + cart + menu button; `lg:` (1024 px) shows the links inline. Every tap target is at least 44×44 px, checked in the browser, not guessed.
- Again two classes for one property (`hidden` + `inline-flex` on the same link) gave the wrong result; a wrapper element that only decides visibility avoids the clash.
- React 19 hoists a `<title>` rendered anywhere into `<head>`, so each page sets its own tab title without a library.
- A "Skip to content" link (visible on keyboard focus) lets keyboard users jump past the header.

## 2026-12-02 — Logo, favicons and fonts

- Keep the logo as **SVG + real text**: an SVG stays sharp at any size and can take its color from CSS (`currentColor`); the name as text is readable by screen readers and search engines, and an AI-drawn word often has spelling errors.
- One favicon isn't enough: `favicon.svg` for modern browsers (it can even switch colors with `prefers-color-scheme`), `favicon.ico` for Safari and old browsers, `apple-touch-icon.png` (iPhone home screen, can't be transparent: iOS fills it black), and 192/512 PNGs in the web manifest (Android, installable app). PNG, not WebP: that's what these places reliably support.
- A **maskable** icon keeps the symbol inside the middle 80%, because Android cuts icons into circles or rounded squares.
- Check icons at their real size: at 16 px the bolt is only a few pixels, so the tile uses a bigger symbol.
- Self-host fonts (`@fontsource`) instead of loading Google Fonts: one less server to wait for, and visitors' IPs aren't sent to Google. Load only the weights and character set you use.
- Aligning an icon with text: crop the SVG `viewBox` to the drawing (empty space inside the canvas looks like uneven padding), size it in `em` so it follows the font size, and center it on the **letters**, not the line box. Words without descenders ("Nimble") sit higher than the box's middle, so a tiny nudge (`-top-[0.04em]`) fixes it: optical centering.
- Two Tailwind classes for the same property (`text-primary text-page`) don't override each other by order in `className`; the CSS file decides. Give a component a prop (`tone`) instead.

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
