/* Errori. Se il gioco non riesce a partire si mostra un messaggio chiaro invece di uno schermo nero.
   Una volta partito (TRENO_PRONTO, in avvio.js) un errore non blocca più niente: un suono o una risorsa
   che non si carica, o un problema in un fotogramma, finiscono solo nella console e si continua a giocare. */
function oops(msg,tech){var o=document.getElementById('oops');if(!o||!o.hidden)return;document.getElementById('oopsMsg').textContent=msg;document.getElementById('oopsTech').textContent=tech||'';o.hidden=false;}
window.addEventListener('error',function(e){
  if(window.TRENO_PRONTO){console.warn('Errore (il gioco continua):',e.message||e);return;}
  oops('Si è verificato un errore. Prova a ricaricare la pagina, oppure aprila con Chrome o Edge aggiornati.','Dettaglio: '+(e.message||'risorsa non caricata'));});
window.addEventListener('unhandledrejection',function(e){
  if(window.TRENO_PRONTO){console.warn('Operazione non riuscita (il gioco continua):',e.reason&&e.reason.message||e.reason);e.preventDefault();return;}
  oops('Si è verificato un errore. Prova a ricaricare la pagina.','Dettaglio: '+(e.reason&&e.reason.message||e.reason));});
