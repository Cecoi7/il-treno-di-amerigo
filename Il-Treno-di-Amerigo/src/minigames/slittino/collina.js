"use strict";
/* ---------- 2 · La discesa in slittino ---------- */
// la collina dietro la cascina: un pendio lungo cento metri, coi pioppi ai lati, qualche abete in mezzo e le porte di bandierine
const SLITTA={x0:38,x1:62,z0:-142,z1:-38,top:20};let SLHILL=null;
function slittaHill(){const S=SLITTA,H=(x,z)=>{const k=clamp((S.z1-z)/(S.z1-S.z0),0,1);const edge=Math.min(1,Math.min(x-S.x0,S.x1-x)/3);return S.top*k*Math.max(0,edge)+Math.sin(z*.13)*.3*k;};
  ramps.push({x0:S.x0+1,x1:S.x1-1,z0:S.z0,z1:S.z1,h0:S.top,h1:0,ax:'z'});
  const W=S.x1-S.x0+16,D=S.z1-S.z0+10,g=new THREE.PlaneGeometry(W,D,Math.round(W/1.5),Math.round(D/2));g.rotateX(-Math.PI/2);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i)+(S.x0+S.x1)/2,z=p.getZ(i)+(S.z0+S.z1)/2,inX=x>S.x0&&x<S.x1;const k=clamp((S.z1-z)/(S.z1-S.z0),0,1);let h=S.top*k;if(!inX){const dd=Math.min(Math.abs(x-S.x0),Math.abs(x-S.x1));h=Math.max(0,h-dd*1.6);}p.setY(i,h-.05);}
  g.computeVertexNormals();const t=texSnow().clone();t.needsUpdate=true;t.repeat.set(W/8,D/8);const me=new THREE.Mesh(g,mat(t));me.position.set((S.x0+S.x1)/2,0,(S.z0+S.z1)/2);me.receiveShadow=true;me.userData.noLift=true;world.add(me);
  const trees=[],gates=[];const rn=mulberry(818);
  for(let z=S.z0+4;z<S.z1-2;z+=5){for(const s of [-1,1]){const x=s<0?S.x0-1.5+rn()*1.2:S.x1+.3+rn()*1.2;const tr=treeG(rn()<.6?'pioppo':'spoglio',.9+rn()*.3);tr.position.set(x,H(clamp(x,S.x0+.5,S.x1-.5),z)-.2,z);world.add(tr);}}
  for(let z=S.z0+16;z<S.z1-8;z+=11+rn()*4){const x=S.x0+4+rn()*(S.x1-S.x0-8);const tr=treeG('cipresso',1+rn()*.2);tr.position.set(x,H(x,z),z);world.add(tr);trees.push([x,z]);}
  for(let z=S.z0+12,i=0;z<S.z1-6;z+=9,i++){const cx=S.x0+5+((i*7.3)%1)*0+ (Math.sin(i*1.7)*.5+.5)*(S.x1-S.x0-10),half=1.6;const col=i%2?'#c83a30':'#3a6ab0';
    for(const s of [-1,1]){const px=cx+s*half,py=H(px,z);box(px,py,z,.07,1.3,.07,mc('#3a3030'),{collide:false});const fl=plane(.5,.32,mc(col,{double:true}),px+.25*s,py+1.15,z,0);fl.userData.noMerge=true;}gates.push({x:cx,z,half,done:false});}
  return {H,trees,gates};}
