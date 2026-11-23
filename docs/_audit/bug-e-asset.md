# Audit Il Treno di Amerigo: bug e asset

Perimetro: `Il-Treno-di-Amerigo/` (three.js r128, script classici in `js/`). Sola lettura del codice; nessun file del gioco modificato.
Percorsi file:riga relativi a `Il-Treno-di-Amerigo/js/`. Non ho eseguito il gioco: tutto quello che segue viene dalla lettura del codice. Dove non e' certo e' marcato "da verificare".

---------------------------------------------------------------------

## B. Bug

### Critico

**B1. Tornare al titolo durante un minigioco 3D lascia `G3` attivo: nella partita successiva Amerigo resta bloccato**
- File: `10-avvio.js:28` (`toTitle`), `10-avvio.js:27` (`resetRun`), `09d-giochi3d.js:12` (`g3Stop`), `01-motore.js:497` (`clearWorld`), `04-gioco.js:126` (`updatePlayer`).
- Spiegazione: `G3` (e `G3FP`, il riquadro `#g3hud`, `fp` forzato a true) vengono azzerati solo in `g3Stop(h)`. `g3Stop` e' chiamato dall'hook `h` del minigioco, quando vede `tk!==TOKEN`. Ma `toTitle()` fa `TOKEN++; resetRun(); buildTitle()` in modo sincrono e `buildTitle` chiama `clearWorld()`, che fa `hooks=[]`: l'hook non gira piu' e `g3Stop` non viene mai chiamato. `resetRun` non tocca `G3` (grep: `G3=` compare solo nei giochi e in `g3Stop`). Con `G3.ownMove` (slittino, rimbalzi, parole, violino, mazurka) `updatePlayer` fa subito `return`: il giocatore non si muove piu' finche' un altro minigioco non finisce.
- Passi: avvia il gioco, arriva a un minigioco con `ownMove` (per esempio i rimbalzi sul mare a Napoli o lo slittino a Modena), premi Esc (o il bottone "Pausa") e "Torna al titolo". Poi "Inizia il viaggio": Amerigo non cammina. Resta anche `#g3hud` a schermo sul titolo.
- Stessa famiglia: `giocoMazurka` (`09e-giochi3d-2.js:131-156`) chiama `g3Stop(h)` solo in fondo, dopo `await new Promise(done=>{input=...})` (riga 152) e `await sleep(...)`. `sleep` non si risolve mai se `TOKEN` e' cambiato, quindi anche con "Ricomincia il capitolo" (`pRestart`, che non azzera subito i hook) `g3Stop` non viene mai chiamato.
- Soluzione suggerita: in `resetRun()` aggiungere `G3=null; $('#g3hud')&&($('#g3hud').hidden=true);` e ripristinare `fp` da `G3FP`.

### Importante

**B2. La Pausa non ferma il gioco**
- File: `10-avvio.js:29` (`togglePause`), `04-gioco.js:118` (`canMove`), `04-gioco.js:87`, `04-gioco.js:232-252` (`loop`).
- Spiegazione: `togglePause` mostra solo il pannello `#pause`. `loop` continua a far girare `hooks`, attori, `TOKEN`/`sleep`, trenino, dialoghi e musica. `#pause` e' controllato solo in `canMove()` e `canLock()`. I minigiochi con `ownMove` (slittino `09d:61-71`) e i bambini che tirano palle di neve (`09d:86-95`, `taken++` anche con Amerigo fermo) vanno avanti durante la pausa; si puo' perdere o finire il gioco con il menu aperto. I tasti vanno ancora a `G3.key` (`04-gioco.js:87`), perche' il controllo di `#pause` manca prima di quella riga.
- Passi: durante la battaglia di neve o lo slittino premi Esc e aspetta.

