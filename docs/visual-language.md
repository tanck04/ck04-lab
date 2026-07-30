# CK-04 Research Facility — Visual Language

**Status:** Art-direction contract  
**Version:** 0.1  
**Last updated:** 2026-07-30

## 1. Direction

The facility is a premium near-future research environment designed by a
technology organization with strong industrial-design taste.

It combines:

- restrained product design
- cinematic environmental lighting
- clean scientific visualization
- believable material response
- one charming robotic character
- concise editorial typography

It avoids the default visual language of portfolio templates and generic science
fiction.

## 2. Design keywords

Use:

- precise
- calm
- tactile
- engineered
- luminous
- modular
- editorial
- human
- curious

Avoid:

- cyberpunk
- gamer
- holograms everywhere
- military
- dystopian
- sterile hospital
- toy-like
- glossy concept car
- maximalist HUD
- generic SaaS gradient

## 3. Colour system

### Neutral foundation

| Token          | Hex       | Use                                     |
| -------------- | --------- | --------------------------------------- |
| `carbon-950`   | `#090D12` | deepest background, void, shadow        |
| `graphite-900` | `#111820` | primary dark structure                  |
| `slate-800`    | `#1D2732` | secondary structure and panels          |
| `steel-650`    | `#42505E` | edges, inactive controls, hardware      |
| `mist-200`     | `#DCE4E6` | light surfaces and primary text on dark |
| `paper-100`    | `#F2F0E9` | editorial panels and bright UI          |
| `white`        | `#FFFFFF` | rare peak highlight                     |

### Wing signals

| Token              | Hex       | Wing       | Use                                     |
| ------------------ | --------- | ---------- | --------------------------------------- |
| `vision-cyan`      | `#6ADCF5` | Vision     | optical guides, active image data       |
| `operations-amber` | `#FFB45F` | Operations | workflow state, guarded action          |
| `memory-violet`    | `#A394FF` | Memory     | exact spans, model decisions            |
| `civic-green`      | `#78D9A0` | Civic      | route, completion, public-service state |

### Semantic signals

| Token         | Hex       | Use                        |
| ------------- | --------- | -------------------------- |
| `success`     | `#72DFA1` | verified, complete, safe   |
| `warning`     | `#FFC66D` | uncertain, review required |
| `danger`      | `#FF7474` | error, invalid, blocked    |
| `information` | `#72C7FF` | neutral system information |

### Colour rules

- Neutral colours occupy at least 80% of the visible scene.
- One wing accent dominates a room; semantic colours may appear locally.
- Accent colour identifies a function, not an entire wall or floor.
- Red is reserved for genuine errors or invalid states.
- Do not use gradients as default panel backgrounds.
- Avoid simultaneous full-saturation cyan, violet, amber, and green.
- Never rely on colour alone to communicate state.
- Use lightness, label, icon, animation, or shape as a second signal.

## 4. Material families

### 4.1 Graphite structural metal

Use for:

- frames
- beams
- robot joints
- console structures
- door hardware

Properties:

- dark neutral base
- medium roughness
- restrained metallic response
- soft edge wear only where physically credible
- no mirror chrome

### 4.2 Mist ceramic composite

Use for:

- hero machine shells
- wall inserts
- robot armour
- precision equipment

Properties:

- warm light neutral
- non-metallic
- satin finish
- broad clean highlights
- slightly rounded manufactured edges

### 4.3 Frosted technical glass

Use for:

- protective enclosures
- display layers
- partitions
- optical equipment

Properties:

- physically plausible thickness
- restrained transmission
- limited screen-space area
- subtle roughness
- no unnecessary animated refraction

Prefer opaque or alpha-tested alternatives on low quality.

### 4.4 Dark rubber and polymer

Use for:

- floor contact
- grips
- cable protection
- robot feet
- control surfaces

Properties:

- high roughness
- low specular prominence
- subtle normal detail
- clear separation from metal

### 4.5 Architectural concrete

