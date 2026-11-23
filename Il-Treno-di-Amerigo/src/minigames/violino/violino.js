"use strict";
/* ---------- 7 · Il violino di Alcide ---------- */
async function giocoViolino(song,bpm,who){const tk=TOKEN;bpm=bpm||96;
  // Amerigo si mette a qualche passo da chi suona, e lo guarda
  if(who){let dx=P.x-who.x,dz=P.z-who.z,l=Math.hypot(dx,dz)||1;P.x=who.x+dx/l*3.6;P.z=who.z+dz/l*3.6;yaw=Math.atan2(dx,dz);who.face={x:-dx,z:-dz};}
  g3Hud('Il violino di Alcide','le note scendono lungo le tre corde: premi ← ↓ → (o A S D) quando toccano l\'archetto dorato');g3FP(-.16);
  await g3Count();if(tk!==TOKEN)return 0;
  const f=g3fwd(),r=g3right(),ex=P.x,ez=P.z,ey=1.1+heightAt(P.x,P.z),spb=60/bpm,TR=2.2,D0=3,D1=1.3,YL=ey-.38,UP=1.15,LX=[-.42,0,.42],COL=[0xe9c46a,0x9ac8f0,0xd6503f];
  const grp=new THREE.Group();grp.userData.noCam=true;world.add(grp);
  const at=(l,d,y)=>new THREE.Vector3(ex+f.x*d+r.x*LX[l],y,ez+f.z*d+r.z*LX[l]);
  for(let l=0;l<3;l++){const a=at(l,D1-.4,YL),b=at(l,D0,YL+UP),len=a.distanceTo(b),s=new THREE.Mesh(new THREE.CylinderGeometry(.007,.007,len,6),new THREE.MeshBasicMaterial({color:COL[l],transparent:true,opacity:.6}));
    s.position.copy(a).add(b).multiplyScalar(.5);s.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());grp.add(s);}
  const bow=new THREE.Mesh(new THREE.BoxGeometry(1.5,.025,.03),new THREE.MeshBasicMaterial({color:0xffd060}));bow.position.copy(at(1,D1,YL));bow.rotation.y=yaw;grp.add(bow);
  const sg=new THREE.SphereGeometry(.075,14,10),notes=song.map(([b,m])=>({t:b*spb,m,l:laneOf(m),hit:false,miss:false,mesh:null}));
  let t=-1.4,hits=0,glow=0;
  const press=l=>{let best=null,bd=.18;for(const n of notes){if(n.hit||n.miss||n.l!==l)continue;const d=Math.abs(n.t-t);if(d<bd){bd=d;best=n;}}
    if(best){best.hit=true;hits++;violin(midi(best.m),.5);glow=.2;if(best.mesh){const p=best.mesh.position;for(let q=0;q<5;q++)puff(p.x,p.y,p.z,.06,COL[l],.5,rr(.3,1),rr(-.5,.5),rr(-.5,.5),true);grp.remove(best.mesh);}}
    else tone(150,.05,'triangle',.02);};
  G3={on:true,ownMove:true,key:(code,down)=>{const l={ArrowLeft:0,KeyA:0,ArrowDown:1,KeyS:1,ArrowRight:2,KeyD:2}[code];if(l===undefined)return code==='Space'||code==='ArrowUp'||code==='KeyW';if(down===true)press(l);return true;},
    tap:x=>press(x<.36?0:x>.64?2:1),dbg:()=>({t,notes})};
  return new Promise(res=>{const end=notes[notes.length-1].t+1.4;const h=dt=>{if(tk!==TOKEN){world.remove(grp);g3Stop(h);res(0);return;}t+=dt;
      for(const n of notes){if(n.hit||n.miss)continue;const k=(n.t-t)/TR;if(k>1)continue;
        if(!n.mesh){n.mesh=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({color:COL[n.l]}));grp.add(n.mesh);}
        const kk=Math.max(k,-.15);n.mesh.position.copy(at(n.l,D1+(D0-D1)*kk,YL+UP*Math.max(kk,0)));n.mesh.scale.setScalar(1+Math.max(0,.35-Math.abs(k))*1.6);
        if(t-n.t>.2){n.miss=true;grp.remove(n.mesh);}}
      glow=Math.max(0,glow-dt);bow.material.color.setHex(glow>0?0xffffff:0xffd060);bow.scale.y=glow>0?2:1;
      g3Set('  ·  note prese '+hits+' di '+notes.length);
      if(t>end){world.remove(grp);g3Stop(h);res(hits/notes.length);}};
    hooks.push(h);});}
