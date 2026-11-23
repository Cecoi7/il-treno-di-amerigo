"use strict";
/* ================= finale: la nostra riflessione, senza spoiler ================= */
// una strofa alla volta: le frasi compaiono piano e restano; SPAZIO, INVIO o clic passano oltre
let poemSkip=null;
addEventListener('pointerdown',e=>{if(poemSkip&&e.target.id!=='cend')poemSkip();});
function poemWait(ms){return new Promise(r=>{const done=()=>{clearTimeout(t);poemSkip=null;r();};const t=setTimeout(done,ms);poemSkip=done;});}
async function poem(stanzas,o){o=o||{};const el=$('#poem'),tk=TOKEN;el.hidden=false;el.className=o.black?'black':'';
  for(const st of stanzas){el.classList.remove('out');el.innerHTML='';
    for(const t of st){if(tk!==TOKEN)return;const p=document.createElement('p');p.textContent=t;el.appendChild(p);void p.offsetWidth;p.classList.add('on');await poemWait(o.hold||2400+t.length*48);}
    await poemWait(1800);el.classList.add('out');await sleep(2700);}
  el.hidden=true;el.className='';el.innerHTML='';}
function musicFade(sec){if(!AC||!MUSG){stopMusic();return sleep(sec*1000);}const g=MUSG.gain,t=AC.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+sec);
  return sleep(sec*1000).then(()=>{stopMusic();g.cancelScheduledValues(AC.currentTime);g.setValueAtTime(1,AC.currentTime);});}
const GRUPPO=[TESTI.finale_001,TESTI.finale_002,TESTI.finale_003,TESTI.finale_004];
function credits(){return new Promise(res=>{const tk=TOKEN,el=$('#credits'),roll=$('#croll'),end=$('#cend');
  roll.innerHTML='<h3>Il Treno di Amerigo</h3><div id="crmap"></div>'+
    '<small>un gioco di</small><p>'+GRUPPO.join('<br>')+'</p>'+
    '<small>liberamente ispirato a</small><p>«Il treno dei bambini» di Viola Ardone (Einaudi, 2019)<br>e al film di Cristina Comencini (2024)</p>'+
    '<small>una nota</small><p>Il gioco si ferma a metà strada, ed è una scelta. Quello che succede dopo, ad Amerigo e alle persone che gli vogliono bene, è scritto nel libro. Andate a leggerlo.</p>'+
    '<small>dedicato</small><p>Ai circa settantamila bambini che tra il 1945 e il 1952 salirono su quei treni,<br>e alle famiglie che li aspettavano dall\'altra parte.</p>'+
    '<small>avvertenza</small><p>Progetto scolastico non ufficiale. Disegni, musiche e testi sono nostri; alcune scene sono semplificate o inventate per il gioco.</p>';
  el.hidden=false;journey($('#crmap'),[...JSTOPS,TESTI.finale_005],4,{delay:2.5,dur:6});end.classList.remove('on');roll.style.transition='none';roll.style.transform='none';roll.style.top='';roll.style.opacity=1;void roll.offsetHeight;
  const dist=innerHeight+roll.offsetHeight,dur=Math.max(34,dist/30);
  roll.style.transition='transform '+dur+'s linear';roll.style.transform='translateY('+(-dist)+'px)';
  // alla fine (o saltando) i titoli sfumano e resta un piccolo congedo al centro
  let shown=false;const show=()=>{if(shown)return;shown=true;poemSkip=null;roll.style.transition='opacity 1.2s ease';roll.style.opacity=0;
    setTimeout(()=>{if(tk!==TOKEN)return;roll.innerHTML='<h3>Il Treno di Amerigo</h3><p>'+GRUPPO.join(' · ')+'</p><small>grazie per aver viaggiato con noi</small>';roll.style.transition='none';roll.style.top='50%';roll.style.transform='translateY(-60%)';void roll.offsetHeight;roll.style.transition='opacity 2.2s ease';roll.style.opacity=1;end.classList.add('on');end.focus();},1300);};
  const tm=setTimeout(show,dur*1000);poemSkip=show;
  end.onclick=()=>{clearTimeout(tm);poemSkip=null;el.hidden=true;end.classList.remove('on');if(tk===TOKEN)res();};});}
