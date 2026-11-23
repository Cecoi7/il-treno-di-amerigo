// I numeri del QA.
// 1) Il riquadro con F3: FPS, draw call, triangoli, pezzi di mondo caricati.
// 2) Il "giro di misura": aprendo il gioco con ?misura nell'indirizzo, Amerigo cammina da solo per un minuto
//    attraverso i vicoli e alla fine i numeri vengono mandati al server di sviluppo (misure/ultima.json).
import type * as THREE from 'three';

export class Misure {
  private tempi: number[] = [];
  private fotogrammi = 0;
  private ultimoSecondo = performance.now();
  fps = 0;
  maxChiamate = 0;
  maxTriangoli = 0;

  constructor(private el: HTMLElement) {}

  /** Una volta per fotogramma, DOPO il disegno (le statistiche di Three.js valgono per l'ultimo disegno). */
  registra(dt: number, gl: THREE.WebGLRenderer, chunk: number, extra: string): void {
    this.fotogrammi++;
    this.tempi.push(dt * 1000);
    const info = gl.info.render;
    this.maxChiamate = Math.max(this.maxChiamate, info.calls);
    this.maxTriangoli = Math.max(this.maxTriangoli, info.triangles);
    const ora = performance.now();
    if (ora - this.ultimoSecondo >= 1000) {
      this.fps = (this.fotogrammi * 1000) / (ora - this.ultimoSecondo);
      this.fotogrammi = 0;
      this.ultimoSecondo = ora;
      if (!this.el.hidden) {
        const mem = gl.info.memory;
        this.el.textContent =
          `${this.fps.toFixed(0)} FPS\n` +
          `draw call ${info.calls}\n` +
          `triangoli ${(info.triangles / 1000).toFixed(0)}k\n` +
          `geometrie ${mem.geometries}\n` +
          `pezzi di mondo ${chunk}\n${extra}`;
      }
    }
  }

  azzera(): void { this.tempi = []; this.maxChiamate = 0; this.maxTriangoli = 0; }

  /** Il riassunto per PERFORMANCE.md: FPS medio, il "1% peggiore" (gli scatti), i massimi. */
  riassunto(): Record<string, number> {
    const t = [...this.tempi].sort((a, b) => a - b);
    const media = t.reduce((s, v) => s + v, 0) / Math.max(1, t.length);
    const peggio = t[Math.min(t.length - 1, Math.floor(t.length * 0.99))] ?? 0;
    return {
      fotogrammi: t.length,
      fpsMedio: +(1000 / media).toFixed(1),
      fps1PerCentoPeggiore: +(1000 / peggio).toFixed(1),
      msMedio: +media.toFixed(2),
      drawCallMax: this.maxChiamate,
      triangoliMax: this.maxTriangoli,
    };
  }
}
