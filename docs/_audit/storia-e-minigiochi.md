# Il Treno di Amerigo: audit di storia e minigiochi (sola lettura)

Radice: `Il-Treno-di-Amerigo/js/`. Riferimenti `file:riga` sono relativi a quella cartella. `09` = `09-capitoli.js`.
Ordine di caricamento (index.html): errori, three, 01 motore, 02, 03, 04 gioco, 05 napoli, 06 viaggio, 07 modena, 08 titolo-minigiochi, 09 capitoli, 09b trailer, 09c suoni, 09d giochi3d, 09e giochi3d-2, 09f regia, 10 avvio. Script classici con globali condivisi; `09f` RIDEFINISCE `music`, `stopMusic`, `musicFade` e avvolge `line` (vedi sez. 7).

Meccanica comune (04-gioco.js): `say(nome,testo,def)` / `choose(nome,prompt,opzioni,def)` / `N(testo,alt)` passano tutti da `line()` (04:44), una battuta alla volta in coda `dq`. `N` = narrazione di Amerigo ("Amerigo racconta"); il secondo argomento `alt` (versione al passato "film") NON è mai mostrato perché `MODE` è costante `'libro'` (01-motore.js:15; 04:48-49). `card()` (04:69) = scheda a schermo nero col tasto Continua; `fact()` (04:74) = scheda "LO SAPEVI?". `talk(a,label,fn,active)` / `spot(x,z,label,fn,active,r)` / `item(x,z,fn)` (03-personaggi.js:281-283) registrano interazioni; `tryInteract` (04:117) imposta `interacting=true` finché la funzione non finisce. `waitUntil(cond)` (04:9) è il motore delle transizioni: ogni capitolo è una funzione `async` lineare che alterna `waitUntil` su flag `Q.*` impostati dai `talk`.

---

## 1. Storia in ordine

