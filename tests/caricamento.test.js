// Il gioco si carica: tutti i file dell'elenco esistono, si leggono senza errori di sintassi e
// nessun nome globale è dichiarato due volte in file diversi (con gli script classici un nome doppio
// blocca un file intero, e il gioco non parte).
const fs = require('fs'), path = require('path'), vm = require('vm');
const { GIOCO, leggi, assert } = require('./aiuti');
const LISTA = vm.runInNewContext(leggi('src/carica.js').replace(/for \(var i[\s\S]*$/, '') + ';TRENO_SCRIPT');

// i nomi dichiarati al primo livello di un file (fuori da ogni graffa)
function nomiPrimoLivello(src) {
  const out = []; let d = 0, i = 0, q = null;
  while (i < src.length) {
    const c = src[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = null; i++; continue; }
    if (c === '/' && src[i + 1] === '/') { i = src.indexOf('\n', i); if (i < 0) break; continue; }
    if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i) + 2; continue; }
    if (c === '"' || c === "'" || c === '`') { q = c; i++; continue; }
    if (c === '{' || c === '(' || c === '[') d++; else if (c === '}' || c === ')' || c === ']') d--;
    else if (d === 0 && /[a-z]/.test(c) && (i === 0 || /[\s;}]/.test(src[i - 1]))) {
      const m = /^(?:const|let|class|(?:async\s+)?function)\s+([A-Za-z_$][\w$]*)/.exec(src.slice(i, i + 80));
      if (m) {
        out.push(m[1]);
        // const a=..,b=..: anche gli altri nomi dopo una virgola al primo livello
        if (/^(const|let)/.test(m[0])) {
          let j = i + m[0].length, dd = 0, qq = null;
          for (; j < src.length; j++) {
            const ch = src[j];
            if (qq) { if (ch === '\\') j++; else if (ch === qq) qq = null; continue; }
            if (ch === '"' || ch === "'" || ch === '`') { qq = ch; continue; }
            if ('{([' .includes(ch)) dd++; else if ('})]'.includes(ch)) dd--;
            else if (dd === 0 && (ch === ';' || ch === '\n')) break;
            else if (dd === 0 && ch === ',') { const n = /^\s*([A-Za-z_$][\w$]*)\s*=/.exec(src.slice(j + 1, j + 60)); if (n) out.push(n[1]); }
          }
        }
        i += m[0].length; continue;
      }
    }
    i++;
  }
  return out;
}

module.exports = [
  ['tutti i file dell\'elenco esistono', () => {
    for (const f of LISTA) assert.ok(fs.existsSync(path.join(GIOCO, f)), f);
  }],
  ['nessun errore di sintassi', () => {
    for (const f of LISTA) if (!f.endsWith('three.min.js')) new vm.Script(leggi(f), { filename: f });
  }],
  ['nessun nome globale dichiarato in due file', () => {
    const visto = new Map(), doppi = [];
    for (const f of LISTA) {
      if (f.endsWith('three.min.js')) continue;
      for (const n of new Set(nomiPrimoLivello(leggi(f)))) { if (visto.has(n)) doppi.push(n + ' (' + visto.get(n) + ' e ' + f + ')'); else visto.set(n, f); }
    }
    assert.deepStrictEqual(doppi, []);
  }],
  ['index.html e demo.html caricano l\'elenco unico', () => {
    for (const h of ['index.html', 'demo.html']) {
      const t = leggi(h);
      assert.ok(t.includes('<script src="src/carica.js"></script>'), h);
      assert.ok(!/<script src="js\//.test(t), h + ': percorsi vecchi');
    }
  }],
];
