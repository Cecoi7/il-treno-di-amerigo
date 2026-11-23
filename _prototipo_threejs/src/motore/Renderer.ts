// Il "pittore": prepara WebGL tramite Three.js e applica i tre livelli di qualità.
// Tutto ciò che riguarda risoluzione e ombre passa da qui, così il resto del gioco non se ne preoccupa.
import * as THREE from 'three';
import type { Qualita } from './Impostazioni';

/** Cosa cambia tra Bassa, Media e Alta (vedi DESIGN.md, paragrafo 7). */
export interface ProfiloQualita {
  scala: number;       // frazione della risoluzione dello schermo (0.75 = 75%)
  maxDpr: number;      // limite per gli schermi ad alta densità
  ombre: number;       // lato della mappa delle ombre in pixel (0 = niente ombre)
  nebbiaVicina: number; // dove comincia la nebbia: più vicina = si disegna meno lontano
  lontananza: number;   // fin dove arriva la camera (far plane)
}

export const PROFILI: Record<Qualita, ProfiloQualita> = {
  bassa: { scala: 0.75, maxDpr: 1, ombre: 0, nebbiaVicina: 40, lontananza: 420 },
  media: { scala: 1, maxDpr: 1, ombre: 1024, nebbiaVicina: 60, lontananza: 700 },
  alta: { scala: 1, maxDpr: 1.5, ombre: 2048, nebbiaVicina: 80, lontananza: 900 },
};

export class Renderer {
  readonly gl: THREE.WebGLRenderer;
  profilo: ProfiloQualita = PROFILI.media;
  private cambiamenti: ((p: ProfiloQualita) => void)[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
    this.gl.outputColorSpace = THREE.SRGBColorSpace;
    // ACES rende i colori più "da pellicola": luci morbide, nessun bianco che brucia
    this.gl.toneMapping = THREE.ACESFilmicToneMapping;
    this.gl.toneMappingExposure = 1.05;
    this.gl.shadowMap.type = THREE.PCFSoftShadowMap;
    addEventListener('resize', () => this.ridimensiona());
  }

  /** Chi deve sapere quando cambia la qualità (luci, nebbia...) si registra qui. */
  quandoCambia(f: (p: ProfiloQualita) => void): void { this.cambiamenti.push(f); }

  applica(q: Qualita): void {
    this.profilo = PROFILI[q];
    this.gl.shadowMap.enabled = this.profilo.ombre > 0;
    this.ridimensiona();
    for (const f of this.cambiamenti) f(this.profilo);
  }

  ridimensiona(): void {
    const dpr = Math.min(devicePixelRatio || 1, this.profilo.maxDpr) * this.profilo.scala;
    this.gl.setPixelRatio(dpr);
    this.gl.setSize(innerWidth, innerHeight, false); // "false": la grandezza a schermo la decide il CSS
    for (const f of this.cambiamenti) f(this.profilo);
  }
}