Use sparingly for:

- floor slabs
- structural cores
- archive plinths

Properties:

- fine scale
- low-contrast variation
- no dirty post-apocalyptic damage
- decals and wear concentrated near use zones

### 4.6 Emissive signal surface

Use for:

- active controls
- wing navigation
- scanner boundaries
- exact data states
- robot status

Properties:

- small surface area
- controlled bloom
- readable without bloom
- colour tied to function
- idle emission lower than active emission

## 5. Surface-detail hierarchy

Use detail in this order:

1. silhouette
2. large material regions
3. construction seams
4. functional hardware
5. decals and labels
6. micro-surface texture

Do not add micro-detail before the silhouette and large material composition are
working.

## 6. Typography

### Families

Recommended initial stack:

- display and headings: `Space Grotesk`
- body and interface: `Inter`
- metrics, labels, and code: `IBM Plex Mono`

Self-host optimized WOFF2 files when practical. Use system fallbacks.

### Hierarchy

#### Display

- short statements only
- large scale
- tight but readable line height
- sentence case or controlled uppercase
- never over animated

#### Section heading

- functional
- strong spacing before the section
- may include project or facility numbering

#### Body

- readable line length
- clear paragraph spacing
- no very thin weight
- no tiny text over complex 3D backgrounds

#### Technical label

- concise
- mono or compact sans
- generous letter spacing only at small sizes
- units and metric definitions shown

### Typography rules

- Do not use more than three font families.
- Do not use all-uppercase body copy.
- Do not use a monospace font for long explanations.
- Keep essential text in HTML, not textures.
- Use tabular numerals for metrics.
- Avoid decorative sci-fi fonts.
- Avoid terminal-style green-on-black as a general motif.

## 7. Layout and UI overlay

The HTML interface should feel editorial and product-like rather than like a
game HUD.

Use:

- strong alignment
- quiet panel surfaces
- clear labels
- generous negative space
- one primary action
- visible close and skip controls
- restrained borders
- small technical annotations

Avoid:

- permanent crosshair
- health-bar conventions
- radar unless it functions as the facility map
- excessive corner brackets
- glowing outlines around every panel
- dense telemetry
- huge modal windows covering the entire world without need

### Panel treatment

- primary panels use `paper-100` or translucent graphite with adequate contrast
- border radius is moderate and consistent
- shadows are soft and sparse
- blur is optional and disabled on low quality
- accent is used on the active control, selected metric, or section marker

## 8. Lighting language

### Base lighting

- environment or baked light establishes room illumination
- soft key light gives the robot readable form
- practical fixtures explain visible highlights
- ambient fill prevents crushed black surfaces
- local accent light points toward meaningful interaction

### Dynamic lights

- use as few as possible
- one primary shadow-casting light per active area is preferred
- additional moving lights should usually not cast shadows
- emissive surfaces do not require a matching point light unless the contribution
  is visible and budgeted

### Wing mood

#### Vision

- brighter neutral environment
- calibrated cool highlights
- crisp but not harsh
- high colour accuracy for project images

#### Operations

- darker graphite environment
- warm task lighting
- concentrated activity near consoles
- no constant emergency red wash

#### Memory

- quiet diffuse light
- subtle violet signal detail
- controlled contrast around text
- no mystical floating brain imagery

#### Civic

- neutral public-service clarity
- soft daylight or architectural light
- minimal dramatic contrast

### Shadow rules

- preserve contact shadows for the robot and hero objects
- bake large static architectural shadows where useful
- avoid noisy high-resolution shadows on minor props
- low quality may use blob or simplified contact shadows

## 9. Camera language

### Default exploration

- over-the-shoulder or slightly elevated follow camera
- stable horizon
- readable robot silhouette
- moderate field of view
- soft positional lag
- camera collision
- no uncontrolled clipping through walls

### Interaction framing

- first prefer letting the player remain in control
- use subtle target bias or framing assistance near an exhibit
- authored camera takeover is reserved for short flagship introductions
- project details open in HTML without requiring an exact camera angle

