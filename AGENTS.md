## Before you finish any change

Run all of these and fix what they report:

```bash
pnpm lint
pnpm exec tsc --noEmit
pnpm format:check
pnpm build
```

`pnpm format` and `pnpm lint --fix` fix most issues automatically.

## Setup and environment

- Copy `.env.example` to `.env.local` and fill it in. The app refuses to start without valid values.
- Env vars are validated with Zod in `src/env/`. Never read `process.env` directly in app code; use `serverEnv` (
  `@/env/server`) or `clientEnv` (`@/env/client`).
- To add a variable: add it to the schema in `src/env/schema.ts`, read it in `server.ts` or `client.ts`, and add it to
  `.env.example`.
- Only values that are safe to publish get the `NEXT_PUBLIC_` prefix. Secrets and the backend URL stay server-only.

## Project structure

```
messages/{ar,en}/          one JSON file per translation namespace + index.ts
src/app/[locale]/          pages, layouts, not-found, error
src/app/api/backend/       proxy from the browser to the backend API
src/assets/svg/            SVG icons as React components
src/components/ui/         reusable UI primitives (button, text-field, carousel, ...)
src/components/layout/     site shell: topbar, header, main nav, footer, container
src/components/product/    product card, product row and their shoes
src/components/providers/  React context providers
src/env/                   validated environment variables
src/features/<feature>/    one folder per feature (home, product, cart, ...), see below
src/i18n/                  routing, navigation, formats, message loading
src/lib/api/               API clients (browser and server)
src/lib/auth/              session cookie helpers (server-only)
src/types/                 shared TypeScript types (Category, Product, API responses)
```

Don't add barrel `index.ts` files that only re-export; import from the file directly.

A component with any subcomponent that only it uses (even just one) gets its own folder, named after the component.
`index.tsx` holds the component itself (never just re-exports), and its subcomponents sit next to it. The rule nests: a
subcomponent with its own subcomponents becomes a folder too.

```
src/components/layout/header/
  index.tsx          Header, imported as @/components/layout/header
  topbar/
    index.tsx        Topbar
    language-switcher.tsx
  main-nav/
    index.tsx        MainNav
    main-nav-scroller.tsx
    mega-menu.tsx
```

Subcomponents shared by several components stay next to their users, one level up (e.g.
`features/search/components/search-suggestions.tsx`, used by both `desktop-search.tsx` and
`mobile-search/search-overlay.tsx`).

## Features

Code that belongs to one feature lives in `src/features/<feature>/`:

```
src/features/home/
  actions/     server-only data functions (getCategories, getHomeBanners, ...) and Server
               Actions ("use server"), one domain per file; mock now, real API later
  components/  components used only by this feature (e.g. one file per homepage section)
  hooks/       client hooks used only by this feature
  mocks/       mock data until the backend API is ready, one domain per file
  types.ts     types for this feature's API data (types shared across features go in src/types)
  pages/       the page component (`home-page.tsx`) that composes the components
```

- Route files in `src/app/` stay thin: they handle `params`, `generateMetadata` and `generateStaticParams`, then render
  the feature's page (`export default HomePage`).
- Inside a feature, import with relative paths (`../components/...`). Other code imports a feature only through its
  `pages/`, `actions/`, or an entry component the site shell mounts (e.g. `@/features/search/components/mobile-search`
  in the header).
- Anything used by more than one feature goes in `src/components/` (e.g. `ProductCard`) or `src/lib/`. Data used across
  features gets its own feature whose `actions/` others import, e.g. `@/features/categories/actions/categories` (header
  menu and homepage tiles).
- Only create the subfolders a feature actually uses.

## Naming

- File and folder names are kebab-case (`product-card.tsx`), enforced by ESLint. Next.js special names (`page.tsx`,
  `[locale]`, `(group)`) are allowed.
- Components are PascalCase, hooks start with `use`, everything else is camelCase.
- Use named exports. Default exports only where Next.js requires them (pages, layouts, route files).

