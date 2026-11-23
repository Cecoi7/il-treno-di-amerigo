"use strict";
// Napoli, capitolo 1: il tavolo del Comitato nella piazzetta (il cartellino, la visita), la città nuova da scoprire, le comparse povere
function napoliExtra(Q){
  const found=(k,t)=>{if(Q.extra.has(k))return;Q.extra.add(k);STATS.scoperto++;toast((t||'Scoperta')+' · '+Q.extra.size+'/8');refresh();};
  // il tavolo del Comitato nella piazzetta della fontana, con lo striscione sul muro
  box(-5.4,0,-15,.6,.78,2.2,mat(texWood()));box(-5.4,.78,-15.5,.36,.04,.5,mc('#ece4d0'),{collide:false});box(-5.4,.78,-14.6,.1,.12,.1,mc('#3a2a20'),{collide:false});
  insegna(TESTI.napoli_001,-6.95,3.3,-15,Math.PI/2,5.2,'#f0e6cc','#b8302a');
  const comp=actor(C.comitato,-6.2,-15,{name:TESTI.napoli_002});comp.face={x:1,z:0};comp.markFn=()=>Q.mamma&&!Q.cart;
  const docD=Object.assign({},C.adulto,{coat:'#ece8dc',shirt:'#ece8dc',pants:'#3a3a40',hair:'#8a8278'});const doc=actor(docD,-6.2,-19.2,{name:TESTI.napoli_003});doc.face={x:1,z:0};
  for(const [x,z,d] of [[-4.6,-12.8,C.vicinaG],[-3.9,-12.5,C.bimba],[-4.6,-17.4,C.vicinaG],[-3.9,-17.7,C.carluccio]]){const a=actor(poor(d),x,z,{name:''});a.watch=false;a.face={x:-1,z:z<-15?.6:-.6};}
  talk(comp,TESTI.napoli_004,async()=>{
    if(!Q.mamma){await say(TESTI.napoli_002,TESTI.napoli_005,C.comitato);return;}
    if(Q.cart){await say(TESTI.napoli_002,TESTI.napoli_006,C.comitato);return;}
    cineOn();camSet([1.4,4.2,-8.6],[-5,1.2,-15]);{const c=camTo([-2.2,2.3,-12.6],[-6,1.1,-15],4000);
      await N(TESTI.napoli_007);await c;}
    await say(TESTI.napoli_002,TESTI.napoli_008,C.comitato);
    await choose('Amerigo','…',[TESTI.napoli_009,TESTI.napoli_010],C.amerigo);
    await say(TESTI.napoli_002,TESTI.napoli_011,C.comitato);
    const c2=await choose('Amerigo','…',['Sette.',TESTI.napoli_012],C.amerigo);
    await say(TESTI.napoli_002,c2===1?TESTI.napoli_013:TESTI.napoli_014,C.comitato);
    await say(TESTI.napoli_002,TESTI.napoli_015,C.comitato);
    await camTo([-2.6,2.3,-17],[-6.2,1.2,-19.2],1800);
    await say(TESTI.napoli_003,TESTI.napoli_016,docD);
    await choose('Amerigo','…',['Trentatré!',TESTI.napoli_017],C.amerigo);
    await say(TESTI.napoli_003,TESTI.napoli_018,docD);emote(doc,'heart');
    await camTo([-2.2,2.3,-12.6],[-6,1.1,-15],1500);
    await say(TESTI.napoli_002,TESTI.napoli_019,C.comitato);
    sfxGood();emote(P,'excl');toast(TESTI.napoli_020);
    await N(TESTI.napoli_021);
    cineOff();Q.cart=true;guideFn=()=>[0,-42];refresh();});
  // lo strillone dei giornali, nella piazzetta
  const str=actor(poor(C.carluccio),3.6,-13,{name:TESTI.napoli_022});
  talk(str,TESTI.napoli_023,async()=>{await say(TESTI.napoli_022,TESTI.napoli_024,C.carluccio);
    const c=await choose('Amerigo','…',[TESTI.napoli_025,TESTI.napoli_026],C.amerigo);
    await say(TESTI.napoli_022,c===0?TESTI.napoli_027:TESTI.napoli_028,C.carluccio);found('strillone',TESTI.napoli_022);});
  // la comare del mercato, che sparge le voci
  const com=actor(poor(C.vicinaG),-50,-24.5,{name:TESTI.napoli_029});
  talk(com,TESTI.napoli_030,async()=>{await say(TESTI.napoli_029,TESTI.napoli_031,C.vicinaG);
    const c=await choose('Amerigo','…',[TESTI.napoli_032,TESTI.napoli_033],C.amerigo);
    await say(TESTI.napoli_029,c===0?TESTI.napoli_034:TESTI.napoli_035,C.vicinaG);
    await N(TESTI.napoli_036);found('comare',TESTI.napoli_037);});
  // il fotografo ambulante sul lungomare, con la macchina sul treppiede
  {const fx=9.5,fz=12.4;const g=new THREE.Group();for(const a of [0,2.1,4.2]){const l=new THREE.Mesh(CG.box,mc('#3a2a20'));l.scale.set(.04,1.3,.04);l.position.set(Math.cos(a)*.22,.62,Math.sin(a)*.22);l.rotation.set(Math.sin(a)*.18,0,-Math.cos(a)*.18);g.add(l);}
    const cam=new THREE.Mesh(CG.box,mc('#1a1614',{rough:.4}));cam.scale.set(.32,.3,.42);cam.position.y=1.38;g.add(cam);const cl=new THREE.Mesh(CG.box,mc('#141212',{rough:1}));cl.scale.set(.42,.34,.36);cl.position.set(0,1.4,-.32);g.add(cl);g.position.set(fx,0,fz);world.add(g);wall(fx-.3,fz-.3,fx+.3,fz+.3);
    const ph=actor(poor(C.castagnaro),fx-.9,fz-.3,{name:TESTI.napoli_038});
    talk(ph,TESTI.napoli_039,async()=>{await say(TESTI.napoli_038,TESTI.napoli_040,C.castagnaro);
      await choose('Amerigo','…',[TESTI.napoli_041,TESTI.napoli_042],C.amerigo);await say(TESTI.napoli_038,TESTI.napoli_043,C.castagnaro);
      tone(1500,.05,'square',.04);const fl=document.createElement('div');fl.style.cssText='position:fixed;inset:0;background:#fff;opacity:.9;z-index:50;pointer-events:none;transition:opacity .6s';document.body.appendChild(fl);setTimeout(()=>{fl.style.opacity='0';setTimeout(()=>fl.remove(),700);},60);
      await N(TESTI.napoli_044);found('foto',TESTI.napoli_045);});}
  // il borsaro nero al mercato
  const bor=actor(Object.assign(poor(C.castagnaro),{hat:'#2a2a2e'}),-46,-4,{name:TESTI.napoli_046});
  talk(bor,TESTI.napoli_047,async()=>{await say(TESTI.napoli_046,TESTI.napoli_048,C.castagnaro);
    const c=await choose('Amerigo','…',[TESTI.napoli_049,TESTI.napoli_050],C.amerigo);
    await say(TESTI.napoli_046,c===0?TESTI.napoli_051:TESTI.napoli_052,C.castagnaro);found('borsaro',TESTI.napoli_053);});
  // la mensa del popolo nel largo, con la fila
  const men=actor(poor(C.lavandaia),-12.5,-48.7,{name:TESTI.napoli_054});men.face={x:0,z:1};
  for(let i=0;i<3;i++){const a=actor(poor(pick([C.vicinaG,C.castagnaro,C.tommasino,C.bimba])),-12.3,-46.4+i*1.05,{name:''});a.watch=false;a.face={x:0,z:-1};}
  talk(men,TESTI.napoli_055,async()=>{await say(TESTI.napoli_054,TESTI.napoli_056,C.lavandaia);
    const c=await choose('Amerigo','…',[TESTI.napoli_057,TESTI.napoli_058],C.amerigo);
    if(c===1)await N(TESTI.napoli_059);
    await say(TESTI.napoli_054,c===0?TESTI.napoli_060:TESTI.napoli_061,C.lavandaia);emote(men,'heart');emote(P,'heart');found('mensa',TESTI.napoli_062);});
  // il muratore che sgombra le macerie
  const mur=busy(poor(C.castagnaro),-15,-37,'sweep',{fx:1,fz:0,name:TESTI.napoli_063});
  talk(mur,TESTI.napoli_064,async()=>{await say(TESTI.napoli_063,TESTI.napoli_065,C.castagnaro);
    await choose('Amerigo','…',[TESTI.napoli_066,TESTI.napoli_067],C.amerigo);await say(TESTI.napoli_063,TESTI.napoli_068,C.castagnaro);found('muratore',TESTI.napoli_069);});
  ballKids(-22,-42,-16.5,-42);
  // la chiesa senza tetto
  spot(-21.25,-49.4,TESTI.napoli_070,async()=>{await N(TESTI.napoli_071);found('chiesa',TESTI.napoli_072);},()=>!Q.extra.has('chiesa'),2.4);
  // la vicina di casa, seduta fuori dal basso: conosce mammà da sempre
  {const pd=Object.assign(poor(C.vicinaG),{hair:'#8a8278'});const pa=busy(pd,-1.9,-7.7,'sit',{fx:1,fz:0,seat:.47,name:TESTI.napoli_073});sedia(-2,-7.7,Math.PI/2);
    talk(pa,TESTI.napoli_074,async()=>{
      if(!Q.mamma){await say(TESTI.napoli_073,TESTI.napoli_075,pd);return;}
      await say(TESTI.napoli_073,TESTI.napoli_076,pd);
      const c=await choose('Amerigo','…',[TESTI.napoli_077,TESTI.napoli_078],C.amerigo);
      await say(TESTI.napoli_073,c===0?TESTI.napoli_079:TESTI.napoli_080,pd);
      await say(TESTI.napoli_073,TESTI.napoli_081,pd);
      await N(TESTI.napoli_082);emote(pa,'heart');STATS.uovo=1;found('pacchiana',TESTI.napoli_073);});}
  // chi non ha niente: seduti per terra contro il muro, con la mano tesa o la testa tra le ginocchia
  const MEND=[[TESTI.napoli_083,TESTI.napoli_084,TESTI.napoli_085],[TESTI.napoli_086,TESTI.napoli_087,TESTI.napoli_088],[TESTI.napoli_089,"Arriveranno.",TESTI.napoli_090]];
  [[2.15,-11.5,-1,0,C.nicola],[-29.3,-30,1,0,C.vicinaG],[-59.3,-36,1,0,C.castagnaro],[-24.3,-38,1,0,C.carmela],[-36,9.6,0,1,C.vicinaG]].forEach(([x,z,fx,fz,d],i)=>{const a=busy(poor(d),x,z,'sit',{fx,fz,seat:.05,name:i<3?TESTI.napoli_091:''});
    hooks.push(dt=>{if(Math.random()<dt*.06)emote(a,'drop');});
    if(i<3){const [l1,c1,l2]=MEND[i];talk(a,TESTI.napoli_092,async()=>{await say(TESTI.napoli_091,l1,d);await choose('Amerigo','…',[c1],C.amerigo);await say(TESTI.napoli_091,l2,d);});}});
  // gente che passa: povera, di fretta, con le ceste e i bambini dietro
  const D=[C.vicinaG,C.lavandaia,C.castagnaro,C.comitato,C.tommasino,C.bimba,C.carluccio];
  for(const p of [[[-27.5,6],[-27.5,-48]],[[-56,-40],[-40,-40],[-40,-6],[-56,-6]],[[-24,-34],[-10,-34],[-10,-44],[-24,-44]],[[-62,14],[-42,14]],[[-27.5,-20],[-27.5,4]],[[-44,-36],[-58,-14]],[[-6,-29.2],[-24,-29.2]]]){const a=actor(poor(pick(D)),p[0][0],p[0][1],{name:'',speed:.8+R()*.5});a.path=p.map(q=>[q[0],q[1],1+R()*3]);a.watch=false;}
  // come in un film: la prima volta nel mercato e nel largo la macchina da presa si prende un momento
  (async()=>{await waitUntil(()=>P&&P.x<-36&&P.z<-1&&P.z>-45&&!interacting&&!cineMode);
    await cut(async()=>{cineOn();camSet([-33,3,-6],[-48,2,-20]);const c=camTo([-38,9,-2],[-50,1.5,-30],5200);
      await N(TESTI.napoli_093);await c;
      camTo([-44,6,-8],[-48,7,-24],2600);await N(TESTI.napoli_094);
      await say(TESTI.napoli_095,TESTI.napoli_096,C.lavandaia);cineOff();});
    const got=await giocoPezze([-58,-38,-42,-6],12,55);if(!P)return;const add=Math.min(5-Q.pezze,Math.ceil(got/3));
    if(add>0){Q.pezze+=add;STATS.pezze+=add;refresh();}STATS.vento=got;
    toast(got+' pezze prese al volo'+(add>0?' · +'+add+' da vendere':''));
    await cut(async()=>{await N(got>=9?TESTI.napoli_097:got>=5?TESTI.napoli_098:TESTI.napoli_099);});})();
  (async()=>{await waitUntil(()=>P&&P.x>-25&&P.x<-8.5&&P.z<-31&&P.z>-51&&!interacting&&!cineMode);
    await cut(async()=>{cineOn();camSet([-10,4.4,-32],[-18,3,-50]);const c=camTo([-22,7,-33],[-15,4,-52],5200);
      await N(TESTI.napoli_100);await c;cineOff();});})();
}
async function chNapoli(){
  buildNapoli('day');setPlayer(C.amerigo,0,13,0);setCam(7,.45);music('napoli');
  const Q={pezze:0,seen:new Set(),tommy:false,stones:false,madda:false,mamma:false,cart:false,extra:new Set()};
  const ready=()=>Q.pezze>=5&&Q.seen.size>=3;
  hud(TESTI.napoli_101,()=>[
    ['Raccogli le pezze da vendere ('+Q.pezze+'/5)',Q.pezze>=5],
    ['Gioco delle scarpe: guarda le scarpe di 3 persone ('+Math.min(3,Q.seen.size)+'/3)',Q.seen.size>=3],
    ...(ready()?[[TESTI.napoli_102,Q.stones]]:[]),
    ...(Q.stones?[[TESTI.napoli_103,Q.madda]]:[]),
    ...(Q.madda?[[TESTI.napoli_104,Q.mamma]]:[]),
    ...(Q.mamma?[[TESTI.napoli_105,Q.cart]]:[]),
    ...(Q.cart?[[TESTI.napoli_106,false]]:[]),
    ['Facoltativo: scopri la Napoli del dopoguerra ('+Q.extra.size+'/8)',Q.extra.size>=8]]);
  await card({kick:TESTI.napoli_107,title:TESTI.napoli_108,sub:TESTI.napoli_109,body:TESTI.napoli_110,
    notes:{libro:TESTI.napoli_111,film:TESTI.napoli_112}});
  const mamma=actor(C.mamma,-1.5,1.6,{name:TESTI.napoli_113});
  const tommy=actor(C.tommasino,5.6,21.6,{name:'Tommasino'});
  const madda=actor(C.maddalena,6.2,-16,{name:'Maddalena'});
  const acq=actor(C.acqua,-12,15.4,{name:"L'acquafrescaio"});
  mamma.markFn=()=>Q.madda&&!Q.mamma;tommy.markFn=()=>ready()&&!Q.stones;miniMark(tommy);madda.markFn=()=>Q.stones&&!Q.madda;
  ballKids(-22,12.5,-17,12.5);dog(-3,-10);
  const walker=actor(C.vicinaG,-20,11,{name:'',speed:1});walker.path=[[-20,11,2],[20,11,2]];walker.watch=false;
  const walker2=actor(C.comitato,1,-30,{name:'',speed:1.1});walker2.path=[[1,-30,1],[-1,-6,1]];walker2.watch=false;
  // come in un film: la macchina da presa scende sulla città ferita, passa sopra il mercato e il largo, e arriva al mare
  cineOn();camSet([-18,46,74],[-26,2,-30]);await fade(false);
  {const c=camTo([-38,34,40],[-22,2,-44],6500);await N(TESTI.napoli_114);await c;}
  {const c=camTo([-14,9,26],[-6,2,-10],5000);await N(TESTI.napoli_115);await c;}
  await camTo([-6,5,30],[0,2,5],3600);await camTo(behind(0,13,0,7,4.5)[0],[0,1.1,13],1800);
  await N(TESTI.napoli_116,TESTI.napoli_117);
  await N(TESTI.napoli_118);
  await N(TESTI.napoli_119,TESTI.napoli_120);
  await say(TESTI.napoli_121,TESTI.napoli_122,C.mamma);
  cineOff();
  toast(isTouch?TESTI.napoli_123:TESTI.napoli_124);
  // le pezze sono sparse per la città nuova: la strada del porto, il mercato, il vicoletto, il largo, il lungomare in fondo
  [[-27.5,-14],[-56,-38],[-14.5,-29.2],[-20,-46],[-50,14]].forEach(([x,z])=>item(x,z,()=>{if(Q.pezze<5){Q.pezze++;STATS.pezze++;}toast('Pezza trovata '+Q.pezze+'/5');}));
  setTimeout(()=>toast(TESTI.napoli_125),4500);
  napoliExtra(Q);
  const SH=[
    {d:C.nicola,x:1.6,z:-5.6,n:TESTI.napoli_126,good:false,intro:TESTI.napoli_127,ok:TESTI.napoli_128},
    {d:C.signora,x:-1.6,z:-9,n:TESTI.napoli_129,good:true,intro:TESTI.napoli_130,ok:TESTI.napoli_131},
    {d:C.soldato,x:-16,z:15.5,n:TESTI.napoli_132,good:true,intro:TESTI.napoli_133,ok:TESTI.napoli_134},
    {d:C.prete,x:-1.6,z:-25,n:TESTI.napoli_135,good:true,intro:TESTI.napoli_136,ok:TESTI.napoli_137},
    {d:C.pesce,x:14,z:16.5,n:TESTI.napoli_138,good:false,intro:TESTI.napoli_139,ok:TESTI.napoli_140}];
  for(const s of SH){const a=actor(s.d,s.x,s.z,{name:s.n});a.markFn=()=>!Q.seen.has(s.n)&&Q.seen.size<3;
    talk(a,'Guarda le scarpe: '+s.n,async()=>{
      if(Q.seen.has(s.n)){await say(s.n,s.ok,s.d);return;}
      await N(s.intro);
      const c=await choose('Amerigo',TESTI.napoli_141,[TESTI.napoli_142,TESTI.napoli_143],C.amerigo);
      if((c===0)===s.good){sfxGood();STATS.scarpe++;toast(TESTI.napoli_144);emote(P,'heart');}else{sfxBad();emote(P,'ask');await N('Guardo meglio… no, mi sbagliavo. '+(s.good?TESTI.napoli_145:TESTI.napoli_146));}
      Q.seen.add(s.n);await say(s.n,s.ok,s.d);refresh();});}
  talk(acq,TESTI.napoli_147,async()=>{await say("L'acquafrescaio",TESTI.napoli_148,C.acqua);await choose('Amerigo','…',[TESTI.napoli_149,TESTI.napoli_150],C.amerigo);await say("L'acquafrescaio",TESTI.napoli_151,C.acqua);emote(acq,'heart');emote(P,'heart');});
  talk(tommy,TESTI.napoli_152,async()=>{
    if(!ready()){await say('Tommasino',TESTI.napoli_153,C.tommasino);return;}
    if(Q.stones){await say('Tommasino',TESTI.napoli_154,C.tommasino);return;}
    await say('Tommasino',TESTI.napoli_155,C.tommasino);
    await choose('Amerigo','…',[TESTI.napoli_156,TESTI.napoli_157],C.amerigo);
    await say('Tommasino',TESTI.napoli_158,C.tommasino);
    await say('Tommasino',TESTI.napoli_159,C.tommasino);
    const c=await choose('Amerigo','…',[TESTI.napoli_160,TESTI.napoli_161],C.amerigo);
    await say('Tommasino',c===0?TESTI.napoli_162:TESTI.napoli_163,C.tommasino);
    await say('Tommasino',TESTI.napoli_164,C.tommasino);
    const best=await giocoRimbalzi(tommy,3);
    STATS.rimbalzi=best;emote(tommy,best>5?'excl':'heart');
    await say('Tommasino',best>5?'Mannaggia! '+best+' rimbalzi! Va bene, hai vinto tu.':TESTI.napoli_165,C.tommasino);
    await say('Tommasino',TESTI.napoli_166,C.tommasino);Q.stones=true;refresh();});
  talk(madda,TESTI.napoli_167,async()=>{
    if(!Q.stones){await say('Maddalena',TESTI.napoli_168,C.maddalena);return;}
    if(Q.madda){await say('Maddalena',TESTI.napoli_169,C.maddalena);return;}
    await say('Maddalena',TESTI.napoli_170,C.maddalena);
    const c=await choose('Amerigo','…',[TESTI.napoli_171,TESTI.napoli_172],C.amerigo);
    if(c===1){emote(madda,'heart');await say('Maddalena',TESTI.napoli_173,C.maddalena);}
    await say('Maddalena',TESTI.napoli_174,C.maddalena);
    await say('Maddalena',TESTI.napoli_175,C.maddalena);
    await say('Amerigo',TESTI.napoli_176,C.amerigo);
    await say('Maddalena',TESTI.napoli_177,C.maddalena);emote(P,'excl');
    await N(TESTI.napoli_178,TESTI.napoli_179);
    await say('Maddalena',TESTI.napoli_180,C.maddalena);Q.madda=true;});
  talk(mamma,TESTI.napoli_181,async()=>{
    if(!Q.madda){await say(TESTI.napoli_113,Q.pezze<5?TESTI.napoli_182:TESTI.napoli_183,C.mamma);return;}
    if(Q.mamma){await say(TESTI.napoli_113,TESTI.napoli_184,C.mamma);return;}
    await say('Amerigo',TESTI.napoli_185,C.amerigo);
    await say(TESTI.napoli_113,TESTI.napoli_186,C.mamma);emote(mamma,'dots');
    const c=await choose('Amerigo','…',[TESTI.napoli_187,TESTI.napoli_188],C.amerigo);
    await say(TESTI.napoli_113,c===0?TESTI.napoli_189:TESTI.napoli_190,C.mamma);
    await N(TESTI.napoli_191,TESTI.napoli_192);
    await say(TESTI.napoli_113,TESTI.napoli_193,C.mamma);
    Q.mamma=true;guideFn=()=>[-4.6,-15];refresh();});
  await waitUntil(()=>Q.cart&&!interacting);refresh();guideFn=()=>[0,-42];
  await waitUntil(()=>P.z<-40.5&&Math.abs(P.x)<3.5);
  await fade(true);
  // il binario: la partenza
  buildStation('day',TESTI.napoli_194);setPlayer(C.amerigo,6,0,Math.PI/2);setCam(6.5,.4);
  const tr=makeTrain(4);tr.g.position.set(14,-.5,5.6);
  const QS={saluto:false,board:false};
  hud(TESTI.napoli_195,()=>[[TESTI.napoli_196,QS.saluto],...(QS.saluto?[[TESTI.napoli_197,QS.board]]:[])]);
  const m3=actor(C.mamma,3.6,-.6,{name:TESTI.napoli_113});m3.markFn=()=>!QS.saluto;
  const mad=actor(C.maddalena,-3,1.4,{name:'Maddalena'});
  for(let i=0;i<7;i++){const k=actor(vary(pick([C.mariuccia,C.carluccio,C.tommasino,C.bimba])),rr(-12,10),rr(-1.5,2.2),{name:''});k.watch=false;const mm=actor(vary(pick([C.vicinaG,C.signora,C.mamma,C.lavandaia])),k.x+rr(-1,1),k.z-.8,{name:''});mm.watch=false;if(R()<.5)hooks.push(dt=>{if(Math.random()<dt*.2)emote(R()<.5?k:mm,pick(['heart','drop','dots']));});}
  cineOn();camSet([-10,5,11],[0,1.5,4]);await fade(false);steamWhistle();await camTo(behind(6,0,Math.PI/2,6.5,4)[0],[6,1.1,0],3500);
  await N(TESTI.napoli_198,TESTI.napoli_199);
  cineOff();
  talk(mad,TESTI.napoli_167,async()=>{await say('Maddalena',QS.saluto?TESTI.napoli_200:TESTI.napoli_201,C.maddalena);});
  talk(m3,TESTI.napoli_196,async()=>{if(QS.saluto){await say(TESTI.napoli_113,TESTI.napoli_202,C.mamma);return;}
    // la scena dell'addio: il binario sparisce, resta solo la sua faccia; e torna la ninna nanna del ricovero
    cineOn();music('ninna');primoPiano(m3,7000);
    await say(TESTI.napoli_113,TESTI.napoli_203,C.mamma);
    const c=await choose('Amerigo','…',[TESTI.napoli_204,TESTI.napoli_205],C.amerigo);
    controCampo(m3,4000);
    if(c===0){await N(TESTI.napoli_206,TESTI.napoli_207);emote(m3,'heart');}
    else{await N(TESTI.napoli_208,TESTI.napoli_209);}
    expr(m3,'sad',6);primoPiano(m3,5000,{d0:1.3,d1:.78,side:.2});await sleep(900);
    await say(TESTI.napoli_113,TESTI.napoli_210,C.mamma);await sleep(700);cineOff();QS.saluto=true;});
  spot(-6.5,2.3,TESTI.napoli_211,async()=>{QS.board=true;},()=>QS.saluto&&!QS.board,1.8);
  await waitUntil(()=>QS.board&&!interacting);
  P.g.visible=false;cineOn();camSet([-2,2.4,-2.4],[8,1.4,4]);steamWhistle();
  const go=trainTo(tr,80,10000);await sleep(1200);
  await camTo([1,3,-3],[3.6,1.2,-.6],3000);emote(m3,'dots');
  await N(TESTI.napoli_212,TESTI.napoli_213);
  await go;await fade(true);cineOff();
  await fact(TESTI.napoli_214,TESTI.napoli_215);
}
