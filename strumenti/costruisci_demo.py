"""Costruisce la DEMO come gioco a parte (non la versione completa con un blocco).

Prende il gioco da Il-Treno-di-Amerigo/ e scrive consegna/Il-Treno-di-Amerigo-Demo/:
  - toglie il codice dei capitoli che nella demo non si giocano (treno, Modena, Natale)
    e dei giochi che stanno solo lì (slittino, battaglia di neve, tabelline, memory, violino);
  - tiene le città che servono come sfondo al trailer finale;
  - tiene solo i suoni che si sentono nella demo, in mono e piu' leggeri;
  - toglie commenti e rientri dal codice.
Uso:  python strumenti/costruisci_demo.py
"""
import os, re, shutil, sys, zipfile

QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.dirname(QUI)
SRC = os.path.join(RADICE, 'Il-Treno-di-Amerigo')
OUT = os.path.join(RADICE, 'consegna', 'Il-Treno-di-Amerigo-Demo')

SUONI_DEMO = ['mare', 'mercato', 'fuoco', 'campana', 'fischio']

# funzioni di primo livello da togliere, file per file
VIA = {
    '08-titolo-minigiochi.js': ['memoryGame', 'quizGame', 'snowGame'],
    '09d-giochi3d.js': ['giocoSlitta', 'giocoNeve'],
}


def blocchi_via(testo, nomi):
    """Toglie le funzioni di primo livello indicate: dalla riga 'function nome(' alla prossima riga che inizia in colonna 0."""
    righe = testo.split('\n')
    out, salta = [], False
    for r in righe:
        if salta:
            if r and not r[0].isspace() and not r.startswith('}'):
                salta = False
            else:
                continue
        if any(re.match(r'^(async\s+)?function\s+' + n + r'\(', r) for n in nomi):
            salta = True
            continue
        out.append(r)
    return '\n'.join(out)


def capitoli_via(testo):
    """Nel file dei capitoli toglie tutto da chTreno fino a poem (treno, Modena, Natale)."""
    a = testo.index('async function chTreno(')
    b = testo.index('async function poem(')
    # dopo il Natale iniziano le cose comuni (poemSkip, poemWait, poem...): si taglia solo fino lì
    for segno in ('let poemSkip', 'function poemWait('):
        i = testo.find(segno, a)
        if 0 <= i < b:
            b = i
    return testo[:a] + testo[b:]


def asciuga(testo):
    """Toglie le righe di solo commento e i rientri. Prudente: non tocca i commenti a fine riga."""
    out, in_blocco = [], False
    for r in testo.split('\n'):
        s = r.strip()
        if in_blocco:
            if '*/' in s:
                in_blocco = False
            continue
        if s.startswith('/*'):
            if '*/' not in s:
                in_blocco = True
            elif s.endswith('*/'):
                pass
            else:
                out.append(s)
            continue
        if s.startswith('//') or not s:
            continue
        out.append(s)
    return '\n'.join(out) + '\n'


def suono(nome):
    src = os.path.join(SRC, 'suoni', nome + '.ogg')
    dst = os.path.join(OUT, 'suoni', nome + '.ogg')
    try:
        import soundfile as sf
        dati, sr = sf.read(src, dtype='float32')
        if dati.ndim > 1:
            dati = dati.mean(axis=1)
        # rumori di fondo: a 22 kHz si sentono uguali (media di due campioni = filtro semplice contro i fischi)
        if sr >= 44100:
            n = len(dati) // 2 * 2
            dati = (dati[0:n:2] + dati[1:n:2]) * 0.5
            sr //= 2
        with sf.SoundFile(dst, 'w', sr, 1, format='OGG', subtype='VORBIS', compression_level=0.9) as f:
            for i in range(0, len(dati), 4096):
                f.write(dati[i:i + 4096])
    except Exception as e:  # se qualcosa va storto si copia l'originale
        print('  suono', nome, 'copiato com\'era:', e)
        shutil.copy(src, dst)


def main():
    if os.path.exists(OUT):
        shutil.rmtree(OUT)
    os.makedirs(os.path.join(OUT, 'js'))
    os.makedirs(os.path.join(OUT, 'suoni'))
    shutil.copytree(os.path.join(SRC, 'css'), os.path.join(OUT, 'css'))
    for f in ('three.min.js',):
        shutil.copy(os.path.join(SRC, 'js', f), os.path.join(OUT, 'js', f))

    for f in sorted(os.listdir(os.path.join(SRC, 'js'))):
        if not f.endswith('.js') or f == 'three.min.js':
            continue
        t = open(os.path.join(SRC, 'js', f), encoding='utf-8').read()
        if f == '09-capitoli.js':
            t = capitoli_via(t)
        if f in VIA:
            t = blocchi_via(t, VIA[f])
        if f == '10-avvio.js':
            vecchio = 'const CH={guerra:chGuerra,napoli:chNapoli,treno:chTreno,modena:chModena,natale:chNatale};'
            assert vecchio in t, 'riga dei capitoli cambiata in 10-avvio.js'
            t = t.replace(vecchio, 'const CH={guerra:chGuerra,napoli:chNapoli};')
        if f == '09c-suoni.js':
            vecchio = "function sndEl(name,loop){"
            assert vecchio in t
            t = t.replace(vecchio, "const SND_DEMO=" + repr(SUONI_DEMO).replace(' ', '') + ";function sndEl(name,loop){if(!SND_DEMO.includes(name))return new Audio();")
        open(os.path.join(OUT, 'js', f), 'w', encoding='utf-8').write(asciuga(t))

    html = open(os.path.join(SRC, 'demo.html'), encoding='utf-8').read()
    open(os.path.join(OUT, 'demo.html'), 'w', encoding='utf-8').write(html)
    for n in SUONI_DEMO:
        suono(n)
    shutil.copy(os.path.join(SRC, 'suoni', 'CREDITI.txt'), os.path.join(OUT, 'suoni', 'CREDITI.txt'))

    z = OUT + '.zip'
    if os.path.exists(z):
        os.remove(z)
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for base, _, files in os.walk(OUT):
            for f in files:
                p = os.path.join(base, f)
                zf.write(p, os.path.relpath(p, os.path.dirname(OUT)))
    tot = sum(os.path.getsize(os.path.join(b, f)) for b, _, fs in os.walk(OUT) for f in fs)
    print('demo: %.2f MB su disco, zip %.2f MB' % (tot / 1e6, os.path.getsize(z) / 1e6))


if __name__ == '__main__':
    sys.exit(main())
