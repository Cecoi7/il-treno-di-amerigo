// Numeri casuali "con il seme": danno sempre la stessa sequenza a partire dallo stesso numero.
// Servono perché la città è generata dal codice: se usassimo Math.random(), ogni volta che un pezzo
// di mondo viene scaricato e ricaricato le case cambierebbero colore e forma.

/** Crea un generatore: ogni chiamata restituisce un numero tra 0 (compreso) e 1 (escluso). */
export function creaRng(seme: number): () => number {
  let s = seme >>> 0;
  // "mulberry32": piccolo, veloce e abbastanza vario per i nostri scopi
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Un numero "casuale" fisso legato a una posizione (x, z): stessa posizione, stesso numero. */
export function hash2(x: number, z: number, seme = 0): number {
  let h = Math.imul(Math.floor(x) | 0, 374761393) ^ Math.imul(Math.floor(z) | 0, 668265263) ^ Math.imul(seme, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Comodità: un valore tra a e b. */
export const tra = (r: () => number, a: number, b: number) => a + (b - a) * r();

/** Comodità: un elemento a caso di una lista. */
export const scegli = <T>(r: () => number, lista: readonly T[]): T => lista[Math.floor(r() * lista.length)];
