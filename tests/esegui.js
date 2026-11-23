// Esegue tutti i test: node tests/esegui.js
// Nessuna libreria: solo node. Ogni file *.test.js esporta una lista di [nome, funzione].
// Con --aggiorna-impronte si riscrivono le impronte dei minigiochi (solo dopo aver corretto un BUG
// di un minigioco, mai per cambiarne le regole: vedi CLAUDE.md, vincolo 1).
const fs = require('fs'), path = require('path');
const QUI = __dirname;
let ok = 0, ko = 0;
for (const f of fs.readdirSync(QUI).filter(f => f.endsWith('.test.js')).sort()) {
  const casi = require(path.join(QUI, f));
  for (const [nome, fn] of casi) {
    try { fn(); ok++; console.log('  ok   ' + f.replace('.test.js', '') + ' · ' + nome); }
    catch (e) { ko++; console.log('  NO   ' + f.replace('.test.js', '') + ' · ' + nome + '\n       ' + e.message); }
  }
}
console.log('\n' + ok + ' test passati, ' + ko + ' falliti');
process.exit(ko ? 1 : 0);
