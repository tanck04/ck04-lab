# Asset publication checklist

## Source and licence

- [ ] Asset source is known.
- [ ] Author or seller is recorded.
- [ ] Source URL is recorded.
- [ ] Licence is recorded.
- [ ] Attribution requirement is recorded.
- [ ] Redistribution restrictions are understood.
- [ ] Raw paid or restricted source files are not committed.
- [ ] Modifications are documented.

## Blender hygiene

- [ ] Metric scale is correct.
- [ ] Scale and rotation are applied.
- [ ] Object and collection names follow project conventions.
- [ ] Origins are correct.
- [ ] Hidden duplicate geometry is removed.
- [ ] Unused materials and images are removed.
- [ ] Required actions are named and trimmed.
- [ ] Interaction sockets and markers are named.
- [ ] Collider objects use the `col_` prefix.
- [ ] The visible hero mesh is not used as a complex dynamic collider.

## Visual language

- [ ] Materials belong to an approved family.
- [ ] Accent colour is used as a signal rather than a surface theme.
- [ ] Surface roughness is intentional.
- [ ] Emission is restrained.
- [ ] The asset has been adapted to the facility's shared visual identity.
- [ ] The silhouette reads at gameplay camera distance.

## Runtime optimization

- [ ] Default texture size is 1K or less.
- [ ] Any 2K texture has a documented reason.
- [ ] No 4K runtime texture remains.
- [ ] Repeated geometry is instanced or shared where practical.
- [ ] Transparent materials are minimized.
- [ ] File has been inspected before and after optimization.
- [ ] Runtime loader supports the selected compression.
- [ ] Visual comparison shows no unacceptable degradation.
- [ ] Asset fits its transfer and memory budget.

## Functional validation

- [ ] Asset loads without console errors.
- [ ] Scale and orientation are correct.
- [ ] Materials render correctly.
- [ ] Animations loop and transition correctly.
- [ ] Collider alignment is correct.
- [ ] The asset works in low quality.
- [ ] Missing-asset fallback is usable.
- [ ] Neutral and in-context screenshots were captured.
