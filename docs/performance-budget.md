# CK-04 Research Facility — Performance Budget

**Status:** Release gate  
**Version:** 0.1  
**Last updated:** 2026-07-30

## 1. Purpose

This document defines measurable budgets for the portfolio shell, 3D runtime,
atrium, active district, assets, rendering, physics, loading, and cleanup.

A budget is not an aspiration. Exceeding it requires either optimization or an
explicit reviewed change to this document.

## 2. Target devices

### Desktop target

A modern laptop with integrated or mid-range discrete graphics, current browser,
and 1920×1080 or similar display.

Target:

- 60 FPS during normal exploration
- responsive input
- stable active-room memory
- high or medium quality

### Desktop minimum

An older integrated-graphics laptop.

Target:

- stable 30 FPS
- usable controls
- medium or low quality
- no required post-processing

### Phone target

A recent mid-range phone in portrait or landscape.

Target:

- stable 30 FPS in the intended mobile mode
- reduced geometry and effects
- touch controls or guided navigation
- complete project evidence

### Unsupported or constrained device

Target:

- immediate conventional portfolio
- clear compatibility explanation
- no blank canvas
- no blocked project access

## 3. Loading budgets

### Portfolio shell

Before the user chooses the interactive experience:

| Metric                               |                                Budget |
| ------------------------------------ | ------------------------------------: |
| HTML + critical CSS + shell JS, gzip |                              ≤ 300 KB |
| Initial above-the-fold images        |                              ≤ 500 KB |
| Blocking font transfer               |                              ≤ 200 KB |
| Unexpected layout shift              |                      effectively none |
| Interactive navigation               | available immediately after hydration |

Do not load Three.js, physics, flagship room models, or room audio before the
visitor enters the facility unless profiling proves a clear benefit.

### Interactive entry

| Metric                                        |                   Budget |
| --------------------------------------------- | -----------------------: |
| 3D runtime and shared interactive code, gzip  |                 ≤ 750 KB |
| Atrium runtime assets, compressed transfer    |                   ≤ 8 MB |
| CK-04 initial model and essential animations  |                   ≤ 3 MB |
| Essential audio before entry                  | 0 MB; load after gesture |
| Time to controllable atrium on fast broadband |             target ≤ 4 s |
| Time to useful fallback                       |                immediate |

The loading screen must remain navigable and expose normal projects.

### District and exhibit

| Asset group                   |                                                 Budget |
| ----------------------------- | -----------------------------------------------------: |
| First room in a wing          |                                        ≤ 5 MB transfer |
| Flagship hero extension       |                                      ≤ 5 MB additional |
| Total active flagship room    |                    target ≤ 8 MB, hard review at 10 MB |
| Medium station                |                                                 ≤ 4 MB |
| Archive exhibit               |                                                 ≤ 2 MB |
| Single runtime file           |                                         target < 15 MB |
| Individual hosting hard limit | keep below the provider limit documented by deployment |

Split assets rather than approaching the hosting limit.

## 4. JavaScript budgets

| Bundle                               | Gzip budget |
| ------------------------------------ | ----------: |
| Portfolio shell                      |    ≤ 300 KB |
| 3D runtime shared chunk              |    ≤ 750 KB |
| Facility application logic           |    ≤ 250 KB |
| Individual exhibit code              |    ≤ 120 KB |
| Optional debug tooling in production |        0 KB |

Rules:

- code-split the 3D experience
- code-split districts or flagship exhibits
- remove editor and debug dependencies from production
- avoid duplicating Three.js or large libraries across chunks
- justify any new dependency above 30 KB gzip
- prefer platform APIs and focused utilities over broad frameworks

## 5. Texture budgets

### Dimensions

- default: 1024×1024 or smaller
- hero exception: 2048×2048
- runtime maximum: no 4096×4096 textures
- UI images: size to rendered need
- masks and data textures: use the smallest precision and dimensions required

### Memory awareness

Uncompressed GPU memory is more important than transfer size. Estimate:

```text
width × height × bytes per pixel × mip factor
```

Treat compressed transfer as separate from runtime memory.