## Components

- Server Components by default. Add `"use client"` only to the smallest component that needs state, effects or browser
  APIs.
- React 19: pass `ref` as a normal prop; don't use `forwardRef`.
- Define variants with `tailwind-variants` (`tv`). Merge extra classes with `cn` from `@/lib/utils` or through the
  `className` option of `tv`.
- UI primitives share one prop vocabulary:
  - `variant` for the visual style (e.g. `solid | outlined | text`, `outlined | filled`)
  - `color`: `primary | secondary | success | error | warning | info`
  - `size`: `sm | md | lg` (32 / 40 / 48px tall, so buttons and fields line up)
  - `startIcon` / `endIcon`, `fullWidth`, `loading` where relevant
  - native element props pass through (`...props`)
- Buttons default to `type="button"`. To style a link as a button, use `buttonVariants()` on `Link` (
  `@/components/ui/link`).
- UI icons come from `lucide-react`. Logos and icons lucide doesn't have (brand/social icons) live in `src/assets/svg/`
  as React components that use `currentColor`.
- Carousels use `Carousel` (`@/components/ui/carousel`, Embla). Product lists use `ProductRow`: a carousel below `lg`, a
  4-column grid from `lg` up.
- `ProductCard` has three variants: `default`, `featured` and `wide`. `featured`/`wide` only change the layout from `lg`
  up and span two grid columns.
- Colors that come from the API (e.g. brand colors) are passed through a CSS variable (`style={{ "--brand": color }}`)
  and used as `bg-(--brand)`, `text-(--brand)`.

## Styling

- Use theme tokens from `src/app/globals.css` only: `bg-primary`, `hover:bg-primary-hover`, `text-muted`,
  `border-border`, `bg-success-subtle`, etc. Never hard-code hex values or use Tailwind's built-in palette (`zinc`,
  `blue-500`, ...) in components.
- Color tokens are named by role: `primary`, `secondary`, `success`, `error`, `warning`, `info`, each with `-hover`/
  `-active` (primary and secondary only), `-subtle` (tinted backgrounds) and `-foreground` (text on top). Neutrals:
  `background`, `foreground`, `muted`, `subtle`, `surface`, `border`, `input`, `ring`, `overlay`, `accent`, `rating`.
- Use Tailwind's default text sizes; they match the design system: display `text-5xl`, H1 `text-3xl`, H2 `text-2xl`, H3
  `text-xl`, body `text-base`, small `text-sm`, caption `text-xs`.
- The font is Alexandria for both languages (`font-sans`, already the default).
- Write RTL-safe styles with logical utilities: `ms-*`/`me-*`, `ps-*`/`pe-*`, `start-*`/`end-*`, `text-start`/
  `text-end`, `rounded-s-*`/`rounded-e-*`. Avoid `ml`/`mr`/`pl`/`pr`/`left`/`right`/`text-left`/`text-right`.
- Prettier sorts Tailwind classes, including inside `tv()` and `cn()`.

## Translations (next-intl)

- Every user-facing string goes in `messages/`. No hard-coded text in components.
- One JSON file per namespace per language (`messages/en/product-card.json` and `messages/ar/product-card.json`),
  registered in both `messages/en/index.ts` and `messages/ar/index.ts`.
- Namespaces are PascalCase and named by feature or component (`Header`, `ProductCard`, `Checkout`), not by page. Shared
  words go in `Common`. Keys are camelCase.
- A page's SEO text goes in a `metadata` block inside its namespace. The global `Metadata` namespace only holds the site
  name and defaults.
- Use ICU syntax for variables and plurals (`"{count, plural, one {# item} other {# items}}"`); never build sentences by
  concatenating strings. Arabic has six plural forms.
