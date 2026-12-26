#!/usr/bin/env python3
"""Build models/heart-cardiac.glb from the BodyParts3D 4.0 atlas (CC BY 4.0).

Source: https://github.com/ashemag/human-atlas (public/models/atlas.json + body-N.bin chunks).
Each output mesh is named after a structure ID in data/structures.json so the viewer can
map raycast hits straight to the info panel.

Usage: python3 tools/build-cardiac-model.py [--cache /tmp/bp3d-cache]   (requires numpy)
"""
import argparse
import json
import os
import struct
import urllib.request
from collections import defaultdict

import numpy as np

RAW = 'https://raw.githubusercontent.com/ashemag/human-atlas/main/public/models/'
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'models', 'heart-cardiac.glb')

LV_CAVITY = 'cavity of left ventricle'
RV_CAVITY = 'cavity of right ventricle'
SPLIT_WALL = 'SPLIT_VENTRICLE_WALL'


def map_part(name):
    n = name.lower()
    if 'wall of left atrium' in n or 'cavity of left atrium' in n:
        return 'structure_left_atrium'
    if 'wall of right atrium' in n or 'cavity of right atrium' in n:
        return 'structure_right_atrium'
    if n == LV_CAVITY:
        return 'structure_left_ventricle'
    if n == RV_CAVITY:
        return 'structure_right_ventricle'
    if n == 'wall of ventricle':
        return SPLIT_WALL
    if 'mitral valve' in n:
        return 'structure_mitral_valve'
    if 'tricuspid valve' in n:
        return 'structure_tricuspid_valve'
    if 'aortic valve' in n:
        return 'structure_aortic_valve'
    if 'pulmonary valve' in n:
        return 'structure_pulmonary_valve'
    if 'right coronary artery' in n:
        return 'structure_rca'
    if 'circumflex branch of left coronary' in n:
        return 'structure_lcx'
    if 'left coronary artery' in n and ('anterior' in n or n.startswith('trunk of left coronary')):
        return 'structure_lad'
    if n in ('ascending aorta', 'aortic arch'):
        return 'structure_aorta'
    if 'pulmonary trunk' in n or 'pulmonary artery' in n:
        return 'structure_pulmonary_artery'
    if 'pulmonary vein' in n:
        return 'structure_pulmonary_veins'
    if 'superior vena cava' in n:
        return 'structure_vena_cava_superior'
    if 'inferior vena cava' in n:
        return 'structure_vena_cava_inferior'
    return None


def fetch_chunk(name, cache):
    path = os.path.join(cache, name)
    if not os.path.exists(path):
        urllib.request.urlretrieve(RAW + name, path)
    return path


def read_part(buf, p):
    pos = np.frombuffer(buf, dtype='<f4', count=p['vertexCount'] * 3, offset=p['positions']).reshape(-1, 3)
    nrm = np.frombuffer(buf, dtype='<i2', count=p['vertexCount'] * 3, offset=p['normals']).reshape(-1, 3)
    idx = np.frombuffer(buf, dtype='<u4', count=p['indexCount'], offset=p['indices']).reshape(-1, 3)
    return pos.astype(np.float32), nrm.astype(np.float32) / 32767.0, idx.astype(np.uint32)


def write_glb(meshes, out_path, copyright_text='BodyParts3D © Database Center for Life Science (DBCLS), CC BY 4.0'):
    """meshes: list of (name, positions Nx3, normals Nx3, indices Mx3, rgba)."""
    chunks, views, accessors, gltf_meshes, nodes, materials = [], [], [], [], [], []
    offset = 0

    def add_view(arr):
        nonlocal offset
        pad = (-offset) % 4
        if pad:
            chunks.append(b'\0' * pad)
            offset += pad
        raw = arr.tobytes()
        chunks.append(raw)
        views.append({'buffer': 0, 'byteOffset': offset, 'byteLength': len(raw)})
        offset += len(raw)
        return len(views) - 1

    for i, (name, pos, nrm, idx, rgba) in enumerate(meshes):
        materials.append({'name': name, 'doubleSided': True,
                          'pbrMetallicRoughness': {'baseColorFactor': list(rgba),
                                                   'metallicFactor': 0.0, 'roughnessFactor': 0.55}})
        pos_v = add_view(pos.astype('<f4'))
        nrm_v = add_view(nrm.astype('<f4'))
        small_indices = len(pos) <= 65535
        idx_v = add_view(idx.astype('<u2' if small_indices else '<u4'))
        base = len(accessors)
        accessors += [
            {'bufferView': pos_v, 'componentType': 5126, 'count': len(pos), 'type': 'VEC3',
             'min': pos.min(axis=0).tolist(), 'max': pos.max(axis=0).tolist()},
            {'bufferView': nrm_v, 'componentType': 5126, 'count': len(nrm), 'type': 'VEC3'},
            {'bufferView': idx_v, 'componentType': 5123 if small_indices else 5125,
             'count': int(idx.size), 'type': 'SCALAR'},
        ]
        gltf_meshes.append({'name': name, 'primitives': [{
            'attributes': {'POSITION': base, 'NORMAL': base + 1}, 'indices': base + 2, 'material': i}]})
        nodes.append({'name': name, 'mesh': i})

    binary = b''.join(chunks)
    gltf = {
        'asset': {'version': '2.0', 'generator': 'tools/build-cardiac-model.py',
                  'copyright': copyright_text},
        'scene': 0,
        'scenes': [{'nodes': list(range(len(nodes)))}],
        'nodes': nodes,
        'meshes': gltf_meshes,
        'materials': materials,
        'accessors': accessors,
        'bufferViews': views,
        'buffers': [{'byteLength': len(binary)}],
    }
    js = json.dumps(gltf, separators=(',', ':')).encode('utf-8')
    js += b' ' * ((-len(js)) % 4)
    binary += b'\0' * ((-len(binary)) % 4)
    total = 12 + 8 + len(js) + 8 + len(binary)
    with open(out_path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, total))
        f.write(struct.pack('<II', len(js), 0x4E4F534A) + js)
        f.write(struct.pack('<II', len(binary), 0x004E4942) + binary)


