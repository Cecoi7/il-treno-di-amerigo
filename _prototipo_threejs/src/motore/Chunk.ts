// Lo streaming del mondo aperto, a pezzi ("chunk") quadrati.
// In memoria c'è solo il pezzo dove sta il giocatore e gli 8 intorno (3 × 3).
// Quando ci si sposta, i pezzi nuovi si costruiscono uno alla volta (mai più di uno per fotogramma,
// così il gioco non si inceppa) e quelli rimasti lontani si buttano via liberando la memoria della scheda video.
import * as THREE from 'three';

export type CostruisciChunk = (cx: number, cz: number) => THREE.Object3D | null;

export class GestoreChunk {
  private caricati = new Map<string, THREE.Object3D>();
  private vuoti = new Set<string>();          // pezzi fuori dalla mappa: non c'è niente da costruire
  private coda: [number, number][] = [];

  constructor(
    private scena: THREE.Object3D,
    private costruisci: CostruisciChunk,
    readonly lato = 64,      // metri per lato
    private raggio = 1,      // 1 = 3 × 3 pezzi
  ) {}

  get quanti(): number { return this.caricati.size; }

  private nome(cx: number, cz: number) { return cx + ',' + cz; }

  /** Costruisce subito i pezzi intorno a un punto (all'avvio, dietro la schermata di caricamento). */
  caricaSubito(x: number, z: number, raggio = 0): void {
    const ccx = Math.floor(x / this.lato), ccz = Math.floor(z / this.lato);
    for (let cx = ccx - raggio; cx <= ccx + raggio; cx++)
      for (let cz = ccz - raggio; cz <= ccz + raggio; cz++) this.costruisciUno(cx, cz);
  }

  /** Una volta per fotogramma, con la posizione del giocatore. */
  aggiorna(x: number, z: number): void {
    const ccx = Math.floor(x / this.lato), ccz = Math.floor(z / this.lato);
    // 1) chi manca va in coda, i più vicini per primi
    this.coda.length = 0;
    for (let cx = ccx - this.raggio; cx <= ccx + this.raggio; cx++)
      for (let cz = ccz - this.raggio; cz <= ccz + this.raggio; cz++) {
        const n = this.nome(cx, cz);
        if (!this.caricati.has(n) && !this.vuoti.has(n)) this.coda.push([cx, cz]);
      }
    this.coda.sort((a, b) => Math.hypot(a[0] - ccx, a[1] - ccz) - Math.hypot(b[0] - ccx, b[1] - ccz));
    // 2) se ne costruisce al massimo uno per fotogramma
    const primo = this.coda[0];
    if (primo) this.costruisciUno(primo[0], primo[1]);
    // 3) via quelli lontani (con un pezzo di margine, così non si carica e scarica avanti e indietro sul confine)
    for (const [n, obj] of this.caricati) {
      const [cx, cz] = n.split(',').map(Number);
      if (Math.max(Math.abs(cx - ccx), Math.abs(cz - ccz)) > this.raggio + 1) {
        this.scena.remove(obj);
        liberaGeometrie(obj);
        this.caricati.delete(n);
      }
    }
  }

  private costruisciUno(cx: number, cz: number): void {
    const n = this.nome(cx, cz);
    if (this.caricati.has(n) || this.vuoti.has(n)) return;
    const obj = this.costruisci(cx, cz);
    if (!obj) { this.vuoti.add(n); return; }
    obj.name = 'chunk ' + n;
    this.scena.add(obj);
    this.caricati.set(n, obj);
  }
}

/**
 * Libera la memoria video di un pezzo di mondo. Si buttano solo le geometrie:
 * i materiali sono condivisi da tutti i pezzi e restano.
 */
export function liberaGeometrie(obj: THREE.Object3D): void {
  obj.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.geometry) m.geometry.dispose();
    if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
  });
}
