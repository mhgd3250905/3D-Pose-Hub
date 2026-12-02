import json, sys
x = json.load(open(sys.argv[1])); fr = x['frames']
a = {'cams': {'v0': {'p': x['cam'], 't': [0, 0.75, 0], 'f': 27.55}}, 'id': 't', 'name': 't', 'model': 'v3', 'fps': 120, 'count': len(fr), 'source': 't', 'phases': [], 'frames': fr}
json.dump(a, open(sys.argv[2], 'w'))
