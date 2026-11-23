"use strict";
/* ================= titolo ================= */
let titleTrain=null;
function buildTitle(){clearWorld();R=mulberry(3);setEnv('title');onTitle=true;
  const gt=ctex(32,32,g=>{g.fillStyle='#9a9a52';g.fillRect(0,0,32,32);speck(g,32,32,['#aaa45a','#86864a','#c0b068','#d8c070'],170);});ground(260,140,gt,0,-30,60,32);
  for(let i=0;i<10;i++){const h=new THREE.Mesh(new THREE.ConeGeometry(rr(10,20),rr(5,11),6),mat(pick(['#7e7a50','#8a7650','#6e7050'])));h.position.set(rr(-80,80),2,rr(-80,-35));world.add(h);}
  box(0,-.1,0,260,.12,2.4,mat('#5a4a3a'),{collide:false});box(0,.02,-.6,260,.08,.12,mat('#9a9aa2'),{collide:false});box(0,.02,.6,260,.08,.12,mat('#9a9aa2'),{collide:false});
  for(let x=-70;x<70;x+=9)tree(x+rr(-2,2),rr(-14,-6),rr(5,8),pick(['#5e6c40','#6a7048','#4e5a38']));
  titleTrain=makeTrain(3,true);titleTrain.g.position.set(-45,0,0);titleTrain.idle=false;titleTrain.speed=4;
  gulls(0,-10,3,12);
  camera.position.set(3,3.2,13);camera.lookAt(0,2.2,0);music(null);}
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
