module.exports=({G,PR,prof,mark,tick,achats})=>{ const A=()=>G.acts[5];
 const b=(S,dt)=>{ const a=S.a5,X=A(); if(a.ph===3){X.turn(1.8*dt);return;} if(a.ph===4){S.fini=1;return;} if(!tick(S,dt)) return;
  if(a.ph===1){ const v=a.safe-(prof==='expert'?.15:prof==='moyen'?.6:1.5); if(v-a.tL>.4){X.regler(Math.min(v,a.tL+(prof==='lent'?3:6)));mark('tau');} return; } if(a.ph) return;
  if(achats(S)) return; if(a.dem) return; for(const c of X.CH) if(X.dispo(S,c[0])&&(X.W(S,c[0])>5||a.gel||prof==='expert'&&S.pr.veille)){ if(X.demonter(c[0])){mark('dem '+c[0]);return;} } };
 b.snap=(S,T)=>{ const a=S.a5; console.log(T.padStart(6),'ph',a.ph,'age',a.age.toExponential(1),'An',S.An.toExponential(1),'P',(a.P||0).toExponential(1),'on',Object.keys(a.on).filter(k=>a.on[k]).join(','),'tL',a.tL.toFixed(1),'safe',a.safe.toFixed(1),'rev',a.rev,'wh',S.wh.toExponential(2),'vis',G.visible().map(p=>p.id).join(',')); };
 return b; };
