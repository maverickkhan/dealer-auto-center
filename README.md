# DealersAutoCenter

A small React + TypeScript single-page app for a vehicle dealership, covering three pages: a live inventory with search / filter / sort / pagination, a validated sign-up form, and a sign-in page. Built with Vite 8, Tailwind CSS v4, React Router v7, and Framer Motion. Real data comes from [DummyJSON](https://dummyjson.com)'s `vehicle` + `motorcycle` categories.

---

## 🚀 Quick start — pick **one**

| Method | Prerequisite | Command | URL |
|---|---|---|---|
| **🐳 Docker** (zero install) | Docker Desktop | `docker compose up --build` | http://localhost:5173 |
| **⚡ Bun** (fastest locally) | [Bun](https://bun.sh) | `cd app && bun install && bun dev` | http://localhost:5173 |
| **📦 npm** (most familiar) | Node 20+ | `cd app && npm install && npm run dev` | http://localhost:5173 |

All three produce the same app. Pick whichever is cheapest for you.

---

## 🐳 Docker — the no-install path

The Dockerfile installs dependencies, builds the production bundle, and serves it through nginx. You don't need Node, Bun, or npm installed anywhere — only Docker.

### Start

```bash
docker compose up --build
```

Then open **http://localhost:5173**. First build takes ~60–90 s while the base images download; subsequent runs are cached and start in seconds.

### Run in the background

```bash
docker compose up --build -d
```

### Tail logs

```bash
docker compose logs -f
```

### Stop

```bash
docker compose down
```

…or just `Ctrl-C` in the terminal if you ran it in the foreground.

### Wipe everything (image + container)

```bash
docker compose down --rmi all --volumes
```

### What's in the image

- **Build stage** — `oven/bun:1.3-alpine` installs deps with a frozen lockfile and runs `bun run build`.
- **Runtime stage** — `nginx:1.27-alpine` serves the static bundle with SPA history-mode fallback (`/inventory`, `/signup`, `/signin` all resolve to `index.html`), gzip on text assets, 1-year cache headers on hashed `/assets/*`, and `no-store` on the HTML shell.
- **Final image size** ≈ **76 MB**.

---

## ⚡ Running locally without Docker

### With Bun

```bash
cd app
bun install
bun dev
```

### With npm

```bash
cd app
npm install
npm run dev
```

Open **http://localhost:5173**. To stop, press **Ctrl-C** in the terminal.

### Production build locally

```bash
cd app
bun run build        # or: npm run build
bun run preview      # or: npm run preview
```

Preview serves the built bundle at **http://localhost:4173**.

---

## 🧪 Running the tests

The Playwright suite is reproducible from a clean clone — the config auto-spawns a Vite dev server, runs every test, and tears everything down:

```bash
cd app
bun install
bun run test:e2e
```

- **43** targeted tests (listing, search, sort, filter, pagination, form, sign-in, modals, responsive)
- **1** × 22-step exploratory user journey
- **1** real-API smoke test (no mocks — hits live DummyJSON)
- **8** visual screenshot captures saved to `app/test-results/screenshots/`

Run time: **~2 minutes**. Expected output: `53 passed`.

### Interactive UI mode

```bash
cd app
bun run test:e2e:ui
```

Opens Playwright's time-travelling test explorer so you can step through each assertion.

### Type-check + lint

```bash
cd app
bun run lint         # ESLint
bun run build        # tsc -b + vite build (fails on any type error)
```

---

## ✨ Features

### `/inventory` — vehicle listing

- Real vehicle data from DummyJSON's `vehicle` + `motorcycle` categories
- Responsive card grid (1 / 2 / 3 / 4 columns by breakpoint)
- Each card shows image (blur-up lazy-loaded), title, category, description, rating, sale price, strikethrough MSRP, discount badge
- **Debounced search** (280 ms) by name, brand, or category
- **Sort** — name A→Z / Z→A, price low→high / high→low, top-rated. Price sort uses the *effective sale price* so visible order matches the displayed price
- **Category filter** — vehicle / motorcycle
- **Pagination** — ellipsis-aware, 6 items per page
- **Loading state** — shimmer skeletons matching the card layout
- **Error state** — retry button wired to an `AbortController`-aware `refetch()`
- **Empty state** — when filters yield zero results
- **Product detail modal** — click *View* on any card for full image, description, price, rating, stock, brand, plus a favourite toggle
- **Keyboard a11y** — ESC closes modals, focus returns to the trigger element on close, backdrop click dismisses

### `/signup` — validated sign-up form

- Fields: full name, email, phone, password
- **Live inline validation** — errors appear on blur, clear as you fix them
- **Email** — RFC-ish regex
- **Phone** — digit-count validator (rejects `+()----` and similar nonsense)
- **Password** — ≥ 6 chars + **live strength meter** (5 levels from "Too short" to "Excellent")
- **Show / hide password** toggle
- **Animated success banner** on valid submit
- Real **Terms of Service** and **Privacy Policy** modals (not dead links)

### `/signin` — sign-in page

- Email + password with the same validation primitives
- **"Keep me signed in"** checkbox
- **Forgot password** modal that inherits the email you already typed on the form
- Demo credentials shown in the side panel
- Animated success banner + focus restoration

### Cross-cutting polish

- Dark-mode-only design system built in pure Tailwind v4 (`@theme` block in `index.css`)
- Framer Motion for page fades, card layout animations, animated nav-pill indicator, modal entry/exit, error slide-ins
- **Accessible dialog primitive** — `role="dialog"`, `aria-modal`, `aria-labelledby`, ESC to close, backdrop click, body scroll lock, focus restoration, `useId()`-generated IDs
- Context API owns product fetch + status + retry
- **`AbortController`** cleans up in-flight requests on unmount / refetch
- **React 19** compliant — no `setState` in effects, no `Math.random()` in render, uses the derived-state-during-render pattern where needed
- `react-router-dom` v7 routes for `/inventory`, `/signin`, `/signup`
- Mobile responsive down to 360 px (verified with Playwright bounding-box assertion)

---

## 🗂 Project structure

```
dealerautocenter/
├── README.md                         ← you are here
├── Dockerfile                        ← two-stage bun → nginx production build
├── docker-compose.yml                ← one-command run
├── nginx.conf                        ← SPA fallback + gzip + cache headers
├── .gitignore
├── .dockerignore
└── app/
    ├── .gitignore                    ← Vite scaffold's own (deps, dist, logs)
    ├── package.json                  ← scripts: dev / build / lint / preview / test:e2e
    ├── bun.lock                      ← committed for reproducible installs
    ├── index.html                    ← Vite entry, Google Fonts, meta
    ├── vite.config.ts                ← React + Tailwind v4 plugins
    ├── playwright.config.ts          ← auto-spawns dev server via `webServer`
    ├── eslint.config.js              ← flat-config ESLint (React + TS rules)
    ├── tsconfig.json                 ← project references
    ├── tsconfig.app.json              ↳  app source
    ├── tsconfig.node.json             ↳  Vite / Playwright configs
    ├── public/
    │   ├── favicon.svg
    │   └── icons.svg
    ├── src/
    │   ├── main.tsx                  ← BrowserRouter bootstrap
    │   ├── App.tsx                   ← routes; ProductsProvider scoped to /inventory only
    │   ├── index.css                 ← Tailwind v4 theme + design system (.glass, .btn-primary, …)
    │   ├── pages/
    │   │   ├── ListingPage.tsx       ← vehicle listing
    │   │   ├── FormPage.tsx          ← sign-up
    │   │   └── SignInPage.tsx        ← sign-in
    │   ├── components/
    │   │   ├── Layout.tsx            ← sticky header, glow bg, animated nav pill, footer
    │   │   ├── ProductCard.tsx       ← blur-up image, discount badge, rating, View button
    │   │   ├── ProductDetailModal.tsx← full product view + favourite toggle
    │   │   ├── SearchSortBar.tsx     ← debounced search + category + sort selects
    │   │   ├── Pagination.tsx        ← ellipsis-aware page range
    │   │   ├── States.tsx            ← LoadingGrid / ErrorState / EmptyState
    │   │   ├── Modal.tsx             ← a11y dialog primitive (ESC, backdrop, focus restore)
    │   │   ├── LegalModal.tsx        ← Terms + Privacy content modal
    │   │   ├── ForgotPasswordModal.tsx ← email entry + confirmation state
    │   │   └── form/
    │   │       ├── TextField.tsx     ← shared labelled input with error state
    │   │       ├── PasswordField.tsx ← TextField + show/hide toggle
    │   │       ├── ErrorLine.tsx     ← animated inline error
    │   │       └── icons.tsx         ← EyeIcon / EyeOffIcon
    │   ├── context/
    │   │   └── ProductsContext.tsx   ← fetch + status + refetch + derived categories
    │   ├── hooks/
    │   │   └── useDebounce.ts
    │   └── lib/
    │       ├── api.ts                ← DummyJSON vehicle + motorcycle fetch (AbortController)
    │       ├── price.ts              ← salePrice() — shared by sort + card
    │       ├── format.ts             ← Intl currency + rating formatters
    │       └── types.ts              ← Product + SortKey
    └── e2e/
        ├── fixtures.ts               ← shared mock data + route handlers
        ├── app.spec.ts               ← 43 targeted unit-style E2E tests
        ├── journey.spec.ts           ← 22-step exploratory user journey
        ├── real-api-smoke.spec.ts    ← hits live DummyJSON, no mocks
        └── screenshots.spec.ts       ← 8 visual captures
```

---

## 🛠 Stack

| Layer | Choice | Why |
|---|---|---|
| Build tool | **Vite 8** | Instant HMR, small config surface |
| UI framework | **React 19** + TypeScript | Functional components, hooks, strict typing |
| Styling | **Tailwind CSS v4** (`@tailwindcss/vite`) | Design tokens in `@theme`, no config file |
| Routing | **react-router-dom v7** | Three-page navigation |
| State (inventory) | **Context API** (`ProductsProvider`) | Single source for products, status, retry |
| Animation | **Framer Motion** | Page transitions, modal, nav pill, errors |
| Data source | **[DummyJSON](https://dummyjson.com)** | Free public API, real vehicle + motorcycle data |
| Tests | **Playwright** 1.59 | E2E + visual + headless Chromium |
| Runtime (prod) | **nginx:alpine** | Tiny, battle-tested SPA static server |
| Container base | **oven/bun:1.3-alpine** | Fast installs, deterministic lockfile |

---

## 🧯 Troubleshooting

| Symptom | Fix |
|---|---|
| `docker compose` command not found | Update Docker Desktop to a version that bundles Compose v2 (any recent release) |
| Port 5173 is busy | Stop the other process, or edit `docker-compose.yml` to map a different host port (e.g. `"8080:80"`) |
| `bun install` hangs on first run | Switch to npm: `cd app && npm install && npm run dev` |
| Playwright can't find a browser | `cd app && bunx playwright install chromium` (one-time download, ~200 MB) |
| Inventory shows "Something broke" | DummyJSON was temporarily unreachable — click **Try again**. The mocked tests run without hitting the network. |
