"""plant analysis of a world sequence: windows dict name->[(a,b)] (frame idx), P dict -> list of plants"""
import numpy as np
def plants(P, WIN, ctr=None):
    ev = []
    for s in ('left', 'right'):
        for a, b in WIN.get(s + 'Hand', []): ev.append((a, b, s, P[s + 'Hand'][a:b + 1].mean(0)))
    ev.sort(key=lambda e: e[0]); return ev