COLORS = {
    'structure_left_ventricle': (0.75, 0.18, 0.24, 1),
    'structure_right_ventricle': (0.62, 0.22, 0.42, 1),
    'structure_left_atrium': (0.85, 0.35, 0.40, 1),
    'structure_right_atrium': (0.55, 0.30, 0.60, 1),
    'structure_aorta': (0.90, 0.30, 0.25, 1),
    'structure_pulmonary_artery': (0.30, 0.45, 0.85, 1),
    'structure_pulmonary_veins': (0.95, 0.55, 0.60, 1),
    'structure_vena_cava_superior': (0.20, 0.40, 0.80, 1),
    'structure_vena_cava_inferior': (0.20, 0.40, 0.80, 1),
    'structure_lad': (1.00, 0.55, 0.15, 1),
    'structure_lcx': (1.00, 0.75, 0.10, 1),
    'structure_rca': (0.95, 0.85, 0.25, 1),
    'structure_mitral_valve': (0.95, 0.90, 0.60, 1),
    'structure_tricuspid_valve': (0.95, 0.90, 0.60, 1),
    'structure_aortic_valve': (0.95, 0.90, 0.60, 1),
    'structure_pulmonary_valve': (0.95, 0.90, 0.60, 1),
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--cache', default='/tmp/bp3d-cache')
    args = ap.parse_args()
    os.makedirs(args.cache, exist_ok=True)
    atlas_path = os.path.join(args.cache, 'atlas.json')
    if not os.path.exists(atlas_path):
        urllib.request.urlretrieve(RAW + 'atlas.json', atlas_path)
    atlas = json.load(open(atlas_path))

    selected = defaultdict(list)
    walls = []
    for p in atlas['parts']:
        target = map_part(p['name'])
        if target == SPLIT_WALL:
            walls.append(p)
        elif target:
            selected[target].append(p)

    chunk_cache = {}

    def load(p):
        if p['chunk'] not in chunk_cache:
            name = os.path.basename(atlas['chunks'][p['chunk']]['url'])
            chunk_cache[p['chunk']] = open(fetch_chunk(name, args.cache), 'rb').read()
        return read_part(chunk_cache[p['chunk']], p)

    # The BodyParts3D ventricle wall covers both ventricles; split each triangle to the nearer cavity.
    lv_c = np.mean([load(p)[0].mean(axis=0) for p in atlas['parts'] if p['name'].lower() == LV_CAVITY], axis=0)
    rv_c = np.mean([load(p)[0].mean(axis=0) for p in atlas['parts'] if p['name'].lower() == RV_CAVITY], axis=0)

    wall_out = defaultdict(list)
    for w in walls:
        pos, nrm, idx = load(w)
        tri_c = pos[idx].mean(axis=1)
        to_lv = np.linalg.norm(tri_c - lv_c, axis=1)
        to_rv = np.linalg.norm(tri_c - rv_c, axis=1)
        for target, mask in (('structure_left_ventricle', to_lv <= to_rv),
                             ('structure_right_ventricle', to_lv > to_rv)):
            tri = idx[mask]
            used, inv = np.unique(tri, return_inverse=True)
            wall_out[target].append((pos[used], nrm[used], inv.reshape(-1, 3).astype(np.uint32)))

    meshes = []
    for target in sorted(set(selected) | set(wall_out)):
        pieces = []
        for p in selected.get(target, []):
            pieces.append(load(p))
        pieces += wall_out.get(target, [])
        pos_l, nrm_l, idx_l, base = [], [], [], 0
        for pos, nrm, idx in pieces:
            pos_l.append(pos); nrm_l.append(nrm); idx_l.append(idx + base)
            base += len(pos)
        pos = np.concatenate(pos_l); nrm = np.concatenate(nrm_l); idx = np.concatenate(idx_l)
        meshes.append((target, pos, nrm, idx, COLORS.get(target, (0.8, 0.3, 0.3, 1))))
        print(f'{target:32s} source parts={len(selected.get(target, [])):3d} '
              f'vertices={len(pos):6d} triangles={len(idx):6d}')

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    write_glb(meshes, OUT)
    print('written', os.path.abspath(OUT), os.path.getsize(OUT), 'bytes')


if __name__ == '__main__':
    main()
