"use strict";
/* ================= animazioni vive in città: i bambini che saltano la corda, il tappeto sbattuto sul filo ================= */
function saltaCorda(x,z,ry){const c=Math.cos(ry||0),s=Math.sin(ry||0),L=3.2;const a=actor(poor(C.bimba),x-c*L/2,z+s*L/2,{name:'',solid:false}),b=actor(poor(C.mariuccia),x+c*L/2,z-s*L/2,{name:'',solid:false}),j=actor(poor(C.carluccio),x,z,{name:'',solid:false});
  for(const k of [a,b,j])k.watch=false;a.face={x:c,z:-s};b.face={x:-c,z:s};j.face={x:-s,z:-c};
  const seg=[],rm=mc('#c8b890',{rough:.9});for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.035,6,4),rm);m.userData.noMerge=true;world.add(m);seg.push(m);}
  let t=Math.random()*5;hooks.push(dt=>{t+=dt*5.2;const gy=heightAt(x,z);for(let i=0;i<seg.length;i++){const u=i/(seg.length-1),off=(u-.5)*L,rad=Math.sin(u*Math.PI)*1.05;seg[i].position.set(x+c*off+s*Math.cos(t)*rad,gy+.95+Math.sin(t)*rad,z-s*off+c*Math.cos(t)*rad);}
    j.yOff=Math.max(0,Math.sin(t+Math.PI*.6))*.38;});}
function tappeto(x,y,z,ry){const g=new THREE.PlaneGeometry(1.4,1,6,4),m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:'#8a2a2a',side:THREE.DoubleSide,roughness:.95}));m.position.set(x,y,z);m.rotation.y=ry||0;m.userData.noMerge=true;world.add(m);
  const base=g.attributes.position.array.slice();let t=Math.random()*4;hooks.push(dt=>{t+=dt;const beat=Math.max(0,Math.sin(t*6))>.92;const a=g.attributes.position;for(let k=0;k<a.count;k++)a.setZ(k,Math.sin(base[k*3]*3+t*4)*.05*(1+(beat?3:0))*(1-base[k*3+1]));a.needsUpdate=true;
    if(beat&&Math.random()<.5)puff(x+rr(-.5,.5),y+rr(-.3,.3),z+rr(-.2,.2),.25,0xd8cbb4,1.4,.3,rr(-.3,.3),.3);});}

// uno stormo di piccioni: beccano per terra, e quando Amerigo si avvicina volano via in cerchio e poi tornano giù
function piccioni(cx,cz,n){const body=mc('#7a7a84',{rough:.8}),wing=mc('#5a5a66',{rough:.8}),birds=[];
  for(let i=0;i<n;i++){const g=new THREE.Group();const b=new THREE.Mesh(CG.box,body);b.scale.set(.12,.11,.22);b.position.y=.08;g.add(b);const h=new THREE.Mesh(CG.box,body);h.scale.set(.08,.08,.08);h.position.set(0,.16,.12);g.add(h);
    const wl=new THREE.Mesh(CG.box,wing),wr=new THREE.Mesh(CG.box,wing);wl.scale.set(.2,.02,.14);wr.scale.set(.2,.02,.14);const pl=new THREE.Group(),pr=new THREE.Group();wl.position.x=-.1;wr.position.x=.1;pl.add(wl);pr.add(wr);pl.position.set(-.05,.12,0);pr.position.set(.05,.12,0);g.add(pl);g.add(pr);
    g.traverse(o=>{o.userData.noMerge=true;});const hx=cx+rr(-2,2),hz=cz+rr(-2,2);g.position.set(hx,heightAt(hx,hz),hz);g.rotation.y=R()*TAU;world.add(g);birds.push({g,pl,pr,hx,hz,ph:R()*9,a:R()*TAU,r:rr(3,6),fly:0,peck:R()*3});}
  let t=0,st=0;hooks.push(dt=>{t+=dt;if(!P)return;const near=Math.hypot(P.x-cx,P.z-cz)<4.5;if(near&&st<=0){st=7;tone(300,.05,'triangle',.015);}if(st>0)st-=dt;
    if(Math.abs(P.x-cx)>40||Math.abs(P.z-cz)>40)return;   // lontani: fermi, non costano niente
    for(const b of birds){b.ph+=dt;const want=st>0?1:0;b.fly+=(want-b.fly)*Math.min(1,dt*(want?3:1.2));const g=b.g;
      if(b.fly>.02){b.a+=dt*(.9+b.r*.05);const fx=cx+Math.cos(b.a)*b.r,fz=cz+Math.sin(b.a)*b.r,fy=heightAt(cx,cz)+4+Math.sin(b.ph)*1.2;
        g.position.set(g.position.x+(fx-g.position.x)*b.fly*dt*3,g.position.y+((b.fly>.5?fy:heightAt(b.hx,b.hz))-g.position.y)*dt*2.5,g.position.z+(fz-g.position.z)*b.fly*dt*3);
        g.rotation.y=-b.a;const f=Math.sin(b.ph*22)*.9;b.pl.rotation.z=f;b.pr.rotation.z=-f;}
      else{b.peck-=dt;if(b.peck<0){b.peck=rr(.6,2.5);g.rotation.y+=rr(-1,1);}g.rotation.x=Math.max(0,Math.sin(b.ph*6))*.35;b.pl.rotation.z=b.pr.rotation.z=0;g.position.x+=(b.hx-g.position.x)*dt;g.position.z+=(b.hz-g.position.z)*dt;}}});}