### Active texture-memory targets

| Mode           |   Target |
| -------------- | -------: |
| High desktop   | ≤ 300 MB |
| Medium desktop | ≤ 220 MB |
| Low desktop    | ≤ 160 MB |
| Phone          | ≤ 120 MB |

These targets include active environment, robot, exhibit, and render targets.

### Rules

- share material textures
- unload inactive districts when possible
- avoid unique 2K textures for small props
- use atlases only when they reduce real draw calls without harming reuse
- resize imported marketplace textures
- remove unused channels
- reduce render-target resolution before reducing evidence readability

## 6. Geometry budgets

### Active visible scene

| Mode           | Triangle target |
| -------------- | --------------: |
| High desktop   |       ≤ 700,000 |
| Medium desktop |       ≤ 450,000 |
| Low desktop    |       ≤ 250,000 |
| Phone          |       ≤ 180,000 |

These are active rendered triangles, not total repository geometry.

### Hero assets

| Asset                 | Triangle target |
| --------------------- | --------------: |
| CK-04 high LOD        |        ≤ 80,000 |
| CK-04 medium LOD      |        ≤ 40,000 |
| CK-04 low LOD         |        ≤ 15,000 |
| Flagship hero machine |       ≤ 100,000 |
| Medium station hero   |        ≤ 50,000 |
| Small prop            | usually ≤ 5,000 |

Silhouette and animation quality may justify exceptions. Micro-detail does not.

## 7. Draw-call budgets

| Mode           | Normal target | Review threshold |
| -------------- | ------------: | ---------------: |
| High desktop   |         ≤ 160 |              220 |
| Medium desktop |         ≤ 120 |              170 |
| Low desktop    |          ≤ 90 |              130 |
| Phone          |          ≤ 75 |              100 |

Measure in representative active-room views.

Reduce draw calls through:

- shared materials
- merged static architecture where appropriate
- instancing
- disabling distant districts
- avoiding unnecessary transparent layers
- reducing unique material slots

Do not merge everything into one asset if it prevents culling or district
unloading.

## 8. Lighting and shadows

### Active area targets

- shadow-casting directional or spot lights: 1 preferred, 2 maximum after review
- non-shadow dynamic lights: ≤ 6
- static practical fixtures: baked or emissive where possible
- shadow-map resolution: quality dependent
- transparent shadow casters: avoid

Low quality:

- no expensive transmission
- simplified or disabled post-processing
- lower shadow resolution or blob/contact alternative
- fewer dynamic local lights

## 9. Post-processing

Allowed only when it supports the visual language:

- subtle tone mapping and colour grading
- restrained bloom
- optional ambient occlusion after profiling
- optional depth treatment only when it does not harm readability

Rules:

- full-resolution post-processing is not assumed
- low quality disables non-essential passes
- project images and text remain colour accurate
- bloom cannot be required to understand emissive state
- motion blur is prohibited
- depth of field is limited to authored, non-interactive framing if used at all

## 10. Physics

### Active-body targets

| Type                                     |                             Budget |
| ---------------------------------------- | ---------------------------------: |
| Dynamic rigid bodies                     |                               ≤ 40 |
| Kinematic bodies                         |                               ≤ 30 |
| Static colliders                         | simplify and batch where practical |
| Continuously simulated decorative bodies |                               ≤ 15 |
| Active joints                            |                               ≤ 20 |

Rules:

- use simple compound colliders
- sleep inactive bodies
- do not simulate distant rooms
- avoid trimesh colliders for moving objects
- cap or remove decorative physics on phone
- keep fixed physics timestep stable
- decouple visual interpolation from simulation where needed

## 11. Animation

- robot skeleton: one primary rig
- concurrent full-body robot actions: one
- additive head or upper-body tracking: limited and profiled
- room ambient skeletal animations: avoid unless meaningful
- trim and compress clips
- pause or reduce distant animations
- do not update animation mixers for unloaded districts
- use shaders or instancing for large repeated ambient motion only after profiling

## 12. Frame-time targets

### Desktop 60 FPS target

Total frame: 16.7 ms

