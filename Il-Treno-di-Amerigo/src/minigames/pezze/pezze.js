"use strict";
/* ---------- 1 · Le pezze nel vento ---------- */
// area = [x0,x1,z0,z1] dove cadono; n pezze (nessun limite di tempo: finisce quando sono cadute tutte). Sotto ogni pezza un cerchio dorato dice dove sta per cadere.
async function giocoPezze(area,n,dur){const tk=TOKEN;n=n||12;dur=dur||55;g3Hud('Le pezze nel vento','alza gli occhi e corri sotto le pezze prima che tocchino terra · trascina il mouse per guardarti intorno');g3FP(.32);
  await g3Count();if(tk!==TOKEN)return 0;
  const cols=['#e8e0d0','#b84a3a','#3a5a8a','#d8c070','#6a8a5a','#c87aa0','#f2f0ea','#8a6a4a'],rags=[];let caught=0,spawned=0,t=0,next=0,wind=0;
  // in prima persona le pezze cadono davanti agli occhi, un po' a destra o a sinistra, mai alle spalle
  const spawn=()=>{const an=yaw+(R()-.5)*1.5,dd=4.5+R()*7,x=clamp(P.x-Math.sin(an)*dd,area[0],area[1]),z=clamp(P.z-Math.cos(an)*dd,area[2],area[3]),gy=heightAt(x,z);
    const g=new THREE.PlaneGeometry(.8,.55,6,3);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:pick(cols),side:THREE.DoubleSide,roughness:.9,envMapIntensity:.3}));m.position.set(x,gy+9+R()*3,z);m.castShadow=true;m.userData.noMerge=true;m.userData.sh=1;world.add(m);
    const mk=new THREE.Mesh(new THREE.RingGeometry(.32,.5,24),new THREE.MeshBasicMaterial({color:0xffd060,transparent:true,opacity:.5,depthWrite:false}));mk.rotation.x=-Math.PI/2;mk.userData.noMerge=true;world.add(mk);
    rags.push({m,mk,g,base:g.attributes.position.array.slice(),vx:(R()-.5)*1.4,vz:(R()-.5)*1.4,ph:R()*9});spawned++;};
  return new Promise(res=>{const h=dt=>{if(tk!==TOKEN){g3Stop(h);res(caught);return;}t+=dt;next-=dt;wind+=dt;
      if(spawned<n&&next<=0){spawn();next=spawned>6?2.4:3.2;if(spawned===1||R()<.25){for(let k=0;k<8;k++)puff(P.x+rr(-6,6),rr(3,7),P.z+rr(-6,6),.4,0xe8e0d0,2,.3,2.5,0);noise(.6,800,.04,'bandpass');}}
      const gx=Math.sin(wind*.4)*1.1,gz=Math.cos(wind*.31)*.8;
      for(let i=rags.length-1;i>=0;i--){const r=rags[i],p=r.m.position;r.ph+=dt;p.x=clamp(p.x+(r.vx+gx+Math.sin(r.ph*1.3)*.9)*dt,area[0]-1,area[1]+1);p.z=clamp(p.z+(r.vz+gz+Math.cos(r.ph*1.1)*.9)*dt,area[2]-1,area[3]+1);
        const gy=heightAt(p.x,p.z),hh=p.y-gy;p.y-=(1.25+Math.sin(r.ph*2.3)*.35)*dt;r.m.rotation.set(Math.sin(r.ph*2.1)*1.1,r.ph*1.3,Math.cos(r.ph*1.7)*.8);
        // il panno si piega e sventola mentre cade
        const a=r.g.attributes.position;for(let k=0;k<a.count;k++){const bx=r.base[k*3],by=r.base[k*3+1];a.setZ(k,Math.sin(bx*5+r.ph*7)*.08+Math.cos(by*6+r.ph*5)*.05);}a.needsUpdate=true;
        const k=1-Math.min(1,hh/11);r.mk.position.set(p.x,gy+.05,p.z);r.mk.scale.setScalar(.5+k*.8);r.mk.material.opacity=.2+k*.6;
        const dx=P.x-p.x,dz=P.z-p.z;
        if(hh<2.4&&dx*dx+dz*dz<1.7){caught++;sfxPick();emote(P,'heart');for(let q=0;q<7;q++)puff(p.x,p.y,p.z,.12,0xffe080,.6,rr(.5,1.6),rr(-1,1),rr(-1,1),true);world.remove(r.m);world.remove(r.mk);rags.splice(i,1);continue;}
        if(hh<.06){puff(p.x,gy+.1,p.z,.35,0xd8cbb4,1,.3,0,0);tone(180,.08,'triangle',.03);world.remove(r.m);world.remove(r.mk);rags.splice(i,1);}}
      g3Set('  ·  prese '+caught+' su '+n);
      if(spawned>=n&&!rags.length){for(const r of rags){world.remove(r.m);world.remove(r.mk);}g3Stop(h);res(caught);}};
    G3={on:true};hooks.push(h);});}
