# Il Treno di Amerigo

![Copertina](Copertina-Il-Treno-di-Amerigo.png)

Gioco 3D in prima persona per PC, in italiano.
- **La storia:** Napoli, 1946. Amerigo ha sette anni e sale su uno dei «treni della felicità» che portavano i bambini del Sud in famiglie dell'Emilia per l'inverno. Si gioca dal ricordo dei bombardamenti fino al Natale a Modena.
- **La fine:** il gioco si ferma lì, a metà strada, per non rovinare il resto del libro.
- **Chi l'ha fatto:** è un progetto scolastico di **Edoardo Masciantonio, Dieng Penda, Andrea Fallucchi e Manuel Aliberti**, liberamente ispirato al romanzo *Il treno dei bambini* di Viola Ardone (Einaudi, 2019). Testi, dialoghi, personaggi, luoghi e musiche sono originali.

## Giocare
**Subito nel browser, senza scaricare niente:** [cecoi7.github.io/il-treno-di-amerigo](https://cecoi7.github.io/il-treno-di-amerigo/). Serve un PC con Chrome o Edge.

Oppure scarica il programma per Windows:
1. Apri la pagina **[Releases](../../releases)** e scarica `Il Treno di Amerigo.exe`, circa 4 MB.
2. Fai doppio clic sul file. Non serve installare niente: il gioco si apre in una finestra di Microsoft Edge, che c'è già in Windows.

In alternativa, scarica il codice e apri `Il-Treno-di-Amerigo/index.html` con Edge o Chrome.

La partita dura circa 40 minuti. Il gioco salva da solo all'inizio di ogni capitolo, e dal menu di pausa si può salvare quando si vuole.

### Comandi
| Azione | Tastiera e mouse | Controller |
|---|---|---|
| Camminare | W A S D o le frecce | levetta sinistra |
| Guardarsi intorno | mouse (clic sullo schermo per catturarlo, Esc per liberarlo) | levetta destra |
| Parlare, usare, andare avanti | E, Spazio o Invio | A |
| Pausa | Esc | Start o B |
| Prima o terza persona | V | Y |

I tasti si cambiano in **Impostazioni → Controlli**.

### Requisiti
- **Sistema:** Windows 10 o 11 con Microsoft Edge.
- **Scheda video:** basta una scheda integrata recente (Intel Iris Xe o simile).
- **Qualità grafica:** sulle schede integrate il gioco parte in qualità **Media**. Se va a scatti, scegli **Bassa** in Impostazioni e lascia la risoluzione su «Automatica».

Guida completa: [docs/COME-SI-GIOCA.md](docs/COME-SI-GIOCA.md).

## I capitoli
| Capitolo | Dove | I giochi |
|---|---|---|
| Ricordo: le sirene | Napoli, 1943 | la corsa al rifugio |
| Il vicolo e il mare | Napoli, 1946 | le pezze nel vento, il gioco delle scarpe, i rimbalzi sul mare |
| Il treno | verso il Nord | le parole del Nord |
| La nebbia e il pane | Modena | le galline, le tabelline, lo slittino, il violino di Alcide |
| Il Natale al Nord | Modena | la battaglia di palle di neve, la mazurka |
| Finale | | la riflessione del gruppo |

Nessun gioco ha un tempo limite.

## Com'è fatto
- **Motore:** three.js r128 e JavaScript, senza altre librerie e senza modelli scaricati.
- **Grafica:** ogni casa, persona, treno e texture è generato dal codice mentre il gioco gira.
- **Musica e suoni:** la musica è composta e sintetizzata per il gioco. I suoni d'ambiente sono registrazioni libere (CC0), elencate in [docs/CREDITI.md](docs/CREDITI.md).

```
Il-Treno-di-Amerigo/     il gioco (index.html, src/, data/, assets/)
  src/carica.js          l'elenco degli script, in ordine
  data/testi.js          tutte le frasi della storia
docs/                    analisi, design, architettura, report, crediti, guida
strumenti/               build dell'exe e della demo, prove automatiche, misure
tests/                   test automatici (node tests/esegui.js)
```

Dettagli tecnici in [docs/ARCHITETTURA.md](docs/ARCHITETTURA.md). Le regole del progetto e i comandi sono in [CLAUDE.md](CLAUDE.md).

### Per chi vuole modificarlo
- **Provare il gioco:** dalla cartella principale lancia `python -m http.server 8765`, poi apri `http://localhost:8765/Il-Treno-di-Amerigo/index.html`.
- **Lanciare i test:** `node tests/esegui.js` (servono Node 18 o più recente).
- **Costruire l'exe:** `python strumenti/costruisci_exe.py`. Serve Windows, che ha già il compilatore C#.

Le cartelle che iniziano con `_`, `backup_modelli_…`, `anteprima/` e i vecchi file `.html` e `.zip` in radice sono versioni precedenti, tenute solo come archivio.
