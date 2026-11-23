"use strict";
/* ================= demo: il lungo trailer finale, che fa venire voglia di leggere il libro ================= */
async function trailerDemoFinale(){const tk=TOKEN;$('#hud').hidden=true;$('#topbtns').hidden=true;hudFn=null;music('ninna');
  const S=async(build,p0,l0,p1,l1,ms,lines,cls)=>tk===TOKEN&&await tShot(tk,build,p0,l0,p1,l1,ms,lines,cls);
  if(!await S(()=>{const tr=buildCampagna();tr.g.position.x=-40;trainTo(tr,60,9000);},[-30,2.2,7],[-20,1.8,0],[10,3.2,8],[30,1.8,0],8600,['Il treno corre verso il Nord.','Dentro, centinaia di bambini che non sono mai usciti da Napoli.']))return;
  if(!await S(()=>{const T=buildTrain();T.phase('trainNight');Object.assign(T.cur,{lamp:1.5,em:1.4,out:.55,glass:.32,sh:[0,0]});T.cur.col.set(0xffd8a0);
      T.seats.forEach((s,i)=>{if(i%3)return;const a=actor(vary(pick([C.bimba,C.carluccio,C.tommasino,C.mariuccia])),s.x,s.z,{name:'',fx:0,fz:s.f});sitDown(a,.44);a.doze=1;a.watch=false;});},
    [0,1.6,-6],[0,1.2,4],[0,1.7,1],[0,1.2,9],7600,['La notte non passa mai.','Qualcuno piange piano, qualcuno fa finta di dormire.']))return;
  if(!await S(()=>{buildStation('dusk','MODENA');const tr=makeTrain(4,true);tr.g.position.set(10,-.5,5.6);for(let i=0;i<6;i++){const a=actor(vary(pick([C.rosa,C.alcide,C.comitato,C.signora])),rr(-8,8),rr(-1.5,1.8),{name:''});a.watch=false;}},
    [-12,4.5,-2],[0,1.5,3],[6,2.6,-1.5],[0,1.6,2],7600,['Al binario, famiglie che non conoscono.','Chiamano i nomi da una lista, uno alla volta.']))return;
  if(!await S(()=>{buildModena();},[-31,2.4,5.5],[-50,2.6,4],[-46,6,7.5],[-70,3,0],8000,['La neve, che non aveva mai visto.','Le biciclette, i portici, una lingua che sembra un\'altra.']))return;
  if(!await S(()=>{buildKitchen();const d=actor(C.derna,.6,-.6,{name:'',fx:-1,fz:0});d.watch=false;},[2.6,1.7,2.6],[0,1.2,-1],[1.6,1.5,1.4],[0,1.1,-1.6],7000,['Una donna sola, con la sciarpa rossa e la testa dura.','Non sa come si fa a voler bene a un bambino. Imparerà.']))return;
  if(!await S(()=>{buildPiazza();},[-6,3.2,10],[0,1.6,-4],[5,2.6,7],[0,1.8,-6],8000,['Un Natale con le luci accese e il pane bianco.','Una mazurka, una battaglia di palle di neve, un violino.']))return;
  if(!await S(()=>{buildModena();},[50,24,-150],[50,10,-90],[50,12,-60],[50,2,-30],7400,['E una domanda che non lo lascia più:','a chi si appartiene, quando le madri sono due?']))return;
  if(tk!==TOKEN)return;$('#fade').classList.add('on');await sleep(1000);if(tk!==TOKEN)return;cineOff();
  trailerText(['Il resto della storia è nel libro.','«Il treno dei bambini» · Viola Ardone','Leggilo. Ne vale la pena.'],'title');await sleep(6400);if(tk!==TOKEN)return;trailerTextOut();await sleep(1200);
  trailerText(['Fine della demo','un gioco di '+GRUPPO.join(', ')],'title');await sleep(4200);trailerTextOut();await sleep(900);$('#fade').classList.remove('on');}
