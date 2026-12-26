#!/usr/bin/env python3
"""Convert the pinned BodyParts3D atlas into independently loadable GLBs.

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
    'endocrine': 'endocrine', 'integumentary': 'integumentary', 'sensory': 'sensory',
}
COLORS = {
    'arterial': (0.75, 0.21, 0.17, 1), 'venous': (0.22, 0.38, 0.65, 1),
    'cardiac': (0.70, 0.32, 0.30, 1), 'skeletal': (0.82, 0.78, 0.68, 1),
    'muscular': (0.65, 0.28, 0.25, 1), 'connective': (0.72, 0.76, 0.72, 1),
    'nervous': (0.85, 0.72, 0.42, 1), 'digestive': (0.70, 0.49, 0.35, 1),
    'respiratory': (0.73, 0.49, 0.51, 1), 'urinary': (0.68, 0.40, 0.34, 1),
    'reproductive': (0.72, 0.52, 0.49, 1), 'lymphatic': (0.53, 0.65, 0.45, 1),
    'endocrine': (0.76, 0.58, 0.56, 1), 'integumentary': (0.72, 0.53, 0.42, 1),
    'sensory': (0.70, 0.78, 0.79, 1),
}
# The source classifies these cerebral cavities as cardiac.
CEREBRAL = {'FJ1730', 'FJ1731', 'FJ1752', 'FJ1767', 'FJ1814'}


def main(source):
    source = pathlib.Path(source)
    atlas = json.loads((source / 'atlas.json').read_text())
    groups = defaultdict(list)
    for part in atlas['parts']:
        category = 'nervous' if part['id'] in CEREBRAL else part['system']
        groups[SYSTEMS[category]].append((part, category))
    out = ROOT / 'models' / 'body'
    out.mkdir(parents=True, exist_ok=True)
    manifest = {'source': 'BodyParts3D 4.0, adult male reference', 'systems': {}}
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
        builder.write_glb(meshes, str(path))
        manifest['systems'][system] = metadata
        print(system, len(meshes), path.stat().st_size)
    (out / 'manifest.json').write_text(json.dumps(manifest, separators=(',', ':')) + '\n')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit('Usage: python build-body-atlas.py /path/to/human-atlas/public/models')
    main(sys.argv[1])
