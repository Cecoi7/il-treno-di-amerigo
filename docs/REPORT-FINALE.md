# Report finale — riorganizzazione del 23/11/2026

- **Branch:** `riorganizzazione`. `main` non è stato toccato.
- **Ripristino:** il punto di partenza è il tag `pre-riorganizzazione`.
- **Misure:** Intel Iris Xe con i5-1135G7, Edge 158, finestra di gioco a 1280×720. Ogni punto è misurato con 15 s di attesa e poi 12 s di misura, mentre i dialoghi vanno avanti da soli.

## 1. Prima e dopo
| | Prima | Dopo |
|---|---|---|
| Napoli, Media: FPS medio / minimo (½ s) | 36 / 23, con risoluzione scesa al 62% | **54 / 31**, a risoluzione piena |
| Napoli, Alta: FPS medio | 31 | **48** |
| Treno, Media: FPS medio / minimo | 29 / 49 | **46 / 58** |
| Modena, Media: FPS medio / minimo | 53 / 26 | **59 / 45** |
| Napoli: tempo di CPU per fotogramma | 26 ms | **14 ms** |
| Napoli: draw call / triangoli per fotogramma | 1492 / 914 mila | 1119 / 553 mila |
| Caricamento (pagina / menu pronto) | 0,9 s / 3,2 s | 0,8 s / 2,7 s |
| Memoria in 30 minuti (5 partite intere di fila) | non misurata | heap JS stabile (40–150 MB, sale e scende col garbage collector); geometrie +2% a partita |
| Errori in console | 0 | 0 |
| Peso dell'exe | 4,22 MB | 4,15 MB |
| Bug aperti (critici / importanti) | 2 / 8 | **0 / 2** |
| Test automatici | nessuno | 25, tutti verdi |

**Obiettivi non raggiunti del tutto:**
- **Napoli su Media sta a 54 FPS di media, non a 60.** Il minimo di mezzo secondo è 31, non 50. Le cadute vengono da costruzioni e compilazioni durante le scene, non dal giocare normale.
- **Il treno ha qualche scatto lungo** (1% low ≈ 2 FPS) quando il capitolo cambia scena.

## 2. Modifiche per fase
| Fase | Cosa è stato fatto |
|---|---|
| **0** | git inizializzato, commit iniziale, tag `pre-riorganizzazione`, branch `riorganizzazione`, un commit in italiano per ogni passo |
| **1** | `docs/AUDIT.md` con i dettagli in `docs/_audit/`. Nuovo strumento di misura `strumenti/misura.html` (FPS, CPU, draw call, memoria, profilo per funzione) |
| **2** | da `js/` a `src/core`, `world`, `story`, `minigames/<gioco>`, `characters`, `rendering`, `audio`, `ui`, divisi solo dove finiscono le funzioni. Un solo elenco di script (`src/carica.js`). 560 frasi in `data/testi.js`, tutte 622 controllate identiche con node. Vecchi minigiochi 2D, mai usati, tolti. `CLAUDE.md`, DESIGN, ARCHITETTURA, ROADMAP. Partita completa uguale a prima |
| **3** | storia come macchina a stati (`src/core/storia.js`): si va solo al capitolo dopo e ogni punto chiave si segna una volta. Salvataggio automatico con le statistiche e salvataggio manuale dalla pausa. La pausa ferma davvero il gioco. Un minigioco interrotto non resta acceso. Memoria liberata tra le scene. Il ciclo di gioco non si ferma più per un errore. Protezione dal doppio clic su «Inizia». 25 test |
| **4** | ridotta di proposito: vedi la decisione sotto |
| **5** | preset **Bassa, Media, Alta e Ultra**. Gli oggetti sotto 1 pixel non si disegnano. Ombre per zona (il sole disegna solo i dintorni, non la città intera). Ombre aggiornate solo quando serve. Effetto foto d'epoca e grana regolabili, con la grana spenta di base |
| **6** | 12 battute corrette da una rilettura di tutti i dialoghi. Una frase troppo vicina al romanzo è stata riscritta. `docs/CREDITI.md` con licenze di suoni e font |
| **7** | opzioni: risoluzione, limite FPS, volumi separati (generale, musica, ambienti, effetti), sensibilità del mouse, asse invertito, tasti rimappabili, controller |
| **8** | prova di memoria di 30 minuti, partite complete automatiche, misure finali, demo ricostruita, exe provato anche da `file://` e copiato in Download, `docs/COME-SI-GIOCA.md` |

