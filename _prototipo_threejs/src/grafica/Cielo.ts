// Il cielo, il sole e la nebbia: l'ora del giorno di tutta la zona.
// Il cielo è una grande sfera con uno shader a sfumatura (niente immagini da scaricare).
// Il sole è una luce direzionale che segue il giocatore, così una sola mappa delle ombre piccola basta per tutto.
import * as THREE from 'three';
import type { ProfiloQualita } from '../motore/Renderer';

export interface OraDelGiorno {
  zenit: string;      // il colore in alto
  orizzonte: string;  // il colore all'orizzonte (anche la nebbia)
  sole: string;       // colore della luce del sole
  forzaSole: number;
  cielo: string;      // luce "di riempimento" dal cielo
  terra: string;      // luce riflessa dal suolo
  forzaCielo: number;
  direzione: [number, number, number]; // da dove arriva il sole
}

/** Napoli, pomeriggio d'autunno: sole basso da ovest, aria polverosa. */
export const POMERIGGIO_NAPOLI: OraDelGiorno = {
  // nei vicoli stretti il sole arriva poco: la luce del cielo deve bastare a far leggere le pietre e i muri
  zenit: '#7f97ad', orizzonte: '#d8c6a8', sole: '#ffd2a0', forzaSole: 2.4,
  cielo: '#c9d0d6', terra: '#a58a6c', forzaCielo: 2.1, direzione: [-0.62, 0.5, 0.3],
};

export class Cielo {
  readonly sole: THREE.DirectionalLight;
  readonly ambiente: THREE.HemisphereLight;
  private cupola: THREE.Mesh;
  private dir = new THREE.Vector3();
  private lato = 42; // metà del lato del riquadro delle ombre, in metri

  constructor(private scena: THREE.Scene, ora: OraDelGiorno) {
    this.sole = new THREE.DirectionalLight(ora.sole, ora.forzaSole);
    this.sole.shadow.bias = -0.0004;
    this.sole.shadow.normalBias = 0.04;
    this.ambiente = new THREE.HemisphereLight(ora.cielo, ora.terra, ora.forzaCielo);
    scena.add(this.sole, this.sole.target, this.ambiente);
    this.dir.set(...ora.direzione).normalize();

    // la cupola del cielo: sfumatura dall'orizzonte allo zenit, più un alone caldo dalla parte del sole
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
      uniforms: {
        uZenit: { value: new THREE.Color(ora.zenit) },
        uOrizzonte: { value: new THREE.Color(ora.orizzonte) },
        uSole: { value: this.dir.clone() },
      },
      vertexShader: `varying vec3 vDir;
        void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position * 0.5, 1.0); }`,
      fragmentShader: `uniform vec3 uZenit; uniform vec3 uOrizzonte; uniform vec3 uSole; varying vec3 vDir;
        void main(){
          float h = clamp(vDir.y, 0.0, 1.0);
          vec3 c = mix(uOrizzonte, uZenit, pow(h, 0.55));
          float alone = pow(max(0.0, dot(vDir, uSole)), 6.0);
          c += vec3(0.32, 0.2, 0.08) * alone;
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    this.cupola = new THREE.Mesh(new THREE.SphereGeometry(500, 24, 12), mat);
    this.cupola.frustumCulled = false;
    this.cupola.renderOrder = -1;
    scena.add(this.cupola);
    scena.fog = new THREE.Fog(ora.orizzonte, 60, 520);
    scena.background = new THREE.Color(ora.orizzonte);
  }

  /** La qualità cambia ombre e nebbia. */
  applica(p: ProfiloQualita): void {
    this.sole.castShadow = p.ombre > 0;
    if (p.ombre > 0 && this.sole.shadow.mapSize.x !== p.ombre) {
      this.sole.shadow.mapSize.set(p.ombre, p.ombre);
      this.sole.shadow.map?.dispose();
      this.sole.shadow.map = null; // Three.js la ricrea della misura nuova
    }
    const c = this.sole.shadow.camera;
    c.left = -this.lato; c.right = this.lato; c.top = this.lato; c.bottom = -this.lato;
    c.near = 1; c.far = 220;
    c.updateProjectionMatrix();
    const f = this.scena.fog as THREE.Fog;
    f.near = p.nebbiaVicina;
    f.far = p.lontananza * 0.75;
  }

  /** Ogni fotogramma: il sole e la cupola seguono il giocatore. */
  segui(x: number, z: number, camera: THREE.Camera): void {
    // il centro delle ombre si sposta "a scatti" di un pixel della mappa: così i bordi delle ombre non tremolano
    const passo = (this.lato * 2) / Math.max(256, this.sole.shadow.mapSize.x);
    const sx = Math.round(x / passo) * passo, sz = Math.round(z / passo) * passo;
    this.sole.target.position.set(sx, 0, sz);
    this.sole.position.set(sx + this.dir.x * 120, this.dir.y * 120, sz + this.dir.z * 120);
    this.cupola.position.copy(camera.position);
  }
}
