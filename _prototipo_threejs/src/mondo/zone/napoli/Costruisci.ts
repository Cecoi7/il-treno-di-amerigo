// La costruzione di Napoli: trasforma il piano (Piano.ts) in geometrie 3D, un pezzo di mondo alla volta.
// Ogni pezzo diventa pochissimi oggetti da disegnare:
//   1) tutto ciò che è fermo e colorato (strade, case, finestre, balconi, macerie) → UNA mesh
//   2) le piccole luci (lumini delle edicole, l'interno dei bassi)                    → UNA mesh
//   3) i panni stesi                                                                → UN gruppo "instanced"
import * as THREE from 'three';
import { Costruttore, F } from '../../../grafica/Costruttore';
import { NAPOLI, col, MAT_MONDO, MAT_LUCI, MAT_PANNI, MAT_MARE } from '../../../grafica/Materiali';
import { creaRng, tra, scegli, hash2 } from '../../../motore/Rng';
import { PianoNapoli, terreno, CITTA, LUNGOMARE, ALTEZZA_PIANO, ALTEZZA_TERRA, type Casa, type Lato, type Oggetto } from './Piano';

const C = {
  facciate: NAPOLI.facciate.map(col), zoccolo: col(NAPOLI.zoccolo), cornice: col(NAPOLI.cornice), vetro: col(NAPOLI.vetro),
  persiane: NAPOLI.persiane.map(col), porta: col(NAPOLI.porta), ferro: col(NAPOLI.ferro), tetto: col(NAPOLI.tetto),
  basoli: col(NAPOLI.basoli), basoliChiari: col(NAPOLI.basoliChiari), calce: col(NAPOLI.calce), macerie: NAPOLI.macerie.map(col),
  // la luce dentro i bassi: fioca, una lampadina lontana in fondo alla stanza (non un pannello acceso)
  legno: col(NAPOLI.legno), panni: NAPOLI.panni.map(col), luceBasso: col('#4a3627'), lumino: col('#ffcf7a'),
  fiori: col('#a8504a'), fuliggine: col('#4f4740'), erba: col('#6f7650'),
};
const _c = new THREE.Color();
/** Un colore della tavolozza leggermente più chiaro o più scuro: due muri uguali non esistono. */
const varia = (base: THREE.Color, k: number) => _c.copy(base).multiplyScalar(1 + k).clone();

/** Un lato di una casa visto "da fuori": dove comincia, in che direzione corre, dove guarda. */
interface Facciata { ax: number; az: number; tx: number; tz: number; nx: number; nz: number; lungo: number; rot: number; }
function facciata(c: Casa, l: Lato): Facciata {
  switch (l) {
    case 'e': return { ax: c.x1, az: c.z0, tx: 0, tz: 1, nx: 1, nz: 0, lungo: c.z1 - c.z0, rot: Math.PI / 2 };
    case 'o': return { ax: c.x0, az: c.z1, tx: 0, tz: -1, nx: -1, nz: 0, lungo: c.z1 - c.z0, rot: -Math.PI / 2 };
    case 's': return { ax: c.x0, az: c.z1, tx: 1, tz: 0, nx: 0, nz: 1, lungo: c.x1 - c.x0, rot: 0 };
    case 'n': return { ax: c.x1, az: c.z0, tx: -1, tz: 0, nx: 0, nz: -1, lungo: c.x1 - c.x0, rot: Math.PI };
  }
}

export class CostruisciNapoli {
  constructor(private piano: PianoNapoli) {}

