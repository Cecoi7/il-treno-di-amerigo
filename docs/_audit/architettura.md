# Audit architettura - Il Treno di Amerigo

Audit in sola lettura. Percorsi relativi a `Il-Treno-di-Amerigo/` (qui `IT/`) salvo diversa indicazione. Numeri di riga verificati sui file attuali. Cartelle ignorate (esistono ma non analizzate): `_backup_versione_vecchia`, `_prototipo_threejs`, `_progetto_unreal`, `_modifiche_grafica_2026-11-23`, `backup_modelli_2026-11-06`. Esistono anche `anteprima/`, `consegna/` (exe + zip completo + zip demo) e `.claude/`.

## 1. Stack reale

### Librerie
- **three.js r128** (`IT/js/three.min.js`, 603 KB, riga 6: `e="128"`, licenza 2010-2021). Unica libreria. Nessun bundler, nessun npm, nessun modulo ES: solo `<script>` classici che condividono lo scope globale.
- Tutto il resto e' scritto a mano: audio con Web Audio API (sintesi + file `.ogg` via elementi `<audio>`), texture procedurali su `<canvas>` 2D, shader GLSL inline (`SKY_VS/SKY_FS` 01-motore.js:184-185, `SHAFT_FS` 04-gioco.js:356), post-processing proprio (`POST`, 01-motore.js:132).
- Font: 3 famiglie (Courier Prime, IM Fell English, Special Elite) in base64 dentro il CSS (vedi punto 5). Nessuna richiesta di rete.

### Avvio (index.html)
`index.html` carica `css/stile.css` e poi, in ordine (tutti in fondo al body): `errori.js` -> `three.min.js` -> `01-motore` -> `02-facciate-e-citta` -> `03-personaggi` -> `04-gioco` -> `05-napoli` -> `06-viaggio` -> `07-modena` -> `08-titolo-minigiochi` -> `09-capitoli` -> `09b-trailer` -> `09c-suoni` -> `09d-giochi3d` -> `09e-giochi3d-2` -> `09f-regia` -> `10-avvio`.
Ogni file inizia con `"use strict"` ma poiche' sono script classici, `const/let/function` di primo livello diventano globali condivisi. L'avvio vero e' in `10-avvio.js:56-57`: `setMode(MODE); refreshCont(); requestAnimationFrame(loop); trailer();` -> prima il trailer (09b), poi la copertina; il pulsante "Inizia" chiama `startFrom(SEQ[0])` (10-avvio.js) -> `runFrom` -> `CH[id]()` (async, un capitolo alla volta, `await`).
`errori.js` (4 righe) mostra un pannello `#oops` su errori/promise non gestite.

### demo.html
Identica a index.html tranne una riga: `<script>window.TRENO_DEMO=true;</script>` prima di `01-motore.js`. In `10-avvio.js:6-7` `DEMO=!!window.TRENO_DEMO` fa si' che `SEQ=['guerra','napoli']`, il salvataggio sia disattivato (`saveAt/savedAt` 10-avvio.js:23-24), "Scegli una scena" nascosto, e a fine capitolo parta `demoEnd()` -> `trailerDemoFinale()` (09d-giochi3d.js:122). Usa gli stessi js della versione completa. `strumenti/costruisci_demo.py` produce invece una demo *separata* (`consegna/Il-Treno-di-Amerigo-Demo/`) tagliando via con regex capitoli treno/Modena/Natale (da `chTreno` a `poem`, 09-capitoli.js:274-615), i minigiochi `memoryGame, quizGame, snowGame, giocoSlitta, giocoNeve`, i suoni non usati, commenti e rientri. Dipende quindi dai NOMI di funzione e da stringhe come `async function chTreno(`, `async function poem(`, `let poemSkip`: rinominare/spostare quelle funzioni rompe la build demo.

