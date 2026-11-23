"use strict";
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
