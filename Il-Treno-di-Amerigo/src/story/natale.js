"use strict";
async function chNatale(){
  buildPiazza();setPlayer(C.amerigoV,0,10,0);setCam(7,.5);music('natale');
  const Q={soldi:false,castagne:false,neve:false,ballo:false,casa:false};
  hud(TESTI.natale_001,()=>[
    [TESTI.natale_002,Q.castagne],
    [TESTI.natale_003,Q.neve],
    ...(Q.castagne&&Q.neve?[[TESTI.natale_004,Q.ballo]]:[]),
    ...(Q.ballo?[[TESTI.natale_005,Q.casa]]:[])]);
  await card({kick:TESTI.natale_006,title:TESTI.natale_007,sub:TESTI.natale_008,body:TESTI.natale_009,
    notes:{libro:TESTI.natale_010,film:TESTI.natale_011}});
  const derna=actor(C.derna,-8.3,2.4,{name:'Derna'});
  const cast=actor(C.castagnaro,-3.4,-7.6,{name:TESTI.natale_012});
  const rivo=actor(C.rivo,4.2,-5,{name:'Rivo'});
  const k1=actor(C.carluccio,3.2,-7.4,{name:''}),k2=actor(C.bimba,5.4,-8.9,{name:''});k1.watch=k2.watch=false;k1.face={x:0,z:1};k2.face={x:0,z:1};
  const rosa=actor(C.rosa,7,-14,{name:'Rosa'}),alc=actor(C.alcide,7.1,-15.8,{name:'Alcide'});
  const choir=[actor(C.comitato,-5,-23.6,{name:''}),actor(C.maestra,-3,-23.9,{name:''}),actor(C.prete,-1,-23.6,{name:''})];choir.forEach(c=>{c.watch=false;c.face={x:0,z:1};});
  hooks.push(dt=>{if(Math.random()<dt*1.2)emote(choir[Math.floor(Math.random()*3)],'note');if(Math.random()<dt*.3)emote(Math.random()<.5?k1:k2,pick(['heart','excl']));if(Math.random()<dt*.4)emote(rosa,'note');});
  const p1=actor(C.signora,-6.5,12,{name:'',speed:1});p1.path=[[-6.5,12,1],[-6.5,-22,1]];p1.watch=false;
  const p2=actor(C.comitato,6.2,-22,{name:'',speed:1.1});p2.path=[[6.2,-22,1],[6.2,12,1]];p2.watch=false;
  const p3=actor(vary(C.signora),-5.8,-20,{name:'',speed:.9});p3.path=[[-5.8,-20,2],[-5.8,8,2]];p3.watch=false;const p4=actor(vary(C.alcide),5.6,9,{name:'',speed:.9});p4.path=[[5.6,9,1],[5.6,-16,3]];p4.watch=false;
  miniMark(rivo);miniMark(rosa);
  derna.markFn=()=>!Q.soldi||(Q.ballo&&!Q.casa);cast.markFn=()=>Q.soldi&&!Q.castagne;rivo.markFn=()=>!Q.neve;rosa.markFn=()=>Q.castagne&&Q.neve&&!Q.ballo;
  cineOn();camSet([6,26,-18],[6,20,-28]);await fade(false);
  await camTo([-4,9,-4],[0,3,-20],4500);
  await N(TESTI.natale_013,TESTI.natale_014);
  await camTo(behind(0,10,0,7,4.5)[0],[0,1.1,10],2400);
  await N(TESTI.natale_015,TESTI.natale_016);
  cineOff();
  talk(derna,TESTI.natale_017,async()=>{
    if(!Q.soldi){await say('Derna',TESTI.natale_018,C.derna);await say('Derna',TESTI.natale_019,C.derna);Q.soldi=true;sfxPick();toast(TESTI.natale_020);return;}
    if(!Q.ballo){await say('Derna',Q.castagne?TESTI.natale_021:TESTI.natale_022,C.derna);return;}
    if(Q.casa)return;
    await N(TESTI.natale_023,TESTI.natale_024);
    await say('Derna',TESTI.natale_025,C.derna);
    const c=await choose('Amerigo','…',[TESTI.natale_026,TESTI.natale_027,TESTI.natale_028],C.amerigo);
    await say('Derna',[TESTI.natale_029,TESTI.natale_030,TESTI.natale_031][c],C.derna);
    emote(derna,'heart');await say('Derna',TESTI.natale_032,C.derna);
    emote(P,'heart');Q.casa=true;});
  talk(cast,TESTI.natale_033,async()=>{
    if(!Q.soldi){await say(TESTI.natale_012,TESTI.natale_034,C.castagnaro);return;}
    if(Q.castagne){await say(TESTI.natale_012,TESTI.natale_035,C.castagnaro);return;}
    await say('Amerigo',TESTI.natale_036,C.amerigo);
    await say(TESTI.natale_012,TESTI.natale_037,C.castagnaro);
    for(let i=0;i<6;i++)puff(cast.x,1,cast.z+.4,.15,0xffd080,.7,rr(.5,1.5),rr(-1,1),rr(-.5,1),true);sfxPick();
    await N(TESTI.natale_038,TESTI.natale_039);
    Q.castagne=true;});
  talk(rivo,TESTI.natale_040,async()=>{
    if(Q.neve){await say('Rivo',TESTI.natale_041,C.rivo);return;}
    await say('Rivo',TESTI.natale_042,C.rivo);
    const c=await choose('Amerigo','…',[TESTI.natale_043,TESTI.natale_044],C.amerigo);
    await say('Rivo',c===0?TESTI.natale_045:TESTI.natale_046,C.rivo);
    await fade(true);for(const [a,x,z] of [[rivo,2.6,-10.7],[k1,3.2,-7.3],[k2,5.4,-8.8]]){a.x=x;a.z=z;a.watch=false;a.face={x:0,z:1};}
    P.x=3.6;P.z=-2.6;P.face={x:0,z:-1};yaw=0;camSnap=true;await fade(false);
    const sc=await giocoNeve([rivo,k1,k2],60);
    rivo.x=4.2;rivo.z=-5;rivo.watch=true;STATS.neve=sc;emote(rivo,sc>=8?'excl':'heart');
    await say('Rivo',sc>=8?sc+' colpi! Ma tu sei un cecchino, altro che napoletano!':sc>=4?TESTI.natale_047:TESTI.natale_048,C.rivo);
    Q.neve=true;});
  talk(rosa,TESTI.natale_049,async()=>{
    if(!(Q.castagne&&Q.neve)){await say('Rosa',TESTI.natale_050,C.rosa);return;}
    if(Q.ballo){await say('Rosa',TESTI.natale_051,C.rosa);return;}
    await say('Rosa',TESTI.natale_052,C.rosa);
    await N(TESTI.natale_053,TESTI.natale_054);
    await fade(true);P.x=4;P.z=-.6;yaw=0;camSnap=true;const sc0=giocoMazurka(rosa);await fade(false);const sc=await sc0;
    STATS.ballo=sc;emote(rosa,'heart');
    await say('Rosa',sc>=3?TESTI.natale_055:TESTI.natale_056,C.rosa);
    await say('Alcide',TESTI.natale_057,C.alcide);emote(alc,'note');
    await N(TESTI.natale_058,TESTI.natale_059);
    Q.ballo=true;});
  talk(alc,TESTI.natale_060,async()=>{await say('Alcide',Q.ballo?TESTI.natale_061:TESTI.natale_062,C.alcide);});
  await waitUntil(()=>Q.casa&&!interacting);
  await fade(true);
  // la cucina di Derna
  buildKitchen();setPlayer(C.amerigoN,0,2.2,0);setCam(4.6,.8);music('ninna');
  const K2={talk:false,bed:false};
  hud(TESTI.natale_063,()=>[[TESTI.natale_064,K2.talk],...(K2.talk?[[TESTI.natale_065,K2.bed]]:[])]);
  const d2=actor(C.derna,1.3,-1.3,{name:'Derna'});d2.markFn=()=>!K2.talk;
  await fade(false);
  await cut(async()=>{await N(TESTI.natale_066,TESTI.natale_067);});
  talk(d2,TESTI.natale_064,async()=>{if(K2.talk){await say('Derna',TESTI.natale_068,C.derna);return;}
    await say('Amerigo',TESTI.natale_069,C.amerigo);emote(d2,'dots');
    await say('Derna',TESTI.natale_070,C.derna);
    await say('Derna',TESTI.natale_071,C.derna);
    const c=await choose('Amerigo','…',[TESTI.natale_072,TESTI.natale_073,TESTI.natale_074],C.amerigo);
    if(c===2)await N(TESTI.natale_075,TESTI.natale_076);
    else await say('Derna',c===0?TESTI.natale_077:TESTI.natale_078,C.derna);
    emote(d2,'heart');emote(P,'heart');
    await say('Derna',TESTI.natale_079,C.derna);
    await say('Amerigo',TESTI.natale_080,C.amerigo);emote(d2,'excl');
    await N(TESTI.natale_081,TESTI.natale_082);
    K2.talk=true;});
  spot(-2.6,-.9,TESTI.natale_065,async()=>{
    await N(TESTI.natale_083,TESTI.natale_084);
    await N(TESTI.natale_085,TESTI.natale_086);
    K2.bed=true;},()=>K2.talk&&!K2.bed,1.6);
  await waitUntil(()=>K2.bed&&!interacting);
  await fade(true);
  buildModena();setEnv('day');music('modena');cineOn();camSet([-20,12.5,10],[0,0,-15]);await fade(false);
  await N(TESTI.natale_087,TESTI.natale_088);
  await camTo([20,11,-10],[0,0,-20],5000);
  await N(TESTI.natale_089,TESTI.natale_090);
  await fade(true);cineOff();
  await fact(TESTI.natale_091,TESTI.natale_092);
}
