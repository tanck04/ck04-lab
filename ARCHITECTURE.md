Application
├── React 19
├── TypeScript
├── Vite
├── React Three Fiber
├── Drei
├── React Three Rapier
├── Zustand
├── XState or explicit finite-state machines
├── GSAP
└── Semantic HTML/CSS overlay

3D pipeline
├── Blender
├── GLB/glTF
├── glTF Transform
├── WebP/KTX2 textures
└── Baked lightmaps where appropriate

Testing
├── Vitest
├── Playwright
├── Lighthouse CI
└── Visual regression screenshots

Deployment
└── Cloudflare Workers Static Assets

## Version baselines

These are **compatibility baselines, not exact pins**. The Cloudflare
Vite/React template ships a combination that Cloudflare validates together;
the platform layer follows that template rather than the newest release of
each package independently. Treat each row as a floor plus a known ceiling,
and re-verify the ceiling before raising it.

| Package        | Baseline | Ceiling / constraint                                            |
| -------------- | -------- | --------------------------------------------------------------- |
| Node           | >= 22.22 | Required for React Router 8. Development uses 24.x.              |
| React          | >= 19.2  | < 19.3 — the peer range declared by React Three Fiber 9.         |
| React Router   | >= 8.3   | `react-router` for normal APIs, `react-router/dom` for provider. |
| Vite           | 7.x      | Set by `@cloudflare/vite-plugin`; do not jump to 8 unilaterally. |
| TypeScript     | 5.9.x    | < 6.1 — the range declared by typescript-eslint 8.               |
| Wrangler       | 4.88.x   | Follows the template; must stay compatible with the Vite plugin. |
| ESLint         | 9.x      | <= 9 — `eslint-plugin-jsx-a11y` does not support ESLint 10.      |
| three          | 0.185.x  | Must move together with `@types/three`.                          |

Earlier planning documents pinned Vite 8.2.0, TypeScript 6.0.3, Wrangler
4.115.0 and React 19.2.8 as exact versions. Those pins were derived from
registry latest-versions rather than from the validated template, and are
superseded by the table above. See `docs/adr/0001-bootstrap-decisions.md`.