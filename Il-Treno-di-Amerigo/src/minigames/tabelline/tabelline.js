"use strict";
/* ---------- 6 · Le tabelline alla lavagna ---------- */
async function giocoTabelline(maestra,nq,at){const tk=TOKEN;nq=nq||6;if(at){P.x=at.x;P.z=at.z;yaw=at.yaw;camSnap=true;}
  g3Hud('Le tabelline alla lavagna','leggi la lavagna e cammina sulla lavagnetta col risultato giusto · niente fretta');g3FP(-.1);
  const f=g3fwd(),r=g3right(),sx=P.x,sz=P.z,gy=heightAt(sx,sz),grp=new THREE.Group();grp.userData.noCam=true;world.add(grp);
  if(maestra){maestra.x=sx+f.x*4.1+r.x*1.9;maestra.z=sz+f.z*4.1+r.z*1.9;maestra.face={x:-f.x,z:-f.z};maestra.watch=false;}
  const bcv=g3Canvas(512,300),wood=mat(texWood());
  const board=new THREE.Mesh(new THREE.BoxGeometry(2.6,1.5,.08),[wood,wood,wood,wood,new THREE.MeshStandardMaterial({map:bcv.t,roughness:.95}),wood]);
  board.position.set(sx+f.x*4.5,gy+1.7,sz+f.z*4.5);board.rotation.y=yaw;grp.add(board);
  for(const s of [-1,1]){const l=new THREE.Mesh(new THREE.BoxGeometry(.08,1.1,.08),wood);l.position.set(board.position.x+r.x*s*1.15,gy+.55,board.position.z+r.z*s*1.15);grp.add(l);}
  const slates=[-1,0,1].map(i=>{const cv=g3Canvas(256,180);const m=new THREE.Mesh(new THREE.BoxGeometry(1.15,.06,.82),[wood,wood,new THREE.MeshStandardMaterial({map:cv.t,roughness:.95}),wood,wood,wood]);
    m.position.set(sx+f.x*2.3+r.x*i*1.7,gy+.03,sz+f.z*2.3+r.z*i*1.7);m.rotation.y=yaw;grp.add(m);return {m,cv,v:0};});
  let qi=0,score=0,busy=false,q=null;
  const newQ=()=>{const a=2+Math.floor(Math.random()*8),b=2+Math.floor(Math.random()*8),rr2=a*b,o=new Set([rr2]);while(o.size<3){const d=[-a,a,-b,b,1,-1,10,-10][Math.floor(Math.random()*8)];if(rr2+d>0)o.add(rr2+d);}
    q={a,b,r:rr2,o:[...o].sort(()=>Math.random()-.5)};g3Write(bcv,[['Domanda '+(qi+1)+' di '+nq,30,'#e8e8dc'],[a+' × '+b+' = ?',96,'#f6f6ee']],{bg:'#2e4a3a',chalk:true});
    slates.forEach((s,i)=>{s.v=q.o[i];g3Write(s.cv,[[String(q.o[i]),96,'#f6f6ee']],{bg:'#30383a',border:'#7a5634',bw:14});});};
  newQ();G3={on:true};
  return new Promise(res=>{const h=dt=>{if(tk!==TOKEN){world.remove(grp);g3Stop(h);res(score);return;}
      if(!busy)for(const s of slates){if(Math.hypot(P.x-s.m.position.x,P.z-s.m.position.z)<.62){busy=true;const ok=s.v===q.r;
          if(ok){score++;sfxGood();emote(maestra||P,'heart');g3Write(s.cv,[[String(s.v),96,'#ffffff']],{bg:'#3a8a4a',border:'#7a5634',bw:14});}
          else{sfxBad();emote(P,'ask');g3Write(s.cv,[[String(s.v),96,'#ffffff']],{bg:'#a83a30',border:'#7a5634',bw:14});g3Write(bcv,[['Era…',30,'#e8e8dc'],[q.a+' × '+q.b+' = '+q.r,96,'#ffe8a0']],{bg:'#2e4a3a',chalk:true});}
          setTimeout(()=>{if(tk!==TOKEN)return;qi++;if(qi>=nq){world.remove(grp);g3Stop(h);res(score);return;}P.x=sx;P.z=sz;camSnap=true;newQ();busy=false;},1500);break;}}
      g3Set('  ·  giuste '+score+' di '+nq);};
    hooks.push(h);});}
