// Le impostazioni del giocatore, salvate nel browser (localStorage) così restano tra una partita e l'altra.
// Se il browser non permette di salvare (navigazione privata), si usano i valori di partenza e basta.

export type Qualita = 'bassa' | 'media' | 'alta';

export interface Impostazioni {
  qualita: Qualita;
  sensibilita: number;   // moltiplicatore della velocità del mouse
  inverti: boolean;      // asse verticale invertito
  misure: boolean;       // mostra il riquadro con FPS e numeri del QA
}

const CHIAVE = 'treno-dei-bambini/impostazioni';
const PARTENZA: Impostazioni = { qualita: 'media', sensibilita: 1, inverti: false, misure: false };

export function caricaImpostazioni(): Impostazioni {
  try {
    const testo = localStorage.getItem(CHIAVE);
    if (testo) return { ...PARTENZA, ...JSON.parse(testo) };
  } catch { /* niente salvataggio disponibile: va bene così */ }
  return { ...PARTENZA };
}

export function salvaImpostazioni(i: Impostazioni): void {
  try { localStorage.setItem(CHIAVE, JSON.stringify(i)); } catch { /* idem */ }
}
