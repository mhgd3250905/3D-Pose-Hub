"""Diagnose the same indexed surface in bind and posed space (metres, no sampling).

Run geometry_test.py for invariance, collision and ring-collapse fixtures.
Python dependencies: numpy, scipy, numba, Pillow.
"""

import numpy as np
from numba import njit
from scipy.spatial import ConvexHull, QhullError


def triangle_normals(points, faces):
    tri = points[faces]
    return np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])


def hull(points):
    # Qhull raises for coplanar/collinear/empty patches; such evidence is absent.
    if len(points) <= points.shape[1]:
        return None
    try:
        return float(ConvexHull(points).volume)
    except QhullError:
        return None


def _morton_order(points):
    # Spatial order determines tree quality, never which candidate pairs are tested.
    span = np.maximum(np.ptp(points, axis=0), np.finfo(float).eps)
    grid = np.asarray((points - points.min(axis=0)) / span * 1023, np.uint32)
    keys = np.zeros(len(grid), np.uint32)
    for bit in range(10):
        for k in range(3):
            keys |= ((grid[:, k] >> bit) & 1) << (3 * bit + k)
    return np.argsort(keys, kind='stable')


@njit(cache=True)
def _dot(a, b):
    return a[0]*b[0] + a[1]*b[1] + a[2]*b[2]


@njit(cache=True)
def _cut_interval(tri, distance, axis, tol):
    lower, upper = np.inf, -np.inf
    for i in range(3):
        j = (i+1) % 3
        if abs(distance[i]) <= tol:
            value = tri[i, axis]
        elif distance[i] * distance[j] < 0:
            t = distance[i] / (distance[i] - distance[j])
            value = tri[i, axis] + t * (tri[j, axis] - tri[i, axis])
        else:
            continue
        lower, upper = min(lower, value), max(upper, value)
    return lower, upper


@njit(cache=True)
def _coplanar(a, b, normal, tol):
    k = np.argmax(np.abs(normal))
    x, y = (k+1) % 3, (k+2) % 3
    for source in (a, b):
        for i in range(3):
            j = (i + 1) % 3
            dx, dy = source[i, y] - source[j, y], source[j, x] - source[i, x]
            sep_tol = tol * np.sqrt(dx*dx + dy*dy)
            lo_a, lo_b, hi_a, hi_b = np.inf, np.inf, -np.inf, -np.inf
            for v in range(3):
                pa, pb = dx*a[v, x] + dy*a[v, y], dx*b[v, x] + dy*b[v, y]
                lo_a, hi_a = min(lo_a, pa), max(hi_a, pa)
                lo_b, hi_b = min(lo_b, pb), max(hi_b, pb)
            if min(hi_a, hi_b) - max(lo_a, lo_b) <= sep_tol:
                return False
    return True


@njit(cache=True)
def _triangles_cross(a, b, na, nb, tol):
    # Unit normals give all plane tests length units. Contacts at just an edge
    # or point are deliberately excluded. Coplanar positive-area overlaps count.
    if _dot(na, na) < 0.5 or _dot(nb, nb) < 0.5:
        return False
    da, db = np.empty(3), np.empty(3)
    for i in range(3):
        da[i] = _dot(a[i] - b[0], nb)
        db[i] = _dot(b[i] - a[0], na)
    if max(np.max(np.abs(da)), np.max(np.abs(db))) <= tol:
        return _coplanar(a, b, na, tol)
    if (da.min() >= -tol or da.max() <= tol or db.min() >= -tol or db.max() <= tol):
        return False
    axis = np.argmax(np.abs(np.cross(na, nb)))
    lo_a, hi_a = _cut_interval(a, da, axis, tol)
    lo_b, hi_b = _cut_interval(b, db, axis, tol)
    return min(hi_a, hi_b) - max(lo_a, lo_b) > tol


@njit(cache=True)
def _collisions(tri, normal, welded, order, tol):
    count = len(tri)
    leaf = 1
    while leaf < count:
        leaf *= 2
    lo = np.full((2*leaf, 3), np.inf)
    hi = np.full((2*leaf, 3), -np.inf)
    for i in range(count):
        f = order[i]
        for k in range(3):
            lo[leaf+i, k] = min(tri[f, 0, k], tri[f, 1, k], tri[f, 2, k])
            hi[leaf+i, k] = max(tri[f, 0, k], tri[f, 1, k], tri[f, 2, k])
    for i in range(leaf-1, 0, -1):
        for k in range(3):
            lo[i,k] = min(lo[2*i,k], lo[2*i+1,k])
            hi[i,k] = max(hi[2*i,k], hi[2*i+1,k])
    stack = np.empty(64, np.int64)  # DFS of a balanced binary tree of addressable size
    hits = [np.int64(-1)]
    for i in range(count):
        f = order[i]
        node = leaf+i
        top = 1
        stack[0] = 1
        while top:
            top -= 1
            other = stack[top]
            if other >= leaf and other <= node:
                continue
            if any_disjoint(lo, hi, node, other, tol):
                continue
            if other < leaf:
                stack[top] = 2*other
                stack[top+1] = 2*other+1
                top += 2
                continue
            if other - leaf >= count:
                continue
            g = order[other-leaf]
            adjacent = False
            for a in range(3):
                for b in range(3):
                    if welded[f, a] == welded[g, b]:
                        adjacent = True
            if not adjacent and _triangles_cross(tri[f], tri[g], normal[f], normal[g], tol):
                hits.append(np.int64(min(f,g))*count + max(f,g))
    return np.asarray(hits[1:], dtype=np.int64)


