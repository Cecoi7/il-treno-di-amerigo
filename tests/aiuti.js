// Aiuti comuni ai test: caricare i file del gioco in una sandbox di node.
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const GIOCO = path.join(__dirname, '..', 'Il-Treno-di-Amerigo');
const leggi = rel => fs.readFileSync(path.join(GIOCO, rel), 'utf8');
// esegue dei file del gioco in un contesto nuovo; const/let di primo livello diventano visibili come globali
function carica(files, extra) {
  const ctx = Object.assign({ console }, extra || {});
  vm.createContext(ctx);
  const src = files.map(leggi).join('\n;\n').replace(/^"use strict";/gm, '');
  const nomi = [...src.matchAll(/^(?:const|let|function|async function)\s+([A-Za-z_$][\w$]*)/gm)].map(m => m[1]);
  vm.runInContext(src + '\n;globalThis.__esporta={' + [...new Set(nomi)].map(n => n + ':typeof ' + n + "!=='undefined'?" + n + ':undefined').join(',') + '};', ctx);
  return ctx.__esporta;
}
// un localStorage finto
function memoria() {
  const m = new Map();
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), _m: m };
}
module.exports = { GIOCO, leggi, carica, memoria, assert };
