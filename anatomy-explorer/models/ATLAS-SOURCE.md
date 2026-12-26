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
