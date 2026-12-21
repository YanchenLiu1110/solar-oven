# Parabolic solar cooker: anatomy and ray optics

A self-contained, interactive anatomy figure of a 1.20 m point-focus solar
cooker. It has two plates:

- **Fig 1 — exploded anatomy.** 74 named parts in six assemblies, with a live
  take-apart/assemble transition and a header readout. The optical axis is
  drawn along the dish axis; the altitude–azimuth mount turns that axis toward
  the Sun in use.
- **Fig 2 — ray diagram.** A textbook-style section construction with parallel
  incident rays from the Sun, reflected rays converging at the focal point F,
  a principal axis, a receiver at F, and a focal-length dimension.

The page also includes the design numbers, a three-step working explanation,
a glossary of the science terms, a parts list with functions, and a safety
note. Everything is in English.

## Open

Open `solar-cooker.html` in a browser. Click the cooker (or press Space/Enter)
to take it apart and put it back together. The idle tour cycles the two states.
Home assembles; End takes it apart. `solar-cooker-light.html` is the same
light-theme page, and `solar-cooker-dark.html` is the dark build.

To open directly in the fully exploded state, append `?apart=1` to the URL.

## Files

- `solar-cooker.html` — light theme, default build.
- `solar-cooker-light.html`, `solar-cooker-dark.html` — explicit themes.
- `solar-cooker-anatomy-exploded.png` — the fully taken-apart figure.
- `solar-cooker-anatomy-assembled.png` — the working, assembled figure.
- `solar-cooker-ray-diagram.png` — Fig 2.
- `solar-cooker-page.png` — the full article.
- `build.mjs` — builds the pages from the parts and optical model.
- `model.mjs` — pure optical model: paraboloid, focal point, reflection.
- `parts.mjs` — all 74 parts and the exploded assembly.
- `raydiagram.mjs` — the 2D textbook ray construction.
- `kit/`, `scripts/` — local copies of the Anatomy toolkit modules used.

## Rebuild

```sh
node build.mjs --light
node build.mjs
```

`build.mjs --light` writes `solar-cooker-light.html` and `solar-cooker.html`;
`build.mjs` writes `solar-cooker-dark.html`.

## Model

One world unit is one centimetre. Aperture D = 1.20 m, focal length
f = 0.60 m, rim angle 90°, collector area 1.13 m², f/D = 0.50. The mirror
surface is the paraboloid z = r²/(4f) with the vertex at z = 159 cm and the
focal point at z = 219 cm. The 12 mirror petals form one paraboloid. The pot
base sits at the focal point. The ray construction and the model use the same
number.

This is a concave mirror, not a lens. A solar cooker concentrates sunlight by
reflection; the textbook construction is the mirror counterpart of the
convex-lens ray diagrams.

## Credit

Built with the Anatomy toolkit, MIT License, Copyright (c) 2026 Ryan. A copy
of the license is in `NOTICE-LICENSE`.
