"use strict";
/* ================= giochi veri, in 3D: ci si muove nel mondo, non si premono tastini =================
   1 · Le pezze nel vento (Napoli): una folata strappa i panni stesi e Amerigo corre per il mercato a riprenderli al volo
   2 · La discesa in slittino (Modena): giù dalla collina innevata, tra gli alberi e le porte di bandierine
   3 · La battaglia di palle di neve (Natale): dietro i muretti, si tira e si schiva per davvero
   Durante un gioco G3 è acceso: SPAZIO (o il tasto A sul telefono) fa l'azione del gioco; ownMove = il gioco muove Amerigo da sé. */
let G3=null;
let G3FP=null;function g3FP(pitch){if(G3FP===null)G3FP=fp;fp=true;fpPitch=pitch||0;camSnap=true;if(P&&P.sp)P.sp.visible=false;}
function g3Hud(title,help){let el=$('#g3hud');if(!el){el=document.createElement('div');el.id='g3hud';document.body.appendChild(el);}
  el.innerHTML='<b>'+title+'</b><span id="g3t"></span><small>'+(help||'')+'</small>';el.hidden=false;}
function g3Set(t){const e=$('#g3t');if(e)e.textContent=t;}
function g3Stop(h){const i=hooks.indexOf(h);if(i>=0)hooks[i]=()=>{};const el=$('#g3hud');if(el)el.hidden=true;G3=null;if(G3FP!==null){fp=G3FP;G3FP=null;fpPitch=0;camSnap=true;}}
function g3Flash(col){const f=document.createElement('div');f.style.cssText='position:fixed;inset:0;z-index:30;pointer-events:none;background:'+(col||'#fff')+';opacity:.55;transition:opacity .5s';document.body.appendChild(f);setTimeout(()=>{f.style.opacity='0';setTimeout(()=>f.remove(),600);},40);}
async function g3Count(){await sleep(900);}   // niente conto alla rovescia: il gioco parte da sé, dopo un respiro
