// Le collisioni, scritte a mano: niente librerie di fisica.
// Il mondo solido è fatto di "scatole" allineate agli assi (le case, i muretti, la fontana).
// Il giocatore è un cerchio che non può entrare nelle scatole; la camera è un raggio che si ferma al primo muro.
// Per non controllare tutte le scatole ogni volta, le mettiamo in una griglia a celle da 16 metri:
// si guardano solo quelle nelle celle vicine.

export interface Scatola {
  x0: number; x1: number;   // da ovest a est
  z0: number; z1: number;   // da nord a sud
  y0: number; y1: number;   // dal basso all'alto
}

const CELLA = 16;
const chiave = (cx: number, cz: number) => cx * 73856093 ^ cz * 19349663;

export class MondoSolido {
  private celle = new Map<number, Scatola[]>();
  /** L'altezza del terreno in un punto: la decide la zona (strade in salita, colline...). */
  terreno: (x: number, z: number) => number = () => 0;
  private visto = new Set<Scatola>(); // per non controllare due volte la stessa scatola nel raggio

  svuota(): void { this.celle.clear(); }

  aggiungi(s: Scatola): void {
    for (let cx = Math.floor(s.x0 / CELLA); cx <= Math.floor(s.x1 / CELLA); cx++)
      for (let cz = Math.floor(s.z0 / CELLA); cz <= Math.floor(s.z1 / CELLA); cz++) {
        const k = chiave(cx, cz);
        let lista = this.celle.get(k);
        if (!lista) this.celle.set(k, (lista = []));
        lista.push(s);
      }
  }

  private vicine(x: number, z: number): Scatola[] {
    return this.celle.get(chiave(Math.floor(x / CELLA), Math.floor(z / CELLA))) ?? [];
  }

  /**
   * Spinge fuori dalle scatole un cerchio di raggio r centrato in (p.x, p.z), ai piedi all'altezza p.y.
   * Le scatole più basse di 0.45 m (gradini, marciapiedi) non bloccano: ci si sale sopra col terreno.
   */
  spingiFuori(p: { x: number; y: number; z: number }, r: number): void {
    for (let giro = 0; giro < 2; giro++) // due giri: negli angoli tra due muri basta così
      for (let ox = -1; ox <= 1; ox++)
        for (let oz = -1; oz <= 1; oz++)
          for (const s of this.vicine(p.x + ox * r, p.z + oz * r)) {
            // troppo bassa (ci si passa sopra) o troppo alta (ci si passa sotto, es. un balcone): non blocca
            if (s.y1 < p.y + 0.45 || s.y0 > p.y + 1.5) continue;
            // il punto della scatola più vicino al centro del cerchio
            const cx = Math.max(s.x0, Math.min(p.x, s.x1));
            const cz = Math.max(s.z0, Math.min(p.z, s.z1));
            const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
            if (d2 >= r * r) continue;
            if (d2 > 1e-8) {
              const d = Math.sqrt(d2);
              p.x = cx + (dx / d) * r;
              p.z = cz + (dz / d) * r;
            } else {
              // il centro è finito dentro la scatola: si esce dal lato più vicino
              const sx = p.x - s.x0 < s.x1 - p.x ? s.x0 - r - p.x : s.x1 + r - p.x;
              const sz = p.z - s.z0 < s.z1 - p.z ? s.z0 - r - p.z : s.z1 + r - p.z;
              if (Math.abs(sx) < Math.abs(sz)) p.x += sx; else p.z += sz;
            }
          }
  }

  /**
   * Un raggio da (ox,oy,oz) nella direzione (dx,dy,dz) (già normalizzata), lungo al massimo "max".
   * Restituisce la distanza del primo muro colpito (o "max" se è tutto libero). Serve alla camera.
   */
  raggio(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number): number {
    let migliore = max;
    this.visto.clear();
    // si visitano le celle lungo il segmento, a passi di mezza cella
    const passi = Math.ceil(max / (CELLA / 2)) + 1;
    for (let i = 0; i <= passi; i++) {
      const t = Math.min(max, (i * max) / passi);
      for (const s of this.vicine(ox + dx * t, oz + dz * t)) {
        if (this.visto.has(s)) continue;
        this.visto.add(s);
        const h = colpisceScatola(ox, oy, oz, dx, dy, dz, s);
        if (h >= 0 && h < migliore) migliore = h;
      }
    }
    // anche il terreno conta: la camera non deve finire sotto la strada
    for (let t = 0.5; t < migliore; t += 0.5) {
      if (oy + dy * t < this.terreno(ox + dx * t, oz + dz * t) + 0.25) { migliore = t; break; }
    }
    return migliore;
  }
}

/** Il classico test "a lastre": a che distanza il raggio entra nella scatola (-1 se non la tocca). */
function colpisceScatola(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, s: Scatola): number {
  let tmin = 0, tmax = Infinity;
  const assi: [number, number, number, number][] = [[ox, dx, s.x0, s.x1], [oy, dy, s.y0, s.y1], [oz, dz, s.z0, s.z1]];
  for (const [o, d, a, b] of assi) {
    if (Math.abs(d) < 1e-9) {
      if (o < a || o > b) return -1;
    } else {
      let t1 = (a - o) / d, t2 = (b - o) / d;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return -1;
    }
  }
  return tmin;
}
