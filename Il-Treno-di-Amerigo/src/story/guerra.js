"use strict";
/* ================= capitoli ================= */

async function chGuerra(){
  buildNapoli('war');setPlayer(C.piccolo,-.8,1.4,0,.85);setCam(6.5,.62);music(null);
  const Q={arrived:false,sat:false};
  hud(TESTI.guerra_001,()=>[[TESTI.guerra_002,Q.arrived]]);
  await card({kick:TESTI.guerra_003,title:TESTI.guerra_004,sub:TESTI.guerra_005,body:TESTI.guerra_006,
    notes:{libro:TESTI.guerra_007,film:TESTI.guerra_008}});
  const mamma=actor(C.mamma,-1.4,.2,{name:TESTI.guerra_009,solid:false,speed:3.2});mamma.watch=false;
  cineOn();camSet([10,16,-34],[0,6,-12]);await fade(false);ambient('sirena');
  await camTo([.4,15,-20],[-1,3,0],1300);await camTo([.4,8,-4],[-1,1.2,0],1100);await camTo([1.2,4.5,6],[-1,1.2,0],1400);   // giù lungo il vicolo, senza toccare i palazzi
  await N(TESTI.guerra_010,TESTI.guerra_011);
  emote(mamma,'excl');await say(TESTI.guerra_009,TESTI.guerra_012,C.mamma);
  cineOff();toast(TESTI.guerra_013);
  mamma.path=[[-.6,-2.5],[.6,-7],[-.4,-11.5],[-3.2,-14.2],[-6.2,-14.4]];mamma.loop=false;
  let bt=1.4,hits=0;const bombs=[];let active=true;
  hooks.push(dt=>{if(mamma.path)mamma.paused=P.z>mamma.z+1&&Math.hypot(P.x-mamma.x,P.z-mamma.z)>4.2;if(mamma.paused&&Math.random()<dt*.4)emote(mamma,'excl');
    if(!active||!canMove()&&!(P.stun>0))return;bt-=dt;
    if(bt<=0){bt=rr(.6,1.1);let x,z;if(R()<.35){x=P.x+rr(-.5,.5);z=P.z-rr(0,1.5);}else{z=P.z-rr(2,8);x=(z<-12&&z>-22)?rr(-6,6):rr(-2,2);}
      if(z<-23||z>4||(Math.abs(x+6.2)<1.6&&Math.abs(z+14.4)<1.6)){}else{const ring=new THREE.Mesh(new THREE.RingGeometry(.95,1.15,20),new THREE.MeshBasicMaterial({color:0xff3a2a,transparent:true,opacity:.85,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(x,.05,z);world.add(ring);
        const disk=new THREE.Mesh(new THREE.CircleGeometry(1,20),new THREE.MeshBasicMaterial({color:0xff3a2a,transparent:true,opacity:.3,depthWrite:false}));disk.rotation.x=-Math.PI/2;disk.position.set(x,.04,z);disk.scale.setScalar(.01);world.add(disk);bombs.push({x,z,ring,disk,t:0});whistleFall();}}
    for(let i=bombs.length-1;i>=0;i--){const b=bombs[i];b.t+=dt;const k=b.t/1.5;b.disk.scale.setScalar(Math.max(.01,k));b.ring.material.opacity=.5+Math.sin(b.t*20)*.35;
      if(k>=1){world.remove(b.ring);world.remove(b.disk);bombs.splice(i,1);explode(b.x,b.z);const d=Math.hypot(P.x-b.x,P.z-b.z);shake=Math.max(shake,.55*clamp(1-d/12,.15,1));
        if(d<1.35&&!(P.stun>0)){let dx=P.x-b.x,dz=P.z-b.z,l=Math.hypot(dx,dz)||1;P.x+=dx/l*1.5;P.z+=dz/l*1.5;collide(P,.3);P.stun=.9;hits++;STATS.colpi++;emote(P,'drop');toast(pick(['Attento!',TESTI.guerra_014,TESTI.guerra_015]));}
        else if(R()<.4&&Math.abs(b.x)>1.3&&d>1.6)box(b.x,0,b.z,.8,.45,.8,mat('#5a5048'));}}});
  await waitUntil(()=>Math.hypot(P.x+6.2,P.z+14.4)<1.7&&!mamma.path);
  active=false;Q.arrived=true;refresh();stopAmb();await fade(true);
  buildShelter();setPlayer(C.piccolo,0,3.2,0,.85);setCam(5.5,.75);
  hud(TESTI.guerra_016,()=>[[TESTI.guerra_017,Q.sat]]);
  const m2=actor(C.mamma,-1,-1.8,{name:TESTI.guerra_009});m2.markFn=()=>!Q.sat;
  const vic=actor(C.vicinaG,2.6,-1,{name:TESTI.guerra_018});const cr=actor(C.carluccio,3.3,-.6,{name:'',sc:.8});cr.watch=false;
  const old=actor(C.nicola,-3.4,1.2,{name:TESTI.guerra_019});
  hooks.push(dt=>{if(Math.random()<dt*.15)emote(cr,'drop');});
  music('notte');await fade(false);
  await cut(async()=>{await N(TESTI.guerra_020,TESTI.guerra_021);});
  talk(vic,TESTI.guerra_022,async()=>{await say(TESTI.guerra_018,TESTI.guerra_023,C.vicinaG);});
  talk(old,TESTI.guerra_024,async()=>{await say(TESTI.guerra_019,TESTI.guerra_025,C.nicola);});
  talk(m2,TESTI.guerra_017,async()=>{
    await say('Amerigo',TESTI.guerra_026,C.amerigo);
    const c=await choose('Amerigo','…',[TESTI.guerra_027,TESTI.guerra_028],C.amerigo);
    if(c===1)await N(TESTI.guerra_029);
    music('ninna');emote(m2,'note');
    await N(TESTI.guerra_030);
    emote(m2,'note');await say(TESTI.guerra_009,TESTI.guerra_031,C.mamma);emote(m2,'heart');
    await N(TESTI.guerra_032);Q.sat=true;});
  await waitUntil(()=>Q.sat&&!interacting);
  await fade(true);stopMusic();
  await cut(async()=>{await N(TESTI.guerra_033);});
  await fact(TESTI.guerra_034,TESTI.guerra_035);
}
