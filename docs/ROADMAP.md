# Roadmap

| Fase | Contenuto | Fatto quando… |
|---|---|---|
| 0 Sicurezza | git, tag `pre-riorganizzazione`, branch `riorganizzazione` | il tag esiste e `main` non viene toccato |
| 1 Analisi | `docs/AUDIT.md` | stack, architettura, asset, storia, minigiochi, performance e bug sono documentati |
| 2 Organizzazione | `src/` a cartelle, `data/`, documenti, `CLAUDE.md` | la partita completa automatica arriva al finale senza errori, con gli stessi capitoli di prima |
| 3 Solidità | bug critici e importanti, macchina a stati della storia, salvataggi, gestione errori, test | B1–B6 e S1–S2 sono corretti, `node tests/esegui.js` è tutto verde, il salvataggio manuale funziona dalla pausa |
| 4 Mondo vivo | identità delle zone, atmosfera, NPC con routine, dettagli d'epoca | ogni zona ha luce, suoni e vita propri. FPS non peggiorati |
| 5 Rendering | preset Basso, Medio, Alto e Ultra, effetto foto d'epoca regolabile, instancing e culling, V-Sync e limite FPS | sul Medio Napoli supera i 50 FPS minimi e il menu ha tutte le impostazioni |
| 6 Emozione | regia delle scene chiave, rilettura dei dialoghi, mix audio, transizioni tra zone, `docs/CREDITI.md` | nessuna battuta didascalica, crediti audio verificati, la camera non attraversa i muri |
| 7 Rifinitura | menu, pausa e opzioni complete (volumi separati, mouse, tasti, controller), passi diversi per terreno | tutte le opzioni si salvano e funzionano |
| 8 QA finale | misure, partita completa, test, build, `docs/COME-SI-GIOCA.md` | gli obiettivi misurati sono raggiunti o i limiti sono documentati, l'exe è in Download |

## Decisioni prese al posto delle richieste in conflitto
- **Camera:** prima persona di base (regola del gruppo). Si conserva la terza persona già presente come opzione, rendendola fluida e senza compenetrazioni.
- **Grana:** spenta di base (regola del gruppo), regolabile nelle opzioni.
- **Nome:** resta «Il Treno di Amerigo».