// come un trailer: ogni strofa sopra un luogo diverso, con la macchina da presa che scivola piano
async function shot(build,p0,l0,p1,l1,ms){build();cineOn();camSet(p0,l0);camTo(p1,l1,ms);await fade(false);}
async function finale(){
  $('#hud').hidden=true;$('#topbtns').hidden=true;hudFn=null;music('finale');
  await shot(()=>buildNapoli('sunset'),[1,3.1,6],[-.6,3,-8],[-.4,3,-12],[.4,3.2,-30],30000);
  await poem([
    [TESTI.finale_006,TESTI.finale_007,TESTI.finale_008]]);
  await fade(true);
  // carrellata: la macchina da presa corre accanto al treno
  let tr=buildCampagna();tr.g.position.x=-40;trainTo(tr,60,28000);cineOn();const t0=now();
  hooks.push(()=>{const x=tr.g.position.x,k=Math.min(1,(now()-t0)/28);camera.position.set(x-9+k*5,1.9+k*.9,5.2);lookT.set(x-3,1.7,0);});
  await fade(false);
  await poem([[TESTI.finale_009,TESTI.finale_010,TESTI.finale_011]]);
  await fade(true);
  await shot(()=>buildPiazza(),[-6,3.2,10],[0,1.6,-4],[5,2.6,7],[0,1.8,-6],34000);
  await poem([
    [TESTI.finale_012,TESTI.finale_013,TESTI.finale_014]]);
  await fade(true);
  // dentro il treno, di notte: i bambini dormono sulle panche, le lampade accese, fuori il buio che scorre
  await shot(()=>{const T=buildTrain();T.phase('trainNight');Object.assign(T.cur,{lamp:1.5,em:1.4,out:.55,glass:.32,sh:[0,0]});T.cur.col.set(0xffd8a0);
      T.seats.forEach((s,i)=>{if(i%3||(s.k===7&&s.s>0))return;const d=vary(pick([C.bimba,C.carluccio,C.tommasino,C.mariuccia]));if(d.hair==='#8a8278')d.hair='#3a2a20';const a=actor(d,s.x,s.z,{name:'',fx:0,fz:s.f});sitDown(a,.44);a.doze=1;a.watch=false;});},
    [0,1.55,-.6],[0,1.15,-12],[.15,1.4,-3.6],[-.5,1.1,-14],26000);
  await poem([[TESTI.finale_015,TESTI.finale_016]]);
  await fade(true);
  await shot(()=>{buildStation('dusk','MODENA');box(-2.4,0,1.2,.62,.42,.28,mat('#6a4a30'),{collide:false});box(-2.4,.42,1.2,.2,.06,.06,mat('#3a2a1c'),{collide:false});tr=makeTrain(4,true);tr.g.position.set(10,-.5,5.6);
      for(const x of [-8,8])lampione(x,2.7,3.2);
      for(const [x,z] of [[-4.2,2.2],[-1,2.5],[2.2,2.1],[4.6,2.6]]){const a=actor(vary(pick([C.mamma,C.adulto,C.rosa,C.signora])),x,z,{name:'',fx:.25,fz:1});a.watch=false;hooks.push(()=>{if(!a.waveT&&Math.random()<.025)wave(a,2.2);});}},
    [-9,2.4,-1.6],[4,1.4,4],[-6.5,2,-1],[9,1.5,5],26000);
  await sleep(1200);steamWhistle();trainTo(tr,150,30000);
  const mf=musicFade(12);
  await poem([[TESTI.finale_017,TESTI.finale_018]]);
  await mf;await fade(true);cineOff();stopAmb();
  await sleep(3000);
  await poem([[TESTI.finale_019]],{black:true,hold:7000});
  await sleep(1500);
  music('ninna');await credits();stopMusic();
  toTitle();
}