  /** Il pezzo di mondo (cx, cz), largo "lato" metri. Restituisce null se lì non c'è niente. */
  chunk(cx: number, cz: number, lato: number): THREE.Object3D | null {
    const x0 = cx * lato, z0 = cz * lato, x1 = x0 + lato, z1 = z0 + lato;
    if (x1 <= CITTA.x0 || x0 >= CITTA.x1 || z1 <= CITTA.z0 || z0 >= LUNGOMARE.z1 + 1) return null;
    const mondo = new Costruttore(), luci = new Costruttore();
    const panni: { x: number; y: number; z: number; w: number; h: number; c: THREE.Color }[] = [];
    const dentro = (x: number, z: number) => x >= x0 && x < x1 && z >= z0 && z < z1;

    const caseQui = this.piano.case.filter((c) => c.x1 > x0 && c.x0 < x1 && c.z1 > z0 && c.z0 < z1);
    this.terreno(mondo, x0, z0, x1, z1, caseQui);
    for (const c of caseQui) if (dentro((c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2)) {
      if (c.rovina) this.rovina(mondo, c); else this.casa(mondo, luci, panni, c);
    }
    for (const o of this.piano.oggetti) if (dentro(o.x, o.z)) this.oggetto(mondo, luci, o);
    const p = this.piano.piazzetta, fx = (p.x0 + p.x1) / 2, fz = (p.z0 + p.z1) / 2;
    if (dentro(fx, fz)) this.fontana(mondo, fx, fz);
    if (z1 > LUNGOMARE.z0) this.lungomare(mondo, Math.max(x0, CITTA.x0 - 10), Math.min(x1, CITTA.x1 + 10));

    const g = new THREE.Group();
    const m = new THREE.Mesh(mondo.geometria(), MAT_MONDO);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    if (!luci.vuoto) g.add(new THREE.Mesh(luci.geometria(), MAT_LUCI));
    if (panni.length) g.add(this.panni(panni));
    return g;
  }

  // ---------- il terreno: basoli di pietra scura, a quadri di 2 metri ----------
  private terreno(m: Costruttore, x0: number, z0: number, x1: number, z1: number, caseQui: Casa[]): void {
    const P = 2;
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3();
    const pz = this.piano.piazzetta;
    for (let x = Math.max(x0, CITTA.x0); x < Math.min(x1, CITTA.x1); x += P)
      for (let z = Math.max(z0, CITTA.z0); z < Math.min(z1, LUNGOMARE.z1); z += P) {
        const mx = x + P / 2, mz = z + P / 2;
        // sotto le case non serve disegnare la strada: risparmiamo triangoli
        if (caseQui.some((h) => mx > h.x0 + 0.2 && mx < h.x1 - 0.2 && mz > h.z0 + 0.2 && mz < h.z1 - 0.2)) continue;
        const k = hash2(x, z, 3);
        let base = C.basoli;
        if (z >= LUNGOMARE.z0) base = C.basoliChiari;
        else if (mx > pz.x0 && mx < pz.x1 && mz > pz.z0 && mz < pz.z1) base = C.calce;
        // ombra di contatto: a ridosso dei muri la strada è più scura (lì la luce del cielo arriva meno)
        let vicinoMuro = 9;
        for (const h of caseQui) {
          const dx = Math.max(h.x0 - mx, 0, mx - h.x1), dz = Math.max(h.z0 - mz, 0, mz - h.z1);
          vicinoMuro = Math.min(vicinoMuro, Math.hypot(dx, dz));
        }
        const ombra = vicinoMuro < 1.6 ? -0.32 * (1 - vicinoMuro / 1.6) : 0;
        const colore = varia(base, (k - 0.5) * 0.16 + ombra);
        // senso antiorario visto dall'alto: la faccia guarda in su
        a.set(x, terreno(x, z + P), z + P); b.set(x + P, terreno(x + P, z + P), z + P);
        c.set(x + P, terreno(x + P, z), z); d.set(x, terreno(x, z), z);
        m.quad(a, b, c, d, colore);
      }
  }

  // ---------- un palazzo ----------
  private casa(m: Costruttore, luci: Costruttore, panni: { x: number; y: number; z: number; w: number; h: number; c: THREE.Color }[], c: Casa): void {
    const r = creaRng(c.seme);
    const fondo = Math.min(terreno(c.x0, c.z0), terreno(c.x1, c.z0), terreno(c.x0, c.z1), terreno(c.x1, c.z1)) - 3;
    const muro = varia(C.facciate[c.colore], (r() - 0.5) * 0.1);
    const persiane = scegli(r, C.persiane);
    const sx = c.x1 - c.x0, sz = c.z1 - c.z0;
    // il blocco del palazzo, il tetto piano (il "lastrico") con i suoi comignoli
    m.scatola((c.x0 + c.x1) / 2, (fondo + c.cima) / 2, (c.z0 + c.z1) / 2, sx, c.cima - fondo, sz, muro, [0, 0, 0], F.TUTTE & ~F.SOTTO);
    m.scatola((c.x0 + c.x1) / 2, c.cima + 0.02, (c.z0 + c.z1) / 2, sx - 0.3, 0.06, sz - 0.3, C.tetto, [0, 0, 0], F.SOPRA);
    for (let i = 0; i < 1 + Math.floor(r() * 3); i++)
      m.scatola(tra(r, c.x0 + 1, c.x1 - 1), c.cima + 0.6, tra(r, c.z0 + 1, c.z1 - 1), tra(r, 0.4, 1.4), 1.2, tra(r, 0.4, 1.4), varia(muro, -0.1));

    for (const l of ['n', 's', 'e', 'o'] as Lato[]) {
      const f = facciata(c, l);
      const P = (s: number, fuori: number) => [f.ax + f.tx * s + f.nx * fuori, f.az + f.tz * s + f.nz * fuori] as const;
      const pezzo = (s: number, y: number, fuori: number, w: number, h: number, d: number, colore: THREE.Color, facce = F.TUTTE & ~F.NORD) => {
        const [px, pz] = P(s, fuori);
        m.scatola(px, y, pz, w, h, d, colore, [0, f.rot, 0], facce);
      };
      // parapetto del tetto e cornicione: su tutti i lati, anche quelli attaccati ad altre case
      pezzo(f.lungo / 2, c.cima + 0.4, -0.13, f.lungo, 0.8, 0.26, muro, F.TUTTE);
      if (c.davanti[l] <= 0) continue;
      pezzo(f.lungo / 2, c.cima - 0.15, 0.13, f.lungo + 0.25, 0.3, 0.26, C.cornice);

      // lo zoccolo sporco in basso, che segue la salita della strada a pezzi di 2 metri
      for (let s = 0; s < f.lungo; s += 2) {
        const w = Math.min(2, f.lungo - s), [gx, gz] = P(s + w / 2, 0), g = terreno(gx, gz);
        pezzo(s + w / 2, (g - 1 + g + 1.0) / 2, 0.04, w + 0.01, 2.0, 0.08, varia(C.zoccolo, (hash2(gx, gz) - 0.5) * 0.1));
      }
      // il piano terra: i "bassi" (porte di casa sulla strada) e qualche bottega
      const nPorte = Math.max(1, Math.floor(f.lungo / 3.6));
      for (let i = 0; i < nPorte; i++) {
        const s = (f.lungo / nPorte) * (i + 0.5), [gx, gz] = P(s, 0), g = terreno(gx, gz);
        if (r() < 0.25) continue; // un tratto di muro pieno
        const w = tra(r, 1.3, 1.9), h = 2.6;
        pezzo(s, g + h / 2 + 0.1, 0.03, w + 0.3, h + 0.25, 0.06, C.cornice);
        if (r() < 0.45) {
          // basso aperto: dentro c'è una luce fioca e calda
          const [lx, lz] = P(s, 0.08);
          luci.scatola(lx, g + h / 2, lz, w, h, 0.04, varia(C.luceBasso, (r() - 0.5) * 0.3), [0, f.rot, 0], F.SUD);
        } else {
          pezzo(s, g + h / 2, 0.06, w, h, 0.06, r() < 0.5 ? C.porta : C.vetro);
        }
      }
      // i piani alti: marcapiani, finestre con le persiane, balconi con la ringhiera
      const nFin = Math.max(1, Math.floor((f.lungo - 1.2) / 2.8));
      for (let p = 1; p < c.piani; p++) {
        const y = c.quota + ALTEZZA_TERRA + (p - 1) * ALTEZZA_PIANO;
        pezzo(f.lungo / 2, y - 0.1, 0.06, f.lungo + 0.08, 0.16, 0.12, C.cornice);
        for (let i = 0; i < nFin; i++) {
          const s = (f.lungo / nFin) * (i + 0.5), caso = r();
          const balcone = p <= 3 && caso < 0.3, w = 0.95;
          const h = balcone ? 2.3 : 1.55, yb = balcone ? y + 0.05 : y + 0.95;
          pezzo(s, yb + h / 2, 0.03, w + 0.26, h + 0.22, 0.06, C.cornice);
          const chiusa = r() < 0.22;
          if (chiusa) pezzo(s, yb + h / 2, 0.06, w, h, 0.08, persiane);
          else {
            pezzo(s, yb + h / 2, 0.05, w, h, 0.08, C.vetro);
            if (r() < 0.8) for (const lato of [-1, 1]) pezzo(s + lato * (w * 0.75 + 0.14), yb + h / 2, 0.05, w * 0.5, h, 0.05, persiane);
          }
          if (balcone) this.balcone(pezzo, s, y, w);
        }
        // i panni stesi: solo nei vicoli stretti, da un lato all'altro, partendo dal lato est
        if (l === 'e' && c.davanti.e < 5.7 && p < c.piani - 1 && r() < 0.35) {
          const sz2 = tra(r, 1, f.lungo - 1), yl = y + 2.75, larg = c.davanti.e;
          const [lx, lz] = P(sz2, larg / 2);
          m.scatola(lx, yl, lz, larg, 0.015, 0.015, C.ferro);
          for (let q = 0.35; q < larg - 0.35; q += tra(r, 0.6, 0.95)) {
            if (r() < 0.25) continue;
            const pw = tra(r, 0.4, 0.75);
            panni.push({ x: c.x1 + q + pw / 2, y: yl, z: lz, w: pw, h: tra(r, 0.45, 1.0), c: scegli(r, C.panni) });
          }
        }
      }
      // un palazzo pericolante: travi di legno che lo tengono su dalla strada
      if (c.puntellata && (l === 'e' || l === 'o')) this.puntelli(m, f, c);
    }
  }

  /** Il balcone: lastra di pietra, ringhiera di ferro (corrimano, fianchi, sbarre). */
  private balcone(pezzo: (s: number, y: number, fuori: number, w: number, h: number, d: number, c: THREE.Color, facce?: number) => void, s: number, y: number, w: number): void {
    const lw = w + 0.75, prof = 0.7;
    pezzo(s, y, prof / 2, lw, 0.12, prof, C.cornice, F.TUTTE);
    pezzo(s, y + 1.0, prof - 0.03, lw, 0.05, 0.05, C.ferro, F.TUTTE);
    for (const lato of [-1, 1]) pezzo(s + lato * (lw / 2 - 0.03), y + 0.53, prof / 2, 0.04, 0.95, prof, C.ferro, F.TUTTE);
    for (let k = 1; k < 7; k++) pezzo(s - lw / 2 + (lw / 7) * k, y + 0.53, prof - 0.03, 0.025, 0.95, 0.025, C.ferro, F.TUTTE);
  }

  /** Le travi che puntellano un muro lesionato dalle bombe. */
  private puntelli(m: Costruttore, f: Facciata, c: Casa): void {
    const r = creaRng(c.seme + 7);
    for (let i = 0; i < 2; i++) {
      const s = f.lungo * (0.3 + i * 0.4), base = 2.4, alto = tra(r, 5, 7.5);
      const px = f.ax + f.tx * s + f.nx * base / 2, pz = f.az + f.tz * s + f.nz * base / 2;
      const g = terreno(px, pz), lung = Math.hypot(base, alto);
      // la trave va da terra (fuori, a 2.4 m dal muro) fino al muro in alto
      m.scatola(px, g + alto / 2, pz, 0.22, 0.22, lung, C.legno, [Math.atan2(-alto, -base) + Math.PI, f.rot, 0]);
      m.scatola(f.ax + f.tx * s + f.nx * 0.1, g + alto, f.az + f.tz * s + f.nz * 0.1, 1.4, 0.3, 0.2, C.legno, [0, f.rot, 0]);
    }
  }

  // ---------- una casa crollata ----------
  private rovina(m: Costruttore, c: Casa): void {
    const r = creaRng(c.seme);
    const muro = C.facciate[c.colore];
    for (const l of ['n', 's', 'e', 'o'] as Lato[]) {
      const f = facciata(c, l);
      // il muro rimasto in piedi, a pezzi di altezza diversa: una sagoma "a denti"
      let h = tra(r, 0.3, 0.9);
      for (let s = 0; s < f.lungo; s += 1.2) {
        h = Math.min(1, Math.max(0.12, h + tra(r, -0.25, 0.25)));
        const w = Math.min(1.2, f.lungo - s), top = c.quota + (c.cima - c.quota) * h, g = terreno(f.ax + f.tx * s, f.az + f.tz * s) - 2;
        const px = f.ax + f.tx * (s + w / 2) - f.nx * 0.25, pz = f.az + f.tz * (s + w / 2) - f.nz * 0.25;
        m.scatola(px, (g + top) / 2, pz, w + 0.02, top - g, 0.5, varia(muro, (r() - 0.5) * 0.12), [0, f.rot, 0]);
        // annerito dal fuoco in cima
        m.scatola(px, top - 0.4, pz, w + 0.04, 0.8, 0.54, C.fuliggine, [0, f.rot, 0], F.SUD | F.NORD | F.SOPRA);
      }
    }
    // il cumulo di macerie: più alto al centro, sassi e blocchi di tufo girati a caso
    const cx = (c.x0 + c.x1) / 2, cz = (c.z0 + c.z1) / 2, rx = (c.x1 - c.x0) / 2, rz = (c.z1 - c.z0) / 2;
    for (let i = 0; i < 70; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()), x = cx + Math.cos(a) * rx * d * 0.95, z = cz + Math.sin(a) * rz * d * 0.95;
      const alt = (1 - d) * 2.4 + 0.3, s = tra(r, 0.4, 1.3);
      m.scatola(x, terreno(x, z) + alt * r() , z, s, s * 0.7, s * tra(r, 0.6, 1.2), scegli(r, C.macerie), [r(), r() * 3, r()]);
    }
    // travi del solaio cadute di traverso
    for (let i = 0; i < 4; i++) {
      const x = cx + tra(r, -rx, rx) * 0.6, z = cz + tra(r, -rz, rz) * 0.6;
      m.scatola(x, terreno(x, z) + 1.4, z, 0.2, 0.2, tra(r, 3, 6), C.legno, [tra(r, -0.6, 0.6), r() * 3, tra(r, -0.3, 0.3)]);
    }
    // qualche ciuffo d'erba che è già ricresciuto tra le pietre
    for (let i = 0; i < 6; i++) {
      const x = cx + tra(r, -rx, rx) * 0.8, z = cz + tra(r, -rz, rz) * 0.8;
      m.scatola(x, terreno(x, z) + 0.9, z, 0.5, 0.3, 0.5, C.erba);
    }
  }

