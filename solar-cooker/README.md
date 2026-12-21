# The Solar Oven: a user's manual for Tibet

A self-contained, interactive **Unit 2: Sound and Light** user manual. The
manual is written in simple English (CEFR A2) for the Criterion D task: a
solar-oven manual for families in remote areas of Tibet, using a concave
mirror to explain the working principle.

The page combines the manual with two technical models:

- **Fig 1 — the Solar Oven.** 74 named parts in six assemblies, with a live
  take-apart/assemble transition, a readout, incident rays, reflected rays
  and the pot at the focal point.
- **Fig 2 — the ray diagram.** A textbook-style section construction with
  parallel incident rays from the Sun, reflected rays converging at the focal
  point F, a principal axis, a receiver at F and a focal-length dimension.

The manual body has eight short sections, a simple comparison with a concave
mirror, two data examples for the environmental factor, a use guide, safety
advice, a works-cited list in MLA format and a student reflection. The
technical parts list, glossary and design numbers are in a collapsed appendix.

## Open

Open `solar-cooker.html` in a browser. Click the cooker (or press Space/Enter)
to take it apart and put it back together. The idle tour cycles the two states.
Home assembles; End takes it apart. `solar-cooker-light.html` is the same
light-theme page, and `solar-cooker-dark.html` is the dark build.

To open directly in the fully exploded state, append `?apart=1` to the URL.
The group members, class and date are filled in at the top.

## Files

- `solar-cooker.html` — light theme, default build (the manual).
- `solar-cooker-light.html`, `solar-cooker-dark.html` — explicit themes.
- `solar-cooker-anatomy-exploded.png` — the fully taken-apart figure.
- `solar-cooker-anatomy-assembled.png` — the working, assembled figure.
- `solar-cooker-ray-diagram.png` — Fig 2.
- `solar-cooker-page.png` — the full manual page.
- `solar-cooker-manual-cover.png` — the manual cover and first sections.
- `manual.mjs` — the Unit 2 manual text, tables, data cards and works cited.
- `huijia-logo.png` — the school logo, embedded into the page.
- `build.mjs` — assembles the manual and the two models.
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

## Assignment map

- **D1:** Sections 2, 3 and 6, with Fig 1 and Fig 2. The manual explains the
  concave mirror, incident rays, reflected rays, focal point and solar energy,
  and links the oven to Tibet's high altitude and sunshine.
- **D2:** Section 7. The environmental factor is supported by two data examples:
  36% less wood in a solar-cooker test (GTZ) and 3.2 million deaths from
  household air pollution in 2020 (WHO).
- **D3:** Science terms are used throughout: light source, incident rays,
  reflected rays, converge, focal point, solar energy, concave mirror, focal
  length, reflection and refraction.
- **D4:** Works Cited lists four sources in MLA format: GTZ, The Physics
  Classroom, the State Council Information Office and the World Health
  Organization.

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
