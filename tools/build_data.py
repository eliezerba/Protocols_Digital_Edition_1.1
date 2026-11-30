#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Build the data layer of the comparison site from the prepared witnesses (protocols-prep/output/*.json).

Pipeline:  prep JSON -> tokens -> word-level alignment (anchors + difflib + similarity pairing)
           -> paragraph relations -> groups (connected components) -> protocol links -> data.js

Everything here is deterministic.  Parameters are collected in PARAMS and written into data.js (meta).
Layer: TEXT layer only (B2, B3, SH).  No De Michelis material is used.
"""
import json, re, sys, os, csv, difflib, collections, hashlib, datetime, itertools

PREP = sys.argv[1] if len(sys.argv) > 1 else '../protocols-prep/output'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'assets/data.js'
PARAMS = {
    'anchor_k': 4,                 # unique k-word anchors for the global alignment
    'edge_min_tokens': 3,          # paragraph relation: min aligned words ...
    'edge_min_share': 0.30,        # ... and share of the smaller/larger paragraph (max of the two shares)
    'pair_min_ratio': 0.55,        # similarity needed to pair two different words inside a replaced block
    'spelling_ratio': 0.75,        # pairs at/above this similarity = 's' (spelling/morphology), below = 'l' (lexical)
    'moved_min_words': 6,          # second pass: min length of an equal stretch to count as a moved passage ('v')
    'nw_max_block': 60,            # replaced blocks larger than this on either side are not paired word by word
}
WIT = ['B2', 'B3', 'SH']
ESC = re.compile(r'[\\*\[\]]')
WORD = re.compile(r'\w', re.U)

def load(w): return json.load(open(f'{PREP}/{w}.json', encoding='utf-8'))
D = {w: load(w) for w in WIT}

# ---------------------------------------------------------------- tokens
S, N, F = [], [], []          # surface, normalized, flags (global token store)
NT = {}                       # gid -> [note ids]  (asterisk marker attached to the token before it)
NOTES = {}
PARS = []                     # paragraph records
UNITS = []                    # unit records
REG = {}                      # region name -> (g0, g1)
IT, CO, LA, SPB, ISW, UNR, BO = 1, 2, 4, 8, 16, 32, 64

def tokens_of(par, spans):
    dt, nt = par['diplomatic_text'], par['normalized_text']
    ital = [(s['start'], s['end']) for s in spans if s['type'] == 'italic']
    comp = [(s['start'], s['end']) for s in spans if s['type'] == 'completion']
    unr = [(s['start'], s['end']) for s in spans if s['type'] == 'completion_unreadable']
    lat = [(s['start'], s['end']) for s in spans if s['type'] == 'latin']
    bold = [(s['start'], s['end']) for s in spans if s['type'] == 'bold']
    mk = [(s['start'], s['end'], s.get('note_id')) for s in spans if s['type'] == 'asterisk_marker']
    def ov(rs, a, b): return any(a < e and s < b for s, e in rs)
    out = []; prev_end = None; pending_notes = []
    for ns, ne, ds, de in par['normalized_tokens']:
        m = next((x for x in mk if ds < x[1] and x[0] < de), None)
        if m:                                   # asterisk marker: attach to previous token, drop from stream
            if m[2]:
                if out: out[-1][4].append(m[2])
                else: pending_notes.append(m[2])
            prev_end = de
            continue
        norm = nt[ns:ne]; surf = ESC.sub('', dt[ds:de])
        if not surf: continue
        fl = 0
        if ov(ital, ds, de): fl |= IT
        if ov(comp, ds, de): fl |= CO
        if ov(unr, ds, de): fl |= UNR | CO
        if ov(lat, ds, de): fl |= LA
        if ov(bold, ds, de): fl |= BO
        if WORD.search(norm): fl |= ISW
        if prev_end is not None and re.search(r'\s', dt[prev_end:ds]): fl |= SPB
        out.append([surf, norm if fl & ISW else '', fl, ds, list(pending_notes)])
        pending_notes = []
        prev_end = de
    return out

NOTES_BY_PAR = {w: collections.defaultdict(list) for w in WIT}
for _w in WIT:
    for _n in D[_w]['notes']:
        NOTES_BY_PAR[_w][_n['marker_paragraph_id']].append(_n)

def add_paragraphs(w, unit, pars, spans_by):
    g_start = len(S)
    p_first = len(PARS)
    for par in pars:
        toks = tokens_of(par, spans_by.get(par['id'], []))
        for n in sorted(NOTES_BY_PAR[w].get(par['id'], []), key=lambda n: n['marker_offset']):
            cand = [t for t in toks if t[3] < n['marker_offset']]
            tgt = cand[-1] if cand else (toks[0] if toks else None)
            if tgt is not None: tgt[4].append(n['id'])
        g0 = len(S)
        for surf, norm, fl, _ds, notes in toks:
            if notes: NT[len(S)] = notes
            S.append(surf); N.append(norm); F.append(fl)
        PARS.append({'id': par['id'], 'w': w, 'u': len(UNITS), 'k': par['index'], 'g0': g0, 'g1': len(S),
                     'pg': par['page_start'], 'pe': par['page_end'], 'ln': par['line_start'],
                     'c': par.get('boundary_confidence', ''), 'nw': sum(1 for i in range(g0, len(S)) if F[i] & ISW)})
    return g_start, len(S), p_first, len(PARS)

for w in WIT:
    d = D[w]
    spans_by = collections.defaultdict(list)
    for s in d['spans']: spans_by[s['paragraph_id']].append(s)
    byu = collections.defaultdict(list)
    for p in d['paragraphs']:
        if p['role'] == 'body': byu[p['unit_id']].append(p)
    for u in d['units']:
        if u['type'] == 'protocol':
            g0, g1, p0, p1 = add_paragraphs(w, u, byu[u['id']], spans_by)
            UNITS.append({'id': u['id'], 'w': w, 'type': 'protocol', 'label': u['printed_label'],
                          'canon': u['canonical_label'] if u['canonical_label'] not in (None, '') else None,
                          'seq': u['sequence_no'], 'pg': u['page_start'], 'pe': u['page_end'],
                          'g0': g0, 'g1': g1, 'p0': p0, 'p1': p1,
                          'nw': sum(1 for i in range(g0, g1) if F[i] & ISW)})
    # region of all protocol tokens of this witness
    us = [x for x in UNITS if x['w'] == w and x['type'] == 'protocol']
    REG[w + 'P'] = (us[0]['g0'], us[-1]['g1'])
# intro texts (paratext)
INTRO = {'B2N': ('B2', 'B2-X04'), 'B3N': ('B3', 'B3-X04'), 'SHI1': ('SH', 'SH-X02'), 'SHI2': ('SH', 'SH-X03')}
for key, (w, uid) in INTRO.items():
    d = D[w]; u = next(x for x in d['units'] if x['id'] == uid)
    spans_by = collections.defaultdict(list)
    for s in d['spans']: spans_by[s['paragraph_id']].append(s)
    pars = [p for p in d['paragraphs'] if p['unit_id'] == uid and p['role'] == 'body']
    g0, g1, p0, p1 = add_paragraphs(w, u, pars, spans_by)
    UNITS.append({'id': uid, 'w': w, 'type': 'intro', 'key': key, 'label': u['printed_label'], 'canon': None,
                  'seq': 0, 'pg': u['page_start'], 'pe': u['page_end'], 'g0': g0, 'g1': g1, 'p0': p0, 'p1': p1,
                  'nw': sum(1 for i in range(g0, g1) if F[i] & ISW)})
    REG[key] = (g0, g1)
# notes
for w in WIT:
    for n in D[w]['notes']:
        body = re.sub(r'^\\*\*\)\s*|^\*+\)\s*', '', n['clean_text']).strip() if n.get('clean_text') else n['body_text']
        NOTES[n['id']] = {'w': w, 'pg': n['page'], 'text': body}
print('tokens', len(S), 'paragraphs', len(PARS), 'units', len(UNITS), 'notes', len(NOTES))

# ---------------------------------------------------------------- alignment engine
def lis(pairs):
    # longest increasing subsequence on second coordinate (pairs sorted by first)
    import bisect
    tails, idx, prev = [], [], [-1] * len(pairs)
    for i, (_, b) in enumerate(pairs):
        j = bisect.bisect_left([pairs[t][1] for t in tails], b)
        if j == len(tails): tails.append(i)
        else: tails[j] = i
        prev[i] = tails[j - 1] if j > 0 else -1
    k = tails[-1] if tails else -1; seq = []
    while k != -1: seq.append(pairs[k]); k = prev[k]
    return seq[::-1]

def align(a, b, k=PARAMS['anchor_k']):
    """Word-level alignment; returns difflib-style opcodes (tag,i1,i2,j1,j2)."""
    def grams(x):
        d = {}
        for i in range(len(x) - k + 1): d.setdefault(tuple(x[i:i + k]), []).append(i)
        return d
    ga, gb = grams(a), grams(b)
    cand = sorted((ga[g][0], gb[g][0]) for g in ga if len(ga[g]) == 1 and g in gb and len(gb[g]) == 1)
    chain = lis(cand)
    ops = []; i0 = j0 = 0
    def gap(i1, i2, j1, j2):
        if i1 == i2 and j1 == j2: return
        if i1 == i2: ops.append(('insert', i1, i1, j1, j2)); return
        if j1 == j2: ops.append(('delete', i1, i2, j1, j1)); return
        sm = difflib.SequenceMatcher(None, a[i1:i2], b[j1:j2], autojunk=False)
        for tag, x1, x2, y1, y2 in sm.get_opcodes(): ops.append((tag, i1 + x1, i1 + x2, j1 + y1, j1 + y2))
    ci = 0
    while ci < len(chain):
        ai, bj = chain[ci]
        # extend the anchor run to the right as far as consecutive anchors are on the same diagonal
        cj = ci
        while cj + 1 < len(chain) and chain[cj + 1] == (chain[cj][0] + 1, chain[cj][1] + 1): cj += 1
        ei, ej = chain[cj][0] + k, chain[cj][1] + k
        # extend left/right over equal words
        while ai > i0 and bj > j0 and a[ai - 1] == b[bj - 1]: ai -= 1; bj -= 1
        while ei < len(a) and ej < len(b) and a[ei] == b[ej]: ei += 1; ej += 1
        if ai < i0 or bj < j0: ci = cj + 1; continue
        gap(i0, ai, j0, bj)
        ops.append(('equal', ai, ei, bj, ej)); i0, j0 = ei, ej
        ci = cj + 1
        while ci < len(chain) and (chain[ci][0] < i0 or chain[ci][1] < j0): ci += 1
    gap(i0, len(a), j0, len(b))
    return ops

def lev_ratio(x, y): return difflib.SequenceMatcher(None, x, y, autojunk=False).ratio()

def pair_block(xs, ys):
    """Needleman-Wunsch on a replaced block: pair words by similarity (>= pair_min_ratio). Returns list of (i,j) pairs."""
    n, m = len(xs), len(ys)
    if n > PARAMS['nw_max_block'] or m > PARAMS['nw_max_block']: return []
    R = [[lev_ratio(xs[i], ys[j]) for j in range(m)] for i in range(n)]
    sc = [[0.0] * (m + 1) for _ in range(n + 1)]
    bk = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n - 1, -1, -1):
        for j in range(m - 1, -1, -1):
            best, mv = sc[i + 1][j], 1
            if sc[i][j + 1] > best: best, mv = sc[i][j + 1], 2
            if R[i][j] >= PARAMS['pair_min_ratio'] and sc[i + 1][j + 1] + R[i][j] > best:
                best, mv = sc[i + 1][j + 1] + R[i][j], 3
            sc[i][j] = best; bk[i][j] = mv
    i = j = 0; out = []
    while i < n and j < m:
        if bk[i][j] == 3: out.append((i, j)); i += 1; j += 1
        elif bk[i][j] == 1: i += 1
        else: j += 1
    return out

def stream_tokens(parts):
    """parts: list of (g0,g1) token ranges in stream order -> list of global ids of WORD tokens"""
    return [g for g0, g1 in parts for g in range(g0, g1) if F[g] & ISW]

def classify_equal(ga, gb):
    if S[ga] == S[gb]: return 'e'
    if S[ga].lower() == S[gb].lower(): return 'k'
    return 'o'

def build_pair(nameA, nameB, partsA, partsB):
    """Align two streams; return pair map dict with arrays over the regions REG[nameA], REG[nameB]."""
    A = stream_tokens(partsA); B = stream_tokens(partsB)
    a = [N[g] for g in A]; b = [N[g] for g in B]
    ops = align(a, b)
    pa, pb = {}, {}          # gid -> (partner gid, type)
    blocks = []              # change records
    def setpair(ga, gb, t):
        pa[ga] = (gb, t); pb[gb] = (ga, t)
    for tag, i1, i2, j1, j2 in ops:
        if tag == 'equal':
            for x, y in zip(range(i1, i2), range(j1, j2)): setpair(A[x], B[y], classify_equal(A[x], B[y]))
        elif tag == 'replace':
            xs, ys = a[i1:i2], b[j1:j2]
            if sorted(xs) == sorted(ys) and len(xs) > 1:                       # reordering inside the block
                used = set()
                for x, wx in enumerate(xs):
                    for y, wy in enumerate(ys):
                        if y not in used and wy == wx: used.add(y); setpair(A[i1 + x], B[j1 + y], 'm'); break
                continue
            prs = pair_block(xs, ys) if (i2 - i1 != j2 - j1 or True) else []
            pairedA = set(); pairedB = set()
            for x, y in prs:
                r = lev_ratio(xs[x], ys[y])
                setpair(A[i1 + x], B[j1 + y], 's' if r >= PARAMS['spelling_ratio'] else 'l')
                pairedA.add(x); pairedB.add(y)
            if not prs and (i2 - i1) == (j2 - j1) and (i2 - i1) <= 3:           # short equal-length block: positional lexical pairs
                for x in range(i2 - i1): setpair(A[i1 + x], B[j1 + x], 'l'); pairedA.add(x); pairedB.add(x)
            for x in range(i2 - i1):
                if x not in pairedA: pa[A[i1 + x]] = (-1, 'r' if (j2 - j1) else 'd')
            for y in range(j2 - j1):
                if y not in pairedB: pb[B[j1 + y]] = (-1, 'r' if (i2 - i1) else 'i')
        elif tag == 'delete':
            for x in range(i1, i2): pa[A[x]] = (-1, 'd')
        elif tag == 'insert':
            for y in range(j1, j2): pb[B[y]] = (-1, 'i')
    # second pass: passages that were MOVED (not reachable by the monotone first pass).  Unpaired words of both
    # streams are re-aligned with 3-word anchors; only equal stretches of >= 6 words count (type 'v').
    freeA = [g for g in A if pa.get(g, (-1,))[0] < 0]; freeB = [g for g in B if pb.get(g, (-1,))[0] < 0]
    if freeA and freeB:
        a2 = [N[g] for g in freeA]; b2 = [N[g] for g in freeB]
        for tag, i1, i2, j1, j2 in align(a2, b2, k=3):
            if tag == 'equal' and i2 - i1 >= PARAMS['moved_min_words']:
                for x, y in zip(range(i1, i2), range(j1, j2)): setpair(freeA[x], freeB[y], 'v')
    # punctuation: compare runs between aligned neighbours
    def punct_status(parts, mine, other, other_parts_words):
        types = {}
        for g0, g1 in parts:
            run = []; prev_w = None
            def flush(next_w):
                if not run: return
                ok = False
                if prev_w is not None and next_w is not None and prev_w in mine and next_w in mine:
                    pw, nw = mine[prev_w][0], mine[next_w][0]
                    if pw >= 0 and nw >= 0 and mine[prev_w][1] in 'ekos' and mine[next_w][1] in 'ekos':
                        # runs between pw and nw in other witness
                        orun = [S[x] for x in range(pw + 1, nw) if not (F[x] & ISW)] if nw > pw else None
                        if orun is not None and nw - pw - 1 == len(orun):
                            ok = True; same = (orun == [S[x] for x in run])
                            for x in run: types[x] = '.' if same else 'p'
                if not ok:
                    for x in run: types[x] = 'x'
            for g in range(g0, g1):
                if F[g] & ISW:
                    flush(g); run = []; prev_w = g
                else: run.append(g)
            flush(None)
        return types
    ptA = punct_status(partsA, pa, pb, None); ptB = punct_status(partsB, pb, pa, None)
    # p-status for the other side must agree: if a run differs on one side mark both sides 'p' (handled symmetric by construction)
    return {'A': nameA, 'B': nameB, 'pa': pa, 'pb': pb, 'ptA': ptA, 'ptB': ptB, 'nA': len(A), 'nB': len(B),
            'eq': sum(1 for v in pa.values() if v[1] in 'eko'), 'moved': sum(1 for v in pa.values() if v[1] == 'v')}

# ---- streams in canonical order
def proto_parts(w):
    us = [u for u in UNITS if u['w'] == w and u['type'] == 'protocol']
    if w == 'B3': us = sorted(us, key=lambda u: int(u['canon']))
    elif w == 'B2': us = sorted(us, key=lambda u: u['seq'])
    return us
STREAM = {w: proto_parts(w) for w in WIT}
PAIRS = {}
for x, y in [('B2', 'B3'), ('B2', 'SH'), ('B3', 'SH')]:
    PAIRS[x + '|' + y] = build_pair(x + 'P', y + 'P', [(u['g0'], u['g1']) for u in STREAM[x]], [(u['g0'], u['g1']) for u in STREAM[y]])
    print(x, y, 'aligned equal words', PAIRS[x + '|' + y]['eq'], 'moved', PAIRS[x + '|' + y]['moved'], 'of', PAIRS[x + '|' + y]['nA'], PAIRS[x + '|' + y]['nB'])
ISTREAMS = ['B2N', 'B3N', 'SHI1', 'SHI2']
IPAIRS = {}
for x, y in itertools.combinations(ISTREAMS, 2):
    IPAIRS[x + '|' + y] = build_pair(x, y, [REG[x]], [REG[y]])
    print(x, y, 'aligned equal words', IPAIRS[x + '|' + y]['eq'], 'of', IPAIRS[x + '|' + y]['nA'], IPAIRS[x + '|' + y]['nB'])

# ---------------------------------------------------------------- paragraph relations
TOKPAR = {}                                   # gid -> paragraph index
for i, p in enumerate(PARS):
    for g in range(p['g0'], p['g1']): TOKPAR[g] = i

def relations(pair, moved=False):
    """Edges between paragraphs of the two streams from aligned word pairs.
    Groups are built from non-moved pairs only; moved passages ('v') give separate edges of kind 'moved'."""
    cnt = collections.Counter()
    for ga, (gb, t) in pair['pa'].items():
        if gb >= 0 and ((t == 'v') if moved else (t in 'ekosl')): cnt[(TOKPAR[ga], TOKPAR[gb])] += 1
    edges = []
    for (ia, ib), c in cnt.items():
        la, lb = PARS[ia]['nw'], PARS[ib]['nw']
        if moved:
            if c >= PARAMS['moved_min_words']: edges.append((ia, ib, c))
        elif c >= PARAMS['edge_min_tokens'] and max(c / max(la, 1), c / max(lb, 1)) >= PARAMS['edge_min_share']:
            edges.append((ia, ib, c))
    return edges

EDGES = {k: relations(v) for k, v in PAIRS.items()}
IEDGES = {k: relations(v) for k, v in IPAIRS.items()}

def edge_kinds(edges):
    da, db = collections.Counter(), collections.Counter()
    for ia, ib, _ in edges: da[ia] += 1; db[ib] += 1
    out = []
    for ia, ib, c in edges:
        ka = 'same' if da[ia] == 1 and db[ib] == 1 else 'split' if da[ia] > 1 and db[ib] == 1 else 'merge' if da[ia] == 1 and db[ib] > 1 else 'regroup'
        out.append([ia, ib, c, ka])
    return out
EK = {k: edge_kinds(v) for k, v in EDGES.items()}
for k, v in PAIRS.items():
    EK[k] += [[ia, ib, c, 'moved'] for ia, ib, c in relations(v, moved=True)]
IEK = {k: edge_kinds(v) for k, v in IEDGES.items()}

# ---------------------------------------------------------------- groups (3-way connected components over protocol paragraphs)
pp = [i for i, p in enumerate(PARS) if UNITS[p['u']]['type'] == 'protocol']
parent = {i: i for i in pp}
def find(x):
    while parent[x] != x: parent[x] = parent[parent[x]]; x = parent[x]
    return x
for k in EDGES:
    for ia, ib, c in EDGES[k]:
        ra, rb = find(ia), find(ib)
        if ra != rb: parent[ra] = rb
comp = collections.defaultdict(list)
for i in pp: comp[find(i)].append(i)
GROUPS = []
for members in comp.values():
    byw = {w: sorted([i for i in members if PARS[i]['w'] == w]) for w in WIT}
    GROUPS.append(byw)
# order groups by B2 position (pivot); groups without B2 inherit the previous group's position
def pos(w, i): return i                       # paragraph indices are in printed order per witness
def key_for(g, w):
    return min(g[w]) if g[w] else None
# pivot order = B2 order; groups without B2 paragraphs are placed right after the group of the nearest preceding
# paragraph (same witness) that belongs to a group with a B2 paragraph
pg_group = {}
for g in GROUPS:
    for w in WIT:
        for i in g[w]: pg_group[i] = g
keyed = []
for g in GROUPS:
    if g['B2']: keyed.append((float(min(g['B2'])), g))
    else:
        w = 'SH' if g['SH'] else 'B3'; j = min(g[w]) - 1; key = -1.0
        while j >= 0 and PARS[j]['w'] == w and UNITS[PARS[j]['u']]['type'] == 'protocol':
            gg = pg_group.get(j)
            if gg is not None and gg['B2']: key = min(gg['B2']) + 0.5; break
            j -= 1
        keyed.append((key, g))
keyed.sort(key=lambda x: x[0])
GROUPS = [g for _, g in keyed]
print('groups', len(GROUPS), collections.Counter((len(g['B2']), len(g['B3']), len(g['SH'])) for g in GROUPS).most_common(12))

# ---------------------------------------------------------------- protocol links (aligned words per protocol pair)
def protocol_links(pair):
    cnt = collections.Counter()
    for ga, (gb, t) in pair['pa'].items():
        if gb >= 0 and t in 'ekoslv': cnt[(PARS[TOKPAR[ga]]['u'], PARS[TOKPAR[gb]]['u'])] += 1
    return [[a, b, c] for (a, b), c in sorted(cnt.items())]
PLINKS = {k: protocol_links(v) for k, v in PAIRS.items()}

# ---------------------------------------------------------------- serialise pair maps
def region_arrays(pair, side):
    nm = pair['A'] if side == 'A' else pair['B']
    g0, g1 = REG[nm]
    pm = pair['pa'] if side == 'A' else pair['pb']
    pt = pair['ptA'] if side == 'A' else pair['ptB']
    partners, types = [], []
    for g in range(g0, g1):
        if F[g] & ISW:
            p, t = pm.get(g, (-1, 'd' if side == 'A' else 'i'))
            partners.append(p); types.append(t)
        else:
            partners.append(-1); types.append(pt.get(g, 'x'))
    return {'g0': g0, 'p': partners, 't': ''.join(types)}
def pack_pair(pair):
    return {'A': pair['A'], 'B': pair['B'], 'a': region_arrays(pair, 'A'), 'b': region_arrays(pair, 'B'), 'eq': pair['eq'], 'moved': pair['moved'], 'nA': pair['nA'], 'nB': pair['nB']}
PM = {k: pack_pair(v) for k, v in PAIRS.items()}
IPM = {k: pack_pair(v) for k, v in IPAIRS.items()}

# ---------------------------------------------------------------- statistics per protocol pair (for similarity map and change summary)
def type_counts(pair, side, g0, g1):
    pm = pair['pa'] if side == 'A' else pair['pb']
    c = collections.Counter()
    for g in range(g0, g1):
        if F[g] & ISW: c[pm.get(g, (-1, 'd' if side == 'A' else 'i'))[1]] += 1
    return dict(c)
STATS = {}
for k, pair in PAIRS.items():
    x, y = k.split('|')
    STATS[k] = []
    for ui, u in enumerate(UNITS):
        if u['type'] == 'protocol' and u['w'] == x:
            STATS[k].append([ui, type_counts(pair, 'A', u['g0'], u['g1'])])
    for ui, u in enumerate(UNITS):
        if u['type'] == 'protocol' and u['w'] == y:
            STATS[k].append([ui, type_counts(pair, 'B', u['g0'], u['g1'])])

# ---------------------------------------------------------------- review data
def read_csv(path):
    return list(csv.DictReader(open(path, encoding='utf-8-sig')))
REV = {'para': read_csv(f'{PREP}/review/paragraph_boundaries_review.csv'), 'hyph': read_csv(f'{PREP}/review/hyphen_joins_review.csv')}
keep_p = ['witness', 'unit_id', 'printed_label', 'canonical_label', 'paragraph_id', 'page', 'line', 'text_before', 'text_after', 'evidence', 'confidence', 'issue', 'other_witness', 'other_line', 'other_context']
keep_h = ['witness', 'container_id', 'line_a', 'line_b', 'line_a_text', 'line_b_text', 'reading_joined', 'reading_hyphenated', 'chosen', 'rule']
REV['para'] = [{k: r.get(k, '') for k in keep_p} for r in REV['para']]
REV['hyph'] = [{k: r.get(k, '') for k in keep_h} for r in REV['hyph']]

meta = {'build': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d'), 'params': PARAMS,
        'sources': {w: {'file': D[w]['meta']['source_filename'], 'sha256': D[w]['meta']['sha256'],
                        'prep_build': D[w]['meta']['build_version'] + ' ' + D[w]['meta']['build_date']} for w in WIT},
        'tokens': len(S), 'paragraphs': len(PARS), 'groups': len(GROUPS),
        'aligned_equal_words': {k: v['eq'] for k, v in PAIRS.items()}, 'moved_words': {k: v['moved'] for k, v in PAIRS.items()}, 'stream_words': {k: [v['nA'], v['nB']] for k, v in PAIRS.items()}}
DATA = {'meta': meta, 'S': S, 'N': N, 'F': F, 'NT': {str(k): v for k, v in NT.items()}, 'NOTES': NOTES,
        'P': PARS, 'U': UNITS, 'REG': REG, 'PM': PM, 'IPM': IPM, 'EK': EK, 'IEK': IEK, 'G': [[g['B2'], g['B3'], g['SH']] for g in GROUPS],
        'PL': PLINKS, 'ST': STATS, 'REV': REV}
js = 'window.DATA=' + json.dumps(DATA, ensure_ascii=False, separators=(',', ':')) + ';'
open(OUT, 'w', encoding='utf-8').write(js)
print('data.js bytes', len(js.encode('utf-8')))
