# Il treno dei bambini — DESIGN.md

> Gioco 3D open world per PC, ispirato allo spirito del romanzo di Viola Ardone.
> Tutti i testi sono originali: nessuna frase del libro o del film.
> Stato: **versione 3, di nuovo TypeScript + Three.js** (23 novembre 2026).
> Per qualche giorno il piano è passato a Unreal Engine (versione 2). Unreal però non si è potuto installare: sono 40 GB e la connessione è troppo lenta. Si è tornati a Three.js, come chiedevano le regole iniziali (sotto i 50 MB, nessun motore pesante).
> Il progetto Unreal già scritto (C++ e script Python, mai compilato) resta in `_progetto_unreal/`, nel caso si voglia riprenderlo.

---

## 0. Il tavolo dei cinque esperti

Ogni decisione importante di questo documento è passata dal tavolo. Qui ci sono le tre decisioni che reggono tutto.

**Decisione A — Quanto deve essere grande il mondo aperto?**
- **Director:** «Il cuore della storia è il contrasto tra due mondi: il vicolo che manca di tutto e la campagna che ha il pane. Bastano quei due luoghi, ma devono essere veri, con la gente che ci vive.»
- **Programmer:** «Allora due mappe aperte grandi e un treno in mezzo. Ognuna è divisa in pezzi (chunk) da 64 × 64 metri, che si caricano quando ti avvicini.»
- **Technical Artist:** «Due palette diverse: Napoli in ocra, calce e polvere, con ombre lunghe; l'Emilia in grigio nebbia e bianco di neve, con le finestre calde.»
- **Audio:** «Due paesaggi sonori opposti: il vicolo è rumoroso, la campagna silenziosa. Il silenzio del Nord deve fare quasi paura.»
- **QA:** «Va bene, purché nessuna zona superi il budget del paragrafo 7 e nessuna mappa intera stia in memoria tutta insieme.»
- **Decisione:** due zone aperte (Napoli e l'Emilia), unite dal viaggio in treno. Le zone si caricano a pezzi.

**Decisione B — Come si fanno i modelli?**
- **Artist:** «Low-poly con colori piatti, niente texture. Le case si generano da codice, con regole (piani, balconi, panni stesi), così ogni vicolo è diverso senza pesare niente.»
- **Programmer:** «Le geometrie generate a codice uniscono i pezzi uguali in un solo disegno (merge) e usano l'instancing.»
- **QA:** «Niente modelli scaricati e niente texture grandi.»
- **Decisione:** architettura e personaggi generati da codice; glTF solo se un oggetto non si può fare altrimenti.

**Decisione C — Telecamera e controlli**
- **Director:** «Terza persona: Amerigo deve vedersi piccolo dentro la città.»
- **Programmer:** «Camera a molla dietro le spalle, che evita i muri con un raggio contro le scatole di collisione.»
- **QA:** «La camera non deve mai finire dentro i muri o sotto terra: è un test di ogni milestone.»
- **Decisione:** terza persona con mouse e tastiera, più il gamepad tramite la Gamepad API del browser.


## 1. Visione

**In una frase:** un bambino di sette anni lascia il vicolo dove manca tutto per un posto dove c'è troppo, e scopre che si può avere due case e sentirsi a metà in entrambe.

**Pilastri:**
1. **Guardare con occhi di bambino.** Il mondo si scopre camminando: la gente parla, le cose si notano, i dettagli contano (le scarpe, il pane, il freddo).
2. **Il contrasto.** Napoli e il Nord sono costruiti come opposti: colore e grigio, rumore e silenzio, fame e abbondanza.
3. **Malinconia, non tragedia.** Il tono è tenero e ironico, mai patetico. Il finale lascia una domanda aperta.
4. **Leggero come un quaderno.** Gira bene su un portatile da scuola, parte in pochi secondi e pesa poco.

**Cosa non è:** non è un gioco d'azione, non ha combattimenti, non ha missioni a tempo e non ha conti alla rovescia.

---

## 2. Il mondo: le zone

Ogni zona è una mappa aperta divisa in chunk da 64 × 64 m. Si carica il chunk in cui sei e gli 8 intorno. I chunk lontani mostrano solo una sagoma a bassissimo dettaglio (LOD 2), messa insieme in un unico disegno.

### Zona 1 — Napoli, autunno 1946 (circa 380 × 300 m, 30 chunk)

| Area | Cosa c'è | Atmosfera |
|---|---|---|
| **Il vicolo di casa** (punto di partenza) | Il basso di Amerigo e della madre, i panni stesi, le scale, le sedie sulla strada | Stretto, ombra e luce a lame |
| **Le strade in salita** | Gradinate, edicole votive, un palazzo sventrato dalle bombe, puntelli di legno | Polvere e calce |
| **Il mercato** | Banchi poveri, scarpe usate, la borsa nera | Voci, rumore, folla |
| **La piazzetta della sezione** | Il tavolo del comitato, i manifesti, la fila delle madri | Speranza e sospetto |
| **Il lungomare e gli scogli** | Il mare, il porto con le navi, i ragazzini che fanno il bagno | Vento e luce aperta |
| **La stazione centrale** | Il binario, il treno, la folla dei saluti | Fumo e confusione |

### Zona 2 — Il treno (interno, non aperto: corridoio di 3 carrozze)
Un passaggio lineare ma esplorabile. Si cammina tra gli scompartimenti e fuori dal finestrino scorre un paesaggio finto: strati di colline che si muovono a velocità diverse (parallasse), senza modelli veri. Questo nasconde il caricamento della zona 3.

### Zona 3 — L'Emilia, inverno 1946 (circa 420 × 420 m, 49 chunk)

| Area | Cosa c'è | Atmosfera |
|---|---|---|
| **La stazione di arrivo** | La folla delle famiglie, i nomi chiamati dalla lista | Nebbia, attesa |
| **Il paese** | Portici, la piazza col campanile, la bottega, la Casa del Popolo, la scuola | Ordine, finestre calde |
| **La casa della donna che lo accoglie** | Cucina con la stufa, la camera, il cortile | Silenzio e calore |
| **La cascina** | Fienile, stalla, pollaio, la famiglia numerosa dei vicini | Animali, odore di fieno |
| **I campi e il fiume** | Filari di pioppi, il canale, la neve | Spazio vuoto, solitudine |

**Transizioni:**
- Napoli → treno: dissolvenza al nero sul binario, mentre la zona 2 si carica durante la scena dei saluti.
- Treno → Emilia: la zona 3 si carica in streaming mentre il giocatore cammina nel treno; l'arrivo è una scena.

---

## 3. Personaggi (nomi e testi originali, ispirati alle figure del libro)

| Personaggio | Ruolo | Tratto |
|---|---|---|
| **Amerigo** (7 anni) | Protagonista, il giocatore | Conta le scarpe della gente, osserva tutto, parla in napoletano leggero |
| **La madre** | Lo lascia partire | Mani sempre occupate, poche parole, un amore che non sa dire |
| **Un'amica del vicolo** | Militante del comitato | Pratica, spiccia, gentile |
| **Un amico coetaneo** | Compagno di viaggio | Spaventato e spaccone |
| **Una bambina del treno** | Compagna di viaggio | Fa domande su tutto |
| **La donna del Nord** | Lo accoglie | Sola, seria, impacciata con i bambini; impara con lui |
| **La famiglia della cascina** | I vicini rumorosi | Il padre musicista, la madre che dà da mangiare a tutti, un figlio della sua età |
| **La maestra** | Scuola del paese | Severa ma giusta |

Nota: i nomi definitivi dei personaggi li decido con te. Posso usare quelli del libro come omaggio oppure nomi nuovi; il testo dei dialoghi resta comunque originale.

**Personaggi di contorno:** 25 comparse per zona, generate da codice con varianti di vestiti, colore e altezza. Camminano su percorsi semplici e dicono una battuta se gli parli.

---

## 4. Struttura narrativa

Quattro atti. Ogni atto contiene missioni narrative brevi: parlare, andare, portare, guardare. Nessun minigioco.

| Atto | Zona | Cosa succede | Emozione |
|---|---|---|---|
| **I — Il vicolo** | Napoli | Amerigo vive di espedienti con la madre. Si sparge la voce dei treni; le voci della gente si dividono tra paura e speranza. La madre decide. Il comitato e la visita del dottore. | Curiosità, fame, sospetto |
| **II — La partenza** | Napoli → treno | Il binario e l'addio. Sul treno i bambini hanno paura; Amerigo li fa ridere. Il gesto dei cappotti lanciati dal finestrino. La prima neve vista dal vetro. | Strappo, coraggio |
| **III — Il Nord** | Emilia | Nessuno chiama il suo nome, poi una donna sì. Le scarpe nuove. La cascina, la scuola, la musica. Una lettera da casa che non dice quello che dovrebbe. | Spaesamento, poi calore |
| **IV — Finale** | Emilia | (vedi sotto) | Malinconia, domanda aperta |

**Finale poetico e malinconico (proposta):** l'inverno finisce. Amerigo cammina da solo nei campi mentre la neve si scioglie. Tutto quello che ha imparato torna come eco (le voci, gli oggetti, le scarpe), finché arriva alla stazione al tramonto con un treno fermo. La domanda resta sospesa, senza risposta: *quale delle due è casa?* Poi solo i titoli.

Il gioco si ferma prima della seconda metà del libro, per non fare spoiler, come avevamo deciso per la versione vecchia. Dimmi se vuoi cambiarlo.

**Oggetti-ricordo** (filo conduttore, non sono minigiochi): Amerigo raccoglie alcune cose lungo la storia, come un cartellino col numero, un pezzo di pane o una lettera. Si rivedono nel finale.

**Missioni facoltative:** storie brevi delle comparse e luoghi da scoprire in giro per l'open world, contati come «Ricordi trovati».

---

## 5. Controlli (PC)

| Azione | Tastiera e mouse | Gamepad |
|---|---|---|
| Muoversi | WASD | Stick sinistro |
| Camminare piano | Shift tenuto | Stick a metà |
| Girare la camera | Mouse (cattura del puntatore) | Stick destro |
| Parlare / usare | E o clic sinistro | A |
| Avanzare nel dialogo | Spazio, E o clic | A |
| Scegliere una risposta | 1, 2, 3 o il mouse | Croce direzionale + A |
| Diario dei ricordi e obiettivi | Tab | Select |
| Pausa e menu | Esc | Start |

---



## 6. Architettura del codice

**Stack:** TypeScript, Three.js e Vite, con shader GLSL dove servono; l'app desktop si fa con Tauri.

**Dipendenze** (tutte approvate dal QA):

| Pacchetto | Perché serve | Peso nel gioco |
|---|---|---|
| `three` | Il motore 3D: senza, bisognerebbe riscrivere WebGL da zero | ~600 KB (circa 150 KB compresso) |
| `vite`, `typescript` | Servono solo per lo sviluppo, non finiscono nel gioco | 0 |
| `@tauri-apps/cli` (M6) | Serve solo per costruire l'app desktop | 0 nel gioco |

- Niente librerie di fisica: le collisioni sono cerchi contro scatole più l'altezza del terreno, scritte a mano.
- Niente librerie per l'interfaccia: bastano HTML e CSS semplici.

```
/
├─ DESIGN.md · PERFORMANCE.md · package.json · vite.config.ts · tsconfig.json · index.html
└─ src/
   ├─ main.ts                    ← avvio: motore, zona, giocatore, menu
   ├─ motore/                    ← il cuore riutilizzabile, non sa niente della storia
   │  ├─ Renderer.ts             ← WebGL, qualità Bassa/Media/Alta
   │  ├─ Ciclo.ts                ← il ciclo dei fotogrammi a passi piccoli
   │  ├─ Input.ts                ← tastiera, mouse, gamepad → azioni
   │  ├─ Camera3P.ts             ← camera in terza persona che evita i muri
   │  ├─ Collisioni.ts           ← scatole, cerchi, raggi, altezza del terreno
   │  ├─ Chunk.ts                ← streaming dei pezzi di mondo
   │  ├─ Impostazioni.ts · Rng.ts
   │  └─ Misure.ts               ← i numeri del QA (FPS, draw call, triangoli)
   ├─ grafica/
   │  ├─ Costruttore.ts          ← mette insieme scatole e cilindri in UNA geometria
   │  ├─ Materiali.ts · Cielo.ts
   │  ├─ shader/                 ← GLSL: panni al vento, mare
   │  └─ Generatori/             ← personaggi generati dal codice
   ├─ mondo/
   │  ├─ Giocatore.ts            ← movimento e animazione di Amerigo
   │  └─ zone/napoli/            ← Piano.ts (il progetto della città), Costruisci.ts (la geometria)
   ├─ storia/                    ← (M2) dialoghi, missioni, testi separati dal codice
   ├─ audio/                     ← (M5)
   └─ ui/                        ← menu, impostazioni, HUD
```

---

## 7. Budget di performance (decisi dal QA)

**Obiettivo:** 60 FPS stabili su Intel Iris Xe a 1080p, in qualità Media.

| Voce | Napoli | Treno | Emilia | Limite |
|---|---|---|---|---|
| Draw call | ≤ 60 | ≤ 40 | ≤ 60 | 200 |
| Triangoli visibili | ≤ 350k | ≤ 120k | ≤ 300k | 400k |
| Chunk in memoria | 9 | – | 9 | 9 |
| Luci dinamiche | 1 sole | 1 + lampade finte | 1 | 4 |
| Risoluzione delle ombre (Media) | 1024 | 512 | 1024 | 2048 (in Alta) |

**Peso:** gioco **≤ 25 MB** in tutto (limite rigido 50), app Tauri compresa.

**Caricamento:** il menu entro 2 secondi, la prima zona entro 5. Gli altri pezzi di città si generano dopo, uno per fotogramma.

**Qualità:**
- **Bassa:** risoluzione al 75%, niente ombre, nebbia più vicina.
- **Media:** risoluzione al 100%, ombre a 1024.
- **Alta:** ombre a 2048, più nitidezza sugli schermi ad alta densità, si vede più lontano.

In tutte le qualità: niente grana e niente puntini, colori caldi e desaturati.

---

## 8. Audio

- **Musica:** 5–6 temi brevi in loop (pianoforte, archi, mandolino, fisarmonica), composti e generati qui sul PC in OGG.
- **Ambienti:** generati dal codice con la Web Audio API (vento, mare, folla lontana).
- **Suoni nello spazio 3D:** si sentono da dove vengono.
- **Voci:** niente voci registrate, a meno che non le registriate voi.

---

## 9. Salvataggi e menu (M5)

- Salvataggio automatico a ogni missione, più 3 slot manuali.
- Menu principale: Nuova partita, Continua, Impostazioni, Crediti.
- Impostazioni: qualità (Bassa/Media/Alta), sensibilità del mouse, volumi, inverti asse Y.

---

## 10. Milestone

| # | Contenuto | Come si prova |
|---|---|---|
| **M1** | Movimento in terza persona, camera, i vicoli di Napoli in streaming, menu della qualità | `npm run dev`, camminare per i vicoli |
| **M2** | Dialoghi e missioni; l'atto I completo | Parlare con la gente e completare l'atto I |
| **M3** | La stazione, il treno e il passaggio tra le zone | Arrivare dal vicolo fino all'Emilia |
| **M4** | L'Emilia, l'atto III | Vivere l'arrivo e l'inverno |
| **M5** | Il finale, l'audio, i menu, i salvataggi | Partita completa dall'inizio alla fine |
| **M6** | Ottimizzazione e build Tauri | Un `.exe`, con i numeri in `PERFORMANCE.md` |

A fine di ogni milestone:
- zero errori in `npm run dev`;
- numeri di FPS e peso in `PERFORMANCE.md`;
- un riassunto di cosa provare.

---

## 11. Cosa serve sul PC

| Strumento | Stato | Serve per |
|---|---|---|
| Intel Iris Xe | ✅ | È la scheda di riferimento del budget |
| Node.js 26 LTS | ✅ installato | Vite, TypeScript, `npm run dev` |
| WebView2 | ✅ | Far girare l'app Tauri (M6) |
| Rust + strumenti C++ | ✅ C++ (Visual Studio Build Tools, già installati) · ❌ Rust | Compilare Tauri (M6): Rust pesa circa 300 MB |

---

## 12. Domande ancora aperte

1. **Minigiochi:** quali vuoi? Per ora nessuno.
2. **Finale e spoiler:** va bene fermarsi alla fine dell'inverno?
3. **Nomi dei personaggi:** quelli del libro come omaggio, oppure nomi nuovi?
