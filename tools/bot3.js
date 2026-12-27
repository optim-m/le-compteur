module.exports=({G,PR,prof,mark,tick,achats})=>{ const A=()=>G.acts[3]; let k=0;
 const b=(S,dt)=>{ const a=S.a3,X=A(); if(!tick(S,dt)) return; k++;
  if(achats(S)) return; if(X.peutLier(S)){ if(X.lier(k%2&&a.cu>.1?'murs':'neuve')) {mark('lien');return;} }
  if(!a.auto){ const e=X.eq(S), l=e[0], h=e[2]; if(h[1]>l[1]*1.12){ let q=l[0]; if(q==='t'&&a.T>=X.TCAP(a.poles)*.99) q='cl'; if(a.x[q]<.6){X.part(q,.04); if(prof!=='expert') mark('part'); else mark('part');} return; } }
  const cib=a.n>=a.cap-.001?.05:(prof==='lent'?.2:.32); if(Math.abs(a.x.cl-cib)>.05){ X.part('cl',cib>a.x.cl?.04:-.04); mark('cl'); } };
 b.snap=(S,T)=>{ const a=S.a3; console.log(T.padStart(6),G.stamp().padEnd(15),'n',a.n.toFixed(2)+'/'+a.cap,'P',a.P.toExponential(1),'C',a.C.toExponential(1),'T',a.T.toExponential(1),'R',a.R.toExponential(1),'poles',a.poles,'Tm',a.Tm.toFixed(1),'E',S.E.toFixed(0)+'/'+A().capE(S).toFixed(0),'x',['cl','c','t','f'].map(q=>a.x[q].toFixed(2)).join('/'),'ctr',S.contrats.toExponential(1),'cf',a.conf+'/'+a.ecarts,A().consigne(S),'vis',G.visible().map(p=>p.id).join(',')); };
 return b; };
