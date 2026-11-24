"use strict";
/* ================= la storia come macchina a stati, e i salvataggi =================
   Qui non c'è grafica: solo dati. Così si prova con node (tests/storia.test.js).

   Stato della storia: { ordine, capitolo, fatti }.
   - Dal menu si può entrare in qualunque capitolo ("Scegli una scena", "Continua").
   - Poi si può andare solo al capitolo che viene subito dopo: nessuna scena parte due volte e
     nessuna viene saltata.
   - "fatti" sono i punti chiave già successi (capitoli iniziati e finiti, minigiochi conclusi):
     ognuno si segna una volta sola.

   Salvataggi in localStorage (si riprende dall'inizio del capitolo, con le statistiche di allora):
   - 'treno-save'          automatico, all'inizio di ogni capitolo;
   - 'treno-save-manuale'  dal menu di pausa.
   Formato: {v:2, capitolo, stats, fatti, quando}. I salvataggi delle versioni di prima (solo l'id del capitolo)
   si cancellano: erano rimasti dalle prove, e facevano trovare «Continua» a chi non aveva ancora giocato. */
const SALVA_CHIAVI={auto:'treno-save',manuale:'treno-save-manuale'};

function nuovaStoria(ordine){return {ordine:ordine.slice(),capitolo:null,fatti:[]};}
function puoEntrare(st,cap){
  if(st.ordine.indexOf(cap)<0)return false;
  if(st.capitolo===null)return true;
  return st.ordine.indexOf(cap)===st.ordine.indexOf(st.capitolo)+1;}
function entraCapitolo(st,cap){
  if(!puoEntrare(st,cap))throw new Error('Passaggio di capitolo non permesso: '+st.capitolo+' → '+cap);
  st.capitolo=cap;segnaFatto(st,'inizio:'+cap);return st;}
function segnaFatto(st,id){if(st.fatti.indexOf(id)>=0)return false;st.fatti.push(id);return true;}
function eFatto(st,id){return st.fatti.indexOf(id)>=0;}

function copiaStats(s){const o={};for(const k in s)o[k]=s[k];return o;}
function salvaPartita(store,tipo,ordine,dati){
  if(!dati||ordine.indexOf(dati.capitolo)<0)return false;
  try{store.setItem(SALVA_CHIAVI[tipo],JSON.stringify({v:2,capitolo:dati.capitolo,stats:copiaStats(dati.stats||{}),fatti:(dati.fatti||[]).slice(),quando:dati.quando||Date.now()}));return true;}
  catch(e){return false;}}
function leggiPartita(store,tipo,ordine){
  let s=null;try{s=store.getItem(SALVA_CHIAVI[tipo]);}catch(e){return null;}
  if(!s)return null;
  let d=null;
  if(s.charAt(0)==='{'){try{d=JSON.parse(s);}catch(e){return null;}}
  else{try{store.removeItem(SALVA_CHIAVI[tipo]);}catch(e){}return null;}   /* salvataggio della versione di prima: via */
  if(!d||ordine.indexOf(d.capitolo)<0)return null;
  if(d.stats!==null&&typeof d.stats!=='object')d.stats=null;
  if(!Array.isArray(d.fatti))d.fatti=[];
  return d;}
function ultimaPartita(store,ordine){
  const a=leggiPartita(store,'auto',ordine),m=leggiPartita(store,'manuale',ordine);
  if(!a)return m;if(!m)return a;return (m.quando||0)>(a.quando||0)?m:a;}
function cancellaPartite(store){for(const k in SALVA_CHIAVI){try{store.removeItem(SALVA_CHIAVI[k]);}catch(e){}}}
