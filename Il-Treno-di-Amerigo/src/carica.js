/* L'unico elenco degli script del gioco, nell'ordine in cui vanno eseguiti.
   index.html e demo.html caricano solo questo file. document.write fa partire gli script uno dopo
   l'altro, in ordine, e funziona anche aprendo il gioco da file:// (come fa l'exe).
   L'ordine conta: ogni file usa funzioni e variabili globali definite negli altri. */
var TRENO_SCRIPT = [
  'src/lib/three.min.js',
  'data/testi.js',
  'data/scene.js',
  'src/rendering/motore.js',
  'src/world/citta.js',
  'src/characters/personaggi.js',
  'src/core/gioco.js',
  'src/world/napoli.js',
  'src/world/viaggio.js',
  'src/world/modena.js',
  'src/ui/titolo.js',
  'src/minigames/violino/canzone.js',
  'src/story/guerra.js',
  'src/story/napoli.js',
  'src/story/treno.js',
  'src/story/modena.js',
  'src/story/natale.js',
  'src/story/finale.js',
  'src/ui/trailer.js',
  'src/audio/suoni.js',
  'src/minigames/comune/g3.js',
  'src/minigames/pezze/pezze.js',
  'src/minigames/slittino/collina.js',
  'src/minigames/slittino/slittino.js',
  'src/minigames/neve/neve.js',
  'src/world/animazioni.js',
  'src/ui/trailer-demo.js',
  'src/minigames/comune/g3-scritte.js',
  'src/minigames/rimbalzi/rimbalzi.js',
  'src/minigames/parole/parole.js',
  'src/minigames/tabelline/tabelline.js',
  'src/minigames/violino/violino.js',
  'src/minigames/mazurka/mazurka.js',
  'src/story/regia.js',
  'src/core/storia.js',
  'src/ui/opzioni.js',
  'src/core/avvio.js'
];
for (var i = 0; i < TRENO_SCRIPT.length; i++) document.write('<script src="' + TRENO_SCRIPT[i] + '"><\/script>');
