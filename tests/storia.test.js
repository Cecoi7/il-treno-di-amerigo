// La macchina a stati della storia e i salvataggi (src/core/storia.js)
const { carica, memoria, assert } = require('./aiuti');
const S = carica(['src/core/storia.js']);
const ORD = ['guerra', 'napoli', 'treno', 'modena', 'natale', 'finale'];

module.exports = [
  ['si entra nel primo capitolo da qualunque punto del menu', () => {
    for (const c of ORD) { const st = S.nuovaStoria(ORD); S.entraCapitolo(st, c); assert.strictEqual(st.capitolo, c); }
  }],
  ['i capitoli vanno solo avanti, uno alla volta', () => {
    const st = S.nuovaStoria(ORD);
    for (const c of ORD) S.entraCapitolo(st, c);
    assert.deepStrictEqual([...st.fatti], ORD.map(c => 'inizio:' + c));
  }],
  ['nessun capitolo parte due volte', () => {
    const st = S.nuovaStoria(ORD); S.entraCapitolo(st, 'napoli');
    assert.throws(() => S.entraCapitolo(st, 'napoli'));
  }],
  ['nessun capitolo viene saltato o rifatto all\'indietro', () => {
    const st = S.nuovaStoria(ORD); S.entraCapitolo(st, 'guerra');
    assert.throws(() => S.entraCapitolo(st, 'treno'));
    S.entraCapitolo(st, 'napoli');
    assert.throws(() => S.entraCapitolo(st, 'guerra'));
  }],
  ['un capitolo che non esiste non si apre', () => {
    const st = S.nuovaStoria(ORD); assert.throws(() => S.entraCapitolo(st, 'roma'));
  }],
  ['un punto chiave si segna una volta sola', () => {
    const st = S.nuovaStoria(ORD);
    assert.strictEqual(S.segnaFatto(st, 'gioco:rimbalzi'), true);
    assert.strictEqual(S.segnaFatto(st, 'gioco:rimbalzi'), false);
    assert.strictEqual(S.eFatto(st, 'gioco:rimbalzi'), true);
    assert.strictEqual(st.fatti.length, 1);
  }],
  ['salvataggio e caricamento: capitolo, statistiche, punti chiave', () => {
    const m = memoria();
    assert.ok(S.salvaPartita(m, 'auto', ORD, { capitolo: 'modena', stats: { pezze: 5, cappotto: 'tenuto' }, fatti: ['inizio:modena'], quando: 10 }));
    const p = S.leggiPartita(m, 'auto', ORD);
    assert.strictEqual(p.capitolo, 'modena');
    assert.deepStrictEqual(Object.assign({}, p.stats), { pezze: 5, cappotto: 'tenuto' });
    assert.deepStrictEqual([...p.fatti], ['inizio:modena']);
  }],
  ['le statistiche salvate sono una copia, non si modificano dopo', () => {
    const m = memoria(), stats = { pezze: 1 };
    S.salvaPartita(m, 'auto', ORD, { capitolo: 'napoli', stats });
    stats.pezze = 99;
    assert.strictEqual(S.leggiPartita(m, 'auto', ORD).stats.pezze, 1);
  }],
  ['si riprende dal salvataggio più recente tra automatico e manuale', () => {
    const m = memoria();
    S.salvaPartita(m, 'auto', ORD, { capitolo: 'treno', quando: 100 });
    S.salvaPartita(m, 'manuale', ORD, { capitolo: 'napoli', quando: 50 });
    assert.strictEqual(S.ultimaPartita(m, ORD).capitolo, 'treno');
    S.salvaPartita(m, 'manuale', ORD, { capitolo: 'modena', quando: 200 });
    assert.strictEqual(S.ultimaPartita(m, ORD).capitolo, 'modena');
  }],
  ['si legge ancora il salvataggio della versione di prima (solo il capitolo)', () => {
    const m = memoria(); m.setItem('treno-save', 'natale');
    const p = S.leggiPartita(m, 'auto', ORD);
    assert.strictEqual(p.capitolo, 'natale'); assert.strictEqual(p.stats, null);
  }],
  ['un salvataggio rovinato o sconosciuto non blocca niente', () => {
    const m = memoria();
    m.setItem('treno-save', '{rotto'); assert.strictEqual(S.leggiPartita(m, 'auto', ORD), null);
    m.setItem('treno-save', 'roma'); assert.strictEqual(S.leggiPartita(m, 'auto', ORD), null);
    assert.strictEqual(S.salvaPartita(m, 'auto', ORD, { capitolo: 'roma' }), false);
    const rotta = { getItem() { throw new Error('vietato'); }, setItem() { throw new Error('pieno'); }, removeItem() { throw new Error('x'); } };
    assert.strictEqual(S.leggiPartita(rotta, 'auto', ORD), null);
    assert.strictEqual(S.salvaPartita(rotta, 'auto', ORD, { capitolo: 'napoli' }), false);
    S.cancellaPartite(rotta);
  }],
  ['alla fine del gioco i salvataggi si cancellano', () => {
    const m = memoria();
    S.salvaPartita(m, 'auto', ORD, { capitolo: 'finale' }); S.salvaPartita(m, 'manuale', ORD, { capitolo: 'natale' });
    S.cancellaPartite(m);
    assert.strictEqual(S.ultimaPartita(m, ORD), null);
  }],
];
