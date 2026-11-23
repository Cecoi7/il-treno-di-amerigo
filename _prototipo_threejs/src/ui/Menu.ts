// Il menu principale e le impostazioni (sono pannelli HTML sopra il canvas: leggeri e facili da leggere).
// Lo stesso menu fa da "pausa" quando si preme Esc durante il gioco.
import type { Impostazioni, Qualita } from '../motore/Impostazioni';
import { salvaImpostazioni } from '../motore/Impostazioni';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

export class Menu {
  aperto = true;
  private iniziato = false;

  constructor(
    private imp: Impostazioni,
    private quandoGioca: () => void,           // il giocatore ha cliccato "Gioca" / "Riprendi"
    private quandoCambiaQualita: (q: Qualita) => void,
    private quandoCambiaMisure: (si: boolean) => void,
  ) {
    $('mGioca').onclick = () => this.chiudi();
    $('mImpostazioni').onclick = () => this.mostra('impostazioni');
    $('sChiudi').onclick = () => this.mostra('menu');
    document.querySelectorAll<HTMLButtonElement>('#sQualita button').forEach((b) => {
      b.onclick = () => {
        this.imp.qualita = b.dataset.q as Qualita;
        salvaImpostazioni(this.imp);
        this.segnaQualita();
        this.quandoCambiaQualita(this.imp.qualita);
      };
    });
    const mouse = $<HTMLInputElement>('sMouse'), inv = $<HTMLInputElement>('sInverti'), mis = $<HTMLInputElement>('sMisure');
    mouse.value = String(imp.sensibilita);
    inv.checked = imp.inverti;
    mis.checked = imp.misure;
    mouse.oninput = () => { imp.sensibilita = +mouse.value; salvaImpostazioni(imp); };
    inv.onchange = () => { imp.inverti = inv.checked; salvaImpostazioni(imp); };
    mis.onchange = () => { imp.misure = mis.checked; salvaImpostazioni(imp); this.quandoCambiaMisure(mis.checked); };
    this.segnaQualita();
  }

  private segnaQualita(): void {
    document.querySelectorAll<HTMLButtonElement>('#sQualita button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.q === this.imp.qualita)));
  }

  private mostra(quale: 'menu' | 'impostazioni'): void {
    $('menu').hidden = quale !== 'menu';
    $('impostazioni').hidden = quale !== 'impostazioni';
  }

  apri(): void {
    this.aperto = true;
    $('mGioca').textContent = this.iniziato ? 'Riprendi' : 'Gioca';
    this.mostra('menu');
    $('aiuto').hidden = true;
  }

  chiudi(): void {
    this.aperto = false;
    $('menu').hidden = true;
    $('impostazioni').hidden = true;
    if (!this.iniziato) { this.iniziato = true; $('aiuto').hidden = false; setTimeout(() => ($('aiuto').hidden = true), 9000); }
    this.quandoGioca();
  }
}
