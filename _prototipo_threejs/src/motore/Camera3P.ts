// La camera in terza persona: sta dietro le spalle di Amerigo, la si gira col mouse,
// e quando dietro c'è un muro si avvicina invece di attraversarlo.
import * as THREE from 'three';
import type { MondoSolido } from './Collisioni';

export class Camera3P {
  readonly camera: THREE.PerspectiveCamera;
  /** Angolo orizzontale (radianti): 0 = la camera guarda verso nord (-z). */
  yaw = 0;
  /** Angolo verticale: positivo = la camera sta più in alto e guarda giù. */
  pitch = 0.18;
  distanza = 4.3;          // distanza desiderata dalla testa
  private attuale = 4.3;   // distanza vera, accorciata dai muri
  private bersaglio = new THREE.Vector3();

  constructor(private mondo: MondoSolido) {
    this.camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 700);
    addEventListener('resize', () => {
      this.camera.aspect = innerWidth / innerHeight;
      this.camera.updateProjectionMatrix();
    });
  }

  /** Gira lo sguardo (dx, dy in pixel del mouse). */
  gira(dx: number, dy: number, sensibilita: number, inverti: boolean): void {
    this.yaw -= dx * 0.0024 * sensibilita;
    this.pitch += dy * 0.002 * sensibilita * (inverti ? -1 : 1);
    this.pitch = Math.max(-0.35, Math.min(1.1, this.pitch)); // né sotto i piedi né a picco dall'alto
  }

  /** Mette la camera al suo posto, guardando il punto (x, y, z) (la testa del personaggio). */
  segui(x: number, y: number, z: number, dt: number): void {
    // la testa, più un poco a destra: Amerigo sta leggermente a sinistra dello schermo, come nei giochi d'avventura
    const destraX = Math.cos(this.yaw) * 0.45, destraZ = -Math.sin(this.yaw) * 0.45;
    this.bersaglio.set(x + destraX, y, z + destraZ);
    // direzione dalla testa verso la camera
    const cp = Math.cos(this.pitch);
    const dx = Math.sin(this.yaw) * cp, dy = Math.sin(this.pitch), dz = Math.cos(this.yaw) * cp;
    // quanto spazio libero c'è dietro? Si tiene 0.3 m di margine dal muro
    const libero = this.mondo.raggio(this.bersaglio.x, this.bersaglio.y, this.bersaglio.z, dx, dy, dz, this.distanza + 0.3) - 0.3;
    const voluta = Math.max(0.6, Math.min(this.distanza, libero));
    // verso il muro ci si avvicina subito (per non vederci attraverso), allontanandosi si torna piano
    this.attuale = voluta < this.attuale ? voluta : this.attuale + (voluta - this.attuale) * Math.min(1, dt * 3);
    this.camera.position.set(
      this.bersaglio.x + dx * this.attuale,
      this.bersaglio.y + dy * this.attuale,
      this.bersaglio.z + dz * this.attuale,
    );
    this.camera.lookAt(this.bersaglio);
  }
}
