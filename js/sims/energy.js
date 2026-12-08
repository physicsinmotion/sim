/* ============ Έργο και Ενέργεια (Α΄) ============ */
reg({id:'energy',cls:'a',isNew:true,title:'Διατήρηση Ενέργειας και Τριβή',sub:'Ράμπα · ταψί · θερμότητα',game:true,
 secret:['ub','d','Wf','Q','um','Eo'],
 desc:'Σώμα κατεβαίνει ράμπα και σταματά σε τραχύ δάπεδο, ή κινείται σε ταψί χωρίς τριβή. Δες τη μετατροπή δυναμικής σε κινητική ενέργεια και θερμότητα.',
 art(c,w,h,col){c.beginPath();c.moveTo(14,h*.2);c.lineTo(w*.45,h*.78);c.lineTo(w-14,h*.78);c.stroke();c.fillStyle='#ffb547';c.beginPath();c.arc(w*.22,h*.4,8,0,7);c.fill();c.globalAlpha=.4;c.fillStyle=col;c.fillRect(w*.7,h*.3,10,h*.3);c.fillRect(w*.8,h*.4,10,h*.2);c.globalAlpha=1;},
 coach:'Άφησε το σώμα και δες τις μπάρες ενέργειας. Στη ράμπα άλλαξε το ύψος και την τριβή και δες πού σταματά.',
 bar:`<button data-act="reset" title="Επαναφορά">${UI.ico.reset}</button>${UI.playBtn}<button data-act="slow" title="Αργή κίνηση">½×</button>`,
 gameActs:'<button data-act="check">Έλεγχος</button>',
 state:{sc:'slide',m:2,h:3,ang:40,mu:.3,hb:2,hm:1,bars:true,slow:false,plot:'E'},
 panel:
  UI.sec('Σκηνή','<div style="margin-bottom:12px">'+UI.seg('sc',[['slide','Ράμπα και τριβή'],['bowl','Ταψί χωρίς τριβή']],'slide')+'</div>'+
   UI.range('m','Μάζα $m$',.5,10,.5,2,'kg',1)+UI.range('h','Ύψος ράμπας $h$',1,5,.25,3,'m',2)+UI.range('ang','Κλίση ράμπας $φ$',20,60,5,40,'°',0)+UI.range('mu','Τριβή δαπέδου $μ$',.2,.8,.1,.3,'',1)+
   UI.range('hb','Ύψος αφετηρίας $h_0$',.5,4,.25,2,'m',2)+UI.range('hm','Ύψος μέτρησης $h$',0,4,.25,1,'m',2)+
   '<p class="note" id="enn1">Η ράμπα είναι λεία. Η τριβή υπάρχει μόνο στο οριζόντιο δάπεδο. $g$ = 10 m/s².</p>')+
  UI.sec('Εμφάνιση',UI.sw('bars','Μπάρες ενέργειας','#ffb547',true))+
  UI.sec('Μεγέθη',UI.res([['Eo','Αρχική ενέργεια $U_0 = m g h$'],['ub','Ταχύτητα στο κάτω σημείο $u$'],['d','Απόσταση ως τη στάση $d$'],['Wf','Έργο τριβής $W_T$'],['Q','Θερμότητα $Q$'],['um','Ταχύτητα στο ύψος $h$'],['y','Ύψος'],['u','Ταχύτητα'],['K','Κινητική $K$'],['U','Δυναμική $U$'],['Qt','Θερμότητα μέχρι τώρα']]))+
  UI.plot('plot','Διάγραμμα',[['E','Ενέργειες – $t$']],'E')+
  UI.theory('Δυναμική ενέργεια: $U = m g h$. Κινητική: $K = \\frac{1}{2} m u^2$. Μηχανική: $E = K + U$.<br>Θεώρημα έργου–ενέργειας: $W_{ολ} = ΔK$.<br>Χωρίς τριβή η μηχανική ενέργεια διατηρείται: $\\frac{1}{2} m u^2 + m g h = \\text{σταθερό}$, άρα $u = \\sqrt{2 g (h_0 - h)}$. Δεν εξαρτάται από τη μάζα ούτε από το σχήμα της διαδρομής.<br>Τριβή ολίσθησης: $T = μ m g$, $W_T = -T d$. Η μηχανική ενέργεια που χάνεται γίνεται θερμότητα: $Q = μ m g d$.<br>Στη ράμπα με τραχύ δάπεδο: $m g h = μ m g d$ ⇒ $d = \\frac{h}{μ}$.'),
 build(api){
  const {S,ctx}=api,g=10,cb=.5;
  let t=0,run=false,done=false,target=null,checkAt=null,LOG=[],hist=[],bx=0,bv=0;
  const slide=()=>S.sc==='slide',th=()=>S.ang*Math.PI/180,Ls=()=>S.h/Math.sin(th()),a1=()=>g*Math.sin(th()),t1=()=>Math.sqrt(2*Ls()/a1()),u1=()=>Math.sqrt(2*g*S.h),dst=()=>S.h/S.mu,t2=()=>u1()/(S.mu*g),TT=()=>t1()+t2();
  const show=(k,on)=>{const e=api.$(`[data-k="${k}"]`);if(e)e.closest('.ctl').style.display=on?'':'none';};
  function layout(){['h','ang','mu'].forEach(k=>show(k,slide()));['hb','hm'].forEach(k=>show(k,!slide()));const n=api.$('#enn1');if(n)n.style.display=slide()?'':'none';
    ['Eo','ub','d','Wf','Q','um'].forEach(k=>{const e=api.$(`[data-r="${k}"]`);if(e)e.parentElement.style.display='';});
    ['d','Wf','Q','Qt'].forEach(k=>{const e=api.$(`[data-r="${k}"]`);if(e)e.parentElement.style.display=slide()?'':'none';});const e=api.$('[data-r="um"]');if(e)e.parentElement.style.display=slide()?'none':'';}
  /* κατάσταση ράμπας */
  function sl(tt){tt=Math.min(tt,TT());let y,u,x;if(tt<t1()){const s=.5*a1()*tt*tt;y=S.h-s*Math.sin(th());u=a1()*tt;x=s*Math.cos(th());}
    else{const q=tt-t1();y=0;u=Math.max(0,u1()-S.mu*g*q);x=S.h/Math.tan(th())+u1()*q-.5*S.mu*g*q*q;}return{y,u,x};}
  const y0b=()=>S.hb;
  function cur(){if(slide()){const s=sl(t);return{y:s.y,u:s.u,x:s.x};}return{y:bx*bx*cb,u:Math.abs(bv)*Math.sqrt(1+(2*cb*bx)**2),x:bx};}
  function vals(){const s=cur(),m=S.m;
    if(slide()){api.out('Eo',fmt(m*g*S.h,1)+' J');api.out('ub',fmt(u1(),2)+' m/s');api.out('d',fmt(dst(),2)+' m');api.out('Wf',fmt(-S.mu*m*g*dst(),1)+' J');api.out('Q',fmt(m*g*S.h,1)+' J');}
    else{api.out('Eo',fmt(m*g*S.hb,1)+' J');api.out('ub',fmt(Math.sqrt(2*g*S.hb),2)+' m/s');api.out('um',S.hm<=S.hb?fmt(Math.sqrt(2*g*(S.hb-S.hm)),2)+' m/s':'δεν φτάνει');}
    const K=.5*m*s.u*s.u,U=m*g*s.y;api.out('y',fmt(s.y,2)+' m');api.out('u',fmt(s.u,2)+' m/s');api.out('K',fmt(K,2)+' J');api.out('U',fmt(U,2)+' J');api.out('Qt',fmt(Math.max(0,(slide()?m*g*S.h:m*g*S.hb)-K-U),2)+' J');
  }
  function logRun(){if(slide())LOG.push({sc:'slide',m:S.m,h:S.h,ang:S.ang,mu:S.mu,d:dst(),ub:u1()});else LOG.push({sc:'bowl',m:S.m,hb:S.hb,hm:S.hm,ub:Math.sqrt(2*g*S.hb)});if(LOG.length>200)LOG.shift();}
  function playLab(){api.btn('play',run?UI.ico.pause+' Παύση':done?UI.ico.play+' Ξανά':t>0?UI.ico.play+' Συνέχεια':UI.ico.play+' Εκκίνηση');}
  function reset(){t=0;run=false;done=false;hist=[];if(!slide()){bx=Math.sqrt(S.hb/cb);bv=0;}playLab();vals();}
  function stepBowl(h){const f=(x,v)=>{const yp=2*cb*x;return -(g*yp+yp*2*cb*v*v)/(1+yp*yp);};
    const a=f(bx,bv),k1x=bv,k2v=bv+h/2*a,a2=f(bx+h/2*k1x,k2v),k3v=bv+h/2*a2,a3=f(bx+h/2*k2v,k3v),k4v=bv+h*a3,a4=f(bx+h*k3v,k4v);
    bx+=h/6*(bv+2*k2v+2*k3v+k4v);bv+=h/6*(a+2*a2+2*a3+a4);}
  /* μπάρες */
  function bars(c,W,H){const m=S.m,s=cur(),E0=slide()?m*g*S.h:m*g*S.hb,K=.5*m*s.u*s.u,U=m*g*s.y,Q=Math.max(0,E0-K-U);const items=[['K',K,'#ff6fa8'],['U',U,'#2f6bff'],['Q',Q,'#e53935'],['Ε',K+U,'#16204a']];
    const bw=22,gap=10,x0=W-14-items.length*(bw+gap)+gap,hh=Math.min(130,H*.28),y0=18+hh;c.fillStyle='rgba(255,255,255,.72)';c.beginPath();c.roundRect(x0-10,8,items.length*(bw+gap)+8,hh+44,12);c.fill();
    items.forEach(([n,v,col],i)=>{const x=x0+i*(bw+gap),h=E0>0?v/E0*hh:0;c.fillStyle='rgba(22,32,74,.12)';c.fillRect(x,y0-hh,bw,hh);c.fillStyle=col;c.fillRect(x,y0-h,bw,h);c.fillStyle='#16204a';c.font='800 11px Inter,system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(n,x+bw/2,y0+10);c.font='700 9px Inter,system-ui';c.fillText(fmt(v,1),x+bw/2,y0+23);});}
  function drawSlide(c,W,H){const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#f1f7ff');bg.addColorStop(1,'#cfe2f7');c.fillStyle=bg;c.fillRect(0,0,W,H);
    const run0=S.h/Math.tan(th()),sc=Math.min((W-60)/(run0+dst()),(H-230)/S.h,200),ox=30,gy=H-120,r=9+S.m*1.2;
    c.fillStyle='#b5c7e6';c.beginPath();c.moveTo(ox,gy-S.h*sc);c.lineTo(ox+run0*sc,gy);c.lineTo(W,gy);c.lineTo(W,H);c.lineTo(ox,H);c.closePath();c.fill();
    c.strokeStyle='#16204a';c.lineWidth=3;c.beginPath();c.moveTo(ox,gy-S.h*sc);c.lineTo(ox+run0*sc,gy);c.lineTo(W,gy);c.stroke();
    c.strokeStyle='#e8a33a';c.lineWidth=6;c.setLineDash([2,6]);c.beginPath();c.moveTo(ox+run0*sc,gy+3);c.lineTo(W,gy+3);c.stroke();c.setLineDash([]);
    pill(c,ox+14,gy-S.h*sc-18,'$h$ = '+fmt(S.h,2)+' m','#fff','#16204a',11);
    if(target){const fx=ox+(run0+target.d)*sc;if(fx<W-10){c.strokeStyle='#e53935';c.lineWidth=3;c.beginPath();c.moveTo(fx,gy);c.lineTo(fx,gy-40);c.stroke();c.fillStyle='#e53935';c.beginPath();c.moveTo(fx,gy-40);c.lineTo(fx+22,gy-33);c.lineTo(fx,gy-26);c.fill();pill(c,fx,gy+26,'στόχος $d$ = '+fmt(target.d,0)+' m','#fff','#16204a',11);}}
    const s=sl(t),px=ox+s.x*sc,py=gy-s.y*sc,ph=t<t1()?th():0;c.save();c.translate(px,py);c.rotate(ph);const gr=c.createLinearGradient(0,-2*r,0,0);gr.addColorStop(0,'#ffcf6b');gr.addColorStop(1,'#ff9a1f');c.fillStyle=gr;c.strokeStyle='#16204a';c.lineWidth=2.5;c.beginPath();c.roundRect(-r*1.2,-r*1.8,r*2.4,r*1.8,4);c.fill();c.stroke();c.restore();
    if(done&&!api.hideAns){const dd=s.x-run0;pill(c,px,py-r*2.2-14,'$d$ = '+fmt(dd,2)+' m','#16204a','#fff',12);}
    if(S.bars)bars(c,W,H);api.hud([['t',fmt(Math.min(t,TT()),2)+' s'],['y',fmt(s.y,2)+' m'],['u',fmt(s.u,2)+' m/s']]);}
  function drawBowl(c,W,H){const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#f1f7ff');bg.addColorStop(1,'#cfe2f7');c.fillStyle=bg;c.fillRect(0,0,W,H);
    const xm=3,sc=Math.min((W-60)/(2*xm),(H-210)/(cb*xm*xm)),cx=W*.45,gy=H-110,r=9+S.m*1.2;
    c.beginPath();c.moveTo(cx-xm*sc,gy-cb*xm*xm*sc);for(let i=-60;i<=60;i++){const x=xm*i/60;c.lineTo(cx+x*sc,gy-cb*x*x*sc);}c.lineTo(cx+xm*sc,H);c.lineTo(cx-xm*sc,H);c.closePath();c.fillStyle='#b5c7e6';c.fill();
    c.strokeStyle='#16204a';c.lineWidth=3;c.beginPath();for(let i=-60;i<=60;i++){const x=xm*i/60;i===-60?c.moveTo(cx+x*sc,gy-cb*x*x*sc):c.lineTo(cx+x*sc,gy-cb*x*x*sc);}c.stroke();
    c.strokeStyle='#e53935';c.setLineDash([6,5]);c.lineWidth=2;c.beginPath();c.moveTo(cx-xm*sc,gy-S.hb*sc);c.lineTo(cx+xm*sc,gy-S.hb*sc);c.stroke();c.strokeStyle='#00a86b';c.beginPath();c.moveTo(cx-xm*sc,gy-S.hm*sc);c.lineTo(cx+xm*sc,gy-S.hm*sc);c.stroke();c.setLineDash([]);
    pill(c,cx-xm*sc+36,gy-S.hb*sc-14,'$h_0$ = '+fmt(S.hb,2)+' m','#fff','#e53935',11);pill(c,cx-xm*sc+36,gy-S.hm*sc+14,'$h$ = '+fmt(S.hm,2)+' m','#fff','#00a86b',11);
    const px=cx+bx*sc,py=gy-cb*bx*bx*sc,yp=2*cb*bx,ang=Math.atan(yp);c.save();c.translate(px,py);c.rotate(ang);const gr=c.createRadialGradient(-r*.3,-r*1.3,2,0,-r,r);gr.addColorStop(0,'#fff');gr.addColorStop(.4,'#ffb547');gr.addColorStop(1,'#a64b00');c.fillStyle=gr;c.beginPath();c.arc(0,-r,r,0,7);c.fill();c.strokeStyle='#16204a';c.lineWidth=2;c.stroke();c.restore();
    if(S.bars)bars(c,W,H);const s=cur();api.hud([['t',fmt(t,2)+' s'],['y',fmt(s.y,2)+' m'],['u',fmt(s.u,2)+' m/s']]);}
  function graph(){const m=S.m;let K=[],U=[],Q=[],te;
    if(slide()){te=TT();const E0=m*g*S.h;for(let i=0;i<=100;i++){const q=te*i/100,s=sl(q),k=.5*m*s.u*s.u,u=m*g*s.y;K.push([q,k]);U.push([q,u]);Q.push([q,Math.max(0,E0-k-u)]);}
      const s=sl(t),k=.5*m*s.u*s.u,u=m*g*s.y,tm=Math.min(t,te);api.plot('plot',{xmax:te,ymin:0,ymax:E0*1.1,xl:'t (s)',yl:'E (J)',series:[{pts:K,col:'#ff6fa8',w:2.2},{pts:U,col:'#2f6bff',w:2.2},{pts:Q,col:'#e53935',w:2.2},{pts:[[tm,k]],col:'#ff6fa8',dot:1},{pts:[[tm,u]],col:'#2f6bff',dot:1}]});}
    else{te=Math.max(6,t);const E0=m*g*S.hb;hist.forEach(h=>{K.push([h[0],h[1]]);U.push([h[0],h[2]]);});api.plot('plot',{xmax:te,ymin:0,ymax:E0*1.1,xl:'t (s)',yl:'E (J)',series:[{pts:K,col:'#ff6fa8',w:2.2},{pts:U,col:'#2f6bff',w:2.2},{pts:[[0,E0],[te,E0]],col:'#16204a',w:1.4,dash:[5,4]}]});}}
  function newRound(){const lvl=api.G.level,opts=[];api.hideAns=true;api.set('sc','slide');layout();
    for(const mu of[.2,.4,.5])for(const d of[4,5,6,8,10]){const h=mu*d;if(h>=1&&h<=5&&Math.abs(h*4-Math.round(h*4))<1e-9)opts.push({mu,d,h});}
    for(const mu of[.2,.3,.4,.5,.6,.8])for(const h of[1,2,2.5,3,4,5]){const d=h/mu;if(d>=3&&d<=12&&Math.abs(d-Math.round(d))<1e-9)opts.push({mu,d,h});}
    const o=opts[Math.random()*opts.length|0];['sc','m','h','ang','mu'].forEach(k=>api.disable(k,true));api.set('m',2+(Math.random()*4|0));api.set('ang',[30,40,50][Math.random()*3|0]);
    if(lvl<3){api.set('mu',o.mu);api.set('h',o.h===2?3:2);api.disable('h',false);target={k:'h',v:o.h,d:o.d};reset();
      api.game.goal(`Το δάπεδο έχει $μ$ = ${fmt(o.mu,1)}. Ρύθμισε το <b>ύψος $h$</b> της ράμπας ώστε το σώμα να σταματήσει στη <b>σημαία ($d$ = ${o.d} m)</b>. Πάτα <b>Έλεγχος</b>.`,'$m g h = μ m g d$ ⇒ $h = μ d$');}
    else{api.set('h',o.h);api.set('mu',o.mu===.4?.3:.4);api.disable('mu',false);target={k:'mu',v:o.mu,d:o.d};reset();
      api.game.goal(`Η ράμπα έχει $h$ = ${fmt(o.h,2)} m. Ρύθμισε τον <b>συντελεστή τριβής $μ$</b> του δαπέδου ώστε το σώμα να σταματήσει στη <b>σημαία ($d$ = ${o.d} m)</b>. Πάτα <b>Έλεγχος</b>.`,'$m g h = μ m g d$ ⇒ $μ = \\frac{h}{d}$');}}
  layout();reset();
  return{
   probe:()=>({runs:LOG.slice(),t,run,done,target,x:bx}),probeReset(){LOG=[];},
   frame(dt){if(!api.W)return;if(run){const k=S.slow?.35:1;
      if(slide()){t+=dt*k;if(t>=TT()){t=TT();run=false;done=true;playLab();}}
      else{const n=8,h=dt*k/n;for(let i=0;i<n;i++)stepBowl(h);t+=dt*k;const s=cur();hist.push([t,.5*S.m*s.u*s.u,S.m*g*s.y]);if(hist.length>3000)hist.shift();}}
     if(checkAt&&done){checkAt=null;const ok=Math.abs(S[target.k]-target.v)<(target.k==='h'?.13:.026);
       if(ok)api.game.win(api.W*.5,api.H*.55,`Σταμάτησε στα ${fmt(dst(),1)} m`);else api.game.miss('Δεν σταμάτησε στη σημαία',`Σταμάτησε στα $d$ = ${fmt(dst(),1)} m`,target.k==='h'?`Σωστό: $h$ = ${fmt(target.v,2)} m`:`Σωστό: $μ$ = ${fmt(target.v,1)}`);}
     const tk=api.tick();if(slide()||tk)vals();
     if(slide())drawSlide(ctx,api.W,api.H);else drawBowl(ctx,api.W,api.H);if(tk)graph();},
   act(a){if(a==='reset'){reset();return;}if(a==='slow'){S.slow=!S.slow;api.btn('slow',null,S.slow);return;}
     if(a==='play'){api.coachOff();if(done)reset();if(!run&&t===0)logRun();run=!run;playLab();}
     if(a==='check'&&api.isGame()&&!api.G.busy&&target){api.hideAns=false;reset();logRun();run=true;checkAt=1;playLab();}},
   change(k){if(k==='_x'){layout();reset();return;}if(k==='sc'){layout();reset();return;}if(['m','h','ang','mu','hb'].includes(k))reset();else vals();},
   mode(gm){api.hideAns=gm;['sc','m','h','ang','mu','hb','hm'].forEach(k=>api.disable(k,gm&&k!=='hm'));if(!gm){target=null;checkAt=null;api.set('sc','slide');api.set('m',2);api.set('h',3);api.set('ang',40);api.set('mu',.3);api.set('hb',2);api.set('hm',1);layout();}reset();},
   newRound,
   hit(){return null;},cursor:()=>'default',down(){},drag(){},up(){},tap(){api.tip();},
  };
 }});
