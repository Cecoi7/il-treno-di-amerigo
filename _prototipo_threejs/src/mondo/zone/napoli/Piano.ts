// Il "piano regolatore" di Napoli: decide DOVE stanno le strade, le case, la piazzetta, le rovine.
// Non disegna niente: produce solo numeri (rettangoli, altezze, colori). Il disegno lo fa Costruisci.ts,
// un pezzo di mondo alla volta. Tenere separati "il progetto" e "la costruzione" permette di
// sapere fin da subito dove sono i muri (per le collisioni) senza dover costruire tutta la città.
import { creaRng, hash2, tra, scegli } from '../../../motore/Rng';
import type { Scatola } from '../../../motore/Collisioni';

/** Confini della città vera e propria (in metri). Più a sud c'è il lungomare, poi il mare. */
export const CITTA = { x0: -128, x1: 128, z0: -128, z1: 96 };
export const LUNGOMARE = { z0: 96, z1: 112 };
export const ALTEZZA_PIANO = 3.3, ALTEZZA_TERRA = 4.2;

export type Lato = 'n' | 's' | 'e' | 'o';

export interface Casa {
  x0: number; x1: number; z0: number; z1: number;
  piani: number;            // piani in tutto, compreso il piano terra
  quota: number;            // altezza del terreno nel punto più alto sotto la casa
  cima: number;             // altezza del tetto
  colore: number;           // indice nella tavolozza delle facciate
  /** per ogni lato: larghezza della strada davanti (0 = attaccata a un'altra casa, niente finestre) */
  davanti: Record<Lato, number>;
  rovina: boolean;          // colpita dalle bombe
  puntellata: boolean;      // in piedi ma tenuta su da travi di legno
  seme: number;
}

export interface Oggetto {
  tipo: 'cassetta' | 'sedia' | 'botte' | 'carretto' | 'edicola';
  x: number; z: number; rot: number; lato?: Lato; y?: number;
}

export interface Piazzetta { x0: number; x1: number; z0: number; z1: number; }

/** La pendenza di Napoli: dal mare si sale verso nord, con piccole ondulazioni. */
export function terreno(x: number, z: number): number {
  const salita = Math.max(0, CITTA.z1 - z) * 0.075;
  const onda = Math.sin(x * 0.021) * 1.3 + Math.sin(x * 0.047 + z * 0.013) * 0.6;
  const vicinoMare = Math.min(1, Math.max(0, (CITTA.z1 - z) / 30));
  return salita + onda * vicinoMare;
}

export class PianoNapoli {
  case: Casa[] = [];
  oggetti: Oggetto[] = [];
  solidi: Scatola[] = [];
  piazzetta!: Piazzetta;
  /** le strisce delle strade "in salita" (lungo z): [x0, x1] */
  stradeX: [number, number][] = [];
  /** le strade trasversali (lungo x): [z0, z1] */
  stradeZ: [number, number][] = [];
  viaGrande!: [number, number];
  partenza = { x: 0, z: 0, yaw: 0 };
  rovine: Casa[] = [];

