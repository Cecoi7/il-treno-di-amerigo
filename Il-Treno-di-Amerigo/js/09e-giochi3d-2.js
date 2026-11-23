"use strict";
/* ================= gli altri giochi, tutti in 3D e in prima persona, senza tempo limite =================
   4 · Rimbalzi sul mare (Napoli): tieni premuto SPAZIO per la forza, mira con lo sguardo, il sasso salta davvero sull'acqua
   5 · Le parole del Nord (treno): le carte di Mariuccia si girano davanti agli occhi
   6 · Le tabelline (Modena): la lavagna vera e tre lavagnette per terra: si cammina su quella giusta
   7 · Il violino di Alcide (Modena): le note arrivano lungo tre corde luminose fino all'archetto
   8 · La mazurka con Rosa (Natale): Rosa balla davanti a te, tu ripeti i passi
   G3.key(code,down) riceve i tasti: down=true premuto, false lasciato, null ripetuto (tenuto giù). G3.tap(x,y) i tocchi sullo schermo. */
const g3fwd=()=>({x:-Math.sin(yaw),z:-Math.cos(yaw)}),g3right=()=>({x:Math.cos(yaw),z:-Math.sin(yaw)});
// una scritta disegnata su una tela, per lavagne e carte
function g3Canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.anisotropy=4;return {c,g:c.getContext('2d'),t};}
function g3Write(cv,lines,o){o=o||{};const {c,g,t}=cv,w=c.width,h=c.height;g.fillStyle=o.bg||'#2e4a3a';g.fillRect(0,0,w,h);
  if(o.chalk){g.globalAlpha=.08;for(let i=0;i<60;i++){g.fillStyle='#ffffff';g.fillRect(Math.random()*w,Math.random()*h,Math.random()*40,1);}g.globalAlpha=1;}
  if(o.border){g.strokeStyle=o.border;g.lineWidth=o.bw||10;g.strokeRect(o.bw/2||5,o.bw/2||5,w-(o.bw||10),h-(o.bw||10));}
  g.textAlign='center';g.textBaseline='middle';lines.forEach(([s,size,col],i)=>{g.font='bold '+size+'px Georgia,"Times New Roman",serif';g.fillStyle=col||'#f2f0e6';g.fillText(s,w/2,h*(i+1)/(lines.length+1));});t.needsUpdate=true;}

/* ---------- 4 · Rimbalzi sul mare ---------- */
async function giocoRimbalzi(rival,throws){const tk=TOKEN;throws=throws||3;
  g3Hud('Rimbalzi sul mare','tieni premuto SPAZIO per caricare, lascia per tirare · guarda basso, verso l\'acqua: più il tiro è piatto e forte, più rimbalza');
  if(rival){P.x=rival.x-1.4;P.z=rival.z;rival.face={x:0,z:1};}yaw=Math.PI;g3FP(-.06);
  await g3Count();if(tk!==TOKEN)return 0;
  const WY=-.45,sm=mc('#8a8580',{rough:.7}),geo=new THREE.SphereGeometry(.07,10,6),ripples=[];
  let best=0,left=throws,charging=false,pw=0,pt=0,stone=null;
  const ripple=(x,z,s)=>{const m=new THREE.Mesh(new THREE.RingGeometry(.12,.2,28),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.75,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,WY+.04,z);m.userData.noMerge=true;world.add(m);ripples.push({m,t:0,s:s||1});};
  const bar=()=>{const n=Math.round(pw*12);return '▮'.repeat(n)+'▯'.repeat(12-n);};
  const launch=()=>{const f=g3fwd(),sp=7+pw*15,pitch=fpPitch,hs=sp*Math.cos(pitch),eye=1.1+heightAt(P.x,P.z);
    const m=new THREE.Mesh(geo,sm);m.scale.set(1,.45,1);m.position.set(P.x+f.x*.4,eye-.12,P.z+f.z*.4);m.userData.noMerge=true;world.add(m);
    stone={m,vx:f.x*hs,vz:f.z*hs,vy:sp*Math.sin(pitch)+.6,skips:0};wave(P,.4);noise(.12,1400,.03,'bandpass');left--;pw=0;};
  G3={on:true,ownMove:true,key:(code,down)=>{if(code!=='Space'&&code!=='Enter')return false;
      if(down===true&&!stone&&left>0&&!charging){charging=true;pt=0;}else if(down===false&&charging){charging=false;launch();}return true;}};
  if(rival){await sleep(300);emote(rival,'excl');}
  return new Promise(res=>{const finish=()=>{for(const r of ripples)world.remove(r.m);g3Stop(h);res(best);};
    const h=dt=>{if(tk!==TOKEN){finish();return;}
      if(charging){pt+=dt*1.1;pw=.5-.5*Math.cos(pt*Math.PI);}   // la forza sale e scende da sola: si lascia quando è al massimo
      if(stone){const s=stone,p=s.m.position;s.vy-=9.8*dt;p.x+=s.vx*dt;p.y+=s.vy*dt;p.z+=s.vz*dt;s.m.rotation.y+=dt*25;
        if(p.y<=WY){const hsp=Math.hypot(s.vx,s.vz),ratio=-s.vy/Math.max(.1,hsp);
          if(hsp>3.4&&ratio<.4){s.skips++;p.y=WY;s.vy=-s.vy*.55+.35;s.vx*=.74;s.vz*=.74;ripple(p.x,p.z,1);tone(880+s.skips*70,.04,'sine',.03);}
          else{ripple(p.x,p.z,1.8);for(let q=0;q<6;q++)puff(p.x,WY+.2,p.z,.25,0xeef4f6,.9,1.5,rr(-.6,.6),rr(-.6,.6));noise(.25,700,.05);world.remove(s.m);
            const n=s.skips;best=Math.max(best,n);stone=null;emote(P,n>5?'excl':n>2?'heart':'drop');toast(n?n+(n===1?' rimbalzo':' rimbalzi'):'Plof! Affondato subito');
            if(left<=0)setTimeout(()=>{if(tk===TOKEN)finish();},1500);}}}
      for(let i=ripples.length-1;i>=0;i--){const r=ripples[i];r.t+=dt;const k=r.t/1.6;r.m.scale.setScalar(1+k*6*r.s);r.m.material.opacity=.75*(1-k);if(k>=1){world.remove(r.m);ripples.splice(i,1);}}
      g3Set('  ·  tiro '+Math.min(throws,throws-left+(stone?0:1))+' di '+throws+'  ·  record '+best+(charging?'  ·  forza '+bar():''));};
    hooks.push(h);});}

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

