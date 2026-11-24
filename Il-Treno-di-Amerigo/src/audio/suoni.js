"use strict";
/* ================= suoni veri =================
   registrazioni CC0 (pubblico dominio) di BigSoundBank, accorciate e messe in loop senza stacco (cartella suoni/):
   il mare coi gabbiani, il mercato, il vento, il vagone del treno, il fuoco, le galline, la campana, il fischio del treno.
   Prendono il posto dei rumori sintetici di fondo; si sentono più forti quando Amerigo è vicino a chi li fa.
   Funzionano anche aprendo il gioco da file (doppio clic su index.html): niente fetch, solo elementi <audio>. */
const SND_PATH='assets/audio/suoni/',SBED=[];
function sndEl(name,loop){const a=new Audio(SND_PATH+name+'.ogg');a.loop=!!loop;a.preload='auto';return a;}
// un letto sonoro: vol = volume pieno; pos = [x,z] se viene da un punto preciso, ref = entro quanti metri si sente pieno
/* pos = [x,z] di un punto, oppure una funzione (x,z)=>distanza (per esempio dalla riva del mare) */
function bedPlay(name,vol,pos,ref){const a=sndEl(name,true),b={el:a,vol,pos,ref:ref||6,cur:0,dead:false};a.volume=0;SBED.push(b);if(AC)a.play().catch(()=>{});AMBS.push(()=>{b.dead=true;});return b;}
function sndOnce(name,vol){if(muted||!AC)return;const a=sndEl(name,false);a.volume=Math.min(1,vol*volDi('effetti'));a.play().catch(()=>{});}
// ogni decimo di secondo: volume secondo la distanza, dissolvenze morbide, muto, e si riprova a far partire quello che il browser aveva bloccato prima del primo clic
/* ogni decimo di secondo, per ogni suono: volume secondo la distanza, dissolvenze, muto.
   Un suono con un valore rotto non deve mai fermare gli altri (prima un solo errore bloccava tutte le
   dissolvenze e i suoni vecchi restavano accesi uno sopra l'altro). Un suono spento da più di 5 s si chiude comunque. */
function suonoTogli(b,i){try{b.el.pause();b.el.removeAttribute('src');b.el.load();}catch(e){}SBED.splice(i,1);}
setInterval(()=>{let lx=P?P.x:camera.position.x,lz=P?P.z:camera.position.z;if(!isFinite(lx)||!isFinite(lz)){lx=0;lz=0;}const ora=performance.now();
  for(let i=SBED.length-1;i>=0;i--){const b=SBED[i];try{
    if(b.dead&&!b.morto)b.morto=ora;
    let tv=b.dead?0:b.vol;if(b.attesa&&ora<b.attesa)tv=0;   /* la musica nuova aspetta che la vecchia sia sparita */
    if(b.pos){const d=typeof b.pos==='function'?b.pos(lx,lz):Math.hypot(b.pos[0]-lx,b.pos[1]-lz);tv*=Math.pow(Math.min(1,b.ref/Math.max(b.ref,d)),1.5);}
    tv*=volDi(b.mus?'musica':'ambiente');   /* volumi separati dalle opzioni */
    if(muted||!AC||!isFinite(tv))tv=0;if(!isFinite(b.cur))b.cur=0;
    b.cur+=(tv-b.cur)*(b.dead&&b.mus?.25:(b.k||.22));b.el.volume=Math.max(0,Math.min(1,b.cur));
    if(b.dead&&(b.cur<.01||ora-b.morto>5000))suonoTogli(b,i);else if(!b.dead&&AC&&b.el.paused)b.el.play().catch(()=>{});
  }catch(e){suonoTogli(b,i);}}},100);
// i rumori di fondo dei luoghi: registrazioni vere al posto del fruscio sintetico (la sirena della guerra resta quella di prima)
const _ambSynth=ambient;
/* ogni suono viene da dove sta davvero: il mare dalla riva (z > 18), il mercato dalle bancarelle; di notte e durante la guerra niente mercato */
const DALLA_RIVA=(x,z)=>Math.max(0,18-z);
ambient=function(kind){const map={mare:[['mare',.26,DALLA_RIVA,14],['mercato',.16,[-50,-20],9]],'mare-notte':[['mare',.18,DALLA_RIVA,14]],'mare-guerra':[['mare',.1,DALLA_RIVA,14]],
    vento:[['vento',.2]],treno:[['treno-dentro',.26]]}[kind];if(!map)return _ambSynth(kind);for(const [n,v,p,r] of map)bedPlay(n,v,p,r);};
// il fuoco (bracieri, la stufa di Derna) si sente solo vicino
const _loopSynth=loopAt;
loopAt=function(x,y,z,kind){if(kind==='fire'){bedPlay('fuoco',.4,[x,z],2.5);return;}return _loopSynth(x,y,z,kind);};
// le galline del pollaio e la campana della chiesa: registrazioni vere; gli altri suoni del paesaggio restano quelli di prima
const _scape=soundscape;
soundscape=function(list){const rest=[];for(const s of list){if(s.k==='hen'&&s.at)bedPlay('galline',.28,[s.at[0],s.at[2]],7);
    else if(s.k==='bell'){const t=setInterval(()=>{if(Math.random()<.3)sndOnce('campana',.15);},15000);AMBS.push(()=>clearInterval(t));}else rest.push(s);}return _scape(rest);};
// il fischio del treno a vapore vero
steamWhistle=function(){if(!AC||muted)return;sndOnce('fischio',.35);};
// la musica: niente onde quadre che graffiano, e un poco più bassa
for(const k in SONGS){const s=SONGS[k];if(s.wave==='square'||s.wave==='sawtooth')s.wave='triangle';s.vol*=.7;}
