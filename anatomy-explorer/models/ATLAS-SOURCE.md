# HumanX body atlas

The body meshes are derived from BodyParts3D 4.0, an adult male reference.
BodyParts3D © Database Center for Life Science (DBCLS), licensed under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
[Source and license](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html).

The source meshes are the optimized BodyParts3D atlas from
[ashemag/human-atlas](https://github.com/ashemag/human-atlas), revision
`1c38bf35c254a891200d3cedecfd57abebe83d8d`. They were regrouped by system,
converted to GLB, colored, and five cerebral ventricles/foramina were moved
from the source's cardiac group to the nervous group. Geometry is otherwise
unchanged. Rebuild with `tools/build-body-atlas.py` and numpy.

This is not a complete clinical atlas: source structures, systems and
variants are incomplete. In particular it does not include whole lung,
cerebral cortex, spinal cord, or meningeal meshes. The male reference does
not represent female reproductive anatomy.

## Adult female reference

Kristen Browne and Heidi Schlehlein, Human Reference Atlas / HuBMAP,
*3D Reference Organ Set for Female*, v1.10 (2026),
[doi:10.48539/HBM637.DWBM.744](https://doi.org/10.48539/HBM637.DWBM.744),
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The source is based
on the National Library of Medicine Visible Human Female. Eight pelvic meshes
are restored from v1.5.

The browser-ready geometry is adapted from
[slorksmo/Human-Atlas](https://github.com/slorksmo/Human-Atlas), revision
`5bb5713aab18d7fe9380c3339eb09f173491ea06`. Node transforms were baked,
meshes simplified, and normals quantized in that source. Here meshes are
regrouped into batches, colored, and converted to GLB.
Rebuild with `tools/build-body-atlas.py MODEL_DIRECTORY female` and numpy.

The female complete-body overview uses the skin surface extracted from
`MervinR07/open-anatomy-3d`, revision
`c050aa7b1bc56ceed668199b01ea017341928d7b`. The upstream adult female
MakeHuman body is posed and subdivided, and its anatomy model aligns organs to
that surface with a thin-plate-spline warp. HumanX uses only its standalone
body surface in the complete-body view; every system view retains the
unmodified Human Reference Atlas skin and internal structures. The extracted
surface was transformed to world coordinates and given a skin material; no
upstream internal anatomy is included in this asset. The upstream model is
licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Required attribution: “female body: MakeHuman (CC0). Modified by
open-anatomy-3d (https://github.com/MervinR07/open-anatomy-3d), CC BY 4.0.”

This reference contains selected organs, not a complete body. Its skeleton
and musculature are partial. Its endocrine view reuses the source's pineal
body, pancreas and ovaries from their original system groups; thyroid,
adrenal and pituitary meshes are not included. Two
optional, separately labelled supplements are **not this individual's
anatomy**: male-derived bones from BodyParts3D (DBCLS, CC BY 4.0), and fitted
lower-limb muscles from Andreassen et al., *Three Dimensional Lower Extremity
Musculoskeletal Geometry of the Visible Human Female and Male* (2023),
[doi:10.1038/s41597-022-01905-2](https://doi.org/10.1038/s41597-022-01905-2),
CC BY 4.0. These supplements were fitted to the reference by the upstream
project; they are not shown by default. Pregnancy structures are also a
separate optional system.

See the upstream project's full
[attribution and adaptation details](https://github.com/slorksmo/Human-Atlas/blob/5bb5713aab18d7fe9380c3339eb09f173491ea06/public/ATTRIBUTION.md).
Neither reference is a substitute for clinical or surgical guidance.

## Disease catalog

The local catalog contains a small, manually mapped set of conditions and
MedlinePlus references. Four have source-based in-app profiles; the
others provide reference links only. It does not cover every structure or
condition, and is not independently clinically reviewed. An absent mapping
must not be interpreted as evidence that a condition cannot involve a structure.
Profiles are loaded on demand from `data/atlas-disease-profiles.json`; source
and structure mappings are in `js/core/atlas-reading.js`. Educational material
is not medical advice. Source links are to the U.S. National Library of
Medicine's MedlinePlus; descriptions are short original summaries.
The meningitis profile also cites the 2025 WHO meningitis guideline and the
CDC. The cornea's anatomy text cites an anatomical review and NCBI Bookshelf.
The asthma and chronic kidney disease profiles additionally cite WHO, NHLBI,
CDC, and KDIGO sources as listed in their profiles.
These entries are not a substitute for clinical review or current local guidance.

## Curated clinical learning profiles

The optional `data/clinical-learning-profiles.json` file adds curated, structure-specific
learning material to selected source mesh IDs. It currently maps 268 male and female
reference meshes to 54 organ or structure profiles. Profiles may include histology,
embryology, arterial and venous supply, innervation, lymphatic drainage, clinical anatomy, imaging
approaches, clinical significance, short educational cases and references.

The information panel renders the added sections only when a curated profile is
available. The 3D model and base anatomy remain usable if the optional profile file
cannot be loaded. Unmapped meshes remain selectable and retain their existing
source-based information; no generic clinical facts are automatically assigned to
unmapped structures. Some profiles describe an organ or region broader than the
selected mesh, and the text identifies that limitation where relevant.

Radiology entries describe common modalities and their educational uses; they are
not patient images, image interpretation, or diagnostic output. These educational
summaries are not independently peer-reviewed clinical guidance. Verify clinical
decisions against current specialist references and local protocols.
