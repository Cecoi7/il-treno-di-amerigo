"""Compone e suona la colonna sonora del gioco (Il-Treno-di-Amerigo/assets/audio/musica/*.ogg).

Tutto generato qui, senza campioni scaricati: pianoforte, archi, mandolino, fisarmonica,
celesta e violoncello sintetizzati nota per nota, poi una sala con il riverbero.
Ogni brano è un loop senza stacco (la coda del riverbero rientra all'inizio).
Uso:  python strumenti/colonna_sonora.py
"""
import os
import numpy as np
import soundfile as sf

SR = 32000
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'Il-Treno-di-Amerigo', 'assets', 'audio', 'musica')
rng = np.random.default_rng(7)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def env(n, a, r, sus=1.0):
    e = np.full(n, sus)
    na, nr = max(1, int(a * SR)), max(1, int(r * SR))
    e[:na] = np.linspace(0, sus, na) if na < n else np.linspace(0, sus, n)
    if nr < n:
        e[-nr:] *= np.linspace(1, 0, nr) ** 1.5
    return e


def piano(f, dur, v):
    n = int((dur + 1.6) * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k in range(1, 11):
        fk = k * f * np.sqrt(1 + 0.0004 * k * k)
        if fk > SR * 0.45:
            break
        dec = (0.7 + 0.55 * k) * (f / 260) ** 0.45
        out += np.sin(2 * np.pi * fk * t + rng.random() * 6) * np.exp(-t * dec) / k ** 1.25
    out *= np.minimum(1, t / 0.004)
    rel = np.clip((dur + 0.25 - t) / 0.25, 0, 1)
    out *= np.maximum(rel, np.exp(-t * 6) * 0)  # smorzatore
    out[: int(0.012 * SR)] += rng.normal(0, 0.02, int(0.012 * SR)) * v
    return out * v * 0.5


def strings(f, dur, v, bright=1.0):
    n = int((dur + 0.9) * SR)
    t = np.arange(n) / SR
    vib = 1 + 0.0035 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / 0.6)
    out = np.zeros(n)
    for det in (-0.006, -0.002, 0.003, 0.007):
        ph = 2 * np.pi * np.cumsum(f * (1 + det) * vib) / SR
        for k in range(1, 14):
            if k * f > SR * 0.42:
                break
            out += np.sin(k * ph + rng.random() * 6) / k ** (1.9 - 0.4 * bright) * (-1) ** k
    out *= env(n, 0.35, 0.8)
    return out * v * 0.11


def cello(f, dur, v):
    return strings(f, dur, v * 1.4, bright=0.6)


def mandolin(f, dur, v, trem=True):
    n = int((dur + 0.5) * SR)
    out = np.zeros(n)
    step = 1 / 13.0 if trem and dur > 0.3 else dur + 1
    s = 0.0
    i = 0
    while s < dur:
        m = int(0.6 * SR)
        t = np.arange(m) / SR
        p = np.zeros(m)
        for k in range(1, 9):
            p += np.sin(2 * np.pi * k * f * (1 + 0.0012 * (i % 2)) * t) * np.exp(-t * (5 + 3 * k)) / k ** 0.9
        p *= np.minimum(1, t / 0.002) * (1 if i % 2 == 0 else 0.7)
        a = int(s * SR)
        b = min(n, a + m)
        out[a:b] += p[: b - a]
        s += step
        i += 1
    out *= env(n, 0.005, 0.3)
    return out * v * 0.22


def accordion(f, dur, v):
    n = int((dur + 0.4) * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for det in (0, 2.4):
        for k in range(1, 12):
            if k * f > SR * 0.42:
                break
            out += np.sin(2 * np.pi * k * (f + det) * t) * (1 / k if k % 2 else 0.55 / k)
    out *= env(n, 0.08, 0.25) * (1 + 0.06 * np.sin(2 * np.pi * 0.7 * t))
    return out * v * 0.07


def celesta(f, dur, v):
    n = int((dur + 2.0) * SR)
    t = np.arange(n) / SR
    out = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.2) + 0.35 * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-t * 7)
    out *= np.minimum(1, t / 0.002)
    return out * v * 0.35


