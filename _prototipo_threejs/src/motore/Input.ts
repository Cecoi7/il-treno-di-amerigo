// I comandi: tastiera, mouse e gamepad diventano "azioni" (muoversi, guardare, usare, pausa).
// Il resto del gioco non sa quale tasto è stato premuto: chiede solo "il giocatore vuole andare avanti?".

export type Azione = 'usa' | 'pausa' | 'misure' | 'diario';

export class Input {
  /** Direzione di movimento: x = destra/sinistra, y = avanti/indietro, tra -1 e 1. */
  muovi = { x: 0, y: 0 };
  /** Quanto si è girato lo sguardo dall'ultima lettura (in pixel di mouse "equivalenti"). */
  guarda = { dx: 0, dy: 0 };
  lento = false;
  /** Vero se il mouse è "catturato" dal gioco (pointer lock). */
  catturato = false;

  private tasti = new Set<string>();
  private premuteOra = new Set<Azione>();
  private gamepadPrima: boolean[] = [];

  constructor(private canvas: HTMLCanvasElement) {
    addEventListener('keydown', (e) => {
      if (e.repeat) return;
      this.tasti.add(e.code);
      const a = this.azioneDi(e.code);
      if (a) { this.premuteOra.add(a); e.preventDefault(); }
    });
    addEventListener('keyup', (e) => this.tasti.delete(e.code));
    addEventListener('blur', () => this.tasti.clear()); // se la finestra perde il fuoco nessun tasto resta "incollato"
    addEventListener('mousemove', (e) => {
      if (!this.catturato) return;
      this.guarda.dx += e.movementX;
      this.guarda.dy += e.movementY;
    });
    document.addEventListener('pointerlockchange', () => {
      this.catturato = document.pointerLockElement === this.canvas;
    });
  }

  private azioneDi(codice: string): Azione | null {
    switch (codice) {
      case 'KeyE': case 'Space': case 'Enter': return 'usa';
      case 'Escape': return 'pausa';
      case 'F3': return 'misure';
      case 'Tab': return 'diario';
      default: return null;
    }
  }

  /** Chiede al browser di catturare il mouse (va chiamato dopo un clic del giocatore). */
  cattura(): void {
    if (this.catturato) return;
    // alcuni browser rispondono con una promessa che può fallire (es. finestra non attiva): non è un errore grave
    try { const r = this.canvas.requestPointerLock?.() as unknown as Promise<void> | undefined; r?.catch?.(() => {}); } catch { /* niente */ }
  }

  libera(): void {
    if (document.pointerLockElement) document.exitPointerLock();
  }

  /** Una volta per fotogramma: legge tastiera e gamepad e prepara i valori. */
  leggi(): void {
    const t = this.tasti;
    let x = (t.has('KeyD') || t.has('ArrowRight') ? 1 : 0) - (t.has('KeyA') || t.has('ArrowLeft') ? 1 : 0);
    let y = (t.has('KeyW') || t.has('ArrowUp') ? 1 : 0) - (t.has('KeyS') || t.has('ArrowDown') ? 1 : 0);
    this.lento = t.has('ShiftLeft') || t.has('ShiftRight');

    // gamepad: il primo collegato. Zona morta del 18% per non far "scivolare" gli stick vecchi.
    const gp = navigator.getGamepads?.()[0];
    if (gp) {
      const zm = (v: number) => (Math.abs(v) < 0.18 ? 0 : v);
      const lx = zm(gp.axes[0] ?? 0), ly = zm(gp.axes[1] ?? 0);
      if (lx || ly) {
        x = lx; y = -ly;
        this.lento = Math.hypot(lx, ly) < 0.55; // stick a metà = si va piano
      }
      this.guarda.dx += zm(gp.axes[2] ?? 0) * 14;
      this.guarda.dy += zm(gp.axes[3] ?? 0) * 10;
      const bottoni: [number, Azione][] = [[0, 'usa'], [9, 'pausa'], [8, 'diario']];
      for (const [i, a] of bottoni) {
        const giu = !!gp.buttons[i]?.pressed;
        if (giu && !this.gamepadPrima[i]) this.premuteOra.add(a);
        this.gamepadPrima[i] = giu;
      }
    }
    const l = Math.hypot(x, y);
    if (l > 1) { x /= l; y /= l; }
    this.muovi.x = x;
    this.muovi.y = y;
  }

  /** Vero una sola volta per ogni pressione (non resta vero finché il tasto è giù). */
  premuto(a: Azione): boolean {
    if (!this.premuteOra.has(a)) return false;
    this.premuteOra.delete(a);
    return true;
  }

  /** Da chiamare a fine fotogramma: azzera lo sguardo e le pressioni non usate. */
  fineFotogramma(): void {
    this.guarda.dx = 0;
    this.guarda.dy = 0;
    this.premuteOra.clear();
  }
}