  // ---------- gli oggetti per strada ----------
  private oggetto(m: Costruttore, luci: Costruttore, o: Oggetto): void {
    const g = terreno(o.x, o.z), r = creaRng(Math.floor(o.x * 100 + o.z * 7));
    switch (o.tipo) {
      case 'cassetta': {
        const n = 1 + Math.floor(r() * 3);
        for (let i = 0; i < n; i++) m.scatola(o.x, g + 0.15 + i * 0.3, o.z, 0.55, 0.3, 0.38, varia(C.legno, (r() - 0.3) * 0.3), [0, o.rot + i * 0.2, 0]);
        break;
      }
      case 'sedia': {
        const cs = Math.cos(o.rot), sn = Math.sin(o.rot);
        m.scatola(o.x, g + 0.45, o.z, 0.42, 0.05, 0.42, C.legno, [0, o.rot, 0]);
        for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.scatola(o.x + (a * cs + b * sn) * 0.18, g + 0.22, o.z + (-a * sn + b * cs) * 0.18, 0.04, 0.45, 0.04, C.legno);
        m.scatola(o.x + sn * 0.2, g + 0.7, o.z + cs * 0.2, 0.42, 0.45, 0.04, C.legno, [0, o.rot, 0]);
        break;
      }
      case 'botte':
        m.cilindro(o.x, g, o.z, 0.3, 0.27, 0.85, 9, C.legno);
        break;
      case 'carretto': {
        m.scatola(o.x, g + 0.75, o.z, 1.3, 0.1, 2.2, C.legno, [0, o.rot, 0]);
        for (const lato of [-1, 1]) for (const giro of [0, Math.PI / 4]) {
          const wx = o.x + Math.cos(o.rot) * lato * 0.72, wz = o.z - Math.sin(o.rot) * lato * 0.72;
          m.scatola(wx, g + 0.45, wz, 0.07, 0.85, 0.85, varia(C.legno, -0.25), [giro, o.rot, 0]);
        }
        for (const lato of [-1, 1]) m.scatola(o.x + Math.cos(o.rot) * lato * 0.45 - Math.sin(o.rot) * 1.6, g + 0.6, o.z - Math.sin(o.rot) * lato * 0.45 - Math.cos(o.rot) * 1.6, 0.06, 0.06, 1.4, C.legno, [0.25, o.rot, 0]);
        break;
      }
      case 'edicola': {
        // la piccola cappella sul muro, con il lumino sempre acceso
        const n = o.lato === 'e' ? 1 : -1, y = o.y ?? g + 2.4;
        m.scatola(o.x + n * 0.13, y, o.z, 0.26, 1.15, 0.8, C.calce);
        m.scatola(o.x + n * 0.27, y, o.z, 0.04, 0.8, 0.55, col('#3d4a5c'));
        m.scatola(o.x + n * 0.3, y - 0.62, o.z, 0.35, 0.08, 0.95, C.calce);
        for (const dz of [-0.3, 0.3]) m.scatola(o.x + n * 0.35, y - 0.5, o.z + dz, 0.14, 0.18, 0.14, C.fiori);
        luci.scatola(o.x + n * 0.36, y - 0.48, o.z, 0.07, 0.12, 0.07, C.lumino);
        break;
      }
    }
  }

