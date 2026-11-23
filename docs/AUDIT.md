# Audit — «Il Treno di Amerigo» (stato al 23/11/2026, tag `pre-riorganizzazione`)

Analisi fatta senza modificare il gioco. I dettagli completi, con file e righe, sono in:

| File | Contenuto |
|---|---|
| [_audit/architettura.md](_audit/architettura.md) | stack, avvio, exe, mappa dei moduli, stato, codice morto e duplicato, proposta di cartelle |
| [_audit/storia-e-minigiochi.md](_audit/storia-e-minigiochi.md) | storia in ordine, punti chiave K1–K32, finale, regole esatte dei minigiochi, salvataggi, rischi della storia |
| [_audit/dialoghi.md](_audit/dialoghi.md) | tutte le 578 battute con file e riga (generato in automatico) |
| [_audit/bug-e-asset.md](_audit/bug-e-asset.md) | inventario asset e bug B1–B20 con i passi per riprodurli |
| [_audit/misure-prima-medio.json](_audit/misure-prima-medio.json), [_audit/misure-prima-alto.json](_audit/misure-prima-alto.json) | misure grezze delle performance |

## 1. Stack reale

- **Motore:** three.js **r128** (`js/three.min.js`), nessun'altra libreria. JavaScript classico, senza moduli ES, senza bundler e senza npm.
- **Script:** 17 script caricati in ordine da `index.html`, che condividono variabili globali.
- **Audio:** Web Audio per gli effetti sintetizzati, più elementi `<audio>` per gli `.ogg` di `musica/` e `suoni/`.
- **Font:** 6 font WOFF2 incorporati in base64 dentro `css/stile.css`. Sono 307 dei 337 KB del file.
- **Come si avvia (sviluppo):** `python -m http.server 8765` dalla radice, poi `http://localhost:8765/Il-Treno-di-Amerigo/index.html`. Funziona anche con doppio clic su `index.html`, perché non usa fetch.
- **Come si compila:** `python strumenti/costruisci_exe.py`.
  - Lo script compila con `csc.exe` di Windows un piccolo programma C# (`Treno.cs`) che contiene uno zip del gioco.
  - All'avvio l'exe estrae il gioco in `%LOCALAPPDATA%\IlTrenoDiAmerigo` e apre Edge in modalità app su `file:///…/index.html`, con un profilo dedicato dove restano i salvataggi.
  - L'exe pesa 4,22 MB.
- **Demo:** `demo.html` è uguale a `index.html` più `TRENO_DEMO=true`, che limita il gioco ai primi due capitoli. `costruisci_demo.py` invece taglia il codice cercando i nomi delle funzioni, quindi è fragile se le funzioni si rinominano.
- **Strumenti di prova:**
  - `strumenti/prova.html` con `autopilota.js` gioca da solo l'intera storia.
  - `strumenti/misura.html` misura le performance. È nuovo, fatto per questo audit.
  - `strumenti/shotsrv.py` riceve i risultati.

## 2. Architettura

