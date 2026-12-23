# Logos

All logos here are official files supplied for this site, trimmed to their
edges, with transparent backgrounds. They sit straight on the light footer, with no
tiles. The site never recreates, redraws or recolours a logo:
to change one, replace the file with a new official one.

| File | Logo | Size | Where it shows |
|---|---|---|---|
| `sarai.png` | Project SARAI CeNTRO Zamboanga Peninsula | 313 × 240 | Navbar (52 px tall) and footer (96 px tall) |
| `dost-region-ix.png` | DOST Zamboanga Peninsula, full name beside the DOST mark | 1138 × 145 | Footer, on its own, 416 px wide (shrinks on phones) |
| `dost-pcaarrd.png` | Supplied as DOST-PCAARRD's logo; the file is the DOST mark | 192 × 192 | Footer, beside "DOST-PCAARRD" (64 px) |
| `uplb.png` | University of the Philippines seal | 192 × 192 | Footer, beside "UPLB" (64 px) |
| `sarai-emblem.png` | The SARAI emblem alone (the "O" of the logo) | 96 × 96 | Hub map pins (22 px, in a 28 px ring) |

`sarai-emblem.png` comes from a supplied picture of the emblem on a grey backdrop:
the backdrop was removed by colour (and a stray shape at its top edge cut off),
nothing redrawn.

Paths, sizes and alt text are in `resources/js/data/site.js`: `brandLogo` for the
SARAI logo, `hubPinEmblem` for the pins' emblem, `partners` for the rest. A partner logo that spells out the partner's
full name is marked `wordmark: true` and shown without the name beside it.

The square partner logos are saved at 192 px, three times the size they are shown,
so they stay sharp on high-density phone screens.

## Also optional

`public/images/og-image.png`, 1200 × 630, is the picture shown when the site is
shared on Facebook, Messenger or Viber. Until it exists the site leaves the image
tag out instead of pointing at a missing file.
