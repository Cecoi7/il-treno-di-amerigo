"use strict";
/* ================= flusso ================= */
const CH={guerra:chGuerra,napoli:chNapoli,treno:chTreno,modena:chModena,natale:chNatale};
// il gioco si ferma alla fine dell'inverno: niente spoiler, il resto lo racconta il libro
// DEMO=true: solo il primo capitolo, fino alla partenza del treno
const DEMO=!!window.TRENO_DEMO;   // demo.html mette TRENO_DEMO=true: solo il primo capitolo
const SEQ=DEMO?['guerra','napoli']:['guerra','napoli','treno','modena','natale'];
async function demoEnd(){$('#hud').hidden=true;$('#topbtns').hidden=true;hudFn=null;curChapter='finale';
  const tk=TOKEN;await trailerDemoFinale();if(tk===TOKEN)toTitle();}
/* SCENES: in data/scene.js */
// la storia passa da un capitolo al seguente solo così (src/core/storia.js): niente scene doppie o saltate
const ORDINE=SEQ.concat(['finale']);
let ST=nuovaStoria(ORDINE),STATS_CAP={};
async function runFrom(id){const tk=TOKEN;let i=id==='finale'?SEQ.length:Math.max(0,SEQ.indexOf(id));
  ST=nuovaStoria(ORDINE);
  await fade(true);if(tk!==TOKEN)return;
  for(;i<SEQ.length;i++){entraCapitolo(ST,SEQ[i]);curChapter=SEQ[i];waiters.length=0;STATS_CAP=copiaStats(STATS);saveAt(SEQ[i]);
    await CH[SEQ[i]]();if(tk!==TOKEN)return;segnaFatto(ST,'fine:'+SEQ[i]);}
  if(DEMO){await demoEnd();return;}
  entraCapitolo(ST,'finale');curChapter='finale';waiters.length=0;STATS_CAP=copiaStats(STATS);saveAt('finale');await finale();saveAt(null);}
// salvataggio automatico all'inizio di ogni capitolo, manuale dalla pausa; sul titolo compare "Continua"
function saveAt(id){if(DEMO)return;if(id)salvaPartita(localStorage,'auto',ORDINE,{capitolo:id,stats:STATS_CAP,fatti:ST.fatti});else cancellaPartite(localStorage);refreshCont();}
function salvaManuale(){if(DEMO||!curChapter)return;
  const ok=salvaPartita(localStorage,'manuale',ORDINE,{capitolo:curChapter,stats:STATS_CAP,fatti:ST.fatti});
  const sc=SCENES.find(x=>x.id===curChapter);
  toast(ok?'Partita salvata · riprenderai da «'+sc.t.replace(/^[^·]*·\s*/,'')+'»':'Non riesco a salvare su questo computer');refreshCont();}
function savedGame(){if(DEMO)return null;return ultimaPartita(localStorage,ORDINE);}
function savedAt(){const s=savedGame();return s?s.capitolo:null;}
/* sul tabellone delle partenze la riga in evidenza è quella da cui si riparte: Continua se c'è un salvataggio, se no Inizia */
function refreshCont(){const s=savedAt(),b=$('#mCont');b.hidden=!s;if(s){const sc=SCENES.find(x=>x.id===s);b.textContent='Continua';b.dataset.nota=sc.t.replace(/^[^·]*·\s*/,'');b.classList.add('big');$('#mStart').classList.remove('big');}else{b.classList.remove('big');$('#mStart').classList.add('big');}}
function startFrom(id,stats){audioInit();hideSplash();TOKEN++;resetRun();resetStats();if(stats)Object.assign(STATS,stats);$('#menu').hidden=true;playing=true;$('#touch').hidden=!isTouch;runFrom(id);}
function resetRun(){dq=Promise.resolve();fading=false;clearInterval(D.timer);D.typing=false;D.resolve=null;D.choices=null;D.open=false;dlg.hidden=true;cardRes=null;$('#card').hidden=true;$('#pause').hidden=true;$('#mini').hidden=true;miniOn=false;MG=null;interacting=false;locked=0;clearInterval(ringTimer);waiters.length=0;cineOff();stopAmb();shake=0;lastHud='';curChapter=null;poemSkip=null;$('#poem').hidden=true;$('#credits').hidden=true;
  /* un minigioco 3D interrotto (titolo, ricomincia) non deve restare acceso nella partita dopo */
  G3=null;{const gh=$('#g3hud');if(gh)gh.hidden=true;}if(G3FP!==null){fp=G3FP;G3FP=null;fpPitch=0;camSnap=true;}
  for(const k in K)K[k]=false;}
