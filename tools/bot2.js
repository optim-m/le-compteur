module.exports=({G,PR,prof,mark,tick,achats})=>{ const A=()=>G.acts[2]; let ag=0;
 const b=(S,dt)=>{ const a=S.a2, X=A();
  if(a.noir){ const n=a.noir; if(n.ph>=2){ ag+=dt; const lagF=n.f; /* régulateur humain */ const need=(n.load*Math.pow(n.f/50,1.6)+.06*n.cap)/n.cap; const err=(50-n.f); const v=G.clamp(need+err*(n.ph===2&&n.f<45?.03:.12),0,1); const sp=prof==='lent'?.5:1.2; n.V+=G.clamp(v-n.V,-sp*dt,sp*dt);
      if(ag>(prof==='lent'?2.5:1.2)){ ag=0; if(Math.abs(n.f-50)<.4&&!n.venir.length){ const v=G.noir.voisins(n); if(v.length) G.noir.fermer(v[0]); else if(G.noir.estPret(n)){} } }
      if(G.noir.estPret(n)&&!G.noir.voisins(n).length){ let d=n.phi%6.2832; if(d>Math.PI)d-=6.2832; if(Math.abs(d)<.3&&Math.abs(n.f-n.fe)<.3) G.noir.coupler(); } } return; }
  if(a.iles){ const n=a.iles; if(n.ph===1){ if(n.fw<49.95) G.iles.action('del',dt); if(n.fw>50.05) G.iles.action('rea',dt); if(n.fe>50.05) G.iles.action('bri',dt); if(n.fe<49.95) G.iles.action('lib',dt); let p=(n.ok1?n.phi2:n.phi)%6.2832; if(p<0)p+=6.2832; if(p>Math.PI)p-=6.2832; if(Math.abs(p)<.3) G.iles.coupler(); } return; }
  a.av = (prof!=='lent'&&!a.al.length&&a.marge>.1)?0:0;
  if(!tick(S,dt)) return;
  while(a.dirLibre>0){ const o=['dX','dC','dE','dM']; X.affecter(o[(a.dE+a.dX+a.dC+a.dM)%4]); mark('dir'); }
  if(achats(S)) return;
  if(a.al.length){ const i=a.al[0]; if(!X.enChL(S,i)&&X.renforcer(i)){ mark('ligne'); return; } }
  const hor=(S.y>1970&&S.y<1995?1.5:0)+{expert:6,moyen:5,lent:3}[prof]; let man=0,yy=0; for(let k=1;k<=hor+.4;k++){ const y=S.y+k; const m=X.prev(S,y)*1.08-a.dispo-X.engage(S,y+(k+1>hor?9:.6)); if(m>man){man=m;yy=k;} }
  if(man>0){ const c=X.vus(S).filter(k=>X.dispoType(S,k)&&k!=='bat'&&k!=='sol'&&k!=='eol'&&X.delai(S,k)<=yy+1.2); c.sort((p,q)=>X.cout(S,p)/G.T2[p].av+G.T2[p].v*3e10-X.cout(S,q)/G.T2[q].av-G.T2[q].v*3e10); for(const k of c){ if(X.commander(k)){ mark('cmd '+k); return; } if(S.y<1975) break; } }
  let w=-1,bv=.8; for(let i=0;i<24;i++) if(a.q[i]>bv&&!X.enChL(S,i)){bv=a.q[i];w=i;} if(w>=0&&S.F>X.coutL(S,w)*1.6&&X.renforcer(w)){mark('ligne');return;}
  if(S.y>2003&&S.F>4e10){ for(const k of ['eol','sol','bat']) if(X.dispoType(S,k)&&X.enCh(S,k)<4&&X.commander(k)){mark('cmd '+k);return;} }
  if(X.dispoType(S,'step')&&X.commander('step')){mark('step');return;}
  if(S.fl.bourse&&!a.algo){ const m=a.spot<25?-1:a.spot>50?1:0; if(m!==a.mode){G.bourse.mode(m); mark('bourse');} }
 };
 b.snap=(S,T)=>{ const a=S.a2,X=A(); if(a.noir){console.log(T,'NOIR ph',a.noir.ph,'n',a.noir.ordre.length,'f',a.noir.f.toFixed(2));return;} console.log(T.padStart(6),G.stamp().padEnd(15),'Dp',a.Dp.toFixed(1),'dis',a.dispo.toFixed(1),'marge',G.pct(a.marge),'F',S.F.toExponential(1),'net',a.net.toExponential(1),'rec',a.rec$.toExponential(1),'det',a.dette.toExponential(1),'conf',S.conf.toFixed(0),'E',S.E.toFixed(0)+'/'+X.capE(S),'dir',a.dir,'tar',a.tarif.toFixed(2),'qmax',Math.max(...a.q).toFixed(2),'dec',S.n.dec|0,'trip',S.n.trip|0,'ch',a.ch.length,'gw',G.TK2.map(k=>X.gw(S,k)).map(x=>x.toFixed(0)).join('/'),'vis',G.visible().map(p=>p.id).join(',')); };
 return b; };
