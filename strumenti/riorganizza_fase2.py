"""Fase 2 (eseguito una volta sola, tenuto per memoria): sposta il gioco da js/ alle cartelle src/.

I file vengono divisi solo ai confini delle funzioni di primo livello e l'ordine di esecuzione resta
identico a prima: cambia dove sta il codice, non cosa fa. Il vecchio codice dei minigiochi 2D (mai
chiamato dai capitoli) viene tolto.
"""
import os, shutil, subprocess

QUI = os.path.dirname(os.path.abspath(__file__))
G = os.path.join(os.path.dirname(QUI), 'Il-Treno-di-Amerigo')
JS = os.path.join(G, 'js')
US = '"use strict";\n'

def righe(f):
    return open(os.path.join(JS, f), encoding='utf-8').read().split('\n')

# (file nuovo, file vecchio, [intervalli di righe 1-based inclusi]) — nell'ordine di caricamento
PEZZI = [
    ('src/rendering/motore.js', '01-motore.js', [(1, None)]),
    ('src/world/citta.js', '02-facciate-e-citta.js', [(1, None)]),
    ('src/characters/personaggi.js', '03-personaggi.js', [(1, None)]),
    ('src/core/gioco.js', '04-gioco.js', [(1, None)]),
    ('src/world/napoli.js', '05-napoli.js', [(1, None)]),
    ('src/world/viaggio.js', '06-viaggio.js', [(1, None)]),
    ('src/world/modena.js', '07-modena.js', [(1, None)]),
    ('src/ui/titolo.js', '08-titolo-minigiochi.js', [(1, 33), (35, 35)]),
    ('src/minigames/violino/canzone.js', '08-titolo-minigiochi.js', [(43, 45)]),
    ('src/story/guerra.js', '09-capitoli.js', [(1, 52)]),
    ('src/story/napoli.js', '09-capitoli.js', [(53, 273)]),
    ('src/story/treno.js', '09-capitoli.js', [(274, 345)]),
    ('src/story/modena.js', '09-capitoli.js', [(346, 509)]),
    ('src/story/natale.js', '09-capitoli.js', [(510, 613)]),
    ('src/story/finale.js', '09-capitoli.js', [(614, None)]),
    ('src/ui/trailer.js', '09b-trailer.js', [(1, None)]),
    ('src/audio/suoni.js', '09c-suoni.js', [(1, None)]),
    ('src/minigames/comune/g3.js', '09d-giochi3d.js', [(1, 15)]),
    ('src/minigames/pezze/pezze.js', '09d-giochi3d.js', [(16, 40)]),
    ('src/minigames/slittino/collina.js', '09d-giochi3d.js', [(41, 54)]),
    ('src/minigames/slittino/slittino.js', '09d-giochi3d.js', [(55, 73)]),
    ('src/minigames/neve/neve.js', '09d-giochi3d.js', [(74, 97)]),
    ('src/world/animazioni.js', '09d-giochi3d.js', [(98, 120)]),
    ('src/ui/trailer-demo.js', '09d-giochi3d.js', [(121, None)]),
    ('src/minigames/comune/g3-scritte.js', '09e-giochi3d-2.js', [(1, 16)]),
    ('src/minigames/rimbalzi/rimbalzi.js', '09e-giochi3d-2.js', [(17, 44)]),
    ('src/minigames/parole/parole.js', '09e-giochi3d-2.js', [(45, 76)]),
    ('src/minigames/tabelline/tabelline.js', '09e-giochi3d-2.js', [(77, 100)]),
    ('src/minigames/violino/violino.js', '09e-giochi3d-2.js', [(101, 129)]),
    ('src/minigames/mazurka/mazurka.js', '09e-giochi3d-2.js', [(130, None)]),
    ('src/story/regia.js', '09f-regia.js', [(1, None)]),
    ('src/core/avvio.js', '10-avvio.js', [(1, None)]),
]

def main():
    git = r'C:\Program Files\Microsoft Visual Studio\2022\Community\Common7\IDE\CommonExtensions\Microsoft\TeamFoundation\Team Explorer\Git\cmd\git.exe'
    usate = {}
    for nuovo, vecchio, iv in PEZZI:
        r = righe(vecchio)
        out = []
        for a, b in iv:
            out += r[a - 1:(b if b else len(r))]
            usate.setdefault(vecchio, set()).update(range(a, (b if b else len(r)) + 1))
        testo = '\n'.join(out).rstrip('\n') + '\n'
        if not testo.startswith(US):
            testo = US + testo
        p = os.path.join(G, nuovo)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        open(p, 'w', encoding='utf-8', newline='\n').write(testo)
    # controllo: delle righe non usate in 08 deve restare solo il vecchio codice 2D
    r08 = righe('08-titolo-minigiochi.js')
    tolte = [i for i in range(1, len(r08) + 1) if i not in usate['08-titolo-minigiochi.js']]
    print('righe tolte da 08 (vecchi minigiochi 2D):', tolte[0], '..', tolte[-1], 'totale', len(tolte))
    for f in ('09-capitoli.js', '09d-giochi3d.js', '09e-giochi3d-2.js'):
        mancano = [i for i in range(1, len(righe(f)) + 1) if i not in usate[f]]
        assert not mancano, (f, mancano)
    # file che si spostano interi
    os.makedirs(os.path.join(G, 'src', 'lib'), exist_ok=True)
    os.makedirs(os.path.join(G, 'assets', 'audio'), exist_ok=True)
    mosse = [('js/three.min.js', 'src/lib/three.min.js'), ('js/errori.js', 'src/core/errori.js'),
             ('css/stile.css', 'src/ui/stile.css'), ('musica', 'assets/audio/musica'), ('suoni', 'assets/audio/suoni')]
    for a, b in mosse:
        subprocess.run([git, 'mv', a, b], cwd=G, check=True)
    for f in os.listdir(JS):
        subprocess.run([git, 'rm', '-q', 'js/' + f], cwd=G, check=True)
    print('fatto')

if __name__ == '__main__':
    main()
