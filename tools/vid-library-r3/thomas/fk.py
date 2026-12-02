"""Video clip library r3: minimal V5 forward kinematics for breaking anims (tools/vid-library-r3).
Same rule as the render page (tools/vid-library-r1/breaking/move-vid.js setFrame): pelvis.position = frame.p, every joint's local
quaternion = frame.q[joint] (missing = identity), all other bone positions = rest local offsets after the page's re-parenting
(rest.json = __T.rest() of tools/vid-library-r3/breaking/move-vid-r3.js), root matrix = identity (checked)."""
import json, os
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
REST = json.load(open(os.path.join(HERE, 'rest.json'), encoding='utf-8'))
JOINTS = list(REST['bones'].keys())


def qmul(a, b):
    x1, y1, z1, w1 = a; x2, y2, z2, w2 = b
    return np.array([w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2, w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2,
                     w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2, w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2])


def qinv(q):
    return np.array([-q[0], -q[1], -q[2], q[3]]) / np.dot(q, q)


def qnorm(q):
    q = np.asarray(q, float); return q / np.linalg.norm(q)


def qrot(q, v):
    u = np.array(q[:3]); w = q[3]
    v = np.asarray(v, float)
    return v + 2 * np.cross(u, np.cross(u, v) + w * v)


def qaxis(axis, ang):
    a = np.asarray(axis, float); a = a / np.linalg.norm(a)
    return np.array([*(a * np.sin(ang / 2)), np.cos(ang / 2)])


def qbetween(u, v):
    u = np.asarray(u, float) / np.linalg.norm(u); v = np.asarray(v, float) / np.linalg.norm(v)
    c = np.dot(u, v)
    if c < -0.999999:
        ax = np.cross(u, [1, 0, 0]);
        if np.linalg.norm(ax) < 1e-6: ax = np.cross(u, [0, 1, 0])
        return qaxis(ax, np.pi)
    ax = np.cross(u, v)
    return qnorm([*ax, 1 + c])


def slerp(a, b, t):
    a = qnorm(a); b = qnorm(b)
    d = np.dot(a, b)
    if d < 0: b = -b; d = -d
    if d > 0.9995: return qnorm(a + t * (b - a))
    th = np.arccos(d)
    return (np.sin((1 - t) * th) * a + np.sin(t * th) * b) / np.sin(th)


def fk(frame):
    """world {joint: (pos, rot)} of one anim frame dict {p, q}."""
    W = {}
    for j in JOINTS:
        par = REST['bones'][j]['parent']
        q = qnorm(frame['q'].get(j, [0, 0, 0, 1]))
        if par is None:
            W[j] = (np.array(frame['p'], float), q)
        else:
            pp, pr = W[par]
            W[j] = (pp + qrot(pr, REST['bones'][j]['pos']), qmul(pr, q))
    return W


FOOT_PTS = {k: np.array(v) for k, v in json.load(open(os.path.join(HERE, 'foot-points.json'))).items()}


def sole_min(W, side):
    """lowest foot-region vertex y (rigid foot model; side 'left' / 'right')."""
    p, r = W[side + 'Foot']
    pts = FOOT_PTS['footL' if side == 'left' else 'footR']
    u = np.array(r[:3]); w = r[3]
    rot = pts + 2 * np.cross(u, np.cross(u, pts) + w * pts)
    return float((rot[:, 1] + p[1]).min())
