module.exports=({G,PR,prof,mark,tick,achats})=>{ const A=()=>G.acts[4];
 const b=(S,dt)=>{ const a=S.a4,X=A(); if(!tick(S,dt)) return; if(a.ph===2){ const i=a.chute.gr.findIndex(x=>x); if(i>=0){X.decoupler(i);mark('dec');} return; } if(a.ph) return;
  if(achats(S)) return; if(!a.auto){ const o=X.opt(S)*(prof==='lent'?1.5:1); if(Math.abs(o-a.x)>.03){X.regler(a.x+Math.sign(o-a.x)*Math.min(.08,Math.abs(o-a.x)));mark('x');return;} }
  if(X.relPret(S)&&X.kappa(S)<(prof==='lent'?7:14)&&X.relais()) mark('relais'); };
 b.snap=(S,T)=>{ const a=S.a4; console.log(T.padStart(6),G.stamp().padEnd(15),'ph',a.ph,'n',a.n,'P',a.P.toExponential(1),'phi',A().phi(S).toExponential(1),'k',A().kappa(S).toFixed(1),'x',a.x.toFixed(2),'opt',A().opt(S).toFixed(2),'r',a.r.toFixed(2),'rel',a.rel,'E',S.E.toFixed(0)+'/'+A().capE(S).toFixed(0),'hor',a.hor,A().consigne(S),'vis',G.visible().map(p=>p.id).join(',')); };
 return b; };
