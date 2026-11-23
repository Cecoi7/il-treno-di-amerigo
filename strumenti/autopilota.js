// Solo per le prove: gioca la storia intera da solo (dialoghi, scelte, obiettivi), salta i minigiochi
// (già provati uno per uno) e manda il diario e qualche fotografia a strumenti/shotsrv.py.
(function(){
const SRV='http://127.0.0.1:8779/?n=';
const LOG=window.LOG=[];const t00=performance.now();
const post=(n,b)=>fetch(SRV+n,{method:'POST',body:b}).catch(()=>{});
const log=m=>{LOG.push(((performance.now()-t00)/1000|0)+'s '+(curChapter||'-')+' '+m);};
window.onerror=(m,s,l)=>log('ERR '+m+' @'+s+':'+l);
addEventListener('unhandledrejection',e=>log('REJ '+(e.reason&&e.reason.stack||e.reason)));
setInterval(()=>post('diario.txt',LOG.join('\n')),3000);
// fotografie: dentro lo stesso fotogramma del disegno, così il canvas è ancora pieno
let want=null,shotN=0;const _loop=loop;
loop=function(t){_loop(t);if(want){const n=want;want=null;cvs.toBlob(b=>post(n,b),'image/jpeg',.82);}};
const shot=n=>{want=String(++shotN).padStart(2,'0')+'-'+n+'.jpg';};
window.__shot=shot;
// fps
let fr=0;(function c(){fr++;requestAnimationFrame(c);})();setInterval(()=>{log('fps '+fr/10);fr=0;},10000);
// memoria ogni 30 secondi (per la prova dei 30 minuti: prova.html#guerra,ciclo)
setInterval(()=>{const m=performance.memory,i=renderer.info.memory;log('MEM '+(m?(m.usedJSHeapSize/1048576).toFixed(1):'?')+' MB geo '+i.geometries+' tex '+i.textures);},30000);
const stub=v=>async()=>{await sleep(400);return v;};
giocoRimbalzi=stub(6);giocoParole=stub(9);giocoTabelline=stub(5);giocoViolino=stub(.8);giocoMazurka=stub(4);giocoPezze=stub(8);
giocoSlitta=async()=>({flags:5,tot:7,crash:0});giocoNeve=stub(6);
// le scene con la regia nuova: una foto dopo un attimo
const _pp=primoPiano;primoPiano=function(a,ms,o){const r=_pp(a,ms,o);setTimeout(()=>shot('primo-piano-'+(a.name||'x').replace(/\W+/g,'')),Math.min(2500,(ms||4000)*.6));return r;};
let lastH='',lastMus=null,lastCh=null,idle=0,giri=0,hp=[];
async function go(){
  // salta il trailer e aspetta la copertina
  for(let i=0;i<40&&$('#menu').hidden;i++){dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape'}));await sleep(500);}
  log('MENU '+!$('#menu').hidden);
  hp=(parent.location.hash||'').slice(1).split(',');window.SLOW=hp.includes('lento');startFrom(hp[0]||'guerra');
  setInterval(()=>{try{
    if(curChapter!==lastCh){lastCh=curChapter;log('CHAPTER');setTimeout(()=>shot('cap-'+curChapter),6000);}
    if(MUSN!==lastMus){lastMus=MUSN;log('MUSIC '+MUSN);}
    if(!$('#card').hidden){log('CARD '+$('#ctitle').textContent);$('#cgo').click();return;}
    if(poemSkip){poemSkip();return;}
    if(!$('#credits').hidden){log('CREDITS');$('#cend').click();return;}
    if(curChapter==='finale')window.__vistoFinale=true;
    if(!$('#menu').hidden&&window.__vistoFinale){window.__vistoFinale=false;log('FINE: tornato al titolo');post('diario.txt',LOG.join('\n'));if(hp.includes('ciclo')){giri++;log('GIRO '+giri);setTimeout(()=>startFrom('guerra'),3000);}return;}
    if(D.open){if(window.SLOW&&cineMode){D.age=(D.age||0)+1;if(D.age<11)return;D.age=0;}if(D.typing){finishType();return;}if(D.choices){pickChoice(0);return;}advance();return;}
    if(!canMove()){idle++;if(idle%240===0)log('attesa (cine='+cineMode+' locked='+locked+' interacting='+interacting+')');return;}
    idle=0;
    const h=hudFn?hudFn():[];const todo=h.find(o=>!o[1]&&!/Facoltativo/.test(o[0]));const txt=todo?todo[0]:'';
    if(txt!==lastH){log('OBJ '+txt);lastH=txt;}
    if(/RICOVERO/.test(txt)){const m=actors.find(a=>a.name==='Mamma Antonietta');if(m){P.x=m.x+.6;P.z=m.z+1.4;}return;}
    if(/cascina col fienile/.test(txt)){P.x=8;P.z=-16;return;}
    if(/pezze/.test(txt)){const it=items.find(i=>!i.taken);if(it){P.x=it.x;P.z=it.z;camSnap=true;return;}}
    if(/galline/.test(txt)){const hn=actors.find(a=>a.chicken&&!a.caught);if(hn){P.x=hn.x;P.z=hn.z;return;}}
    let cand=interacts.filter(i=>i.active()&&i.a&&i.a.markFn&&i.a.markFn());
    if(!cand.length)cand=interacts.filter(i=>i.active()&&!i.a&&!/Guarda/.test(i.label));
    if(cand.length){const it=cand[0];P.x=it.x+.9;P.z=it.z+.3;collide(P,.3);promptTarget=it;tryInteract();log('INT '+it.label);return;}
    if(guideFn){const g=guideFn();if(g){P.x=g[0];P.z=g[1];camSnap=true;return;}}
  }catch(e){log('AUTOERR '+e.message);}},250);
}
setTimeout(go,1500);
})();
