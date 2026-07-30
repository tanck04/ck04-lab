# CK-04 Portfolio Facility — Claude Code Starter Kit

This package contains the initial project skills and design documents for an
interactive 3D portfolio in which visitors control a robot through a stylized
research facility.

## Included

```text
.claude/
└── skills/
    ├── visual-language/
    │   └── SKILL.md
    ├── exhibit-builder/
    │   ├── SKILL.md
    │   └── exhibit-brief-template.md
    ├── asset-pipeline/
    │   ├── SKILL.md
    │   └── asset-checklist.md
    └── verify-experience/
        ├── SKILL.md
        └── verification-report-template.md

docs/
├── vision.md
├── world-map.md
├── visual-language.md
├── interaction-contracts.md
└── performance-budget.md
```

## Installation

Copy the `.claude` and `docs` directories into the root of the portfolio
repository.

```bash
cp -R portfolio-facility-kit/.claude /path/to/portfolio/
cp -R portfolio-facility-kit/docs /path/to/portfolio/
```

Commit these files. Project skills stored under `.claude/skills/` can then be
shared with every contributor and Claude Code session working in the repository.

If `.claude/skills/` did not exist when the current Claude Code session started,
restart the session once. Later edits to existing skills should be detected
without restarting.

## Suggested first use

1. Read `docs/vision.md` and resolve any placeholders or changed decisions.
2. Ask Claude Code to review the five docs for contradictions.
3. Invoke `/exhibit-builder wsss` to produce the WSSS exhibit brief.
4. Build the atrium, robot controller, and WSSS room as the first vertical slice.
5. Invoke `/verify-experience vertical slice` before merging the feature.
6. Invoke `/asset-pipeline <asset or room>` whenever a Blender asset is ready
   for export and optimization.

## Skill roles

- `visual-language` is a reference skill Claude may load automatically whenever
  visible design work is being performed.
- `exhibit-builder` is a repeatable workflow for planning and implementing a
  project exhibit.
- `asset-pipeline` is intentionally user-invoked because it can run export and
  optimization commands.
- `verify-experience` is intentionally user-invoked because it runs the full
  validation workflow and may be relatively expensive.

## Important assumptions

These files assume the following implementation direction:

- React + TypeScript + Vite
- React Three Fiber and Drei
- React Three Rapier
- Zustand or an equivalent small external store
- GSAP only for authored cinematic timelines
- Vitest and Playwright
- Blender as the source of truth for 3D assets
- Cloudflare static deployment

Adjust command names in `verify-experience/SKILL.md` after the initial
`package.json` is established.
