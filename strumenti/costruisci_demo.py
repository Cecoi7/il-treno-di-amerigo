"""Costruisce la DEMO come gioco a parte (non la versione completa con un blocco).

Prende il gioco da Il-Treno-di-Amerigo/ e scrive consegna/Il-Treno-di-Amerigo-Demo/ (+ .zip):
  - non copia i capitoli che nella demo non si giocano (treno, Modena, Natale) né le loro frasi,
    né i giochi che stanno solo lì (slittino, battaglia di neve);
  - tiene le città che servono come sfondo al trailer finale;
  - tiene solo i suoni che si sentono nella demo, in mono e più leggeri;
  - toglie commenti e rientri dal codice.
Uso:  python strumenti/costruisci_demo.py
"""
import os, re, shutil, sys, zipfile

QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.dirname(QUI)
SRC = os.path.join(RADICE, 'Il-Treno-di-Amerigo')
OUT = os.path.join(RADICE, 'consegna', 'Il-Treno-di-Amerigo-Demo')

SUONI_DEMO = ['mare', 'mercato', 'fuoco', 'campana', 'fischio']
FUORI = ['src/story/treno.js', 'src/story/modena.js', 'src/story/natale.js',
         'src/minigames/slittino/slittino.js', 'src/minigames/neve/neve.js']
CAPITOLI_FUORI = ('treno_', 'modena_', 'natale_')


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
            elif not s.endswith('*/'):
                out.append(s)
            continue
        if s.startswith('//') or not s:
            continue
        out.append(s)
    return '\n'.join(out) + '\n'


def suono(nome):
    src = os.path.join(SRC, 'assets', 'audio', 'suoni', nome + '.ogg')
    dst = os.path.join(OUT, 'assets', 'audio', 'suoni', nome + '.ogg')
    try:
        import soundfile as sf
        dati, sr = sf.read(src, dtype='float32')
        if dati.ndim > 1:
            dati = dati.mean(axis=1)
        if sr >= 44100:  # rumori di fondo: a 22 kHz si sentono uguali
            n = len(dati) // 2 * 2
            dati = (dati[0:n:2] + dati[1:n:2]) * 0.5
            sr //= 2
        with sf.SoundFile(dst, 'w', sr, 1, format='OGG', subtype='VORBIS', compression_level=0.9) as f:
            for i in range(0, len(dati), 4096):
                f.write(dati[i:i + 4096])
    except Exception as e:  # se qualcosa va storto si copia l'originale
        print('  suono', nome, 'copiato com\'era:', e)
        shutil.copy(src, dst)


def scrivi(rel, testo):
    p = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8', newline='\n').write(testo)


def main():
    if os.path.exists(OUT):
        shutil.rmtree(OUT)
    carica = open(os.path.join(SRC, 'src', 'carica.js'), encoding='utf-8').read()
    lista = re.findall(r"'([^']+\.js)'", carica)
    for f in FUORI:
        assert f in lista, 'file non più nell\'elenco: ' + f
        carica = carica.replace("  '%s',\n" % f, '')
    scrivi('src/carica.js', carica)
    for rel in lista:
        if rel in FUORI:
            continue
        t = open(os.path.join(SRC, rel), encoding='utf-8').read()
        if rel == 'src/lib/three.min.js':
            scrivi(rel, t); continue
        if rel == 'src/core/avvio.js':
            vecchio = 'const CH={guerra:chGuerra,napoli:chNapoli,treno:chTreno,modena:chModena,natale:chNatale};'
            assert vecchio in t, 'riga dei capitoli cambiata in avvio.js'
            t = t.replace(vecchio, 'const CH={guerra:chGuerra,napoli:chNapoli};')
        if rel == 'src/audio/suoni.js':
            vecchio = "function sndEl(name,loop){"
            assert vecchio in t
            t = t.replace(vecchio, "const SND_DEMO=" + repr(SUONI_DEMO).replace(' ', '') + ";function sndEl(name,loop){if(!SND_DEMO.includes(name))return new Audio();")
        if rel == 'data/testi.js':  # niente frasi dei capitoli che non ci sono (niente spoiler nel file)
            t = '\n'.join(r for r in t.split('\n') if not r.strip().startswith(CAPITOLI_FUORI))
        scrivi(rel, asciuga(t))
    shutil.copy(os.path.join(SRC, 'src', 'core', 'errori.js'), os.path.join(OUT, 'src', 'core', 'errori.js'))
    os.makedirs(os.path.join(OUT, 'src', 'ui'), exist_ok=True)
    shutil.copy(os.path.join(SRC, 'src', 'ui', 'stile.css'), os.path.join(OUT, 'src', 'ui', 'stile.css'))
    shutil.copy(os.path.join(SRC, 'demo.html'), os.path.join(OUT, 'demo.html'))
    shutil.copytree(os.path.join(SRC, 'assets', 'audio', 'musica'), os.path.join(OUT, 'assets', 'audio', 'musica'))
    os.makedirs(os.path.join(OUT, 'assets', 'audio', 'suoni'))
    for n in SUONI_DEMO:
        suono(n)
    shutil.copy(os.path.join(SRC, 'assets', 'audio', 'suoni', 'CREDITI.txt'), os.path.join(OUT, 'assets', 'audio', 'suoni', 'CREDITI.txt'))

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
