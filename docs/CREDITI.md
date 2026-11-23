# Crediti

## Il gioco
«Il Treno di Amerigo» è un progetto scolastico di **Edoardo Masciantonio, Dieng Penda, Andrea Fallucchi e Manuel Aliberti**.

È ispirato al romanzo di Viola Ardone *Il treno dei bambini* (Einaudi, 2019). Testi, dialoghi, personaggi in 3D, luoghi e musiche sono tutti originali: non è stato copiato nulla dal romanzo né dal film.

## Codice
| Cosa | Licenza |
|---|---|
| [three.js](https://threejs.org) r128 (`src/lib/three.min.js`) | MIT, © three.js authors |
| Tutto il resto del codice | scritto per il gioco |

## Grafica
Ogni modello e ogni texture viene generato dal codice mentre il gioco gira: non ci sono file 3D né immagini prese da fuori.

## Musica (`assets/audio/musica/`)
Sette brani composti e sintetizzati per il gioco da `strumenti/colonna_sonora.py`, nota per nota e senza campioni scaricati: pianoforte, archi, mandolino, fisarmonica, celesta e violoncello.

I file sono `napoli.ogg`, `notte.ogg`, `ninna.ogg`, `treno.ogg`, `modena.ogg`, `natale.ogg` e `finale.ogg`. Quale brano suona in ogni scena lo decide `src/story/regia.js`.

## Suoni (`assets/audio/suoni/`)
Registrazioni di [BigSoundBank](https://bigsoundbank.com) di Joseph Sardin, con licenza **CC0** (pubblico dominio), come annotato in `assets/audio/suoni/CREDITI.txt` quando sono state scaricate. Per il gioco le registrazioni sono state accorciate, messe in mono e rese in loop.

| File | Registrazione originale |
|---|---|
| mare.ogg | #0267 Sea waves and seagulls |
| mercato.ogg | #2728 Outdoor market 1 |
| vento.ogg | #0904 Wind in the trees |
| treno-dentro.ogg | #2727 Train car |
| fuoco.ogg | #0031 Fireplace #2 |
| galline.ogg | #0975 Hen lays #1 |
| campana.ogg | #0830 1 church bell |
| fischio.ogg | #3015 Steam locomotive, stop |

Gli altri suoni (passi, sirena, effetti dei minigiochi, toni dell'interfaccia) sono sintetizzati nel codice con Web Audio.

## Font (incorporati in `src/ui/stile.css`)
Tutti presi da Google Fonts:
- Courier Prime e IM Fell English, con licenza **SIL Open Font License 1.1**;
- Special Elite, con licenza **Apache 2.0**.
