"use strict";
async function giocoSlitta(hill){const tk=TOKEN,S=SLITTA;g3Hud('La discesa in slittino','A / D (o le frecce) per curvare · passa tra le bandierine · attento agli alberi');
  // lo slittino sotto Amerigo
  const sl=new THREE.Group(),wd=mat(texSlat());for(const s of [-1,1]){const r=new THREE.Mesh(CG.box,mc('#6a4a30'));r.scale.set(.05,.1,1.1);r.position.set(s*.2,.06,0);sl.add(r);}const tp=new THREE.Mesh(CG.box,wd);tp.scale.set(.48,.05,.9);tp.position.y=.16;sl.add(tp);world.add(sl);
  const x0=(S.x0+S.x1)/2;P.x=x0;P.z=S.z0+3;P.face={x:0,z:1};sitDown(P,.2);yaw=Math.PI;setCam(6.5,.32);g3FP(-.26);await fade(false);
  await g3Count();if(tk!==TOKEN)return null;
  let v=2,vx=0,t=0,flags=0,crash=0;G3={on:true,ownMove:true};
  return new Promise(res=>{const h=dt=>{if(tk!==TOKEN){g3Stop(h);res(null);return;}t+=dt;
      let ix=(K.right?1:0)-(K.left?1:0)+joy.x;ix=clamp(ix,-1,1);
      const slope=S.top/(S.z1-S.z0)*9.8;v=Math.min(17,v+(slope*.9-v*.06)*dt);vx+=(-ix*9-vx*3)*dt;   // la camera guarda giù per la collina: destra e sinistra sono rovesciate rispetto a x
      P.z+=v*dt;P.x=clamp(P.x+vx*dt,S.x0+.8,S.x1-.8);if(Math.abs(P.x-(S.x0+.8))<.01||Math.abs(P.x-(S.x1-.8))<.01){v*=.985;vx*=-.3;}
      for(const [tx,tz] of hill.trees){if(Math.hypot(P.x-tx,P.z-tz)<1){v=Math.max(2,v*.35);P.z=tz-1.05;vx=(P.x>tx?1:-1)*3;crash++;shake=.25;g3Flash('#ffffff');tone(140,.15,'sawtooth',.04);for(let q=0;q<10;q++)puff(P.x,heightAt(P.x,P.z)+.5,P.z,.3,0xffffff,1.2,rr(.5,2),rr(-2,2),rr(-2,2));}}
      for(const g of hill.gates){if(!g.done&&P.z>=g.z){g.done=true;if(Math.abs(P.x-g.x)<g.half){flags++;sfxGood();emote(P,'excl');}else tone(220,.08,'triangle',.03);}}
      if(R()<dt*20)puff(P.x+rr(-.2,.2),heightAt(P.x,P.z)+.05,P.z-.5,.15,0xffffff,.6,.5,rr(-.5,.5),-v*.1);
      P.face={x:-vx*.05,z:1};P.moving=false;yaw+=(Math.PI-vx*.04-yaw)*Math.min(1,dt*3);
      const gy=heightAt(P.x,P.z);sl.position.set(P.x,gy,P.z);sl.rotation.set(-Math.atan2(S.top,S.z1-S.z0),0,clamp(-vx*.05,-.3,.3));
      g3Set('  ·  bandierine '+flags+'/'+hill.gates.length+'  ·  '+Math.round(v*3.6)+' km/h');
      if(P.z>=S.z1-2){g3Stop(h);world.remove(sl);standUp(P);setCam(7.5,.55);res({flags,t,crash,tot:hill.gates.length});}};
    hooks.push(h);});}