- `en` is the source of truth for types. A key missing from `ar` fails the type check.
- Only the translations a client component needs may reach the browser:
  - Prefer Server Components (`useTranslations` / `getTranslations`); their messages are never sent to the browser.
  - Wrap client components that call `useTranslations` in `<ClientTranslations namespaces={[...]}>` (
    `@/components/providers/client-translations`).
  - `GLOBAL_CLIENT_NAMESPACES` in `src/i18n/client-messages.ts` ships with every page; keep it minimal.
- Use `Link` from `@/components/ui/link`: it's locale-aware and has prefetching off by default, so long pages don't fire
  background requests while scrolling on mobile. Pass `prefetch` only where a link is worth preloading.
- Import `redirect`, `useRouter`, `usePathname` and `getPathname` from `@/i18n/navigation`. Never import from
  `next/link`, and never import `Link` from `@/i18n/navigation` directly (both enforced by ESLint). `notFound` from
  `next/navigation` is fine.
- Format prices with `usePrice()` from `@/i18n/use-price` (JOD, Western digits; currency label from translations so
  server and browser output match). Client components that show prices need the `Common` namespace. Don't use `Intl`
  currency formatting: Node and browsers disagree on the Arabic JOD symbol, which breaks hydration.

## Data fetching and auth

- Server code (Server Components, Server Actions, Route Handlers, feature actions) calls the backend with native `fetch`
  wrappers from `@/lib/api/fetcher`, so Next.js caching works:
  - `fetcher(path, { locale, revalidate?, tags? })` for public endpoints. It never reads cookies, so pages stay
    static. GET responses are cached for 5 minutes by default; pass `tags` so they can be refreshed with
    `revalidateTag`.
  - `fetcherWithAuth(path, options)` for endpoints that need the signed-in user. It adds the token from the cookie and
    is never cached, so any page using it renders per request. Use it only for user data (cart, orders, account),
    never for catalog data.
  - Both throw `ApiRequestError` (with `status`, `message`, `errors`) on non-2xx responses.
- Client components use the axios `client` from `@/lib/api/client`, usually inside TanStack Query hooks. It calls
  `/api/backend/*`, which forwards to the backend and adds the token.
- The auth token lives only in an httpOnly cookie. Set and clear it with `setSessionToken()` / `clearSessionToken()`
  from `@/lib/auth/session`, inside a Server Action or Route Handler. Never read or store the token in browser code or
  `localStorage`.
- Mark server-only modules with `import "server-only"`.
- Get the TanStack Query client with `getQueryClient()` (`@/components/providers/api-provider`). Never create a
  `QueryClient` at module level: on the server it would be shared between users.
- API responses follow `ApiResponse<T>` / `ApiError` in `src/types`.
- Components get data only through a feature's `actions/`. Actions return mock data from `mocks/` for now; switching to
  the API changes the action, not the component.
- API data types mirror the backend: snake_case fields (`old_price`, `product_count`), and every translated field comes
  as a pair `<field>_en` / `<field>_ar` (`name_en`, `name_ar`, `label_en`, `label_ar`, ...). Mocks use exactly the same
  shape.
- Read translated fields with `localized(item, "name", locale)` from `@/lib/localized`; never pick `_en`/`_ar` by hand.
- `Category` (`@/types/category`) is a tree: each category has `children: Category[]`. Use this one type everywhere
  categories appear.

## Routing, SEO and errors

- Every page exports `generateMetadata` with its title, description and `alternates: getAlternates(href, locale)` from
  `@/lib/seo`.
- Add new public routes to `src/app/sitemap.ts`.
- Call `notFound()` for missing resources. Unknown URLs already go to the localized not-found page.
- Don't add a `loading.tsx` at the `[locale]` root: streaming starts before `notFound()` runs, so missing pages would
  return status 200 instead of 404. Add `loading.tsx` or `<Suspense>` inside specific sections.
- Security headers and allowed image hosts are configured in `next.config.ts`.

## Code quality (enforced by ESLint)

- `import type` for type-only imports; imports are sorted automatically.
- No `console.log` (use `console.error` for real errors); always `===`.
- Prefix intentionally unused variables with `_`.
