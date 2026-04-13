# dealer-auto-center

Small React single-page app for a vehicle dealership. Three pages:

- `/inventory` — live vehicle listing with search, filter, sort, pagination
- `/signup` — sign-up form with inline validation
- `/signin` — sign-in with forgot-password modal

Real inventory data comes from [DummyJSON](https://dummyjson.com)'s `vehicle` and `motorcycle` categories.

## Run it

Any one of the three. All serve on http://localhost:5173.

```bash
# Docker (no local toolchain needed)
docker compose up --build

# Bun
cd app && bun install && bun dev

# npm
cd app && npm install && npm run dev
```

Stop with `Ctrl-C`, or `docker compose down` for the container.

## Production build

```bash
cd app
bun run build      # or: npm run build
bun run preview    # serves dist/ at http://localhost:4173
```

## Tests

Playwright auto-spawns a dev server, runs 53 tests, tears down.

```bash
cd app
bun install
bun run test:e2e
```

~2 minutes. `bun run test:e2e:ui` opens the Playwright UI mode if you want to step through assertions.

## Stack

Vite 8, React 19 + TypeScript, Tailwind v4, React Router 7, Framer Motion, Playwright. Production image is `nginx:alpine` serving the Vite output.

## Structure

```
.
├── Dockerfile, docker-compose.yml, nginx.conf
└── app/
    ├── src/
    │   ├── pages/          ListingPage, FormPage, SignInPage
    │   ├── components/     Layout, ProductCard, Modal, form/*, etc.
    │   ├── context/        ProductsContext
    │   ├── hooks/          useDebounce
    │   └── lib/            api, price, format, types
    └── e2e/                Playwright specs + fixtures
```

## Notes

- Product price sort uses the effective sale price so the visible order matches what the card displays.
- `/inventory` is the only route that mounts `ProductsProvider`, so the sign-up and sign-in pages don't trigger an API call.
- `Modal` is portal-rendered, handles ESC + backdrop + focus restoration.
- Dev uses React 19's flat ESLint rules, so effects don't set state and render stays pure.