  constructor(seme = 1946) {
    const r = creaRng(seme);

    // 1) le strade in salita: si alternano isolati (16–26 m) e strade (vicoli 3.2–4.8 m, la via grande 8 m)
    const isolatiX: [number, number][] = [];
    let x = CITTA.x0;
    while (x < CITTA.x1 - 8) {
      const larg = tra(r, 16, 26);
      isolatiX.push([x, Math.min(CITTA.x1, x + larg)]);
      x += larg;
      if (x >= CITTA.x1 - 4) break;
      const grande = this.stradeX.length > 0 && !this.viaGrande && x > -8;
      const w = grande ? 8 : tra(r, 3.2, 4.8);
      this.stradeX.push([x, x + w]);
      if (grande) this.viaGrande = [x, x + w];
      x += w;
    }
    this.viaGrande ??= this.stradeX[Math.floor(this.stradeX.length / 2)];
    // 2) le strade trasversali, parallele al mare (4–6 m)
    const isolatiZ: [number, number][] = [];
    let z = CITTA.z0;
    while (z < CITTA.z1 - 10) {
      const prof = tra(r, 22, 34);
      const fine = Math.min(CITTA.z1 - 6, z + prof);
      isolatiZ.push([z, fine]);
      z = fine;
      const w = tra(r, 4, 6);
      this.stradeZ.push([z, Math.min(CITTA.z1, z + w)]);
      z += w;
    }

    // 3) la piazzetta: l'isolato più vicino a un punto scelto a mano, a metà salita a ovest della via grande
    let migliore = Infinity;
    for (const [ax0, ax1] of isolatiX) for (const [az0, az1] of isolatiZ) {
      const d = Math.hypot((ax0 + ax1) / 2 + 30, (az0 + az1) / 2 - 20);
      if (d < migliore) { migliore = d; this.piazzetta = { x0: ax0, x1: ax1, z0: az0, z1: az1 }; }
    }

    // 4) le case: ogni isolato è tagliato in palazzi profondi 8–13 m, larghi quanto tutto l'isolato
    for (let i = 0; i < isolatiX.length; i++) {
      const [ax0, ax1] = isolatiX[i];
      const ovest = i > 0 ? this.larghezzaStradaX(ax0, -1) : 0;
      const est = this.larghezzaStradaX(ax1, 1);
      for (let j = 0; j < isolatiZ.length; j++) {
        const [az0, az1] = isolatiZ[j];
        if (ax0 === this.piazzetta.x0 && az0 === this.piazzetta.z0) continue;
        const nord = j > 0 ? this.larghezzaStradaZ(az0, -1) : 0;
        const sud = this.larghezzaStradaZ(az1, 1);
        let zz = az0;
        while (zz < az1 - 0.5) {
          let prof = tra(r, 8, 13);
          if (az1 - (zz + prof) < 6) prof = az1 - zz; // l'ultimo pezzo non deve restare troppo stretto
          const c = this.nuovaCasa(r, ax0, ax1, zz, zz + prof, {
            n: zz === az0 ? nord : 0, s: zz + prof >= az1 - 0.01 ? sud : 0, e: est, o: ovest,
          });
          this.case.push(c);
          zz += prof;
        }
      }
    }

    // 5) le ferite della guerra: alcune case crollate, altre puntellate
    const candidate = this.case.filter((c) => c.z1 < CITTA.z1 - 4 && c.davanti.e + c.davanti.o > 0);
    for (let k = 0; k < 5; k++) {
      const c = candidate[Math.floor(r() * candidate.length)];
      if (c && !c.rovina) { c.rovina = true; this.rovine.push(c); }
    }
    for (const c of this.case) if (!c.rovina && r() < 0.07) c.puntellata = true;

    // 6) la partenza: un vicolo stretto a est della via grande, a metà della salita verso il mare
    const vicolo = this.stradeX.filter((s) => s[1] - s[0] < 5.5 && s[0] > this.viaGrande[1]).sort((a, b) => Math.abs(a[0] - 26) - Math.abs(b[0] - 26))[0] ?? this.stradeX[0];
    this.partenza = { x: (vicolo[0] + vicolo[1]) / 2, z: 66, yaw: 0 };

    this.oggettiDiStrada(r);
    this.registraSolidi();
  }

  /** Quanto è larga la strada in salita che tocca il bordo "bordo" (dir = -1 a ovest, +1 a est). */
  private larghezzaStradaX(bordo: number, dir: number): number {
    for (const [a, b] of this.stradeX) if (Math.abs((dir > 0 ? a : b) - bordo) < 0.01) return b - a;
    return 0;
  }

  private larghezzaStradaZ(bordo: number, dir: number): number {
    for (const [a, b] of this.stradeZ) if (Math.abs((dir > 0 ? a : b) - bordo) < 0.01) return b - a;
    return dir > 0 && bordo >= CITTA.z1 - 6.5 ? 16 : 0; // l'ultima fila guarda il lungomare
  }

  private nuovaCasa(r: () => number, x0: number, x1: number, z0: number, z1: number, davanti: Record<Lato, number>): Casa {
    // sulla via grande e davanti al mare i palazzi sono più alti e signorili
    const importante = davanti.e >= 7.9 || davanti.o >= 7.9 || davanti.s >= 15;
    const piani = importante ? Math.floor(tra(r, 5, 7.99)) : Math.floor(tra(r, 3, 6.99));
    let quota = -Infinity;
    for (const [px, pz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [(x0 + x1) / 2, (z0 + z1) / 2]]) quota = Math.max(quota, terreno(px, pz));
    return {
      x0, x1, z0, z1, piani, quota,
      cima: quota + ALTEZZA_TERRA + (piani - 1) * ALTEZZA_PIANO,
      colore: Math.floor(r() * 8), davanti, rovina: false, puntellata: false, seme: Math.floor(r() * 1e9),
    };
  }