### Exe (strumenti/costruisci_exe.py + strumenti/programma/Treno.cs)
- Python zippa tutto `IT/` tranne `demo.html` in `gioco.zip`, calcola un hash SHA-1 (10 caratteri) del contenuto = `VERSIONE`, genera `icona.ico` da 5 PNG, sostituisce `__VERSIONE__` in `Treno.cs` e compila con il `csc.exe` di .NET Framework 4 gia' presente in Windows (`/target:winexe`, zip come risorsa incorporata). Output: `consegna/Il Treno di Amerigo.exe` (4,2 MB).
- Runtime dell'exe: **non c'e' server HTTP e non c'e' WebView**. Al primo avvio estrae lo zip in `%LOCALAPPDATA%\IlTrenoDiAmerigo\gioco-<versione>` (cancella le versioni vecchie), poi cerca `msedge.exe` (Program Files x86 / Program Files / LocalAppData) e lo lancia in **modalita' app** con URL **`file:///.../index.html`** (Uri.AbsoluteUri) e argomenti `--app=... --user-data-dir=...\profilo --no-first-run --start-maximized --autoplay-policy=no-user-gesture-required --allow-file-access-from-files --disable-features=Translate,...`. Profilo dedicato = localStorage (salvataggi) persiste. Se Edge non c'e': `Process.Start(file://...)` col browser predefinito, **senza** `--allow-file-access-from-files`.
- Conseguenza: tutto deve funzionare da `file://`. Il codice lo rispetta: i suoni usano `new Audio('suoni/..ogg')` e `09c-suoni.js:2-6` dice esplicitamente "niente fetch". Verificato: **zero `fetch(`/XMLHttpRequest/import() in tutti i js**.
- Test: `strumenti/prova.html` + `autopilota.js` (iframe che apre `/Il-Treno-di-Amerigo/index.html` da un server locale e inietta l'autopilota; `shotsrv.py` serve gli screenshot). `colonna_sonora.py` genera la musica in `musica/` (7 .ogg, 2,2 MB); `suoni/` ha 9 .ogg + CREDITI.txt.

## 2. Mappa dell'architettura (file -> scopo -> dipendenze)

Tutte le dipendenze sono su globali (nessun import). Conteggi = simboli distinti usati da altri file (calcolati con scansione di identificatori; con alcuni falsi positivi per nomi corti come `C`, `P`, `N`, `D`).

| File (righe) | Scopo / definizioni principali | Usa da |
|---|---|---|
| `errori.js` (4) | `oops` pannello errore | - (usato da html) |
| `01-motore.js` (577) | Utility (`$ mulberry R pick clamp sleep TOKEN`), **audio** (`audioInit tone noise sfx* music ambient soundscape SONGS`, 20-94), **renderer/scene/luci/post** (`renderer scene camera SUN POST applyQuality`, 97-180), **cielo/ambienti** (`SKY ENV setEnv stepEnv`, 184-252), **texture procedurali** (`tex*`, 255-400), **sprite personaggi 2D** (`drawPerson personFrames`, 404-447), palette `C PAL`, **stato mondo** (`world obstacles actors items interacts hooks`, 493-496), primitive (`box plane ground wall building`, 499-556) | - (base di tutto) |
| `02-facciate-e-citta.js` (238) | Facciate/finestre (`texPlaster winFlush`), `cittaLontana`, `tree`, `heightAt`/`ramps` (colline), `collapsedBuilding macerie fontana sedia`, **guida** (`guideFn guideOn updateGuide`), FX (`puff updateFX emote explode`) | 01, 03 (`actor expr grp`), 04 (`D K N P card collide near...`) |
| `03-personaggi.js` (285) | Modelli 3D persone (`buildPerson`, `buildChicken`, `buildDog`), `actor`, `animActor`, `talk`, `spot`, `item` | 01, 02(`heightAt`), 04 (`D N P near talker yaw dog breath loop`) |
| `04-gioco.js` (388) | **Stato di gioco** (riga 3), dialoghi (`D dlg say choose line openDlg`), narrazione (`N`), schede (`card journey`), input (`K KEYMAP joy`), movimento/collisioni (`updatePlayer collide`), camera (`updateCamera camSet camTo cine*`), **loop principale** (`loop` 233), FPS dinamico, treno (`makeTrain trainTo`), ambiente vivo (`gulls pigeons leaves motes snowfall breath dog`) | 01 (61 simboli), 02, 03, 05, 07, 08 (`MG titleUpdate`), 09 (`finale poemSkip`), 09d (`G3`), 10 (`togglePause toggleMute`) |
| `05-napoli.js` (382) | Costruzione Napoli: `buildNapoli vicolo napoliOvest warDamage ruin edicola vesuvio castello` | 01, 02, 03, 04 |
| `06-viaggio.js` (224) | Treno e campagna: `buildTrain buildCampagna buildShelter buildStation` | 01-04, 05 (`NAP`) |
| `07-modena.js` (289) | Modena: `buildModena buildPiazza buildKitchen modenaCitta portico ciclista` | 01-06, 09d (`slittaHill`) |
| `08-titolo-minigiochi.js` (182) | Titolo/splash (`buildTitle titleUpdate buildSplash`), **motore minigiochi 2D** (`MG miniGame`), `rhythmGame`, giochi 2D (`stonesGame memoryGame quizGame snowGame danceGame`), `steamWhistle` (duplicato) | 01, 04, 06, 10 (`refreshCont showPanel`) |
| `09-capitoli.js` (681) | **Tutta la storia**: `chGuerra chNapoli chTreno chModena chNatale`, `napoliExtra modenaExtra`, `poem`, `credits`, `finale`, `GRUPPO` | quasi tutto (01-08, 09b, 09d, 09e, 09f, 10) |
| `09b-trailer.js` (45) | Trailer d'apertura (`trailer trailerText tShot trailerPeople`) | 01-08, 10 (`refreshCont showPanel`) |
| `09c-suoni.js` (31) | Letti sonori da `.ogg` (`bedPlay sndOnce sndEl`) + `_ambSynth _loopSynth _scape` che sovrascrivono/estendono i corrispondenti del motore | 01 (`ambient soundscape loopAt AMBS`), 04 |
| `09d-giochi3d.js` (137) | Minigiochi 3D 1: `giocoPezze giocoSlitta giocoNeve saltaCorda tappeto piccioni`, `trailerDemoFinale`, `G3 g3Hud g3Set g3Stop g3Count` | 01-07, 09, 09b |
| `09e-giochi3d-2.js` (157) | Minigiochi 3D 2: `giocoRimbalzi giocoParole giocoTabelline giocoViolino giocoMazurka`, `g3Canvas g3Write` | 01-04, 08 (`laneOf`), 09d (`G3 g3*`), 10 (`CH`) |
| `09f-regia.js` (49) | Regia camera/musica: `musicDuck primoPiano controCampo faceCam headPos camFree`, volumi `MUS*` | 01, 02, 04, 09, 09c (`SBED`) |
| `10-avvio.js` (58) | Flusso: `CH SEQ SCENES runFrom saveAt savedAt startFrom resetRun toTitle`, pausa, mute, impostazioni, cablaggio dei pulsanti DOM, `window.__dbg` | quasi tutto |

Grafo ad alto livello: `01` <- `02` <- `03` <- `04` <- (`05` `06` `07` `08`) <- `09*` <- `10`. Ci sono pero' **riferimenti all'indietro** (che funzionano solo perche' usati a runtime, dopo che tutti i file sono caricati): 01-motore usa funzioni di 02 (`texPlaster`, `buildingDetail`, `heightAt`, `puff`, `ramps`...), 03 (`part`, `wave`), 04 (`D N P near cut miniOn fpsTick MERGEQ`) ecc.; 04-gioco usa 08/09/10 (`MG titleUpdate finale poemSkip togglePause`); 05 usa 07 (`carretto`) e 09d (`piccioni saltaCorda tappeto`); 06 usa 05 (`NAP`); 07 usa 05 e 06. Cioe' l'ordine dei file NON e' un ordine di dipendenza reale: c'e' un solo grande grafo ciclico.

## 3. Dove vive lo stato

### Stato di gioco / sessione (variabili `let` e `const` mutabili globali)
- 04-gioco.js:3 `P` (giocatore), `yaw`, `camCfg`, `camSnap`, `playing`, `interacting`, `locked`, `curChapter`, `onTitle`, `miniOn`, `shake`
- 04-gioco.js:4 `STATS` (contatori scelte/minigiochi; reset 04-gioco.js:5 `resetStats`); 04-gioco.js:53 `cardRes`; 04-gioco.js:75 `fading`
- 04-gioco.js:13-14 `cineMode`, `CT`, `cineOn`; 04-gioco.js:198-199 `cineLift/cineLiftT/cineNeed`
- 04-gioco.js:29-30 `D` (stato dialogo), `dlg dtext dnext dch`, 04-gioco.js:43 `dq` (coda dialoghi)
- 04-gioco.js:97 `drag`, 04-gioco.js:107 `joyEl knob`; 04-gioco.js:155 `fp fpPitch bobT dlgK dlgSide` (vista in prima persona)
- 04-gioco.js:254 `fpsOn fpsN fpsT`; 04-gioco.js:256 `dynLow dynHigh autoLow`
- 01-motore.js:16 `TOKEN` (contatore di annullamento: ogni `sleep`/`await` controlla `tk===TOKEN`; incrementato da `startFrom/toTitle/pRestart`)
- 01-motore.js:15 `MODE` (costante 'libro', residuo di una vecchia opzione)
- 01-motore.js:493-496 `world actors obstacles occluders items interacts hooks FX waiters(495)`; `clearWorld` 497
- 01-motore.js:48 `TERRAIN TZ`; 01-motore.js:229 `tint curEnv`; 01-motore.js:245 `envNow envTw`; 01-motore.js:109 `DYN`; 01-motore.js:112 `QK`
- 08-titolo-minigiochi.js:17 `splashOn`; 08-titolo-minigiochi.js:35 `MG`
- 09-capitoli.js:616 `poemSkip`; 09-capitoli.js:626 `GRUPPO`
- 09b-trailer.js:5 `trailerOn`; 09d-giochi3d.js:7-8 `G3 G3FP`; 09d-giochi3d.js:43-44 `SLITTA slittaHill`
- 09f-regia.js:6-7 `MUSF MUSVOL MUSN`, 09f-regia.js:16-17 `musicDuck MUSOPEN`
- Audio: 01-motore.js:20 `AC MASTER MUSG muted musicTimer NOISE`, 01-motore.js:21 `AMBS`, 01-motore.js:94 `ringTimer`, 09c-suoni.js:7 `SBED`
- 10-avvio.js:4-7 `CH SEQ DEMO` (costanti di flusso), 10-avvio.js:10 `SCENES` (elenco capitoli)

### Persistenza (localStorage, tutto in try/catch)
| Chiave | Cosa | Lettura / scrittura |
|---|---|---|
| `treno-save` | id capitolo da cui "Continua" | 10-avvio.js:23-24 (`saveAt`/`savedAt`); disattivato in demo |
| `treno-qual2` | qualita' grafica `alto`/`medio` | letta 01-motore.js:112; scritta 04-gioco.js:261 (declassamento automatico) e 10-avvio.js:35 |
| `treno-fps` | mostra FPS | letta 04-gioco.js:254; scritta 10-avvio.js:38 |
| `treno-guide` | guida/indicatore obiettivo | letta 02-facciate-e-citta.js:208; scritta 10-avvio.js:39 |
Nessuno salvataggio di posizione/inventario/STATS: si salva solo "da quale capitolo ripartire". Nessun IndexedDB/cookie.

### Cache e costanti mutabili
`TEX` (01-motore.js:257), `FCACHE` (440), `courses`/`HDN`, `MERGEQ` (04-gioco.js:210), `CAMBOX` (174), `AMB/HEMI/SUN/FILL` luci (103-107). Debug: `window.__dbg` (10-avvio.js:57) e' l'unico `window.X=` del codice.

## 4. Codice duplicato o morto

Metodo: scansione di tutti gli identificatori di primo livello e conteggio dei riferimenti in tutti i js e negli html (poi Grep di verifica sui candidati). I risultati sono indicazioni da confermare: non sono stati cercati riferimenti dinamici tipo `window[nome]` (non ne ho trovati nel codice) e la build demo cita per nome alcune funzioni.

### Funzioni/costanti definite e mai usate (nessun altro riferimento oltre la definizione)
| Nome | Posizione | Nota |
|---|---|---|
| `stonesGame` | 08-titolo-minigiochi.js:68 | minigioco 2D vecchio |
| `memoryGame` | 08-titolo-minigiochi.js:92 | sostituito da `giocoParole` (09e:46); citato in `costruisci_demo.py` VIA |
| `quizGame` | 08-titolo-minigiochi.js:109 | sostituito da `giocoTabelline` (09e:78); idem |
| `snowGame` | 08-titolo-minigiochi.js:122 | sostituito da `giocoNeve` (09d:76); idem |
| `danceGame` | 08-titolo-minigiochi.js:160 | sostituito da `giocoMazurka` (09e:131) |
| `rhythm` | 08-titolo-minigiochi.js:65 | wrapper di `miniGame` mai chiamato (`rhythmGame` e' usato? vedi sotto) |
| `paintSky` | 01-motore.js:204 | |
| `texLand texFar texMid texNear` | 01-motore.js:372, 374, 378, 382 | texture paesaggio non piu' usate |
| `texCurtain`, `texSparkle` | 01-motore.js:396, 397 | |
| `chickenFrames`, `dogFrames` | 01-motore.js:443, 445 | sprite 2D sostituiti dai modelli 3D (`buildChicken buildDog`, 03:170-175) |
| `roofCone` | 02-facciate-e-citta.js:55 | |
| `Npres` | 04-gioco.js:50 | |
| `ray` (Raycaster) | 04-gioco.js:122 | (`tmpV/tgt/des/shk` sulla stessa riga sono usati) |
| `setMode` | 10-avvio.js:43-44 | corpo **vuoto**, chiamata a 10-avvio.js:56; `MODE` (01:15) e' usato solo in 04-gioco.js:48,49,71 come costante 'libro' |
| `rhythmGame` / `laneOf` | 08:46 / 08:45 | `laneOf` e' usato da 09e; verificare se `rhythmGame` e' richiamato da `chModena`/`SONG` (cercare caso per caso) |
| `#g3count`, `@keyframes g3c`, `#modeDesc` (CSS) | stile.css:334-335, :143 | nessun elemento/uso; `g3Count()` (09d:14) e' solo uno `sleep(900)` |
Stima codice morto nei js: circa 6-8 KB (i 5 giochi 2D 08:68-181 sono ~ 12 KB di righe lunghe) su ~560 KB di js di gioco, cioe' ~2-3%.

### Duplicati
- **`steamWhistle`** definita due volte: 01-motore.js:39 (tre `tone`) e 08-titolo-minigiochi.js:18 (oscillatori con rampa + `noise`). Vince la seconda (script caricato dopo; la dichiarazione di funzione ridefinisce la globale). La versione di 01 e' codice morto di fatto.
- Coppie "vecchio + nuovo" dei minigiochi (2D in 08 vs 3D in 09d/09e): vedi tabella sopra. `miniGame` (motore 2D, 08:36) serve ancora a `rhythmGame` e al trailer?
- `buildingDetail` e `buildingDetail0` (02:72 e 02:145), `vicolo` e `vicolo0` (05:6-7), `rr` (01:263) e `rr2` (02:173): varianti con stesso scopo da riunire.
- Funzioni audio in 09c (`_ambSynth _loopSynth _scape`) che affiancano `ambient/soundscape/loopAt` di 01: due livelli (sintetico + registrazioni) con regole di precedenza non documentate.
- Il motore ha `sfxGood/sfxBad/sfxPick/boom/whistleFall` e 09d/09e usano ancora `tone` diretti: varie convenzioni di nome (it/en mescolati: `giocoPezze` / `trailerText`, `lockHint` / `popAt`).

### Commenti
Nessun blocco di commento da 4 o piu' righe consecutive `//`. Ci sono ~50 intestazioni `/* ===== */` (una per sezione) e commenti a fine riga, ma niente codice commentato in blocchi. Pulito.

### Stile del codice (rilevante per il refactor)
I file hanno righe molto lunghe (centinaia di caratteri, funzioni intere su una riga, es. 01-motore.js:272-400, 08:68-181): leggibilita' e diff difficili.

### CSS non usato
49 classi e 54 id nel CSS (stima per selettore): tutte le classi trovate nel codice/HTML; id non referenziati solo `#g3count` (:334) e `#modeDesc` (:143). Quindi il CSS non usato e' trascurabile (< 1 KB); `stile.css` ha ~336 righe.

## 5. Perche' stile.css pesa 337 KB
`css/stile.css` = 337.301 byte, **di cui 307.384 sono base64 di 6 font WOFF2 incorporati** (91%); il CSS vero e' ~30 KB. Nessuna immagine incorporata (6 `data:` URI in tutto, tutti font).

| Famiglia / stile | Riga | Base64 (byte) |
|---|---|---|
| Courier Prime italic 400 | 1 (offset 116) | 28.744 |
| Courier Prime normal 400 | 2 | 24.856 |
| Courier Prime normal 700 | 3 | 25.800 |
| IM Fell English italic 400 | 4 | 77.080 |
| IM Fell English normal 400 | 5 | 79.840 |
| Special Elite normal 400 | 6 | 71.064 |
Le due IM Fell English pesano da sole 157 KB (probabilmente non sottoinsiemate sui soli caratteri latini usati). Possibile guadagno: file `.woff2` separati in `fonts/` (stessa dimensione ma caricati/cacheable, e si evita di rileggere il CSS), oppure subsetting. Nota: i file separati funzionano da `file://` come `@font-face src:url(fonts/x.woff2)` in Edge/Chrome con il flag `--allow-file-access-from-files` del launcher; in un browser normale aperto da file:// i font locali via CSS di solito funzionano comunque, ma meno garantito di base64.

## 6. Proposta di mappatura verso src/

Layout target: `src/core, src/world, src/story, src/minigames/<gioco>, src/characters, src/rendering, src/audio, src/ui, data/`. I file restano script classici (con globali) finche' non si migra a moduli.

| Destinazione | Da dove (file:riga) |
|---|---|
| `src/core` | `01` utility 7-17 (`mulberry R pick clamp sleep TOKEN`); `04` stato 3-5, `loop` 233, FPS 254-257, input 79-115; `10` flusso (`runFrom saveAt startFrom resetRun toTitle`), `errori.js`, `10-avvio` DEMO/SEQ |
| `src/rendering` | `01` 97-252 (renderer, luci, post, cielo, ambienti), texture 255-400, `02` `winFlush`, `04` camera 157-209 (`updateCamera camSet cine*`), `04` FX ambiente 331-388, `09f` regia camera |
| `src/world` | `01` primitive 493-556 (`world clearWorld box ground building`), `02` (citta', `heightAt`, `ramps`, `tree`), `05-napoli`, `06-viaggio` (`buildTrain buildCampagna buildStation`), `07-modena`, `04` `makeTrain trainTo` |
| `src/characters` | `03-personaggi.js` intero, `01` sprite 2D 404-447 (se servono ancora: solo i ritratti `personFrames`/`portrait`), palette `C PAL vary` 454-490 |
| `src/story` | `09-capitoli.js` (5 capitoli in 5 file `chGuerra.js...`), `09b-trailer`, `09-finale/credits/poem`, `SCENES` (10:10) |
| `src/minigames/<nome>` | `pezze` (09d:18), `slitta` (09d:43-55), `neve` (09d:76), `salta-corda`/`tappeto`/`piccioni` (09d:99-109, richiamati da 05-napoli), `rimbalzi/parole/tabelline/violino/mazurka` (09e), `ritmo` (08:44-65 + `rhythmGame`), motore `miniGame/MG` (08:35-43) e helper `G3*` (09d:7-14, 09e:9-12) in `src/minigames/_comune`. I 5 giochi 2D morti (08:68-181) vanno eliminati, non spostati |
| `src/audio` | `01` 19-94 (+`SONGS`) e `09c-suoni.js`, `09f` musicDuck/MUS* |
| `src/ui` | `04` dialoghi/narrazione/schede/joystick 21-120, `08` titolo/splash 3-34, `10` pausa/mute/impostazioni/menu 29-55 |
| `data/*.js` | testi (vedi sotto); `SCENES`; `SONGS` (01:83-91), `SONG` (08:44); `JSTOPS/JPATH` (04:55); palette `C`/`PAL`; costanti `CITYSTYLE` |

### Dati/testi
La storia e' dentro il codice dei capitoli: in `09-capitoli.js` ci sono ~140 `say(`, ~73 `N(` (narrazione), 32 `choose(` e 5 `card(`/5 `fact(` mescolati con la regia (camera, spawn, attese). Spostarli in `data/` richiede di separare il testo dal flusso: realistico solo come tabelle di battute indicizzate per chiave (`DATI.napoli.sirene[3]`), con il flusso che resta in `src/story`.
**Formato**: l'exe apre `file://` (Treno.cs) -> `fetch('data/x.json')` fallisce in Chrome/Edge da `file://` (a meno del flag `--allow-file-access-from-files` che l'exe passa ad Edge, ma NON nel fallback con browser predefinito ne' aprendo `index.html` a doppio clic). Quindi: **usare `data/*.js` che assegnano un globale** (`window.DATI_NAPOLI={...}`) caricati con `<script>` prima dei capitoli, esattamente come e' gia' fatto per i suoni (`09c-suoni.js:2-6`). Aggiungere i nuovi `<script>` anche a `demo.html`, e aggiornare la lista in `costruisci_demo.py`.

### Rischi
1. **Ordine di caricamento**: non e' un ordine di dipendenza (grafo ciclico, punto 2). I nuovi file vanno elencati a mano in `index.html` e `demo.html` (due elenchi duplicati: dimenticarne uno rompe la demo). Le definizioni top-level `const/let` (non `function`) non si possono usare prima della riga che le definisce, neanche da funzioni chiamate al caricamento (es. `FX`/`waiters` 01:495 usati da 04).
2. **`steamWhistle` duplicata**: oggi vince la versione di 08; spostando 08 prima/dopo di 01 il suono cambierebbe. Eliminare quella di 01:39 prima di spostare.
3. **Sostituzioni di funzioni tra file**: 09c ridefinisce/estende l'audio di 01 (stessi nomi `ambient/soundscape/loopAt`?) - l'ordine 01 -> 09c e' funzionale.
4. **`costruisci_demo.py`** taglia per nome (`chTreno`, `poem`, `poemSkip`, `poemWait`, `memoryGame`, `quizGame`, `snowGame`, `giocoSlitta`, `giocoNeve`) e per file (`08-titolo-minigiochi.js`, `09-capitoli.js`, `09d-giochi3d.js`): va riscritto a ogni spostamento. `costruisci_exe.py` invece zippa tutta la cartella e non si rompe.
5. **`prova.html`/`autopilota.js`** puntano a `/Il-Treno-di-Amerigo/index.html` e ai nomi globali (`D`, `P`, `__dbg`, `CH`...): verificarli dopo ogni passo.
6. **`const`/`let` globali non sono proprieta' di `window`**: se si passa a moduli ES, `window.TRENO_DEMO`, `__dbg` e le chiamate da `autopilota.js` smettono di vedere le variabili.
7. **`file://` e moduli ES**: i `<script type="module">` NON funzionano da `file://` (CORS) senza il flag; quindi restare su script classici (o un bundle) finche' l'exe e il doppio clic sono supportati.
8. **Righe lunghissime**: spostare funzioni "a mano" e' rischioso; meglio script di split guidato da `function nome(` con test (autopilota) a ogni passo.
9. Il progetto e' per scelta utente (memoria) il gioco web 3D "tutto da codice": nessun modello esterno; `_modifiche_grafica_2026-11-23` e' stato scartato e il rifacimento in TS e' accantonato (preferenza: il vecchio aspetto). Il refactor deve essere a comportamento identico, senza cambi grafici.
