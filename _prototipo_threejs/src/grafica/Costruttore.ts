// Il "muratore" delle geometrie: mette insieme tante scatole e cilindri colorati in UNA sola geometria.
// Perché? La scheda video è veloce a disegnare tanti triangoli, ma lenta a ricevere tanti ordini separati
// (le "draw call"). Una casa con 40 finestre fatta di 200 oggetti costerebbe 200 ordini; così ne costa uno.
// I colori stanno nei vertici (vertex colors): niente texture, quindi niente peso da scaricare.
import * as THREE from 'three';

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _v = new THREE.Vector3();
const _n = new THREE.Vector3();
const _s = new THREE.Vector3();
const _p = new THREE.Vector3();
const _nm = new THREE.Matrix3();

/** Le 6 facce di un cubo unitario: normale e 4 angoli (in senso antiorario visti da fuori). */
const FACCE: { n: [number, number, number]; v: [number, number, number][] }[] = [
  { n: [1, 0, 0], v: [[.5, -.5, .5], [.5, -.5, -.5], [.5, .5, -.5], [.5, .5, .5]] },
  { n: [-1, 0, 0], v: [[-.5, -.5, -.5], [-.5, -.5, .5], [-.5, .5, .5], [-.5, .5, -.5]] },
  { n: [0, 1, 0], v: [[-.5, .5, .5], [.5, .5, .5], [.5, .5, -.5], [-.5, .5, -.5]] },
  { n: [0, -1, 0], v: [[-.5, -.5, -.5], [.5, -.5, -.5], [.5, -.5, .5], [-.5, -.5, .5]] },
  { n: [0, 0, 1], v: [[-.5, -.5, .5], [.5, -.5, .5], [.5, .5, .5], [-.5, .5, .5]] },
  { n: [0, 0, -1], v: [[.5, -.5, -.5], [-.5, -.5, -.5], [-.5, .5, -.5], [.5, .5, -.5]] },
];

/** Quali facce disegnare: utile per non disegnare il retro di una finestra appoggiata al muro. */
export const F = { EST: 1, OVEST: 2, SOPRA: 4, SOTTO: 8, SUD: 16, NORD: 32, TUTTE: 63 };

export class Costruttore {
  private pos: number[] = [];
  private nor: number[] = [];
  private col: number[] = [];
  private idx: number[] = [];

  get vuoto(): boolean { return this.pos.length === 0; }

  /**
   * Una scatola di centro (x,y,z) e misure (sx,sy,sz), ruotata di "rot" (radianti attorno agli assi x,y,z).
   * L'ordine è "YXZ": prima si inclina (x), poi si gira su se stessa (y). Così una trave si può
   * inclinare contro un muro e poi orientare verso la strada, come si farebbe a mano.
   * "facce" sceglie quali lati disegnare (vedi F).
   */
  scatola(x: number, y: number, z: number, sx: number, sy: number, sz: number, colore: THREE.Color,
    rot: [number, number, number] = [0, 0, 0], facce = F.TUTTE): void {
    _e.set(rot[0], rot[1], rot[2], 'YXZ');
    _q.setFromEuler(_e);
    _m.compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz));
    _nm.getNormalMatrix(_m);
    FACCE.forEach((f, i) => {
      if (!(facce & (1 << i))) return;
      const base = this.pos.length / 3;
      _n.set(f.n[0], f.n[1], f.n[2]).applyMatrix3(_nm).normalize();
      for (const c of f.v) {
        _v.set(c[0], c[1], c[2]).applyMatrix4(_m);
        this.pos.push(_v.x, _v.y, _v.z);
        this.nor.push(_n.x, _n.y, _n.z);
        this.col.push(colore.r, colore.g, colore.b);
      }
      this.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    });
  }

  /** Un cilindro (o un cono se r1 ≠ r2) verticale, con base in (x,y,z): per fontane, pali, vasi. */
  cilindro(x: number, y: number, z: number, r1: number, r2: number, h: number, lati: number, colore: THREE.Color, coperchio = true): void {
    for (let i = 0; i < lati; i++) {
      const a0 = (i / lati) * Math.PI * 2, a1 = ((i + 1) / lati) * Math.PI * 2;
      const am = (a0 + a1) / 2;
      const base = this.pos.length / 3;
      const pendenza = (r1 - r2) / h;
      _n.set(Math.cos(am), pendenza, Math.sin(am)).normalize();
      const punti: [number, number, number][] = [
        [x + Math.cos(a0) * r1, y, z + Math.sin(a0) * r1], [x + Math.cos(a0) * r2, y + h, z + Math.sin(a0) * r2],
        [x + Math.cos(a1) * r2, y + h, z + Math.sin(a1) * r2], [x + Math.cos(a1) * r1, y, z + Math.sin(a1) * r1]];
      for (const p of punti) { this.pos.push(...p); this.nor.push(_n.x, _n.y, _n.z); this.col.push(colore.r, colore.g, colore.b); }
      this.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      if (coperchio && r2 > 0) {
        const c = this.pos.length / 3;
        this.pos.push(x, y + h, z, punti[2][0], punti[2][1], punti[2][2], punti[1][0], punti[1][1], punti[1][2]);
        for (let k = 0; k < 3; k++) { this.nor.push(0, 1, 0); this.col.push(colore.r, colore.g, colore.b); }
        this.idx.push(c, c + 1, c + 2);
      }
    }
  }

  /** Un quadrilatero qualsiasi (4 punti in senso antiorario visti dal lato giusto), es. il terreno. */
  quad(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, ca: THREE.Color, cb = ca, cc = ca, cd = ca): void {
    const base = this.pos.length / 3;
    _n.subVectors(b, a).cross(_v.subVectors(d, a)).normalize();
    for (const [p, k] of [[a, ca], [b, cb], [c, cc], [d, cd]] as const) {
      this.pos.push(p.x, p.y, p.z);
      this.nor.push(_n.x, _n.y, _n.z);
      this.col.push(k.r, k.g, k.b);
    }
    this.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  /** Consegna la geometria finita, pronta per una Mesh. */
  geometria(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    const n = this.pos.length / 3;
    g.setIndex(n > 65535 ? new THREE.Uint32BufferAttribute(this.idx, 1) : new THREE.Uint16BufferAttribute(this.idx, 1));
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
}
