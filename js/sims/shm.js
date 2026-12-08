/* ============ Απλή Αρμονική Ταλάντωση (Γ΄) ============ */
reg({id:'shm',cls:'c',isNew:true,title:'Απλή Αρμονική Ταλάντωση',sub:'Ελατήριο και εκκρεμές',game:true,
 secret:['w','T','f','umax','amax','E','D'],
 desc:'Σώμα σε ελατήριο και εκκρεμές. Άλλαξε πλάτος, μάζα και σταθερά και δες θέση, ταχύτητα, επιτάχυνση και ενέργεια.',
 art(c,w,h,col){c.beginPath();for(let x=0;x<w-30;x++)c.lineTo(15+x,h/2-30*Math.sin(x/12));c.stroke();c.globalAlpha=.45;c.beginPath();for(let x=0;x<w-30;x++)c.lineTo(15+x,h/2-30*Math.cos(x/12));c.setLineDash([4,4]);c.stroke();c.setLineDash([]);c.globalAlpha=1;},
 coach:'Τράβα το σώμα και άφησέ το. Δες πώς αλλάζουν $x$, $u$, $α$ και οι ενέργειες. Άλλαξε το πλάτος και τη μάζα και δες την περίοδο.',
 bar:`<button data-act="reset" title="Επαναφορά">${UI.ico.reset}</button>${UI.playBtn}<button data-act="slow" title="Αργή κίνηση">½×</button>`,
 gameActs:'<button data-act="check">Έλεγχος</button>',
 state:{sc:'sp',m:1,k:50,A:.5,L:1,th0:8,ph:90,vec:true,slow:false,plot:'x'},
 panel:
  UI.sec('Σκηνή','<div style="margin-bottom:12px">'+UI.seg('sc',[['sp','Ελατήριο'],['pe','Εκκρεμές']],'sp')+'</div>'+UI.range('m','Μάζα $m$',.25,5,.25,1,'kg',2)+
   UI.range('k','Σταθερά ελατηρίου $k$',10,200,5,50,'N/m',0)+UI.range('A','Πλάτος $A$',.05,1,.05,.5,'m',2)+
   UI.range('L','Μήκος νήματος $l$',.2,2.5,.05,1,'m',2)+UI.range('th0','Γωνιακό πλάτος $θ_0$',2,15,1,8,'°',0)+'<p class="note" id="shn1">Η $T$ εξαρτάται από τη μάζα και το $k$, όχι από το πλάτος.</p><p class="note" id="shn2">Μικρές γωνίες: $T = 2π\\sqrt{l/g}$, με $g$ = 10 m/s². Δεν εξαρτάται από τη μάζα.</p>')+
  UI.sec('Αρχική φάση $φ_0$',UI.seg('ph',[['0','0'],['90','π/2'],['180','π'],['270','3π/2']],'90')+'<p class="note">$x = A\\,\\text{ημ}(ωt + φ_0)$. Με $φ_0$ = π/2 το σώμα ξεκινά από τη μέγιστη θετική θέση.</p>')+
  UI.sec('Εμφάνιση',UI.sw('vec','Διανύσματα $F$ και $u$','#e53935',true))+
  UI.sec('Μεγέθη',UI.res([['w','Κυκλική συχνότητα $ω$'],['T','Περίοδος $T$'],['f','Συχνότητα $f$'],['D','Σταθερά επαναφοράς $D$'],['umax','Μέγιστη ταχύτητα $u_{max}$'],['amax','Μέγιστη επιτάχυνση $α_{max}$'],['x','Θέση $x$'],['u','Ταχύτητα $u$'],['a','Επιτάχυνση $α$'],['K','Κινητική $K$'],['U','Δυναμική $U$'],['E','Ολική $E$']]))+
  UI.plot('plot','Διάγραμμα',[['x','$x$'],['u','$u$'],['a','$α$'],['E','Ενέργειες']],'x')+
  UI.theory('Ταλάντωση με δύναμη επαναφοράς $F = -D x$. Ελατήριο: $D = k$. Εκκρεμές (μικρές γωνίες): $D = \\frac{m g}{l}$.<br>$ω = \\sqrt{\\frac{D}{m}}$, $T = \\frac{2π}{ω} = 2π\\sqrt{\\frac{m}{D}}$, $f = \\frac{1}{T}$.<br>Ελατήριο: $T = 2π\\sqrt{\\frac{m}{k}}$. Εκκρεμές: $T = 2π\\sqrt{\\frac{l}{g}}$, δεν εξαρτάται από τη μάζα ούτε από το πλάτος.<br>$x = A\\,\\text{ημ}(ωt + φ_0)$, $u = ω A\\,\\text{συν}(ωt + φ_0)$, $α = -ω^2 x$.<br>$u_{max} = ωA$, $α_{max} = ω^2 A$.<br>Ενέργεια: $E = \\frac{1}{2} D A^2 = K + U$, με $K = \\frac{1}{2} m u^2$ και $U = \\frac{1}{2} D x^2$.'),
 build(api){
  const {S,ctx}=api,g=10,P2=Math.PI*2;
  let t=0,run=false,grab=false,gx=0,target=null,LOG=[],logged=false,checkAt=null;
  const sp=()=>S.sc==='sp',Amp=()=>sp()?S.A:S.L*S.th0*Math.PI/180,Dv=()=>sp()?S.k:S.m*g/S.L,om=()=>Math.sqrt(Dv()/S.m),Tp=()=>P2/om();
  const ph=()=>S.ph*Math.PI/180;
  const xt=tt=>Amp()*Math.sin(om()*tt+ph()),ut=tt=>om()*Amp()*Math.cos(om()*tt+ph());
  const show=(k,on)=>{const e=api.$(`[data-k="${k}"]`);if(e)e.closest('.ctl').style.display=on?'':'none';};
  function layout(){['k','A'].forEach(k=>show(k,sp()));['L','th0'].forEach(k=>show(k,!sp()));const n1=api.$('#shn1'),n2=api.$('#shn2');if(n1)n1.style.display=sp()?'':'none';if(n2)n2.style.display=sp()?'none':'';}
  function vals(){const w=om(),A=Amp(),D=Dv();api.out('w',fmt(w,2)+' rad/s');api.out('T',fmt(Tp(),3)+' s');api.out('f',fmt(1/Tp(),3)+' Hz');api.out('D',fmt(D,1)+' N/m');
    api.out('umax',fmt(w*A,3)+' m/s');api.out('amax',fmt(w*w*A,2)+' m/s²');E_();}
  function E_(){const x=cur(),u=curU(),D=Dv();api.out('x',fmt(x,3)+' m');api.out('u',fmt(u,3)+' m/s');api.out('a',fmt(-(om()**2)*x,2)+' m/s²');
    api.out('K',fmt(.5*S.m*u*u,3)+' J');api.out('U',fmt(.5*D*x*x,3)+' J');api.out('E',fmt(.5*D*Amp()**2,3)+' J');}
  const cur=()=>grab?gx:xt(t),curU=()=>grab?0:ut(t);
  function playLab(){api.btn('play',run?UI.ico.pause+' Παύση':t>0?UI.ico.play+' Συνέχεια':UI.ico.play+' Εκκίνηση');}
  function reset(){t=0;run=false;grab=false;logged=false;playLab();vals();}
  function startLog(){LOG.push({sc:S.sc,m:S.m,k:S.k,L:S.L,A:Amp(),th0:S.th0,T:Tp()});if(LOG.length>60)LOG.shift();}
  const lay=()=>{const W=api.W,H=api.H;return{W,H,xe:W*.55,sc:Math.min(W*.3,(H-170)*.9),fy:H*.52};};
  function drawSp(c){const{W,H,xe,sc,fy}=lay(),x=cur(),u=curU(),px=xe+x*sc,bw=44+S.m*7,bh=40+S.m*6;
    const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#27324f');bg.addColorStop(1,'#3b4a73');c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle='rgba(255,255,255,.05)';c.lineWidth=1;for(let y=0;y<H;y+=28){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();for(let x=((y/28|0)%2)*30;x<W;x+=60){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+28);c.stroke();}}
    {const g3=c.createLinearGradient(0,fy+bh/2,0,H);g3.addColorStop(0,'#b98a55');g3.addColorStop(1,'#7a5530');c.fillStyle=g3;c.fillRect(0,fy+bh/2,W,H);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,fy+bh/2,W,4);c.strokeStyle='rgba(60,35,12,.3)';c.lineWidth=1;for(let q=0;q<W;q+=70){c.beginPath();c.moveTo(q,fy+bh/2);c.lineTo(q-18,H);c.stroke();}}
    metalRect(c,6,fy-bh*.9,20,bh*1.8,'#7c88b3',3);c.strokeStyle='#3d4a7a';c.lineWidth=2;for(let y=fy-bh*.9;y<fy+bh*.9;y+=10){c.beginPath();c.moveTo(10,y+10);c.lineTo(2,y);c.stroke();}
    const A=Amp();c.strokeStyle='rgba(22,32,74,.45)';c.setLineDash([5,5]);c.lineWidth=1.5;[-A,0,A].forEach(v=>{c.beginPath();c.moveTo(xe+v*sc,fy-bh*.8);c.lineTo(xe+v*sc,fy+bh/2+30);c.stroke();});c.setLineDash([]);
    pill(c,xe,fy+bh/2+44,'Θ.Ι. ($x$ = 0)','#ffe14d','#16204a',11);pill(c,xe-A*sc,fy+bh/2+44,'$-A$','#fff','#16204a',11);pill(c,xe+A*sc,fy+bh/2+44,'$+A$','#fff','#16204a',11);
    spring(c,26,fy,px-bw/2,fy,16,Math.min(14,bh*.3),'#5b6795',3);
    shadowE(c,px+6,fy+bh/2-3,bw*.55,5,.35);metalRect(c,px-bw/2,fy-bh/2,bw,bh,'#3d6bff',8);
    c.fillStyle='#fff';c.font='800 13px Inter,system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(fmt(S.m,2)+' kg',px,fy);
    if(S.vec){const kF=60/Math.max(1,S.k*1),F=-S.k*x*kF*1;arrow(c,px,fy-bh/2-14,F,0,'#e53935','$F$');arrow(c,px,fy-bh/2-40,u/(om()*A+1e-9)*60,0,'#00a86b','$u$');}
    if(!run&&!api.isGame())handle(c,px,fy+bh/2+30,'ew');}
  function drawPe(c){const{W,H}=lay(),x0=W*.5,y0=34,pxl=(H-200)/2.6*S.L,ang=grab?gx/S.L:xt(t)/S.L,u=curU(),br=12+S.m*3;
    const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#27324f');bg.addColorStop(1,'#3b4a73');c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle='rgba(255,255,255,.05)';c.lineWidth=1;for(let y=0;y<H;y+=28){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();for(let x=((y/28|0)%2)*30;x<W;x+=60){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+28);c.stroke();}}
    woodBoard(c,x0-80,y0-18,160,18,3);c.fillStyle='#e4e9f7';c.strokeStyle='#16204a';c.lineWidth=2;c.beginPath();c.arc(x0,y0,5,0,7);c.fill();c.stroke();
    const th0=S.th0*Math.PI/180;c.strokeStyle='rgba(22,32,74,.35)';c.setLineDash([5,5]);c.lineWidth=1.5;[-th0,0,th0].forEach(a=>{c.beginPath();c.moveTo(x0,y0);c.lineTo(x0+Math.sin(a)*(pxl+br+14),y0+Math.cos(a)*(pxl+br+14));c.stroke();});c.setLineDash([]);
    c.strokeStyle='rgba(22,32,74,.25)';c.beginPath();c.arc(x0,y0,pxl+br+6,Math.PI/2-th0,Math.PI/2+th0);c.stroke();
    const bx=x0+Math.sin(ang)*pxl,by=y0+Math.cos(ang)*pxl;c.strokeStyle='#e4e9f7';c.lineWidth=2;c.beginPath();c.moveTo(x0,y0);c.lineTo(bx,by);c.stroke();
    {const fl=y0+pxl+br+10;shadowE(c,x0+Math.sin(ang)*pxl*.9,fl+12,br*(1.3-Math.abs(Math.sin(ang))*.3),br*.25,.22);}ball3d(c,bx,by,br,'#ffb547',{shadow:false});
    pill(c,x0,y0+pxl+br+30,'$l$ = '+fmt(S.L,2)+' m · $m$ = '+fmt(S.m,2)+' kg','#fff','#16204a',11);
    if(S.vec){const tx=Math.cos(ang),ty=-Math.sin(ang);const F=-S.m*g*Math.sin(ang),k=70/(S.m*g*Math.sin(th0)+1e-9);arrow(c,bx,by,tx*F*k*.9,ty*F*k*.9,'#e53935','$F$');
      const ua=u/(om()*Amp()+1e-9)*60;arrow(c,bx,by+br+6,tx*ua,ty*ua,'#00a86b','$u$');}
    if(!run&&!api.isGame())handle(c,bx,by-br-20,'ew');}
  function draw(){const c=ctx;if(sp())drawSp(c);else drawPe(c);E_();api.hud([['t',fmt(t,2)+' s'],['x',fmt(cur(),3)+' m'],['u',fmt(curU(),2)+' m/s'],['T',api.hideAns?'?':fmt(Tp(),2)+' s']]);}
  function graph(){const w=om(),A=Amp(),T=Tp(),te=2*T,n=120;let series,yl,lim;
    const f={x:tt=>xt(tt),u:tt=>ut(tt),a:tt=>-w*w*xt(tt)}[S.plot];
    if(S.plot==='E'){const D=Dv(),E=.5*D*A*A,K=[],U=[],Tot=[[0,E],[te,E]];for(let i=0;i<=n;i++){const tt=te*i/n;K.push([tt,.5*S.m*ut(tt)**2]);U.push([tt,.5*D*xt(tt)**2]);}
      const tm=t%te;series=[{pts:K,col:'#ff6fa8',w:2.2},{pts:U,col:'#2f6bff',w:2.2},{pts:Tot,col:'#16204a',w:1.6,dash:[5,4]},{pts:[[tm,.5*S.m*curU()**2]],col:'#ff6fa8',dot:1},{pts:[[tm,.5*Dv()*cur()**2]],col:'#2f6bff',dot:1}];yl='E (J)';lim=[0,E*1.12];}
    else{const pts=[];for(let i=0;i<=n;i++){const tt=te*i/n;pts.push([tt,f(tt)]);}const mx=S.plot==='x'?A:S.plot==='u'?w*A:w*w*A,tm=t%te;
      const cv=S.plot==='x'?cur():S.plot==='u'?curU():-w*w*cur();series=[{pts,col:S.plot==='x'?'#2f6bff':S.plot==='u'?'#00a86b':'#e53935',w:2.4},{pts:[[tm,cv]],col:'#ffb547',dot:1}];yl=S.plot==='x'?'x (m)':S.plot==='u'?'u (m/s)':'α (m/s²)';lim=[-mx*1.15,mx*1.15];}
    api.plot('plot',{xmax:te,ymin:lim[0],ymax:lim[1],xl:'t (s)',yl,series});}
  function newRound(){const lvl=api.G.level,pend=lvl>=3;api.hideAns=true;api.set('sc',pend?'pe':'sp');layout();
    const Ts=[.5,.6,.8,1,1.2,1.5,2],ms=[.5,1,2,4],opts=[];
    if(!pend)for(const m of ms)for(const T of Ts){const k=4*Math.PI*Math.PI*m/(T*T);if(k>=15&&k<=190&&Math.abs(Math.round(k/5)*5-k)/k<=.08)opts.push({m,T,k});}
    const o=opts[Math.random()*opts.length|0],T=pend?[1,1.2,1.5,1.8,2][Math.random()*5|0]:o.T;
    ['m','k','A','L','th0','ph','sc'].forEach(k=>api.disable(k,true));api.set('ph',90);
    if(pend){api.set('m',1);api.set('A',.5);api.set('th0',8);api.set('L',2);api.disable('L',false);target={T,k:'L',v:g*T*T/(4*Math.PI*Math.PI)};
      reset();api.game.goal(`Ρύθμισε το <b>μήκος $l$</b> του εκκρεμούς ώστε η περίοδος να είναι <b>$T$ = ${fmt(T,1)} s</b> (±5%). Πάτα <b>Έλεγχος</b>.`,'$T = 2π\\sqrt{\\frac{l}{g}}$ ⇒ $l = \\frac{g T^2}{4π^2}$, με $g$ = 10 m/s².');}
    else{api.set('m',o.m);api.set('A',.4);api.set('k',o.k>100?40:150);api.disable('k',false);target={T,k:'k',v:o.k};reset();
      api.game.goal(`Σώμα <b>$m$ = ${fmt(o.m,2)} kg</b> σε ελατήριο. Ρύθμισε τη <b>σταθερά $k$</b> ώστε η περίοδος να είναι <b>$T$ = ${fmt(T,1)} s</b> (±5%). Πάτα <b>Έλεγχος</b>.`,'$T = 2π\\sqrt{\\frac{m}{k}}$ ⇒ $k = \\frac{4π^2 m}{T^2}$');}}
  layout();vals();playLab();
  return{
   probe:()=>({runs:LOG.slice(),t,run,target}),probeReset(){LOG=[];},
   frame(dt){if(!api.W)return;if(run&&!grab){const xb=cur();t+=dt*(S.slow?.35:1);if(xb*cur()<0)SFX.play('tick');if(!logged&&t>.05){logged=true;startLog();}
      if(checkAt&&t>=Tp()*1.05){checkAt=null;const ok=Math.abs(Tp()-target.T)/target.T<=.05;const l=lay();
        if(ok)api.game.win(l.xe,l.fy,`Με αυτή τη ρύθμιση $T$ = ${fmt(Tp(),2)} s`);else api.game.miss(Tp()>target.T?'Η περίοδος είναι μεγάλη':'Η περίοδος είναι μικρή',`Βγήκε $T$ = ${fmt(Tp(),2)} s`,target.k==='k'?`Χρειαζόταν $k$ ≈ ${fmt(target.v,0)} N/m`:`Χρειαζόταν $l$ ≈ ${fmt(target.v,2)} m`);}}
     draw();if(api.tick())graph();},
   act(a){if(a==='reset'){reset();return;}if(a==='slow'){S.slow=!S.slow;api.btn('slow',null,S.slow);return;}
     if(a==='play'){api.coachOff();run=!run;playLab();}
     if(a==='check'&&api.isGame()&&!api.G.busy&&target){api.hideAns=false;vals();t=0;run=true;checkAt=1;playLab();}},
   change(k){if(k==='_x'){reset();layout();return;}if(k==='sc'){layout();reset();return;}
     if(['m','k','A','L','th0','ph'].includes(k)){reset();}else vals();},
   mode(gm){api.hideAns=gm;['m','k','A','L','th0','ph','sc'].forEach(k=>api.disable(k,gm));if(!gm){target=null;checkAt=null;api.set('sc','sp');api.set('m',1);api.set('k',50);api.set('A',.5);api.set('L',1);api.set('th0',8);api.set('ph',90);layout();}reset();},
   newRound,
   hit(p){if(run||api.isGame())return null;const l=lay();
     if(sp()){const px=l.xe+cur()*l.sc,bw=26+S.m*7;return Math.abs(p.x-px)<bw/2+14&&Math.abs(p.y-l.fy)<50?'b':null;}
     const x0=l.W*.5,y0=34,pxl=(l.H-200)/2.6*S.L,a=cur()/S.L,bx=x0+Math.sin(a)*pxl,by=y0+Math.cos(a)*pxl;return Math.hypot(p.x-bx,p.y-by)<34?'b':null;},
   cursor:()=>'ew-resize',
   down(){grab=true;run=false;gx=xt(t);playLab();},
   drag(k,p){const l=lay();if(sp())gx=clamp(Math.round((p.x-l.xe)/l.sc*20)/20,-1,1);else{const ang=Math.atan2(p.x-l.W*.5,p.y-34),mx=15*Math.PI/180;gx=clamp(ang,-mx,mx)*S.L;}},
   up(){grab=false;if(sp()){const A=Math.abs(gx);if(A<.05){reset();return;}api.set('A',clamp(A,.05,1));S.ph=gx>0?90:270;api.set('ph',S.ph);}
     else{const d=Math.round(Math.abs(gx/S.L)*180/Math.PI);if(d<2){reset();return;}api.set('th0',clamp(d,2,15));S.ph=gx>0?90:270;api.set('ph',S.ph);}
     t=0;logged=false;run=true;playLab();vals();SFX.play('pop');},
   tap(){api.tip();},
  };
 }});