## 3. Punti chiave e minigiochi
- **Punti chiave:** tutti i 32 di `docs/AUDIT.md` (K1–K32) ci sono, funzionano e sono nello stesso ordine. La partita automatica completa li attraversa tutti, dal ricordo della guerra al finale e al ritorno al titolo, senza errori.
- **Migliorati:** K18 (il salvataggio ora tiene anche le statistiche, e c'è il salvataggio manuale) e la tenuta di ogni minigioco (pausa e uscita).

| Minigioco | Presente | Logica intatta | Come è controllato |
|---|---|---|---|
| Pezze nel vento | ✔ | ✔ | test delle regole e impronta del file |
| Rimbalzi | ✔ | ✔ | test delle regole e impronta del file |
| Parole | ✔ | ✔ | test delle regole e impronta del file |
| Tabelline | ✔ | ✔ | test delle regole e impronta del file |
| Violino | ✔ | ✔ | test delle regole (28 note, ±0,18 s) e impronta |
| Galline | ✔ | ✔ | nel capitolo di Modena, non toccato |
| Slittino | ✔ | ✔ | impronta del file |
| Battaglia di neve | ✔ | ✔ | test (si vince a 8) e impronta |
| Mazurka | ✔ | ✔ | test (giri da 3, 4, 5 e 6 passi) e impronta |

**Il finale è intatto:** sei strofe, i crediti, la nota «il gioco si ferma a metà», il ritorno al titolo. Nessuna schermata di vittoria.

## 4. Bug noti rimasti
| Gravità | Bug |
|---|---|
| Importante | Napoli su Media non arriva a 60 FPS fissi: 54 di media su Iris Xe. Le persone (circa 40 pezzi animati l'una) sono la voce più pesante che resta |
| Importante | Scatti lunghi quando il capitolo del treno cambia scena |
| Rifinitura | Circa 25 geometrie in più a ogni partita intera (pochi centinaia di KB): una piccola perdita non ancora trovata |
| Rifinitura | Il violino non si ferma con la pausa: le note seguono l'orologio vero, e la logica del gioco non si può cambiare |
| Rifinitura | V-Sync non disattivabile nel browser. C'è il limite dei FPS |

## 5. Decisioni prese al posto vostro
- **Mondo vivo e grafica (Fase 4):** non ho aggiunto né cambiato scenografie, perché oggi avete rifiutato due volte dei cambi grafici. Tutto il lavoro grafico migliora la velocità senza cambiare l'aspetto: le ombre sono state confrontate nella stessa inquadratura e sono identiche.
- **Camera:** resta la prima persona, con la terza persona come opzione. Era la vostra regola.
- **Grana:** spenta di base, si accende dalle opzioni.
- **Preset:** quattro invece di due.
- **Nome del gioco:** resta «Il Treno di Amerigo».
- **Build vecchie del 14/11:** spostate in `consegna/_vecchie_14-11/`. Non contenevano la musica.

## 6. Tre idee per la versione dopo (senza nuovi minigiochi)
1. **Persone più leggere:** fondere i pezzi fermi di ogni personaggio, così Napoli supera i 60 FPS e il gioco va bene anche sui portatili più deboli.
2. **Vita nei vicoli, mostrata prima con un'anteprima:** venditori che girano col carretto, madri ai balconi, bambini che si rincorrono. Piccole routine che si attivano solo vicino ad Amerigo.
3. **Diario di Amerigo nel menu:** le schede «Lo sapevi?» e i ricordi già raccolti, da rileggere con calma alla fine, come un quaderno del 1946.
