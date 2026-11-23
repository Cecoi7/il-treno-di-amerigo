// La zona di Napoli messa insieme: il progetto della città, le collisioni, i pezzi da costruire,
// e quello che si vede da lontano. main.ts parla solo con questa classe.
import * as THREE from 'three';
import { PianoNapoli, terreno } from './napoli/Piano';
import { CostruisciNapoli } from './napoli/Costruisci';
import type { MondoSolido } from '../../motore/Collisioni';
import { GestoreChunk } from '../../motore/Chunk';

export class ZonaNapoli {
  readonly piano = new PianoNapoli();
  readonly chunk: GestoreChunk;
  private costruttore = new CostruisciNapoli(this.piano);

  constructor(scena: THREE.Scene, mondo: MondoSolido) {
    mondo.svuota();
    mondo.terreno = terreno;
    for (const s of this.piano.solidi) mondo.aggiungi(s);
    scena.add(this.costruttore.lontano());
    this.chunk = new GestoreChunk(scena, (cx, cz) => this.costruttore.chunk(cx, cz, 64), 64, 1);
  }

  get partenza() { return this.piano.partenza; }
  luogo(x: number, z: number): string { return this.piano.luogo(x, z); }
}
