import json, numpy as np
def proj(cam, X, W=720, H=720):
    P, T = np.array(cam['P']), np.array(cam['Tg']); f = (T - P) / np.linalg.norm(T - P); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
    v = np.array(X) - P; z = v @ f; t = np.tan(np.radians(cam['fov']) / 2)
    return ((v @ r) / z / t + 1) / 2 * W, (1 - (v @ u) / z / t) / 2 * H
def info(fn):
    d = json.load(open(fn)); return {i['name']: i for i in d['info']}
if __name__ == '__main__':
    I = info('i_off.json')
    for nm in ('f136-front', 'f201-front', 'f136-low', 'f136-back'):
        i = I[nm]; print(nm, {k: tuple(int(x) for x in proj(i['cam'], v)) for k, v in i['pts'].items()})
