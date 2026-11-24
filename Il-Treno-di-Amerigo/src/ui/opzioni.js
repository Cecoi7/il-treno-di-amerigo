"use strict";
/* ================= opzioni del giocatore =================
   Grafica (oltre al preset): risoluzione, limite dei fotogrammi, effetto foto d'epoca, grana.
   Audio: volume generale, musica, ambienti (mare, mercato, treno...), effetti.
   Controlli: sensibilità del mouse, asse verticale invertito, tasti, controller.
   Tutto si salva nel browser ('treno-opzioni') e vale subito. Il preset di qualità resta in 'treno-qual2'. */
const OPZ_BASE={scala:'auto',fpsMax:0,foto:100,grana:0,
  vol:{generale:100,musica:100,ambiente:100,effetti:100},
  sens:100,invY:false,
  tasti:{avanti:'KeyW',indietro:'KeyS',sinistra:'KeyA',destra:'KeyD',interagisci:'KeyE',vista:'KeyV',muto:'KeyM'}};
const OPZ=JSON.parse(JSON.stringify(OPZ_BASE));
(function(){try{const s=JSON.parse(localStorage.getItem('treno-opzioni')||'null');if(s&&typeof s==='object'){
  for(const k of ['scala','fpsMax','foto','grana','sens','invY'])if(k in s)OPZ[k]=s[k];
  if(s.vol)for(const k in OPZ.vol)if(typeof s.vol[k]==='number')OPZ.vol[k]=s.vol[k];
  if(s.tasti)for(const k in OPZ.tasti)if(typeof s.tasti[k]==='string')OPZ.tasti[k]=s.tasti[k];}}catch(e){}})();
function salvaOpzioni(){try{localStorage.setItem('treno-opzioni',JSON.stringify(OPZ));}catch(e){}}
const volDi=k=>Math.max(0,Math.min(1,OPZ.vol.generale/100*OPZ.vol[k]/100));

/* --- grafica --- */
function applicaGrafica(){const u=POST.fin.uniforms;u.uFoto.value=OPZ.foto/100;u.uGrain.value=OPZ.grana/100;FPSMAX=+OPZ.fpsMax||0;
  if(OPZ.scala!=='auto')DYN=1;resize();}
/* --- audio: i suoni sintetizzati passano da MASTER, le registrazioni e la musica dai loro elementi <audio> --- */
function applicaAudio(){if(MASTER)MASTER.gain.value=muted?0:.45*volDi('effetti');}
{const _ai=audioInit;audioInit=function(){const prima=AC;_ai();if(!prima&&AC)applicaAudio();};}
/* --- tasti: movimento come prima (frecce sempre attive), più i tasti scelti --- */
function applicaTasti(){for(const k in KEYMAP)delete KEYMAP[k];Object.assign(KEYMAP,{ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyZ:'rotL',KeyX:'rotR'});
  const T=OPZ.tasti;KEYMAP[T.avanti]='up';KEYMAP[T.indietro]='down';KEYMAP[T.sinistra]='left';KEYMAP[T.destra]='right';}
const isInter=c=>c==='Space'||c==='Enter'||c===OPZ.tasti.interagisci;
function applicaTutto(){applicaGrafica();applicaAudio();applicaTasti();}

/* --- controller (Gamepad): levetta sinistra cammina, destra guarda; i tasti diventano i tasti della tastiera,
   così vale tutto quello che vale per la tastiera (dialoghi, minigiochi, pausa) --- */
const PAD_TASTI={0:'Space',1:'Escape',9:'Escape',3:'KeyV',12:'ArrowUp',13:'ArrowDown',14:'ArrowLeft',15:'ArrowRight'};
const padPrima={};let padJoy=false,padAvviso=false;
function pollPad(dt){const ps=navigator.getGamepads?navigator.getGamepads():[];let p=null;for(const g of ps)if(g&&g.connected){p=g;break;}
  if(!p){if(padJoy){joy.x=0;joy.y=0;padJoy=false;}return;}
  if(!padAvviso){padAvviso=true;toast('Controller collegato: levetta sinistra per camminare, A per parlare, Start per la pausa');}
  const dz=v=>Math.abs(v)<.22?0:v,ax=dz(p.axes[0]||0),ay=dz(p.axes[1]||0),rx=dz(p.axes[2]||0),ry=dz(p.axes[3]||0);
  if(joyId===null){if(ax||ay){joy.x=ax;joy.y=ay;padJoy=true;}else if(padJoy){joy.x=0;joy.y=0;padJoy=false;}}
  if((rx||ry)&&playing&&!cineMode&&$('#pause').hidden){const s=OPZ.sens/100;yaw-=rx*dt*2.4*s;if(fp)fpPitch=clamp(fpPitch-ry*dt*1.8*s*(OPZ.invY?-1:1),-.9,.75);}
  for(const b in PAD_TASTI){const on=!!(p.buttons[b]&&p.buttons[b].pressed),code=PAD_TASTI[b];
    if(on!==!!padPrima[b]){padPrima[b]=on;dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,key:code==='Space'?' ':code}));
      if(on&&!$('#settings').hidden&&code==='Escape')$('#sClose').click();}}}

