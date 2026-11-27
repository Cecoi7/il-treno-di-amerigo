"use strict";
/* ================= titolo ================= */
let titleTrain=null;
/* il menu sta sopra la copertina dal vivo: il treno fermo al tramonto che sbuffa, Amerigo e Mariuccia di spalle.
   La camera sta a sinistra e un po' indietro, così il treno riempie la metà destra e il tabellone a sinistra resta leggibile.
   Si muove pianissimo, come una ripresa a mano. */
function buildTitle(){const tr=buildCampagna();tr.g.position.x=6;setEnv('sunset');onTitle=true;titleTrain=null;R=mulberry(3);
  actor(C.amerigoN,-4.15,6.2,{fx:.75,fz:-1,watch:false});actor(C.mariuccia,-3.3,6.5,{fx:.5,fz:-1,watch:false});
  const c0=new THREE.Vector3(-9.6,1.45,12.6),l0=new THREE.Vector3(-4.4,2.05,0);
  hooks.push(dt=>{updateActors(dt);const t=now();
    camera.position.set(c0.x+Math.sin(t*.045)*.9,c0.y+Math.sin(t*.07)*.1,c0.z+Math.cos(t*.035)*.5);camera.lookAt(l0.x+Math.sin(t*.045)*.6,l0.y+Math.sin(t*.06)*.05,l0.z);});
  music('treno');}
function titleUpdate(dt){for(const h of hooks)h(dt);if(!titleTrain)return;titleTrain.g.position.x+=dt*4;titleTrain.speed=4;if(titleTrain.g.position.x>55)titleTrain.g.position.x=-55;
  const t=now();camera.position.set(3+Math.sin(t*.1)*2,3.2,13);camera.lookAt(0,2.2,0);}

// apertura: la copertina dal vivo. Tramonto, il treno fermo che sbuffa, Amerigo e Mariuccia di spalle.
// Al clic il treno fischia e parte, la camera lo segue, poi si apre il menu di sempre.
let splashOn=false;
function steamWhistle(){if(!AC||muted)return;const t=AC.currentTime;for(const [f,v] of [[587,.05],[740,.04],[880,.025]]){const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.setValueAtTime(f*.97,t);o.frequency.linearRampToValueAtTime(f,t+.15);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.12);g.gain.setValueAtTime(v,t+1.1);g.gain.exponentialRampToValueAtTime(.0001,t+1.6);o.connect(g);g.connect(MASTER);o.start(t);o.stop(t+1.7);}noise(.9,2200,.03,'bandpass');}
function buildSplash(){const tk=++TOKEN;const tr=buildCampagna();tr.g.position.x=6;setEnv('sunset');onTitle=true;titleTrain=null;splashOn=true;
  const am=actor(C.amerigoN,-4.15,6.2,{fx:.75,fz:-1,watch:false}),ma=actor(C.mariuccia,-3.3,6.5,{fx:.5,fz:-1,watch:false});
  const cam0=new THREE.Vector3(-5.2,.8,9.4),look0=new THREE.Vector3(1.2,2.15,0),cp=cam0.clone(),lk=look0.clone();let go=0;
  hooks.push(dt=>{updateActors(dt);const t=now();
    // camera a mano: respira appena; dopo il clic segue il treno e si alza piano
    if(go){const k=Math.min(1,(t-go)/6.5),e=k*k*(3-2*k);cp.set(cam0.x+e*3.5,cam0.y+e*1.6,cam0.z+e*2.2);lk.set(Math.max(look0.x,tr.g.position.x-7)+e*6,look0.y+e*.4,0);}
    camera.position.set(cp.x+Math.sin(t*.37)*.05,cp.y+Math.sin(t*.53)*.035,cp.z+Math.sin(t*.29)*.04);camera.lookAt(lk);});
  const sp=$('#splash');sp.hidden=false;sp.classList.remove('out');$('#menu').hidden=true;
  sp.onclick=async()=>{if(go||tk!==TOKEN)return;audioInit();go=now();sp.classList.add('out');steamWhistle();wave(am,3);wave(ma,2.5);
    trainTo(tr,80,9000);await sleep(5600);if(tk!==TOKEN)return;$('#fade').classList.add('on');await sleep(1100);if(tk!==TOKEN)return;
    splashOn=false;sp.hidden=true;buildTitle();$('#menu').hidden=false;showPanel('mMain');refreshCont();$('#fade').classList.remove('on');};}
function hideSplash(){splashOn=false;const sp=$('#splash');if(sp){sp.hidden=true;sp.onclick=null;}}
addEventListener('keydown',e=>{if(splashOn&&(e.code==='Enter'||e.code==='Space')){const f=$('#splash').onclick;if(f)f();}});

let MG=null;