function toTitle(){hideSplash();TOKEN++;resetRun();playing=false;hudFn=null;$('#hud').hidden=true;$('#topbtns').hidden=true;$('#prompt').hidden=true;$('#touch').hidden=true;buildTitle();$('#menu').hidden=false;showPanel('mMain');refreshCont();$('#fade').classList.remove('on');}
function togglePause(){const p=$('#pause');p.hidden=!p.hidden;$('#pSave').hidden=DEMO;if(!p.hidden&&!isTouch)$('#pResume').focus();}
function toggleMute(){muted=!muted;$('#bMusic').textContent='Audio: '+(muted?'no':'sì');applicaAudio();}
$('#bMusic').onclick=toggleMute;$('#bView').onclick=e=>{toggleFP();e.currentTarget.blur();};$('#bMenu').onclick=togglePause;
$('#pSave').onclick=salvaManuale;
/* ricomincia il capitolo in corso, con le statistiche di quando era iniziato */
$('#pResume').onclick=togglePause;$('#pRestart').onclick=()=>{const c=curChapter||savedAt()||SEQ[0],s=copiaStats(STATS_CAP);TOKEN++;resetRun();resetStats();Object.assign(STATS,s);runFrom(c);};
$('#pTitle').onclick=toTitle;
// impostazioni grafiche, dal titolo o dalla pausa
function setQual(k){QK=k;DYN=1;try{localStorage.setItem('treno-qual2',k);}catch(e){}document.querySelectorAll('[data-q]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.q===k)));applyQuality();}
function openSettings(){$('#settings').hidden=false;disegnaOpzioni();$('#sFps').checked=fpsOn;$('#sGuide').checked=guideOn;setQual(QK);$('#sClose').focus();}
document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>setQual(b.dataset.q));
$('#sFps').onchange=e=>{fpsOn=e.target.checked;$('#fps').hidden=!fpsOn;try{localStorage.setItem('treno-fps',fpsOn?'1':'0');}catch(x){}};
$('#sGuide').onchange=e=>{guideOn=e.target.checked;try{localStorage.setItem('treno-guide',guideOn?'1':'0');}catch(x){}};
$('#sClose').onclick=()=>{$('#settings').hidden=true;};$('#mSet').onclick=openSettings;$('#pSet').onclick=openSettings;
$('#mCont').onclick=()=>{const s=savedGame();if(s)startFrom(s.capitolo,s.stats);};
/* nel menu le frecce (e la croce del controller) passano da una voce all'altra */
addEventListener('keydown',e=>{if($('#menu').hidden||$('#mMain').hidden||!$('#settings').hidden)return;
  /* il tasto A del controller arriva come Spazio "finto": preme la voce scelta */
  if(!e.isTrusted&&(e.code==='Space'||e.code==='Enter')&&document.activeElement&&document.activeElement.classList.contains('voce')){document.activeElement.click();return;}
  if(e.code!=='ArrowDown'&&e.code!=='ArrowUp')return;
  const vs=[...document.querySelectorAll('#mMain .voce')].filter(b=>!b.hidden&&b.offsetParent);if(!vs.length)return;e.preventDefault();
  let i=vs.indexOf(document.activeElement);i=i<0?(e.code==='ArrowDown'?0:vs.length-1):(i+(e.code==='ArrowDown'?1:-1)+vs.length)%vs.length;vs[i].focus();});
function showPanel(id){for(const p of ['mMain','mScenesP','mHelpP'])$('#'+p).hidden=p!==id;}
function setMode(m){
}

document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>showPanel('mMain'));
// prima di partire il biglietto viene timbrato
let avviando=false;   /* un doppio clic su Inizia non deve far partire due partite */
$('#mStart').onclick=()=>{if(avviando)return;avviando=true;setTimeout(()=>{avviando=false;},1500);audioInit();const t=$('.tk');t.classList.remove('stamped');void t.offsetWidth;t.classList.add('stamped');noise(.14,260,.2,'lowpass');tone(90,.12,'sine',.12);setTimeout(()=>startFrom(SEQ[0]),800);};
// il titolo lettera per lettera e la mappa con il trenino che non si ferma mai
{let i=0;const h=$('#menu h1');for(const node of [...h.childNodes])if(node.nodeType===3){const f=document.createDocumentFragment();for(const ch of node.textContent){const s=document.createElement('span');s.className='ch';s.style.setProperty('--i',i++);s.textContent=ch===' '?' ':ch;f.appendChild(s);}h.replaceChild(f,node);}}
journey($('#mmap'),JSTOPS,0,{loop:true,delay:1.2,dur:3.2});
if(DEMO){$('#mScenes').hidden=true;$('#menu h1').insertAdjacentHTML('afterend','<p class="credit" style="letter-spacing:.2em">VERSIONE DEMO · SOLO IL PRIMO CAPITOLO</p>');document.title+=' · Demo';}
$('#mScenes').onclick=()=>{audioInit();showPanel('mScenesP');};$('#mHelp').onclick=()=>showPanel('mHelpP');
$('#sceneList').innerHTML=SCENES.map(s=>'<button type="button" class="scene" data-scene="'+s.id+'"><span>'+s.t+'<small>'+s.y+'</small></span><span class="tags">'+s.tags.map(t=>'<i class="'+t+'">'+(t==='gioco'?'INVENTATA':t.toUpperCase())+'</i>').join('')+'</span></button>').join('');
document.querySelectorAll('[data-scene]').forEach(b=>b.onclick=()=>startFrom(b.dataset.scene));
setMode(MODE);refreshCont();requestAnimationFrame(loop);trailer();
window.TRENO_PRONTO=true;   /* da qui in poi un errore non blocca più il gioco (src/core/errori.js) */   // appena aperto: prima il trailer, poi la copertina
window.__dbg=()=>({act:actors.filter(a=>a.name||(a.chicken&&!a.caught)).map(a=>[a.name||'hen',+a.x.toFixed(1),+a.z.toFixed(1)]),n:interacts.length,locked,interacting,cine:cineMode,mini:miniOn,P:P&&[+P.x.toFixed(2),+P.z.toFixed(2)],it:interacts.map(i=>[i.label,+i.x.toFixed(1),+i.z.toFixed(1),i.active()]),cm:canMove(),D:D.open,hud:$('#objs').textContent});
