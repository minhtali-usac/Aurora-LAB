"""Sinh assets/data/elements.js (99 nguyên tố, H đến Es) từ NIST Handbook of Basic Atomic Spectroscopic Data.

    python tools/build-elements.py đường-dẫn/eBookBASD.zip

Tệp zip tải ở http://physics.nist.gov/PhysRefData/Handbook/download.htm (không lưu trong kho mã).
Mỗi nguyên tố lấy: cấu hình và số hạng cơ bản, năng lượng ion hóa, các vạch khả kiến của nguyên tử trung hòa
(bảng "Strong Lines"), và một sơ đồ mức rút gọn dựng từ bảng "Persistent Lines" + "Energy Levels".
Các mức J của cùng một số hạng được gộp khi tách nhau dưới 0,15 eV.
"""
import html, json, re, sys, zipfile

SYM = ("H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh "
       "Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr "
       "Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es").split()
EV = 8065.544          # cm^-1 trong 1 eV
HC = 1239.84198        # eV.nm
MERGE = 0.15           # eV
MAX_TR, MAX_LV = 10, 9
CLOSED = {'He': 2, 'Ne': 10, 'Ar': 18, 'Kr': 36, 'Xe': 54, 'Rn': 86}
ONE_ELECTRON = set('Li Na K Rb Cs Fr B Al Ga In Tl Cu Ag Au'.split())
SUP, SUB = str.maketrans('0123456789+-', '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻'), str.maketrans('0123456789', '₀₁₂₃₄₅₆₇₈₉')

z = zipfile.ZipFile(sys.argv[1])


def raw(name):
    s = z.read(name).decode('latin1').replace('\r', '')
    return s[s.rfind('<pre>'):]


def text(s):
    s = re.sub(r'(?i)<sup>\s*</sup>|<sub>\s*</sub>', ' ', s)
    s = re.sub(r'(?i)<sup>(.*?)</sup>', lambda m: m[1].translate(SUP), s)
    s = re.sub(r'(?i)<sub>(.*?)</sub>', lambda m: m[1].translate(SUB), s)
    s = html.unescape(re.sub('<[^>]+>', '', s)).replace('\xa0', ' ')
    # phân số viết bằng chỉ số trên/dưới: ³/₂ → 3/2
    return re.sub(r'([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/([₀₁₂₃₄₅₆₇₈₉]+)', lambda m: plain(m[1]) + '/' + plain(m[2]), s)


