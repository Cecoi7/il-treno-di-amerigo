// Amerigo controllato dal giocatore: legge i comandi, si muove, non attraversa i muri, segue il terreno.
// Il movimento è relativo alla camera: "avanti" è dove guarda la camera, come in tutti i giochi in terza persona.
import * as THREE from 'three';
import { Bambino, AMERIGO } from '../grafica/Generatori/Bambino';
import type { Input } from '../motore/Input';
import type { Camera3P } from '../motore/Camera3P';
import type { MondoSolido } from '../motore/Collisioni';

const VELOCITA = 3.9;        // metri al secondo: un bambino che cammina svelto
const VELOCITA_PIANO = 1.7;  // con Shift: passo lento, per guardarsi intorno
const RAGGIO = 0.28;         // quanto è "largo" Amerigo per le collisioni
const ALTEZZA_OCCHI = 1.15;  // dove punta la camera

export class Giocatore {
  readonly corpo = new Bambino(AMERIGO);
  readonly pos = new THREE.Vector3();
  private vel = new THREE.Vector2();   // velocità orizzontale attuale (x, z)
  private direzione = 0;               // dove guarda il corpo (radianti)

  constructor(private mondo: MondoSolido) {}

  mettiIn(x: number, z: number, yaw: number): void {
    this.pos.set(x, this.mondo.terreno(x, z), z);
    this.direzione = yaw;
    this.vel.set(0, 0);
    this.aggiornaModello(0);
  }

  /** Un passo di logica (dt in secondi). */
  aggiorna(dt: number, input: Input, cam: Camera3P, puoMuoversi: boolean): void {
    // la direzione voluta, girata secondo la camera
    const mx = puoMuoversi ? input.muovi.x : 0, my = puoMuoversi ? input.muovi.y : 0;
    const s = Math.sin(cam.yaw), c = Math.cos(cam.yaw);
    const avantiX = -s, avantiZ = -c, destraX = c, destraZ = -s;
    const max = input.lento ? VELOCITA_PIANO : VELOCITA;
    const vx = (avantiX * my + destraX * mx) * max, vz = (avantiZ * my + destraZ * mx) * max;
    // accelera e frena in modo morbido: non si parte e non ci si ferma di colpo
    const k = 1 - Math.exp(-dt * (mx || my ? 10 : 14));
    this.vel.x += (vx - this.vel.x) * k;
    this.vel.y += (vz - this.vel.y) * k;

    this.pos.x += this.vel.x * dt;
    this.pos.z += this.vel.y * dt;
    this.mondo.spingiFuori(this.pos, RAGGIO);
    // i piedi seguono il terreno (con una piccola morbidezza sui gradini)
    const suolo = this.mondo.terreno(this.pos.x, this.pos.z);
    this.pos.y += (suolo - this.pos.y) * Math.min(1, dt * 18);

    // il corpo si gira piano verso dove sta andando
    const v = this.vel.length();
    if (v > 0.2) {
      const voluta = Math.atan2(-this.vel.x, -this.vel.y);
      let d = voluta - this.direzione;
      d = Math.atan2(Math.sin(d), Math.cos(d)); // la via più corta per girarsi
      this.direzione += d * Math.min(1, dt * 10);
    }
    this.aggiornaModello(dt);
  }

  private aggiornaModello(dt: number): void {
    this.corpo.gruppo.position.copy(this.pos);
    this.corpo.gruppo.rotation.y = this.direzione;
    this.corpo.anima(dt, this.vel.length());
  }

  /** Il punto che la camera guarda: la testa di Amerigo. */
  get occhi(): THREE.Vector3 {
    return new THREE.Vector3(this.pos.x, this.pos.y + ALTEZZA_OCCHI, this.pos.z);
  }
}
