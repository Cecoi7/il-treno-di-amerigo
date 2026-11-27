"use strict";
/* ================= il trailer: parte da solo appena si apre il gioco, prima di qualsiasi clic =================
   sette inquadrature come al cinema (bande nere, la macchina da presa che scivola piano, le scritte che compaiono e svaniscono).
   Un clic o un tasto lo salta e porta al menu. Se arriva in fondo, si apre la copertina del gioco. */
let trailerOn=false;
function trailerText(lines,cls){const el=$('#trailer');el.innerHTML='';for(const t of lines){const p=document.createElement('p');p.className=cls||'';p.textContent=t;el.appendChild(p);}
  void el.offsetWidth;el.classList.add('on');}
function trailerTextOut(){$('#trailer').classList.remove('on');}
// un'inquadratura: costruisce il luogo, mette la macchina da presa, la fa scivolare; le scritte entrano dopo un attimo
async function tShot(tk,build,p0,l0,p1,l1,ms,lines,cls){if(tk!==TOKEN)return false;$('#fade').classList.add('on');await sleep(700);if(tk!==TOKEN)return false;
  build();cineOn();camSet(p0,l0);camTo(p1,l1,ms);$('#fade').classList.remove('on');await sleep(900);if(tk!==TOKEN)return false;
  if(lines)trailerText(lines,cls);await sleep(Math.max(1200,ms-2600));if(tk!==TOKEN)return false;trailerTextOut();await sleep(900);return tk===TOKEN;}
/* la prima volta che il gioco si apre, il browser deve preparare la grafica di ogni luogo: su una scheda integrata,
   a cache vuota, anche 10 secondi di schermo fermo. Allora si preparano tutti i luoghi del trailer prima che parta,
   dietro il nero e con una scritta, così dopo scorre. Le volte dopo il browser ricorda la grafica e questo si salta. */
const fotogrammi=n=>new Promise(r=>{const f=()=>--n>0?requestAnimationFrame(f):r();requestAnimationFrame(f);});
async function trailerPrepara(tk){let fatto=false;try{fatto=localStorage.getItem('treno-grafica-pronta')==='1';}catch(e){}
  $('#fade').classList.add('on');if(fatto)return tk===TOKEN;
  trailerText(['Il treno sta arrivando in stazione…','La prima volta ci vuole mezzo minuto: il gioco prepara i luoghi.']);await sleep(1300);
  /* gli stessi luoghi, con le stesse persone, le stesse luci e la macchina da presa dove sarà nell'inquadratura
     (le ombre e la luce cambiano la grafica da preparare); per ultima la copertina (campagna al tramonto) */
  const luoghi=[[TB_VICOLO,[0,2.9,11],[0,1.6,-6]],[()=>buildCampagna(),[-49,1.9,5.2],[-43,1.7,0]],[TB_MODENA,[-31,2.4,5.5],[-50,2.6,4]],[TB_NOTTE,[0,1.6,-6],[0,1.2,4]],
    [()=>{buildCampagna();setEnv('sunset');actor(C.amerigoN,-4.15,6.2,{watch:false});actor(C.mariuccia,-3.3,6.5,{watch:false});},[-5.2,.8,9.4],[1.2,2.15,0]]];
  for(const [b,p,l] of luoghi){if(tk!==TOKEN)return false;b();cineOn();camSet(p,l);await fotogrammi(5);}
  cineOff();try{localStorage.setItem('treno-grafica-pronta','1');}catch(e){}
  trailerTextOut();await sleep(1100);return tk===TOKEN;}
function trailerPeople(list){for(const [d,x,z,path,sp] of list){const a=actor(d,x,z,{name:'',speed:sp||1.1});a.watch=false;if(path){a.path=path.map(q=>[q[0],q[1],q[2]||0]);a.loop=false;}}}
/* i luoghi delle inquadrature con le persone (servono anche a trailerPrepara) */
function TB_VICOLO(){buildNapoli('day');trailerPeople([[C.amerigo,0,6,[[0,6],[0,-22]],1.3],[poor(C.vicinaG),-1.4,-4,[[-1.4,-4],[-1.2,-26]]],[poor(C.tommasino),1.2,2,[[1.2,2],[.8,-20]],1.5],[poor(C.lavandaia),.8,-14]]);}
function TB_MODENA(){buildModena();trailerPeople([[C.derna,-40,5.2,[[-40,5.2],[-60,5.2]],.9],[vary(C.signora),-46,3.6,[[-46,3.6],[-70,3.6]]],[vary(C.alcide),-52,7.2,[[-52,7.2],[-34,7.2]]]]);}
function TB_NOTTE(){const T=buildTrain();T.phase('trainNight');Object.assign(T.cur,{lamp:1.5,em:1.4,out:.55,glass:.32,sh:[0,0]});T.cur.col.set(0xffd8a0);
  T.seats.forEach((s,i)=>{if(i%3)return;const a=actor(vary(pick([C.bimba,C.carluccio,C.tommasino,C.mariuccia])),s.x,s.z,{name:'',fx:0,fz:s.f});sitDown(a,.44);a.doze=1;a.watch=false;});}
