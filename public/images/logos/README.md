# Logos

`sarai.png` is the official **Project SARAI CeNTRO Zamboanga Peninsula** logo,
supplied by DOST Region IX and trimmed to its edges (313 × 240, transparent
background). It is the site's main logo: in the navbar (52 px tall) and in the
footer (96 px tall, on a light tile). Its path, alt text and size are in
`brandLogo` in `resources/js/data/site.js`.

## Still to supply

The partner logos are **placeholders**: a dashed box marked "PLACEHOLDER". The
site does not recreate any official logo. Replace each file with the official one
and keep the same file name.

| File | Logo | Where it shows |
|---|---|---|
| `dost-region-ix.svg` | DOST Region IX | Footer (56 × 56) |
| `dost-pcaarrd.svg` | DOST-PCAARRD | Footer (56 × 56) |
| `uplb.svg` | UPLB | Footer (56 × 56) |

The partner logos sit on a white rounded tile, so a logo with a transparent
background works. The tile is square; a wide logo is scaled to fit.

If you only have PNG files, drop them in and change the paths in `partners` in
`resources/js/data/site.js`.

## Also optional

`public/images/og-image.png`, 1200 × 630, is the picture shown when the site is
shared on Facebook, Messenger or Viber. Until it exists the site leaves the image
tag out instead of pointing at a missing file.