@njit(cache=True)
def any_disjoint(lo, hi, a, b, tol):
    for k in range(3):
        if lo[a,k] > hi[b,k]+tol or lo[b,k] > hi[a,k]+tol:
            return True
    return False


def caps_for_patch(faces):
    """Boundary cycles in a consistently oriented manifold. None if ambiguous."""
    if not len(faces):
        return None
    directed = faces[:, [0,1,1,2,2,0]].reshape(-1,2)
    undirected = np.sort(directed, axis=1)
    _, indices, counts = np.unique(undirected, axis=0, return_index=True, return_counts=True)
    if np.any(counts > 2):
        return None
    # Two incidences of an interior edge must run in opposite directions.
    if len(np.unique(directed, axis=0)) != len(directed):
        return None
    edges = directed[indices[counts == 1]]
    successors = dict(map(tuple, edges))
    if len(successors) != len(edges) or set(successors) != set(successors.values()):
        return None
    rings = []
    while successors:
        start = current = next(iter(successors))
        ring = []
        while current in successors:
            ring.append(current)
            current = successors.pop(current)
        if current != start or len(ring) < 3:
            return None
        rings.append(np.array(ring))
    return rings


def patch_volume(points, faces, rings):
    if rings is None:
        return None
    center = points[faces[0,0]]
    p = points[faces] - center
    volume6 = np.einsum('ij,ij->', p[:,0], np.cross(p[:,1], p[:,2]))
    for ring in rings:
        boundary = points[ring] - center
        cross = np.cross(np.roll(boundary,-1,axis=0), boundary)
        volume6 += np.sum(cross, axis=0) @ boundary.mean(axis=0)
    return abs(volume6) / 6.0


def _unit(vector):
    vector = np.asarray(vector, float)
    if vector.shape != (3,) or not np.isfinite(vector).all() or np.linalg.norm(vector) < 1e-12:
        raise ValueError('section axis must be a finite non-zero vector of length 3')
    return vector / np.linalg.norm(vector)


def section_samples(rest, edges, axis):
    """Material points where bind-space planes cut the ROI edges."""
    direction = _unit(axis)
    coords = rest @ direction
    knots = np.quantile(coords[np.unique(edges)], [0.25,0.5,0.75])
    a, b = coords[edges[:,0]], coords[edges[:,1]]
    samples = []
    for level in knots:
        crosses = (a <= level) != (b <= level)
        if np.any(crosses):
            edges_at = edges[crosses]
            alpha = ((level-a[crosses])/(b[crosses]-a[crosses]))[:,None]
            area = section_area(rest, edges_at, alpha, direction)
            if area and area > 1e-14:
                samples.append((edges_at, alpha, area))
    return samples


def section_area(points, edges, alpha, axis):
    p = points[edges[:,0]] + alpha*(points[edges[:,1]] - points[edges[:,0]])
    if len(p)<3:
        return None
    if axis is None:
        # A bent wrist can rotate a healthy ring nearly edge-on to the forearm.
        # Fitting its own plane separates that rigid tilt from actual narrowing.
        _, _, vt = np.linalg.svd(p-p.mean(axis=0), full_matrices=False)
        axis = vt[-1]
    axis = _unit(axis)
    u = _unit(np.cross(axis, np.eye(3)[np.argmin(abs(axis))]))
    area = hull(np.column_stack((p@u, p@np.cross(axis,u))))
    return 0.0 if area is None else area


def _rigid_normals(rest, pose, normals):
    a = rest - rest.mean(axis=0)
    b = pose - pose.mean(axis=0)
    u, _, vt = np.linalg.svd(a.T @ b)
    if np.linalg.det(u @ vt) < 0:
        u[:,-1] *= -1
    return normals @ u @ vt


