"use strict";
// Modena, capitolo 3: la città vera, oltre il paese. Gente vestita bene, botteghe piene, biciclette; Amerigo la guarda con gli occhi di Napoli
function modenaExtra(Q){
  const found=(k,t)=>{if(Q.extra.has(k))return;Q.extra.add(k);STATS.scoperto++;toast((t||'Scoperta')+' · '+Q.extra.size+'/5');refresh();};
  const D=[C.signora,C.comitato,C.alcide,C.maestra,C.adulto,C.rosa,C.derna];
  for(const p of [[[-82,3.4],[-34,3.4]],[[-36,7.4],[-80,7.4]],[[-64,-30],[-52,-30],[-52,-6],[-64,-6]],[[-42,-2],[-42,-32]],[[-60,4],[-60,-28]],[[-74,5],[-48,5]]]){const a=actor(vary(pick(D)),p[0][0],p[0][1],{name:'',speed:.9+R()*.4});a.path=p.map(q=>[q[0],q[1],1+R()*3]);a.watch=false;}
  for(const [x,z,d] of [[-63,-23.5,C.rosa],[-53,-23.5,C.alcide],[-62.2,-5.2,C.adulto],[-60.8,-2.8,C.signora]]){const a=actor(vary(d),x,z,{name:''});a.watch=false;}
  // il fornaio: il pane bianco
  const forn=actor(Object.assign({},C.alcide,{apron:'#f2f0ea',cap:null,shirt:'#f2f0ea'}),-41,-15,{name:TESTI.modena_001});forn.face={x:-1,z:0};
  talk(forn,TESTI.modena_002,async()=>{await say(TESTI.modena_001,TESTI.modena_003,C.alcide);
    await N(TESTI.modena_004);
    const c=await choose('Amerigo','…',[TESTI.modena_005,TESTI.modena_006],C.amerigo);
    await say(TESTI.modena_001,c===0?TESTI.modena_007:TESTI.modena_008,C.alcide);emote(P,'heart');found('forno',TESTI.modena_009);});
  // l'edicolante
  const edi=actor(vary(C.adulto),-51,-1.6,{name:'L\'edicolante'});edi.face={x:0,z:1};
  talk(edi,TESTI.modena_010,async()=>{await say('L\'edicolante',TESTI.modena_011,C.adulto);
    await choose('Amerigo','…',[TESTI.modena_012,TESTI.modena_013],C.amerigo);await say('L\'edicolante',TESTI.modena_014,C.adulto);found('edicola',TESTI.modena_015);});
  // il vigile in mezzo alla piazza
  const vig=actor(Object.assign({},C.soldato,{cap:'#2a2a3a',shirt:'#2a2a3a',pants:'#2a2a3a',coat:'#2a2a3a'}),-58,-12.4,{name:TESTI.modena_016});
  talk(vig,TESTI.modena_017,async()=>{await say(TESTI.modena_016,TESTI.modena_018,C.soldato);
    await N(TESTI.modena_019);found('vigile',TESTI.modena_020);});
  // i bambini modenesi col pupazzo di neve
  const k1=actor(vary(C.rivo),-43.2,-26.3,{name:TESTI.modena_021});const k2=actor(vary(C.bimba),-41.6,-24.4,{name:''});k2.watch=false;
  talk(k1,TESTI.modena_022,async()=>{await say(TESTI.modena_023,TESTI.modena_024,C.rivo);
    const c=await choose('Amerigo','…',[TESTI.modena_025,TESTI.modena_026],C.amerigo);
    await say(TESTI.modena_023,c===0?TESTI.modena_027:TESTI.modena_028,C.rivo);emote(k1,'heart');emote(k2,'note');found('bambini',TESTI.modena_029);});
  // i ragazzi con lo slittino, dietro la cascina: la discesa dalla collina
  {const sx=24,sz=-15;const g1=actor(vary(C.rivo),sx,sz,{name:TESTI.modena_030}),g2=actor(vary(C.carluccio),sx+1.3,sz-.6,{name:''});g2.watch=false;miniMark(g1);
    const sl=new THREE.Group();for(const s of [-1,1]){const r=new THREE.Mesh(CG.box,mc('#6a4a30'));r.scale.set(.05,.1,1.1);r.position.set(s*.2,.06,0);sl.add(r);}const tp=new THREE.Mesh(CG.box,mat(texSlat()));tp.scale.set(.48,.05,.9);tp.position.y=.16;sl.add(tp);sl.position.set(sx+.7,0,sz+.9);sl.rotation.y=.6;world.add(sl);
    let best=null;
    talk(g1,TESTI.modena_031,async()=>{
      await say(TESTI.modena_032,best!==null?'Un\'altra discesa? Il tuo record è '+best+' bandierine. Fai meglio!':TESTI.modena_033,C.rivo);
      const c=await choose('Amerigo','…',[TESTI.modena_034,TESTI.modena_035],C.amerigo);if(c)return;
      const bx=P.x,bz=P.z;await fade(true);const r=await giocoSlitta(SLHILL);if(!r||!P)return;
      await sleep(600);await fade(true);P.x=bx;P.z=bz;camSnap=true;await fade(false);for(const gt of SLHILL.gates)gt.done=false;
      if(best===null||r.flags>best)best=r.flags;STATS.slitta=Math.max(STATS.slitta||0,r.flags);emote(g1,r.flags>=SLHILL.gates.length-2?'excl':'heart');
      await say(TESTI.modena_032,r.crash>2?TESTI.modena_036:r.flags>=SLHILL.gates.length-2?r.flags+' bandierine su '+r.tot+'! Ma da dove sei uscito, dalle Alpi?':'Non male per uno che la neve l\'ha vista ieri! '+r.flags+' bandierine su '+r.tot+'.',C.rivo);
      await N(TESTI.modena_037);found('slitta',TESTI.modena_038);});}
  // il municipio con la torre dell'orologio
  spot(-58,-31.5,TESTI.modena_039,async()=>{await N(TESTI.modena_040);found('municipio',TESTI.modena_041);},()=>!Q.extra.has('municipio'),2.4);
  // la prima volta in città: la macchina da presa scivola lungo la via Emilia coi portici
  (async()=>{await waitUntil(()=>P&&P.x<-31&&P.z>1&&P.z<9&&!interacting&&!cineMode);
    await cut(async()=>{cineOn();camSet([-31,2.4,5.5],[-50,2.6,4]);const c=camTo([-46,6,7.5],[-70,3,0],5600);
      await N(TESTI.modena_042);await c;cineOff();});})();
  (async()=>{await waitUntil(()=>P&&P.x<-50&&P.x>-66&&P.z<-6&&!interacting&&!cineMode);
    await cut(async()=>{cineOn();camSet([-52,4.2,-4],[-58,4,-30]);const c=camTo([-63,8,-8],[-58,10,-36],5200);
      await N(TESTI.modena_043);await c;cineOff();});})();
}
async function chModena(){
  buildModena();setPlayer(C.amerigo,0,8.2,0);setCam(7.5,.55);music('notte');
  const Q={derna:false,farm:false,rosa:false,rivo:false,hens:0,rivoDone:false,school:false,alcide:false,letter:false,extra:new Set()};
  hud(TESTI.modena_044,()=>[
    [TESTI.modena_045,Q.derna],
    ...(Q.derna?[[TESTI.modena_046,Q.farm]]:[]),
    ...(Q.farm?[[TESTI.modena_047,Q.rosa]]:[]),
    ...(Q.rosa?[[TESTI.modena_048,Q.rivo]]:[]),
    ...(Q.rivo?[['Acchiappa le galline nel recinto ('+Q.hens+'/5)',Q.hens>=5]]:[]),
    ...(Q.hens>=5?[[TESTI.modena_049,Q.school]]:[]),
    ...(Q.school?[[TESTI.modena_050,Q.alcide]]:[]),
    ...(Q.alcide?[[TESTI.modena_051,Q.letter]]:[]),
    ['Facoltativo: scopri la città, oltre il paese ('+Q.extra.size+'/5)',Q.extra.size>=5]]);
  await card({kick:TESTI.modena_052,title:TESTI.modena_053,sub:TESTI.modena_054,body:TESTI.modena_055,
    notes:{libro:TESTI.modena_056,film:TESTI.modena_057}});
  const tr=makeTrain(4);tr.g.position.set(-90,0,14.1);
  P.g.visible=false;cineOn();camSet([-12,3.5,5.2],[-30,1.5,14]);await fade(false);
  steamWhistle();const arr=trainTo(tr,8,7000);await camTo([6,4,5.2],[0,1.5,13],7000);await arr;
  for(let i=0;i<10;i++)puff(rr(-10,6),.3,13.2,.9,0xf2ece4,2,.4,0,-.4);
  await N(TESTI.modena_058,TESTI.modena_059);
  for(let i=0;i<4;i++){const f=actor(pick([C.rosa,C.alcide,C.comitato]),rr(-4.5,4.5),rr(9.8,12.2),{name:''});f.watch=false;hooks.push(dt=>{if(Math.random()<dt*.15)emote(f,pick(['heart','excl']));});}
  const derna=actor(C.derna,2.4,7.4,{name:'Derna'});
  P.g.visible=true;await camTo(behind(0,8.2,0,7.5,5)[0],[0,1.1,8.2],2200);
  await N(TESTI.modena_060,TESTI.modena_061);
  // lei: la musica di Modena entra piano, la macchina da presa va sulla sciarpa rossa
  music('modena');derna.watch=true;await primoPiano(derna,5200,{d0:3.2,d1:1.5,side:.5});await sleep(600);
  cineOff();
  const rosa=actor(C.rosa,11,-19.5,{name:'Rosa'});
  const rivo=actor(C.rivo,9,-15.5,{name:'Rivo'});
  const alcide=actor(C.alcide,2,-25.6,{name:'Alcide'});
  const maestra=actor(C.maestra,-14,-12.8,{name:TESTI.modena_062});
  for(let i=0;i<3;i++){const k=actor(pick([C.rivo,C.bimba,C.carluccio]),-16+i*1.4,-11.4,{name:''});k.watch=false;}
  miniMark(rivo);miniMark(maestra);miniMark(alcide);modenaExtra(Q);
  derna.markFn=()=>!Q.derna||(Q.alcide&&!Q.letter);rosa.markFn=()=>Q.farm&&!Q.rosa;rivo.markFn=()=>Q.rosa&&!Q.rivo||(Q.hens>=5&&!Q.rivoDone);maestra.markFn=()=>Q.hens>=5&&!Q.school;alcide.markFn=()=>Q.school&&!Q.alcide;
  talk(derna,TESTI.modena_063,async()=>{
    if(!Q.derna){
      cineOn();primoPiano(derna,8000);
      await say('Derna',TESTI.modena_064,C.derna);
      await say('Derna',TESTI.modena_065,C.derna);
      const c=await choose('Amerigo','…',[TESTI.modena_066,TESTI.modena_067],C.amerigo);
      await say('Derna',c===0?TESTI.modena_068:TESTI.modena_069,C.derna);emote(derna,'heart');
      await say('Derna',TESTI.modena_070,C.derna);
      cineOff();setDef(P,C.amerigoN);sfxGood();for(let i=0;i<10;i++)puff(P.x,.3,P.z,.15,0xffe080,.7,rr(.5,2),rr(-1.5,1.5),rr(-1.5,1.5),true);toast(TESTI.modena_071);emote(P,'excl');
      await N(TESTI.modena_072,TESTI.modena_073);
      await say('Derna',TESTI.modena_074,C.derna);
      Q.derna=true;derna.x=-8;derna.z=3.2;return;}   // davanti al portico, sulla strada: c'è posto per la macchina da presa nella scena della lettera
    if(Q.alcide&&!Q.letter){
      // la lettera di mammà: Modena tace, torna la ninna nanna; la macchina da presa non si stacca da Derna che legge
      cineOn();music('ninna');primoPiano(derna,9000,{d0:2.2,d1:1.2});
      await say('Derna',TESTI.modena_075,C.derna);
      expr(derna,'sad',8);primoPiano(derna,7000,{d0:1.2,d1:.85,side:.18});
      await say('Derna',TESTI.modena_076,C.derna);
      controCampo(derna,5000);
      await N(TESTI.modena_077,TESTI.modena_078);
      primoPiano(derna,5000,{d0:1.6,d1:1.1});
      await say('Derna',TESTI.modena_079,C.derna);
      STATS.lettera=await choose('Amerigo',TESTI.modena_080,[TESTI.modena_081,TESTI.modena_082,TESTI.modena_083],C.amerigo);
      await say('Derna',TESTI.modena_084,C.derna);emote(derna,'heart');await sleep(600);cineOff();music('modena');Q.letter=true;return;}
    await say('Derna',Q.letter?TESTI.modena_085:TESTI.modena_086,C.derna);});
  talk(rosa,TESTI.modena_047,async()=>{
    if(Q.rosa){await say('Rosa',TESTI.modena_087,C.rosa);return;}
    await say('Rosa',TESTI.modena_088,C.rosa);
    const c=await choose('Amerigo','…',[TESTI.modena_089,TESTI.modena_090],C.amerigo);
    await say('Rosa',c===0?TESTI.modena_091:TESTI.modena_092,C.rosa);emote(P,'heart');
    await N(TESTI.modena_093,TESTI.modena_094);
    await say('Rosa',TESTI.modena_095,C.rosa);Q.rosa=true;},()=>Q.farm);
  talk(rivo,TESTI.modena_096,async()=>{
    if(!Q.rivo){await say('Rivo',TESTI.modena_097,C.rivo);
      const c=await choose('Amerigo','…',[TESTI.modena_098,TESTI.modena_099],C.amerigo);
      await say('Rivo',c===0?TESTI.modena_100:TESTI.modena_101,C.rivo);
      await say('Rivo',TESTI.modena_102,C.rivo);
      Q.rivo=true;toast(TESTI.modena_103);return;}
    if(Q.hens>=5&&!Q.rivoDone){Q.rivoDone=true;emote(rivo,'heart');await say('Rivo',TESTI.modena_104,C.rivo);await say('Rivo',TESTI.modena_105,C.rivo);return;}
    await say('Rivo',Q.hens>=5?TESTI.modena_106:'Dai, che ne mancano '+(5-Q.hens)+'!',C.rivo);},()=>Q.rosa);
  const YARD={x0:10.5,x1:17.5,z0:-13.5,z1:-6.5};const hens=[];
  for(let i=0;i<7;i++){const h=actor('chicken',rr(11.5,16.5),rr(-12.5,-7.5),{solid:false,watch:false});h.chicken=true;h.vx=0;h.vz=0;h.tt=0;hens.push(h);}
  hooks.push(dt=>{for(const h of hens){if(h.caught)continue;const dx=h.x-P.x,dz=h.z-P.z,d=Math.hypot(dx,dz);h.tt-=dt;
      if(d<2.8&&d>.01){const s=3.1;h.vx=dx/d*s+Math.sin(performance.now()/120+h.x)*1.6;h.vz=dz/d*s+Math.cos(performance.now()/130+h.z)*1.6;if(Math.random()<dt*2)tone(1100+Math.random()*300,.04,'square',.02);}
      else if(h.tt<=0){h.tt=rr(.8,2);const a=R()*6.28;const s=R()<.4?0:.7;h.vx=Math.cos(a)*s;h.vz=Math.sin(a)*s;}
      h.x=clamp(h.x+h.vx*dt,YARD.x0+.2,YARD.x1-.2);h.z=clamp(h.z+h.vz*dt,YARD.z0+.2,YARD.z1-.2);
      h.moving=Math.hypot(h.vx,h.vz)>.1;if(h.moving)h.face={x:h.vx,z:h.vz};
      if(Q.rivo&&d<.7&&Q.hens<5&&canMove()){h.caught=true;world.remove(h.g);for(let i=0;i<6;i++)puff(h.x,.4,h.z,.15,0xffffff,.6,rr(.5,1.5),rr(-1.5,1.5),rr(-1.5,1.5));Q.hens++;STATS.galline++;tone(900,.05,'square',.06);tone(600,.08,'square',.05,.05);toast('Presa! '+Q.hens+'/5');refresh();}}});
  talk(maestra,TESTI.modena_107,async()=>{
    if(Q.hens<5){await say(TESTI.modena_062,TESTI.modena_108,C.maestra);return;}
    if(Q.school){await say(TESTI.modena_062,TESTI.modena_109,C.maestra);return;}
    await say(TESTI.modena_062,TESTI.modena_110,C.maestra);
    await fade(true);const sc0=giocoTabelline(maestra,6,{x:-14,z:-11.6,yaw:Math.PI});await fade(false);const sc=await sc0;
    STATS.tabelline=sc;emote(maestra,sc>=5?'heart':'excl');
    await say(TESTI.modena_062,sc>=5?TESTI.modena_111:sc>=3?TESTI.modena_112:TESTI.modena_113,C.maestra);
    await N(TESTI.modena_114,TESTI.modena_115);
    Q.school=true;});
  talk(alcide,TESTI.modena_116,async()=>{
    if(!Q.school){await say('Alcide',TESTI.modena_117,C.alcide);return;}
    if(Q.alcide){await say('Alcide',TESTI.modena_118,C.alcide);return;}
    await say('Alcide',TESTI.modena_119,C.alcide);
    for(const [i,m] of [[0,62],[1,66],[2,69],[3,74]])setTimeout(()=>violin(midi(m),.5),i*420);emote(alcide,'note');
    await sleep(1800);
    await say('Alcide',TESTI.modena_120,C.alcide);
    const pct=await giocoViolino(SONG,96,alcide);STATS.violino=Math.max(STATS.violino,pct);
    emote(alcide,pct>.4?'heart':'excl');
    await say('Alcide',pct>.75?TESTI.modena_121:pct>.4?TESTI.modena_122:TESTI.modena_123,C.alcide);
    await say('Alcide',TESTI.modena_124,C.alcide);
    setDef(P,C.amerigoV);sfxGood();
    await N(TESTI.modena_125,TESTI.modena_126);
    Q.alcide=true;},()=>Q.farm);
  await waitUntil(()=>Q.derna&&!interacting);
  await waitUntil(()=>P.z<-14);
  Q.farm=true;refresh();await cut(async()=>{await N(TESTI.modena_127,TESTI.modena_128);});
  await waitUntil(()=>Q.letter&&!interacting);
  cineOn();camSet([-20,10,10],[0,0,-15]);
  await N(TESTI.modena_129,TESTI.modena_130);
  await camTo([20,8,-10],[0,0,-20],5000);
  await N(TESTI.modena_131,TESTI.modena_132);
  await fade(true);cineOff();
  await fact(TESTI.modena_133,TESTI.modena_134);
}
