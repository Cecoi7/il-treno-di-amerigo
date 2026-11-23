"use strict";
/* ---------- 5 · Le parole del Nord ---------- */
async function giocoParole(){const tk=TOKEN;
  g3Hud('Le parole del Nord','frecce (o WASD) per scegliere una carta, SPAZIO per girarla · trova le coppie: la parola napoletana e quella del Nord');g3FP(-.12);
  const PR=[['Mammà','Mamma'],['Guagliò','Ragazzo'],['Scugnizzo','Monello'],['Pazzià','Giocare'],['Mo\'','Adesso'],['Papà','Babbo']];
  const deck=[];PR.forEach((p,i)=>{deck.push({t:p[0],k:i,s:'NAPOLI'});deck.push({t:p[1],k:i,s:'AL NORD'});});for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
  const f=g3fwd(),eye=1.1+heightAt(P.x,P.z),grp=new THREE.Group();grp.position.set(P.x+f.x*1.75,eye-.12,P.z+f.z*1.75);grp.rotation.y=yaw;grp.userData.noCam=true;world.add(grp);
  // il cartone su cui Mariuccia ha appoggiato le carte
  const cb=new THREE.Mesh(new THREE.BoxGeometry(1.3,.86,.02),mc('#8a6a46',{rough:1}));cb.position.z=-.03;grp.add(cb);
  const backT=(()=>{const cv=g3Canvas(128,96);const g=cv.g;g.fillStyle='#6a2a24';g.fillRect(0,0,128,96);g.strokeStyle='#e9c46a';g.lineWidth=5;g.strokeRect(6,6,116,84);g.fillStyle='#e9c46a';g.font='bold 34px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText('?',64,50);cv.t.needsUpdate=true;return cv.t;})();
  const backM=new THREE.MeshStandardMaterial({map:backT,roughness:.8}),edge=mc('#efe6d2',{rough:.9});
  const CW=.27,CH=.2,GX=.04,GY=.05;
  deck.forEach((c,i)=>{const cv=g3Canvas(128,96);g3Write(cv,[[c.s,13,c.s==='NAPOLI'?'#b8302a':'#2a5a8a'],[c.t,c.t.length>8?20:26,'#2a2220']],{bg:'#f4ecd8',border:'#c8b48a',bw:6});
    const m=new THREE.Mesh(new THREE.BoxGeometry(CW,CH,.012),[edge,edge,edge,edge,new THREE.MeshStandardMaterial({map:cv.t,roughness:.7}),backM]);
    const col=i%4,row=Math.floor(i/4);m.position.set((col-1.5)*(CW+GX),(1-row)*(CH+GY),0);m.rotation.y=Math.PI;grp.add(m);c.m=m;c.open=0;c.want=0;c.done=false;});
  const sel=new THREE.Mesh(new THREE.BoxGeometry(CW+.04,CH+.04,.004),new THREE.MeshBasicMaterial({color:0xffd060,transparent:true,opacity:.7}));sel.position.z=-.012;grp.add(sel);
  let cur=5,first=null,lock=false,moves=0,pairs=0;
  const place=()=>{const m=deck[cur].m;sel.position.x=m.position.x;sel.position.y=m.position.y;};place();
  const flip=()=>{if(lock)return;const c=deck[cur];if(c.done||c.want)return;c.want=1;tone(660,.04,'triangle',.04);
    if(!first){first=c;return;}moves++;const a=first;first=null;
    if(a.k===c.k){a.done=c.done=true;pairs++;setTimeout(()=>{sfxGood();emote(P,'heart');},350);}
    else{lock=true;setTimeout(()=>{a.want=0;c.want=0;lock=false;tone(330,.06,'triangle',.03);},1100);}};
  const MOV={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1,ArrowUp:-4,KeyW:-4,ArrowDown:4,KeyS:4};
  G3={on:true,ownMove:true,key:(code,down)=>{if(code==='Space'||code==='Enter'){if(down===true)flip();return true;}const d=MOV[code];if(d===undefined)return false;
      if(down===true){const n=cur+d;if(n>=0&&n<12&&!(Math.abs(d)===1&&Math.floor(n/4)!==Math.floor(cur/4))){cur=n;place();tone(520,.02,'square',.015);}}return true;},
    tap:(x,y)=>{let b=0,bd=1e9;const v=new THREE.Vector3();deck.forEach((c,i)=>{c.m.getWorldPosition(v);v.project(camera);const d=Math.hypot((v.x+1)/2-x,(1-v.y)/2-y);if(d<bd){bd=d;b=i;}});cur=b;place();flip();},dbg:()=>({deck,select:i=>{cur=i;place();flip();}})};
  return new Promise(res=>{const h=dt=>{if(tk!==TOKEN){world.remove(grp);g3Stop(h);res(moves);return;}
      for(const c of deck){c.open+=(c.want-c.open)*Math.min(1,dt*9);c.m.rotation.y=Math.PI*(1-c.open);c.m.position.z=Math.sin(c.open*Math.PI)*.06;}
      sel.material.opacity=.45+Math.sin(performance.now()/180)*.25;
      g3Set('  ·  coppie '+pairs+' di 6  ·  mosse '+moves);
      if(pairs>=6&&!lock){setTimeout(()=>{world.remove(grp);},900);g3Stop(h);setTimeout(()=>res(moves),900);}};
    hooks.push(h);});}
