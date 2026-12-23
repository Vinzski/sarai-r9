# SARAI Region IX

The public website of Project SARAI in DOST Region IX (Zamboanga Peninsula):
a landing page and a map of the SARAI Hubs.

Laravel 13 · Inertia v3 · Vue 3 · Bootstrap 5.3 · Leaflet with OpenStreetMap · Pest.
There is no database. See [`CLAUDE.md`](CLAUDE.md) for the conventions and commands.

## Setup

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
npm run build
```

Herd serves it at http://sarai-region9.test.

## Adding a hub

Every hub is one object in [`resources/js/data/hubs.js`](resources/js/data/hubs.js).
The landing-page map, the `/hubs` map, both lists and the search all read from it.

1. Copy the existing hub object and paste it below, inside the `hubs` list.
2. Fill it in:

   ```js
   {
       id: 'example-hub',                  // unique, lowercase-with-dashes
       name: 'Hub name',
       building: 'Building name',          // or null
       address: 'Street, City',
       province: 'Province or city',       // used by the search
       lat: 7.0000,                        // decimal degrees
       lng: 122.0000,
       status: 'upcoming',                 // 'provisional' | 'active' | 'upcoming'
       contact: null,                      // phone or email, as text
       hours: null,                        // opening hours, as text
   },
   ```

3. To get `lat` and `lng`, open [openstreetmap.org](https://www.openstreetmap.org),
   right-click the hub's building and choose **Show address**. The coordinates
   appear on the left.
4. Leave anything you don't know as `null`. Empty fields are hidden, never shown as blanks.
5. Run `npm run build` (or keep `npm run dev` running) and check the hub on both pages.

`status` sets the badge: **Provisional location** (with a note that it may
change), **Active** or **Coming soon**. The labels are in `HUB_STATUS` at the
bottom of the same file.

## Files to supply

The SARAI logo is in place (`public/images/logos/sarai.png`). The partner logos
are still marked placeholders. The list is in
[`public/images/logos/README.md`](public/images/logos/README.md), along with the
optional link-preview picture, `public/images/og-image.png`.