/* ---------- 8 · La mazurka con Rosa ---------- */
async function giocoMazurka(rosa){const tk=TOKEN;
  g3Hud('La mazurka con Rosa','guarda i passi di Rosa, poi ripetili: ← → ↑ ↓ (o WASD) · ↑ verso di lei, ↓ indietro');g3FP(.06);
  const f=g3fwd(),r=g3right();rosa.path=null;rosa.watch=false;rosa.x=P.x+f.x*3.3;rosa.z=P.z+f.z*3.3;rosa.face={x:-f.x,z:-f.z};
  await g3Count();if(tk!==TOKEN)return 0;
  const DIR={left:[-1,0],right:[1,0],up:[0,1],down:[0,-1]},KEYS={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down'},
    NOTE={up:72,left:67,right:76,down:64},ARW={left:'←',right:'→',up:'↑',down:'↓'};
  const px0=P.x,pz0=P.z,rx0=rosa.x,rz0=rosa.z,anims=[];let input=null,score=0;
  const arT={};for(const d in ARW){const cv=g3Canvas(128,128);cv.g.clearRect(0,0,128,128);cv.g.fillStyle='#ffe8a0';cv.g.font='bold 100px Georgia,serif';cv.g.textAlign='center';cv.g.textBaseline='middle';cv.g.fillText(ARW[d],64,70);cv.t.needsUpdate=true;arT[d]=cv.t;}
  const arrow=new THREE.Sprite(new THREE.SpriteMaterial({map:arT.up,transparent:true,depthTest:false}));arrow.scale.set(.5,.5,1);arrow.visible=false;world.add(arrow);
  const doStep=(a,d,isP)=>{const [sx,sz]=DIR[d],k=isP?1:-1;anims.push({a,bx:a.x,bz:a.z,ox:(r.x*sx+f.x*sz*k)*.42,oz:(r.z*sx+f.z*sz*k)*.42,t:0});tone(midi(NOTE[d]),.3,'triangle',.07);tone(midi(NOTE[d]-12),.32,'sine',.04);};
  const show=async seq=>{for(const d of seq){if(tk!==TOKEN)return;arrow.material.map=arT[d];arrow.visible=true;arrow.position.set(rosa.x,heightAt(rosa.x,rosa.z)+2.05,rosa.z);doStep(rosa,d,false);await sleep(600);arrow.visible=false;await sleep(140);}};
  G3={on:true,ownMove:true,key:(code,down)=>{const d=KEYS[code];if(!d)return code==='Space';if(down===true&&input)input(d);return true;},
    tap:(x,y)=>{if(input)input(y<.3?'up':y>.7?'down':x<.5?'left':'right');}};
  const h=dt=>{for(let i=anims.length-1;i>=0;i--){const q=anims[i];q.t+=dt;const k=Math.min(1,q.t/.38),s=Math.sin(k*Math.PI);q.a.x=q.bx+q.ox*s;q.a.z=q.bz+q.oz*s;q.a.yOff=s*.13;
      if(k>=1){q.a.x=q.bx;q.a.z=q.bz;q.a.yOff=0;anims.splice(i,1);}}};
  hooks.push(h);
  const ROUNDS=[3,4,5,6];
  for(let ri=0;ri<ROUNDS.length&&tk===TOKEN;ri++){const seq=[];for(let i=0;i<ROUNDS[ri];i++)seq.push(pick(['left','right','up','down']));
    g3Set('  ·  giro '+(ri+1)+' di 4  ·  guarda Rosa');await sleep(700);await show(seq);
    let tries=0,ok=false;
    while(tk===TOKEN&&!ok&&tries<2){g3Set('  ·  giro '+(ri+1)+' di 4  ·  tocca a te');let i=0,bad=false;
      await new Promise(done=>{input=d=>{if(anims.some(q=>q.a===P))return;doStep(P,d,true);if(d!==seq[i]){bad=true;input=null;setTimeout(done,300);return;}i++;if(i>=seq.length){input=null;setTimeout(done,300);}};});
      if(!bad){ok=true;score++;sfxGood();emote(rosa,'heart');wave(rosa,.8);}
      else{tries++;sfxBad();emote(rosa,'ask');await sleep(500);if(tries<2){g3Set('  ·  riprova: guarda di nuovo');await show(seq);}}}
    await sleep(450);}
  input=null;g3Stop(h);world.remove(arrow);for(const q of anims){q.a.x=q.bx;q.a.z=q.bz;q.a.yOff=0;}P.x=px0;P.z=pz0;rosa.x=rx0;rosa.z=rz0;return score;}