- **Il grafo delle dipendenze è ciclico.** Ogni file usa globali definite negli altri: per esempio 01 usa 02, 03 e 04, e 04 usa 08, 09 e 10. L'ordine degli script quindi non riflette le dipendenze. Funziona solo perché le funzioni vengono chiamate dopo che tutti i file sono stati caricati.
- **Dove vive lo stato:**
  - `04-gioco.js:3-5` contiene il giocatore `P`, `playing`, `curChapter` e `STATS`.
  - `01:16` contiene `TOKEN`, che annulla le scene vecchie.
  - `01:493-496` contiene il mondo, gli attori e le interazioni.
  - Le flag di storia sono gli oggetti `Q` e `QS` locali a ogni capitolo, in `09-capitoli.js`.
  - Ci sono 4 chiavi in localStorage: `treno-save` (solo l'id del capitolo), `treno-qual2`, `treno-fps` e `treno-guide`.
- **Storia e testi:** sono tutti in `09-capitoli.js`, 578 stringhe mescolate alla regia.
- **Codice morto** (verificato con ricerca, circa il 2-3% del codice):
  - i 5 vecchi minigiochi 2D in `08`, cioè `stonesGame`, `memoryGame`, `quizGame`, `snowGame` e `danceGame`, più `rhythm`. Sono gli unici con conti alla rovescia;
  - `paintSky`, `texLand`, `texFar`, `texMid`, `texNear`, `texCurtain`, `texSparkle`, `chickenFrames`, `dogFrames`, `roofCone`, `Npres` e `ray`;
  - `setMode`, che ha il corpo vuoto;
  - il suono `suoni/neve-passi.ogg`, mai usato.
- **Codice duplicato:**
  - `steamWhistle` è definita due volte (01:39 e 08:18);
  - `musicFade` e `line` sono ridefinite da `09f`;
  - le coppie `buildingDetail`/`buildingDetail0` e `vicolo`/`vicolo0` vanno riunite.

## 3. Inventario degli asset

| Tipo | Quantità | Peso |
|---|---|---|
| Musiche `musica/*.ogg` (31–65 s, composte per il gioco) | 7 | 2,2 MB |
| Suoni `suoni/*.ogg` (BigSoundBank, CC0) | 9 | 1,6 MB |
| Font incorporati nel CSS | 6 | 0,31 MB |
| three.js r128 | 1 | 0,60 MB |
| Codice del gioco (js + css + html) | 18 | 0,6 MB |
| **Cartella del gioco** | | **5,18 MB** |
| **Exe** | | **4,22 MB** |

- **Modelli e texture:** sono generati tutti dal codice, non ci sono file 3D né immagini.
- **Texture:** tutte su canvas e in cache. Sette sono 512×512, due 512×256, circa dieci 256×256, e ci sono le varianti di facciata 256×304. In tutto si stimano 40–50 MB di memoria video.
- **Triangoli dei modelli:**
  - persone: 6–10 mila triangoli l'una;
  - mare: 24 mila;
  - locomotiva con 4 vagoni: circa 7 mila.
- **Instancing:** finestre, città lontana ed erba usano `InstancedMesh`. Le parti statiche e i personaggi hanno le geometrie fuse.

## 4. Storia, punti chiave e finale

- **Ordine dei capitoli:**
  1. trailer;
  2. copertina e menù;
  3. **Guerra**: Napoli 1943, il rifugio;
  4. **Napoli**: 1946, il vicolo, le pezze, le scarpe, il porto e la partenza;
  5. **Treno**;
  6. **Modena**: la nebbia, Derna, Rosa, Rivo, le galline, la scuola, Alcide e il violino;
  7. **Natale**: le castagne, la battaglia di neve, la mazurka, la casa di Derna;
  8. **Finale**.
- **Il finale:** sei strofe poetiche su sei luoghi diversi, poi i crediti che scorrono con la nota che il gioco si ferma a metà e il libro continua, poi il ritorno al titolo. Non ci sono schermate di vittoria.
- **I 32 punti chiave** K1–K32 sono in [storia-e-minigiochi.md §2](_audit/storia-e-minigiochi.md). Sono la lista che si usa per verificare che nulla cambi.

## 5. Minigiochi esistenti (logica da non cambiare)

| Gioco | Dove | Regola attuale |
|---|---|---|
| Pezze nel vento | Napoli | 12 pezze che volano. Si prendono se sono sotto quota 2,4 e a distanza² < 1,7. Senza tempo |
| Rimbalzi | Napoli, con Tommasino | 3 tiri e conta il record. Tommasino batte chi fa 5 o meno |
| Parole (memory) | Treno | 12 carte, 6 coppie. Restituisce il numero di mosse |
| Tabelline | Modena, a scuola | 6 domande. Restituisce le risposte giuste |
| Violino | Modena, da Alcide | 28 note, finestra di ±0,18 s. Restituisce colpite/28 |
| Galline | Modena | 7 galline nel recinto, 5 da prendere. Si attiva dopo Rivo |
| Slittino | Natale | 10 porte. Finisce a z ≥ −40 |
| Battaglia di neve | Natale | Vince chi arriva prima a 8 colpi |
| Mazurka | Natale | 4 giri da 3, 4, 5 e 6 passi, 2 tentativi per giro |
| Schivare le bombe | Guerra | Corsa al rifugio senza sconfitta |

Nessun minigioco attivo ha un limite di tempo o un conto alla rovescia. I dettagli sono in [storia-e-minigiochi.md §5](_audit/storia-e-minigiochi.md).

## 6. Performance

- **Macchina:** Intel Iris Xe con i5-1135G7, schermo 1920×1080.
- **Browser:** Edge 158 con finestra di gioco a 1280×720, come nell'exe.
- **Metodo:** 12 secondi di gioco in ogni punto, con il personaggio fermo e i dialoghi che avanzano.

| Punto | Preset | FPS medio | FPS minimo (½ s) | 1% low | Draw call | Triangoli | Heap JS | Risoluzione dinamica |
|---|---|---|---|---|---|---|---|---|
| Napoli, vicolo | Medio | **36** | 23 | 5 | 1492 | 914 k | 52 MB | 0,62 |
| Treno, vagone | Medio | **29** | 49 | 0,6 | 387 | 310 k | 74 MB | 0,87 |
| Modena, aia | Medio | **53** | 26 | 11 | 759 | 252 k | 69 MB | 0,99 |
| Napoli, vicolo | Alto | 31 | 20 | 1,8 | 1459 | 642 k | 37 MB | 0,62 |
| Treno, vagone | Alto | 28 | 47 | 0,5 | 389 | 310 k | 76 MB | 0,87 |
| Modena, aia | Alto | 56 | 30 | 14 | 768 | 252 k | 63 MB | 1,00 |

| Caricamento | Medio | Alto |
|---|---|---|
| Pagina caricata (onload) | 0,9 s | 4,5 s |
| Menù pronto (trailer saltato) | 3,2 s | 8,1 s |
| Errori in console | 0 | 0 |

**Cosa vuol dire:**
- **Napoli è lontana dall'obiettivo dei 60 FPS.** Ha circa 1500 draw call e quasi un milione di triangoli per fotogramma. La risoluzione dinamica scende al 62% e il gioco resta comunque a 30–36 FPS.
- **Il treno ha scatti lunghi.** Il fotogramma peggiore supera i 700 ms, e la media bassa con il minimo alto indica blocchi isolati, probabilmente costruzioni o compilazioni di shader durante la scena.
- **Il carico ricade sulle draw call e sui triangoli delle ombre e dei personaggi, non sulle texture.**
- **La memoria non è ancora misurata su 30 minuti.** Per costruzione però perde materiali e texture a ogni cambio scena: vedi B3.

## 7. Bug

L'elenco completo, con i passi per riprodurli, è in [bug-e-asset.md §B](_audit/bug-e-asset.md). I principali:

| # | Gravità | Bug |
|---|---|---|
| B1 | **Critico** | Con «Torna al titolo» o «Ricomincia» durante un minigioco 3D, il minigioco resta attivo (`G3`), perché `clearWorld` azzera gli hook e `g3Stop` non viene chiamato. Nella partita dopo Amerigo non si muove e l'HUD del gioco resta a schermo |
| B2 | Importante | La pausa non ferma il gioco: slittino e battaglia di neve continuano e i tasti arrivano ancora al minigioco |
| B3 | Importante | `clearWorld` libera solo le geometrie. Materiali, sprite, texture clonate e buffer instanced restano in memoria, cioè perdita di memoria a ogni scena |
| B4 | Importante | Il game loop non ha try/catch: un'eccezione ferma il disegno per sempre. `errori.js` mostra «Il gioco non è partito» per qualunque errore |
| B5 | Importante | «Ricomincia» con `curChapter` nullo riparte dalla guerra |
| B6 | Importante | Il declassamento automatico a Medio viene salvato per sempre in localStorage |
| S1 | Importante | Le attese di `napoliExtra` e `modenaExtra` sopravvivono al cambio capitolo, quindi una scena può scattare in un capitolo diverso |
| S2 | Importante | Il salvataggio tiene solo il capitolo: «Continua» rifà il capitolo da capo e azzera le statistiche (`STATS.vento` e `STATS.slitta` non vengono nemmeno azzerati) |
| S3 | Rifinitura | Il pulsante «Inizia» non ha protezione dal doppio clic |
| B7–B20 | Rifinitura | Musica bloccata al 62% dopo una battuta saltata, un nuovo SpriteMaterial a ogni sbuffo, un `Audio` per ogni sorgente, ombre ricalcolate ogni 32 fotogrammi, altre piccole perdite |
| P1 | Importante | Le cartelle `consegna/Completo` e `consegna/Demo` e le zip del 14/11 sono vecchie: mancano `musica/`, `09e` e `09f`. Non vanno consegnate |

## 8. Problemi ordinati per gravità

**Critico**
1. B1: minigioco che resta attivo dopo «Torna al titolo» o «Ricomincia».
2. Performance di Napoli a circa 35 FPS sul Medio, contro un obiettivo di 60.

**Importante**
3. B3: perdite di memoria a ogni cambio scena.
4. B2: la pausa non ferma il gioco.
5. B4: un errore blocca tutto.
6. S1: attese di scena che sopravvivono al cambio capitolo.
7. Scatti lunghi nel treno (fotogrammi oltre 700 ms).
8. Il salvataggio è solo per capitolo e non ce n'è uno manuale.
9. L'architettura a globali cicliche, con tutta la storia e i testi in un solo file di 80 KB.
10. Le build vecchie nella cartella `consegna/` (P1).

**Rifinitura**
11. Codice morto: i minigiochi 2D, funzioni di texture non usate, `setMode`.
12. Funzioni duplicate (`steamWhistle`, `musicFade`, `line`).
13. Font pesanti incorporati nel CSS (307 KB).
14. B7–B20.

## 9. Conflitti tra la richiesta e le regole già date per questo gioco

- **Camera in terza persona** (Fase 6): le regole del gioco dicono «tutto in prima persona». Si tiene la prima persona; esiste già un tasto che cambia visuale.
- **Grana pellicola** (Fase 5): le regole dicono «niente grana né puntini». Sarà disattivata di base, regolabile e spenta del tutto a zero.
- **Preset Basso, Medio, Alto e Ultra** (Fase 5): finora erano richiesti solo Alta e Media. Si segue la richiesta nuova, che è più recente: quattro preset.
- **Titolo «Il treno dei bambini»:** il gioco del gruppo si chiama «Il Treno di Amerigo», come l'exe e la copertina. Si tiene questo nome.
- **Storia oltre l'inverno a Modena:** resta esclusa (niente spoiler), come da regola.