def plain(s):
    return s.translate(str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉', '01234567890123456789'))


def shells(cfg):
    """Cấu hình đầy đủ → [(n, l, số electron)]"""
    return [(int(a), b, int(plain(c)) if c else 1) for a, b, c in re.findall(r'(\d)([spdf])([⁰¹²³⁴⁵⁶⁷⁸⁹]*)', cfg)]


def shorten(cfg, Z):
    """[Xe]4f¹⁴5d¹⁰6s²: tìm khí hiếm lớn nhất có đủ mọi phân lớp nằm trong cấu hình"""
    sh = shells(cfg)
    full = {'He': '1s'}
    for a, b, add in (('He', 'Ne', '2s 2p'), ('Ne', 'Ar', '3s 3p'), ('Ar', 'Kr', '3d 4s 4p'), ('Kr', 'Xe', '4d 5s 5p'), ('Xe', 'Rn', '4f 5d 6s 6p')):
        full[b] = full[a] + ' ' + add
    cap, best = {'s': 2, 'p': 6, 'd': 10, 'f': 14}, None
    for g, o in full.items():
        if CLOSED[g] < Z and all((int(x[0]), x[1], cap[x[1]]) in sh for x in o.split()):
            best = g
    drop = full[best].split() if best else []
    out = [s for s in sh if f'{s[0]}{s[1]}' not in drop]
    return (f'[{best}]' if best else '') + ''.join(f'{n}{l}{str(e).translate(SUP) if e > 1 else ""}' for n, l, e in sorted(out, key=lambda q: (q[0], 'spdf'.index(q[1]))))


def levels(base):
    out = []
    for ln in raw(base + 'table5.htm').split('\n'):
        t = text(ln).rstrip()
        m = re.search(r'^(.*?)\s+(\d+(?:/2)?)\s+\[?(\d+\.\d+)\]?\s+[A-Z]\S*\s*$', t)
        if not m or 'Limit' in t:
            continue
        if t[0] == ' ':      # mức đã đo được nhưng chưa xác định cấu hình và số hạng
            out.append({'cfg': '', 'term': '', 'J': m[2], 'cm': float(m[3])})
            continue
        head, TERM = m[1].strip(), r'(?:[a-z]\s?)?[⁰¹²³⁴⁵⁶⁷⁸⁹]+[A-Z]°?[₀-₉\d]?|\([\d/]+,[\d/]+\)°?|²?\[[\d/]+\]°?|°'
        k = re.match(r'^(.*?)(?:\s+|(?<=[spdf)]))(' + TERM + r')$', head)
        cfg, term = (k[1], k[2]) if k else (head, '')
        term = re.sub(r'^([a-z])(?=\S)', r'\1 ', term)
        term = re.sub(r'^([a-z])\s+', r'\1 ', term).strip()
        term = '' if term == '°' else re.sub(r'²(\[)', r'\1', term)
        out.append({'cfg': cfg.strip(), 'term': term, 'J': m[2], 'cm': float(m[3])})
    return out


def lines3(base):
    out = []
    for ln in raw(base + 'table3.htm').split('\n'):
        m = re.match(r'^\s*(\d+)?[\sa-zA-Z,*:]*?\s(\d{3,6}\.\d+)\s+(.*)$', ' ' + text(ln))
        if not m:
            continue
        e = re.search(r'\[?(\d+\.\d+)\]?\s*-\s*\[?(\d+\.\d+)\]?', m[3])
        if not e:
            continue
        a = re.match(r'(\d*\.?\d+(?:[eE][-+]?\d+)?)\s', m[3][:e.start()] + ' ')
        out.append({'nm': float(m[2]) / 10, 'I': int(m[1] or 1), 'A': float(a[1]) if a else None, 'lo': float(e[1]), 'up': float(e[2])})
    return out


def visible(base, sym):
    """Vạch 380–780 nm của nguyên tử trung hòa trong bảng Strong Lines"""
    t, best = text(z.read(base + 'table2.htm').decode('latin1').replace('\r', '')).split('Air', 1)[-1], {}
    for ln in t.split('\n'):
        m = re.match(r'^\s*(\d+)?[\sa-zA-Z,*:]*?\s(\d{4,6}\.\d+)\s+' + sym + r' I\s', ' ' + ln + ' ')
        if m and 3800 <= float(m[2]) <= 7800:
            nm = round(float(m[2]) / 10, 1)
            best[nm] = max(best.get(nm, 0), int(m[1] or 1))
    return sorted(best.items())


def groups(lv):
    """Gộp các mức J của cùng cấu hình + số hạng nếu tách nhau không quá MERGE"""
    by = {}
    for i, l in enumerate(lv):
        by.setdefault((l['cfg'], l['term']) if l['term'] else (l['cfg'], '', i), []).append(l)
    out = []
    for (cfg, term, *_), ls in by.items():
        ls.sort(key=lambda l: l['cm'])
        cur = []
        for l in ls:
            if cur and (l['cm'] - cur[0]['cm']) / EV > MERGE:
                out.append((cfg, term, cur)); cur = []
            cur.append(l)
        out.append((cfg, term, cur))
    return out


def label(sym, cfg, term, ls, tag):
    if not tag and sym in ONE_ELECTRON and re.match(r'^²[SPDFG]°?$', re.sub('^[a-z] ', '', term)):
        m = re.search(r'(?:^|\)|[⁰¹²³⁴⁵⁶⁷⁸⁹])(\d[spdfg])$', cfg)
        if m:
            return m[1]
    t = term if tag else re.sub('^[a-z] ', '', term)
    t = t.replace(' ', '')
    J = ls[0]['J'] if len(ls) == 1 else ''
    if not t:
        return f'J={J}' if J else '?'
    return t


def build(Z, sym, base):
    g = text(raw(base + 'table1.htm'))
    m = re.search(sym + r' I\s+Ground State\s+(\S+)\s*(\S*)', g)
    ie = re.search(r'Ionization energy.*?\(([\d.]+)', g)
    cfg = m[1]
    sh = shells(cfg)
    per = {}
    for n, _, e in sh:
        per[n] = per.get(n, 0) + e
    per[max(per)] -= 1     # electron đang xét được vẽ riêng
    core = [per[n] for n in sorted(per) if per[n]]
    out = {'s': sym, 'g': base, 'c': shorten(cfg, Z), 't': m[2], 'core': core,
           'ie': round(float(ie[1]), 3) if ie else None, 'v': [[a, b] for a, b in visible(base, sym)]}
    if sum(e for *_, e in sh) != Z:
        print('  ! số electron lệch', sym, cfg)

    lv, ln = levels(base), [l for l in lines3(base) if 60 < l['nm'] < 5000]
    gr = groups(lv)
    where = [(l['cm'], i) for i, (_, _, ls) in enumerate(gr) for l in ls]

    def find(cm):
        d, i = min((abs(c - cm), i) for c, i in where)
        return i if d < 0.6 else None
    use, lost = [], 0
    for l in ln:
        l['u'], l['l'] = (find(l['up']), find(l['lo'])) if where else (None, None)
        if l['u'] is None or l['l'] is None or l['u'] == l['l']:
            lost += 1
            continue
        use.append(l)
    if not use:
        return out, lost
    ground = find(0.0)
    top = max(l['I'] for l in use)
    vis = lambda l: 380 <= l['nm'] <= 780
    for l in use:
        l['score'] = (l['I'] / top) ** 0.5 * (3 if vis(l) else 1) * (1.6 if l['l'] == ground else 1)
    use.sort(key=lambda l: -l['score'])
    pick, lset, pair, ids = [], {ground}, {}, set()

    def take(l, force=False):
        key, k = (l['u'], l['l']), round(l['nm'], 1)
        new = lset | set(key)
        if k in ids or (not force and (pair.get(key, 0) >= 3 or len(new) > MAX_LV or len(pick) >= MAX_TR)):
            return False
        pick.append(l); ids.add(k); lset.update(key); pair[key] = pair.get(key, 0) + 1
        return True
    # vạch cộng hưởng mạnh nhất luôn có mặt
    res = [l for l in use if l['l'] == ground]
    if res:
        q = max(res, key=lambda l: l['I'])
        out['q'] = round(q['nm'], 1)
        take(q)
    for l in use:
        take(l)
    # mức nào cũng phải có đường xuống: ưu tiên một vạch có thật, không có thì mất năng lượng do va chạm
    nr, todo = [], [i for i in lset if i != ground]
    while todo:
        i = todo.pop()
        if any(l['u'] == i for l in pick):
            continue
        c = [l for l in use if l['u'] == i and round(l['nm'], 1) not in ids]
        c1 = [l for l in c if l['l'] in lset] or (c if len(lset) < MAX_LV + 1 else [])
        if c1:
            b = c1[0]
            if b['l'] not in lset:
                todo.append(b['l'])
            take(b, True)
        else:
            nr.append(i)
    E = {}
    for i in lset:
        ls = gr[i][2]
        E[i] = 0.0 if i == ground else sum(l['cm'] for l in ls) / len(ls) / EV
    order = sorted(lset, key=lambda i: E[i])
    names = [label(sym, *gr[i], False) for i in order]
    tags = [label(sym, *gr[i], True) for i in order]
    for n in {n for n in names if names.count(n) > 1}:
        at = [k for k, x in enumerate(names) if x == n]
        J = [('' if '/' in j else j.translate(SUB)) and names[k] + j.translate(SUB) or f'{names[k]} {j}'
             for k in at for j in ['–'.join(dict.fromkeys(l['J'] for l in gr[order[k]][2][:1]))]]
        orb = [(re.findall(r'\d[spdfg]', gr[order[k]][0]) or [''])[-1] + ' ' + names[k] for k in at]
        E_ = [f'{names[k]}@{E[order[k]]:.2f}' for k in at]     # giao diện viết số theo ngôn ngữ
        best = next((c for c in ([tags[k] for k in at], J, orb, E_) if len(set(c)) == len(at)), None)
        if best is None or n.startswith('J='):
            best = [f'{names[k]} #{q + 1}' for q, k in enumerate(at)]
        for k, v in zip(at, best):
            names[k] = v.strip()
    if len(set(names)) < len(names):
        print('  ! nhãn trùng', sym, names)
    ix = {i: k for k, i in enumerate(order)}
    out['l'] = [[names[k], (gr[i][0] + ' ' + re.sub('^([a-z]) ', r'\1', gr[i][1])).strip(), round(E[i], 3)] for k, i in enumerate(order)]
    out['r'] = []
    for l in sorted(pick, key=lambda l: l['nm']):
        sib = [x for x in pick if x['u'] == l['u']]
        w = l['A'] if all(x['A'] for x in sib) else l['I']
        tot = sum(x['A'] if all(y['A'] for y in sib) else x['I'] for x in sib)
        out['r'].append([ix[l['u']], ix[l['l']], round(l['nm'], 1), max(0.03, round(w / tot, 2))])
        dE = abs(E[l['u']] - E[l['l']] - HC / l['nm'])
        if dE > 0.16:
            print('  ! ΔE lệch', sym, round(l['nm'], 1), round(dE, 3))
    out['n'] = sorted(ix[i] for i in nr)
    return out, lost


names = {re.sub('table1.htm$', '', n) for n in z.namelist() if n.endswith('table1.htm')}
found = {}
for b in names:
    m = re.search(r'\b([A-Z][a-z]?) I\s+Ground State', text(raw(b + 'table1.htm')))
    found[m[1]] = b
data = []
for Z, s in enumerate(SYM, 1):
    o, lost = build(Z, s, found[s])
    if lost:
        print(f'  {s}: bỏ {lost} vạch không khớp mức')
    del o['g']
    data.append(o)
js = ('/* TỰ SINH bởi tools/build-elements.py, đừng sửa tay.\n'
      ' * Nguồn: J. E. Sansonetti, W. C. Martin, Handbook of Basic Atomic Spectroscopic Data (NIST).\n'
      ' * s ký hiệu · c cấu hình · t số hạng cơ bản · core electron từng lớp (trừ electron đang xét) · ie năng lượng ion hóa (eV)\n'
      ' * v vạch khả kiến [nm, cường độ tương đối] · l mức [nhãn, cấu hình + số hạng, eV] · r chuyển mức [trên, dưới, nm, tỉ lệ]\n'
      ' * n các mức mất năng lượng do va chạm · q vạch cộng hưởng mạnh nhất (nm). */\n(window.AL = window.AL || {}).ELEMENTS = [\n'
      + ',\n'.join(json.dumps(o, ensure_ascii=False, separators=(',', ':')) for o in data) + '\n];\n')
open('assets/data/elements.js', 'w', encoding='utf8', newline='\n').write(js)
print(len(data), 'nguyên tố ·', sum('r' in o for o in data), 'có sơ đồ mức ·', sum(len(o['v']) for o in data), 'vạch khả kiến ·', len(js.encode()) // 1024, 'KB')
print('không có sơ đồ:', [o['s'] for o in data if 'r' not in o])
