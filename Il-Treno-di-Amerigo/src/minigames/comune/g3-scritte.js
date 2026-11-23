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