class MeshAudit:
    """Immutable bind-space reference; topology and bind units must match each pose."""

    def __init__(self, rest_xyz, faces, regions):
        self.rest = np.array(rest_xyz, np.float64, order='C', copy=True)
        if self.rest.ndim != 2 or self.rest.shape[1] != 3 or not np.isfinite(self.rest).all():
            raise ValueError('invalid bind positions')
        candidate = np.asarray(faces)
        if (candidate.ndim != 2 or candidate.shape[1] != 3 or not len(candidate)
                or not np.issubdtype(candidate.dtype, np.integer)
                or candidate.min() < 0 or candidate.max() >= len(self.rest)):
            raise ValueError('invalid triangle indices')
        self.faces = np.array(candidate, np.int32, order='C', copy=True)
        # UV/material splits frequently repeat identical bind positions. Shared
        # welded vertices imply topological adjacency for the contact test.
        _, representatives, inverse = np.unique(self.rest, axis=0, return_index=True, return_inverse=True)
        self.welded = np.ascontiguousarray(representatives[inverse[self.faces]], dtype=np.int32)
        self.rest_normals = triangle_normals(self.rest, self.faces)
        edges = self.faces[:,[0,1,1,2,2,0]].reshape(-1,2)
        self.edges = np.unique(np.sort(edges,axis=1), axis=0)
        self.rest_lengths = np.linalg.norm(np.diff(self.rest[self.edges],axis=1)[:,0],axis=1)
        valid = self.rest_lengths > 1e-12
        self.edges, self.rest_lengths = self.edges[valid], self.rest_lengths[valid]
        self.order = _morton_order(self.rest[self.faces].mean(axis=1))
        self.tolerance = max(float(np.max(np.ptp(self.rest,axis=0))) * 2e-7,1e-12)
        self.bind_hits = self._intersections(self.rest, self.rest_normals)
        self.regions = {}
        self.sections = {}
        for name, ids in regions.items():
            mask = np.zeros(len(self.rest), dtype=bool)
            ids = np.asarray(ids)
            if ids.dtype == bool:
                if ids.shape != mask.shape:
                    raise ValueError(f'{name}: invalid mask shape')
                mask[:] = ids
            else:
                if ids.size and (not np.issubdtype(ids.dtype,np.integer) or ids.min()<0 or ids.max()>=len(mask)):
                    raise ValueError(f'{name}: invalid region indices')
                mask[ids.astype(np.intp)] = True
            vertices = np.flatnonzero(mask)
            face_idx = np.flatnonzero(mask[self.faces].all(axis=1))
            edge_idx = np.flatnonzero(mask[self.edges].all(axis=1))
            # Use original indices for volume (a seam can split under deformation).
            patch = self.faces[face_idx]
            rings = caps_for_patch(patch)
            volume = patch_volume(self.rest, patch, rings)
            if volume is None or volume <= self.tolerance**3:
                method = 'convex-envelope-proxy'
                volume = hull(self.rest[vertices])
            else:
                method = 'boundary-capped-signed-volume'
            self.regions[name] = (vertices, face_idx, edge_idx, rings, method, volume)

    def _intersections(self, points, normals):
        norms = np.linalg.norm(normals,axis=1,keepdims=True)
        unit = np.divide(normals, norms, out=np.zeros_like(normals), where=norms>self.tolerance**2)
        return np.sort(_collisions(points[self.faces], unit, self.welded, self.order, self.tolerance))

    def measure(self, posed_xyz, reference_normals=None, sections=None):
        points = np.ascontiguousarray(posed_xyz, dtype=float)
        if points.shape != self.rest.shape or not np.isfinite(points).all():
            raise ValueError('pose must be finite and have the same vertex order and size as bind')
        normals = triangle_normals(points,self.faces)
        if reference_normals is not None:
            reference_normals = np.asarray(reference_normals, float)
            if reference_normals.shape != normals.shape or not np.isfinite(reference_normals).all():
                raise ValueError('reference_normals must be F x 3 transported bind normals')
        hits = self._intersections(points, normals)
        new_hits = np.setdiff1d(hits, self.bind_hits, assume_unique=True)
        def face_pairs(h):
            return np.column_stack(np.divmod(h,len(self.faces)))
        all_pairs, new_pairs = face_pairs(hits), face_pairs(new_hits)
        length = np.linalg.norm(np.diff(points[self.edges],axis=1)[:,0],axis=1)
        ratios = length / self.rest_lengths
        edge_heat = np.minimum(1.0, abs(np.log2(np.maximum(ratios,1e-12))))
        heat = np.zeros(len(points), dtype=np.float32)
        for k in (0,1):
            np.maximum.at(heat,self.edges[:,k],edge_heat)
        heat[self.faces[new_pairs].ravel()] = 1
        hit_face_ids = np.unique(new_pairs)
        rows = {}
        for name, (ids, fi, ei, rings, method, base) in self.regions.items():
            ref = reference_normals[fi] if reference_normals is not None else None
            if ref is None and len(fi):
                ref = _rigid_normals(self.rest[ids],points[ids],self.rest_normals[fi])
            flips = np.zeros(len(fi),bool)
            valid = np.zeros(len(fi),bool)
            if len(fi):
                valid = ((np.linalg.norm(normals[fi],axis=1)>self.tolerance**2)
                         & (np.linalg.norm(ref,axis=1)>self.tolerance**2))
                flips = valid & (np.einsum('ij,ij->i',normals[fi],ref) < 0)
                heat[self.faces[fi[flips]].ravel()] = 1
            vol = (patch_volume(points,self.faces[fi],rings) if method.startswith('boundary')
                   else hull(points[ids]))
            volume_ratio = float(vol/base) if vol is not None and base and base>self.tolerance**3 else None
            ring_ratios, axial_ratios = [], []
            if sections and name in sections and len(ei):
                rest_axis, pose_axis = sections[name]
                key = (name,tuple(_unit(rest_axis)))
                if key not in self.sections:
                    self.sections[key] = section_samples(self.rest,self.edges[ei],rest_axis)
                for edges, alpha, area in self.sections[key]:
                    moved = section_area(points, edges, alpha, None)
                    projected = section_area(points, edges, alpha, pose_axis)
                    ring_ratios.append(float(moved/area))
                    axial_ratios.append(float(projected/area))
            local_face = np.zeros(len(self.faces),bool)
            local_face[fi] = True
            affected = int(local_face[hit_face_ids].sum())
            rows[name] = dict(vertexCount=len(ids), triangleCount=len(fi), edgeCount=len(ei),
                volumeMethod=method, volumeRatio=volume_ratio,
                volumeLossPct=max(0.,100*(1-volume_ratio)) if volume_ratio is not None else None,
                edgeP01=float(np.percentile(ratios[ei],1)) if len(ei) else None,
                edgeP99=float(np.percentile(ratios[ei],99)) if len(ei) else None,
                edgeMin=float(ratios[ei].min()) if len(ei) else None,
                edgeMax=float(ratios[ei].max()) if len(ei) else None,
                normalReference='transported-face' if reference_normals is not None else 'region-rigid-fit',
                flippedFaces=int(flips.sum()), testedNormals=int(valid.sum()),
                flippedPct=float(100*flips.sum()/valid.sum()) if valid.any() else None,
                newIntersectingFaces=affected,
                newIntersectingFacePct=100*affected/len(fi) if len(fi) else None,
                degenerateFaces=int(np.sum(np.linalg.norm(normals[fi],axis=1)<=self.tolerance**2)),
                intersectingPairs=int(local_face[all_pairs].any(axis=1).sum()),
                newIntersectingPairs=int(local_face[new_pairs].any(axis=1).sum()),
                sectionValidCount=len(ring_ratios),
                sectionAreaMinRatio=min(ring_ratios,default=None),
                axialProjectedSectionMinRatio=min(axial_ratios,default=None))
        return rows, heat


