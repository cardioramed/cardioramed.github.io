#!/usr/bin/env python3
"""Convert the pinned BodyParts3D or HRA atlas into independently loadable GLBs.

Requires numpy and an extracted copy of ashemag/human-atlas at the revision
documented in models/ATLAS-SOURCE.md. Pass its public/models directory.
"""
import importlib.util
import json
import pathlib
import sys
from collections import defaultdict

import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
spec = importlib.util.spec_from_file_location('cardiac_builder', HERE / 'build-cardiac-model.py')
builder = importlib.util.module_from_spec(spec)
spec.loader.exec_module(builder)

SYSTEMS = {
    'arterial': 'cardiovascular', 'venous': 'cardiovascular', 'cardiac': 'cardiovascular',
    'skeletal': 'skeletal', 'muscular': 'muscular', 'connective': 'muscular',
    'nervous': 'nervous', 'digestive': 'digestive', 'respiratory': 'respiratory',
    'urinary': 'urinary', 'reproductive': 'reproductive', 'lymphatic': 'lymphatic',
    'endocrine': 'endocrine', 'integumentary': 'integumentary',
    'sensory': 'sensory', 'brain': 'nervous', 'borrowed': 'borrowed',
    'donor-muscle': 'donor_muscle', 'pregnancy': 'pregnancy',
}
COLORS = {
    'arterial': (0.75, 0.21, 0.17, 1), 'venous': (0.22, 0.38, 0.65, 1),
    'cardiac': (0.70, 0.32, 0.30, 1), 'skeletal': (0.82, 0.78, 0.68, 1),
    'muscular': (0.65, 0.28, 0.25, 1), 'connective': (0.72, 0.76, 0.72, 1),
    'nervous': (0.85, 0.72, 0.42, 1), 'digestive': (0.70, 0.49, 0.35, 1),
    'respiratory': (0.73, 0.49, 0.51, 1), 'urinary': (0.68, 0.40, 0.34, 1),
    'reproductive': (0.72, 0.52, 0.49, 1), 'lymphatic': (0.53, 0.65, 0.45, 1),
    'endocrine': (0.76, 0.58, 0.56, 1), 'integumentary': (0.72, 0.53, 0.42, 1),
    'sensory': (0.70, 0.78, 0.79, 1), 'brain': (0.85, 0.72, 0.42, 1),
    'borrowed': (0.65, 0.72, 0.80, 1), 'donor-muscle': (0.68, 0.38, 0.30, 1),
    'pregnancy': (0.72, 0.45, 0.52, 1),
}
# The source classifies these cerebral cavities as cardiac.
CEREBRAL = {'FJ1730', 'FJ1731', 'FJ1752', 'FJ1767', 'FJ1814'}
FEMALE_ENDOCRINE = {
    'HRAF0113', 'HRAF0248',  # pineal body
    'HRAF0493', 'HRAF0494', 'HRAF0496', 'HRAF0497',  # pancreas
    'HRAF0432', 'HRAF0433',  # ovaries
}


def main(source, reference):
    source = pathlib.Path(source)
    filename = 'atlas-female.json' if reference == 'female' else 'atlas.json'
    atlas = json.loads((source / filename).read_text())
    groups = defaultdict(list)
    for part in atlas['parts']:
        category = 'nervous' if part['id'] in CEREBRAL else part['system']
        groups[SYSTEMS[category]].append((part, category))
        if reference == 'female' and part['id'] == 'HRAF0003':
            groups['surface'].append((part, category))
        if reference == 'female' and part['id'] in FEMALE_ENDOCRINE:
            groups['endocrine'].append((part, category))
    out = ROOT / 'models' / ('female' if reference == 'female' else 'body')
    out.mkdir(parents=True, exist_ok=True)
    label = ('Human Reference Atlas v1.10, adult female reference with labelled supplements'
             if reference == 'female' else 'BodyParts3D 4.0, adult male reference')
    manifest = {'source': label, 'systems': {}}
    chunks = {}
    for system, parts in groups.items():
        meshes = []
        metadata = []
        batch = []
        batch_vertices = 0
        batch_category = None

        def flush():
            nonlocal batch, batch_vertices, batch_category
            if not batch:
                return
            positions, normals, indices = [], [], []
            vertex_offset = 0
            index_offset = 0
            name = f'batch_{len(meshes)}'
            for part, pos, normal, index in batch:
                positions.append(pos)
                normals.append(normal)
                indices.append(index + vertex_offset)
                metadata.append({
                    'id': part['id'], 'name': part['name'], 'category': batch_category,
                    'batch': name, 'indexStart': index_offset, 'indexCount': int(index.size),
                    'bounds': part['bounds'],
                })
                vertex_offset += len(pos)
                index_offset += index.size
            meshes.append((name, np.concatenate(positions), np.concatenate(normals),
                           np.concatenate(indices), COLORS[batch_category]))
            batch, batch_vertices = [], 0

        for part, category in sorted(parts, key=lambda entry: entry[1]):
            index = part['chunk']
            if index not in chunks:
                chunks[index] = (source / pathlib.Path(atlas['chunks'][index]['url']).name).read_bytes()
            pos, normals, indices = builder.read_part(chunks[index], part)
            if batch and (category != batch_category or batch_vertices + len(pos) > 65535):
                flush()
            batch_category = category
            batch.append((part, pos, normals, indices))
            batch_vertices += len(pos)
        flush()
        path = out / (system + '.glb')
        credit = ('Browne and Schlehlein, Human Reference Atlas / HuBMAP; '
                  'supplements: DBCLS BodyParts3D and Andreassen et al.; CC BY 4.0'
                  if reference == 'female'
                  else 'BodyParts3D © Database Center for Life Science (DBCLS), CC BY 4.0')
        builder.write_glb(meshes, str(path), credit)
        manifest['systems'][system] = metadata
        print(system, len(meshes), path.stat().st_size)
    (out / 'manifest.json').write_text(json.dumps(manifest, separators=(',', ':')) + '\n')


if __name__ == '__main__':
    if len(sys.argv) not in (2, 3) or (len(sys.argv) == 3 and sys.argv[2] != 'female'):
        sys.exit('Usage: python build-body-atlas.py MODEL_DIRECTORY [female]')
    main(sys.argv[1], sys.argv[2] if len(sys.argv) == 3 else 'male')
