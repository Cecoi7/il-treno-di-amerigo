"use strict";
/* ================= suoni veri =================
   registrazioni CC0 (pubblico dominio) di BigSoundBank, accorciate e messe in loop senza stacco (cartella suoni/):
   il mare coi gabbiani, il mercato, il vento, il vagone del treno, il fuoco, le galline, la campana, il fischio del treno.
   Prendono il posto dei rumori sintetici di fondo; si sentono più forti quando Amerigo è vicino a chi li fa.
   Funzionano anche aprendo il gioco da file (doppio clic su index.html): niente fetch, solo elementi <audio>. */
const SND_PATH='assets/audio/suoni/',SBED=[];
function sndEl(name,loop){const a=new Audio(SND_PATH+name+'.ogg');a.loop=!!loop;a.preload='auto';return a;}
// un letto sonoro: vol = volume pieno; pos = [x,z] se viene da un punto preciso, ref = entro quanti metri si sente pieno
function bedPlay(name,vol,pos,ref){const a=sndEl(name,true),b={el:a,vol,pos,ref:ref||6,cur:0,dead:false};a.volume=0;SBED.push(b);if(AC)a.play().catch(()=>{});AMBS.push(()=>{b.dead=true;});return b;}
function sndOnce(name,vol){if(muted||!AC)return;const a=sndEl(name,false);a.volume=Math.min(1,vol*volDi('effetti'));a.play().catch(()=>{});}
// ogni decimo di secondo: volume secondo la distanza, dissolvenze morbide, muto, e si riprova a far partire quello che il browser aveva bloccato prima del primo clic
setInterval(()=>{const lx=P?P.x:camera.position.x,lz=P?P.z:camera.position.z;
  for(let i=SBED.length-1;i>=0;i--){const b=SBED[i];let tv=b.dead?0:b.vol;if(b.pos){const d=Math.hypot(b.pos[0]-lx,b.pos[1]-lz);tv*=Math.pow(Math.min(1,b.ref/Math.max(b.ref,d)),1.5);}
    tv*=volDi(b.mus?'musica':'ambiente');   /* volumi separati dalle opzioni */
    if(muted||!AC)tv=0;b.cur+=(tv-b.cur)*(b.k||.22);b.el.volume=Math.max(0,Math.min(1,b.cur));
    if(b.dead&&b.cur<.01){b.el.pause();b.el.removeAttribute('src');b.el.load();SBED.splice(i,1);}else if(!b.dead&&AC&&b.el.paused)b.el.play().catch(()=>{});}},100);
// i rumori di fondo dei luoghi: registrazioni vere al posto del fruscio sintetico (la sirena della guerra resta quella di prima)
const _ambSynth=ambient;
ambient=function(kind){const map={mare:[['mare',.42],['mercato',.12]],vento:[['vento',.3]],treno:[['treno-dentro',.36]]}[kind];if(!map)return _ambSynth(kind);for(const [n,v] of map)bedPlay(n,v);};
// il fuoco (bracieri, la stufa di Derna) si sente solo vicino
const _loopSynth=loopAt;
loopAt=function(x,y,z,kind){if(kind==='fire'){bedPlay('fuoco',.55,[x,z],2.5);return;}return _loopSynth(x,y,z,kind);};
// le galline del pollaio e la campana della chiesa: registrazioni vere; gli altri suoni del paesaggio restano quelli di prima
const _scape=soundscape;
soundscape=function(list){const rest=[];for(const s of list){if(s.k==='hen'&&s.at)bedPlay('galline',.38,[s.at[0],s.at[2]],7);
    else if(s.k==='bell'){const t=setInterval(()=>{if(Math.random()<.3)sndOnce('campana',.22);},15000);AMBS.push(()=>clearInterval(t));}else rest.push(s);}return _scape(rest);};
// il fischio del treno a vapore vero
steamWhistle=function(){if(!AC||muted)return;sndOnce('fischio',.5);};
// la musica: niente onde quadre che graffiano, e un poco più bassa
for(const k in SONGS){const s=SONGS[k];if(s.wave==='square'||s.wave==='sawtooth')s.wave='triangle';s.vol*=.7;}