/* --- il pannello --- */
const NOMI_TASTI={avanti:'Avanti',indietro:'Indietro',sinistra:'Sinistra',destra:'Destra',interagisci:'Parla / usa',vista:'Cambia vista',muto:'Audio sì/no'};
const nomeTasto=c=>c.replace(/^Key/,'').replace(/^Digit/,'').replace('Arrow','Freccia ').replace('Space','Spazio');
let aspettaTasto=null;
function disegnaOpzioni(){const el=$('#opzioni');if(!el)return;
  const r=(id,lab,v,min,max,suff)=>'<label class="orow"><span>'+lab+'</span><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" value="'+v+'"><b id="'+id+'v">'+v+(suff||'')+'</b></label>';
  const sel=(id,lab,v,ops)=>'<label class="orow"><span>'+lab+'</span><select id="'+id+'">'+ops.map(([k,t])=>'<option value="'+k+'"'+(String(v)===String(k)?' selected':'')+'>'+t+'</option>').join('')+'</select></label>';
  el.innerHTML='<h3>Grafica</h3>'+
    sel('oScala','Risoluzione',OPZ.scala,[['auto','Automatica (si adatta per restare fluida)'],['1','Piena'],['0.85','85%'],['0.7','70%']])+
    sel('oFps','Fotogrammi al secondo',OPZ.fpsMax,[['0','Come lo schermo (V-Sync)'],['60','Massimo 60'],['30','Massimo 30']])+
    r('oFoto','Effetto foto d\'epoca',OPZ.foto,0,100,'%')+r('oGrana','Grana della pellicola',OPZ.grana,0,100,'%')+
    '<h3>Audio</h3>'+r('oVg','Volume generale',OPZ.vol.generale,0,100,'%')+r('oVm','Musica',OPZ.vol.musica,0,100,'%')+r('oVa','Ambienti',OPZ.vol.ambiente,0,100,'%')+r('oVe','Effetti',OPZ.vol.effetti,0,100,'%')+
    '<h3>Controlli</h3>'+r('oSens','Sensibilità del mouse',OPZ.sens,30,250,'%')+
    '<label class="orow"><span>Inverti lo sguardo su e giù</span><input type="checkbox" id="oInv"'+(OPZ.invY?' checked':'')+'></label>'+
    Object.keys(NOMI_TASTI).map(k=>'<div class="orow"><span>'+NOMI_TASTI[k]+'</span><button type="button" class="ghost otasto" data-tasto="'+k+'">'+(aspettaTasto===k?'premi un tasto…':nomeTasto(OPZ.tasti[k]))+'</button></div>').join('')+
    '<p class="small">Le frecce, Spazio e Invio funzionano sempre. Controller: levetta sinistra per camminare, destra per guardare, A per parlare, B o Start per la pausa, Y per cambiare vista.</p>'+
    '<button type="button" class="ghost" id="oReset">Ripristina le opzioni di base</button>';
  const on=(id,f)=>{const x=$('#'+id);if(x)x.oninput=x.onchange=e=>{f(e.target);const vv=$('#'+id+'v');if(vv)vv.textContent=e.target.value+'%';salvaOpzioni();};};
  on('oScala',x=>{OPZ.scala=x.value==='auto'?'auto':+x.value;applicaGrafica();});on('oFps',x=>{OPZ.fpsMax=+x.value;applicaGrafica();});
  on('oFoto',x=>{OPZ.foto=+x.value;applicaGrafica();});on('oGrana',x=>{OPZ.grana=+x.value;applicaGrafica();});
  on('oVg',x=>{OPZ.vol.generale=+x.value;applicaAudio();});on('oVm',x=>{OPZ.vol.musica=+x.value;});on('oVa',x=>{OPZ.vol.ambiente=+x.value;});on('oVe',x=>{OPZ.vol.effetti=+x.value;applicaAudio();});
  on('oSens',x=>{OPZ.sens=+x.value;});on('oInv',x=>{OPZ.invY=x.checked;});
  el.querySelectorAll('[data-tasto]').forEach(b=>b.onclick=()=>{aspettaTasto=b.dataset.tasto;disegnaOpzioni();});
  $('#oReset').onclick=()=>{const b=JSON.parse(JSON.stringify(OPZ_BASE));for(const k in b)OPZ[k]=b[k];salvaOpzioni();applicaTutto();disegnaOpzioni();};}
/* un tasto da assegnare: si prende il prossimo premuto (Esc annulla); un tasto già usato passa alla nuova azione */
addEventListener('keydown',e=>{if(!aspettaTasto)return;e.preventDefault();e.stopImmediatePropagation();
  if(e.code!=='Escape'&&!/^(Arrow|Space|Enter)/.test(e.code)){for(const k in OPZ.tasti)if(OPZ.tasti[k]===e.code)OPZ.tasti[k]=OPZ_BASE.tasti[k]===e.code?'':OPZ_BASE.tasti[k];OPZ.tasti[aspettaTasto]=e.code;salvaOpzioni();applicaTasti();}
  aspettaTasto=null;disegnaOpzioni();},true);
applicaTutto();
