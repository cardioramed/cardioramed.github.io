# HumanX visual realism upgrade — asset evaluation and integration gates

Status: research / implementation planning. No production model or default renderer has been replaced.

## Goal

Create an optional, reversible high-fidelity visual mode that is materially more realistic than the current atlas while preserving the existing HumanX viewer, selection IDs, anatomy encyclopedia mappings, and mobile fallback.

A material/light preset alone does not meet this goal. The upgrade requires better source geometry and surface appearance, not just shader changes.

## Existing constraints

- The current male atlas is derived from BodyParts3D 4.0 and is regrouped into system GLBs.
- The current female reference combines Human Reference Atlas / HuBMAP anatomy with a separate MakeHuman-derived overview surface.
- Existing selection and learning content depend on current manifest IDs, batch names, and triangle ranges. Replacing or renaming those meshes would break selection and content mapping.
- The current renderer uses Three.js r128-era APIs. Any asset pipeline must be compatible with the pinned loader/runtime or deliberately upgrade and test it separately.

## Candidate assets reviewed

### 1. NIH 3D — Detailed human torso model (3DPX-022818)

- Source: https://3d.nih.gov/entries/3DPX-022818
- The NIH page describes a high-resolution Artec Eva Lite scan of a human torso, with visible external contours and surface muscle definition.
- The entry offers a color GLB output as well as STL/WRL/X3D/OBJ/Blend.
- License stated on the entry: Creative Commons Attribution 3.0 Unported.
- Required next checks before use: download the GLB; inspect polygon count, UVs, texture maps, scale/orientation, topology, and whether the surface is a complete usable torso or a limited scan; verify attribution details and whether the appearance/mesh is suitable for the target camera distance.
- Scope limitation: it is a torso scan, not a complete layered human anatomy model. It cannot replace the current full-body atlas by itself.

### 2. Écorché — named skeleton and muscle GLB

- Source: https://github.com/Charleeh/ecorche
- The project documents 634 named meshes, including 198 bones and 362 muscle structures/layers, and provides regular and meshopt-compressed GLB outputs.
- Geometry is derived from BodyParts3D and Z-Anatomy, with a documented correction pass for layer intersections and symmetry.
- Model license: CC BY-SA 4.0. Any distributed derivative of the model must retain ShareAlike licensing and include the required credit.
- Strength: separate named structures and explicit deep/superficial layers make it a promising candidate for an optional musculoskeletal layer.
- Limitations: adult male only; bones and muscles only; no skin, organs, vessels, nerves, ligaments, or female variant; the maintainers explicitly describe simplified real-time geometry and millimetre-level rather than sub-millimetre accuracy.
- Required next checks: inspect the actual GLB and metadata, test loading under the project's Three.js version, map its FMA identifiers to HumanX IDs without assuming name equivalence, test draw calls/memory on mobile, and validate selection/hide/isolate behavior.

### 3. Z-Anatomy / existing open anatomy sources

- Z-Anatomy is an open navigable anatomy project; its models are derived from BodyParts3D and its model licensing is ShareAlike. It is a useful reference/source lineage, but not evidence of photorealistic surface quality.
- The current HumanX female overview already uses a MakeHuman-derived surface; this is not a replacement for a photorealistic scanned skin asset.

## Proposed implementation sequence

1. **Asset inspection (no viewer changes):** obtain candidate GLBs and inspect geometry, materials, textures, node names, metadata, license files, and file sizes. Reject any candidate that cannot be redistributed with clear provenance.
2. **Identity mapping:** build an explicit mapping table from source FMA/concept identifiers and names to existing HumanX structure IDs. Keep unmapped meshes non-selectable or clearly labelled; never infer mappings from approximate names alone.
3. **Optional model adapter:** load the candidate as a separate scene root behind an explicit visual-mode toggle. Do not mutate or replace the existing atlas groups, manifests, or learning-profile data.
4. **PBR appearance:** only after the model's existing material/texture channels are inspected, add physically based materials and a restrained studio lighting profile. Preserve vertex colors and anatomical tissue distinctions.
5. **Fallback and performance:** retain the existing atlas as the default and fallback. Use lower texture/geometry levels on mobile, lazy-load the optional asset, dispose resources on mode exit, and handle WebGL context loss.
6. **Validation gates:** JSON/manifest and mapping tests; GLB load test; selection/isolation/deep-layer regression tests; screenshot comparison; desktop and iPhone/iPad smoke tests; attribution/licensing review. Do not merge or publish until these pass.

## Acceptance criteria

- Existing default HumanX view and all existing controls behave unchanged when the optional mode is off.
- No current structure IDs, profile mappings, or atlas files are overwritten.
- New meshes have explicit source identity and defensible mapping; unknown structures are not silently mislabelled.
- The new mode demonstrates a visible geometry/surface-quality improvement, not merely a color or exposure change.
- Mobile memory, frame rate, loading, and fallback behavior are acceptable.
- All asset licenses and attribution notices are displayed in the app and documented in the repository.

## Decision

Proceed with asset inspection and a separate optional integration prototype. Do not describe the result as photorealistic until a genuine high-resolution textured surface asset has been integrated and visually validated.