// Blocca la logica dei minigiochi (vincolo 1: niente cambi di regole).
// 1) Le regole scritte nel codice sono quelle dell'audit (docs/AUDIT.md §5).
// 2) Ogni file di minigioco ha un'impronta: se il file cambia, il test fallisce. Se il cambio era la
//    correzione di un bug (e non delle regole), si aggiorna con: node tests/esegui.js --aggiorna-impronte
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { GIOCO, leggi, carica, assert } = require('./aiuti');
const DIR = path.join(GIOCO, 'src', 'minigames');
const IMPRONTE = path.join(__dirname, 'impronte-minigiochi.json');

function files() {
  const out = [];
  for (const d of fs.readdirSync(DIR).sort()) for (const f of fs.readdirSync(path.join(DIR, d)).sort()) out.push(d + '/' + f);
  return out;
}
const impronta = rel => crypto.createHash('sha256').update(fs.readFileSync(path.join(DIR, rel), 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 16);
if (process.argv.includes('--aggiorna-impronte')) {
  const o = {}; for (const f of files()) o[f] = impronta(f);
  fs.writeFileSync(IMPRONTE, JSON.stringify(o, null, 2) + '\n');
  console.log('  impronte dei minigiochi riscritte');
}
const ha = (rel, re, cosa) => assert.ok(re.test(leggi('src/minigames/' + rel)), cosa + ' (' + rel + ')');

module.exports = [
  ['Pezze nel vento: 12 pezze, presa sotto quota 2,4 e a distanza² < 1,7', () => {
    ha('pezze/pezze.js', /n=n\|\|12;/, '12 pezze');
    ha('pezze/pezze.js', /if\(hh<2\.4&&dx\*dx\+dz\*dz<1\.7\)\{caught\+\+;/, 'regola della presa');
  }],
  ['Rimbalzi: 3 tiri; Tommasino batte chi fa 5 o meno', () => {
    ha('rimbalzi/rimbalzi.js', /throws=throws\|\|3;/, '3 tiri');
    assert.ok(/const best=await giocoRimbalzi\(tommy,3\);/.test(leggi('src/story/napoli.js')), 'Tommasino sfida a 3 tiri');
    assert.ok(/best>5\?/.test(leggi('src/story/napoli.js')), 'si vince con più di 5 rimbalzi');
  }],
  ['Parole: 6 coppie di parole (12 carte)', () => {
    const src = leggi('src/minigames/parole/parole.js');
    const m = src.match(/const PR=(\[\[.*?\]\]);/);
    assert.ok(m, 'elenco delle coppie');
    const PR = require('vm').runInNewContext(m[1]);
    assert.strictEqual(PR.length, 6);
    assert.deepStrictEqual([...PR[0]], ['Mammà', 'Mamma']);
  }],
  ['Tabelline: 6 domande', () => ha('tabelline/tabelline.js', /nq=nq\|\|6;/, '6 domande')],
  ['Violino: 28 note, finestra di ±0,18 s', () => {
    const V = carica(['src/minigames/violino/canzone.js']);
    assert.strictEqual(V.SONG.length, 28);
    assert.strictEqual(V.laneOf(62), 0); assert.strictEqual(V.laneOf(69), 1); assert.strictEqual(V.laneOf(74), 2);
    ha('violino/violino.js', /let best=null,bd=\.18;/, 'finestra di 0,18 s');
  }],
  ['Battaglia di neve: vince chi arriva per primo a 8', () => ha('neve/neve.js', /const GOAL=8;/, 'obiettivo 8')],
  ['Mazurka: 4 giri da 3, 4, 5 e 6 passi', () => {
    ha('mazurka/mazurka.js', /const ROUNDS=\[3,4,5,6\];/, 'giri');
    ha('mazurka/mazurka.js', /let tries=0,ok=false;/, 'tentativi per giro');
  }],
  ['Nessun minigioco ha un tempo limite o un conto alla rovescia', () => {
    for (const f of files()) {
      const t = fs.readFileSync(path.join(DIR, f), 'utf8');
      assert.ok(!/tempo scaduto|conto alla rovescia|countdown|timeLeft|tempoRimasto/i.test(t.replace(/\/\/.*|\/\*[\s\S]*?\*\//g, '')), f);
    }
    assert.ok(/async function g3Count\(\)\{await sleep\(900\);\}/.test(leggi('src/minigames/comune/g3.js')), 'la partenza è una pausa, non un conto');
  }],
  ['Le impronte dei file dei minigiochi non sono cambiate', () => {
    const attese = JSON.parse(fs.readFileSync(IMPRONTE, 'utf8'));
    assert.deepStrictEqual(Object.keys(attese).sort(), files(), 'file dei minigiochi aggiunti o tolti');
    for (const f of files()) assert.strictEqual(impronta(f), attese[f], 'il file ' + f + ' è cambiato: è cambiata la logica?');
  }],
];