  private fontana(m: Costruttore, x: number, z: number): void {
    const g = terreno(x, z);
    m.cilindro(x, g - 0.5, z, 2.2, 2.1, 1.2, 12, C.calce);
    m.cilindro(x, g + 0.55, z, 1.95, 1.95, 0.05, 12, col(NAPOLI.acqua));
    m.cilindro(x, g, z, 0.35, 0.3, 1.9, 8, C.calce);
    m.cilindro(x, g + 1.9, z, 0.8, 0.9, 0.25, 10, C.calce);
  }

  private lungomare(m: Costruttore, x0: number, x1: number): void {
    const cx = (x0 + x1) / 2, w = x1 - x0;
    m.scatola(cx, 0.45, LUNGOMARE.z1 - 0.3, w, 0.9, 0.6, C.calce);                 // il parapetto
    m.scatola(cx, -2, LUNGOMARE.z1 + 0.1, w, 4, 0.4, varia(C.zoccolo, -0.1), [0, 0, 0], F.SUD | F.SOPRA); // il muro sul mare
  }

  /** I panni: un solo disegno per tutti quelli del pezzo di mondo (instancing). */
  private panni(lista: { x: number; y: number; z: number; w: number; h: number; c: THREE.Color }[]): THREE.InstancedMesh {
    const geo = new THREE.PlaneGeometry(1, 1, 1, 3);
    geo.translate(0, -0.5, 0); // il bordo alto a y = 0: è lì che il panno è appeso al filo
    const im = new THREE.InstancedMesh(geo, MAT_PANNI, lista.length);
    const mt = new THREE.Matrix4();
    lista.forEach((p, i) => {
      mt.makeScale(p.w, p.h, 1).setPosition(p.x, p.y, p.z);
      im.setMatrixAt(i, mt);
      im.setColorAt(i, p.c);
    });
    im.castShadow = true;
    im.computeBoundingSphere();
    return im;
  }

