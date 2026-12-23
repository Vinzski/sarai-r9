# SARAI Region IX — Coding Standards

## Stack

- **Laravel 13** + **Inertia.js v3** + **Vue 3** (Options API). PHP 8.4 locally (Herd), but
  `composer.json` pins the platform to **PHP 8.3**, the newest Netlify builds with: keep
  the code and every package 8.3-compatible (no property hooks, `array_find()` and the like)
- **Hosting: static files on Netlify.** During Netlify's build (`netlify.toml`),
  `php artisan site:export` renders each page into `dist/`; Netlify serves those files and
  **no PHP runs on the live site**. So nothing may depend on a request at run time: no
  forms posting to Laravel, no sessions, nothing that differs per visitor. A new page
  needs an entry in `ExportSite::PAGES` and, unless it is `index.html`, a rewrite in `netlify.toml`
- **No database** — sessions and cache use files, the queue is `sync`; nothing
  reads or writes a database (a test proves it)
- **Bootstrap 5.3** + **bootstrap-vue-next** (CSS from CDN; do NOT add Bootstrap to npm)
- **Remix Icon** (CDN; do NOT add to npm)
- **Leaflet 1.9** + **OpenStreetMap** tiles (npm; loaded only when a map is near the screen). No API key.
- **Public Sans** (body) and **Bricolage Grotesque** (headings), self-hosted via `@fontsource-variable/*`
- **Ziggy** for named routes in Vue (`route()`), limited to the public routes in `config/ziggy.php`
- **Pest 4** for all tests
- **Vite 8** for asset bundling (single `resources/js/app.js` entry — no CSS Vite inputs)
- Inertia SSR is off (`INERTIA_SSR_ENABLED=false`); pages render in the browser only

Local URL: http://sarai-region9.test (served by Herd from `C:\Herd\sarai-region9`).

A public, frontend-only site for Project SARAI in DOST Region IX (Zamboanga
Peninsula). Its main job is to show where the SARAI Hubs are. There is no
sign-in, admin, API, model or migration; keep it that way unless asked.

Same stack and conventions as RPMOne and OneDOST (`C:\Herd\RPMOne`), except:
no database, Leaflet and fonts from npm, and only the BootstrapVueNext
components in use are registered (see below).

---

## Project layout

```
app/Http/Controllers/PageController.php   # one method per page: renders it with its `meta`
app/Console/Commands/ExportSite.php       # site:export: the whole site as static files in dist/
routes/web.php                            # `/` (home) and `/hubs` (hubs)
config/ziggy.php                          # only the public routes reach the browser
netlify.toml                              # Netlify's build command, PHP/Node versions, /hubs rewrite

resources/
  css/
    tokens.css     # every color, font and spacing value, Bootstrap overrides, buttons, badges
    app.css        # imports tokens.css only
  js/
    data/
      hubs.js      # EVERY hub: adding a hub = adding one object. Also HUB_STATUS labels.
      site.js      # navbar section links, footer partners, logo paths, sarai.ph link
    Components/
      Crops/       # CropOrbit.vue: Lady SARAI with the nine crops as her turning ring
      Hubs/        # HubMap.vue (Leaflet), HubList.vue (searchable list)
      Motifs/      # decorative SVG: ContourLines, CropRows
    Pages/
      Home.vue         # landing page
      Hubs/Index.vue   # full-height map + searchable list
    Shared/
      Layouts/SiteLayout.vue   # navbar, footer, <Head>; the default layout
      hubs.js      # helpers: hubStatus(), directionsUrl(), searchHubs()
      leaflet.js   # Leaflet + its CSS, imported with import() so it gets its own chunk
  views/
    app.blade.php  # Inertia root: CDN links, server-rendered title/description/Open Graph tags

public/images/logos/   # official logos: sarai.png + the three partners; README.md lists them
public/images/crops/   # SARAI's nine priority-crop icons (rice.png … tomato.png), used in the crop ring
```

---

