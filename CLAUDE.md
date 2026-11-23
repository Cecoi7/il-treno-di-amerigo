# Il Treno di Amerigo

Gioco 3D in prima persona per PC, in italiano. Si cammina nella Napoli del 1946 e si prende il «treno della felicità» verso Modena, nei panni del bambino Amerigo.
- **Origine:** progetto scolastico ispirato al romanzo di Viola Ardone. Il gruppo è Edoardo Masciantonio, Dieng Penda, Andrea Fallucchi e Manuel Aliberti.
- **Fine:** il gioco si ferma alla fine dell'inverno a Modena, per non rovinare il resto del libro. L'ultima scena è la riflessione poetica del gruppo.

## Vincoli assoluti (valgono in ogni sessione e non si discutono)
1. **Niente nuovi minigiochi.** La logica di quelli esistenti non si cambia: solo correzioni di bug, grafica e fluidità. I test in `tests/` la bloccano.
2. **Il finale resta poetico e malinconico:** nessuna schermata di vittoria, nessun punteggio celebrativo, nessun fuoco d'artificio.
3. **Il mondo resta aperto.** **Solo PC.**
4. **Tutto è originale.** Niente testi copiati dal romanzo o dal film, niente asset presi da quelle opere. I dialoghi sono scritti in italiano, fedeli al 1946 (va bene un po' di napoletano comprensibile).
5. **I punti chiave della storia (K1–K32 in `docs/AUDIT.md`) restano**, nello stesso ordine. Se ne può migliorare la messa in scena.
6. **Niente segnaposto:** niente cubi grigi, niente TODO visibili, niente audio mancante.
7. **Le regole di stile del gruppo:**
   - prima persona (la terza persona resta una scelta nel menu di pausa);
   - colori smorzati e caldi;
   - niente grana o «puntini» di base;
   - niente timer né conti alla rovescia;
   - Napoli appena bombardata, Modena benestante;
   - la camera non finisce mai dentro le case o sotto terra;
   - il gioco deve restare fluido.
8. **Non si cambia lo stack** (three.js r128, script classici, exe con Edge) senza un'approvazione esplicita.

## Architettura (dettagli in `docs/ARCHITETTURA.md`)
```
Il-Treno-di-Amerigo/          il gioco (tutta questa cartella finisce nell'exe)
  index.html, demo.html       pagine: caricano src/core/errori.js e src/carica.js
  src/carica.js               L'UNICO elenco degli script, nell'ordine di esecuzione
  src/lib/three.min.js        three.js r128
  src/core/                   game loop e input (gioco.js), avvio/menu/salvataggi (avvio.js), errori
  src/rendering/motore.js     renderer, post-processing, materiali, texture procedurali, qualità
  src/world/                  facciate e città, Napoli, il viaggio, Modena, scene animate
  src/characters/             personaggi e animazioni
  src/story/                  un file per capitolo + finale + regia (regia.js)
  src/minigames/<gioco>/      una cartella per minigioco (logica bloccata dai test)
  src/audio/                  suoni d'ambiente
  src/ui/                     titolo, trailer, CSS
  data/testi.js               TUTTE le frasi della storia (si modificano qui, non nel codice)
  data/scene.js               il menu «Scegli una scena»
  assets/audio/{musica,suoni} i file .ogg (licenze: docs/CREDITI.md)
strumenti/                    build dell'exe e della demo, banchi di prova, misure
tests/                        test automatici (node)
docs/                         AUDIT, DESIGN, ARCHITETTURA, ROADMAP, CREDITI, COME-SI-GIOCA
```

## Convenzioni
- **Script classici che condividono globali** (niente moduli ES: l'exe apre il gioco da `file://`). Un file nuovo va inserito in `src/carica.js` al punto giusto.
- **I testi nuovi vanno in `data/testi.js`** come `capitolo_NNN: "…"` e si usano come `TESTI.capitolo_NNN`.
- **I commenti nel codice sono in italiano.** Nelle righe di codice compresso si usa `/* */`, mai `//`: un `//` commenta tutto quello che segue.
- **Ogni modifica all'aspetto deve sembrare migliore di prima:** va mostrato uno screenshot prima/dopo. Il gruppo ha già rifiutato due rifacimenti grafici.
- **Commit in italiano**, uno per passo logico, sul branch `riorganizzazione`.
  - Git è quello incluso in Visual Studio: `C:\Program Files\Microsoft Visual Studio\2022\Community\Common7\IDE\CommonExtensions\Microsoft\TeamFoundation\Team Explorer\Git\cmd\git.exe`.

## Comandi
- **Giocare durante lo sviluppo:** `python -m http.server 8765` dalla radice, poi aprire `http://localhost:8765/Il-Treno-di-Amerigo/index.html`. Funziona anche il doppio clic su `index.html`.
- **Test:** `node tests/esegui.js`.
- **Partita completa automatica:** avviare `python strumenti/shotsrv.py`, poi aprire `http://127.0.0.1:8765/strumenti/prova.html`. Il diario va in `strumenti/shots/diario.txt`.
- **Prestazioni:** con `shotsrv.py` avviato, aprire `http://127.0.0.1:8765/strumenti/misura.html#napoli,treno,modena,q=medio,tag=nome`. I risultati vanno in `strumenti/shots/misure-nome.json`.
  - Usare Edge in una finestra vera: il pannello nascosto dell'app va a 1–2 fps.
  - Per una finestra di prova fuori dallo schermo servono `--disable-features=CalculateNativeWinOcclusion --disable-backgrounding-occluded-windows --disable-renderer-backgrounding --disable-background-timer-throttling`. Senza, Windows la considera coperta appena si apre un'altra finestra ed Edge smette di disegnare (0 fps), anche se il gioco non ha nessun problema.
- **Build:**
  - Exe: `python strumenti/costruisci_exe.py` scrive `consegna/Il Treno di Amerigo.exe`.
  - Demo: `python strumenti/costruisci_demo.py`.