def write_heatmap(path, posed_xyz, faces, heat, *, title='', axes=(0,1), depth_axis=2):
    """Orthographic painter raster, hottest visible face red, calm faces gray-blue."""
    from PIL import Image, ImageDraw
    points = np.asarray(posed_xyz)
    faces = np.asarray(faces)
    xy = points[:,axes].copy()
    if xy.shape[1] != 2 or np.max(np.ptp(xy,axis=0)) <= 0:
        raise ValueError('empty heatmap projection')
    xy[:,1] *= -1
    xy = (xy-(xy.max(axis=0)+xy.min(axis=0))/2) * (680 / np.max(np.ptp(xy, axis=0))) + [370,390]
    xy = np.rint(xy).astype(int)
    image = Image.new('RGB',(740,800),'#151b23')
    draw = ImageDraw.Draw(image)
    values = np.asarray(heat)[faces].max(axis=1)
    color_table = [tuple(np.interp(i/255,[0,.25,.65,1], channel).astype(int).item()
                         for channel in ([110,87,255,255],[133,170,183,48],[150,170,47,41]))
                   for i in range(256)]
    depth = points[faces,depth_axis].mean(axis=1)
    polygons = xy[faces].reshape(-1,6).tolist()
    colors = np.rint(np.clip(values,0,1)*255).astype(int)
    for i in np.argsort(depth,kind='stable'):
        draw.polygon(polygons[i],fill=color_table[colors[i]])
    draw.text((16,12),title or 'Surface strain and new intersections',fill='white')
    draw.text((16,766),'0 = bind edge length        red = 2x stretch / 0.5x compression, flip or new intersection',fill='white')
    image.save(path)
