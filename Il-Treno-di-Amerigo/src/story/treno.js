"use strict";
async function chTreno(){
  const ext=buildCampagna();music('treno');
  await card({kick:TESTI.treno_001,title:TESTI.treno_002,sub:TESTI.treno_003,body:TESTI.treno_004,
    notes:{libro:TESTI.treno_005,film:TESTI.treno_006}});
  // da fuori: il convoglio passa nella nebbia, la macchina da presa lo insegue piano
  cineOn();const t0=now();trainTo(ext,70,17000);
  hooks.push(()=>{const k=Math.min(1,(now()-t0)/17),cx=-46+k*40,tx=ext.g.position.x-8;camera.position.set(cx,2.2+k*1.4,13-k*3);lookT.set(cx*.45+tx*.55,2,0);});
  await fade(false);steamWhistle();
  await N(TESTI.treno_007,TESTI.treno_008);
  await N(TESTI.treno_009);
  await sleep(1200);await fade(true);cineOff();
  const TR=buildTrain();setPlayer(C.amerigo,0,-.4,0);setCam(4.8,.82,true,true);
  const Q={calm:new Set(),words:false,window:false,sleep:false};
  hud(TESTI.treno_010,()=>[['Fai coraggio ai bambini spaventati ('+Q.calm.size+'/3)',Q.calm.size>=3],...(Q.calm.size>=3?[[TESTI.treno_011,Q.words]]:[]),...(Q.words?[[TESTI.treno_012,Q.window]]:[]),...(Q.window?[[TESTI.treno_013,Q.sleep]]:[])]);
  const KIDS=[
    {d:C.mariuccia,x:.88,z:-5.09,n:'Mariuccia',q:TESTI.treno_014,o:[TESTI.treno_015,TESTI.treno_016,TESTI.treno_017],ok:[0],yes:TESTI.treno_018,no:[TESTI.treno_019,TESTI.treno_020]},
    {d:C.carluccio,x:-.88,z:-9.49,n:'Carluccio',q:TESTI.treno_021,o:[TESTI.treno_022,TESTI.treno_023,TESTI.treno_024],ok:[0],yes:TESTI.treno_025,no:[TESTI.treno_026,'Mammaaa!']},
    {d:C.tommasino,x:.88,z:-13.89,n:'Tommasino',q:TESTI.treno_027,o:[TESTI.treno_028,TESTI.treno_029,TESTI.treno_030],ok:[0,2],yes:TESTI.treno_031,no:[TESTI.treno_032]}];
  const kidA={};
  for(const k of KIDS){const a=actor(k.d,k.x,k.z,{name:k.n,fx:0,fz:1});sitDown(a,.44);kidA[k.n]=a;a.markFn=()=>!Q.calm.has(k.n)||(k.n==='Mariuccia'&&Q.calm.size>=3&&!Q.words);
    hooks.push(dt=>{if(!Q.calm.has(k.n)&&Math.random()<dt*.18)emote(a,'drop');});
    talk(a,'Parla con '+k.n,async()=>{
      if(k.n==='Mariuccia'&&Q.calm.size>=3&&!Q.words){
        await say('Mariuccia',TESTI.treno_033,C.mariuccia);
        await fade(true);P.x=0;P.z=a.z+2.5;yaw=0;camSnap=true;const mv0=giocoParole();await fade(false);const mv=await mv0;
        STATS.mosse=mv;emote(a,'heart');await say('Mariuccia',mv<=10?TESTI.treno_034:TESTI.treno_035,C.mariuccia);Q.words=true;refresh();return;}
      if(Q.calm.has(k.n)){await say(k.n,k.yes,k.d);return;}
      await say(k.n,k.q,k.d);const c=await choose('Amerigo',TESTI.treno_036,k.o,C.amerigo);
      if(k.ok.includes(c)){sfxGood();Q.calm.add(k.n);STATS.calmati++;emote(a,'heart');await say(k.n,k.yes,k.d);toast('Coraggio! '+Q.calm.size+'/3');
        if(Q.calm.size===3){TR.phase('trainDusk',10000);await N(TESTI.treno_037,TESTI.treno_038);}}
      else{sfxBad();emote(a,'drop');await say(k.n,k.no[Math.min(k.no.length-1,c-1)]||k.no[0],k.d);await N(TESTI.treno_039);}});}
  miniMark(kidA.Mariuccia);
  // la carrozza piena: bambini seduti che chiacchierano, dormono, guardano fuori, salutano dal vetro
  const free=TR.seats.filter(s=>!(s.k===0&&s.s<0&&s.f<0)&&!(s.k===7&&s.s>0)&&!(s.k===6&&s.s<0&&s.f>0)&&!KIDS.some(k=>Math.abs(k.x-s.x)<.1&&Math.abs(k.z-s.z)<.1)).sort(()=>R()-.5).slice(0,QK==='basso'?8:18);
  const crowd=free.map(s=>{const d=vary(pick([C.bimba,C.carluccio,C.tommasino,C.mariuccia]));if(d.hair==='#8a8278')d.hair='#3a2a20';const a=actor(d,s.x,s.z,{name:'',fx:0,fz:s.f});sitDown(a,.44);a.solid=false;
    const role=pick(['chat','chat','doze','look','look','wave','sad']);a.role=role;if(role==='chat')a.chat=true;if(role==='doze')a.doze=1;if(role==='look'||role==='wave')a.lookY=s.s*s.f*1.05;return a;});
  hooks.push(dt=>{for(const a of crowd){if(a.role==='wave'&&!a.waveT&&Math.random()<dt*.25)wave(a,1.6);
    if(a.role==='sad'&&Math.random()<dt*.12){expr(a,'sad',3);if(R()<.4)emote(a,'drop');}
    if(a.chat&&Math.random()<dt*.06)emote(a,R()<.5?'note':'heart');}});
  // nella penultima panca la seconda signora del Comitato sferruzza
  {const kn=actor(vary(C.comitato),-1.2,-16.09,{name:'',fx:0,fz:1});sitDown(kn,.46);kn.act='knit';kn.solid=false;}
  const com=actor(C.comitato,-.25,-18.3,{name:TESTI.treno_040,fx:0,fz:1});
  guideFn=()=>Q.words&&!Q.window?[1.3,-17]:Q.window&&!Q.sleep?[-1.15,-1.2]:null;
  talk(com,TESTI.treno_041,async()=>{await say(TESTI.treno_040,Q.calm.size<3?TESTI.treno_042:TESTI.treno_043,C.comitato);});
  cineOn();camSet([0,2,-17],[0,1,-2]);await fade(false);steamWhistle();await camTo([0,5.4,2.6],[0,1.1,-.4],3200);
  await N(TESTI.treno_044,TESTI.treno_045);
  await N(TESTI.treno_046,TESTI.treno_047);cineOff();
  spot(1.3,-17,TESTI.treno_048,async()=>{
    // il treno rallenta e si ferma: sul binario le mamme salutano
    await fade(true);TR.station();TR.speed=TR.want=0;cineOn();camSet([.3,1.5,-16.4],[4.5,1.1,-18.2]);await fade(false);
    await N(TESTI.treno_049);
    await N(TESTI.treno_050);
    const c=await choose('Amerigo','E tu?',[TESTI.treno_051,TESTI.treno_052],C.amerigo);
    STATS.cappotto=c===0?'lanciato':'tenuto';
    if(c===0){TR.throwCoat();await sleep(1000);emote(P,'heart');await N(TESTI.treno_053);}
    else await N(TESTI.treno_054);
    if(STATS.uovo){await N(TESTI.treno_055);await say('Tommasino',TESTI.treno_056,C.tommasino);}
    // si riparte: le mamme scivolano via salutando, e intanto viene la sera
    TR.want=11;steamWhistle();await camTo([.3,1.5,-16.4],[4.5,1.1,-13.5],3200);cineOff();
    Q.window=true;TR.phase('trainNight',9000);music('notte');for(const a of crowd)if(R()<.5){a.doze=1;a.chat=false;}
    await N(TESTI.treno_057,TESTI.treno_058);},()=>Q.words&&!Q.window,1.8);
  spot(-1.15,-1.2,TESTI.treno_059,async()=>{Q.sleep=true;},()=>Q.window,1.6);
  await waitUntil(()=>Q.sleep&&!interacting);
  // prima di dormire: la fronte sul vetro, il paesaggio che scorre a strati
  P.g.visible=false;cineOn();await camTo([.5,1.72,-2.1],[-1.69,1.65,-2.1],2600);
  await N(TESTI.treno_060,TESTI.treno_061);
  await sleep(1600);
  await fade(true);cineOff();
  await cut(async()=>{await N(TESTI.treno_062,TESTI.treno_063);});
  await fact(TESTI.treno_064,TESTI.treno_065);
}