Suggested allocation:

| Work                     |                  Budget |
| ------------------------ | ----------------------: |
| JavaScript and React     |                  ≤ 4 ms |
| Physics and interaction  |                ≤ 2.5 ms |
| Rendering CPU submission |                  ≤ 3 ms |
| GPU rendering            |                 ≤ 12 ms |
| Safety margin            | preserve where possible |

CPU and GPU work overlap, so allocations are diagnostic rather than additive.

### 30 FPS target

Total frame: 33.3 ms.

A device that cannot sustain 30 FPS after automatic reduction should receive a
simpler mode or conventional project path.

## 13. React and application-state rules

- no React state update on every rendered frame
- no global-store write for raw pointer movement
- subscribe components to narrow state slices
- memoize only after profiling or where identity matters
- avoid remounting the entire canvas during route or panel changes
- keep exhibit data serializable where practical
- release event listeners and subscriptions on unmount
- prevent duplicated asset requests
- use transitions or scheduling for non-urgent UI updates when useful

## 14. Audio budgets

| Category                          |           Budget |
| --------------------------------- | ---------------: |
| Initial audio before user gesture |             0 MB |
| Shared facility audio             |           ≤ 2 MB |
| Flagship room audio               |      ≤ 2 MB each |
| Individual short effect           | usually ≤ 100 KB |

Use compressed formats with tested browser fallbacks. Loop points should be
clean. Stop or fade inactive scoped audio.

## 15. Core web experience targets

For the conventional portfolio routes:

- largest content appears promptly
- interaction response remains immediate
- layout remains stable
- images have dimensions
- fonts do not cause disruptive shifts
- case-study routes do not load the 3D world
- metadata and social preview images are available

The normal portfolio is the performance baseline and fallback.

## 16. Memory and cleanup

After leaving a flagship room:

- scoped audio is stopped
- timers and animation timelines are killed
- event listeners are removed
- dynamic textures and render targets are disposed when no longer shared
- district assets are eligible for release according to cache policy
- physics bodies are removed or slept
- application state returns to a known idle value

A repeated enter/exit cycle must not show monotonically increasing memory without
a documented cache reason.

## 17. Quality modes

### High

- full target pixel ratio within cap
- hero textures and LOD
- restrained post-processing
- best supported shadows
- richer ambient detail

### Medium

- default desktop
- capped pixel ratio
- reduced effects
- medium LOD where difference is small
- fewer distant props

### Low

- low pixel ratio cap
- simplified shadows
- no transmission-heavy glass
- minimal particles
- lower LODs
- reduced dynamic lights
- simplified ambient animation

### Phone

- low or specialized mobile mode
- smaller loaded area
- simplified camera and controls
- reduced district persistence
- no feature-critical loss

## 18. Automatic quality response

Automatic quality may step down when:

- sustained frame rate remains below target
- long frames persist after loading settles
- device capability is known to be constrained
- memory pressure or context loss occurs

Rules:

- wait for warm-up and loading to settle
- step down one level at a time
- use hysteresis
- do not repeatedly bounce between levels
- preserve user override
- notify the user unobtrusively when quality changes

## 19. Performance instrumentation

Development mode should expose or record:

- FPS and frame time
- draw calls
- triangles
- textures and geometries
- active physics bodies
- active lights and shadow casters
- loaded districts
- active quality mode
- bundle and asset sizes
- room entry and ready time
- context loss and runtime errors

Debug instrumentation must not ship visibly or add substantial production cost.

## 20. Verification scenarios

Measure at minimum:

1. conventional homepage cold load
2. first facility entry
3. atrium exploration
4. WSSS interaction active
5. Vantage interaction active
6. OneClickOps workflow active
7. Recall integrity animation active
8. fast travel between two loaded wings
9. repeated enter and exit from one flagship room
10. phone viewport and low quality
11. reduced motion
12. simulated slow asset response

## 21. Budget-change process

A budget change must state:

- current observed value
- previous budget
- proposed budget
- user-visible benefit
- alternatives attempted
- device impact
- rollback strategy

Do not raise a budget because an asset is already finished.