## PHP / Laravel conventions

- **Routes** — named routes only (`route('hubs')`), thin: each points at a `PageController` method.
- **Page meta** — each controller method passes `meta` (`tab`, `title`, `description`) as a prop.
  `app.blade.php` prints it for crawlers and link previews (title, description,
  canonical, Open Graph, Twitter); `SiteLayout`'s `<Head>` keeps title and description
  current as the visitor moves between pages. `meta.tab` is the whole browser-tab title
  ("SARAI", "Hub map — SARAI"); `meta.title` is the fuller title link previews show,
  as `"{title} — {APP_NAME}"`.
- **Tab icon** — `public/favicon.png` (96 px) and `apple-touch-icon.png` (180 px, on
  paper): the round emblem cut from the official SARAI CeNTRO logo along its circle,
  not redrawn.
- **og:image** — printed only when `public/images/og-image.png` (1200 × 630) exists.
- No `dd()`, `var_dump()`, or debug calls in committed code.

## Vue / Inertia conventions

- **Options API only** — no Composition API (`<script setup>` is forbidden).
- **`<script>` before `<template>`** in every SFC.
- **No inline styles** except one-off values that cannot be expressed otherwise
  (e.g. each crop's `--cos`/`--sin` place on the ring, set every frame in `CropOrbit.vue`).
- **Layouts** — default layout is `SiteLayout` (applied automatically in `app.js`).
- **Components** — `Link`, `Head`, `BNavbar` and `BCollapse` are registered globally
  (`Link` stays registered but is not used between pages: see below).
  Unlike RPMOne, NOT every BootstrapVueNext component is: registering all of them
  added ~600 kB to a public page's first load. When a page needs another one,
  add it to the list in `app.js`.
- **Routing** — always use the `route()` Ziggy helper. Landing-page section links
  are plain `#id` anchors on `/` and `route('home') + '#id'` elsewhere.
- **Links between pages are plain `<a>`, never Inertia's `Link`.** The live site is
  static files on Netlify (`php artisan site:export`), and a static host cannot
  answer Inertia's page requests: a `Link` there would open the next page's HTML in
  an error dialog. A normal page load works the same locally and live.
- **Content** — plain English for farmers and LGU staff. Never invent statistics,
  testimonials, quotes, partners, contacts, hours or photos.
- **Hubs** — one per DOST region (16), from SARAI CeNTRO's Regional Hub Database
  (the spreadsheet is kept out of git in `storage/app/private/`). Region IX first.
  Publish only a hub's or office's own email and phone: the spreadsheet also holds
  staff members' personal emails and mobile numbers, which never go on the site.
  `status` is null (no badge) until someone confirms one.

## The hub map (`HubMap.vue`)

- **Never put Leaflet objects in `data()`** — Vue's reactive proxies break Leaflet.
  The map, layer groups and markers are plain instance properties set in `created()`
  (`this.leafletMap`, `this.markerLayer`, `this.leaderLayer`, `this.markers`).
  `beforeUnmount` calls `map.remove()` and disconnects the observers.
- Leaflet's DOM is created outside Vue: style it with `:deep()` in the scoped
  block, and keep the map element's attributes static (Vue must never patch it).
  The map element is `z-index: 0` so Leaflet's panes stay under the overlay buttons.
- **Lazy loading** — an IntersectionObserver (400 px margin) `import()`s
  `Shared/leaflet.js`; Leaflet and its CSS are never in the first paint.
- **Opening view** — the whole Philippines, and it stays there until the visitor
  moves the map: no automatic zoom. "View Region IX" (and a list click) zoom in.
- **Pins** — the SARAI emblem (`hubPinEmblem` in `data/site.js`) on a white disc in
  a dark green ring, on a tip that marks the spot; gold when picked. `PIN` (28 × 36)
  must match `.hub-pin-shape` / `.hub-pin-head`. The ring is there because the
  emblem alone is pale on a pale map.
- **Pins never touch** — `spreadPins()` runs after `syncMarkers()` and on every
  `zoomend`: pins closer than `PIN` + `PIN_GAP` are nudged apart (in screen pixels)
  and a short leader line with a dot (`leaderLayer`) points to the true spot.
  `marker.home` is that spot: fly to it, never to the nudged `getLatLng()`.
- **`gestureLock`** (landing page) — the scroll wheel zooms only after the map is
  clicked, and on touch screens one-finger dragging is off (Leaflet then sets
  `touch-action: pan-x pan-y`), so the page scrolls past; two fingers move the map.
- **Sync** — `selectedId` + `select` event, held by the page: a list click flies to
  the pin and opens its popup; a pin click highlights the list entry; closing the
  popup clears it. Search filters both the list and the pins (`searchHubs`).
- **Popup** — HTML built in `popupHtml()`; every value goes through `escapeHtml`.
  Empty fields are skipped; email and phone are `mailto:`/`tel:` links there (in the
  list they sit inside the entry's button, so they stay text). `headingLevel` sets
  the hub-name heading (3 on the landing page, 2 on `/hubs`). Its width is fixed by
  `popupWidths()` (300 px, less on a narrow map): Leaflet's own measuring fails
  because `text-wrap` on `p` and headings overrides its `white-space: nowrap`.
  Opening a popup pans it clear of the view buttons (`autoPanPaddingTopLeft`).
- **Many hubs** — tried with 50: the `/hubs` list and the landing-page list scroll
  inside their own boxes (capped at 34rem when stacked on small screens).
- **Directions** — `directionsUrl()` opens OpenStreetMap's route planner with the
  hub as the destination and the start left blank.
- **Attribution** — the OpenStreetMap credit must stay visible (bottom right).
- **Map views** — `PHILIPPINES` and `REGION_IX` bounds at the top of `HubMap.vue`.

## CSS / Theming

- Every color lives in `tokens.css` as a CSS variable, with its contrast ratio
  next to each text pairing. Keep text pairings at WCAG AA (4.5:1) or better;
  `--leaf-bright` and plain `--gold` on paper are for lines and fills, not text.
- Light theme only (`data-bs-theme="light"` on `<html>`).
- Bootstrap utilities first; component styles in a scoped `<style>` block.
- `.container-xl` pads 1rem on phones and 1.5rem from lg up, so `.gx-lg-5` rows fit.
  Don't use a gutter wider than the container's padding at that breakpoint.
- Motion is restrained and every animation stops under `prefers-reduced-motion`
  (global rule at the end of `tokens.css`).
- **Logos** — never recreate or redraw an official logo. `sarai.png` (Project SARAI
  CeNTRO Zamboanga Peninsula) is the official file and the site's main logo: navbar
  and footer, via `brandLogo` in `data/site.js`. The partner logos (footer, `partners`
  in `data/site.js`) are official files too. One marked `wordmark` spells out its
  full name, so it stands alone with that name as its alt text; the others sit
  beside their name with `alt=""`.
- **Footer** — light (`--paper`) so every logo shows as designed, straight on the
  page with no tiles; their black and dark-green parts would vanish on a dark ground,
  and recolouring them is not allowed. Only the base strip (copyright, map credit) is
  dark.
- **Crop icons** — SARAI's own illustrations, listed in `CROPS` in `Pages/Home.vue`.
  All nine were cut from their 975 px canvases with the **same** square
  (x 80, y 112, 846 px) and saved at 320 px, so their sizes relative to each other stay
  as drawn. Cut a new or replacement icon the same way. They are decorative
  (`alt=""`): the crop's name is printed next to each one.
- **Lady SARAI** — the hero illustration (`LADY_SARAI` in `Pages/Home.vue`). The original
  (6627 × 9921, 20 MB) is not in the repo: it was trimmed to its edges and saved as
  WebP at 440, 660 and 880 px wide in `public/images/lady-sarai/`, served by
  `srcset`/`sizes`. She stands in the hero's crop rows: `.hero-art` has a negative
  bottom margin built from `--rows-gap` and `--rows-h`, so change those together.
- **Crop ring** (`#crops`, `Components/Crops/CropOrbit.vue`) — the nine crops turn
  around Lady SARAI on a tilted ring across the full section width. No ring or planet
  is drawn: only warm light behind her and a patch of green ground under her feet.
  - Sizes are in `cqi` (`.orbit-frame` is a size container), so the scene scales as one
    piece; three `@container` tiers (wide, ≤900 px, ≤560 px) change its proportions.
    `--rx`/`--ry` are the ring's half-width and half-height: `--ry` is the tilt.
  - A `requestAnimationFrame` loop sets each crop's `--cos`/`--sin`, its float
    (`--bob`, a slow wave round the ring) and z-index; CSS turns them into position and
    size (68 % far, 100 % near). It runs only while the ring is on screen
    (IntersectionObserver), one turn per `TURN` seconds.
  - Depth is z-index inside `.orbit` (`isolation: isolate`): light and ground 0–1, far
    crops 30–39, Lady SARAI 50, near crops 70–79.
  - Each token is washed in its crop's colour: `tint` in `CROPS` (Home.vue), one of the
    `--crop-*` tokens in `tokens.css`. Those are for washes and rings, never text.
  - Names sit **above** their tokens: near the ends of the ring a far crop sits just
    above a near one, and a name below would vanish under it. Tablets and phones get
    a steeper tilt so the big tokens clear each other. Check after changing sizes,
    tilt or float: no name or icon may hide behind another crop.
  - Only the Pause button stops it (WCAG 2.2.2); hovering does not, by request. It
    stands still under `prefers-reduced-motion`, where the button hides. Her image
    there is decorative (`alt=""`); the hero describes her.
- **Navbar height** — the bar is exactly `--nav-h` (4.75rem) tall; the `/hubs` map
  height and `scroll-padding-top` use it. Change the token, not the bar.

## Testing

- All tests are written with **Pest** (`tests/Feature/`). No test needs `RefreshDatabase`.
- Feature tests that render a page call `$this->withoutVite()`.
- `PagesTest` checks each route's Inertia page and meta, the server-rendered
  title/description/Open Graph tags, and that both pages render with the
  database pointed at a missing file.
- `ExportSiteTest` runs `site:export` and checks both pages, the copied files and its
  refusals. It writes only under `storage/framework/testing/`, and the "refuses to
  empty the project" cases point Laravel at a throwaway project there first: never run
  `site:export` against the real project folder to try the guard.
- Run with: `php artisan test`

## Git workflow

- `main` — production-ready only; no direct commits. Netlify deploys every push to it.
- `dev` — all feature work happens here.
- Commit message format: `type: short description` (e.g. `feat: add Pagadian hub`, `fix: popup heading order`).

## Commands

```bash
# Vite with hot reload (Herd serves PHP; there is no queue or scheduler)
composer run dev

# Run tests
php artisan test

# Build assets
npm run build

# The static site, as Netlify builds it (after npm run build), into dist/
php artisan site:export --url=<the address it will be served from>

# Lint PHP
./vendor/bin/pint
```

## Environment notes

- `php`, `composer` and `laravel` are Herd `.bat` shims — run them from PowerShell, not Git Bash.
  `cmd` eats `^`: quote version constraints (`"pkg:^1.2"`) or edit `composer.json` directly.
- `.npmrc` sets `ignore-scripts=true`.
- Keep the `bootstrap-vue-next` CDN version in `app.blade.php` equal to the installed npm version.
- A stale `public/hot` (left by a `npm run dev` that didn't exit cleanly) makes every page
  load assets from a dead dev server: delete it, or run `npm run dev` again.
- OpenStreetMap's tile servers are for light use (https://operations.osmfoundation.org/policies/tiles/).
  If the site gets heavy traffic, switch `TILE_URL` in `HubMap.vue` to a tile provider with a plan.
