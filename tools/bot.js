/* Joueurs automatiques : node tools/bot.js <profil> <acte final> [seed] */
const path=require('path'); const J=path.join(__dirname,'../js/'); const fs=require('fs');
for(const f of ['core','data1','act0','act1','act1c','act2','act2c','act2n','act3','act4','act5']) if(fs.existsSync(J+f+'.js')) require(J+f+'.js');
const G=globalThis.G; const prof=process.argv[2]||'moyen', fin=+(process.argv[3]||1), verb=process.argv.includes('-v');
const PR={expert:{act:1.2,lire:7,tours:2.6},moyen:{act:3.5,lire:12,tours:2},lent:{act:9,lire:18,tours:1.5}}[prof];
G.S=G.fresh(+(process.argv[4]||7)||7); G.acts[0].init(G.S);
let T=0; const wall=()=>T; let logs=[]; let lastBuy=0, gaps=[], buys=0; const acts=[]; let nextAct=0, lire=0;
G.on.say=x=>{ if(verb) console.log(fmt(T),G.stamp(),'·',typeof x==='string'?x:JSON.stringify(x)); };
G.on.buy=id=>{ mark('P:'+id); }; G.on.act=n=>{ console.log('=== ACTE',n,'à',fmt(T),'wh',G.S.wh.toExponential(2)); acts.push([n,T]); };
G.on.card=id=>{ if(verb) console.log(fmt(T),'   [carte]',id); }; G.on.reach=r=>console.log(fmt(T),'portée',r,G.stamp(),'N',G.S.a1&&G.S.a1.N);
function mark(w){ const g=T-lastBuy; if(g>60) gaps.push([Math.round(g),w,fmt(lastBuy)]); lastBuy=T; buys++; if(verb) console.log(fmt(T),G.stamp(),'>',w,'F',G.S.F.toFixed(1),'E',G.S.E.toFixed(0)); }
function fmt(s){return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');}
if(process.env.RIEN) G.acts[2].commander=()=>false;
const pref={expert:1,moyen:1,lent:0};
const BOT={
 0(S,dt){ if(!S.fl.contrat||S.a0.P<S.a0.lampes*60) G.turn(PR.tours*dt); achats(S); },
 1(S,dt){ const a=S.a1,A=G.acts[1];
   if(a.dam){ a.dam.hold=true; if(a.dam.fini) A.finBarrage(); return; }
   if(!a.reg){ const src=a.Ph*a.f; const need=a.D; const t=Math.min(1,Math.max(.05,need/Math.max(.01,src)/1.25)); if(prof!=='lent') a.van+=(t-a.van)*dt*2; else if(Math.floor(T/9)!==Math.floor((T-dt)/9)) a.van=t*(.75+G.rnd()*.4); }
   racc+=dt; if(racc>PR.act*.3){ const e=A.manque(S,1); if((e<.25*a.D||a.N<14)&&A.manque(S)<=0.02*a.D){ if((!a.connAuto||S.F>A.coutRacc(S,A.lot(S))*2)&&S.F>A.coutRacc(S,1)&&A.raccorder()){ mark('R'); racc=0; } } }
   if(!tick(S,dt)) return;
   while(a.pannes.length&&prof!=='lent') { A.reparer(0); mark('panne'); }
   if(a.dep17>0){A.deposer();mark('dep');return;}
   if(a.phase&&a.phase.cd<=0&&prof!=='lent'&&!S.pr.coupleur){ a.phase.ph=(prof==='expert'?.1:.4); A.coupler(); mark('phase'); }
   while(A.libre(S)>0){ const q=['ab','al','am'][(a.al+a.am+a.ab)%3]; A.affecter(q,1); mark('agent'); }
   if(achats(S)) return;
   const eps=A.manque(S,1), now=A.manque(S);
   const cH=A.coutH(S)/A.pasH(S), cS=S.pr.vapeur?A.coutS(S)/A.pasS(S):1e99;
   const p=S.play, want=cheapest(S);
   const reserve=(x)=>S.F-x;
   if((eps>.02*a.D||now>0||a.dispoTot<a.D*1.12)){ if(cH<cS*1.7||!S.pr.vapeur){ if(A.acheterH()){mark('H');return;} } else if(A.acheterS()){mark('S');return;} }
   if(a.meter&&!a.prixAuto){ const o=.62*a.xg*a.gaz*(eps>0&&(S.y%1<.2||S.y%1>.85)?1.15:1); if(Math.abs(o-a.x)>.05){A.prix(Math.sign(o-a.x)*.05);mark('prix');return;} }
   
 }};
for(const n of [2,3,4,5]) if(fs.existsSync(__dirname+'/bot'+n+'.js')) BOT[n]=require('./bot'+n+'.js')({G,PR,prof,mark:x=>mark(x),tick,achats,T:()=>T});
let racc=0,acc=0; function tick(S,dt){ acc+=dt; if(acc<PR.act) return false; acc=0; return true; }
function cheapest(S){ return 0; }
function achats(S){ const v=G.visible(); for(const p of v){ const c=G.cost(p); if(G.canPay(c)&&(!p.ok||p.ok(S))){ if(p.id==='emprunt'&&!S.fl.besoin) continue; if(G.buy(p.id)) return true; } } return false; }
const dt=.1; let guard=0; let snap=0; const DUMP=process.env.DUMP; let tD=0; const dump=n=>{ if(DUMP) fs.writeFileSync(path.join(DUMP,n+'.json'),JSON.stringify(G.S)); }; const vuC=new Set();
while(T<9*3600){ const S=G.S; if(S.act>fin) break; if(S.fini) {console.log('FIN à',fmt(T)); break;}
  if(DUMP){ if(S.q.length&&!vuC.has(S.q[0].id)){ vuC.add(S.q[0].id); dump('carte_'+S.act+'_'+S.q[0].id); } if(!S.q.length&&T>=tD){ tD=T+300; dump('t_'+S.act+'_'+String(Math.round(T/60)).padStart(3,'0')); } const cr=S.a2&&S.act===2&&(S.a2.noir?'noir'+Math.floor(S.a2.noir.ph):S.a2.iles?'iles'+Math.floor(S.a2.iles.ph):''); if(cr&&!S.q.length&&!vuC.has(cr)){ vuC.add(cr); dump('crise_'+cr); } const p5=S.act===5?'5_ph'+S.a5.ph:S.act===4?'4_ph'+(S.a4.ph||0):S.act===1&&S.a1.dam?'1_dam':S.act===1?'1_reach'+S.a1.reach:''; if(p5&&!S.q.length&&!vuC.has(p5)){ vuC.add(p5); dump('phase_'+p5); } }
  if(S.q.length){ lire+=dt; T+=dt; if(lire>=PR.lire||S.q[0].id==='noir'){ lire=0; const c=S.q[0],d=G.cards[c.id],o=G.val(d.o,c.p)||[{t:'ok'}]; if(c.id==='cote'){ S.a1.cote=prof==='expert'?(S.a1.coteEssais?560:510):prof==='moyen'?560:505; }
      let i=Math.floor(G.rnd()*o.length); for(let k=0;k<o.length;k++){ const j=(i+k)%o.length, cc=o[j].c?G.val(o[j].c,c.p):null; if(cc&&!G.canPay(cc)){ if(k===o.length-1) throw new Error('impayable '+c.id); continue; } if(cc) G.pay(cc); if(G.choose(j)) break; if(k===o.length-1){ console.log('CARTE BLOQUÉE',c.id); process.exit(1);} } mark('carte '+c.id); } continue; }
  if(BOT[S.act]) BOT[S.act](S,dt); if(G.S.act!==S.act) continue; G.step(dt); T+=dt;
  if(T>=snap){ snap+=prof==='x'?60:180; if(S.act===1){const a=S.a1,A=G.acts[1]; console.log(fmt(T).padStart(6),G.stamp().padEnd(18),'N',String(a.N).padStart(6),'/'+G.R1[a.reach].F,'F',S.F.toExponential(1),'Y',a.incomeY.toExponential(1),'Ph',a.Ph.toFixed(0),'Ps',a.Ps.toFixed(0),'D',a.D.toFixed(0),'srv',a.served.toFixed(2),'conf',S.conf.toFixed(0),'E',S.E.toFixed(0)+'/'+A.capE(S),'ag',a.ag,'x',a.x.toFixed(2),'acc',A.accept(S).toFixed(2),'vis',G.visible().map(p=>p.id).join(','));}
    else if(BOT[S.act]&&BOT[S.act].snap) BOT[S.act].snap(S,fmt(T)); }
}
console.log('durée',fmt(T),'achats',buys,'actes',acts.map(a=>a[0]+'@'+fmt(a[1])).join(' '),'\ntrous>60s:',gaps.map(g=>g.join(' ')).join(' | '));
const nv=G.projects.filter(p=>p.act<=fin&&!G.S.vu[p.id]).map(p=>p.id); console.log('jamais vus:',nv.join(','),'\nnon achetés:',G.projects.filter(p=>p.act<G.S.act&&G.S.vu[p.id]&&!G.S.pr[p.id]).map(p=>p.id).join(','));
console.log('cartes non vues:',Object.keys(G.cards).length,' jalons',G.S.jalons.map(j=>j.x+' '+fmt(j.s)).join(' | '));
