// L'avvio del gioco: mette insieme motore, mondo, giocatore e menu, poi fa partire il ciclo dei fotogrammi.
// È il "direttore d'orchestra": non fa niente da solo, chiama gli altri moduli nell'ordine giusto.
import * as THREE from 'three';
import { Renderer } from './motore/Renderer';
import { Ciclo } from './motore/Ciclo';
import { Input } from './motore/Input';
import { MondoSolido } from './motore/Collisioni';
import { Camera3P } from './motore/Camera3P';
import { Misure } from './motore/Misure';
import { caricaImpostazioni } from './motore/Impostazioni';
import { Cielo, POMERIGGIO_NAPOLI } from './grafica/Cielo';
import { TEMPO } from './grafica/Materiali';
import { ZonaNapoli } from './mondo/zone/Napoli';
import { Giocatore } from './mondo/Giocatore';
import { Menu } from './ui/Menu';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const inizio = performance.now();
const MISURA = new URLSearchParams(location.search).has('misura'); // il giro automatico del QA

// ---- il motore ----
const canvas = $<HTMLCanvasElement>('gioco');
const renderer = new Renderer(canvas);
const scena = new THREE.Scene();
const imp = caricaImpostazioni();
const input = new Input(canvas);
const mondo = new MondoSolido();
const cam = new Camera3P(mondo);
const cielo = new Cielo(scena, POMERIGGIO_NAPOLI);
const misure = new Misure($('misure'));
renderer.quandoCambia((p) => {
  cielo.applica(p);
  cam.camera.far = p.lontananza;
  cam.camera.updateProjectionMatrix();
});
renderer.applica(imp.qualita);
$('misure').hidden = !imp.misure && !MISURA;

// ---- il mondo: Napoli, e Amerigo nel suo vicolo ----
const zona = new ZonaNapoli(scena, mondo);
const amerigo = new Giocatore(mondo);
scena.add(amerigo.corpo.gruppo);
const { x: px, z: pz, yaw: pyaw } = zona.partenza;
amerigo.mettiIn(px, pz, pyaw);
cam.yaw = pyaw;
zona.chunk.caricaSubito(px, pz, 1); // i 9 pezzi intorno alla partenza, dietro la schermata di caricamento
const tempoCaricamento = (performance.now() - inizio) / 1000;
$('caricamento').classList.add('via');
setTimeout(() => $('caricamento').remove(), 900);

// ---- il menu ----
const menu = new Menu(imp,
  () => input.cattura(),
  (q) => renderer.applica(q),
  (si) => { $('misure').hidden = !si; });
menu.apri();
// cliccando sul gioco si cattura il mouse; se il browser lo libera (Esc) si apre la pausa
canvas.addEventListener('click', () => { if (!menu.aperto) input.cattura(); });
document.addEventListener('pointerlockchange', () => {
  if (!document.pointerLockElement && !menu.aperto && !MISURA) menu.apri();
});

// ---- il nome del luogo, in alto: compare quando cambia, poi sfuma ----
let luogoAttuale = '', luogoT = 0;
function aggiornaLuogo(dt: number): void {
  luogoT -= dt;
  if (luogoT > 0) return;
  luogoT = 0.5; // basta controllare due volte al secondo
  const l = zona.luogo(amerigo.pos.x, amerigo.pos.z);
  if (l === luogoAttuale) return;
  luogoAttuale = l;
  const el = $('luogo');
  el.textContent = l;
  el.classList.remove('mostra');
  void el.offsetWidth; // fa ripartire l'animazione CSS
  el.classList.add('mostra');
}

// ---- il giro di misura del QA ----
let giroT = -1;
const GIRO = 60;
if (MISURA) { menu.chiudi(); giroT = 0; misure.azzera(); }

// ---- il ciclo ----
let primoPasso = true;
const ciclo = new Ciclo(
  (dt) => {
    if (primoPasso) {
      // le cose da fare una volta per fotogramma (non per ogni passo di logica)
      primoPasso = false;
      input.leggi();
      if (input.premuto('pausa') && !menu.aperto) { input.libera(); menu.apri(); }
      if (input.premuto('misure')) { $('misure').hidden = !$('misure').hidden; }
      cam.gira(input.guarda.dx, input.guarda.dy, imp.sensibilita, imp.inverti);
      if (giroT >= 0) { input.muovi.x = 0; input.muovi.y = 1; cam.yaw += Math.sin(giroT * 0.35) * 0.012; }
    }
    amerigo.aggiorna(dt, input, cam, !menu.aperto || giroT >= 0);
    TEMPO.value += dt;
  },
  (dt) => {
    const o = amerigo.occhi;
    cam.segui(o.x, o.y, o.z, dt);
    cielo.segui(amerigo.pos.x, amerigo.pos.z, cam.camera);
    zona.chunk.aggiorna(amerigo.pos.x, amerigo.pos.z);
    aggiornaLuogo(dt);
    renderer.gl.render(scena, cam.camera);
    misure.registra(dt, renderer.gl, zona.chunk.quanti, `caricamento ${tempoCaricamento.toFixed(2)} s`);
    input.fineFotogramma();
    primoPasso = true;

    if (giroT >= 0) {
      giroT += dt;
      if (giroT > GIRO) {
        giroT = -1;
        const dati = { qualita: imp.qualita, risoluzione: `${innerWidth}x${innerHeight}`, dpr: devicePixelRatio,
          secondi: GIRO, caricamentoSecondi: +tempoCaricamento.toFixed(2), ...misure.riassunto(),
          scheda: schedaVideo(renderer.gl) };
        fetch('/__misure', { method: 'POST', body: JSON.stringify(dati, null, 2) }).catch(() => {});
        $('misure').textContent = 'GIRO FINITO\n' + JSON.stringify(dati, null, 1);
      }
    }
  },
);
ciclo.avvia();

// solo durante lo sviluppo: un "manico" per le prove dalla console (non esiste nel gioco finito)
if (import.meta.env.DEV) Object.assign(window, { __gioco: { amerigo, cam, zona, scena, renderer } });

/** Il nome della scheda video, per sapere su cosa sono state fatte le misure. */
function schedaVideo(gl: THREE.WebGLRenderer): string {
  const c = gl.getContext();
  const ext = c.getExtension('WEBGL_debug_renderer_info');
  return ext ? String(c.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : 'sconosciuta';
}
