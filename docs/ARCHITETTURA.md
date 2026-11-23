# Architettura

## Come parte il gioco
1. `index.html` carica `src/core/errori.js`, che se qualcosa va storto mostra un messaggio invece di uno schermo nero.
2. Poi carica `src/carica.js`, che contiene l'unico elenco degli script e li fa partire in ordine con `document.write`. Questo metodo funziona anche da `file://`, come fa l'exe.
3. L'ultimo script è `src/core/avvio.js`: fa partire il loop, il trailer e poi la copertina con il menu.
4. «Inizia» oppure «Scegli una scena» chiamano `startFrom(id)`, che fa queste cose in ordine:
   - `TOKEN++`, così le scene ancora in corso capiscono che devono fermarsi;
   - `resetRun()`;
   - `runFrom(id)`, che esegue i capitoli di `SEQ` uno dopo l'altro e alla fine `finale()`.

## Ordine dei file (`src/carica.js`)
Prima i dati (`data/`), poi motore, città, personaggi, gioco, mondi, titolo, capitoli, trailer, suoni, minigiochi, regia e avvio.

L'ordine è quello di prima della riorganizzazione. I file sono stati divisi solo dove finiscono le funzioni, quindi il comportamento è identico. Le dipendenze sono circolari, cioè ogni file usa globali di altri file, ma le funzioni vengono chiamate solo dopo che tutto è stato caricato.

## Lo stato del gioco
| Cosa | Dove |
|---|---|
| Giocatore `P`, `playing`, `curChapter`, `STATS` | `src/core/gioco.js` (in cima) |
| `TOKEN`: cambia a ogni nuova partita o scena, e le attese vecchie si annullano | `src/rendering/motore.js` |
| Mondo, attori, interazioni, `hooks` (funzioni chiamate a ogni fotogramma) | `src/rendering/motore.js` (`world`, `clearWorld`) |
| Flag della storia di un capitolo (`Q`, `QS`) | dentro la funzione del capitolo, `src/story/*.js` |
| Macchina a stati della storia, salvataggi | `src/core/storia.js` (Fase 3) |
| Salvataggi | `localStorage`: `treno-save` (automatico) e `treno-save-manuale` |
| Impostazioni | `localStorage`: `treno-qual2` (preset), `treno-fps`, `treno-guide`, `treno-opzioni` |

## Moduli
- **core/**
  - `gioco.js`: input, movimento, camera, dialoghi (`say`, `N`, `choose`), interazioni, HUD, loop;
  - `avvio.js`: flusso dei capitoli, menu, pausa, impostazioni.
- **rendering/motore.js:** renderer WebGL, post-processing (inchiostro, grading, vignettatura, bloom), materiali (`mat`, `mc`), texture su canvas (`ctex`, `T`), ambienti e luci (`setEnv`), preset di qualità.
- **world/**
  - `citta.js`: facciate e città procedurali;
  - `napoli.js`, `viaggio.js` (treno e campagna) e `modena.js`: le zone;
  - `animazioni.js`: corda, tappeti, piccioni.
- **characters/personaggi.js:** persone in 3D, vestiti, animazioni, emote.
- **story/**
  - `guerra.js`, `napoli.js`, `treno.js`, `modena.js`, `natale.js`, `finale.js`: i capitoli;
  - `regia.js`: musica, primi piani, controcampi.
- **minigames/**
  - `comune/`: HUD e aiuti dei giochi 3D;
  - una cartella per gioco: pezze, rimbalzi, parole, tabelline, violino, slittino, neve, mazurka. Le galline restano nel capitolo di Modena.
- **audio/suoni.js:** ambienti sonori in loop dalle registrazioni in `assets/audio/suoni`.
- **ui/:**
  - copertina e titolo, trailer, finale della demo, `stile.css` (con i font incorporati);
  - `opzioni.js`: grafica, audio, controlli, tasti, controller, tutto salvato in `treno-opzioni`.
- **core/storia.js:** la storia come macchina a stati (si va solo al capitolo seguente, ogni punto chiave si segna una volta) e i salvataggi automatico e manuale. È JavaScript puro, provato dai test.

## Prestazioni (`src/rendering/motore.js`, `src/core/gioco.js`)
- **Oggetti piccolissimi:** `cullPiccoli` non disegna gli oggetti che sullo schermo misurano meno di un pixel di raggio (la soglia dipende dal preset).
- **Ombre per zona:** `mergeStatic` fonde le cose ferme per materiale. Per le ombre `ombrePerZona` ne fa copie a quadrati di 24 m, fatte solo dei vertici, che esistono solo mentre si disegna la mappa delle ombre (`soloOmbra`). Il sole quindi disegna solo le zone vicine e non tutta la città.
- **Aggiornamento delle ombre:** la mappa delle ombre si ridisegna quando Amerigo si sposta di qualche metro o ogni pochi fotogrammi.
- **Memoria:** `liberaScena` libera geometrie, materiali e texture quando si cambia scena, e tiene quelli in cache.

## Dati separati dal codice
- `data/testi.js` contiene 560 frasi della storia (narrazione, dialoghi, scelte, obiettivi, schede) e i capitoli le usano come `TESTI.napoli_014`.
- Restano nel codice solo le frasi composte con un valore che cambia, per esempio «… '+best+' rimbalzi».
- `data/scene.js` contiene l'elenco delle scene del menu.

## Build
- **`strumenti/costruisci_exe.py`:**
  1. Mette tutta la cartella `Il-Treno-di-Amerigo/` (tranne `demo.html`) in uno zip dentro un exe C#, compilato con il `csc.exe` di Windows.
  2. All'avvio l'exe estrae il gioco in `%LOCALAPPDATA%\IlTrenoDiAmerigo`.
  3. Poi apre Edge in modalità app su `index.html`.
- **`strumenti/costruisci_demo.py`:** fa la stessa cosa senza i capitoli treno, Modena e Natale, senza le loro frasi e senza i giochi slittino e neve.
