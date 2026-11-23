// Un bambino low-poly costruito dal codice: niente modelli da scaricare.
// È fatto di pezzi semplici (busto, testa, braccia, gambe) appesi a "snodi": ruotando gli snodi
// le braccia e le gambe si muovono come in una camminata. Ogni parte usa la tavolozza dei vestiti.
import * as THREE from 'three';

export interface VestitiBambino {
  pelle: string; capelli: string; maglia: string; calzoni: string; scarpe: string | null; // null = scalzo
  coppola?: string; // il cappellino, se c'è
}

/** Amerigo nel 1946: maglia lisa troppo grande, calzoni corti di un fratello che non ha, scarpe rotte. */
export const AMERIGO: VestitiBambino = {
  pelle: '#d9a888', capelli: '#2e2420', maglia: '#cfc4ad', calzoni: '#5b4a3a', scarpe: '#3d2f26', coppola: '#4a4440',
};

export class Bambino {
  readonly gruppo = new THREE.Group();
  private gambaS = new THREE.Group(); private gambaD = new THREE.Group();
  private braccioS = new THREE.Group(); private braccioD = new THREE.Group();
  private busto = new THREE.Group();
  private fase = 0;

  constructor(v: VestitiBambino) {
    const mat = (c: string) => new THREE.MeshLambertMaterial({ color: c });
    const pezzo = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, padre: THREE.Object3D) => {
      const mesh = new THREE.Mesh(g, m);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      padre.add(mesh);
      return mesh;
    };
    const box = (sx: number, sy: number, sz: number) => new THREE.BoxGeometry(sx, sy, sz);
    const pelle = mat(v.pelle), maglia = mat(v.maglia), calzoni = mat(v.calzoni);

    // le gambe: lo snodo è all'anca, la gamba pende verso il basso
    for (const [g, x] of [[this.gambaS, -0.085], [this.gambaD, 0.085]] as const) {
      g.position.set(x, 0.62, 0);
      this.gruppo.add(g);
      pezzo(box(0.12, 0.2, 0.13), calzoni, 0, -0.1, 0, g);              // il calzone
      pezzo(box(0.085, 0.38, 0.09), pelle, 0, -0.38, 0, g);             // la gamba nuda
      pezzo(box(0.11, 0.07, 0.19), v.scarpe ? mat(v.scarpe) : pelle, 0, -0.585, -0.03, g); // scarpa o piede (la punta verso -z, cioè in avanti)
    }
    // il busto, che si piega appena in avanti quando corre
    this.busto.position.y = 0.62;
    this.gruppo.add(this.busto);
    pezzo(box(0.32, 0.4, 0.19), maglia, 0, 0.2, 0, this.busto);
    pezzo(box(0.3, 0.1, 0.18), calzoni, 0, 0.0, 0, this.busto);          // la cintura dei calzoni
    // le braccia: snodo alla spalla
    for (const [g, x] of [[this.braccioS, -0.2], [this.braccioD, 0.2]] as const) {
      g.position.set(x, 0.38, 0);
      this.busto.add(g);
      pezzo(box(0.09, 0.22, 0.1), maglia, 0, -0.1, 0, g);               // la manica
      pezzo(box(0.07, 0.2, 0.075), pelle, 0, -0.3, 0, g);               // l'avambraccio
    }
    // la testa: un po' grande, come quella dei bambini; occhi scuri semplici
    const testa = new THREE.Group();
    testa.position.y = 0.47;
    this.busto.add(testa);
    pezzo(box(0.08, 0.06, 0.08), pelle, 0, 0.02, 0, testa);             // il collo
    pezzo(new THREE.IcosahedronGeometry(0.15, 1), pelle, 0, 0.17, 0, testa);
    pezzo(new THREE.IcosahedronGeometry(0.152, 1), mat(v.capelli), 0, 0.215, 0.025, testa).scale.set(1, 0.72, 1);
    const occhi = mat('#1d1715');
    pezzo(box(0.025, 0.03, 0.02), occhi, -0.05, 0.18, -0.14, testa);
    pezzo(box(0.025, 0.03, 0.02), occhi, 0.05, 0.18, -0.14, testa);
    if (v.coppola) {
      const c = mat(v.coppola);
      pezzo(new THREE.CylinderGeometry(0.16, 0.165, 0.07, 10), c, 0, 0.3, 0.01, testa);
      pezzo(box(0.2, 0.02, 0.1), c, 0, 0.275, -0.15, testa);              // la visiera
    }
    // la testa di tutti i personaggi guarda verso -z (nord) quando la rotazione è 0
  }

  /**
   * Anima la camminata. "velocita" in metri al secondo: da fermo il bambino respira appena,
   * camminando oscilla braccia e gambe, correndo si piega in avanti.
   */
  anima(dt: number, velocita: number): void {
    const ampiezza = Math.min(1, velocita / 3.8);
    this.fase += dt * (2.2 + velocita * 2.4);
    const s = Math.sin(this.fase) * 0.75 * ampiezza;
    this.gambaS.rotation.x = s;
    this.gambaD.rotation.x = -s;
    this.braccioS.rotation.x = -s * 0.8;
    this.braccioD.rotation.x = s * 0.8;
    this.busto.rotation.x = -0.12 * ampiezza;
    // su e giù a ogni passo (e un respiro leggero da fermo)
    this.busto.position.y = 0.62 + Math.abs(Math.cos(this.fase)) * 0.035 * ampiezza + Math.sin(performance.now() / 700) * 0.004;
  }
}