  /** Cassette, sedie fuori dai bassi, botti, un carretto, le edicole votive agli angoli. */
  private oggettiDiStrada(r: () => number): void {
    for (const c of this.case) {
      if (c.rovina) continue;
      const lati: Lato[] = (['e', 'o'] as Lato[]).filter((l) => c.davanti[l] > 0);
      for (const l of lati) {
        const xm = l === 'e' ? c.x1 : c.x0, dir = l === 'e' ? 1 : -1;
        if (r() < 0.45) {
          const tipo = scegli(r, ['cassetta', 'sedia', 'botte', 'cassetta'] as const);
          this.oggetti.push({ tipo, x: xm + dir * 0.55, z: tra(r, c.z0 + 1, c.z1 - 1), rot: r() * Math.PI * 2 });
        }
        if (r() < 0.1) this.oggetti.push({ tipo: 'edicola', x: xm, z: r() < 0.5 ? c.z0 + 0.6 : c.z1 - 0.6, rot: 0, lato: l, y: c.quota + 2.4 });
      }
    }
    // un carretto ogni tanto, nelle strade larghe
    for (const [a, b] of this.stradeZ) if (r() < 0.6) this.oggetti.push({ tipo: 'carretto', x: tra(r, -100, 100), z: (a + b) / 2, rot: r() * 0.6 - 0.3 });
    // niente oggetti dove si comincia a giocare
    this.oggetti = this.oggetti.filter((o) => Math.hypot(o.x - this.partenza.x, o.z - this.partenza.z) > 3);
  }

  /** Tutto ciò che blocca il passaggio, in scatole per le collisioni. */
  private registraSolidi(): void {
    for (const c of this.case) {
      const base = terreno((c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2) - 8;
      // una casa crollata è un cumulo di macerie: non ci si entra, ma la camera può passarci sopra
      this.solidi.push({ x0: c.x0, x1: c.x1, z0: c.z0, z1: c.z1, y0: base, y1: c.rovina ? c.quota + 1.6 : c.cima + 1 });
    }
    for (const o of this.oggetti) {
      if (o.tipo === 'edicola') continue;
      const m = o.tipo === 'carretto' ? 1.1 : 0.3;
      const y = terreno(o.x, o.z);
      this.solidi.push({ x0: o.x - m, x1: o.x + m, z0: o.z - m, z1: o.z + m, y0: y - 1, y1: y + 0.9 });
    }
    // la fontana al centro della piazzetta
    const p = this.piazzetta, fx = (p.x0 + p.x1) / 2, fz = (p.z0 + p.z1) / 2, fy = terreno(fx, fz);
    this.solidi.push({ x0: fx - 2.3, x1: fx + 2.3, z0: fz - 2.3, z1: fz + 2.3, y0: fy - 1, y1: fy + 0.8 });
    // il parapetto sul mare e i confini invisibili della zona
    this.solidi.push({ x0: CITTA.x0 - 10, x1: CITTA.x1 + 10, z0: LUNGOMARE.z1 - 0.6, z1: LUNGOMARE.z1 + 2, y0: -5, y1: 1.0 });
    this.solidi.push({ x0: CITTA.x0 - 10, x1: CITTA.x0, z0: CITTA.z0 - 10, z1: LUNGOMARE.z1 + 2, y0: -10, y1: 60 });
    this.solidi.push({ x0: CITTA.x1, x1: CITTA.x1 + 10, z0: CITTA.z0 - 10, z1: LUNGOMARE.z1 + 2, y0: -10, y1: 60 });
    this.solidi.push({ x0: CITTA.x0 - 10, x1: CITTA.x1 + 10, z0: CITTA.z0 - 10, z1: CITTA.z0, y0: -10, y1: 60 });
  }

  /** Il nome del posto dove si trova il giocatore (compare in alto a sinistra). */
  luogo(x: number, z: number): string {
    if (z > LUNGOMARE.z0 - 0.5) return 'Il lungomare';
    const p = this.piazzetta;
    if (x > p.x0 - 2 && x < p.x1 + 2 && z > p.z0 - 2 && z < p.z1 + 2) return 'La piazzetta della fontana';
    for (const c of this.rovine) if (Math.hypot(x - (c.x0 + c.x1) / 2, z - (c.z0 + c.z1) / 2) < 14) return 'La casa bombardata';
    if (x > this.viaGrande[0] - 1 && x < this.viaGrande[1] + 1) return 'La via grande';
    return z < -40 ? 'I vicoli di sopra' : 'I vicoli';
  }

  /** Comodità per gli altri moduli: un numero fisso e "casuale" per un punto. */
  static caso(x: number, z: number, s = 0): number { return hash2(x * 7.3, z * 5.1, s); }
}