### Prohibited camera behavior

- scroll hijacking
- repeated forced orbit
- camera roll during normal movement
- high-frequency shake
- extreme wide-angle distortion
- long unskippable travel shots
- sudden focal-length pulsing
- camera movement that causes motion sickness

## 10. Motion language

### Timing tokens

| Token        |    Duration | Use                                       |
| ------------ | ----------: | ----------------------------------------- |
| `instant`    |     0–80 ms | pressed state, direct acknowledgement     |
| `fast`       |  120–180 ms | hover, focus, small UI change             |
| `standard`   |  220–320 ms | panel, selection, small object state      |
| `deliberate` |  450–700 ms | door, machine activation, data transition |
| `cinematic`  | 900–1600 ms | short authored exhibit introduction       |
| `ambient`    |      4–12 s | low-amplitude environmental loop          |

These are ranges, not requirements to animate every transition.

### Easing

- UI: smooth ease-out
- physical objects: spring or physically motivated easing
- machine activation: ease-in-out with visible acceleration and settling
- cinematic: authored curve with a clear beginning and end
- no exaggerated elastic bounce for serious technical content

### Motion hierarchy

1. player input
2. active interaction
3. current project evidence
4. navigation feedback
5. ambient world motion

Lower-priority motion must never compete with higher-priority motion.

## 11. Robot design

CK-04 is:

- small enough that the facility remains architecturally important
- expressive through head, torso, light, and posture
- non-humanoid enough to feel original
- capable of believable walking and inspection
- friendly without looking like a toy mascot

Recommended characteristics:

- mist ceramic shell
- graphite joints and limbs
- one restrained emissive status element
- clear front and back silhouette
- compact sensor head
- visible but simple hands or interaction tool
- readable idle, walk, run, inspect, and acknowledge states

Avoid:

- copying well-known film or game robots
- a stock Mixamo character with unchanged materials
- military armour
- weapons
- overly cute facial expressions
- dense exposed machinery that cannot be read at camera distance

## 12. Data visualization

- use position, length, area, and aligned comparison before decorative 3D
- preserve exact values in HTML
- label uncertainty and non-comparable metrics
- use the wing accent for selected data, not every series
- keep colour maps perceptually distinguishable
- do not use 3D bars when depth harms comparison
- use the world for context and transformation; use flat charts for precision

## 13. Audio relationship

Audio supports physical feedback and atmosphere:

- footsteps communicate material
- machine sounds confirm state changes
- subtle room ambience differentiates wings
- UI sounds are quiet and sparse
- sound begins only after user gesture
- mute is always accessible
- essential information never depends on sound

Avoid constant music if it competes with concentration.

## 14. Acceptable examples

- A cyan scanner line reveals segmentation masks while exact mIoU appears in an
  HTML panel.
- An amber runbook path lights one node at a time as evidence is inspected.
- A violet integrity gate rejects an altered span and labels the exact failed
  invariant.
- The robot turns its head toward an active console while the camera remains
  under player control.
- A borrowed modular wall kit is re-authored with shared materials, signage,
  scale, and lighting.

## 15. Unacceptable examples

- Every wall glows in saturated neon.
- A project room uses a completely different asset-pack style.
- A generic holographic brain represents all AI projects.
- Critical project text is baked into a low-resolution texture.
- A cinematic camera prevents the visitor from leaving.
- Four dynamic shadow lights illuminate one room.
- A 4K texture is used on a small prop.
- Red alarm lights flash continuously in OneClickOps.
- UDD presents confidence as proof.
- CrimeWatch is presented as an action sequence.
- Animations exist mainly because an animation library is installed.

## 16. Change control

Update this document when adding:

- a new colour
- a new material family
- a new font
- a new camera mode
- a new standard duration
- a new post-processing effect
- a new permanent UI pattern
- a new robot visual state

A one-off exception must be documented in the relevant exhibit brief.
