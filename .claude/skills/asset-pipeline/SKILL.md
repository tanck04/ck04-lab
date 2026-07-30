---
name: asset-pipeline
description: Export, validate, optimize, register, or review Blender, glTF, GLB, texture, audio, and animation assets for the CK-04 facility. Invoke explicitly when moving an asset from source creation into the web build or when investigating asset size, material, collider, animation, or licensing problems.
disable-model-invocation: true
user-invocable: true
argument-hint: "<asset, collection, room, or validation task>"
---

# Asset pipeline

The requested asset task is:

`$ARGUMENTS`

This skill may run export and optimization commands. Do not overwrite source
assets or delete raw files. Do not publish an asset until its licence and source
are recorded.

## Read first

Read:

1. `docs/visual-language.md`
2. `docs/performance-budget.md`
3. `.claude/skills/asset-pipeline/asset-checklist.md`
4. the relevant exhibit brief
5. existing export and optimization scripts
6. `ASSET_LICENSES.md` or the current asset manifest, if present

## Pipeline principle

Blender source is authoritative. Exported GLB files are build artifacts.
Optimization must be reproducible from scripts or documented commands.

Do not manually repair an exported GLB when the correction belongs in Blender.

## Directory convention

Use:

```text
blender/
├── facility/
├── robot/
└── exhibits/

assets/
├── source/        # raw marketplace or authoring inputs; usually ignored
├── staging/       # Blender exports before optimization
├── generated/     # intermediate generated files
└── manifests/

public/
├── models/        # optimized runtime GLB files
├── textures/
├── audio/
└── data/
```

Respect the repository's established structure if it differs. Do not create a
second asset hierarchy.

## Naming convention

Use lowercase snake case in Blender and kebab case for runtime files.

### Blender collections

```text
room_<slug>
hero_<slug>
props_<slug>
colliders_<slug>
lights_<slug>
markers_<slug>
```

### Blender objects

```text
geo_<purpose>_<variant>
col_<purpose>_<shape>
socket_<purpose>
marker_<purpose>
light_<purpose>
cam_<purpose>
```

Examples:

```text
geo_wsss_scanner_main
col_wsss_scanner_box
socket_wsss_screen
marker_robot_spawn
```

### Materials

```text
mat_<family>_<variant>
```

Examples:

```text
mat_metal_graphite
mat_ceramic_mist
mat_glass_frosted
mat_emissive_vision
```

### Runtime files

```text
atrium-shell.glb
robot-ck04.glb
wsss-reactor.glb
vantage-optics-studio.glb
```

Do not use spaces, version suffixes such as `final_final`, or opaque imported
names in committed runtime assets.

## Coordinate and scale contract

- Blender unit scale: metric, 1 unit = 1 metre.
- Up axis in authoring: Z.
- Forward convention for authored movable objects: negative Y unless the
  runtime controller documents another convention.
- Apply scale and rotation before export.
- Keep room origins stable and documented.
- Place modular architectural pieces on the agreed grid.
- Place character or robot origin at the ground contact point.
- Keep sockets and interaction markers as named empties.
- Do not compensate for incorrect scale in application code.

## Geometry rules

- Remove hidden and duplicate geometry.
- Use smooth shading and controlled hard edges intentionally.
- Apply modifiers that are required at runtime unless animation depends on them.
- Reuse geometry for repeated props.
- Use instancing for repeated objects when the runtime supports it.
- Avoid micro-bevel geometry that cannot be perceived at gameplay camera
  distance.
- Preserve silhouette before surface detail.
- Create LODs only where profiling shows value.
- Never use the rendered hero mesh as a complex physics collider.

## Collider rules

Use the simplest stable collider that matches gameplay:

1. cuboid
2. capsule
3. sphere
4. convex hull
5. compound primitives
6. trimesh only for static environment surfaces when necessary

Collider objects:

- use the `col_` prefix
- have no rendered material
- are excluded from visible export or separated by metadata
- use applied transforms
- avoid thin slivers and concave detail
- match doors, ramps, steps, and interaction boundaries at player scale

The robot uses a simple controller collider independent of the visible rig.

## Material and texture rules

Use the material families in `docs/visual-language.md`.

- Prefer shared PBR materials.
- Pack channels when the runtime pipeline supports it.
- Use 1K textures by default.
- Use 2K only for a justified hero asset or large surface viewed closely.
- Do not use 4K runtime textures.
- Prefer tiling materials and decals over unique large textures.
- Remove unused texture channels.
- Use normal maps only when they improve the visible result.
- Avoid transparent materials when alpha testing or geometry can solve the
  problem.
- Use emissive maps sparingly.
- Confirm colour-space settings for colour versus data textures.
- Generate compressed runtime variants according to browser support.

## Animation rules

- Export only required actions.
- Use stable action names in lowercase snake case.
- Trim unused frames.
- Remove unintended scale animation.
- Root motion is disabled unless the controller explicitly consumes it.
- Verify loop boundaries for idle, walk, and run.
- Keep interaction animations short enough to preserve responsiveness.
- Retargeted animation must be visually reviewed for foot sliding, hand
  penetration, and joint collapse.

## Export workflow

Prefer a deterministic background export script:

```bash
blender --background blender/<source>.blend \
  --python scripts/export-blender.py \
  -- --collection <collection> --output assets/staging/<name>.glb
```

If the repository does not yet contain `scripts/export-blender.py`, do not
pretend the command works. Create and review the script as a separate task.

Expected export settings:

- glTF 2.0 binary GLB
- selected collection or explicit export set
- transforms applied
- materials included
- required animations included
- cameras and lights excluded unless intentionally consumed
- custom properties included only when the runtime reads them
- no source marketplace metadata or unused embedded images

## Optimization workflow

Use the repository's pinned toolchain. A typical glTF Transform flow is:

```bash
gltf-transform inspect assets/staging/<name>.glb
gltf-transform optimize \
  assets/staging/<name>.glb \
  public/models/<name>.glb \
  --texture-compress webp
gltf-transform inspect public/models/<name>.glb
```

Add Meshopt, Draco, KTX2, quantization, or texture resizing only when supported by
the runtime loader and tested on target browsers.

Do not optimize blindly. Compare:

- transfer size
- decoded size
- visual difference
- decode time
- runtime memory
- browser compatibility

## Validation

Validate:

- file opens and renders
- scale and orientation
- origin and placement
- material count
- texture dimensions
- animation names and loop behavior
- missing texture references
- duplicate or unused data
- collider alignment
- draw-call and triangle impact
- low-quality fallback
- licence and attribution record
- asset size against the exhibit and global budgets

Capture one neutral-light screenshot and one in-context screenshot.

## Licensing

For every third-party asset, record:

- asset title
- author or seller
- source URL
- licence
- date acquired
- whether attribution is required
- whether source files may be redistributed
- modifications made
- runtime output committed
- proof of purchase or licence location when relevant

Do not commit paid source packages or source files when the licence does not
allow redistribution. Do not assume a marketplace-wide licence applies to every
individual listing.

## Completion report

Return:

- source asset used
- Blender collection exported
- commands run
- optimization before/after sizes
- runtime file produced
- visual or animation changes
- collider strategy
- licence record updated
- performance budget impact
- unresolved issues