  // ---------- quello che si vede da lontano (sempre caricato, pochissimi triangoli) ----------
  /** La città vista da lontano: ogni palazzo è una scatola semplice. Dentro i pezzi caricati resta nascosta dai palazzi veri. */
  lontano(): THREE.Object3D {
    const m = new Costruttore(), sfondo = new Costruttore();
    for (const c of this.piano.case) {
      const top = c.rovina ? c.quota + 0.8 : c.cima - 0.3;
      m.scatola((c.x0 + c.x1) / 2, (c.quota - 6 + top) / 2, (c.z0 + c.z1) / 2, c.x1 - c.x0 - 0.6, top - c.quota + 6, c.z1 - c.z0 - 0.6, varia(C.facciate[c.colore], -0.12));
    }
    // la città continua oltre i confini della zona: case che si vedono ma dove non si arriva
    const r = creaRng(77);
    for (let x = -280; x < 280; x += tra(r, 14, 22))
      for (let z = -300; z < CITTA.z1 - 4; z += tra(r, 14, 22)) {
        if (x > CITTA.x0 - 14 && x < CITTA.x1 + 2 && z > CITTA.z0 - 14) continue;
        const w = tra(r, 10, 18), d = tra(r, 10, 18), y = terreno(x, z) + (z < CITTA.z0 ? (CITTA.z0 - z) * 0.12 : 0), h = tra(r, 9, 24);
        m.scatola(x + w / 2, y + h / 2 - 3, z + d / 2, w, h + 6, d, varia(scegli(r, C.facciate), -0.15));
      }
    // il Vesuvio dall'altra parte del golfo e le colline alle spalle: dipinti già "nella foschia"
    sfondo.cilindro(250, -6, 300, 175, 22, 112, 16, col('#9a93a0'));
    sfondo.cilindro(250, 104, 300, 22, 14, 6, 10, col('#8a8392'));
    for (let i = 0; i < 9; i++) sfondo.cilindro(-320 + i * 80, -4, -390 - (i % 3) * 30, 120, 30, 60 + (i % 4) * 14, 10, col('#a8a596'));
    const g = new THREE.Group();
    const lontana = new THREE.Mesh(m.geometria(), MAT_MONDO);
    lontana.receiveShadow = true;
    g.add(lontana);
    g.add(new THREE.Mesh(sfondo.geometria(), new THREE.MeshLambertMaterial({ vertexColors: true, fog: false })));
    // il mare: un solo grande piano
    const mare = new THREE.Mesh(new THREE.PlaneGeometry(1600, 900), MAT_MARE);
    mare.rotation.x = -Math.PI / 2;
    mare.position.set(0, -0.6, LUNGOMARE.z1 + 450);
    mare.receiveShadow = false;
    g.add(mare);
    return g;
  }
}
