"""Costruisce la mappa di Napoli (M1) dentro l'editor di Unreal.

Cosa fa, in ordine:
  1. crea i materiali semplici (se mancano): M_Colore, M_Mondo, M_Luci, M_Mare
  2. crea la mappa /Game/Mappe/Napoli con World Partition (il mondo aperto a pezzi)
  3. mette il sole del pomeriggio, il cielo, la foschia, il punto di partenza
  4. progetta la città (strade in salita, isolati, palazzi, piazzetta, case bombardate)
     e la costruisce con scatole colorate, un pezzo di 64 × 64 m alla volta (attori ChunkCitta)
  5. salva tutto

Si lancia senza aprire l'editor:
  UnrealEditor-Cmd.exe TrenoDeiBambini.uproject -run=pythonscript -script="Strumenti/genera_napoli.py"
Tutte le misure qui sono in METRI (il C++ le trasforma in centimetri).
Assi: X verso est, Y verso sud (verso il mare), Z in alto.
"""
import math
import random
import unreal

SEME = 1946
CITTA = dict(x0=-128.0, x1=128.0, y0=-128.0, y1=96.0)   # y1: dove comincia il lungomare
MARE_Y = 112.0
PIANO_T, PIANO = 4.2, 3.3                                  # altezza del piano terra e degli altri piani
LATO_CHUNK = 64.0

# ---------------------------------------------------------------- colori
def lin(hexs, k=0.0):
    """Un colore CSS (#rrggbb, sRGB) convertito in lineare, più chiaro (k>0) o più scuro (k<0)."""
    h = hexs.lstrip('#')
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255.0
        c = c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
        out.append(max(0.0, min(1.0, c * (1 + k))))
    return unreal.LinearColor(out[0], out[1], out[2], 1.0)

# la tavolozza di Napoli nel 1946: calda ma polverosa, mai accesa
FACCIATE = ['#c8a173', '#c99a83', '#d2b27e', '#b98a6a', '#d6c6a8', '#a99780', '#c4876b', '#bfae8c']
PERSIANE = ['#55684f', '#6a5a44', '#5f6a6a', '#7a5b3e']
MACERIE = ['#8c7d6c', '#a59684', '#6f6357', '#b8a891']
PANNI = ['#e8e2d4', '#d9d4c8', '#c9b9a1', '#a8b4b8', '#c79a8a', '#e4dcc0', '#8f9a7d']
ZOCCOLO, CORNICE, VETRO, PORTA, FERRO = '#7d6e60', '#e0d3b8', '#2b2a2c', '#4a3426', '#2f2b28'
TETTO, BASOLI, BASOLI_CHIARI, CALCE, LEGNO = '#9a8a76', '#5d5650', '#77706a', '#d9cfbc', '#6b5038'


# ---------------------------------------------------------------- il terreno
def terreno(x, y):
    """Dal mare (sud) si sale verso nord, con piccole ondulazioni."""
    salita = max(0.0, CITTA['y1'] - y) * 0.075
    onda = math.sin(x * 0.021) * 1.3 + math.sin(x * 0.047 + y * 0.013) * 0.6
    vicino_mare = min(1.0, max(0.0, (CITTA['y1'] - y) / 30.0))
    return salita + onda * vicino_mare


# ---------------------------------------------------------------- il progetto della città
class Casa:
    def __init__(self, x0, x1, y0, y1, piani, davanti, r):
        self.x0, self.x1, self.y0, self.y1 = x0, x1, y0, y1
        self.piani = piani
        self.quota = max(terreno(px, py) for px, py in ((x0, y0), (x1, y0), (x0, y1), (x1, y1), ((x0 + x1) / 2, (y0 + y1) / 2)))
        self.cima = self.quota + PIANO_T + (piani - 1) * PIANO
        self.colore = r.randrange(len(FACCIATE))
        self.davanti = davanti          # {'n','s','e','o'}: larghezza della strada davanti (0 = attaccata a un'altra casa)
        self.rovina = False
        self.puntellata = False
        self.seme = r.randrange(10 ** 9)