async function trailer(){const tk=++TOKEN;trailerOn=true;onTitle=false;$('#menu').hidden=true;$('#splash').hidden=true;$('#tskip').hidden=false;
  const skip=()=>{if(!trailerOn)return;trailerOn=false;removeEventListener('pointerdown',skip,true);removeEventListener('keydown',skip,true);audioInit();TOKEN++;
    trailerTextOut();$('#trailer').innerHTML='';$('#tskip').hidden=true;cineOff();$('#fade').classList.add('on');
    setTimeout(()=>{buildTitle();$('#menu').hidden=false;showPanel('mMain');refreshCont();$('#fade').classList.remove('on');},700);};
  addEventListener('pointerdown',skip,true);addEventListener('keydown',skip,true);
  const ok=async()=>{
    if(!await trailerPrepara(tk))return false;
    // 1 · la città ferita, dall'alto
    if(!await tShot(tk,()=>buildNapoli('day'),[-18,46,74],[-26,2,-30],[-38,34,40],[-22,2,-44],7600,['Napoli, 1946.','La guerra è finita da un anno.'],'tbig'))return false;
    // 2 · il vicolo, ad altezza di bambino
    if(!await tShot(tk,TB_VICOLO,
      [0,2.9,11],[0,1.6,-6],[0,3.6,-2],[0,2.4,-24],7600,['Amerigo ha sette anni.','Conta le scarpe della gente: scarpe buone, un punto. Scarpe rotte, zero.']))return false;
    // 3 · il largo bombardato, la mensa, le voci
    if(!await tShot(tk,()=>{buildNapoli('day');trailerPeople([[poor(C.castagnaro),-12.3,-46.4],[poor(C.vicinaG),-12.3,-45.3],[poor(C.bimba),-12.2,-44.2],[poor(C.carluccio),-20,-40,[[-20,-40],[-14,-36]],1.4]]);},
      [-9.5,3.6,-31],[-16,4,-50],[-21,6.5,-33.5],[-15,5,-52],7000,['Le case sventrate. La fame.','E le voci: «I bambini li portano in Russia».']))return false;
    // 4 · il treno nella campagna: la macchina da presa gli corre accanto
    if(tk!==TOKEN)return false;$('#fade').classList.add('on');await sleep(700);if(tk!==TOKEN)return false;
    {const tr=buildCampagna();tr.g.position.x=-40;trainTo(tr,60,9000);cineOn();const t0=now();hooks.push(()=>{const x=tr.g.position.x,k=Math.min(1,(now()-t0)/9);camera.position.set(x-9+k*5,1.9+k*.9,5.2);lookT.set(x-3,1.7,0);camera.lookAt(lookT);});}
    $('#fade').classList.remove('on');await sleep(900);if(tk!==TOKEN)return false;trailerText(['Poi, un giorno, un treno.','Settantamila bambini partono verso il Nord.']);await sleep(5400);if(tk!==TOKEN)return false;trailerTextOut();await sleep(900);
    // 5 · Modena: la neve, i portici
    if(!await tShot(tk,TB_MODENA,
      [-31,2.4,5.5],[-50,2.6,4],[-46,6,7.5],[-70,3,0],7600,['Al Nord fa freddo, c\'è la nebbia e nessuno parla napoletano.','Ma una donna con la sciarpa rossa lo sta aspettando.']))return false;
    // 6 · di notte, nel treno: le lampade, i bambini che dormono
    if(!await tShot(tk,TB_NOTTE,
      [0,1.6,-6],[0,1.2,4],[0,1.7,1],[0,1.2,9],6600,['Che cosa vuol dire essere di un posto?']))return false;
    // 7 · il titolo
    if(tk!==TOKEN)return false;$('#fade').classList.add('on');await sleep(900);if(tk!==TOKEN)return false;cineOff();
    trailerText(['Il Treno di Amerigo','liberamente ispirato a «Il treno dei bambini» di Viola Ardone','un gioco di '+GRUPPO.join(', ')],'title');await sleep(5600);if(tk!==TOKEN)return false;trailerTextOut();await sleep(1100);
    return tk===TOKEN;};
  const done=await ok();if(!done||!trailerOn)return;
  trailerOn=false;removeEventListener('pointerdown',skip,true);removeEventListener('keydown',skip,true);$('#tskip').hidden=true;$('#trailer').innerHTML='';$('#fade').classList.remove('on');buildSplash();}