### 0. Apertura (prima del capitolo 1)
- **Trailer automatico** (09b-trailer.js:14-44, avviato da 10-avvio.js:56): 7 inquadrature (Napoli dall'alto, vicolo, largo bombardato, treno in campagna, Modena, treno di notte, titolo). Un clic/tasto lo salta (09b:15-17) e porta direttamente al menu.
- **Copertina (splash)** (08-titolo-minigiochi.js:20-30): tramonto, treno fermo, Amerigo e Mariuccia di spalle. Clic / Invio / Spazio (08:28, 08:32) = fischio, il treno parte (9 s), poi dissolvenza al menu.
- **Menu titolo** (index.html:45-74, 10-avvio.js): "Inizia il viaggio" (timbro del biglietto, `setTimeout` 800 ms, poi `startFrom(SEQ[0])`, 10:48), "Continua" (solo se esiste salvataggio, 10:41), "Scegli una scena" (6 scene, 10:10-16,54-55), "Come si gioca", "Impostazioni".
- `startFrom(id)` (10:26) → `TOKEN++`, `resetRun()`, `resetStats()`, `runFrom(id)` (10:17-21). `SEQ=['guerra','napoli','treno','modena','natale']` (10:7); poi `finale()` (10:21). Versione DEMO (`window.TRENO_DEMO`): solo `['guerra','napoli']` poi `demoEnd()` → `trailerDemoFinale` (09d:122-136) → titolo.

### 2. Ricordo · Le sirene (`chGuerra`, 09:4-51)
- Luogo: vicolo di Napoli 1943 (`buildNapoli('war')`), poi rifugio (`buildShelter`). Personaggio giocabile: Amerigo piccolo (`C.piccolo`, scala .85).
- Scheda "UN RICORDO / Le sirene" (09:8). Cutscene: sirena, camera in discesa (09:11-12), narrazione "Avevo quattro anni…" (09:13), Mamma Antonietta "Amerì! Scetate!…" (09:14).
- Gioco: seguire mammà ed evitare i cerchi rossi delle bombe (09:15-27, dettagli in sez. 5.0). Trigger di avanzamento: `waitUntil(P a <1.7 da (-6.2,-14.4) && !mamma.path)` (09:27).
- Rifugio (09:29-47): parlare con la vicina (37), con Zi' Nicola (38), sedersi vicino a mammà (39-46: scelta "Stringi la mano / Conta le candele", ninna nanna). Trigger: `waitUntil(Q.sat && !interacting)` (09:47).
- Chiusura: narrazione "Quando uscimmo…" (49) + scheda LO SAPEVI "Napoli sotto le bombe" (50).
- Personaggi: Mamma Antonietta, Una vicina, Zi' Nicola, Carluccio (muto), Amerigo.

### 3. Capitolo 1 · Il vicolo e il mare (`chNapoli`, 09:151-272, + `napoliExtra` 54-150)
- Luogo: Napoli 1946 (`buildNapoli('day')`, 09:152). Scheda "CAPITOLO 1 · Il vicolo e il mare" (09:164). Cutscene d'apertura: camera dall'alto, 5 narrazioni, voce di mamma (09:175-182). Poi controllo al giocatore (09:183-184).
- Obiettivi HUD (09:155-163), in sequenza:
  1. Raccogliere 5 pezze: 5 `item()` (09:186) oppure il gioco "Le pezze nel vento" (K sotto). `Q.pezze>=5`.
  2. "Gioco delle scarpe": guardare le scarpe di 3 persone (SH, 09:189-201): scelta buone/rotte, `Q.seen` (set di nomi, >=3). Nessuna penalità di punteggio: l'errore dà solo narrazione e `STATS.scarpe` non aumenta.
  3. `ready()` = pezze>=5 && seen>=3 → Tommasino ha il segnale; parla (09:203-216), gioco **Rimbalzi** (`giocoRimbalzi(tommy,3)`, 09:213), poi `Q.stones=true` (09:216).
  4. Maddalena in piazza (09:217-228): `Q.madda=true`.
  5. Mamma Antonietta nel vicolo (09:229-238): permesso, `Q.mamma=true`.
  6. Tavolo del Comitato (napoliExtra 62-81): nome, età, dottore, cartellino. `Q.cart=true` (09:81).
  7. Uscita: `waitUntil(Q.cart && !interacting)` (09:239) poi `waitUntil(P.z<-40.5 && |P.x|<3.5)` (09:240).
- Facoltativo (8 scoperte `Q.extra`, `found()` 09:55): strillone, comare, fotografo, borsaro nero, mensa, muratore, chiesa bombardata, Zia Pacchiana (dà l'uovo sodo, `STATS.uovo=1`, 09:128). Due cinematiche automatiche in `napoliExtra`: mercato (09:138-146, seguita dal gioco Pezze nel vento) e largo delle macerie (09:147-149).
- Binario (09:243-271): `buildStation('day','NAPOLI CENTRALE')`. HUD "Saluta mammà" → "Sali sul treno". Addio (09:254-263, primo piano, ninna nanna; scelta abbraccio/saluto con la mano). `spot` "Sali sul treno" (09:264) → `QS.board`; `waitUntil(QS.board && !interacting)` (09:265). Il treno parte (09:266-270), narrazione "Dal finestrino la vedo diventare piccola…", scheda LO SAPEVI "I treni della felicità" (09:271).
- Personaggi: Mamma Antonietta, Tommasino, Maddalena, L'acquafrescaio, Zi' Nicola, La signora, Il soldato, Don Gennaro, Il pescivendolo, compagna del Comitato, Il dottore, strillone, comare, fotografo, borsaro, donna della mensa, muratore, Zia Pacchiana, poveri (3 con dialogo, MEND 09:130).

### 4. Capitolo 2 · Il treno (`chTreno`, 09:274-344)
- Luogo: campagna da fuori (09:279-284) poi interno carrozza (`buildTrain`). Scheda "CAPITOLO 2" (09:276).
- HUD (09:287): calmare 3 bambini (Mariuccia, Carluccio, Tommasino; KIDS 09:288-291, ognuno una domanda e 3 risposte; risposte giuste: Mariuccia [0], Carluccio [0], Tommasino [0,2]; sbagliata = battuta di rifiuto + narrazione "Forse c'è una risposta migliore", si può riprovare) → `Q.calm.size===3` (09:302-303) scatta il tramonto (`TR.phase('trainDusk')`).
- Poi gioco **Le parole del Nord** con Mariuccia (09:296-299), `Q.words=true`.
- `spot` "Affacciati al finestrino" (09:321-334, attivo se `Q.words && !Q.window`): sosta, scelta cappotto lanciato/tenuto (`STATS.cappotto`), uovo con Tommasino se `STATS.uovo`, ripartenza, notte, `Q.window=true`.
- `spot` "Siediti e dormi" (09:335, attivo se `Q.window`) → `Q.sleep`; `waitUntil(Q.sleep && !interacting)` (09:336). Sequenza fronte sul vetro (338-341), risveglio con la neve (342), scheda "Neve, nebbia e cartellini" (343).
- Personaggi: Mariuccia, Carluccio, Tommasino, Signora del Comitato (+ comparse sedute).

### 5. Capitolo 3 · La nebbia e il pane (`chModena`, 09:393-508, + `modenaExtra` 347-392)
- Luogo: Modena inverno 1946. Scheda "CAPITOLO 3" (09:406). Arrivo del treno, famiglie che chiamano i nomi, Derna con la sciarpa rossa (09:408-419).
- HUD (09:396-405): Derna (09:427-438: scarpe nuove, `setDef(P,C.amerigoN)`, `Q.derna=true`) → strada fino alla cascina (`waitUntil(Q.derna&&!interacting)` 09:498, `waitUntil(P.z<-14)` 09:499 → `Q.farm`) → Rosa (452-458, `Q.rosa`) → Rivo (459-466, `Q.rivo`) → afferrare 5 galline nel recinto (hook 469-474, `Q.hens`) → maestra e gioco **Tabelline** (475-483, `Q.school`) → Alcide e gioco **Violino**, regalo del violino (484-497, `Q.alcide`, `setDef(P,C.amerigoV)`) → ritorno da Derna: lettera di mammà e risposta a scelta (439-450, `STATS.lettera`, `Q.letter`).
- Fine capitolo: `waitUntil(Q.letter && !interacting)` (09:501), narrazione settimane che passano (503-505), scheda "Chi ospitava i bambini" (507).
- Facoltativo (5 scoperte): fornaio, edicolante, vigile, bambini col pupazzo, ragazzi con slittino = gioco **Slittino** (09:372-382), municipio; due cinematiche automatiche (09:386-391).
- Personaggi: Derna, Rosa, Rivo, Alcide, La maestra, fornaio, edicolante, vigile, ragazzi.

### 6. Capitolo 3b · Il Natale al Nord (`chNatale`, 09:510-612)
- Luogo: piazza di Modena con Ghirlandina (`buildPiazza`), poi cucina di Derna (`buildKitchen`), poi Modena in primavera. Scheda "CAPITOLO 3 · SECONDA PARTE" (09:518). Intro camera (09:532-537).
- HUD (09:513-517): monete da Derna (538-539 `Q.soldi`) → caldarroste (548-555 `Q.castagne`); palle di neve con Rivo (556-566, gioco **Neve**, `Q.neve`) → Rosa alla Casa del Popolo (567-577, gioco **Mazurka**, `Q.ballo`) → Derna sotto i portici: "cosa vuoi per Natale?" (538-547, `Q.casa`). `waitUntil(Q.casa&&!interacting)` (09:579).
- Cucina (09:582-604): Derna a tavola (588-599, `K2.talk`), `spot` "Vai a dormire" (600-603, `K2.bed`), `waitUntil(K2.bed&&!interacting)` (604).
- Primavera (606-610): "Poi arriva la primavera… e adesso?"; scheda "Le Case del Popolo" (611).
- Personaggi: Derna, Il caldarrostaio, Rivo, Rosa, Alcide, coro (Comitato, maestra, prete).

### 7. Finale · La nostra riflessione (`finale`, 09:644-679)
Vedi sez. 4. Poi `toTitle()` (09:678).

---

## 2. Punti chiave (K) da verificare dopo ogni modifica

- K1. Sequenza capitoli `SEQ` = guerra, napoli, treno, modena, natale, poi finale (10:7,17-21); la DEMO ha solo guerra+napoli (10:7,20).
- K2. Flusso apertura: trailer → copertina → menu; clic/tasto salta il trailer (09b:15-17,43-44; 08:28; 10:56).
- K3. Guerra: arrivo al rifugio `(-6.2,-14.4)` raggio 1.7 con `mamma.path` finito (09:27); nessuna sconfitta.
- K4. Rifugio: avanza solo con `Q.sat` dopo aver parlato con mammà (09:39-47).
- K5. Napoli: servono `Q.pezze>=5` e `Q.seen.size>=3` per attivare Tommasino (09:154,203-204).
- K6. Catena Napoli: Tommasino→`Q.stones`, Maddalena→`Q.madda`, mammà→`Q.mamma`, Comitato→`Q.cart` (09:216,228,238,81), ognuna richiede la precedente.
- K7. Pezze: 5 oggetti raccoglibili (09:186) + gioco vento che aggiunge `min(5-Q.pezze, ceil(got/3))` (09:143-144); mai oltre 5.
- K8. Gioco delle scarpe: Zi' Nicola (rotte), signora, soldato, Don Gennaro (buone), pescivendolo (rotte) (09:190-194); dopo 3 scelte i marcatori spariscono (`Q.seen.size<3`, 09:195).
- K9. Uscita da Napoli: `Q.cart` poi `P.z<-40.5 && |P.x|<3.5` (09:239-240).
- K10. Binario: saluto a mammà (`QS.saluto`) prima di poter salire (`spot` 09:264) e `QS.board` (09:265).
- K11. Treno: 3 bambini calmati (`Q.calm.size>=3`) sblocca Mariuccia/parole (09:296,302-303); `Q.words`→finestrino (09:321,334)→`Q.window`→dormire (09:335)→`Q.sleep` (09:336).
- K12. Treno: scelta cappotto `STATS.cappotto` lanciato/tenuto (09:326-329).
- K13. Modena: ordine Derna→(z<-14)→Rosa→Rivo→5 galline→maestra→Alcide→lettera (09:498-501, flag `Q.*`).
- K14. Derna dà le scarpe nuove (`C.amerigoN`, 09:435); Alcide dà il violino (`C.amerigoV`, 09:495).
- K15. Galline: 7 nel recinto, 5 da prendere, attive solo dopo `Q.rivo` (09:468-474).
- K16. Natale: `Q.castagne && Q.neve` sblocca Rosa (09:531,568); `Q.ballo` sblocca il ritorno da Derna (09:540); `Q.casa` chiude (09:579).
- K17. Cucina: `K2.talk` poi `K2.bed` (09:588,600-604).
- K18. Salvataggio automatico a inizio capitolo e al finale; `Continua` visibile solo con salvataggio valido (10:19-25).
- K19. Menu "Scegli una scena": 6 voci (guerra, napoli, treno, modena, natale, finale) (10:10-16).
- K20. Il finale: 6 strofe, nessuno spoiler, crediti, nota "Il gioco si ferma a metà strada" (09:644-679).
- K21. Nel finale si ritorna al titolo con `toTitle()` e il salvataggio viene rimosso (09:678, 10:21).
- K22. Minigioco Pezze: n=12, cattura se quota<2.4 e distanza²<1.7, nessun tempo (09d:18-39).
- K23. Minigioco Slittino: 10 porte, ritorna `{flags,t,crash,tot}`, fine a `P.z>=-40` (09d:43-72).
- K24. Minigioco Neve: vittoria 8 colpi (`GOAL=8`), fine anche se gli avversari arrivano a 8 (09d:76-96).
- K25. Minigioco Rimbalzi: 3 tiri, ritorna il record; Tommasino batte chi fa <=5 (09e:18-43; 09:214-215).
- K26. Minigioco Parole: 12 carte/6 coppie, ritorna il numero di mosse (09e:46-75).
- K27. Minigioco Tabelline: 6 domande, ritorna le giuste (09e:78-99; 09:479).
- K28. Minigioco Violino: 28 note, ritorna hits/28 (09e:102-128; SONG 08:44).
- K29. Minigioco Mazurka: 4 giri da 3,4,5,6 passi, 2 tentativi, ritorna i giri riusciti (09e:131-156).
- K30. Nessun minigioco 3D ha limite di tempo né conto alla rovescia (verificato, sez. 5; i 2D in 08 sono codice morto con timer).
- K31. Dialoghi: 578 stringhe in 09-capitoli.js (sez. 3); le `alt` di `N()` non vengono mai mostrate.
- K32. Scelte che non cambiano il flusso: tutte le `choose` tornano solo un indice usato per la battuta seguente; unici dati salvati in `STATS`: cappotto, lettera (09:327,449), rimbalzi, mosse, tabelline, violino, neve, ballo, slitta, galline, colpi, calmati, pezze, scarpe, scoperto, uovo.

---

## 3. Dialoghi (compatto)

Tutti i testi di storia vivono in `09-capitoli.js` (nessun `say/N/choose` in 01-08, 10; solo `STATS`, toast e UI altrove). Conteggi sorgente: `say(` ~140, `N(` ~73, `choose(` 32, `card(` 5, `fact(` 5, `toast(` 15. Estrazione automatica (script) di OGNI stringa mostrata: **578** voci in totale (dialoghi, narrazioni e relative `alt`, opzioni di scelta, schede, "Lo sapevi", toast, etichette di interazione, obiettivi HUD, dati dei bambini/scarpe/poveri, poesie, titoli di coda). L'elenco completo con file:riga è in `C:\Users\utente\AppData\Local\Temp\claude\75bdc93e62f2dbbb\510cc5f9-dab0-4164-ac0b-83740a70249e\scratchpad\dialoghi.md` (generato da `extract.js` nella stessa cartella; rigenerabile).

| Scena (funzione) | Righe 09 | Voci | Prima riga | Ultima riga |
|---|---|---|---|---|
| chGuerra | 4-51 | 32 | L7 obiettivo «Ricordo · Napoli, 1943» | L50 «…sono le «Quattro giornate di Napoli».» |
| napoliExtra | 54-150 | 97 | L62 etichetta «Parla con la compagna del Comitato» | L149 «Il largo delle macerie. Qui una bomba ha preso la chiesa e mezza strada. …» |
| chNapoli | 151-272 | 121 | L155 «Capitolo 1 · Napoli, 1946» | L271 «…Unione Donne Italiane (UDI).» |
| chTreno | 274-344 | 71 | L276 scheda «CAPITOLO 2 / Il treno» | L343 «…affidati alle famiglie che si erano offerte di ospitarli.» |
| modenaExtra | 347-392 | 44 | L354 «Sei uno dei bambini di Napoli, eh? Tieni, assaggia: è appena uscito dal forno.» | L391 «La piazza. Il mercato ha i banchi pieni: …» |
| chModena | 393-508 | 94 | L396 «Capitolo 3 · Modena, inverno 1946» | L507 «…tre pasti al giorno.» |
| chNatale | 510-612 | 92 | L513 «Capitolo 3 · Il Natale al Nord» | L611 «…In Emilia-Romagna ce n'erano moltissime.» |
| finale + crediti | 614-679 | 27 | L628 titoli di coda `<h3>Il Treno di Amerigo</h3>` | L675 «Ci sono treni che partono una volta sola, e poi non smettono mai di partire.» |

Altri testi mostrati fuori da 09: trailer (09b:21-41), trailer demo (09d:124-136), copertina e menu (index.html:40-73), toast dei minigiochi (09d/09e), obiettivi/aiuti dei giochi (`g3Hud`, 09d:18,55,76; 09e:19,47,79,105,132). I minigiochi 2D di 08 hanno testi propri (codice non usato).

Blocchi dati da spostare in file dati (posizione): SH scarpe (09:189-194), MEND poveri (09:130), KIDS treno (09:288-291), SONG (08:44), PR coppie di parole (09e:48 e 08:92), poesie (09:648,654,658,664,672,675), crediti (09:628-639), `SCENES` (10:10-16), `JSTOPS` (04:55).

---

## 4. Il finale

`finale()` (09:644-679), chiamato da `runFrom` (10:21) dopo `saveAt('finale')` (10:21). Nasconde HUD, `music('finale')`. Struttura: 6 strofe, ognuna su un luogo diverso, con `poem()` (09:619-623: le frasi compaiono una alla volta, SPAZIO/INVIO/clic passano oltre, `poemSkip`, 09:616-618).

1. Napoli al tramonto (`buildNapoli('sunset')`, 09:646). Testo:
   «Questa storia l'abbiamo letta in classe, una pagina alla volta.» / «All'inizio ci sembrava lontana: un altro secolo, un'altra fame, un'altra Napoli.» / «Poi, senza accorgercene, Amerigo ha smesso di essere un personaggio.» (09:648)
2. Carrellata accanto al treno in campagna (09:651-653): «È diventato un bambino che conta le scarpe degli altri per non guardare le sue.» / «Che sale su un treno senza sapere dove porta, perché qualcuno ha deciso che era meglio così.» / «Che scopre che si può avere fame anche di carezze.» (09:654)
3. Piazza di Modena (09:656): «Ci siamo chiesti cosa vuol dire essere di un posto.» / «Se casa è dove nasci, o dove qualcuno ti aspetta con la luce accesa.» / «Se si può voler bene a due persone senza toglierne a nessuna.» (09:658)
4. Dentro il treno di notte, bambini che dormono (09:661-663): «Una risposta non l'abbiamo trovata. Forse il libro non vuole darcela.» / «Vuole che ce la portiamo dietro, come un cappotto troppo grande che un giorno andrà bene.» (09:664)
5. Stazione di Modena al tramonto, il treno parte, fischio, la musica sfuma in 12 s (09:666-671): «Come va a finire, non ve lo diciamo.» / «Il treno è partito. Il resto è nelle pagine.» (09:672)
6. Schermo nero (3 s di pausa, 09:674), hold 7000 ms: «Ci sono treni che partono una volta sola, e poi non smettono mai di partire.» (09:675)

Poi `music('ninna')` e `credits()` (09:626-641): mappa del viaggio animata (`JSTOPS` + "Il libro"), rotolo scorrevole (durata `max(34, dist/30)` s, salta con ESC/clic): «un gioco di» Edoardo Masciantonio, Dieng Penda, Andrea Fallucchi, Manuel Aliberti; «liberamente ispirato a» «Il treno dei bambini» di Viola Ardone (Einaudi, 2019) e al film di Cristina Comencini (2024); «una nota» «Il gioco si ferma a metà strada, ed è una scelta. Quello che succede dopo, ad Amerigo e alle persone che gli vogliono bene, è scritto nel libro. Andate a leggerlo.»; «dedicato» «Ai circa settantamila bambini che tra il 1945 e il 1952 salirono su quei treni, e alle famiglie che li aspettavano dall'altra parte.»; «avvertenza» «Progetto scolastico non ufficiale. Disegni, musiche e testi sono nostri; alcune scene sono semplificate o inventate per il gioco.» Al termine resta «grazie per aver viaggiato con noi» e il bottone «Torna al titolo» (`#cend`, 09:639-641) → `toTitle()` (09:678). Le scelte del giocatore non cambiano il finale.

Versione DEMO: finale diverso, `trailerDemoFinale` (09d:122-136), chiude con «Il resto della storia è nel libro.» e «Fine della demo».

---

## 5. Minigiochi

Dispositivo comune 3D (09d:7-14): `G3` globale; `g3Hud` mostra titolo/aiuto; `g3Count()` = pausa di 900 ms prima dell'inizio (NON è un conto alla rovescia); `g3Stop(h)` ferma l'hook e il HUD; `G3.key(code,down)` riceve i tasti (04:87), `G3.tap` i tocchi (04:98), `G3.act` per SPAZIO (04:89). Tutti partono in prima persona (`g3FP`). Tutti controllano `tk===TOKEN` e si chiudono se si esce/riavvia (risolvono con il punteggio parziale o 0/null). RNG: `R()/rr()/pick()` è il generatore seedato `mulberry` (reseedato per scena, es. 05:260, 07:147), `Math.random()` dove indicato.

### 5.0 Evita le bombe (non è un minigioco con nome; `chGuerra`, 09:15-27)
- Obiettivo: raggiungere il rifugio. Nessuna sconfitta.
- Ogni `bt=rr(.6,1.1)` s nasce un cerchio rosso (35 % vicino al giocatore `x=P.x±.5, z=P.z-rr(0,1.5)`, altrimenti 2-8 davanti); fusibile 1.5 s (09:23); esplosione: se distanza dal giocatore <1.35 e non stordito → spinta 1.5, `P.stun=.9`, `hits++`, `STATS.colpi++` (09:25). Mamma si ferma se il giocatore è più indietro di 4.2 (09:18). Percorso mamma 09:16.

### 5.1 Le pezze nel vento: `giocoPezze(area,n,dur)` (09d:18-39)
- Trigger: cinematica del mercato in `napoliExtra` quando `P.x<-36 && -45<P.z<-1 && !interacting && !cineMode` (09:138); chiamata `giocoPezze([-58,-38,-42,-6],12,55)` (09:143). `dur` (55) è ricevuto ma IGNORATO (nessun limite di tempo).
- Controlli: movimento normale (WASD/frecce/joystick), sguardo col mouse; nessun tasto d'azione.
- Regole: attesa 900 ms; spawn immediato poi ogni 3.2 s (primi 6) e 2.4 s (dal 7°); totale n=12. Posizione: angolo `yaw+(R()-.5)*1.5`, distanza 4.5+R()*7 davanti, clampata ad `area`; quota iniziale terreno+9+R()*3; discesa 1.25±.35 u/s con deriva da vento (`gx,gz`) e oscillazione. **Presa**: quota sopra terreno `<2.4` e distanza²(P,panno)`<1.7`. **Persa**: quota `<.06` (si perde, nessuna penalità). Fine: tutte spawnate e nessun panno in aria. Ritorna `caught` (0..12).
- Esito (09:143-146): `add=min(5-Q.pezze, ceil(got/3))`; `Q.pezze+=add`, `STATS.pezze+=add`, `STATS.vento=got` (chiave non presente in `resetStats`, 04:5). Narrazione per got>=9, >=5, altrimenti.
- Fallimento: non esiste (0 prese = regalo di una pezza solo a parole; `add=0`, ma restano gli item).

### 5.2 Rimbalzi sul mare: `giocoRimbalzi(rival,throws)` (09e:18-43)
- Trigger: dialogo con Tommasino a `ready()` (09:213), `giocoRimbalzi(tommy,3)`.
- Controlli: tieni SPAZIO/INVIO per caricare, rilascia per tirare (`G3.key` 09e:29-30; su telefono pulsante A, 04:114); la mira è lo sguardo (`fpPitch`, -.9..+.75).
- Regole: 3 tiri (`throws`). Forza oscilla `pw=.5-.5cos(pt*π)`, `pt+=dt*1.1`. Velocità `sp=7+pw*15`; `hs=sp*cos(pitch)`, `vy=sp*sin(pitch)+.6`, gravità 9.8, acqua a y=-.45. All'impatto: rimbalza se velocità orizzontale `>3.4` e `ratio=-vy/hsp<.4`: `skips++`, `vy=-vy*.55+.35`, `vx,vz*=.74`; altrimenti affonda. Punteggio del tiro = `skips`; ritorna il MASSIMO (`best`). Dopo l'ultimo tiro chiude dopo 1500 ms (`setTimeout`, feedback, non limite).
- Esito (09:214-215): `STATS.rimbalzi=best`; `best>5` Tommasino perde ("Mannaggia! …"), altrimenti ha vinto lui. Il flusso procede comunque (`Q.stones=true`, 09:216).
- Fallimento: nessuno.

### 5.3 Le parole del Nord: `giocoParole()` (09e:46-75)
- Trigger: parlare con Mariuccia dopo `Q.calm.size>=3` (09:296-299). Dissolvenza, posizione (0, `a.z+2.5`).
- Controlli: frecce/WASD per spostare il cursore (indice 0-11, partenza 5, no avvolgimento orizzontale tra righe, 09e:66-68), SPAZIO/INVIO per girare; tocco sulla carta più vicina (`tap`).
- Regole: 12 carte (6 coppie napoletano/Nord: Mammà-Mamma, Guagliò-Ragazzo, Scugnizzo-Monello, Pazzià-Giocare, Mo'-Adesso, Papà-Babbo), mescolate con `Math.random` (Fisher-Yates). Griglia 4 colonne x 3 righe. Si girano 2 carte: `moves++`; coppia giusta resta (`done`); sbagliata: blocco 1100 ms (`setTimeout`) poi si rigirano. Fine: `pairs>=6 && !lock`, risolve dopo 900 ms con `moves`.
- Esito (09:299): `STATS.mosse`; `mv<=10` "che memoria". Nessun fallimento; punteggio = mosse (meno è meglio, minimo 6).

### 5.4 Galline nel recinto (09:467-474; non usa G3)
- Trigger: dopo `Q.rivo` (09:464); gioco libero nel recinto `x 10.5..17.5, z -13.5..-6.5`. 7 galline (`actor('chicken')`), scappano a 3.1 u/s se il giocatore è entro 2.8 con jitter sinusoidale, altrimenti vagano (velocità .7 o 0, cambio ogni 0.8-2 s, `R()`). Presa se distanza `<.7`, `Q.hens<5`, `canMove()`; `Q.hens++`, `STATS.galline++`. Fine a 5 (HUD 09:401-402). Nessuna sconfitta né tempo.

### 5.5 Tabelline alla lavagna: `giocoTabelline(maestra,nq,at)` (09e:78-99)
- Trigger: maestra con `Q.hens>=5 && !Q.school` (09:478-479), `giocoTabelline(maestra,6,{x:-14,z:-11.6,yaw:π})`.
- Controlli: camminare (WASD) sulla lavagnetta con il risultato giusto (raggio .62).
- Regole: 6 domande (`nq`). `a,b = 2+floor(random*8)` (2..9) con `Math.random`; risposta `a*b`; 3 opzioni: quella giusta + 2 distrattori da `[-a,a,-b,b,1,-1,10,-10]` (solo >0), mescolate. Toccando una lavagnetta: giusta = verde, `score++`; sbagliata = rossa e la lavagna mostra la risposta. Dopo 1500 ms (`setTimeout`) si passa alla successiva (giocatore riportato alla posizione iniziale). Nessun secondo tentativo. Ritorna `score` (0..6).
- Esito (09:480-481): `STATS.tabelline`; `>=5` "Bravissimo", `>=3` "Niente male", altrimenti incoraggiamento. Nessun fallimento.

### 5.6 Il violino di Alcide: `giocoViolino(song,bpm,who)` (09e:102-128)
- Trigger: dialogo Alcide dopo `Q.school` (09:484-491), `giocoViolino(SONG,96,alcide)`. `SONG` (08:44) = 28 note `[battuta, MIDI]`; corsia (08:45) `laneOf`: MIDI<=66 → 0 (sinistra), <=69 → 1, altrimenti 2.
- Controlli: ← ↓ → o A S D (SPAZIO/↑/W ignorati); tocco a 3 zone (x<.36, >.64).
- Regole: bpm 96 (`spb=.625 s`); note nascono 2.2 s prima (`TR`); t parte da -1.4; ogni nota ha finestra ±.18 s (si sceglie la più vicina nella stessa corsia); persa se `t-n.t>.2`. Nessuna distinzione Perfetto/Bene. Fine: `t > ultima nota + 1.4`. Ritorna `hits/28` (frazione 0..1).
- Esito (09:491-497): `STATS.violino=max`; `>.75` "Hai orecchio", `>.4` "niente male", altrimenti "Stonato…". Il violino viene regalato comunque (`Q.alcide=true`).

### 5.7 Discesa in slittino: `giocoSlitta(hill)` (09d:55-72; collina `slittaHill`, 09d:44-54, costruita in 07-modena.js:215)
- Trigger FACOLTATIVO: dialogo con "I ragazzi con lo slittino" (09:375-378), scelta 0 "Dammi lo slittino" (la 1 esce). Rigiocabile senza limiti; `best` locale e `STATS.slitta`.
- Controlli: A/D o frecce (e joystick x) per curvare; nessun altro tasto.
- Regole: collina `SLITTA={x0:38,x1:62,z0:-142,z1:-38,top:20}`. Partenza `z=-139`, `v=2`. `slope=20/104*9.8`; `v=min(17, v+(slope*.9-v*.06)dt)`; `vx+=(-ix*9-vx*3)dt`. Bordi x in [38.8,61.2] (rimbalzo, `v*=.985`). **Alberi** (cipressi a z da -126 a passi 11+rn()*4, seed `mulberry(818)`, quindi deterministici): urto a distanza <1 → `v=max(2,v*.35)`, `crash++`, spinta laterale. **Porte** di bandierine: 10 (z=-130 ogni 9, `half=1.6`): conta come `flags++` se `|P.x-g.x|<1.6` quando `P.z>=g.z`. Fine a `P.z>=-40`. Ritorna `{flags,t,crash,tot:10}`.
- Esito (09:379-382): `crash>2` / `flags>=tot-2` / altro, tre battute diverse. Nessun fallimento.

### 5.8 Battaglia di palle di neve: `giocoNeve(kids,dur)` (09d:76-96)
- Trigger: dialogo con Rivo `!Q.neve` (09:556-563), `giocoNeve([rivo,k1,k2],60)`. `dur` (60) IGNORATO (nessun tempo).
- Controlli: movimento per schivare; SPAZIO (o pulsante A) tira (`G3.act`, cooldown .45 s). Mira: tra i bambini "up" quello con angolo `<.32 rad` rispetto allo sguardo; se nessuno tira dritto 7 unità.
- Regole: `GOAL=8`. Ogni bambino cicla down (1-2.6 s, iniziale `.5+i*.7`) / up (1.6-2.8 s, `R()`); quando up e `tm<=.45` tira verso la posizione prevista del giocatore (volo 1.05 s). Palla del giocatore (volo .75 s) colpisce se un bambino up è entro .8: `hits++`, il bambino scende 1.4 s. Palla nemica colpisce se `u>.85`, distanza orizzontale <.55 e altezza <1.7: `taken++`, `P.stun=.45`. Fine appena `hits>=8` O `taken>=8`; ritorna sempre `hits`.
- Esito (09:564-566): `STATS.neve=hits`; `>=8` "cecchino", `>=4` "Non male", altrimenti. Anche perdendo la scena prosegue (`Q.neve=true`).

### 5.9 La mazurka con Rosa: `giocoMazurka(rosa)` (09e:131-156)
- Trigger: Rosa con `Q.castagne && Q.neve && !Q.ballo` (09:572).
- Controlli: ← → ↑ ↓ / WASD (tocco: y<.3 su, y>.7 giù, altrimenti sinistra/destra). Input ignorato mentre Amerigo sta facendo un passo (380 ms, 09e:152).
- Regole: 4 giri con 3,4,5,6 passi (`ROUNDS`), sequenza casuale (`pick`, `R()`) di 4 direzioni. Rosa mostra ogni passo (600 ms + 140 ms). Il giocatore ripete: primo errore = tentativo fallito; **2 tentativi per giro** (al secondo errore si va avanti senza punto); dopo il primo fallimento la sequenza viene rimostrata. `score` = giri riusciti (0..4). Alla fine posizioni ripristinate.
- Esito (09:573-576): `STATS.ballo=score`; `>=3` "Sembra nato qui" altrimenti "pestato solo un piede". Nessuna sconfitta.

### 5.10 Codice morto: minigiochi 2D in 08-titolo-minigiochi.js (NON richiamati da nessun capitolo)
`miniGame` (08:36), `rhythm`/`rhythmGame` (08:46-65), `stonesGame` (08:68-89), `memoryGame` (08:92-106), `quizGame` (08:109-119), `snowGame` (08:122-157), `danceGame` (08:160-180). Grep: nessuna chiamata fuori da 08 (`flashMini` solo definita in 01:33-35 e usata da memoryGame 08:97). Solo `SONG` e `laneOf` sono riusati dal violino 3D.

### Timer e conti alla rovescia (l'utente li vieta) - FLAG
- Giochi VIVI (3D): nessun timer visibile né limite di tempo (`g3Count` è una pausa di 900 ms senza numeri; i parametri `dur=55` in 09:143 e `60` in 09:563 sono ignorati ma fuorvianti: rimuoverli).
- `setTimeout` usati solo come ritardo di feedback: parole 1100/900 ms (09e:65,74), rimbalzi 1500 ms (09e:40), tabelline 1500 ms (09e:97), mazurka 300/450/500 ms. Non sono countdown.
- **VIOLAZIONI nel codice morto 2D (08):** `snowGame` con `dur:30` e testo `Ncs` countdown a destra (08:123,154) più conto alla rovescia iniziale 2.2 s (08:155); `rhythmGame` con conto alla rovescia 2.4 s (08:47,60); `quizGame` ha il messaggio `'Tempo scaduto'` (08:118, ramo irraggiungibile). Se qualcuno li riattivasse violerebbe la regola.
- Timer non di gioco: `trailer`, `poem` (`poemWait` 09:618, attese a tempo), crediti (durata 34+ s), `faceCam` `setInterval` 200 ms (09f:48, non legato a TOKEN, si ferma da solo quando `cineMode` è falso), `musicFade` `setInterval` 100 ms (09f:14).

---

## 6. Salvataggio, scelta capitolo, persistenza

- `localStorage['treno-save']` = id capitolo (`guerra|napoli|treno|modena|natale|finale`). Scritto da `saveAt(id)` all'inizio di ogni capitolo (10:19) e a `'finale'` (10:21); rimosso (`saveAt(null)`) dopo il finale (10:21). Nel DEMO disattivato (10:23-24). `savedAt()` valida contro `SCENES` (10:24). `refreshCont()` mostra/nasconde "Continua ▸ <titolo>" e cambia lo stile di "Inizia" (10:25).
- Si salva SOLO il capitolo, non flag `Q.*` né `STATS`: "Continua" ricomincia il capitolo dall'inizio con `resetStats()` (10:26).
- "Scegli una scena" (10:54-55): lancia `startFrom(id)`; dal capitolo scelto il viaggio prosegue fino alla fine; 'finale' salta direttamente al finale (10:17).
- Pausa: "Ricomincia il capitolo" = `runFrom(curChapter)` (10:32).
- Altre chiavi: `treno-qual2` (qualità `alto|medio`, 01-motore.js:112; 10:35; auto-riduzione 04:261), `treno-fps` (04:254; 10:38), `treno-guide` (02-facciate-e-citta.js:208; 10:39). Tutte in `try/catch`.
- Impostazioni: la qualità ammette solo Alta/Media (coerente con le preferenze utente).

---

## 7. Rischi di doppio innesco / scene saltate (macchina a stati)

1. **Pausa non congela il gioco**: `togglePause` (10:29) nasconde/mostra solo il pannello; il loop (04:233) continua, `sleep`/cinematiche/hook dei minigiochi 3D proseguono e `G3.key` riceve i tasti anche in pausa (04:87, nessun controllo di `#pause`). Solo `canMove()` (04:118) e i dialoghi sono bloccati.
2. **Waiter orfani tra capitoli**: le IIFE di `napoliExtra` (09:138, 09:147) e `modenaExtra` (09:386, 09:389) fanno `waitUntil` con lo stesso `TOKEN` e non vengono mai rimosse a fine capitolo (le pulisce solo il cambio di `TOKEN`, 04:241). Se la condizione non è mai stata raggiunta, può scattare in un capitolo successivo con coordinate coincidenti (per esempio il mercato di Napoli x<-36 coincide con la città di Modena, x da -82 a -34). Per Napoli di fatto è forzato dalle pezze a (-56,-38) e (-20,-46); per Modena (zona FACOLTATIVA) l'attesa resta aperta nel Natale/finale (guardia `P&&`, ma nessun flag "già vista").
3. **Nessun flag "già fatto" sulle cinematiche automatiche** (09:138,147,386,389): sono one-shot solo perché non rientrano nel loop; controllano `!interacting && !cineMode` ma NON `D.open`, `miniOn`, `G3`, `$('#card').hidden`.
4. **Flag impostati a fine handler**: `Q.stones` (09:216), `Q.madda` (228), `Q.mamma` (238), `Q.cart` (81), `Q.derna` (438), `Q.letter` (450), `Q.words` (299), `Q.window` (334), `Q.alcide` (497), `Q.school` (483), `Q.neve` (566), `Q.ballo` (577), `Q.casa` (547). Protezione dal doppio innesco solo tramite `interacting` (04:117). Un riavvio (`TOKEN++`) lascia gli handler pendenti per sempre (`sleep` e `line` non risolvono a token vecchio, 01:17, 04:44): nessun doppio innesco, ma perdite di memoria/promesse appese.
5. **Ordine non forzato in Modena**: maestra (09:475) non ha `active`, ma `Q.hens<5` blocca; `Q.farm` si imposta solo dopo `Q.derna` (09:498-500). Nessun salto possibile, ma Rivo (`active Q.rosa`) e Alcide (`active Q.farm`) usano condizioni diverse.
6. **Napoli: pezze doppie fonti**: item (`if(Q.pezze<5)`, 09:186) e gioco (09:143-144) aggiornano lo stesso contatore; il toast "Pezza trovata N/5" compare comunque se già a 5 (09:186). Il gioco vento può dare fino a 4 pezze per partita (ceil(12/3)), quindi in teoria si può saltare qualche item (non il flusso).
7. **Ripristino/fine capitolo**: `runFrom` salva in `saveAt` PRIMA di chiamare il capitolo (10:19); se si chiude durante il finale il salvataggio resta `'finale'` (Continua riporta solo al finale). `finale()` chiama `toTitle()` (09:678) che fa `TOKEN++`; poi `saveAt(null)` (10:21) viene eseguito comunque (nessuna guardia token), quindi funziona; ma uscendo al titolo durante il finale `runFrom` non arriva mai a `saveAt(null)`.
8. **Doppio clic su "Inizia"**: `setTimeout(()=>startFrom(SEQ[0]),800)` (10:48) senza guardia: due clic in 800 ms chiamano due `startFrom`; il primo `runFrom` diventa obsoleto e si ferma al controllo `tk` (10:18). Basso rischio.
9. **Definizioni duplicate / monkey-patch**: `musicFade` definita in 09:624 (WebAudio) e ridefinita in 09f:13 (setInterval), vince 09f (caricato dopo); `music`/`stopMusic` ridefinite in 09f:8,12; `line` avvolta in 09f:18-20 (`say`/`N` la chiamano per nome, quindi usano il wrapper). Ogni spostamento di file/ordine di caricamento cambia il comportamento.
10. **Treno**: `Q.calm.size===3` può scattare una sola volta perché le battute già calmate rispondono con `k.yes` (09:300); `spot` finestrino attivo solo se `!Q.window`; sequenza sotto `interacting` quindi non rientrante. Se il gioco Parole viene chiuso da riavvio, `Q.words` non viene mai impostato.
11. **Slittino/gioco Neve**: il giocatore viene teletrasportato e ripristinato (09:378-379, 09:561-562); se il token cambia a metà, `P` può essere obsoleto (guardie `if(!r||!P)return`, 09:378). `SLHILL.gates[].done` va azzerato a mano (09:379).
12. **Alt-narrazioni morte**: ogni `N(testo,alt)` ha un `alt` mai mostrato (`MODE` costante). Rischio solo per i test dei testi (non vanno contati come mostrati).
13. **`STATS.vento` e `STATS.slitta`** non sono in `resetStats` (04:5): persistono tra una partita e l'altra nello stesso caricamento (`Object.assign` non le azzera).
14. **Click su "scena" da menu** durante il trailer: `trailer()` incrementa `TOKEN` (09b:14) e `skip` lo incrementa di nuovo (09b:15); sicuro, ma il trailer chiama `buildSplash()` al termine (09b:44) senza controllare `playing`.