class Piano:
    def __init__(self):
        r = random.Random(SEME)
        self.strade_x, self.strade_y, self.case, self.oggetti = [], [], [], []
        isolati_x, isolati_y = [], []
        # strade in salita (lungo y): vicoli di 3,2–4,8 m e una via grande di 8 m
        self.via_grande = None
        x = CITTA['x0']
        while x < CITTA['x1'] - 8:
            larg = r.uniform(16, 26)
            isolati_x.append((x, min(CITTA['x1'], x + larg)))
            x += larg
            if x >= CITTA['x1'] - 4:
                break
            grande = self.via_grande is None and x > -8 and self.strade_x
            w = 8.0 if grande else r.uniform(3.2, 4.8)
            self.strade_x.append((x, x + w))
            if grande:
                self.via_grande = (x, x + w)
            x += w
        if self.via_grande is None:
            self.via_grande = self.strade_x[len(self.strade_x) // 2]
        # strade trasversali, parallele al mare (4–6 m)
        y = CITTA['y0']
        while y < CITTA['y1'] - 10:
            fine = min(CITTA['y1'] - 6, y + r.uniform(22, 34))
            isolati_y.append((y, fine))
            y = fine
            w = r.uniform(4, 6)
            self.strade_y.append((y, min(CITTA['y1'], y + w)))
            y += w
        # la piazzetta: l'isolato più vicino a un punto scelto a mano
        self.piazzetta = min(((ax, ay) for ax in isolati_x for ay in isolati_y),
                             key=lambda q: math.hypot((q[0][0] + q[0][1]) / 2 + 30, (q[1][0] + q[1][1]) / 2 - 20))
        # i palazzi: ogni isolato tagliato in fette profonde 8–13 m
        for i, (ax0, ax1) in enumerate(isolati_x):
            ovest = self._larg_x(ax0, -1) if i > 0 else 0
            est = self._larg_x(ax1, 1)
            for j, (ay0, ay1) in enumerate(isolati_y):
                if (ax0, ax1) == self.piazzetta[0] and (ay0, ay1) == self.piazzetta[1]:
                    continue
                nord = self._larg_y(ay0, -1) if j > 0 else 0
                sud = self._larg_y(ay1, 1)
                yy = ay0
                while yy < ay1 - 0.5:
                    prof = r.uniform(8, 13)
                    if ay1 - (yy + prof) < 6:
                        prof = ay1 - yy
                    dav = {'n': nord if yy == ay0 else 0, 's': sud if yy + prof >= ay1 - 0.01 else 0, 'e': est, 'o': ovest}
                    importante = est >= 7.9 or ovest >= 7.9 or dav['s'] >= 15
                    piani = r.randint(5, 7) if importante else r.randint(3, 6)
                    self.case.append(Casa(ax0, ax1, yy, yy + prof, piani, dav, r))
                    yy += prof
        # le ferite della guerra (1946: la guerra è finita da poco)
        candidate = [c for c in self.case if c.y1 < CITTA['y1'] - 4]
        for c in r.sample(candidate, 5):
            c.rovina = True
        for c in self.case:
            if not c.rovina and r.random() < 0.07:
                c.puntellata = True
        # la partenza: un vicolo stretto a est della via grande, a metà salita
        vicoli = sorted([s for s in self.strade_x if s[1] - s[0] < 5.5 and s[0] > self.via_grande[1]], key=lambda s: abs(s[0] - 26))
        v = vicoli[0] if vicoli else self.strade_x[0]
        self.partenza = ((v[0] + v[1]) / 2, 66.0)
        # oggetti per strada: cassette, sedie, botti, edicole votive, carretti
        for c in self.case:
            if c.rovina:
                continue
            for lato in ('e', 'o'):
                if c.davanti[lato] <= 0:
                    continue
                xm, d = (c.x1, 1) if lato == 'e' else (c.x0, -1)
                if r.random() < 0.45:
                    self.oggetti.append((r.choice(['cassetta', 'sedia', 'botte', 'cassetta']), xm + d * 0.55, r.uniform(c.y0 + 1, c.y1 - 1), r.uniform(0, 360)))
                if r.random() < 0.1:
                    self.oggetti.append(('edicola', xm, c.y0 + 0.6 if r.random() < 0.5 else c.y1 - 0.6, d, c.quota + 2.4))
        for (a, b) in self.strade_y:
            if r.random() < 0.6:
                self.oggetti.append(('carretto', r.uniform(-100, 100), (a + b) / 2, r.uniform(-20, 20)))
        px, py = self.partenza
        self.oggetti = [o for o in self.oggetti if math.hypot(o[1] - px, o[2] - py) > 3]

    def _larg_x(self, bordo, d):
        for a, b in self.strade_x:
            if abs((a if d > 0 else b) - bordo) < 0.01:
                return b - a
        return 0

    def _larg_y(self, bordo, d):
        for a, b in self.strade_y:
            if abs((a if d > 0 else b) - bordo) < 0.01:
                return b - a
        return 16 if d > 0 and bordo >= CITTA['y1'] - 6.5 else 0


# ---------------------------------------------------------------- la costruzione: scatole
class Pezzo:
    """Le scatole di un pezzo di città, divise nei tre gruppi di ChunkCitta (0 grandi, 1 dettagli, 2 luci)."""
    def __init__(self):
        self.t = ([], [], [])
        self.c = ([], [], [])

    def scatola(self, g, x, y, z, sx, sy, sz, colore, rot=(0.0, 0.0, 0.0)):
        """Centro (x,y,z) e misure in metri; rot = (roll, pitch, yaw) in gradi."""
        tr = unreal.Transform(unreal.Vector(x, y, z), unreal.Rotator(roll=rot[0], pitch=rot[1], yaw=rot[2]),
                              unreal.Vector(max(0.01, sx), max(0.01, sy), max(0.01, sz)))
        self.t[g].append(tr)
        self.c[g].append(colore)


def facciata(c, lato):
    """Un lato della casa: punto di partenza, direzione lungo il muro (t), direzione verso la strada (n), lunghezza."""
    return {'e': ((c.x1, c.y0), (0, 1), (1, 0), c.y1 - c.y0), 'o': ((c.x0, c.y1), (0, -1), (-1, 0), c.y1 - c.y0),
            's': ((c.x0, c.y1), (1, 0), (0, 1), c.x1 - c.x0), 'n': ((c.x1, c.y0), (-1, 0), (0, -1), c.x1 - c.x0)}[lato]


def casa(p, c):
    r = random.Random(c.seme)
    fondo = min(terreno(c.x0, c.y0), terreno(c.x1, c.y0), terreno(c.x0, c.y1), terreno(c.x1, c.y1)) - 3
    muro = lin(FACCIATE[c.colore], r.uniform(-0.06, 0.06))
    pers = lin(r.choice(PERSIANE))
    sx, sy = c.x1 - c.x0, c.y1 - c.y0
    cx, cy = (c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2
    p.scatola(0, cx, cy, (fondo + c.cima) / 2, sx, sy, c.cima - fondo, muro)
    p.scatola(0, cx, cy, c.cima + 0.03, sx - 0.3, sy - 0.3, 0.06, lin(TETTO))
    for _ in range(1 + r.randrange(3)):
        p.scatola(1, r.uniform(c.x0 + 1, c.x1 - 1), r.uniform(c.y0 + 1, c.y1 - 1), c.cima + 0.6, r.uniform(.4, 1.4), r.uniform(.4, 1.4), 1.2, lin(FACCIATE[c.colore], -0.1))
    for lato in ('n', 's', 'e', 'o'):
        (ax, ay), (tx, ty), (nx, ny), lungo = facciata(c, lato)

        def pz(g, s, z, fuori, w, h, d, col):
            """Una scatola appoggiata a questo lato: s = metri lungo il muro, fuori = metri verso la strada."""
            x, y = ax + tx * s + nx * fuori, ay + ty * s + ny * fuori
            # i muri sono tutti allineati agli assi: basta scambiare larghezza e profondità
            p.scatola(g, x, y, z, d if nx else w, w if nx else d, h, col)

        pz(0, lungo / 2, c.cima + 0.4, -0.13, lungo, 0.8, 0.26, muro)            # parapetto del tetto
        if c.davanti[lato] <= 0:
            continue
        pz(0, lungo / 2, c.cima - 0.15, 0.13, lungo + 0.25, 0.3, 0.26, lin(CORNICE))   # cornicione
        s = 0.0
        while s < lungo:                                                      # zoccolo che segue la salita
            w = min(2.0, lungo - s)
            g = terreno(ax + tx * (s + w / 2), ay + ty * (s + w / 2))
            pz(0, s + w / 2, g, 0.04, w + 0.01, 2.0, 0.08, lin(ZOCCOLO, r.uniform(-0.05, 0.05)))
            s += 2.0
        n_porte = max(1, int(lungo / 3.6))                                    # i bassi del piano terra
        for i in range(n_porte):
            s = lungo / n_porte * (i + 0.5)
            g = terreno(ax + tx * s, ay + ty * s)
            if r.random() < 0.25:
                continue
            w, h = r.uniform(1.3, 1.9), 2.6
            pz(1, s, g + h / 2 + 0.1, 0.03, w + 0.3, h + 0.25, 0.06, lin(CORNICE))
            if r.random() < 0.45:
                pz(2, s, g + h / 2, 0.07, w, h, 0.04, lin('#a3784e', r.uniform(-0.2, 0.1)))   # basso aperto, luce fioca
            else:
                pz(1, s, g + h / 2, 0.06, w, h, 0.06, lin(PORTA if r.random() < 0.5 else VETRO))
        n_fin = max(1, int((lungo - 1.2) / 2.8))
        for piano in range(1, c.piani):
            z = c.quota + PIANO_T + (piano - 1) * PIANO
            pz(0, lungo / 2, z - 0.1, 0.06, lungo + 0.08, 0.16, 0.12, lin(CORNICE))          # marcapiano
            for i in range(n_fin):
                s = lungo / n_fin * (i + 0.5)
                balcone = piano <= 3 and r.random() < 0.3
                w = 0.95
                h = 2.3 if balcone else 1.55
                zb = z + 0.05 if balcone else z + 0.95
                pz(1, s, zb + h / 2, 0.03, w + 0.26, h + 0.22, 0.06, lin(CORNICE))
                if r.random() < 0.22:
                    pz(1, s, zb + h / 2, 0.06, w, h, 0.08, pers)                                 # persiane chiuse
                else:
                    pz(1, s, zb + h / 2, 0.05, w, h, 0.08, lin(VETRO))
                    if r.random() < 0.8:
                        for k in (-1, 1):
                            pz(1, s + k * (w * 0.75 + 0.14), zb + h / 2, 0.05, w * 0.5, h, 0.05, pers)
                if balcone:
                    lw, pr = w + 0.75, 0.7
                    pz(1, s, z, pr / 2, lw, 0.12, pr, lin(CORNICE))
                    pz(1, s, z + 1.0, pr - 0.03, lw, 0.05, 0.05, lin(FERRO))
                    for k in (-1, 1):
                        pz(1, s + k * (lw / 2 - 0.03), z + 0.53, pr / 2, 0.04, 0.95, pr, lin(FERRO))
                    for k in range(1, 7):
                        pz(1, s - lw / 2 + lw / 7 * k, z + 0.53, pr - 0.03, 0.025, 0.95, 0.025, lin(FERRO))
            # i panni stesi: nei vicoli stretti, da un muro all'altro
            if lato == 'e' and c.davanti['e'] < 5.7 and piano < c.piani - 1 and r.random() < 0.35:
                larg = c.davanti['e']
                sy_ = r.uniform(1, lungo - 1)
                zl = z + 2.75
                yl = ay + sy_
                p.scatola(1, c.x1 + larg / 2, yl, zl, larg, 0.015, 0.015, lin(FERRO))
                q = 0.35
                while q < larg - 0.35:
                    if r.random() > 0.25:
                        pw, ph = r.uniform(0.4, 0.75), r.uniform(0.45, 1.0)
                        p.scatola(1, c.x1 + q + pw / 2, yl, zl - ph / 2, pw, 0.02, ph, lin(r.choice(PANNI)))
                    q += r.uniform(0.6, 0.95)
        # le travi che tengono su un palazzo lesionato
        if c.puntellata and lato in ('e', 'o'):
            for i in range(2):
                s = lungo * (0.3 + i * 0.4)
                base, alto = 2.4, r.uniform(5, 7.5)
                bx, by = ax + tx * s + nx * base / 2, ay + ty * s + ny * base / 2
                angolo = math.degrees(math.atan2(alto, base))
                yaw = math.degrees(math.atan2(ny, nx))
                p.scatola(1, bx, by, terreno(bx, by) + alto / 2, math.hypot(base, alto), 0.22, 0.22, lin(LEGNO), (0, angolo, yaw))


def rovina(p, c):
    r = random.Random(c.seme)
    muro = FACCIATE[c.colore]
    for lato in ('n', 's', 'e', 'o'):
        (ax, ay), (tx, ty), (nx, ny), lungo = facciata(c, lato)
        h = r.uniform(0.3, 0.9)
        s = 0.0
        while s < lungo:                                  # il muro rimasto in piedi, "a denti"
            h = min(1.0, max(0.12, h + r.uniform(-0.25, 0.25)))
            w = min(1.2, lungo - s)
            top = c.quota + (c.cima - c.quota) * h
            x, y = ax + tx * (s + w / 2) - nx * 0.25, ay + ty * (s + w / 2) - ny * 0.25
            g = terreno(x, y) - 2
            dx, dy = (0.5, w + 0.02) if nx else (w + 0.02, 0.5)
            p.scatola(0, x, y, (g + top) / 2, dx, dy, top - g, lin(muro, r.uniform(-0.08, 0.04)))
            p.scatola(1, x, y, top - 0.4, dx + 0.04, dy + 0.04, 0.8, lin('#4f4740'))   # annerito dal fuoco
            s += 1.2
    cx, cy, rx, ry = (c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2, (c.x1 - c.x0) / 2, (c.y1 - c.y0) / 2
    for _ in range(70):                                   # il cumulo di macerie
        a, d = r.uniform(0, 2 * math.pi), math.sqrt(r.random())
        x, y = cx + math.cos(a) * rx * d * 0.95, cy + math.sin(a) * ry * d * 0.95
        s = r.uniform(0.4, 1.3)
        p.scatola(0, x, y, terreno(x, y) + ((1 - d) * 2.4 + 0.3) * r.random(), s, s * r.uniform(0.6, 1.2), s * 0.7,
                  lin(r.choice(MACERIE)), (r.uniform(-30, 30), r.uniform(-30, 30), r.uniform(0, 180)))
    for _ in range(4):                                    # travi del solaio cadute
        x, y = cx + r.uniform(-rx, rx) * 0.6, cy + r.uniform(-ry, ry) * 0.6
        p.scatola(1, x, y, terreno(x, y) + 1.4, r.uniform(3, 6), 0.2, 0.2, lin(LEGNO), (r.uniform(-15, 15), r.uniform(-30, 30), r.uniform(0, 180)))
    for _ in range(6):                                    # erba ricresciuta tra le pietre
        x, y = cx + r.uniform(-rx, rx) * 0.8, cy + r.uniform(-ry, ry) * 0.8
        p.scatola(1, x, y, terreno(x, y) + 0.9, 0.5, 0.5, 0.3, lin('#6f7650'))


def oggetto(p, o):
    tipo = o[0]
    if tipo == 'edicola':
        _, x, y, d, z = o
        p.scatola(1, x + d * 0.13, y, z, 0.26, 0.8, 1.15, lin(CALCE))
        p.scatola(1, x + d * 0.27, y, z, 0.04, 0.55, 0.8, lin('#3d4a5c'))
        p.scatola(1, x + d * 0.3, y, z - 0.62, 0.35, 0.95, 0.08, lin(CALCE))
        p.scatola(2, x + d * 0.36, y, z - 0.48, 0.07, 0.07, 0.12, lin('#ffcf7a', 0.6))   # il lumino
        return
    _, x, y, rot = o
    g = terreno(x, y)
    if tipo == 'cassetta':
        for i in range(1 + int(abs(math.sin(x * 3.1)) * 3)):
            p.scatola(1, x, y, g + 0.15 + i * 0.3, 0.55, 0.38, 0.3, lin(LEGNO, -0.1 + i * 0.08), (0, 0, rot + i * 12))
    elif tipo == 'sedia':
        p.scatola(1, x, y, g + 0.45, 0.42, 0.42, 0.05, lin(LEGNO), (0, 0, rot))
        p.scatola(1, x, y, g + 0.22, 0.38, 0.38, 0.44, lin(LEGNO, -0.2), (0, 0, rot))
    elif tipo == 'botte':
        p.scatola(1, x, y, g + 0.42, 0.55, 0.55, 0.85, lin(LEGNO, -0.05), (0, 0, rot))
    elif tipo == 'carretto':
        p.scatola(1, x, y, g + 0.75, 2.2, 1.3, 0.1, lin(LEGNO), (0, 0, rot))
        for k in (-1, 1):
            p.scatola(1, x - math.sin(math.radians(rot)) * k * 0.72, y + math.cos(math.radians(rot)) * k * 0.72, g + 0.45, 0.85, 0.07, 0.85, lin(LEGNO, -0.25), (45, 0, rot))


def terreno_pezzo(p, x0, y0, x1, y1, case, piazzetta):
    """Le pietre della strada, a quadri di 2 m, a gradini bassi che seguono la salita (si cammina senza saltare)."""
    (px0, px1), (py0, py1) = piazzetta
    r = random.Random(int(x0 * 1000 + y0))
    x = max(x0, CITTA['x0'])
    while x < min(x1, CITTA['x1']):
        y = max(y0, CITTA['y0'])
        while y < min(y1, MARE_Y):
            mx, my = x + 1, y + 1
            if not any(c.x0 + 0.2 < mx < c.x1 - 0.2 and c.y0 + 0.2 < my < c.y1 - 0.2 for c in case):
                top = round(terreno(mx, my) / 0.12) * 0.12
                base = BASOLI_CHIARI if my >= CITTA['y1'] else CALCE if (px0 < mx < px1 and py0 < my < py1) else BASOLI
                p.scatola(0, mx, my, top - 0.5, 2.0, 2.0, 1.0, lin(base, r.uniform(-0.08, 0.08)))
            y += 2
        x += 2


# ---------------------------------------------------------------- dentro Unreal
EAL = unreal.EditorAssetLibrary
MEL = unreal.MaterialEditingLibrary
AT = unreal.AssetToolsHelpers.get_asset_tools()


def materiale(nome, fn):
    percorso = '/Game/Materiali/' + nome
    if EAL.does_asset_exist(percorso):
        return
    m = AT.create_asset(nome, '/Game/Materiali', unreal.Material, unreal.MaterialFactoryNew())
    fn(m)
    MEL.recompile_material(m)
    EAL.save_asset(percorso)


def colore_da_istanza(m, uscita):
    """Il colore di ogni scatola arriva dai 3 numeri "custom data" dell'istanza (rosso, verde, blu)."""
    canali = []
    for i in range(3):
        e = MEL.create_material_expression(m, unreal.MaterialExpressionPerInstanceCustomData, -600, i * 120)
        e.set_editor_property('data_index', i)
        canali.append(e)
    rg = MEL.create_material_expression(m, unreal.MaterialExpressionAppendVector, -400, 60)
    MEL.connect_material_expressions(canali[0], '', rg, 'A')
    MEL.connect_material_expressions(canali[1], '', rg, 'B')
    rgb = MEL.create_material_expression(m, unreal.MaterialExpressionAppendVector, -250, 120)
    MEL.connect_material_expressions(rg, '', rgb, 'A')
    MEL.connect_material_expressions(canali[2], '', rgb, 'B')
    MEL.connect_material_property(rgb, '', uscita)
    m.set_editor_property('used_with_instanced_static_meshes', True)


def costante(m, valore, proprieta, y):
    e = MEL.create_material_expression(m, unreal.MaterialExpressionConstant, -250, y)
    e.set_editor_property('r', valore)
    MEL.connect_material_property(e, '', proprieta)


def prepara_materiali():
    def colore(m):
        e = MEL.create_material_expression(m, unreal.MaterialExpressionVectorParameter, -400, 0)
        e.set_editor_property('parameter_name', 'Colore')
        MEL.connect_material_property(e, '', unreal.MaterialProperty.MP_BASE_COLOR)
        costante(m, 0.85, unreal.MaterialProperty.MP_ROUGHNESS, 200)
        costante(m, 0.25, unreal.MaterialProperty.MP_SPECULAR, 300)

    def mondo(m):
        colore_da_istanza(m, unreal.MaterialProperty.MP_BASE_COLOR)
        costante(m, 0.92, unreal.MaterialProperty.MP_ROUGHNESS, 400)
        costante(m, 0.2, unreal.MaterialProperty.MP_SPECULAR, 500)

    def luci(m):
        m.set_editor_property('shading_model', unreal.MaterialShadingModel.MSM_UNLIT)
        colore_da_istanza(m, unreal.MaterialProperty.MP_EMISSIVE_COLOR)

    def mare(m):
        e = MEL.create_material_expression(m, unreal.MaterialExpressionConstant3Vector, -400, 0)
        e.set_editor_property('constant', lin('#3f6f7a'))
        MEL.connect_material_property(e, '', unreal.MaterialProperty.MP_BASE_COLOR)
        costante(m, 0.25, unreal.MaterialProperty.MP_ROUGHNESS, 200)

    def sfondo(m):   # Vesuvio e colline: dipinti già nella foschia
        e = MEL.create_material_expression(m, unreal.MaterialExpressionVectorParameter, -400, 0)
        e.set_editor_property('parameter_name', 'Colore')
        MEL.connect_material_property(e, '', unreal.MaterialProperty.MP_BASE_COLOR)
        costante(m, 1.0, unreal.MaterialProperty.MP_ROUGHNESS, 200)

    for nome, fn in (('M_Colore', colore), ('M_Mondo', mondo), ('M_Luci', luci), ('M_Mare', mare), ('M_Sfondo', sfondo)):
        materiale(nome, fn)


def nuova_mappa():
    les = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
    percorso = '/Game/Mappe/Napoli'
    if EAL.does_asset_exist(percorso):
        EAL.delete_asset(percorso)          # si rigenera da capo: il progetto è tutto in questo script
    try:
        ok = les.new_level(percorso, True)   # True = World Partition (mondo aperto a pezzi)
    except TypeError:
        ok = les.new_level(percorso)
        unreal.log_warning('Questa versione non crea mappe World Partition da Python: mappa normale.')
    if not ok:
        raise RuntimeError('Non riesco a creare la mappa ' + percorso)


def spawn(classe, pos, rot=(0, 0, 0), sempre_caricato=True):
    eas = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
    a = eas.spawn_actor_from_class(classe, unreal.Vector(pos[0] * 100, pos[1] * 100, pos[2] * 100),
                                   unreal.Rotator(roll=rot[0], pitch=rot[1], yaw=rot[2]))
    if sempre_caricato:
        try:
            a.set_editor_property('is_spatially_loaded', False)
        except Exception:
            pass
    return a


def atmosfera(partenza):
    # il sole del pomeriggio d'autunno: basso, da ovest-sud-ovest, caldo
    sole = spawn(unreal.DirectionalLight, (0, 0, 50), (0, -24, 160))
    lc = sole.get_component_by_class(unreal.DirectionalLightComponent)
    lc.set_editor_property('intensity', 6.5)
    lc.set_editor_property('light_color', unreal.Color(255, 214, 168, 255))
    lc.set_editor_property('mobility', unreal.ComponentMobility.MOVABLE)
    lc.set_editor_property('dynamic_shadow_distance_movable_light', 9000.0)
    lc.set_editor_property('dynamic_shadow_cascades', 2)
    lc.set_editor_property('atmosphere_sun_light', True)
    spawn(unreal.SkyAtmosphere, (0, 0, 0))
    cielo = spawn(unreal.SkyLight, (0, 0, 10))
    sc = cielo.get_component_by_class(unreal.SkyLightComponent)
    sc.set_editor_property('intensity', 1.1)
    sc.set_editor_property('real_time_capture', False)
    sc.set_editor_property('mobility', unreal.ComponentMobility.STATIONARY)
    nebbia = spawn(unreal.ExponentialHeightFog, (0, 0, 0))
    nc = nebbia.get_component_by_class(unreal.ExponentialHeightFogComponent)
    nc.set_editor_property('fog_density', 0.025)
    nc.set_editor_property('fog_height_falloff', 0.12)
    nc.set_editor_property('fog_inscattering_luminance', lin('#d8c6a8'))
    # post-processing: esposizione fissa, niente grana, niente vignettatura forte, colori un po' spenti
    pp = spawn(unreal.PostProcessVolume, (0, 0, 0))
    pp.set_editor_property('unbound', True)
    s = pp.get_editor_property('settings')
    for prop, val in (('override_auto_exposure_method', True), ('auto_exposure_method', unreal.AutoExposureMethod.AEM_MANUAL),
                      ('override_auto_exposure_bias', True), ('auto_exposure_bias', 10.5),
                      ('override_film_grain_intensity', True), ('film_grain_intensity', 0.0),
                      ('override_vignette_intensity', True), ('vignette_intensity', 0.25),
                      ('override_color_saturation', True), ('color_saturation', unreal.Vector4(0.88, 0.88, 0.88, 1.0)),
                      ('override_scene_fringe_intensity', True), ('scene_fringe_intensity', 0.0)):
        try:
            s.set_editor_property(prop, val)
        except Exception as e:
            unreal.log_warning('post-processing: %s non impostato (%s)' % (prop, e))
    pp.set_editor_property('settings', s)
    # dove comincia Amerigo
    spawn(unreal.PlayerStart, (partenza[0], partenza[1], terreno(*partenza) + 1.0), (0, 0, -90))


def sfondo():
    """Il mare, il Vesuvio dall'altra parte del golfo, le colline alle spalle: sempre caricati, pochissimi triangoli."""
    eas = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
    mat_mare = unreal.load_asset('/Game/Materiali/M_Mare')
    mat_sfondo = unreal.load_asset('/Game/Materiali/M_Sfondo')

    def forma(mesh, pos, scala, mat, colore=None, rot=(0, 0, 0)):
        a = spawn(unreal.StaticMeshActor, pos, rot)
        c = a.static_mesh_component
        c.set_static_mesh(unreal.load_asset(mesh))
        c.set_world_scale3d(unreal.Vector(*scala))
        if colore is not None:
            # un'istanza del materiale con il suo colore, creata una volta sola e poi riusata
            nome = 'MI_Sfondo_' + colore.lstrip('#')
            percorso = '/Game/Materiali/Generati/' + nome
            if EAL.does_asset_exist(percorso):
                inst = unreal.load_asset(percorso)
            else:
                inst = AT.create_asset(nome, '/Game/Materiali/Generati', unreal.MaterialInstanceConstant, unreal.MaterialInstanceConstantFactoryNew())
                MEL.set_material_instance_parent(inst, mat)
                MEL.set_material_instance_vector_parameter_value(inst, 'Colore', lin(colore))
                EAL.save_asset(percorso)
            c.set_material(0, inst)
        else:
            c.set_material(0, mat)
        c.set_editor_property('cast_shadow', False)
        return a

    forma('/Engine/BasicShapes/Plane', (0, MARE_Y + 450, -0.6), (16, 9, 1), mat_mare)
    forma('/Engine/BasicShapes/Cone', (250, 300, 50), (3.4, 3.4, 1.12), mat_sfondo, '#9a93a0')     # il Vesuvio
    for i in range(9):
        forma('/Engine/BasicShapes/Cone', (-320 + i * 80, -390 - (i % 3) * 30, 30 + (i % 4) * 7), (2.4, 2.4, 0.6 + (i % 4) * 0.14), mat_sfondo, '#a8a596')


def costruisci_citta(piano):
    classe = unreal.load_class(None, '/Script/TrenoDeiBambini.ChunkCitta')
    # la città vista da lontano: ogni palazzo una scatola semplice, sempre caricata
    lontana = Pezzo()
    for c in piano.case:
        top = c.quota + 0.8 if c.rovina else c.cima - 0.3
        lontana.scatola(0, (c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2, (c.quota - 6 + top) / 2, c.x1 - c.x0 - 0.6, c.y1 - c.y0 - 0.6, top - c.quota + 6, lin(FACCIATE[c.colore], -0.12))
    r = random.Random(77)   # la città continua oltre i confini: case dove non si arriva
    x = -280.0
    while x < 280:
        y = -300.0
        while y < CITTA['y1'] - 4:
            if not (CITTA['x0'] - 14 < x < CITTA['x1'] + 2 and y > CITTA['y0'] - 14):
                w, d, h = r.uniform(10, 18), r.uniform(10, 18), r.uniform(9, 24)
                z = terreno(x, y) + (CITTA['y0'] - y) * 0.12 if y < CITTA['y0'] else terreno(x, y)
                lontana.scatola(0, x + w / 2, y + d / 2, z + h / 2 - 3, w, d, h + 6, lin(r.choice(FACCIATE), -0.15))
            y += r.uniform(14, 22)
        x += r.uniform(14, 22)
    a = spawn(classe, (0, 0, 0))
    a.set_actor_label('CittaLontana')
    a.riempi(0, lontana.t[0], lontana.c[0])

    # i pezzi veri, da 64 × 64 m, caricati da World Partition solo quando Amerigo è vicino
    totale = 0
    cx = math.floor(CITTA['x0'] / LATO_CHUNK)
    while cx * LATO_CHUNK < CITTA['x1']:
        cy = math.floor(CITTA['y0'] / LATO_CHUNK)
        while cy * LATO_CHUNK < MARE_Y + 1:
            x0, y0 = cx * LATO_CHUNK, cy * LATO_CHUNK
            x1, y1 = x0 + LATO_CHUNK, y0 + LATO_CHUNK
            dentro = lambda px, py: x0 <= px < x1 and y0 <= py < y1
            p = Pezzo()
            qui = [c for c in piano.case if c.x1 > x0 and c.x0 < x1 and c.y1 > y0 and c.y0 < y1]
            terreno_pezzo(p, x0, y0, x1, y1, qui, piano.piazzetta)
            for c in qui:
                if dentro((c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2):
                    (rovina if c.rovina else casa)(p, c)
            for o in piano.oggetti:
                if dentro(o[1], o[2]):
                    oggetto(p, o)
            (px0, px1), (py0, py1) = piano.piazzetta
            fx, fy = (px0 + px1) / 2, (py0 + py1) / 2
            if dentro(fx, fy):                       # la fontana della piazzetta
                g = terreno(fx, fy)
                p.scatola(0, fx, fy, g + 0.1, 4.4, 4.4, 1.2, lin(CALCE))
                p.scatola(1, fx, fy, g + 0.72, 3.9, 3.9, 0.05, lin('#3f6f7a'))
                p.scatola(0, fx, fy, g + 1.2, 0.6, 0.6, 2.0, lin(CALCE))
                p.scatola(1, fx, fy, g + 2.3, 1.7, 1.7, 0.25, lin(CALCE))
            if y1 > CITTA['y1']:                     # il parapetto del lungomare e il muro sul mare
                p.scatola(0, (x0 + x1) / 2, MARE_Y - 0.3, 0.45, LATO_CHUNK, 0.6, 0.9, lin(CALCE))
                p.scatola(0, (x0 + x1) / 2, MARE_Y + 0.1, -2.0, LATO_CHUNK, 0.4, 4.0, lin(ZOCCOLO, -0.1))
            if any(p.t):
                a = spawn(classe, (x0 + LATO_CHUNK / 2, y0 + LATO_CHUNK / 2, 0), sempre_caricato=False)
                a.set_actor_label('Napoli_%d_%d' % (cx, cy))
                for g in range(3):
                    if p.t[g]:
                        a.riempi(g, p.t[g], p.c[g])
                totale += sum(len(t) for t in p.t)
            cy += 1
        cx += 1
    # i confini: muri invisibili dove la città finisce (bloccano Amerigo, non si vedono)
    for (x0, x1, y0, y1) in ((CITTA['x0'] - 1, CITTA['x0'], CITTA['y0'], MARE_Y), (CITTA['x1'], CITTA['x1'] + 1, CITTA['y0'], MARE_Y),
                             (CITTA['x0'], CITTA['x1'], CITTA['y0'] - 1, CITTA['y0'])):
        b = spawn(unreal.BlockingVolume, ((x0 + x1) / 2, (y0 + y1) / 2, 10))
        b.set_actor_scale3d(unreal.Vector((x1 - x0) / 2, (y1 - y0) / 2, 30))
    unreal.log('Napoli: %d case, %d scatole nei pezzi vicini, %d nella città lontana' % (len(piano.case), totale, len(lontana.t[0])))


def main():
    unreal.log('=== genera_napoli: inizio ===')
    prepara_materiali()
    nuova_mappa()
    piano = Piano()
    atmosfera(piano.partenza)
    sfondo()
    costruisci_citta(piano)
    unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True, True)
    unreal.log('=== genera_napoli: fatto ===')


main()
