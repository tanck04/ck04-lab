# Portfolio Facility

## Product goal

Create a polished, accessible 3D research facility that presents Tan Chuen
Keat's engineering projects. The site must remain usable without WebGL.

## Architecture rules

- React owns application UI and routing.
- React Three Fiber owns the 3D scene.
- Project exhibits must not directly depend on each other.
- Project information must remain in semantic HTML.
- Do not load every exhibit on initial entry.
- All paid API outputs must be precomputed for the public demo.

## Performance rules

- Lazy-load every project wing.
- Reuse materials and geometry.
- Prefer baked lighting to numerous dynamic lights.
- Provide low, medium and high quality modes.
- Do not add assets without updating ASSET_LICENSES.md.

## Completion requirements

- Typecheck, lint and tests pass.
- Keyboard and touch controls work.
- Reduced-motion behavior exists.
- The conventional project route still works.
