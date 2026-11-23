// Il ciclo del gioco: una volta per fotogramma aggiorna la logica e poi disegna.
// La logica avanza a passi piccoli (al massimo 1/60 di secondo): se un fotogramma dura tanto
// (per esempio mentre si genera un pezzo di città) i movimenti restano stabili e non "saltano" i muri.

const PASSO_MAX = 1 / 60;

export class Ciclo {
  private ultimo = 0;
  private attivo = false;

  constructor(
    private aggiorna: (dt: number) => void,  // la logica (movimento, camera, streaming...)
    private disegna: (dt: number) => void,   // il rendering
  ) {}

  avvia(): void {
    if (this.attivo) return;
    this.attivo = true;
    this.ultimo = performance.now();
    const giro = (ora: number) => {
      if (!this.attivo) return;
      // mai più di un quarto di secondo alla volta (es. dopo che la finestra era nascosta)
      let dt = Math.min(0.25, (ora - this.ultimo) / 1000);
      this.ultimo = ora;
      const totale = dt;
      while (dt > 0) {
        const passo = Math.min(PASSO_MAX, dt);
        this.aggiorna(passo);
        dt -= passo;
      }
      this.disegna(totale);
      requestAnimationFrame(giro);
    };
    requestAnimationFrame(giro);
  }

  ferma(): void { this.attivo = false; }
}
