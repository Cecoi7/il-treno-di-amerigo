"use strict";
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
