"use strict";
/* ================= la colonna sonora e la regia =================
   La musica vera: brani suonati (pianoforte, archi, mandolino, fisarmonica, celesta, violoncello) nella cartella musica/,
   composti per il gioco con strumenti/colonna_sonora.py. Prendono il posto delle note sintetiche.
   Passano dall'uno all'altro con una dissolvenza lenta, e non si interrompono quando si cambia luogo. */
const MUSF={napoli:'napoli',treno:'treno',modena:'modena',ninna:'ninna',natale:'natale',notte:'notte',finale:'finale',y1994:'finale'};
const MUSVOL=.26;let MUSB=null,MUSN=null;
music=function(name){if(name&&name===MUSN&&MUSB&&!MUSB.dead){MUSB.vol=MUSVOL;return;}
  if(MUSB){MUSB.dead=true;MUSB=null;}MUSN=name||null;MUSOPEN=0;const f=MUSF[name];if(!f)return;
  const a=new Audio('assets/audio/musica/'+f+'.ogg');a.loop=true;a.preload='auto';a.volume=0;
  MUSB={el:a,vol:MUSVOL,cur:0,dead:false,k:.07,mus:true,attesa:SBED.some(b=>b.mus&&b.dead&&b.cur>.02)?performance.now()+1300:0};SBED.push(MUSB);if(AC)a.play().catch(()=>{});};
stopMusic=function(){if(MUSB){MUSB.dead=true;MUSB=null;}MUSN=null;};
musicFade=function(sec){if(!MUSB){return sleep(sec*1000);}const b=MUSB,v0=b.vol,t0=performance.now();
  return new Promise(res=>{const it=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/(sec*1000));b.vol=v0*(1-k);if(k>=1){clearInterval(it);if(MUSB===b)stopMusic();res();}},100);});};
// la musica si abbassa un poco mentre qualcuno parla, e torna su dopo
function musicDuck(on){if(MUSB&&!MUSB.dead)MUSB.vol=on?MUSVOL*.5:MUSVOL;}
let MUSOPEN=0;
{const _line=line;
  line=function(){MUSOPEN++;musicDuck(true);const p=_line.apply(this,arguments);
    p.then(()=>{setTimeout(()=>{MUSOPEN=Math.max(0,MUSOPEN-1);if(!MUSOPEN)musicDuck(false);},450);},()=>{MUSOPEN=Math.max(0,MUSOPEN-1);});return p;};}

/* ===== la regia: i primi piani =====
   La macchina da presa si avvicina piano al viso di chi parla, un poco di lato, dalla parte di Amerigo.
   È quello che distingue le scene importanti dai dialoghi di tutti i giorni. */
const _hv=new THREE.Vector3();
function headPos(a){if(a&&a.R&&a.R.head){a.R.head.getWorldPosition(_hv);return [_hv.x,_hv.y+.05,_hv.z];}return [a.x,1.5*(a.sc||1),a.z];}
// un punto dove la macchina da presa può stare: fuori dai muri e con il viso in vista
const _pv=new THREE.Vector3(),_ph=new THREE.Vector3(),_pd=new THREE.Vector3();
function camFree(p,h){if(world.userData.interior)return true;if(_cbW!==world)buildCamBoxes();_pv.set(p[0],p[1],p[2]);_ph.set(h[0],h[1],h[2]);
  if(ramps.length&&heightAt(p[0],p[2])+.4>p[1])return false;
  for(const b of CAMBOX){if(b.containsPoint(_ph))continue;if(_pv.x>b.min.x-.25&&_pv.x<b.max.x+.25&&_pv.z>b.min.z-.25&&_pv.z<b.max.z+.25&&_pv.y>b.min.y-.3&&_pv.y<b.max.y+.3)return false;}
  _pd.subVectors(_pv,_ph);const len=_pd.length();_pd.normalize();return camHit(_ph,_pd,len)>=len-.05;}
function primoPiano(a,ms,o){o=o||{};const h=headPos(a),fx=o.from?o.from[0]:P.x,fz=o.from?o.from[1]:P.z;
  let dx=fx-h[0],dz=fz-h[2];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const sd=o.side===undefined?.34:o.side;
  // dalla parte di Amerigo se si può; altrimenti si gira intorno al viso finché non si trova un posto libero
  {const d0=o.d0||1.9,y=h[1]+(o.dy||-.04);for(const r of [0,.45,-.45,.9,-.9,1.4,-1.4,2,-2,2.6,-2.6,Math.PI]){const c=Math.cos(r),s=Math.sin(r),ex=dx*c-dz*s,ez=dx*s+dz*c;
      const ok=k=>camFree([h[0]+ex*k-ez*sd,y,h[2]+ez*k+ex*sd],h);if(ok(d0)&&ok(o.d1||1.05)){dx=ex;dz=ez;if(r)faceCam(a,ex,ez);break;}}}
  const sx=-dz*sd,sz=dx*sd;
  const d0=o.d0||1.9,d1=o.d1||1.05,y=h[1]+(o.dy||-.04);
  if(!o.keep)camSet([h[0]+dx*d0+sx,y+.1,h[2]+dz*d0+sz],h);
  return camTo([h[0]+dx*d1+sx*.75,y,h[2]+dz*d1+sz*.75],h,ms||4000);}
// il controcampo: da sopra la spalla di chi parla, verso Amerigo
function controCampo(a,ms){const h=headPos(a);let dx=P.x-h[0],dz=P.z-h[2];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
  const sx=-dz*.42,sz=dx*.42,ty=Math.max(1.0,h[1]-.45);
  if(!camFree([h[0]-dx*.7+sx,h[1]+.05,h[2]-dz*.7+sz],[P.x,ty,P.z]))return primoPiano(a,ms,{d0:1.6,d1:1.25,side:-.42});
  camSet([h[0]-dx*.7+sx,h[1]+.05,h[2]-dz*.7+sz],[P.x,ty,P.z]);return camTo([h[0]-dx*.45+sx,h[1],h[2]-dz*.45+sz],[P.x,ty,P.z],ms||3000);}
// se la macchina da presa ha dovuto girare intorno, chi parla si volta verso di lei finché dura la scena
function faceCam(a,ex,ez){const w=a.watch;a.watch=false;a.face={x:ex,z:ez};const it=setInterval(()=>{if(!cineMode){clearInterval(it);a.watch=w;}},200);}
