"use strict";
/* ================= capitoli ================= */

async function chGuerra(){
  buildNapoli('war');setPlayer(C.piccolo,-.8,1.4,0,.85);setCam(6.5,.62);music(null);
  const Q={arrived:false,sat:false};
  hud('Ricordo · Napoli, 1943',()=>[['Segui mammà fino al RICOVERO, in piazza',Q.arrived]]);
  await card({kick:'UN RICORDO',title:'Le sirene',sub:'Napoli · 1943',body:'<p>Prima del treno c\'è stata la guerra. Amerigo era piccolissimo, ma certe notti non si dimenticano.</p>',
    notes:{libro:'Nel romanzo la guerra è appena finita e pesa su tutto: la fame, le case distrutte, gli uomini che non tornano. Questa scena del rifugio è inventata per il gioco, per far vedere da dove arriva Amerigo.',film:'Il film racconta soprattutto il dopoguerra. Questa scena del rifugio è inventata per il gioco, come un ricordo d\'infanzia.'}});
  const mamma=actor(C.mamma,-1.4,.2,{name:'Mamma Antonietta',solid:false,speed:3.2});mamma.watch=false;
  cineOn();camSet([10,16,-34],[0,6,-12]);await fade(false);ambient('sirena');
  await camTo([.4,15,-20],[-1,3,0],1300);await camTo([.4,8,-4],[-1,1.2,0],1100);await camTo([1.2,4.5,6],[-1,1.2,0],1400);   // giù lungo il vicolo, senza toccare i palazzi
  await N('Avevo quattro anni. Mi ricordo il suono delle sirene: un lamento lungo, che saliva e scendeva sopra i tetti.','Avevo quattro anni. Ricordo ancora le sirene: un lamento lungo, che saliva e scendeva sopra i tetti.');
  emote(mamma,'excl');await say('Mamma Antonietta','Amerì! Scetate! Al ricovero, curre! Stammi dietro e non ti fermare!',C.mamma);
  cineOff();toast('Segui mammà ed evita i cerchi rossi!');
  mamma.path=[[-.6,-2.5],[.6,-7],[-.4,-11.5],[-3.2,-14.2],[-6.2,-14.4]];mamma.loop=false;
  let bt=1.4,hits=0;const bombs=[];let active=true;
  hooks.push(dt=>{if(mamma.path)mamma.paused=P.z>mamma.z+1&&Math.hypot(P.x-mamma.x,P.z-mamma.z)>4.2;if(mamma.paused&&Math.random()<dt*.4)emote(mamma,'excl');
    if(!active||!canMove()&&!(P.stun>0))return;bt-=dt;
    if(bt<=0){bt=rr(.6,1.1);let x,z;if(R()<.35){x=P.x+rr(-.5,.5);z=P.z-rr(0,1.5);}else{z=P.z-rr(2,8);x=(z<-12&&z>-22)?rr(-6,6):rr(-2,2);}
      if(z<-23||z>4||(Math.abs(x+6.2)<1.6&&Math.abs(z+14.4)<1.6)){}else{const ring=new THREE.Mesh(new THREE.RingGeometry(.95,1.15,20),new THREE.MeshBasicMaterial({color:0xff3a2a,transparent:true,opacity:.85,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(x,.05,z);world.add(ring);
        const disk=new THREE.Mesh(new THREE.CircleGeometry(1,20),new THREE.MeshBasicMaterial({color:0xff3a2a,transparent:true,opacity:.3,depthWrite:false}));disk.rotation.x=-Math.PI/2;disk.position.set(x,.04,z);disk.scale.setScalar(.01);world.add(disk);bombs.push({x,z,ring,disk,t:0});whistleFall();}}
    for(let i=bombs.length-1;i>=0;i--){const b=bombs[i];b.t+=dt;const k=b.t/1.5;b.disk.scale.setScalar(Math.max(.01,k));b.ring.material.opacity=.5+Math.sin(b.t*20)*.35;
      if(k>=1){world.remove(b.ring);world.remove(b.disk);bombs.splice(i,1);explode(b.x,b.z);const d=Math.hypot(P.x-b.x,P.z-b.z);shake=Math.max(shake,.55*clamp(1-d/12,.15,1));
        if(d<1.35&&!(P.stun>0)){let dx=P.x-b.x,dz=P.z-b.z,l=Math.hypot(dx,dz)||1;P.x+=dx/l*1.5;P.z+=dz/l*1.5;collide(P,.3);P.stun=.9;hits++;STATS.colpi++;emote(P,'drop');toast(pick(['Attento!','Rialzati, Amerì!','Mammà ti aspetta!']));}
        else if(R()<.4&&Math.abs(b.x)>1.3&&d>1.6)box(b.x,0,b.z,.8,.45,.8,mat('#5a5048'));}}});
  await waitUntil(()=>Math.hypot(P.x+6.2,P.z+14.4)<1.7&&!mamma.path);
  active=false;Q.arrived=true;refresh();stopAmb();await fade(true);
  buildShelter();setPlayer(C.piccolo,0,3.2,0,.85);setCam(5.5,.75);
  hud('Ricordo · Il ricovero',()=>[['Siediti vicino a mammà',Q.sat]]);
  const m2=actor(C.mamma,-1,-1.8,{name:'Mamma Antonietta'});m2.markFn=()=>!Q.sat;
  const vic=actor(C.vicinaG,2.6,-1,{name:'Una vicina'});const cr=actor(C.carluccio,3.3,-.6,{name:'',sc:.8});cr.watch=false;
  const old=actor(C.nicola,-3.4,1.2,{name:"Zi' Nicola"});
  hooks.push(dt=>{if(Math.random()<dt*.15)emote(cr,'drop');});
  music('notte');await fade(false);
  await cut(async()=>{await N('Nel ricovero c\'era odore di terra bagnata e di candele. Ogni tanto il soffitto tremava, e la polvere scendeva sulle nostre teste.','Nel ricovero c\'era odore di terra bagnata e di candele. Ogni tanto il soffitto tremava.');});
  talk(vic,'Parla con la vicina',async()=>{await say('Una vicina','Zitto, zitto, criatura mia… passa, passa. Mo\' passa.',C.vicinaG);});
  talk(old,"Parla con Zi' Nicola",async()=>{await say("Zi' Nicola",'Questa guerra ce la siamo trovata in casa, guagliò. Ma finisce. Tutto finisce, pure le cose brutte.',C.nicola);});
  talk(m2,'Siediti vicino a mammà',async()=>{
    await say('Amerigo','Mammà… ho paura.',C.amerigo);
    const c=await choose('Amerigo','…',['Stringi la mano di mammà','Conta le candele per non pensarci'],C.amerigo);
    if(c===1)await N('Una, due, tre candele. Poi ricominciavo. Mammà mi guardava contare.');
    music('ninna');emote(m2,'note');
    await N('Mia madre non cantava mai. Quella notte cantò, piano piano, solo per me.');
    emote(m2,'note');await say('Mamma Antonietta','Duorme, Amerì. Passa tutto.',C.mamma);emote(m2,'heart');
    await N('Mi addormentai con la testa sulle sue ginocchia. È l\'unica volta che ricordo le sue mani ferme.');Q.sat=true;});
  await waitUntil(()=>Q.sat&&!interacting);
  await fade(true);stopMusic();
  await cut(async()=>{await N('Quando uscimmo, metà del vicolo non c\'era più. Ma noi c\'eravamo.');});
  await fact('Napoli sotto le bombe','Napoli fu una delle città italiane più colpite dai bombardamenti della Seconda guerra mondiale. Nel settembre 1943 la popolazione insorse contro l\'occupazione tedesca: sono le «Quattro giornate di Napoli».');
}

// Napoli, capitolo 1: il tavolo del Comitato nella piazzetta (il cartellino, la visita), la città nuova da scoprire, le comparse povere
function napoliExtra(Q){
  const found=(k,t)=>{if(Q.extra.has(k))return;Q.extra.add(k);STATS.scoperto++;toast((t||'Scoperta')+' · '+Q.extra.size+'/8');refresh();};
  // il tavolo del Comitato nella piazzetta della fontana, con lo striscione sul muro
  box(-5.4,0,-15,.6,.78,2.2,mat(texWood()));box(-5.4,.78,-15.5,.36,.04,.5,mc('#ece4d0'),{collide:false});box(-5.4,.78,-14.6,.1,.12,.1,mc('#3a2a20'),{collide:false});
  insegna('COMITATO PER LA SALVEZZA DEI BAMBINI',-6.95,3.3,-15,Math.PI/2,5.2,'#f0e6cc','#b8302a');
  const comp=actor(C.comitato,-6.2,-15,{name:'La compagna del Comitato'});comp.face={x:1,z:0};comp.markFn=()=>Q.mamma&&!Q.cart;
  const docD=Object.assign({},C.adulto,{coat:'#ece8dc',shirt:'#ece8dc',pants:'#3a3a40',hair:'#8a8278'});const doc=actor(docD,-6.2,-19.2,{name:'Il dottore'});doc.face={x:1,z:0};
  for(const [x,z,d] of [[-4.6,-12.8,C.vicinaG],[-3.9,-12.5,C.bimba],[-4.6,-17.4,C.vicinaG],[-3.9,-17.7,C.carluccio]]){const a=actor(poor(d),x,z,{name:''});a.watch=false;a.face={x:-1,z:z<-15?.6:-.6};}
  talk(comp,'Parla con la compagna del Comitato',async()=>{
    if(!Q.mamma){await say('La compagna del Comitato','Vuoi partire pure tu, guagliò? Prima ci vuole la firma di tua madre.',C.comitato);return;}
    if(Q.cart){await say('La compagna del Comitato','Il cartellino tienilo al collo e non lo levare fino a che non arrivi. Mo\' corri alla stazione!',C.comitato);return;}
    cineOn();camSet([1.4,4.2,-8.6],[-5,1.2,-15]);{const c=camTo([-2.2,2.3,-12.6],[-6,1.1,-15],4000);
      await N('Davanti al tavolo c\'è la fila: mamme col fazzoletto in testa, bambini scalzi. Qualcuno piange, qualcuno ride, qualcuno si fa il segno della croce.');await c;}
    await say('La compagna del Comitato','Nome e cognome?',C.comitato);
    await choose('Amerigo','…',['Amerigo Speranza.','Speranza Amerigo, figlio di Antonietta.'],C.amerigo);
    await say('La compagna del Comitato','Quanti anni tieni?',C.comitato);
    const c2=await choose('Amerigo','…',['Sette.','Sette… quasi otto!'],C.amerigo);
    await say('La compagna del Comitato',c2===1?'Quasi otto, eh? Allora sei un ometto.':'Sette anni. Bene.',C.comitato);
    await say('La compagna del Comitato','La firma di tua madre c\'è. Mo\' fatti guardare un momento dal dottore.',C.comitato);
    await camTo([-2.6,2.3,-17],[-6.2,1.2,-19.2],1800);
    await say('Il dottore','Vieni qua. Apri la bocca e di\' trentatré.',docD);
    await choose('Amerigo','…',['Trentatré!','Trentatré… ma pecché?'],C.amerigo);
    await say('Il dottore','Sano come un pesce. Un poco secco, ma al Nord ti rimettono in sesto. Pidocchi? Niente. Bravo.',docD);emote(doc,'heart');
    await camTo([-2.2,2.3,-12.6],[-6,1.1,-15],1500);
    await say('La compagna del Comitato','Questo è il tuo cartellino, col numero. Te lo appendi al collo e non lo levi fino a che non arrivi.',C.comitato);
    sfxGood();emote(P,'excl');toast('Hai ricevuto il cartellino col numero');
    await N('Sul cartellino c\'è un numero scritto con la penna. È la prima cosa al mondo che è solo mia.');
    cineOff();Q.cart=true;guideFn=()=>[0,-42];refresh();});
  // lo strillone dei giornali, nella piazzetta
  const str=actor(poor(C.carluccio),3.6,-13,{name:'Lo strillone'});
  talk(str,'Parla con lo strillone',async()=>{await say('Lo strillone','Edizione straordinaria! Partono i treni dei bambini per il Nord! Due lire il giornale!',C.carluccio);
    const c=await choose('Amerigo','…',['Che c\'è scritto, di preciso?','Io non lo so leggere bene…'],C.amerigo);
    await say('Lo strillone',c===0?'C\'è scritto che al Nord le famiglie degli operai e dei contadini aspettano i bambini di Napoli. A Modena, a Bologna, a Reggio.':'Manco io! Ma lo strillo lo stesso: chi lo compra se lo legge.',C.carluccio);found('strillone','Lo strillone');});
  // la comare del mercato, che sparge le voci
  const com=actor(poor(C.vicinaG),-50,-24.5,{name:'La comare'});
  talk(com,'Parla con la comare',async()=>{await say('La comare','Guagliò, statte accorto. Quelli del treno i bambini li portano in Russia, e non li vedi più.',C.vicinaG);
    const c=await choose('Amerigo','…',['E chi ve l\'ha detto?','Maddalena dice che sono chiacchiere.'],C.amerigo);
    await say('La comare',c===0?'Lo dicono tutti! Al mercato le notizie arrivano prima dei giornali.':'Maddalena, Maddalena… quella ha studiato. Ma io la guerra l\'ho vista.',C.vicinaG);
    await N('Tutti parlano dei treni. Chi ha paura, chi ci spera. Io ho solo voglia di vedere com\'è fatto il Nord.');found('comare','Le voci del mercato');});
  // il fotografo ambulante sul lungomare, con la macchina sul treppiede
  {const fx=9.5,fz=12.4;const g=new THREE.Group();for(const a of [0,2.1,4.2]){const l=new THREE.Mesh(CG.box,mc('#3a2a20'));l.scale.set(.04,1.3,.04);l.position.set(Math.cos(a)*.22,.62,Math.sin(a)*.22);l.rotation.set(Math.sin(a)*.18,0,-Math.cos(a)*.18);g.add(l);}
    const cam=new THREE.Mesh(CG.box,mc('#1a1614',{rough:.4}));cam.scale.set(.32,.3,.42);cam.position.y=1.38;g.add(cam);const cl=new THREE.Mesh(CG.box,mc('#141212',{rough:1}));cl.scale.set(.42,.34,.36);cl.position.set(0,1.4,-.32);g.add(cl);g.position.set(fx,0,fz);world.add(g);wall(fx-.3,fz-.3,fx+.3,fz+.3);
    const ph=actor(poor(C.castagnaro),fx-.9,fz-.3,{name:'Il fotografo'});
    talk(ph,'Parla con il fotografo',async()=>{await say('Il fotografo','Una fotografia per la mamma, prima che parti? Per te è gratis, guagliò: oggi va così.',C.castagnaro);
      await choose('Amerigo','…',['Va bene! Mi pettino un poco.','Ma io non so stare fermo…'],C.amerigo);await say('Il fotografo','Fermo… fermo… non respirare…',C.castagnaro);
      tone(1500,.05,'square',.04);const fl=document.createElement('div');fl.style.cssText='position:fixed;inset:0;background:#fff;opacity:.9;z-index:50;pointer-events:none;transition:opacity .6s';document.body.appendChild(fl);setTimeout(()=>{fl.style.opacity='0';setTimeout(()=>fl.remove(),700);},60);
      await N('Clic. Una fotografia da lasciare a mammà, così la mia faccia non se la scorda.');found('foto','La fotografia');});}
  // il borsaro nero al mercato
  const bor=actor(Object.assign(poor(C.castagnaro),{hat:'#2a2a2e'}),-46,-4,{name:'Il borsaro nero'});
  talk(bor,'Parla con il borsaro nero',async()=>{await say('Il borsaro nero','Sigarette americane, cioccolata, scatolette! Roba buona, guagliò, arrivata dal porto.',C.castagnaro);
    const c=await choose('Amerigo','…',['Quanto costa la cioccolata?','Mammà dice che è roba rubata.'],C.amerigo);
    await say('Il borsaro nero',c===0?'Più di quanto tieni in tasca. Torna quando ti sei fatto ricco.':'Rubata? È commercio! A Napoli, dopo la guerra, o ti arrangi o non mangi.',C.castagnaro);found('borsaro','Il mercato nero');});
  // la mensa del popolo nel largo, con la fila
  const men=actor(poor(C.lavandaia),-12.5,-48.7,{name:'La donna della mensa'});men.face={x:0,z:1};
  for(let i=0;i<3;i++){const a=actor(poor(pick([C.vicinaG,C.castagnaro,C.tommasino,C.bimba])),-12.3,-46.4+i*1.05,{name:''});a.watch=false;a.face={x:0,z:-1};}
  talk(men,'Parla con la donna della mensa',async()=>{await say('La donna della mensa','Una scodella di minestra al giorno, per chi non ha niente. Oggi fagioli e un pezzo di pane.',C.lavandaia);
    const c=await choose('Amerigo','…',['Ne posso avere un poco?','No, grazie… ho già mangiato.'],C.amerigo);
    if(c===1)await N('Non è vero. Ma la fila è lunga, e ci sono bambini più piccoli di me.');
    await say('La donna della mensa',c===0?'Tie\'. Mangia piano, che ti fa bene.':'Bugiardo. Tie\', piglia almeno il pane.',C.lavandaia);emote(men,'heart');emote(P,'heart');found('mensa','La mensa del popolo');});
  // il muratore che sgombra le macerie
  const mur=busy(poor(C.castagnaro),-15,-37,'sweep',{fx:1,fz:0,name:'Il muratore'});
  talk(mur,'Parla con il muratore',async()=>{await say('Il muratore','Pietra su pietra, guagliò. Le bombe Napoli l\'hanno buttata giù, e noi la rimettiamo in piedi con le mani.',C.castagnaro);
    await choose('Amerigo','…',['Posso aiutarvi?','Quando avete finito?'],C.amerigo);await say('Il muratore','Tu pensa a crescere. Quando torni, troverai le case nuove.',C.castagnaro);found('muratore','La ricostruzione');});
  ballKids(-22,-42,-16.5,-42);
  // la chiesa senza tetto
  spot(-21.25,-49.4,'Guarda la chiesa bombardata',async()=>{await N('La chiesa del largo non ha più il tetto. Dentro ci piove, e le rondini entrano dal rosone vuoto. Però la domenica la gente viene lo stesso.');found('chiesa','La chiesa bombardata');},()=>!Q.extra.has('chiesa'),2.4);
  // la vicina di casa, seduta fuori dal basso: conosce mammà da sempre
  {const pd=Object.assign(poor(C.vicinaG),{hair:'#8a8278'});const pa=busy(pd,-1.9,-7.7,'sit',{fx:1,fz:0,seat:.47,name:'Zia Pacchiana'});sedia(-2,-7.7,Math.PI/2);
    talk(pa,'Parla con Zia Pacchiana',async()=>{
      if(!Q.mamma){await say('Zia Pacchiana','Amerì, ma tu non dovevi cercà le pezze? Mammà tua s\'arrabbia, e quando s\'arrabbia lei tremano pure i muri.',pd);return;}
      await say('Zia Pacchiana','Allora è vero, parti col treno. Mammà tua me l\'ha detto stamattina, mentre stendeva i panni.',pd);
      const c=await choose('Amerigo','…',['Lei non è contenta?','Mammà non dice mai niente.'],C.amerigo);
      await say('Zia Pacchiana',c===0?'Contenta? Ha gli occhi rossi da tre giorni, e dice che è il fumo della cucina. Ma quale cucina, che il fuoco non lo accende da una settimana.':'Mammà tua parla poco perché se parla piange. È fatta così. Ma ti vuole bene più di quanto sa dire.',pd);
      await say('Zia Pacchiana','Senti a me: lassù mangia tutto quello che ti danno, di\' sempre grazie, e non ti scordare di chi sei figlio.',pd);
      await N('Zia Pacchiana mi mette in tasca un uovo sodo, ancora tiepido. Per il viaggio, dice. E poi si gira dall\'altra parte.');emote(pa,'heart');STATS.uovo=1;found('pacchiana','Zia Pacchiana');});}
  // chi non ha niente: seduti per terra contro il muro, con la mano tesa o la testa tra le ginocchia
  const MEND=[["Na monetina, guagliò… pe' carità.","Non tengo niente manco io, nonno.","E allora tie', piglia 'sta benedizione. È gratis."],["Tenevo la casa a Porta Capuana. Mo' tengo 'stu muro.","Mi dispiace.","Non ti dispiacere, guagliò. Tu pensa a crescere."],["Mio marito sta ancora in prigionia, in Russia. Aspetto le lettere.","Arriveranno.","Dio t'ascolti, figlio mio."]];
  [[2.15,-11.5,-1,0,C.nicola],[-29.3,-30,1,0,C.vicinaG],[-59.3,-36,1,0,C.castagnaro],[-24.3,-38,1,0,C.carmela],[-36,9.6,0,1,C.vicinaG]].forEach(([x,z,fx,fz,d],i)=>{const a=busy(poor(d),x,z,'sit',{fx,fz,seat:.05,name:i<3?'Un povero':''});
    hooks.push(dt=>{if(Math.random()<dt*.06)emote(a,'drop');});
    if(i<3){const [l1,c1,l2]=MEND[i];talk(a,'Parla con il povero',async()=>{await say('Un povero',l1,d);await choose('Amerigo','…',[c1],C.amerigo);await say('Un povero',l2,d);});}});
  // gente che passa: povera, di fretta, con le ceste e i bambini dietro
  const D=[C.vicinaG,C.lavandaia,C.castagnaro,C.comitato,C.tommasino,C.bimba,C.carluccio];
  for(const p of [[[-27.5,6],[-27.5,-48]],[[-56,-40],[-40,-40],[-40,-6],[-56,-6]],[[-24,-34],[-10,-34],[-10,-44],[-24,-44]],[[-62,14],[-42,14]],[[-27.5,-20],[-27.5,4]],[[-44,-36],[-58,-14]],[[-6,-29.2],[-24,-29.2]]]){const a=actor(poor(pick(D)),p[0][0],p[0][1],{name:'',speed:.8+R()*.5});a.path=p.map(q=>[q[0],q[1],1+R()*3]);a.watch=false;}
  // come in un film: la prima volta nel mercato e nel largo la macchina da presa si prende un momento
  (async()=>{await waitUntil(()=>P&&P.x<-36&&P.z<-1&&P.z>-45&&!interacting&&!cineMode);
    await cut(async()=>{cineOn();camSet([-33,3,-6],[-48,2,-20]);const c=camTo([-38,9,-2],[-50,1.5,-30],5200);
      await N('Il mercato. Sui banchi c\'è poco e niente: castagne, qualche cipolla, scarpe vecchie, roba americana che non si sa da dove viene.');await c;
      camTo([-44,6,-8],[-48,7,-24],2600);await N('Poi arriva una folata di vento dal mare e strappa tutti i panni stesi sopra il mercato. Le pezze volano dappertutto.');
      await say('Una lavandaia (dal balcone)','Guagliò! Acchiappale prima che toccano terra, che sennò si sporcano e non le vende più nessuno!',C.lavandaia);cineOff();});
    const got=await giocoPezze([-58,-38,-42,-6],12,55);if(!P)return;const add=Math.min(5-Q.pezze,Math.ceil(got/3));
    if(add>0){Q.pezze+=add;STATS.pezze+=add;refresh();}STATS.vento=got;
    toast(got+' pezze prese al volo'+(add>0?' · +'+add+' da vendere':''));
    await cut(async()=>{await N(got>=9?'Le ho prese quasi tutte. La lavandaia mi tira un bacio dal balcone e me ne lascia qualcuna per mammà.':got>=5?'Qualcuna l\'ho presa, qualcuna è finita nelle pozzanghere. La lavandaia me ne lascia un paio per mammà.':'Il vento è stato più veloce di me. Però la lavandaia ride, e una pezza me la regala lo stesso.');});})();
  (async()=>{await waitUntil(()=>P&&P.x>-25&&P.x<-8.5&&P.z<-31&&P.z>-51&&!interacting&&!cineMode);
    await cut(async()=>{cineOn();camSet([-10,4.4,-32],[-18,3,-50]);const c=camTo([-22,7,-33],[-15,4,-52],5200);
      await N('Il largo delle macerie. Qui una bomba ha preso la chiesa e mezza strada. Adesso ci giochiamo a pallone, e la mensa del popolo dà da mangiare a chi non ha niente.');await c;cineOff();});})();
}
async function chNapoli(){
  buildNapoli('day');setPlayer(C.amerigo,0,13,0);setCam(7,.45);music('napoli');
  const Q={pezze:0,seen:new Set(),tommy:false,stones:false,madda:false,mamma:false,cart:false,extra:new Set()};
  const ready=()=>Q.pezze>=5&&Q.seen.size>=3;
  hud('Capitolo 1 · Napoli, 1946',()=>[
    ['Raccogli le pezze da vendere ('+Q.pezze+'/5)',Q.pezze>=5],
    ['Gioco delle scarpe: guarda le scarpe di 3 persone ('+Math.min(3,Q.seen.size)+'/3)',Q.seen.size>=3],
    ...(ready()?[['Raggiungi Tommasino sugli scogli',Q.stones]]:[]),
    ...(Q.stones?[['Vai alla sezione del Partito, in piazza, e parla con Maddalena',Q.madda]]:[]),
    ...(Q.madda?[['Torna da mamma Antonietta, nel vicolo',Q.mamma]]:[]),
    ...(Q.mamma?[['Vai al tavolo del Comitato, nella piazzetta della fontana: fatti dare il cartellino',Q.cart]]:[]),
    ...(Q.cart?[['Raggiungi la stazione in fondo al vicolo',false]]:[]),
    ['Facoltativo: scopri la Napoli del dopoguerra ('+Q.extra.size+'/8)',Q.extra.size>=8]]);
  await card({kick:'CAPITOLO 1',title:'Il vicolo e il mare',sub:'Napoli · autunno 1946',body:'<p>La guerra è finita, ma a Napoli manca ancora tutto: il lavoro, il pane, le scarpe. Il mare, invece, c\'è sempre.</p>',
    notes:{libro:'Il romanzo è raccontato da Amerigo bambino, con la sua voce e i suoi modi di dire. Il «gioco delle scarpe» è una sua fissazione.',film:'Nel film questa infanzia è raccontata come un ricordo: Amerigo corre tra i vicoli dei Quartieri Spagnoli.'}});
  const mamma=actor(C.mamma,-1.5,1.6,{name:'Mamma Antonietta'});
  const tommy=actor(C.tommasino,5.6,21.6,{name:'Tommasino'});
  const madda=actor(C.maddalena,6.2,-16,{name:'Maddalena'});
  const acq=actor(C.acqua,-12,15.4,{name:"L'acquafrescaio"});
  mamma.markFn=()=>Q.madda&&!Q.mamma;tommy.markFn=()=>ready()&&!Q.stones;miniMark(tommy);madda.markFn=()=>Q.stones&&!Q.madda;
  ballKids(-22,12.5,-17,12.5);dog(-3,-10);
  const walker=actor(C.vicinaG,-20,11,{name:'',speed:1});walker.path=[[-20,11,2],[20,11,2]];walker.watch=false;
  const walker2=actor(C.comitato,1,-30,{name:'',speed:1.1});walker2.path=[[1,-30,1],[-1,-6,1]];walker2.watch=false;
  // come in un film: la macchina da presa scende sulla città ferita, passa sopra il mercato e il largo, e arriva al mare
  cineOn();camSet([-18,46,74],[-26,2,-30]);await fade(false);
  {const c=camTo([-38,34,40],[-22,2,-44],6500);await N('Napoli, autunno 1946. La guerra è finita da un anno, ma la città porta ancora addosso le bombe.');await c;}
  {const c=camTo([-14,9,26],[-6,2,-10],5000);await N('Case sventrate, muri puntellati, macerie. Eppure nei vicoli si lava, si vende, si canta.');await c;}
  await camTo([-6,5,30],[0,2,5],3600);await camTo(behind(0,13,0,7,4.5)[0],[0,1.1,13],1800);
  await N('Mi chiamo Amerigo Speranza, ho sette anni e conosco tutte le scarpe del vicolo.','Mi chiamavo Amerigo Speranza, avevo sette anni, e conoscevo tutte le scarpe del vicolo.');
  await N('Mio padre è andato in America a fare fortuna. Così dice mammà. Io non me lo ricordo, ma ogni tanto mi immagino le sue scarpe: nuove, lucide, da un punto.');
  await N('Il mio gioco è semplice: scarpe buone, un punto. Scarpe rotte, zero. Io, con le mie, non ho mai fatto un punto.','Il mio gioco era semplice: scarpe buone, un punto. Scarpe rotte, zero. Io, con le mie, non facevo mai punti.');
  await say('Voce di mamma (dal vicolo)','Amerì! Muoviti, va\' a cercare pezze. Se non vendiamo le pezze, stasera non si mangia.',C.mamma);
  cineOff();
  toast(isTouch?'Muoviti con il joystick':'Muoviti con WASD o le frecce');
  // le pezze sono sparse per la città nuova: la strada del porto, il mercato, il vicoletto, il largo, il lungomare in fondo
  [[-27.5,-14],[-56,-38],[-14.5,-29.2],[-20,-46],[-50,14]].forEach(([x,z])=>item(x,z,()=>{if(Q.pezze<5){Q.pezze++;STATS.pezze++;}toast('Pezza trovata '+Q.pezze+'/5');}));
  setTimeout(()=>toast('Le pezze sono sparse a ovest del vicolo: la strada del porto, il mercato, il largo'),4500);
  napoliExtra(Q);
  const SH=[
    {d:C.nicola,x:1.6,z:-5.6,n:"Zi' Nicola",good:false,intro:"Zi' Nicola aggiusta le scarpe di tutto il vicolo.",ok:"«Il ciabattino con le scarpe rotte, guagliò. È la regola del mestiere.»"},
    {d:C.signora,x:-1.6,z:-9,n:'La signora',good:true,intro:'La signora del secondo piano esce per la messa.',ok:'«Che guardi, scugnizzo? Queste vengono da Roma.»'},
    {d:C.soldato,x:-16,z:15.5,n:'Il soldato',good:true,intro:'Un soldato americano guarda il mare con le mani in tasca.',ok:'«Hey, kid! Chewing gum?» Non so cosa vuol dire, ma sorrido lo stesso.'},
    {d:C.prete,x:-1.6,z:-25,n:'Don Gennaro',good:true,intro:'Don Gennaro cammina di fretta, con la tonaca che svolazza.',ok:'«Benedetto figliolo, che hai da fissare?»'},
    {d:C.pesce,x:14,z:16.5,n:'Il pescivendolo',good:false,intro:'Il pescivendolo grida «Alici fresche!» con i piedi nell\'acqua del secchio.',ok:'«Le scarpe? E chi le ha mai avute, guagliò!»'}];
  for(const s of SH){const a=actor(s.d,s.x,s.z,{name:s.n});a.markFn=()=>!Q.seen.has(s.n)&&Q.seen.size<3;
    talk(a,'Guarda le scarpe: '+s.n,async()=>{
      if(Q.seen.has(s.n)){await say(s.n,s.ok,s.d);return;}
      await N(s.intro);
      const c=await choose('Amerigo','Che scarpe sono?',['Scarpe buone: un punto!','Scarpe rotte, o niente scarpe: zero.'],C.amerigo);
      if((c===0)===s.good){sfxGood();STATS.scarpe++;toast('Hai indovinato!');emote(P,'heart');}else{sfxBad();emote(P,'ask');await N('Guardo meglio… no, mi sbagliavo. '+(s.good?'Sono scarpe buonissime.':'Altro che scarpe buone.'));}
      Q.seen.add(s.n);await say(s.n,s.ok,s.d);refresh();});}
  talk(acq,"Parla con l'acquafrescaio",async()=>{await say("L'acquafrescaio",'Acqua e limone, fresca fresca! Mezza lira il bicchiere!',C.acqua);await choose('Amerigo','…',['Non ho soldi, signò.','Posso guardare i limoni?'],C.amerigo);await say("L'acquafrescaio",'Tie\', bevi. Per i guagliuni oggi è gratis. Ma non lo dire a nessuno!',C.acqua);emote(acq,'heart');emote(P,'heart');});
  talk(tommy,'Parla con Tommasino',async()=>{
    if(!ready()){await say('Tommasino','Amerì, prima finisci con le pezze e con le scarpe. Poi ti sfido ai rimbalzi!',C.tommasino);return;}
    if(Q.stones){await say('Tommasino','Vai da Maddalena, in piazza! Se ci vai tu, ci vengo pure io.',C.tommasino);return;}
    await say('Tommasino','Amerì! Hai sentito? Maddalena della sezione dice che portano i bambini al Nord. Col treno!',C.tommasino);
    await choose('Amerigo','…',['E che ci andiamo a fare al Nord?','Al Nord? E chi ci conosce lassù?'],C.amerigo);
    await say('Tommasino','Per mangiare! Dicono che lassù ti danno il latte, il pane bianco e pure le scarpe.',C.tommasino);
    await say('Tommasino','Però la vicina del terzo piano dice che i comunisti ai bambini tagliano le mani. E poi li mandano in Russia.',C.tommasino);
    const c=await choose('Amerigo','…',['E tu ci credi?','Io senza mani non ci vado!'],C.amerigo);
    await say('Tommasino',c===0?'Io? Mah… Maddalena è comunista e le mani ce l\'ha tutte e due.':'Ahahah! Manco io. Però le scarpe nuove…',C.tommasino);
    await say('Tommasino','Mo\' però facciamo a chi fa più rimbalzi coi sassi. Io ne ho fatti cinque!',C.tommasino);
    const best=await giocoRimbalzi(tommy,3);
    STATS.rimbalzi=best;emote(tommy,best>5?'excl':'heart');
    await say('Tommasino',best>5?'Mannaggia! '+best+' rimbalzi! Va bene, hai vinto tu.':'Ahah, ho vinto io! Ma sei forte, eh.',C.tommasino);
    await say('Tommasino','Vai a sentire da Maddalena, in piazza. Se ci vai tu, ci vengo pure io.',C.tommasino);Q.stones=true;refresh();});
  talk(madda,'Parla con Maddalena',async()=>{
    if(!Q.stones){await say('Maddalena','Ciao Amerigo. Hai visto che bella giornata? Salutami tua madre.',C.maddalena);return;}
    if(Q.madda){await say('Maddalena','Vai da tua madre. Serve il suo permesso.',C.maddalena);return;}
    await say('Maddalena','Amerigo Speranza! Ti stavo aspettando. Tua madre ti ha detto del treno?',C.maddalena);
    const c=await choose('Amerigo','…',['Mi ha detto solo di cercare pezze.','È vero che tagliate le mani ai bambini?'],C.amerigo);
    if(c===1){emote(madda,'heart');await say('Maddalena','Le mani? Guarda le mie: tutte e due al loro posto. Sono chiacchiere di chi ha paura.',C.maddalena);}
    await say('Maddalena','Ci sono famiglie al Nord, in Emilia, che vi ospitano per l\'inverno. Vi danno da mangiare, vi mandano a scuola.',C.maddalena);
    await say('Maddalena','Non è carità, Amerigo. È solidarietà: oggi aiutano loro, domani aiuterai tu qualcun altro.',C.maddalena);
    await say('Amerigo','E… le scarpe? Mi danno pure le scarpe?',C.amerigo);
    await say('Maddalena','Pure le scarpe. Nuove, e della tua misura.',C.maddalena);emote(P,'excl');
    await N('Scarpe nuove. Della mia misura. Tutti i punti del mondo.','Scarpe nuove, della mia misura. Mi sembravano tutti i punti del mondo.');
    await say('Maddalena','Però serve il permesso di tua madre. Vai da lei.',C.maddalena);Q.madda=true;});
  talk(mamma,'Parla con mammà',async()=>{
    if(!Q.madda){await say('Mamma Antonietta',Q.pezze<5?'Le pezze, Amerì. Le pezze non vengono da sole.':'Bravo. Mo\' lasciami lavorare.',C.mamma);return;}
    if(Q.mamma){await say('Mamma Antonietta','Che aspetti? Il treno non aspetta a te.',C.mamma);return;}
    await say('Amerigo','Mammà, Maddalena dice che col treno vado al Nord e mi danno le scarpe nuove.',C.amerigo);
    await say('Mamma Antonietta','Lo so. Me l\'ha detto.',C.mamma);emote(mamma,'dots');
    const c=await choose('Amerigo','…',['Mammà, io ci voglio andare.','Se non vuoi, io resto qua con te.'],C.amerigo);
    await say('Mamma Antonietta',c===0?'E vai. Qua l\'inverno è lungo e la pentola è vuota.':'Restare a fare che? A morire di freddo? Tu parti.',C.mamma);
    await N('Mia madre non mi abbraccia. Ha sempre le mani occupate: a lavare, a cucire, a contare i soldi che non ci sono.','Mia madre non mi abbracciò. Aveva sempre le mani occupate: a lavare, a cucire, a contare i soldi che non c\'erano.');
    await say('Mamma Antonietta','Io ho già firmato. Mo\' vai al tavolo del Comitato, nella piazzetta della fontana: ti danno il cartellino col numero.',C.mamma);
    Q.mamma=true;guideFn=()=>[-4.6,-15];refresh();});
  await waitUntil(()=>Q.cart&&!interacting);refresh();guideFn=()=>[0,-42];
  await waitUntil(()=>P.z<-40.5&&Math.abs(P.x)<3.5);
  await fade(true);
  // il binario: la partenza
  buildStation('day','NAPOLI CENTRALE');setPlayer(C.amerigo,6,0,Math.PI/2);setCam(6.5,.4);
  const tr=makeTrain(4);tr.g.position.set(14,-.5,5.6);
  const QS={saluto:false,board:false};
  hud('Capitolo 1 · Il binario',()=>[['Saluta mammà',QS.saluto],...(QS.saluto?[['Sali sul treno con gli altri bambini',QS.board]]:[])]);
  const m3=actor(C.mamma,3.6,-.6,{name:'Mamma Antonietta'});m3.markFn=()=>!QS.saluto;
  const mad=actor(C.maddalena,-3,1.4,{name:'Maddalena'});
  for(let i=0;i<7;i++){const k=actor(vary(pick([C.mariuccia,C.carluccio,C.tommasino,C.bimba])),rr(-12,10),rr(-1.5,2.2),{name:''});k.watch=false;const mm=actor(vary(pick([C.vicinaG,C.signora,C.mamma,C.lavandaia])),k.x+rr(-1,1),k.z-.8,{name:''});mm.watch=false;if(R()<.5)hooks.push(dt=>{if(Math.random()<dt*.2)emote(R()<.5?k:mm,pick(['heart','drop','dots']));});}
  cineOn();camSet([-10,5,11],[0,1.5,4]);await fade(false);steamWhistle();await camTo(behind(6,0,Math.PI/2,6.5,4)[0],[6,1.1,0],3500);
  await N('La stazione è piena di gente: mamme che piangono, bambini col cartellino al collo, il treno che sbuffa come un drago.','La stazione era piena: mamme che piangevano, bambini col cartellino al collo, il treno che sbuffava come un drago.');
  cineOff();
  talk(mad,'Parla con Maddalena',async()=>{await say('Maddalena',QS.saluto?'Su, Amerigo, sali! Il tuo posto è nel quarto vagone.':'Saluta tua madre, Amerigo. Poi sali.',C.maddalena);});
  talk(m3,'Saluta mammà',async()=>{if(QS.saluto){await say('Mamma Antonietta','Vai, Amerì.',C.mamma);return;}
    // la scena dell'addio: il binario sparisce, resta solo la sua faccia; e torna la ninna nanna del ricovero
    cineOn();music('ninna');primoPiano(m3,7000);
    await say('Mamma Antonietta','Tieni. Un pezzo di pane, pe\' \'o viaggio.',C.mamma);
    const c=await choose('Amerigo','…',['Abbraccia mammà','Salutala con la mano'],C.amerigo);
    controCampo(m3,4000);
    if(c===0){await N('La abbraccio. Lei resta ferma, rigida come un palo. Poi, per un secondo, mi tocca i capelli.','La abbracciai. Lei restò ferma, rigida come un palo. Poi, per un secondo, mi toccò i capelli.');emote(m3,'heart');}
    else{await N('Le faccio ciao con la mano. Lei annuisce, come si fa con i grandi.','Le feci ciao con la mano. Lei annuì, come si fa con i grandi.');}
    expr(m3,'sad',6);primoPiano(m3,5000,{d0:1.3,d1:.78,side:.2});await sleep(900);
    await say('Mamma Antonietta','Fatti onore, Amerì.',C.mamma);await sleep(700);cineOff();QS.saluto=true;});
  spot(-6.5,2.3,'Sali sul treno',async()=>{QS.board=true;},()=>QS.saluto&&!QS.board,1.8);
  await waitUntil(()=>QS.board&&!interacting);
  P.g.visible=false;cineOn();camSet([-2,2.4,-2.4],[8,1.4,4]);steamWhistle();
  const go=trainTo(tr,80,10000);await sleep(1200);
  await camTo([1,3,-3],[3.6,1.2,-.6],3000);emote(m3,'dots');
  await N('Dal finestrino la vedo diventare piccola. Non si muove. Non saluta. Ma resta lì finché il treno non sparisce.','Dal finestrino la vidi diventare piccola. Non si muoveva. Non salutava. Ma restò lì finché il treno non sparì.');
  await go;await fade(true);cineOff();
  await fact('I treni della felicità','Tra il 1945 e il 1952 circa 70.000 bambini del Sud e delle zone più colpite dalla guerra furono ospitati da famiglie del Centro-Nord. L\'iniziativa fu organizzata dal Partito Comunista Italiano e dall\'Unione Donne Italiane (UDI).');
}

async function chTreno(){
  const ext=buildCampagna();music('treno');
  await card({kick:'CAPITOLO 2',title:'Il treno',sub:'Da Napoli verso il Nord · inverno 1946',body:'<p>Un treno pieno di bambini, ognuno con un cartellino al collo e un nome da ricordare.</p>',
    notes:{libro:'Sul treno i bambini portano con sé le paure dei grandi: le voci sui comunisti venivano messe in giro per spaventare le famiglie.',film:'Nel film il viaggio è un momento corale: tanti bambini, tante paure, e le donne del Comitato che li accompagnano.'}});
  // da fuori: il convoglio passa nella nebbia, la macchina da presa lo insegue piano
  cineOn();const t0=now();trainTo(ext,70,17000);
  hooks.push(()=>{const k=Math.min(1,(now()-t0)/17),cx=-46+k*40,tx=ext.g.position.x-8;camera.position.set(cx,2.2+k*1.4,13-k*3);lookT.set(cx*.45+tx*.55,2,0);});
  await fade(false);steamWhistle();
  await N('Fuori dal finestrino l\'Italia scorre veloce: campi addormentati, case sparse, la nebbia che si mangia gli alberi uno alla volta.','Fuori l\'Italia scorreva veloce: campi addormentati, case sparse, la nebbia che si mangiava gli alberi uno alla volta.');
  await N('Da lontano, il nostro treno doveva sembrare una fila di lanterne accese in mezzo al niente.');
  await sleep(1200);await fade(true);cineOff();
  const TR=buildTrain();setPlayer(C.amerigo,0,-.4,0);setCam(4.8,.82,true,true);
  const Q={calm:new Set(),words:false,window:false,sleep:false};
  hud('Capitolo 2 · Il treno',()=>[['Fai coraggio ai bambini spaventati ('+Q.calm.size+'/3)',Q.calm.size>=3],...(Q.calm.size>=3?[['Gioca alle parole con Mariuccia',Q.words]]:[]),...(Q.words?[['Affacciati al finestrino aperto, in fondo',Q.window]]:[]),...(Q.window?[['Torna al tuo posto e prova a dormire',Q.sleep]]:[])]);
  const KIDS=[
    {d:C.mariuccia,x:.88,z:-5.09,n:'Mariuccia',q:'Amerì… dicono che al Nord fa così freddo che ti cadono le dita dei piedi.',o:['Ci danno i cappotti e le scarpe. L\'ha detto Maddalena.','E allora? Le dita ricrescono.','Tienile in bocca, così stanno calde.'],ok:[0],yes:'Davvero? Allora il cappotto me lo tengo pure per dormire.',no:['Le dita NON ricrescono, Amerigo!','Che schifo! Le dita dei piedi in bocca?']},
    {d:C.carluccio,x:-.88,z:-9.49,n:'Carluccio',q:'È vero che i comunisti hanno le corna?',o:['Maddalena è comunista. Gliele hai viste, le corna?','Solo quelli di Milano.','Sì, ma piccole piccole.'],ok:[0],yes:'No… aveva solo un fazzoletto rosso.',no:['E noi dove andiamo? A Milano?!','Mammaaa!']},
    {d:C.tommasino,x:.88,z:-13.89,n:'Tommasino',q:'E se poi non ci fanno tornare più? Se mammà si scorda di me?',o:['Torniamo a primavera, con le scarpe nuove. Promesso.','Meglio, così mangiamo per sempre.','Le mamme non si scordano. Mai.'],ok:[0,2],yes:'…Hai ragione. Però tienimi il posto vicino al finestrino.',no:['E mammà mia? Chi le porta le pezze?']}];
  const kidA={};
  for(const k of KIDS){const a=actor(k.d,k.x,k.z,{name:k.n,fx:0,fz:1});sitDown(a,.44);kidA[k.n]=a;a.markFn=()=>!Q.calm.has(k.n)||(k.n==='Mariuccia'&&Q.calm.size>=3&&!Q.words);
    hooks.push(dt=>{if(!Q.calm.has(k.n)&&Math.random()<dt*.18)emote(a,'drop');});
    talk(a,'Parla con '+k.n,async()=>{
      if(k.n==='Mariuccia'&&Q.calm.size>=3&&!Q.words){
        await say('Mariuccia','Amerì, giochiamo alle parole? Mia zia dice che al Nord parlano strano: dicono «babbo» invece di papà!',C.mariuccia);
        await fade(true);P.x=0;P.z=a.z+2.5;yaw=0;camSnap=true;const mv0=giocoParole();await fade(false);const mv=await mv0;
        STATS.mosse=mv;emote(a,'heart');await say('Mariuccia',mv<=10?'Mamma mia, che memoria! Sembri un maestro.':'Brava, anzi bravo! Mo\' sappiamo parlare come quelli del Nord.',C.mariuccia);Q.words=true;refresh();return;}
      if(Q.calm.has(k.n)){await say(k.n,k.yes,k.d);return;}
      await say(k.n,k.q,k.d);const c=await choose('Amerigo','Cosa gli dici?',k.o,C.amerigo);
      if(k.ok.includes(c)){sfxGood();Q.calm.add(k.n);STATS.calmati++;emote(a,'heart');await say(k.n,k.yes,k.d);toast('Coraggio! '+Q.calm.size+'/3');
        if(Q.calm.size===3){TR.phase('trainDusk',10000);await N('Il sole scende basso e rosso: entra dai finestrini e accende le facce di tutti.','Il sole scendeva basso e rosso: entrava dai finestrini e accendeva le facce di tutti.');}}
      else{sfxBad();emote(a,'drop');await say(k.n,k.no[Math.min(k.no.length-1,c-1)]||k.no[0],k.d);await N('Forse c\'è una risposta migliore.');}});}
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
  const com=actor(C.comitato,-.25,-18.3,{name:'Signora del Comitato',fx:0,fz:1});
  guideFn=()=>Q.words&&!Q.window?[1.3,-17]:Q.window&&!Q.sleep?[-1.15,-1.2]:null;
  talk(com,'Parla con la signora del Comitato',async()=>{await say('Signora del Comitato',Q.calm.size<3?'Coraggio, ragazzi. Domattina saremo arrivati. Aiutami tu con i più piccoli, Amerigo.':'Bravo. Sei un ometto.',C.comitato);});
  cineOn();camSet([0,2,-17],[0,1,-2]);await fade(false);steamWhistle();await camTo([0,5.4,2.6],[0,1.1,-.4],3200);
  await N('Nessuno di noi era mai salito su un treno. Fischia, sbuffa, e le case di Napoli scappano via dal finestrino.','Nessuno di noi era mai salito su un treno. Fischiava, sbuffava, e le case di Napoli scappavano via dal finestrino.');
  await N('Qualcuno piange. Qualcuno fa finta di no.','Qualcuno piangeva. Qualcuno faceva finta di no.');cineOff();
  spot(1.3,-17,'Affacciati al finestrino',async()=>{
    // il treno rallenta e si ferma: sul binario le mamme salutano
    await fade(true);TR.station();TR.speed=TR.want=0;cineOn();camSet([.3,1.5,-16.4],[4.5,1.1,-18.2]);await fade(false);
    await N('Il treno si ferma in una stazione. Sul binario ci sono mamme e fratelli venuti a salutare.');
    await N('Ci hanno appena dato i cappotti. E qualcuno, all\'improvviso, li lancia giù dal finestrino ai suoi: tanto al Nord ce ne daranno un altro.');
    const c=await choose('Amerigo','E tu?',['Lancio anche io il cappotto, per i bambini del vicolo.','Lo tengo stretto: è il primo cappotto della mia vita.'],C.amerigo);
    STATS.cappotto=c===0?'lanciato':'tenuto';
    if(c===0){TR.throwCoat();await sleep(1000);emote(P,'heart');await N('Il cappotto vola giù. Una signora lo prende al volo e se lo stringe al petto. Qui dentro fa freddo, ma mi sento leggero.');}
    else await N('Me lo stringo addosso. Sa di nuovo, di negozio. Penso a mammà, che un cappotto così non l\'ha mai avuto.');
    if(STATS.uovo){await N('In tasca trovo l\'uovo sodo di Zia Pacchiana, ancora intero. Lo divido con Tommasino: metà per uno, come al vicolo.');await say('Tommasino','Sa di casa, Amerì.',C.tommasino);}
    // si riparte: le mamme scivolano via salutando, e intanto viene la sera
    TR.want=11;steamWhistle();await camTo([.3,1.5,-16.4],[4.5,1.1,-13.5],3200);cineOff();
    Q.window=true;TR.phase('trainNight',9000);music('notte');for(const a of crowd)if(R()<.5){a.doze=1;a.chat=false;}
    await N('Fuori si fa buio. Si accendono le lampade, e nei vetri adesso vediamo le nostre facce.','Fuori si fece buio. Si accesero le lampade, e nei vetri vedevamo le nostre facce.');},()=>Q.words&&!Q.window,1.8);
  spot(-1.15,-1.2,'Siediti e dormi',async()=>{Q.sleep=true;},()=>Q.window,1.6);
  await waitUntil(()=>Q.sleep&&!interacting);
  // prima di dormire: la fronte sul vetro, il paesaggio che scorre a strati
  P.g.visible=false;cineOn();await camTo([.5,1.72,-2.1],[-1.69,1.65,-2.1],2600);
  await N('Appoggio la fronte al vetro. I pali del telegrafo scappano via veloci; le colline invece camminano piano, come se non volessero lasciarci andare.','Appoggiai la fronte al vetro. I pali del telegrafo scappavano via veloci; le colline invece camminavano piano, come se non volessero lasciarci andare.');
  await sleep(1600);
  await fade(true);cineOff();
  await cut(async()=>{await N('Mi sveglio che è mattina. Fuori dal finestrino è tutto bianco. È la neve: non l\'avevo mai vista.','Mi svegliai che era mattina. Fuori era tutto bianco. Era la neve: non l\'avevo mai vista.');});
  await fact('Neve, nebbia e cartellini','Molti bambini del Sud non avevano mai visto la neve né un treno. All\'arrivo ricevevano vestiti e cure, e venivano affidati alle famiglie che si erano offerte di ospitarli.');
}

// Modena, capitolo 3: la città vera, oltre il paese. Gente vestita bene, botteghe piene, biciclette; Amerigo la guarda con gli occhi di Napoli
function modenaExtra(Q){
  const found=(k,t)=>{if(Q.extra.has(k))return;Q.extra.add(k);STATS.scoperto++;toast((t||'Scoperta')+' · '+Q.extra.size+'/5');refresh();};
  const D=[C.signora,C.comitato,C.alcide,C.maestra,C.adulto,C.rosa,C.derna];
  for(const p of [[[-82,3.4],[-34,3.4]],[[-36,7.4],[-80,7.4]],[[-64,-30],[-52,-30],[-52,-6],[-64,-6]],[[-42,-2],[-42,-32]],[[-60,4],[-60,-28]],[[-74,5],[-48,5]]]){const a=actor(vary(pick(D)),p[0][0],p[0][1],{name:'',speed:.9+R()*.4});a.path=p.map(q=>[q[0],q[1],1+R()*3]);a.watch=false;}
  for(const [x,z,d] of [[-63,-23.5,C.rosa],[-53,-23.5,C.alcide],[-62.2,-5.2,C.adulto],[-60.8,-2.8,C.signora]]){const a=actor(vary(d),x,z,{name:''});a.watch=false;}
  // il fornaio: il pane bianco
  const forn=actor(Object.assign({},C.alcide,{apron:'#f2f0ea',cap:null,shirt:'#f2f0ea'}),-41,-15,{name:'Il fornaio'});forn.face={x:-1,z:0};
  talk(forn,'Parla con il fornaio',async()=>{await say('Il fornaio','Sei uno dei bambini di Napoli, eh? Tieni, assaggia: è appena uscito dal forno.',C.alcide);
    await N('Una pagnotta bianca, calda, che fuma. A Napoli il pane bianco lo vedevo solo dietro i vetri.');
    const c=await choose('Amerigo','…',['Grazie! Ne posso portare un pezzo a casa?','Ma qua il pane lo date così, a chiunque?'],C.amerigo);
    await say('Il fornaio',c===0?'Portalo a Derna, e dille che il fornaio la saluta.':'A chi ha fame, sì. Qua ci siamo dati la mano durante la guerra, e ce la diamo ancora.',C.alcide);emote(P,'heart');found('forno','Il pane bianco');});
  // l'edicolante
  const edi=actor(vary(C.adulto),-51,-1.6,{name:'L\'edicolante'});edi.face={x:0,z:1};
  talk(edi,'Parla con l\'edicolante',async()=>{await say('L\'edicolante','Il giornale di oggi! C\'è scritto pure dei treni che sono arrivati da Napoli. Siete voi, quelli lì.',C.adulto);
    await choose('Amerigo','…',['E che dice di noi?','Pure io sto sul giornale?'],C.amerigo);await say('L\'edicolante','Che la città vi ha accolto come figli. E che dovete mangiare tanto, perché siete secchi come chiodi!',C.adulto);found('edicola','Il giornale');});
  // il vigile in mezzo alla piazza
  const vig=actor(Object.assign({},C.soldato,{cap:'#2a2a3a',shirt:'#2a2a3a',pants:'#2a2a3a',coat:'#2a2a3a'}),-58,-12.4,{name:'Il vigile'});
  talk(vig,'Parla con il vigile',async()=>{await say('Il vigile','Attento alle biciclette, piccolo! Qui a Modena le biciclette sono più delle persone.',C.soldato);
    await N('È vero: passano da tutte le parti, con le ruote che fanno tic-tic sui sassi. A Napoli una bicicletta era un tesoro.');found('vigile','Le biciclette');});
  // i bambini modenesi col pupazzo di neve
  const k1=actor(vary(C.rivo),-43.2,-26.3,{name:'I bambini del vicolo'});const k2=actor(vary(C.bimba),-41.6,-24.4,{name:''});k2.watch=false;
  talk(k1,'Parla con i bambini',async()=>{await say('Un bambino','Tu vieni da Napoli? È vero che da voi c\'è il vulcano che fuma?',C.rivo);
    const c=await choose('Amerigo','…',['Sì, il Vesuvio. Ma non fa niente, dorme.','E da voi c\'è la neve che cade dal cielo!'],C.amerigo);
    await say('Un bambino',c===0?'Uh! Poi ce lo racconti meglio. Mo\' aiutaci a fare il naso al pupazzo.':'E che, da voi non cade? Allora tieni, fai la prima palla!',C.rivo);emote(k1,'heart');emote(k2,'note');found('bambini','I bambini di Modena');});
  // i ragazzi con lo slittino, dietro la cascina: la discesa dalla collina
  {const sx=24,sz=-15;const g1=actor(vary(C.rivo),sx,sz,{name:'I ragazzi con lo slittino'}),g2=actor(vary(C.carluccio),sx+1.3,sz-.6,{name:''});g2.watch=false;miniMark(g1);
    const sl=new THREE.Group();for(const s of [-1,1]){const r=new THREE.Mesh(CG.box,mc('#6a4a30'));r.scale.set(.05,.1,1.1);r.position.set(s*.2,.06,0);sl.add(r);}const tp=new THREE.Mesh(CG.box,mat(texSlat()));tp.scale.set(.48,.05,.9);tp.position.y=.16;sl.add(tp);sl.position.set(sx+.7,0,sz+.9);sl.rotation.y=.6;world.add(sl);
    let best=null;
    talk(g1,'Parla con i ragazzi',async()=>{
      await say('Un ragazzo',best!==null?'Un\'altra discesa? Il tuo record è '+best+' bandierine. Fai meglio!':'Oh, napoletano! Lo sai andare in slittino? Dietro la cascina c\'è la collina: giù dritti fino al fosso, tra le bandierine.',C.rivo);
      const c=await choose('Amerigo','…',['Dammi lo slittino. Vi faccio vedere io.','Non adesso.'],C.amerigo);if(c)return;
      const bx=P.x,bz=P.z;await fade(true);const r=await giocoSlitta(SLHILL);if(!r||!P)return;
      await sleep(600);await fade(true);P.x=bx;P.z=bz;camSnap=true;await fade(false);for(const gt of SLHILL.gates)gt.done=false;
      if(best===null||r.flags>best)best=r.flags;STATS.slitta=Math.max(STATS.slitta||0,r.flags);emote(g1,r.flags>=SLHILL.gates.length-2?'excl':'heart');
      await say('Un ragazzo',r.crash>2?'Ahah, hai abbracciato tutti gli alberi della collina! Però sei arrivato giù intero.':r.flags>=SLHILL.gates.length-2?r.flags+' bandierine su '+r.tot+'! Ma da dove sei uscito, dalle Alpi?':'Non male per uno che la neve l\'ha vista ieri! '+r.flags+' bandierine su '+r.tot+'.',C.rivo);
      await N('Giù per la collina il freddo mi entra negli occhi e mi fa piangere. Ma rido così forte che non me ne accorgo.');found('slitta','La discesa in slittino');});}
  // il municipio con la torre dell'orologio
  spot(-58,-31.5,'Guarda il municipio',async()=>{await N('Il municipio ha la torre con l\'orologio, e la gente si ferma a guardare l\'ora. Qui le cose funzionano: le luci, le botteghe, perfino l\'orologio, che segna l\'ora giusta.');found('municipio','Il municipio');},()=>!Q.extra.has('municipio'),2.4);
  // la prima volta in città: la macchina da presa scivola lungo la via Emilia coi portici
  (async()=>{await waitUntil(()=>P&&P.x<-31&&P.z>1&&P.z<9&&!interacting&&!cineMode);
    await cut(async()=>{cineOn();camSet([-31,2.4,5.5],[-50,2.6,4]);const c=camTo([-46,6,7.5],[-70,3,0],5600);
      await N('Oltre il paese c\'è la città. Strade larghe, portici lunghissimi, botteghe con le vetrine piene. Nessuno qui ha le scarpe rotte.');await c;cineOff();});})();
  (async()=>{await waitUntil(()=>P&&P.x<-50&&P.x>-66&&P.z<-6&&!interacting&&!cineMode);
    await cut(async()=>{cineOn();camSet([-52,4.2,-4],[-58,4,-30]);const c=camTo([-63,8,-8],[-58,10,-36],5200);
      await N('La piazza. Il mercato ha i banchi pieni: formaggio, salame, mele, castagne. Mi viene da contare tutto, come facevo con le scarpe.');await c;cineOff();});})();
}
async function chModena(){
  buildModena();setPlayer(C.amerigo,0,8.2,0);setCam(7.5,.55);music('notte');
  const Q={derna:false,farm:false,rosa:false,rivo:false,hens:0,rivoDone:false,school:false,alcide:false,letter:false,extra:new Set()};
  hud('Capitolo 3 · Modena, inverno 1946',()=>[
    ['Parla con la donna dalla sciarpa rossa',Q.derna],
    ...(Q.derna?[['Segui la strada fino alla cascina col fienile rosso',Q.farm]]:[]),
    ...(Q.farm?[['Saluta Rosa',Q.rosa]]:[]),
    ...(Q.rosa?[['Gioca con Rivo dietro il pollaio',Q.rivo]]:[]),
    ...(Q.rivo?[['Acchiappa le galline nel recinto ('+Q.hens+'/5)',Q.hens>=5]]:[]),
    ...(Q.hens>=5?[['Vai a scuola: la maestra ti aspetta',Q.school]]:[]),
    ...(Q.school?[['Vai da Alcide nel fienile',Q.alcide]]:[]),
    ...(Q.alcide?[['Torna a casa di Derna',Q.letter]]:[]),
    ['Facoltativo: scopri la città, oltre il paese ('+Q.extra.size+'/5)',Q.extra.size>=5]]);
  await card({kick:'CAPITOLO 3',title:'La nebbia e il pane',sub:'Modena · inverno 1946',body:'<p>Al Nord fa freddo, c\'è la nebbia e nessuno parla napoletano. Ma in cucina c\'è sempre qualcosa sul fuoco.</p>',
    notes:{libro:'Amerigo viene accolto da Derna, una donna sola e impegnata nel partito. Vicino a lei c\'è la famiglia di Rosa e Alcide, rumorosa e affettuosa.',film:'Nel film il rapporto tra Amerigo e Derna è il cuore della storia: due persone che non sanno bene come si vuole bene, e lo imparano insieme.'}});
  const tr=makeTrain(4);tr.g.position.set(-90,0,14.1);
  P.g.visible=false;cineOn();camSet([-12,3.5,5.2],[-30,1.5,14]);await fade(false);
  steamWhistle();const arr=trainTo(tr,8,7000);await camTo([6,4,5.2],[0,1.5,13],7000);await arr;
  for(let i=0;i<10;i++)puff(rr(-10,6),.3,13.2,.9,0xf2ece4,2,.4,0,-.4);
  await N('Alla stazione c\'è un sacco di gente. Le famiglie chiamano i nomi dalla lista, e i bambini spariscono uno alla volta.','Alla stazione c\'era un sacco di gente. Chiamavano i nomi dalla lista, e i bambini sparivano uno alla volta.');
  for(let i=0;i<4;i++){const f=actor(pick([C.rosa,C.alcide,C.comitato]),rr(-4.5,4.5),rr(9.8,12.2),{name:''});f.watch=false;hooks.push(dt=>{if(Math.random()<dt*.15)emote(f,pick(['heart','excl']));});}
  const derna=actor(C.derna,2.4,7.4,{name:'Derna'});
  P.g.visible=true;await camTo(behind(0,8.2,0,7.5,5)[0],[0,1.1,8.2],2200);
  await N('Il mio nome non lo chiama nessuno. Poi una donna con la sciarpa rossa mi guarda.','Il mio nome non lo chiamava nessuno. Poi una donna con la sciarpa rossa mi guardò.');
  // lei: la musica di Modena entra piano, la macchina da presa va sulla sciarpa rossa
  music('modena');derna.watch=true;await primoPiano(derna,5200,{d0:3.2,d1:1.5,side:.5});await sleep(600);
  cineOff();
  const rosa=actor(C.rosa,11,-19.5,{name:'Rosa'});
  const rivo=actor(C.rivo,9,-15.5,{name:'Rivo'});
  const alcide=actor(C.alcide,2,-25.6,{name:'Alcide'});
  const maestra=actor(C.maestra,-14,-12.8,{name:'La maestra'});
  for(let i=0;i<3;i++){const k=actor(pick([C.rivo,C.bimba,C.carluccio]),-16+i*1.4,-11.4,{name:''});k.watch=false;}
  miniMark(rivo);miniMark(maestra);miniMark(alcide);modenaExtra(Q);
  derna.markFn=()=>!Q.derna||(Q.alcide&&!Q.letter);rosa.markFn=()=>Q.farm&&!Q.rosa;rivo.markFn=()=>Q.rosa&&!Q.rivo||(Q.hens>=5&&!Q.rivoDone);maestra.markFn=()=>Q.hens>=5&&!Q.school;alcide.markFn=()=>Q.school&&!Q.alcide;
  talk(derna,'Parla con Derna',async()=>{
    if(!Q.derna){
      cineOn();primoPiano(derna,8000);
      await say('Derna','Tu sei Amerigo? Io sono Derna.',C.derna);
      await say('Derna','Ti dico la verità: non ho mai avuto bambini e non so bene come si fa. Però si impara, no?',C.derna);
      const c=await choose('Amerigo','…',['Pure io non so come si fa a stare al Nord.','Sei comunista? Hai le corna?'],C.amerigo);
      await say('Derna',c===0?'Allora impariamo insieme.':'Le corna no. La testa dura, quella sì.',C.derna);emote(derna,'heart');
      await say('Derna','Intanto queste sono per te. E anche il cappotto.',C.derna);
      cineOff();setDef(P,C.amerigoN);sfxGood();for(let i=0;i<10;i++)puff(P.x,.3,P.z,.15,0xffe080,.7,rr(.5,2),rr(-1.5,1.5),rr(-1.5,1.5),true);toast('Scarpe nuove! Tutti i punti del mondo');emote(P,'excl');
      await N('Un paio di scarpe nuove. Nere, con i lacci. Della mia misura. Le guardo così tanto che inciampo.','Un paio di scarpe nuove, nere, con i lacci. Della mia misura. Le guardavo così tanto che inciampavo.');
      await say('Derna','Adesso ti porto da Rosa e Alcide, in campagna. Vai pure avanti tu: segui la strada, la cascina è quella col fienile rosso.',C.derna);
      Q.derna=true;derna.x=-8;derna.z=3.2;return;}   // davanti al portico, sulla strada: c'è posto per la macchina da presa nella scena della lettera
    if(Q.alcide&&!Q.letter){
      // la lettera di mammà: Modena tace, torna la ninna nanna; la macchina da presa non si stacca da Derna che legge
      cineOn();music('ninna');primoPiano(derna,9000,{d0:2.2,d1:1.2});
      await say('Derna','Eccoti, musicista. È arrivata una lettera da Napoli. La firma è di tua madre, ma la grafia è di qualcun altro.',C.derna);
      expr(derna,'sad',8);primoPiano(derna,7000,{d0:1.2,d1:.85,side:.18});
      await say('Derna','«Caro Amerigo, fai il bravo e ubbidisci. Qui stiamo bene. Mangia. Tua madre.»',C.derna);
      controCampo(derna,5000);
      await N('Nella lettera non c\'è scritto che le manco. Forse le lettere scritte da un altro non lo sanno dire.','Nella lettera non c\'era scritto che le mancavo. Forse le lettere scritte da un altro non lo sanno dire.');
      primoPiano(derna,5000,{d0:1.6,d1:1.1});
      await say('Derna','Vuoi rispondere? Tu detti, io scrivo.',C.derna);
      STATS.lettera=await choose('Amerigo','Cosa scrivi a mammà?',['«Mammà, ho le scarpe nuove e un violino.»','«Mammà, qui si mangia. Ma la sera penso a te.»','«Mammà, posso restare un altro poco?»'],C.amerigo);
      await say('Derna','Glielo scrivo così, parola per parola.',C.derna);emote(derna,'heart');await sleep(600);cineOff();music('modena');Q.letter=true;return;}
    await say('Derna',Q.letter?'Domani si va a scuola, musicista.':'Vai, vai alla cascina. Io arrivo dopo.',C.derna);});
  talk(rosa,'Saluta Rosa',async()=>{
    if(Q.rosa){await say('Rosa','Hai fame? Dimmelo, che qua la fame non la facciamo patire a nessuno.',C.rosa);return;}
    await say('Rosa','Ed ecco il napoletano! Madonna, quanto sei magro. Vieni, vieni a mangiare.',C.rosa);
    const c=await choose('Amerigo','…',['Cos\'è questa cosa rosa con i puntini bianchi?','Grazie, signora. Ma è tutto per me?'],C.amerigo);
    await say('Rosa',c===0?'È mortadella, cocco! Mangia, che ce n\'è.':'Tutto per te. E quando finisce, ce n\'è dell\'altro.',C.rosa);emote(P,'heart');
    await N('Mangio fino a farmi venire il mal di pancia. È il mal di pancia più bello della mia vita.','Mangiai fino a farmi venire il mal di pancia. Il mal di pancia più bello della mia vita.');
    await say('Rosa','Adesso va\' a giocare con Rivo, che ti aspetta dietro il pollaio.',C.rosa);Q.rosa=true;},()=>Q.farm);
  talk(rivo,'Parla con Rivo',async()=>{
    if(!Q.rivo){await say('Rivo','Sei tu il napoletano? Io sono Rivo.',C.rivo);
      const c=await choose('Amerigo','…',['Io sono Amerigo. E tu sei quello delle galline?','Napoletano sarai tu.'],C.amerigo);
      await say('Rivo',c===0?'Le galline sono del babbo. Prima di sera devono stare tutte nella cuccia.':'Ma se sono di Modena! Vabbè. Senti qua.',C.rivo);
      await say('Rivo','Scommetto che non ne prendi neanche una. Ne servono cinque. Entra nel recinto e prendile!',C.rivo);
      Q.rivo=true;toast('Corri addosso alle galline!');return;}
    if(Q.hens>=5&&!Q.rivoDone){Q.rivoDone=true;emote(rivo,'heart');await say('Rivo','Va bene, va bene: sei forte, napoletano. Anzi: sei forte, Amerigo.',C.rivo);await say('Rivo','Domani vieni a scuola con me? La maestra è severa, ma ti fa i disegni sulla lavagna.',C.rivo);return;}
    await say('Rivo',Q.hens>=5?'Vai a scuola, la maestra ti aspetta!':'Dai, che ne mancano '+(5-Q.hens)+'!',C.rivo);},()=>Q.rosa);
  const YARD={x0:10.5,x1:17.5,z0:-13.5,z1:-6.5};const hens=[];
  for(let i=0;i<7;i++){const h=actor('chicken',rr(11.5,16.5),rr(-12.5,-7.5),{solid:false,watch:false});h.chicken=true;h.vx=0;h.vz=0;h.tt=0;hens.push(h);}
  hooks.push(dt=>{for(const h of hens){if(h.caught)continue;const dx=h.x-P.x,dz=h.z-P.z,d=Math.hypot(dx,dz);h.tt-=dt;
      if(d<2.8&&d>.01){const s=3.1;h.vx=dx/d*s+Math.sin(performance.now()/120+h.x)*1.6;h.vz=dz/d*s+Math.cos(performance.now()/130+h.z)*1.6;if(Math.random()<dt*2)tone(1100+Math.random()*300,.04,'square',.02);}
      else if(h.tt<=0){h.tt=rr(.8,2);const a=R()*6.28;const s=R()<.4?0:.7;h.vx=Math.cos(a)*s;h.vz=Math.sin(a)*s;}
      h.x=clamp(h.x+h.vx*dt,YARD.x0+.2,YARD.x1-.2);h.z=clamp(h.z+h.vz*dt,YARD.z0+.2,YARD.z1-.2);
      h.moving=Math.hypot(h.vx,h.vz)>.1;if(h.moving)h.face={x:h.vx,z:h.vz};
      if(Q.rivo&&d<.7&&Q.hens<5&&canMove()){h.caught=true;world.remove(h.g);for(let i=0;i<6;i++)puff(h.x,.4,h.z,.15,0xffffff,.6,rr(.5,1.5),rr(-1.5,1.5),rr(-1.5,1.5));Q.hens++;STATS.galline++;tone(900,.05,'square',.06);tone(600,.08,'square',.05,.05);toast('Presa! '+Q.hens+'/5');refresh();}}});
  talk(maestra,'Parla con la maestra',async()=>{
    if(Q.hens<5){await say('La maestra','Buongiorno. Tu sei il bambino di Napoli? Ti aspetto in classe, quando hai finito di aiutare in cascina.',C.maestra);return;}
    if(Q.school){await say('La maestra','Bravo, Amerigo. Domani si fanno i dettati.',C.maestra);return;}
    await say('La maestra','Benvenuto, Amerigo. Qui a scuola si impara insieme. Vediamo come vai con le tabelline.',C.maestra);
    await fade(true);const sc0=giocoTabelline(maestra,6,{x:-14,z:-11.6,yaw:Math.PI});await fade(false);const sc=await sc0;
    STATS.tabelline=sc;emote(maestra,sc>=5?'heart':'excl');
    await say('La maestra',sc>=5?'Bravissimo! A Napoli te le hanno insegnate bene.':sc>=3?'Niente male. Con un po\' di esercizio diventi un campione.':'Non importa: le tabelline si imparano. Le ripasseremo insieme.',C.maestra);
    await N('A Napoli a scuola ci andavo poco. Qui la maestra mi chiamava per nome, e mi guardava come si guarda uno che sa le cose.','A Napoli a scuola ci andavo poco. Lì la maestra mi chiamava per nome, e mi guardava come si guarda uno che sa le cose.');
    Q.school=true;});
  talk(alcide,'Parla con Alcide',async()=>{
    if(!Q.school){await say('Alcide','Buongiorno, ragazzo. Prima la scuola e le galline, poi vieni qua.',C.alcide);return;}
    if(Q.alcide){await say('Alcide','Suonalo ogni giorno, anche solo un poco. Il violino si offende se lo lasci solo.',C.alcide);return;}
    await say('Alcide','Ah, sei tu. Senti qua.',C.alcide);
    for(const [i,m] of [[0,62],[1,66],[2,69],[3,74]])setTimeout(()=>violin(midi(m),.5),i*420);emote(alcide,'note');
    await sleep(1800);
    await say('Alcide','Era di mio nonno. Vuoi provare? Non avere paura: il violino si accorge se hai paura.',C.alcide);
    const pct=await giocoViolino(SONG,96,alcide);STATS.violino=Math.max(STATS.violino,pct);
    emote(alcide,pct>.4?'heart':'excl');
    await say('Alcide',pct>.75?'Hai orecchio, ragazzo. Davvero.':pct>.4?'Per essere la prima volta, niente male.':'Stonato come una campana rotta! Ma tutti abbiamo cominciato così.',C.alcide);
    await say('Alcide','Sai cosa ti dico? Tienilo tu. A me le dita ormai non vanno più tanto.',C.alcide);
    setDef(P,C.amerigoV);sfxGood();
    await N('Il violino pesa poco, ma lo tengo con tutte e due le mani, come una cosa viva.','Il violino pesava poco, ma lo tenevo con tutte e due le mani, come una cosa viva.');
    Q.alcide=true;},()=>Q.farm);
  await waitUntil(()=>Q.derna&&!interacting);
  await waitUntil(()=>P.z<-14);
  Q.farm=true;refresh();await cut(async()=>{await N('La cascina profuma di legna bruciata e di pane.','La cascina profumava di legna bruciata e di pane.');});
  await waitUntil(()=>Q.letter&&!interacting);
  cineOn();camSet([-20,10,10],[0,0,-15]);
  await N('Le settimane passano. Imparo a dire «babbo», imparo le tabelline e tre canzoni al violino.','Le settimane passavano. Imparai a dire «babbo», imparai le tabelline e tre canzoni al violino.');
  await camTo([20,8,-10],[0,0,-20],5000);
  await N('Poi arriva dicembre, con la neve vera e le luci in piazza.','Poi arrivò dicembre, con la neve vera e le luci in piazza.');
  await fade(true);cineOff();
  await fact('Chi ospitava i bambini','Le famiglie che accoglievano i bambini spesso non erano ricche: erano contadini e operai che dividevano quel poco che avevano. Per molti bambini fu la prima volta con un letto tutto per sé e tre pasti al giorno.');
}

async function chNatale(){
  buildPiazza();setPlayer(C.amerigoV,0,10,0);setCam(7,.5);music('natale');
  const Q={soldi:false,castagne:false,neve:false,ballo:false,casa:false};
  hud('Capitolo 3 · Il Natale al Nord',()=>[
    ['Compra le caldarroste per Derna',Q.castagne],
    ['Sfida Rivo a palle di neve',Q.neve],
    ...(Q.castagne&&Q.neve?[['Vai alla Casa del Popolo: Rosa ti aspetta',Q.ballo]]:[]),
    ...(Q.ballo?[['Porta le caldarroste a Derna, sotto i portici',Q.casa]]:[])]);
  await card({kick:'CAPITOLO 3 · SECONDA PARTE',title:'Il Natale al Nord',sub:'Modena · dicembre 1946',body:'<p>Per la prima volta Amerigo vede una piazza piena di luci, di neve e di gente che canta. E per la prima volta qualcuno gli chiede: «Cosa vuoi per Natale?»</p>',
    notes:{libro:'Nel romanzo l\'inverno al Nord è il tempo in cui Amerigo cresce: va a scuola, suona, impara a fidarsi di Derna. Le scene di questo capitolo sono inventate per il gioco, per raccontare quell\'inverno.',film:'Nel film l\'inverno a Modena mostra Amerigo e Derna che, piano piano, imparano a conoscersi. Le scene di questo capitolo sono inventate per il gioco.'}});
  const derna=actor(C.derna,-8.3,2.4,{name:'Derna'});
  const cast=actor(C.castagnaro,-3.4,-7.6,{name:'Il caldarrostaio'});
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
  await N('Derna mi porta in piazza. Sopra di noi c\'è una torre altissima: la chiamano Ghirlandina.','Derna mi portò in piazza. Sopra di noi c\'era una torre altissima: la chiamavano Ghirlandina.');
  await camTo(behind(0,10,0,7,4.5)[0],[0,1.1,10],2400);
  await N('La piazza è piena di luci e di gente che canta. A Napoli, dopo la guerra, la sera c\'erano solo le candele.','La piazza era piena di luci e di gente che cantava. A Napoli, dopo la guerra, la sera c\'erano solo le candele.');
  cineOff();
  talk(derna,'Parla con Derna',async()=>{
    if(!Q.soldi){await say('Derna','Guarda che bella la piazza. Tieni queste monete: comprami un cartoccio di caldarroste.',C.derna);await say('Derna','Poi va\' pure a giocare con Rivo. Io ti aspetto qui sotto i portici, che fa meno freddo.',C.derna);Q.soldi=true;sfxPick();toast('Hai ricevuto qualche moneta');return;}
    if(!Q.ballo){await say('Derna',Q.castagne?'Tienile al caldo, quelle caldarroste! Prima va\' a divertirti.':'Le caldarroste, Amerigo! Il caldarrostaio è vicino al braciere.',C.derna);return;}
    if(Q.casa)return;
    await N('Le caldarroste sono ancora calde. Derna ne sbuccia una e la divide a metà con me.','Le caldarroste erano ancora calde. Derna ne sbucciò una e la divise a metà con me.');
    await say('Derna','Allora, napoletano: cosa vuoi per Natale?',C.derna);
    const c=await choose('Amerigo','…',['Un\'altra lezione di violino da Alcide.','Che mammà stia bene, a Napoli.','Non lo so. Nessuno me l\'ha mai chiesto.'],C.amerigo);
    await say('Derna',['Questo si può fare. Alcide sarà contento.','Allora domani le scriviamo, e glielo diciamo.','Allora hai tutto il tempo per pensarci.'][c],C.derna);
    emote(derna,'heart');await say('Derna','Io invece lo so, cosa voglio. Ce l\'ho già qui davanti, con le guance rosse dal freddo.',C.derna);
    emote(P,'heart');Q.casa=true;});
  talk(cast,'Parla con il caldarrostaio',async()=>{
    if(!Q.soldi){await say('Il caldarrostaio','Caldarroste! Calde, calde! Hai i soldi, cocco? Senza soldi niente castagne.',C.castagnaro);return;}
    if(Q.castagne){await say('Il caldarrostaio','Buon Natale, napoletano!',C.castagnaro);return;}
    await say('Amerigo','Un cartoccio di caldarroste, per piacere. Per Derna.',C.amerigo);
    await say('Il caldarrostaio','Per la Derna? Allora te ne metto due in più. Attento che scottano!',C.castagnaro);
    for(let i=0;i<6;i++)puff(cast.x,1,cast.z+.4,.15,0xffd080,.7,rr(.5,1.5),rr(-1,1),rr(-.5,1),true);sfxPick();
    await N('Il cartoccio mi scalda le mani. A Napoli le castagne le vedevo solo da lontano, sul carretto.','Il cartoccio mi scaldava le mani. A Napoli le castagne le vedevo solo da lontano, sul carretto.');
    Q.castagne=true;});
  talk(rivo,'Parla con Rivo',async()=>{
    if(Q.neve){await say('Rivo','Domani rifacciamo! Stavolta vinco io.',C.rivo);return;}
    await say('Rivo','Amerigo! Facciamo a palle di neve? Ah già, a Napoli la neve non ce l\'avete!',C.rivo);
    const c=await choose('Amerigo','…',['A Napoli tiriamo i sassi in mare. Sono più bravo io!','Insegnami. Poi però ti batto.'],C.amerigo);
    await say('Rivo',c===0?'Vedremo! Noi ci nascondiamo dietro i muretti di neve.':'Facile: prendi, stringi, tira!',C.rivo);
    await fade(true);for(const [a,x,z] of [[rivo,2.6,-10.7],[k1,3.2,-7.3],[k2,5.4,-8.8]]){a.x=x;a.z=z;a.watch=false;a.face={x:0,z:1};}
    P.x=3.6;P.z=-2.6;P.face={x:0,z:-1};yaw=0;camSnap=true;await fade(false);
    const sc=await giocoNeve([rivo,k1,k2],60);
    rivo.x=4.2;rivo.z=-5;rivo.watch=true;STATS.neve=sc;emote(rivo,sc>=8?'excl':'heart');
    await say('Rivo',sc>=8?sc+' colpi! Ma tu sei un cecchino, altro che napoletano!':sc>=4?'Non male, per uno che la neve non l\'aveva mai vista!':'Ahah, sei tutto bianco! Però ti sei divertito, eh?',C.rivo);
    Q.neve=true;});
  talk(rosa,'Parla con Rosa',async()=>{
    if(!(Q.castagne&&Q.neve)){await say('Rosa','Più tardi alla Casa del Popolo si balla! Prima finisci i tuoi giri, cocco.',C.rosa);return;}
    if(Q.ballo){await say('Rosa','Vai da Derna, che ti aspetta sotto i portici.',C.rosa);return;}
    await say('Rosa','Eccolo, il mio napoletano! Dentro c\'è la festa e la banda suona la mazurka. Ti insegno i passi, vieni!',C.rosa);
    await N('La banda della Casa del Popolo esce in piazza e attacca una mazurka. Rosa mi prende per le mani: «Guarda i piedi, cocco. Poi tocca a te».','La banda della Casa del Popolo uscì in piazza e attaccò una mazurka. Rosa mi prese per le mani: «Guarda i piedi, cocco. Poi tocca a te».');
    await fade(true);P.x=4;P.z=-.6;yaw=0;camSnap=true;const sc0=giocoMazurka(rosa);await fade(false);const sc=await sc0;
    STATS.ballo=sc;emote(rosa,'heart');
    await say('Rosa',sc>=3?'Ma guarda come balla! Sembra nato qui.':'Per essere la prima volta… mi hai pestato solo un piede!',C.rosa);
    await say('Alcide','La prossima volta, invece di ballare, suoni tu con la banda.',C.alcide);emote(alc,'note');
    await N('Tutti battono le mani a tempo. Per un momento dimentico di essere quello che viene da fuori.','Tutti battevano le mani a tempo. Per un momento dimenticai di essere quello che veniva da fuori.');
    Q.ballo=true;});
  talk(alc,'Parla con Alcide',async()=>{await say('Alcide',Q.ballo?'Hai visto? La musica è uguale dappertutto, a Napoli come a Modena.':'Stasera alla Casa del Popolo suona la banda. Vieni a sentire!',C.alcide);});
  await waitUntil(()=>Q.casa&&!interacting);
  await fade(true);
  // la cucina di Derna
  buildKitchen();setPlayer(C.amerigoN,0,2.2,0);setCam(4.6,.8);music('ninna');
  const K2={talk:false,bed:false};
  hud('Capitolo 3 · La casa di Derna',()=>[['Siediti a tavola con Derna',K2.talk],...(K2.talk?[['Vai a dormire',K2.bed]]:[])]);
  const d2=actor(C.derna,1.3,-1.3,{name:'Derna'});d2.markFn=()=>!K2.talk;
  await fade(false);
  await cut(async()=>{await N('A casa di Derna la stufa fa un rumore come un gatto che fa le fusa.','A casa di Derna la stufa faceva un rumore come un gatto che fa le fusa.');});
  talk(d2,'Siediti a tavola con Derna',async()=>{if(K2.talk){await say('Derna','Buonanotte, Amerigo. Copriti bene.',C.derna);return;}
    await say('Amerigo','Derna, perché tu non hai figli?',C.amerigo);emote(d2,'dots');
    await say('Derna','Non è capitato. Ho passato gli anni a fare riunioni, a scrivere volantini, a occuparmi dei figli degli altri.',C.derna);
    await say('Derna','Pensavo di non esserne capace. Poi sei arrivato tu, con quelle scarpe rotte e quella faccia da furbo.',C.derna);
    const c=await choose('Amerigo','…',['«Pure io non ero capace di stare qui. Mo\' sì.»','«A mammà le scrivo che sei brava.»','(La abbracci.)'],C.amerigo);
    if(c===2)await N('Derna resta ferma un momento, sorpresa. Poi mi stringe forte, come se avesse paura che volassi via.','Derna restò ferma un momento, sorpresa. Poi mi strinse forte, come se avesse paura che volassi via.');
    else await say('Derna',c===0?'Allora siamo in due a imparare.':'Scrivile anche che mangi tutto. Le mamme vogliono sapere quello.',C.derna);
    emote(d2,'heart');emote(P,'heart');
    await say('Derna','Domani ti insegno a fare i tortellini. A Napoli non li avete, eh?',C.derna);
    await say('Amerigo','No. Però abbiamo la pizza!',C.amerigo);emote(d2,'excl');
    await N('Derna ride. È la prima volta che la sento ridere così, con tutta la faccia.','Derna rise. Era la prima volta che la sentivo ridere così, con tutta la faccia.');
    K2.talk=true;});
  spot(-2.6,-.9,'Vai a dormire',async()=>{
    await N('Nel letto caldo penso a mammà. Mi chiedo se anche lei, a Napoli, ha la stufa accesa.','Nel letto caldo pensavo a mammà. Mi chiedevo se anche lei, a Napoli, aveva la stufa accesa.');
    await N('Mi addormento con due madri nella testa. Non lo so ancora, ma è così che si cresce.','Mi addormentai con due madri nella testa. Non lo sapevo ancora, ma è così che si cresce.');
    K2.bed=true;},()=>K2.talk&&!K2.bed,1.6);
  await waitUntil(()=>K2.bed&&!interacting);
  await fade(true);
  buildModena();setEnv('day');music('modena');cineOn();camSet([-20,12.5,10],[0,0,-15]);await fade(false);
  await N('L\'inverno passa. La neve si scioglie e nei campi spuntano le prime viole.','L\'inverno passò. La neve si sciolse e nei campi spuntarono le prime viole.');
  await camTo([20,11,-10],[0,0,-20],5000);
  await N('Poi arriva la primavera. E con la primavera una domanda che nessuno ha il coraggio di fare ad alta voce: e adesso?','Poi arrivò la primavera. E con la primavera una domanda che nessuno aveva il coraggio di fare ad alta voce: e adesso?');
  await fade(true);cineOff();
  await fact('Le Case del Popolo','Le Case del Popolo erano luoghi di ritrovo dei lavoratori e delle loro associazioni: si facevano riunioni, feste, balli e corsi serali, e si giocava a carte. In Emilia-Romagna ce n\'erano moltissime.');
}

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
const GRUPPO=['Edoardo Masciantonio','Dieng Penda','Andrea Fallucchi','Manuel Aliberti'];
function credits(){return new Promise(res=>{const tk=TOKEN,el=$('#credits'),roll=$('#croll'),end=$('#cend');
  roll.innerHTML='<h3>Il Treno di Amerigo</h3><div id="crmap"></div>'+
    '<small>un gioco di</small><p>'+GRUPPO.join('<br>')+'</p>'+
    '<small>liberamente ispirato a</small><p>«Il treno dei bambini» di Viola Ardone (Einaudi, 2019)<br>e al film di Cristina Comencini (2024)</p>'+
    '<small>una nota</small><p>Il gioco si ferma a metà strada, ed è una scelta. Quello che succede dopo, ad Amerigo e alle persone che gli vogliono bene, è scritto nel libro. Andate a leggerlo.</p>'+
    '<small>dedicato</small><p>Ai circa settantamila bambini che tra il 1945 e il 1952 salirono su quei treni,<br>e alle famiglie che li aspettavano dall\'altra parte.</p>'+
    '<small>avvertenza</small><p>Progetto scolastico non ufficiale. Disegni, musiche e testi sono nostri; alcune scene sono semplificate o inventate per il gioco.</p>';
  el.hidden=false;journey($('#crmap'),[...JSTOPS,'Il libro'],4,{delay:2.5,dur:6});end.classList.remove('on');roll.style.transition='none';roll.style.transform='none';roll.style.top='';roll.style.opacity=1;void roll.offsetHeight;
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
    ['Questa storia l\'abbiamo letta in classe, una pagina alla volta.','All\'inizio ci sembrava lontana: un altro secolo, un\'altra fame, un\'altra Napoli.','Poi, senza accorgercene, Amerigo ha smesso di essere un personaggio.']]);
  await fade(true);
  // carrellata: la macchina da presa corre accanto al treno
  let tr=buildCampagna();tr.g.position.x=-40;trainTo(tr,60,28000);cineOn();const t0=now();
  hooks.push(()=>{const x=tr.g.position.x,k=Math.min(1,(now()-t0)/28);camera.position.set(x-9+k*5,1.9+k*.9,5.2);lookT.set(x-3,1.7,0);});
  await fade(false);
  await poem([['È diventato un bambino che conta le scarpe degli altri per non guardare le sue.','Che sale su un treno senza sapere dove porta, perché qualcuno ha deciso che era meglio così.','Che scopre che si può avere fame anche di carezze.']]);
  await fade(true);
  await shot(()=>buildPiazza(),[-6,3.2,10],[0,1.6,-4],[5,2.6,7],[0,1.8,-6],34000);
  await poem([
    ['Ci siamo chiesti cosa vuol dire essere di un posto.','Se casa è dove nasci, o dove qualcuno ti aspetta con la luce accesa.','Se si può voler bene a due persone senza toglierne a nessuna.']]);
  await fade(true);
  // dentro il treno, di notte: i bambini dormono sulle panche, le lampade accese, fuori il buio che scorre
  await shot(()=>{const T=buildTrain();T.phase('trainNight');Object.assign(T.cur,{lamp:1.5,em:1.4,out:.55,glass:.32,sh:[0,0]});T.cur.col.set(0xffd8a0);
      T.seats.forEach((s,i)=>{if(i%3||(s.k===7&&s.s>0))return;const d=vary(pick([C.bimba,C.carluccio,C.tommasino,C.mariuccia]));if(d.hair==='#8a8278')d.hair='#3a2a20';const a=actor(d,s.x,s.z,{name:'',fx:0,fz:s.f});sitDown(a,.44);a.doze=1;a.watch=false;});},
    [0,1.55,-.6],[0,1.15,-12],[.15,1.4,-3.6],[-.5,1.1,-14],26000);
  await poem([['Una risposta non l\'abbiamo trovata. Forse il libro non vuole darcela.','Vuole che ce la portiamo dietro, come un cappotto troppo grande che un giorno andrà bene.']]);
  await fade(true);
  await shot(()=>{buildStation('dusk','MODENA');box(-2.4,0,1.2,.62,.42,.28,mat('#6a4a30'),{collide:false});box(-2.4,.42,1.2,.2,.06,.06,mat('#3a2a1c'),{collide:false});tr=makeTrain(4,true);tr.g.position.set(10,-.5,5.6);
      for(const x of [-8,8])lampione(x,2.7,3.2);
      for(const [x,z] of [[-4.2,2.2],[-1,2.5],[2.2,2.1],[4.6,2.6]]){const a=actor(vary(pick([C.mamma,C.adulto,C.rosa,C.signora])),x,z,{name:'',fx:.25,fz:1});a.watch=false;hooks.push(()=>{if(!a.waveT&&Math.random()<.025)wave(a,2.2);});}},
    [-9,2.4,-1.6],[4,1.4,4],[-6.5,2,-1],[9,1.5,5],26000);
  await sleep(1200);steamWhistle();trainTo(tr,150,30000);
  const mf=musicFade(12);
  await poem([['Come va a finire, non ve lo diciamo.','Il treno è partito. Il resto è nelle pagine.']]);
  await mf;await fade(true);cineOff();stopAmb();
  await sleep(3000);
  await poem([['Ci sono treni che partono una volta sola, e poi non smettono mai di partire.']],{black:true,hold:7000});
  await sleep(1500);
  music('ninna');await credits();stopMusic();
  toTitle();
}