def clarinet(f, dur, v):
    n = int((dur + 0.5) * SR)
    t = np.arange(n) / SR
    vib = 1 + 0.003 * np.sin(2 * np.pi * 4.8 * t) * np.minimum(1, t / 0.5)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    out = sum(np.sin(k * ph) / k ** 1.2 for k in (1, 3, 5, 7, 9) if k * f < SR * 0.42)
    out = out + 0.08 * np.sin(2 * ph)
    out *= env(n, 0.06, 0.25)
    return out * v * 0.12


def timpani(f, dur, v):
    n = int(2.5 * SR)
    t = np.arange(n) / SR
    out = sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) * a for r, d, a in ((1, 1.6, 1), (1.5, 2.5, .5), (1.98, 3.5, .3)))
    out += rng.normal(0, 1, n) * np.exp(-t * 40) * 0.2
    return out * v * 0.35


INSTR = dict(piano=piano, strings=strings, cello=cello, mandolin=mandolin, accordion=accordion,
             celesta=celesta, clarinet=clarinet, timpani=timpani)


def reverb(x, rt=2.4, wet=0.32, loop=True):
    n = int(rt * SR)
    t = np.arange(n) / SR
    ir = rng.normal(0, 1, n) * np.exp(-t * 6.9 / rt)
    # le alte si spengono prima: smussa l'IR con una media mobile che si allarga nel tempo
    sm = np.convolve(ir, np.ones(6) / 6, mode='same')
    ir = ir * np.exp(-t * 3) + sm * (1 - np.exp(-t * 3))
    ir[: int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))
    ir /= np.sqrt((ir ** 2).sum())
    L = len(x) + n
    N = 1 << (L - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[:L]
    if loop:  # la coda rientra all'inizio: il loop non si sente
        y[: n] += y[len(x): len(x) + n]
        y = y[: len(x)]
    else:
        y = y[: len(x)]
    return x * (1 - wet) + y * wet * 2.2


CH = {'M': (0, 3, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), 'maj7': (0, 4, 7, 11), 'dim': (0, 3, 6)}
CH['M'] = (0, 4, 7)


def chord(name):
    # 'A:m' -> radice midi in ottava 3 + intervalli
    r, q = name.split(':')
    root = {'C': 48, 'D': 50, 'E': 52, 'F': 53, 'G': 55, 'A': 57, 'B': 59, 'Bb': 58, 'Eb': 51, 'F#': 54, 'C#': 49, 'Ab': 56}[r]
    return root, CH[q]


def render(song):
    bpm = song['bpm']
    beat = 60 / bpm
    bar = beat * song.get('meter', 4)
    prog = song['prog']
    reps = song.get('reps', 2)
    total = bar * len(prog) * reps
    n = int(total * SR) + SR * 3
    mix = np.zeros(n)

    def put(sig, at, pan=0):
        a = int(at * SR)
        b = min(n, a + len(sig))
        mix[a:b] += sig[: b - a]

    for rep in range(reps):
        for i, ch in enumerate(prog):
            t0 = (rep * len(prog) + i) * bar
            root, iv = chord(ch)
            for part in song['parts']:
                if rep < part.get('from', 0):
                    continue
                kind = part['kind']
                fn = INSTR[part['ins']]
                vol = part.get('vol', 1.0)
                if kind == 'pad':
                    for j, x in enumerate(iv[:3]):
                        mix_note = root + x + part.get('oct', 0)
                        put(fn(hz(mix_note), bar * 1.02, vol * (0.9 if j else 1)), t0)
                elif kind == 'bass':
                    put(fn(hz(root - 12 + part.get('oct', 0)), bar * part.get('len', 1.0), vol), t0)
                    if part.get('fifth'):
                        put(fn(hz(root - 12 + 7 + part.get('oct', 0)), bar * 0.45, vol * 0.7), t0 + bar / 2)
                elif kind == 'arp':
                    pat = part.get('pat', [0, 1, 2, 1, 2, 1])
                    sub = bar / len(pat)
                    notes = [root + x + part.get('oct', 0) for x in iv] + [root + 12 + iv[0] + part.get('oct', 0)]
                    for k, p in enumerate(pat):
                        put(fn(hz(notes[p % len(notes)]), sub * 1.6, vol * (1 if k == 0 else 0.7)), t0 + k * sub)
                elif kind == 'drum':
                    for k in part['hits']:
                        put(fn(hz(root - 24), 1, vol), t0 + k * beat)
        # melodia (una frase per ripetizione: la prima volta più spoglia se 'mel_from')
        for part in song['parts']:
            if part['kind'] != 'mel' or rep < part.get('from', 0):
                continue
            fn = INSTR[part['ins']]
            base = rep * len(prog) * bar
            for (st, m, ln) in song['mel']:
                put(fn(hz(m + part.get('oct', 0)), ln * beat * 0.95, part.get('vol', 1.0) * (0.85 + 0.15 * rng.random())), base + st * beat)
    # coda che rientra
    body = mix[: int(total * SR)].copy()
    tail = mix[int(total * SR):]
    body[: len(tail)] += tail
    y = reverb(body, song.get('rt', 2.4), song.get('wet', 0.3))
    # un filo di calore: taglio delle altissime
    y = np.convolve(y, [0.25, 0.5, 0.25], mode='same')
    y /= np.max(np.abs(y)) + 1e-9
    return (y * 0.8).astype(np.float32)


def mel(s):
    """'0:69:1 1:72:.5 ...' -> lista (battito, midi, durata in battiti)"""
    out = []
    for tok in s.split():
        a, b, c = tok.split(':')
        out.append((float(a), int(b), float(c)))
    return out


SONGS = {
    # Napoli: la canzone dei vicoli, la minore, mandolino e fisarmonica sopra una chitarra arpeggiata (6/8)
    'napoli': dict(bpm=132, meter=6, reps=3, rt=1.6, wet=.22,
                   prog=['A:m', 'A:m', 'D:m', 'A:m', 'E:7', 'E:7', 'A:m', 'E:7'],
                   parts=[dict(kind='arp', ins='piano', pat=[0, 2, 3, 1, 2, 3], oct=-12, vol=.7),
                          dict(kind='bass', ins='cello', vol=.5, len=.9),
                          dict(kind='pad', ins='accordion', vol=.55, **{'from': 1}),
                          dict(kind='mel', ins='mandolin', oct=12, vol=1.0)],
                   mel=mel('0:69:2 2:72:1 3:71:2 5:69:1 6:68:3 9:71:3 12:74:2 14:72:1 15:71:2 17:69:1 18:72:6 '
                           '24:76:2 26:74:1 27:72:2 29:71:1 30:72:3 33:69:3 36:68:2 38:69:1 39:71:2 41:72:1 42:71:6')),
    # il treno: archi che corrono e un clarinetto che guarda dal finestrino (re minore, poi fa)
    'treno': dict(bpm=104, reps=2, rt=2.0, wet=.26,
                  prog=['D:m', 'Bb:M', 'F:M', 'C:M', 'D:m', 'Bb:M', 'G:m', 'A:7'],
                  parts=[dict(kind='arp', ins='strings', pat=[0, 1, 2, 1, 0, 1, 2, 1], oct=0, vol=.55),
                         dict(kind='bass', ins='cello', vol=.6, fifth=True, len=.5),
                         dict(kind='pad', ins='strings', oct=12, vol=.3, **{'from': 1}),
                         dict(kind='mel', ins='clarinet', vol=.9)],
                  mel=mel('0:69:3 3:67:1 4:65:2 6:67:2 8:72:3 11:70:1 12:69:4 16:69:2 18:70:1 19:72:1 20:74:4 '
                          '24:72:2 26:70:2 28:69:4')),
    # Modena: la casa di Derna, piano e archi in do maggiore, caldo
    'modena': dict(bpm=78, reps=2, rt=2.6, wet=.32,
                   prog=['C:maj7', 'A:m7', 'F:maj7', 'G:7', 'C:maj7', 'E:m', 'F:M', 'G:7'],
                   parts=[dict(kind='arp', ins='piano', pat=[0, 1, 2, 3, 2, 1, 2, 1], oct=0, vol=.75),
                          dict(kind='bass', ins='cello', vol=.55, len=1.0),
                          dict(kind='pad', ins='strings', oct=12, vol=.35, **{'from': 1}),
                          dict(kind='mel', ins='piano', oct=12, vol=.9)],
                   mel=mel('0:64:1.5 1.5:67:.5 2:72:2 4:72:1 5:71:1 6:69:2 8:65:1.5 9.5:69:.5 10:72:2 12:74:1 13:72:1 14:71:2 '
                           '16:64:1.5 17.5:67:.5 18:72:2 20:71:1 21:72:1 22:76:2 24:77:1.5 25.5:76:.5 26:74:1 27:72:1 28:74:4')),
    # la ninna nanna della mamma: carillon e violoncello, la minore lenta
    'ninna': dict(bpm=62, meter=3, reps=2, rt=3.0, wet=.38,
                  prog=['A:m', 'F:M', 'C:M', 'E:7', 'A:m', 'D:m', 'E:7', 'A:m'],
                  parts=[dict(kind='bass', ins='cello', vol=.5, len=1.0),
                         dict(kind='arp', ins='piano', pat=[0, 1, 2], oct=0, vol=.45),
                         dict(kind='mel', ins='celesta', oct=12, vol=.8),
                         dict(kind='pad', ins='strings', oct=12, vol=.25, **{'from': 1})],
                  mel=mel('0:64:1 1:67:1 2:69:1 3:69:2 5:67:1 6:67:1 7:64:1 8:62:1 9:64:3 12:64:1 13:67:1 14:69:1 '
                          '15:71:2 17:69:1 18:68:1 19:69:1 20:71:1 21:69:3')),
    # Natale a Modena: celesta, archi e campanelle, sol maggiore
    'natale': dict(bpm=92, meter=3, reps=2, rt=2.8, wet=.34,
                   prog=['G:M', 'E:m', 'C:M', 'D:7', 'G:M', 'C:M', 'D:7', 'G:M'],
                   parts=[dict(kind='bass', ins='cello', vol=.5, len=.9),
                          dict(kind='pad', ins='strings', vol=.4),
                          dict(kind='arp', ins='celesta', pat=[0, 1, 2], oct=12, vol=.5, **{'from': 1}),
                          dict(kind='mel', ins='piano', oct=12, vol=.85)],
                   mel=mel('0:67:1 1:71:1 2:74:1 3:76:2 5:74:1 6:72:2 8:71:1 9:69:3 12:67:1 13:69:1 14:71:1 '
                           '15:72:2 17:71:1 18:69:1 19:67:1 20:69:1 21:67:3')),
    # la guerra e la sera: archi bassi e un pianoforte che cerca (re minore, sospeso)
    'notte': dict(bpm=56, reps=2, rt=3.2, wet=.4,
                  prog=['D:m', 'Bb:maj7', 'G:m', 'A:7'],
                  parts=[dict(kind='pad', ins='strings', oct=-12, vol=.45),
                         dict(kind='bass', ins='cello', vol=.45),
                         dict(kind='mel', ins='piano', oct=12, vol=.7)],
                  mel=mel('0:62:2 2:65:1 3:69:3 6:67:2 8:62:3 11:65:1 12:67:2 14:64:2')),
    # il finale: la riflessione, tutto l'insieme, do maggiore aperto
    'finale': dict(bpm=70, reps=2, rt=3.0, wet=.36,
                   prog=['C:M', 'G:M', 'A:m', 'F:M', 'C:M', 'G:M', 'F:M', 'G:7'],
                   parts=[dict(kind='arp', ins='piano', pat=[0, 1, 2, 3, 2, 1, 2, 1], vol=.6),
                          dict(kind='bass', ins='cello', vol=.5),
                          dict(kind='pad', ins='strings', oct=12, vol=.4, **{'from': 1}),
                          dict(kind='mel', ins='strings', oct=12, vol=1.2)],
                   mel=mel('0:64:2 2:67:2 4:71:3 7:69:1 8:72:4 12:69:2 14:71:2 16:72:2 18:74:2 20:76:4 '
                           '24:77:2 26:76:2 28:74:2 30:72:2')),
}


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, s in SONGS.items():
        y = render(s)
        p = os.path.join(OUT, name + '.ogg')
        # a pezzetti: libsndfile si pianta se gli si dà tutto il Vorbis in un colpo
        with sf.SoundFile(p, 'w', SR, 1, format='OGG', subtype='VORBIS', compression_level=0.55) as fh:
            for i in range(0, len(y), 4096):
                fh.write(y[i:i + 4096])
        print('%-8s %5.1f s  %4d KB' % (name, len(y) / SR, os.path.getsize(p) // 1024))


if __name__ == '__main__':
    main()
