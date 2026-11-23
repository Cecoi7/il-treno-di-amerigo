"use strict";
/* ---------- 3 · La battaglia di palle di neve ---------- */
// i bambini stanno dietro i muretti: si alzano, prendono la mira e tirano; Amerigo si muove, SPAZIO per tirare verso chi è più vicino davanti a lui
async function giocoNeve(kids,dur){const tk=TOKEN;dur=dur||60;g3Hud('Battaglia di palle di neve','vince chi colpisce per primo 8 volte · guarda un bambino e premi SPAZIO per tirare · muoviti per schivare');const GOAL=8;g3FP(.04);
  await g3Count();if(tk!==TOKEN)return 0;
  const balls=[],geo=new THREE.SphereGeometry(.12,10,8),bm=mc('#f4f6fa',{rough:.6});let hits=0,taken=0,t=0,cd=0;
  const K2=kids.map((a,i)=>({a,st:'down',tm:.5+i*.7,home:{x:a.x,z:a.z}}));for(const k of K2)k.a.yOff=-.75;
  const throwBall=(from,to,fy,owner,ft)=>{const m=new THREE.Mesh(geo,bm);m.userData.noMerge=true;world.add(m);const s={x:from.x,y:fy,z:from.z},e={x:to.x,y:heightAt(to.x,to.z)+1,z:to.z};balls.push({m,s,e,t:0,ft:ft||1,owner});tone(owner==='P'?660:440,.05,'triangle',.03);};
  G3={on:true,act:()=>{if(cd>0)return;cd=.45;// mira: il bambino alzato più vicino davanti, se no il più vicino
      const vx=-Math.sin(yaw),vz=-Math.cos(yaw);let best=null,bd=.32;   // il bambino alzato più vicino al centro della vista (entro una ventina di gradi)
      for(const k of K2){if(k.st!=='up')continue;const dx=k.a.x-P.x,dz=k.a.z-P.z,l=Math.hypot(dx,dz)||1,an=Math.acos(clamp((dx*vx+dz*vz)/l,-1,1));if(an<bd){bd=an;best=k;}}
      if(!best){P.face={x:vx,z:vz};wave(P,.4);throwBall(P,{x:P.x+vx*7,z:P.z+vz*7},heightAt(P.x,P.z)+1.3,'P',.7);return;}
      P.face={x:best.a.x-P.x,z:best.a.z-P.z};wave(P,.4);throwBall(P,best.a,heightAt(P.x,P.z)+1.3,'P',.75);}};
  return new Promise(res=>{const h=dt=>{if(tk!==TOKEN){g3Stop(h);res(hits);return;}t+=dt;cd-=dt;
      for(const k of K2){k.tm-=dt;if(k.st==='down'&&k.tm<=0){k.st='up';k.tm=1.6+R()*1.2;k.a.yOff=0;k.a.face={x:P.x-k.a.x,z:P.z-k.a.z};}
        else if(k.st==='up'){k.a.face={x:P.x-k.a.x,z:P.z-k.a.z};if(k.tm<=.45&&!k.shot){k.shot=true;wave(k.a,.4);const lead={x:P.x+(P.face.x||0)*.6*(P.moving?1:0),z:P.z+(P.face.z||0)*.6*(P.moving?1:0)};throwBall(k.a,lead,heightAt(k.a.x,k.a.z)+1.2,k,1.05);}
          if(k.tm<=0){k.st='down';k.shot=false;k.tm=1+R()*1.6;k.a.yOff=-.75;}}}
      for(let i=balls.length-1;i>=0;i--){const b=balls[i];b.t+=dt/b.ft;const u=Math.min(1,b.t);b.m.position.set(b.s.x+(b.e.x-b.s.x)*u,b.s.y+(b.e.y-b.s.y)*u+Math.sin(u*Math.PI)*1.6,b.s.z+(b.e.z-b.s.z)*u);
        if(b.owner==='P'){for(const k of K2){if(k.st==='up'&&b.m.position.distanceTo(new THREE.Vector3(k.a.x,heightAt(k.a.x,k.a.z)+1.1,k.a.z))<.8){hits++;sfxGood();emote(k.a,'dots');k.st='down';k.tm=1.4;k.shot=false;k.a.yOff=-.75;u<1&&(b.t=1);for(let q=0;q<8;q++)puff(b.m.position.x,b.m.position.y,b.m.position.z,.12,0xffffff,.6,rr(.5,1.5),rr(-1,1),rr(-1,1));world.remove(b.m);balls.splice(i,1);break;}}if(!balls.includes(b))continue;}
        else if(u>.85&&Math.hypot(b.m.position.x-P.x,b.m.position.z-P.z)<.55&&b.m.position.y-heightAt(P.x,P.z)<1.7){taken++;g3Flash('#ffffff');shake=.2;P.stun=.45;emote(P,'ask');for(let q=0;q<8;q++)puff(P.x,heightAt(P.x,P.z)+1.2,P.z,.14,0xffffff,.7,rr(.5,1.5),rr(-1,1),rr(-1,1));world.remove(b.m);balls.splice(i,1);continue;}
        if(u>=1){for(let q=0;q<4;q++)puff(b.m.position.x,b.m.position.y,b.m.position.z,.1,0xffffff,.5,rr(.3,1),rr(-1,1),rr(-1,1));world.remove(b.m);balls.splice(i,1);}}
      g3Set('  ·  tu '+hits+'  ·  loro '+taken+'  ·  a '+GOAL);
      if(hits>=GOAL||taken>=GOAL){for(const b of balls)world.remove(b.m);for(const k of K2){k.a.yOff=0;k.a.x=k.home.x;k.a.z=k.home.z;}g3Stop(h);res(hits);}};
    hooks.push(h);});}