**B3. Materiali, sprite e texture non vengono mai liberati (`dispose`) quando una scena viene ricostruita**
- File: `01-motore.js:497` (`clearWorld`): fa `dispose()` solo delle geometrie dei mesh ancora nel `world` (esclusa `SHGEO`). Nessun materiale e nessuna texture.
- Cosa si accumula a ogni ricostruzione:
  - materiali creati con `mat(...)` (134 chiamate nel codice, per esempio `05-napoli.js` 42, `07-modena.js` 46, `06-viaggio.js` 25): `01-motore.js:499` crea sempre un nuovo `MeshStandardMaterial` (solo `mc()` `02-facciate-e-citta.js:61` e `cm()` `03-personaggi.js:11` hanno una cache).
  - SpriteMaterial: uno per ogni attore (`03-personaggi.js:189`, il "!"), per ogni gabbiano/piccione/foglia/alone (`04-gioco.js:337-354`), per ogni `emote`/`puff` ancora in `FX` quando si cambia scena (`clearWorld` fa `FX.length=0` senza `material.dispose`, `02:232-234`).
  - texture clonate e mai liberate: `texSnow().clone()` ad ogni `slittaHill` (`09d:48`), `texFoam().clone()` ad ogni `waterArea` (`04-gioco.js:315`), `texPlaster().clone()` ad ogni `collapsedBuilding` (`02:125`), `ctex(32,32)` del terreno a ogni `buildTitle` (`08:5`).
  - InstancedMesh: `clearWorld` libera la geometria ma non il buffer `instanceMatrix`/`instanceColor` (finestre, citta' lontana, erba `01:358`). In r128 la liberazione dipende da `InstancedMesh.dispose`, mai chiamato. Da verificare nel sorgente di three.
- Impatto: ogni cambio capitolo, ogni "Ricomincia" e ogni ritorno al titolo aggiunge memoria GPU/JS. Il trailer di apertura ricostruisce 7 mondi di fila (`09b-trailer.js:21-41`: Napoli, Napoli, Napoli, campagna, Modena, treno) prima ancora del menu. Dopo piu' giri la RAM sale; non ho misure.
- Nota correlata: `clearWorld` fa `dispose()` anche di geometrie condivise e globali (`CG.*`, `TUFT`, `hairShell` in `SHELL`, `CG.head`...). E' sicuro (three le ricarica), ma costa un re-upload a ogni scena.

**B4. Un'eccezione dentro `loop` ferma per sempre il rendering**
- File: `04-gioco.js:232-252` (`loop`), `errori.js:2-3`.
- Spiegazione: `requestAnimationFrame(loop)` e' l'ultima istruzione e non c'e' `try/catch`. Un qualsiasi errore in un hook/attore/minigioco interrompe il ciclo (schermo congelato). `errori.js` mostra l'overlay "Il gioco non e' partito" per qualunque errore o promise rifiutata, anche innocui, ed e' bloccante.
- Passi: provocare un errore in un hook (per esempio `a.path` vuoto: `04:140` `a.path[a.pi]` e' `undefined`, poi `t[0]` lancia). Da verificare se esistano oggi path vuoti.

**B5. "Ricomincia il capitolo" dopo certe pause riparte da `guerra`**
- File: `10-avvio.js:32` (`pRestart`: `const c=curChapter;TOKEN++;resetRun();runFrom(c)`), `10-avvio.js:17`.
- Spiegazione: se `curChapter` e' `null` (`resetRun` lo azzera), `SEQ.indexOf(null)` e' -1 e `Math.max(0,-1)` = 0: ricomincia dal primo capitolo. Raro, perche' la pausa si apre con l'HUD visibile. Da verificare.

**B6. Il declassamento automatico a "Media" si salva per sempre**
- File: `04-gioco.js:261`: dopo 6 campioni consecutivi con DYN<=.63 e fps<34 imposta `QK='medio'` e scrive `localStorage('treno-qual2','medio')`.
- Spiegazione: un rallentamento temporaneo (compilazione shader, ricostruzione di una scena grande) puo' scattare e il downgrade resta nelle sessioni successive, contro la preferenza "qualita' Alta predefinita". L'utente deve riselezionare Alta dalle impostazioni. Da verificare quanto spesso succeda.

### Rifinitura

- **B7. Chiusura musica "abbassata" bloccata dopo un rifiuto di `line`** (`09f-regia.js:19-20`): nel ramo `reject` di `p.then(ok, ko)` si fa `MUSOPEN=Math.max(0,MUSOPEN-1)` ma non `musicDuck(false)`: se la battuta fallisce la musica resta al 62%.
- **B8. `music(nome)` con lo stesso nome durante `musicFade`** (`09f-regia.js:8,13-14`): `music` rimette `MUSB.vol=MUSVOL`, ma la dissolvenza in corso lo riabbassa e alla fine chiama `stopMusic()`. Da verificare.
- **B9. `hooks.splice` durante il `for...of`** (`04-gioco.js:308` `trainTo`, chiamato dentro `for(const h of hooks)h(dt)` a `04-gioco.js:235`): salta un hook per un fotogramma. Innocuo.
- **B10. Oggetti rimossi con `world.remove` senza `dispose`** durante il gioco: anelli e dischi delle bombe (`09-capitoli.js:21-26`), stracci (`09d:23-24,35-36`), palle di neve/sassi (materiale condiviso, geometria condivisa: ok), note del violino (un `MeshBasicMaterial` per nota, `09e:122`), carte delle parole (12 `CanvasTexture`, `09e:56-58`), lavagne (`09e:82-91`, ogni `g3Write` ri-carica la texture 512x300 e 3 da 256x180), `setDef` (`03:192`, vecchio corpo non liberato). Piccole perdite per partita.
- **B11. `puff`/`emote` allocano un `SpriteMaterial` a ogni chiamata** (`02:232-234`): decine al secondo (fumo treno, fiato, polvere). `updateFX` fa `dispose`, ma il lavoro e il garbage collector si sentono. Un pool sarebbe meglio.
- **B12. `shadowize()` attraversa tutto il `world` ogni 32 fotogrammi** (`04:244`): costo continuo nelle scene grandi.
- **B13. Audio**:
  - un nuovo `Audio` per ogni sorgente `bedPlay`, anche per piu' bracieri/galline nella stessa scena (`09c-suoni.js:10,19,22,25`): ogni elemento decodifica lo stesso file e resta in riproduzione anche a volume 0 se lontano.
  - `sndOnce` crea un elemento per ogni colpo (`09c:11`), mai riusato.
  - `setInterval` a 100 ms senza fine (`09c:13`): voluto, e' il mixer.
  - `neve-passi.ogg` non e' referenziato (vedi A).
- **B14. `faceCam`** (`09f-regia.js:48`) crea un `setInterval` che si ferma solo quando `cineMode` e' falso: se la scena viene interrotta con `cineMode` vero (pausa o titolo) l'intervallo resta finche' `cineOff` non viene richiamato. `resetRun` chiama `cineOff`, quindi si ferma al titolo: ok.
- **B15. `blur` della finestra non rilascia i tasti del minigioco** (`04:96`): azzera `K` ma non chiama `G3.key(code,false)`. Per i giochi con `Space` tenuto (rimbalzi) la forza puo' restare "in carica" fino al prossimo keyup. Da verificare.
- **B16. Il trailer** (`09b-trailer.js:14-18`): il gestore `skip` ascolta qualunque `keydown` in cattura (anche F5, Ctrl): il primo tasto salta il trailer. Voluto; segnalato per completezza. L'hook della camera della scena 4 (`09b:30`) resta in `hooks` fino al prossimo `clearWorld`.
- **B17. `localStorage`**: tutti gli accessi sono in `try/catch` (`04:254,261`, `02:208`, `10-avvio.js:23-24,35,38-39`, `01:112`). Nessun problema.
- **B18. Listener**: tutti i `addEventListener` sono a livello di modulo, tranne `skip` del trailer (rimosso con `removeEventListener`). Nessun listener ripetuto. `pointerlock`: `lockTick` esce dal lock quando `canLock()` e' falso; nessun problema trovato.
- **B19. TOKEN**: il modello e' "le promise abbandonate non si risolvono mai" (`sleep`, `line`, `waitUntil`, `camTo`). Funziona, ma lascia sospese per sempre le funzioni async dei capitoli (memoria minima) e rende B1 possibile. `poemWait` (`09-capitoli.js:618`) e `setTimeout(show)` dei titoli di coda (`:640`) non controllano `TOKEN` e continuano dopo l'abbandono, ma toccano solo DOM gia' nascosto.
- **B20. NaN/divisioni**: i punti pericolosi hanno protezioni (`||1`, `Math.max(dt,1e-3)`, `d>1e-6`). Unico caso aperto: `updateActors` con `a.speed` indefinito non puo' succedere perche' il default e' 1.2 (`03:187`).

---------------------------------------------------------------------

## A. Inventario asset

### A1. Audio (percorso `Il-Treno-di-Amerigo/`)

Durata misurata con Python `soundfile` (libsndfile legge gli ogg); `ffprobe` non e' installato. Tutti i file: mono, 32000 Hz.

| File | Dimensione | Durata | Uso | Riferimento |
|---|---|---|---|---|
| musica/napoli.ogg | 495.436 B | 65,5 s | musica Napoli | `09f-regia.js:6,10`; `music('napoli')` `09-capitoli.js:152` |
| musica/finale.ogg | 468.044 B | 54,9 s | finale e `y1994` | `09f:6`; `09-capitoli.js:645` |
| musica/modena.ogg | 363.990 B | 49,2 s | Modena | `09-capitoli.js:418,450,606` |
| musica/ninna.ogg | 261.338 B | 46,5 s | ninna nanna (rifugio, dolore, titoli di coda) | `09-capitoli.js:43,256,441,582,677`; `09d:122` |
| musica/treno.ogg | 204.969 B | 36,9 s | viaggio | `09-capitoli.js:275` |
| musica/notte.ogg | 192.933 B | 34,3 s | notte/rifugio | `09-capitoli.js:35,333,394` |
| musica/natale.ogg | 213.441 B | 31,3 s | Natale | `09-capitoli.js:511` |
| suoni/mare.ogg | 252.596 B | 30,5 s | fondo Napoli (mare+mercato) | `09c-suoni.js:19`; `05-napoli.js:380` |
| suoni/mercato.ogg | 249.381 B | 30,5 s | fondo Napoli | `09c-suoni.js:19` |
| suoni/vento.ogg | 244.533 B | 30,5 s | fondo campagna/Modena | `09c:19`; `06:202`, `07:220,269` |
| suoni/treno-dentro.ogg | 244.770 B | 30,5 s | interno vagone | `09c:19`; `06-viaggio.js:182` |
| suoni/fuoco.ogg | 205.801 B | 22,5 s | bracieri/stufa (spaziale) | `09c:22` |
| suoni/galline.ogg | 123.148 B | 14,5 s | pollaio | `09c:25`; `07-modena.js:218` |
| suoni/campana.ogg | 80.269 B | 9,0 s | campana | `09c:26`; `05:379`, `07:218,267` |
| suoni/fischio.ogg | 50.719 B | 5,8 s | fischio treno | `09c:28` |
| suoni/neve-passi.ogg | 85.226 B | 10,0 s | NON USATO: nessun riferimento nel codice (i passi sulla neve sono sintetici, `01:51`) | nessuno |

- Totale musica: ~2,2 MB (7 brani); totale suoni: ~1,6 MB (9 ogg + CREDITI).
- File mancanti: nessuno. Tutti i nomi costruiti (`SND_PATH+name+'.ogg'`, `'musica/'+f+'.ogg'`) esistono. La mappa `MUSF` (`09f:6`) copre tutti i brani e `music()` ignora nomi non mappati.
- Mancanza di crediti: `suoni/CREDITI.txt` (553 B) elenca solo i 9 suoni: registrazioni BigSoundBank (https://bigsoundbank.com), licenza CC0, di Joseph Sardin, accorciate, in mono e in loop. Numeri: mare #0267, mercato #2728, vento #0904, treno-dentro #2727, fuoco #0031, galline #0975, campana #0830, fischio #3015, neve-passi #0208. Le 7 musiche non hanno nessun credito: `09f-regia.js:4` dice "composti per il gioco con `strumenti/colonna_sonora.py`" (cartella `strumenti/` nel progetto), quindi sono dei vostri, ma conviene scriverlo in CREDITI.
- Audio sintetico (Web Audio) oltre agli ogg: `tone`, `noise`, `violin`, `footstep`, sirena, onde del mare spaziali, ecc. (`01-motore.js:27-93`). Le `SONGS` sintetiche sono sostituite dagli ogg (`09f:8`).

### A2. Texture procedurali (canvas), risoluzione e memoria

Cache globale `TEX` via `T(key,fn)` (`01:257`); `hd()` crea colore + bump (due canvas della stessa dimensione, `01:267`). Mipmap attive (+33%). RGBA = 4 B/pixel.

| Texture | Risoluzione | Note |
|---|---|---|
| basoli, slabs, wood, snow, cotto, majolica, gground (`01:280-342`) | 512x512 (x2 col+bump) | 7 texture |
| brick, wside (carrozza, `01:297,387`) | 512x256 (x2) | |
| conc, roof, dirt, inside, water (`01:284-346`), furrow 0/1, carpanel, carpaint, fsnow (`06:26-33`, `07:82`) | 256x256 (x2) | 10 texture |
| texFacade(base,night) `01:314`, texPlaster(base,poor) `02:8` | 256x304 (x2) | una per variante di colore: dozzine possibili, il numero preciso dipende dai colori usati |
| louver (`02:16`) | 64x128 (x2) | |
| tessuti persone `detTex`: cloth, wool, skin, hair, leather (`03:52`) | 128x128 (x2) | 5 texture |
| slat, track (`06:35-36`) | 256x64, 128x128 (x2) | |
| interni (`02:110`) | 256x512 | |
| porte, edicola, madonna, laundry, land/far/mid/near, spark, puff, foam, leaf, awning, curtain, rail, sign, glow, ... | da 6x4 a 128x128 | trascurabili |
| personFrames (sprite 16x32, 3 frame x2 direzioni) | piccole | cache `FCACHE` cresce con i `vary()` casuali (`01:441`); minimo |
| GPU: marcatore guida 4x128, cartelli | piccole | |

Memoria stimata: 7x(512x512x4x2x1,33)= ~19,5 MB; 2x(512x256)= ~2,8 MB; 10x(256x256)= ~7 MB; facciate 256x304 ~0,8 MB ciascuna (con 15-20 varianti: 12-16 MB); resto ~2 MB. Totale ~40-50 MB di GPU, e altrettanto in RAM per i canvas tenuti dalle `CanvasTexture`. Stima, non misura. Un canvas 2D con la grana (`grainPx`, 512x512) costa all'avvio pochi centinaia di ms.

### A3. Modelli procedurali (stima triangoli)

- **Personaggio** (`buildPerson` `03-personaggi.js:61`): occhi (sfera 16x12 = 352 tri + 2 sphLo 140 + riflesso + palpebra, per occhio ~900), orecchie, naso, labbra, testa lathe 30 seg x 11 = 660, capelli `hairShell` 36x11x2 = 792, busto lathe 22x10 = 440, gonna pieghettata 56x2x2 = 224, piedi sfera 352, mani sfera, braccia/gambe: totale ~6.000-10.000 triangoli per persona. Con 20-60 attori per scena: ~200-500k triangoli solo di personaggi; chi e' a oltre 60 m non viene disegnato (`04:147`). Materiali: `cm()` condivisi (`CMAT`); `mergeParts` (`03:155`) fonde i pezzi dello stesso materiale dentro ogni snodo (vertex color con `vcMat`). Ogni attore ha geometrie proprie (non condivise).
- **Gallina/cane** (`03:170-180`): poche centinaia di triangoli (sfere 16x12 e 10x8).
- **Locomotiva + carrozze** (`makeTrain` `04-gioco.js:266`): caldaia cilindro 24 seg, ruote cilindro 24 + toro 6x24 (288) per ruota; ogni carrozza ~700 tri; totale loco+4 vagoni ~7.000 tri. Materiali `mc()` condivisi, ma il gruppo non e' fuso (si muove): ~150-250 mesh. Le finestre accese sono sprite additivi (1 per vetro).
- **Mare** (`waterArea` `04:310`): PlaneGeometry 150x80 segmenti = 24.000 tri per specchio d'acqua, onde nel vertex shader (non a CPU).
- **Cielo**: sfera 32x20 = 1.216 tri.
- **Palazzi** (`building`, `02`): scatole con zoccoli, cornicioni (fusi da `mergeNew` `02:64`), finestre e balconi come `InstancedMesh`: un solo disegno per tipo (glass, frame, open, closed, door, dframe, balc, gwin, lit, hang; `02:52`). Ogni finestra completa ~100-130 tri (12+72+24+...). Con migliaia di finestre sono centinaia di migliaia di tri ma pochi draw call.
- **Citta' lontana** (`cittaLontana` `02:81`): una `InstancedMesh` per tutte le case (box 12 tri), tetti a falde (prisma estruso, instanced) o parapetti, pini (cono 7 lati instanced).
- **Erba**: `TUFT` 12 lame = 12 tri x n istanze, in una sola `InstancedMesh` (`01:358`).
- **Alberi/palme/oggetti sparsi**: mesh singoli (cono, cilindro 6 lati, piani); i fermi vengono fusi da `mergeStatic` (`04:213`).
- **Instancing/merge**: usati ovunque: `InstancedMesh` per finestre, citta', pini, erba; `mergeStatic` (geometria fusa per materiale, solo materiali senza texture o con stessa chiave `matKey` `04:211`; i materiali con `map` NON si fondono perche' `matKey` restituisce l'uuid), `mergeNew` (`02:64`), `mergeParts` (`03:155`).
- **Materiali**: condivisi con cache (`mc`, `cm`, `vcMat`, `GRASSMAT`, `SHMAT`) o per istanza (`mat()` ogni volta nuovo, 134 chiamate); sprite e materiali effetti per istanza.

### A4. Dimensioni

- Cartella `Il-Treno-di-Amerigo/` (senza `_*` e `backup_*`): 5.183.774 B (~4,94 MiB): `three.min.js` 603 KB, `css/stile.css` 337 KB (grande per un CSS), tutti i JS di gioco ~460 KB, ogg ~3,8 MB.
- `consegna/Il Treno di Amerigo.exe`: 4.223.488 B (aggiornato il 23/11/2026 09:25). Dentro ci sono i riferimenti a `musica`, `09e-giochi3d`, `09f-regia` (ricerca byte ASCII), quindi contiene la versione attuale.
- ATTENZIONE: nella stessa cartella `consegna/` le cartelle `Il-Treno-di-Amerigo-Completo` (2,95 MB), `-Demo` (1,99 MB) e le zip (2,10 MB e 1,21 MB, del 14/11) sono VECCHIE: mancano `musica/`, `09e-giochi3d-2.js`, `09f-regia.js`, e hanno `01-motore.js` e `04-gioco.js` piu' piccoli di quelli attuali. Il pacchetto "Demo" ha solo 6 suoni (senza `treno-dentro`, `vento`, ecc.). Non vanno consegnati cosi'.
- `demo.html` e' presente nella cartella di gioco (`TRENO_DEMO`).
