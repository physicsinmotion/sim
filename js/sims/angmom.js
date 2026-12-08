/* ============ Στροφορμή (Γ΄) ============ */
reg({id:'angmom',cls:'c',isNew:true,title:'Στροφορμή',sub:'Διατήρηση της στροφορμής',game:true,
 secret:['I1','I2','L','w2','K1','K2','W','Q'],
 desc:'Σκιέρ που μαζεύει τα χέρια και δίσκος που δέχεται ένα σώμα. Δες τη στροφορμή να διατηρείται και την ενέργεια να αλλάζει.',
 art(c,w,h,col){const y=h/2,x=w*.5;c.lineWidth=3;c.strokeStyle=col;c.fillStyle=col;c.beginPath();c.arc(x,y,12,0,7);c.fill();c.beginPath();c.moveTo(x-34,y);c.lineTo(x+34,y);c.stroke();c.fillStyle='#ffb547';c.beginPath();c.arc(x-34,y,8,0,7);c.fill();c.beginPath();c.arc(x+34,y,8,0,7);c.fill();
   c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2.5;c.beginPath();c.arc(x,y,48,-2.6,.3);c.stroke();c.beginPath();c.moveTo(x+48*Math.cos(.3),y+48*Math.sin(.3));c.lineTo(x+48*Math.cos(.3)-8,y+48*Math.sin(.3)-6);c.stroke();},
 simple:['w1','r2','r1','wd','md','m'],coach:'Τι θα γίνει στην περιστροφή όταν ο σκιέρ μαζέψει τα χέρια; Μάντεψε και πάτα ▶.',
 bar:`<button data-act="reset" title="Επαναφορά">${UI.ico.reset}</button>${UI.playBtn}<button data-act="slow" title="Αργή κίνηση">½×</button>`,
 gameActs:'<button data-act="check">Έλεγχος</button>',
 state:{sc:'skater',I0:1,m:2,r1:1,r2:.5,w1:2,M:4,R:.5,rho:.5,md:1,wd:6,slow:false,plot:'w'},
 panel:
  UI.sec('Σκηνή','<div style="margin-bottom:6px">'+UI.seg('sc',[['skater','Σκιέρ με βάρη'],['drop','Σώμα πέφτει σε δίσκο']],'skater')+'</div>')+
  UI.sec('Σκιέρ: σώμα και δύο βάρη στα χέρια',UI.range('I0','Ροπή αδράνειας σώματος $I_0$',.5,3,.5,1,'kg·m²',1)+UI.range('m','Μάζα κάθε βάρους $m$',.5,4,.5,2,'kg',1)+UI.range('r1','Αρχική απόσταση $r_1$',.3,1.2,.05,1,'m',2)+UI.range('r2','Τελική απόσταση $r_2$',.2,1.2,.05,.5,'m',2)+UI.range('w1','Αρχική γωνιακή ταχύτητα $ω_1$',1,6,.5,2,'rad/s',1)+'<p class="note">$I = I_0 + 2 m r^2$. Τα χέρια δεν δέχονται εξωτερική ροπή, άρα η στροφορμή διατηρείται.</p>')+
  UI.sec('Δίσκος και σώμα που πέφτει',UI.range('M','Μάζα δίσκου $M$',1,6,.5,4,'kg',1)+UI.range('R','Ακτίνα δίσκου $R$',.3,1,.05,.5,'m',2)+UI.range('wd','Γωνιακή ταχύτητα δίσκου $ω_1$',1,10,.5,6,'rad/s',1)+UI.range('md','Μάζα σώματος $m$',.5,3,.5,1,'kg',1)+UI.range('rho','Απόσταση πτώσης από τον άξονα $ρ$',.1,1,.05,.5,'m',2)+'<p class="note">$I_{δίσκου} = \\frac{1}{2} M R^2$. Το σώμα πέφτει ($ρ \\le R$) και κολλά (πλαστική κρούση).</p>')+
  UI.sec('Αποτελέσματα',UI.res([['I1','Αρχική ροπή αδράνειας $I_1$'],['I2','Τελική ροπή αδράνειας $I_2$'],['L','Στροφορμή $L$'],['w2','Τελική γωνιακή ταχύτητα $ω_2$'],['K1','Αρχική κινητική $K_1$'],['K2','Τελική κινητική $K_2$'],['W','Έργο που δαπάνησε ο σκιέρ'],['Q','Απώλεια ενέργειας (θερμότητα)']]))+
  UI.plot('plot','Διάγραμμα',[['w','$ω$ – $t$'],['k','$K$ – $t$']],'w')+
  UI.theory('Στροφορμή: $L = I ω$. Αν η συνολική εξωτερική ροπή είναι μηδέν, η στροφορμή διατηρείται: $I_1 ω_1 = I_2 ω_2$.<br>Ροπή αδράνειας σημειακών μαζών: $I = \\sum m r^2$.<br>Όταν $I$ μειώνεται, η $ω$ αυξάνεται (σκιέρ που μαζεύει τα χέρια). Η κινητική ενέργεια $K = \\frac{L^2}{2I}$ αυξάνεται και η αύξηση είναι έργο που δαπανά ο σκιέρ.<br>Πλαστική κρούση στη στροφική κίνηση: $I_{δ} ω_1 = (I_{δ} + m ρ^2) ω_2$. Η κινητική ενέργεια μειώνεται και η απώλεια γίνεται θερμότητα.'),
 build(api){
  const {S,ctx}=api;
  let t=0,run=false,done=false,ang=0,target=null,LOG=[];
  const sk=()=>S.sc==='skater',rho=()=>Math.min(S.rho,S.R);
  const Id=()=>.5*S.M*S.R*S.R;
  const Isk=r=>S.I0+2*S.m*r*r;
  const I1=()=>sk()?Isk(S.r1):Id(),I2=()=>sk()?Isk(S.r2):Id()+S.md*rho()**2,w1=()=>sk()?S.w1:S.wd;
  const Lv=()=>I1()*w1(),w2=()=>Lv()/I2(),K1=()=>.5*I1()*w1()**2,K2=()=>.5*I2()*w2()**2;
  const sm=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
  const T0=.6,T1=2.6,TD=1.4;
  const rr=()=>S.r1+(S.r2-S.r1)*sm((t-T0)/(T1-T0));
  const dur=()=>sk()?T1+3:TD+4;
  const Inow=()=>sk()?Isk(rr()):(t<TD?Id():I2());
  const wnow=()=>Lv()/Inow();
  function vals(){LOG.push({sc:S.sc,I0:S.I0,m:S.m,r1:S.r1,r2:S.r2,w1:S.w1,w2:w2(),L:Lv()});if(LOG.length>200)LOG.shift();
    api.out('I1',fmt(I1(),3)+' kg·m²');api.out('I2',fmt(I2(),3)+' kg·m²');api.out('L',fmt(Lv(),2)+' kg·m²/s');api.out('w2',fmt(w2(),2)+' rad/s');api.out('K1',fmt(K1(),2)+' J');api.out('K2',fmt(K2(),2)+' J');
    api.out('W',sk()?fmt(K2()-K1(),2)+' J':'–');api.out('Q',sk()?'–':fmt(K1()-K2(),2)+' J');
    const e1=api.$('[data-r="W"]'),e2=api.$('[data-r="Q"]');if(e1)e1.parentElement.style.display=sk()?'':'none';if(e2)e2.parentElement.style.display=sk()?'none':'';}
  function playLab(){api.btn('play',run?UI.ico.pause+' Παύση':done?UI.ico.play+' Ξανά':t>0?UI.ico.play+' Συνέχεια':UI.ico.play+' Εκκίνηση');}
  function reset(){t=0;run=false;done=false;ang=0;playLab();vals();}
  function lock(){const gm=api.isGame(),s=sk();['I0','m','r1','r2','w1'].forEach(k=>api.disable(k,!s||gm));['M','R','wd','md','rho'].forEach(k=>api.disable(k,s||gm));}
  function draw(){const W=api.W,H=api.H,c=ctx,cx=W/2,cy=(H-96)/2+14,sc=Math.min(W*.4,(H-190)/2)/1.3;
    const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#27324f');bg.addColorStop(1,'#3b4a73');c.fillStyle=bg;c.fillRect(0,0,W,H);
    c.strokeStyle='rgba(255,255,255,.05)';c.lineWidth=1;for(let x=0;x<W;x+=24){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke();}for(let y=0;y<H;y+=24){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();}
    const w=wnow();{const Rb=(sk()?S.r1*sc:S.R*sc*1.25)+18;shadowE(c,cx+8,cy+Rb*.55+10,Rb*.95,Rb*.2,.3);c.save();c.globalAlpha=.9;const pg=c.createRadialGradient(cx,cy,5,cx,cy,Rb);pg.addColorStop(0,'#5b6795');pg.addColorStop(1,'#323b63');c.fillStyle=pg;c.strokeStyle='#16204a';c.lineWidth=3;c.beginPath();c.arc(cx,cy,Rb,0,7);c.fill();c.stroke();c.restore();
      c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=1;for(let q=1;q<4;q++){c.beginPath();c.arc(cx,cy,Rb*q/4,0,7);c.stroke();}}
    if(Math.abs(w)>6){c.save();c.globalAlpha=Math.min(.3,(Math.abs(w)-6)/40);c.strokeStyle='#fff';c.lineWidth=3;const Rr=(sk()?S.r1*sc:S.R*sc*1.25)+26;for(let q=0;q<3;q++){c.beginPath();c.arc(cx,cy,Rr+q*5,-ang+q*2,-ang+q*2+1);c.stroke();}c.restore();}
    if(sk()){const r=rr(),rp=r*sc;
      c.setLineDash([4,5]);c.strokeStyle='rgba(22,32,74,.3)';c.lineWidth=1.5;c.beginPath();c.arc(cx,cy,S.r1*sc,0,7);c.stroke();c.strokeStyle='rgba(229,57,53,.5)';c.beginPath();c.arc(cx,cy,S.r2*sc,0,7);c.stroke();c.setLineDash([]);
      c.save();c.translate(cx,cy);c.rotate(-ang);c.strokeStyle='#16204a';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(-rp,0);c.lineTo(rp,0);c.stroke();
      c.fillStyle='#2f6bff';c.strokeStyle='#16204a';c.lineWidth=3;c.beginPath();c.arc(0,0,.2*sc+10,0,7);c.fill();c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(8,-4,3,0,7);c.fill();
      [-1,1].forEach(sg=>{const rad=10+S.m*3.5;ball3d(c,sg*rp,0,rad,'#ffb547',{shadow:false});});c.restore();
      pill(c,cx,cy+S.r1*sc+26,'$r$ = '+fmt(r,2)+' m','#fff','#16204a',11);}
    else{const R=S.R*sc*1.25,fall=Math.max(0,1-t/TD),rx=rho()*sc*1.25;
      c.save();c.translate(cx,cy);c.rotate(-ang);const gr=c.createRadialGradient(-R*.3,-R*.3,3,0,0,R);gr.addColorStop(0,'#9dbcff');gr.addColorStop(1,'#2f6bff');c.fillStyle=gr;c.strokeStyle='#16204a';c.lineWidth=3;c.beginPath();c.arc(0,0,R,0,7);c.fill();c.stroke();
      c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.lineTo(R,0);c.stroke();c.beginPath();c.moveTo(0,0);c.lineTo(-R,0);c.stroke();
      if(t>=TD){const rad=8+S.md*4;ball3d(c,rx,0,rad,'#ff8f00',{shadow:false});}c.restore();
      if(t<TD){const rad=(8+S.md*4)*(1+fall*.9),x=cx+rx*Math.cos(0),y=cy-fall*70;c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(cx+rx,cy+4,rad*.8,rad*.4,0,0,7);c.fill();ball3d(c,x,y,rad,'#ff8f00',{shadow:false});}
      c.setLineDash([4,4]);c.strokeStyle='#e53935';c.lineWidth=2;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+rx,cy);c.stroke();c.setLineDash([]);pill(c,cx+rx/2,cy+18,'$ρ$ = '+fmt(rho(),2)+' m','#fff','#16204a',11);}
    if(t>0)pill(c,cx,cy-(sk()?S.r1*sc:S.R*sc*1.25)-24,'$ω$ = '+fmt(w,2)+' rad/s','#16204a','#fff',12);
    api.hud([['t',fmt(t,2)+' s'],['ω',api.hideAns?'?':fmt(w,2)+' rad/s'],['L',api.hideAns?'?':fmt(Lv(),2)+' kg·m²/s']]);}
  function graph(){const te=dur(),A=S.plot==='w',pts=[],n=120;let hi=0;
    for(let i=0;i<=n;i++){const tt=te*i/n,I=sk()?Isk(S.r1+(S.r2-S.r1)*sm((tt-T0)/(T1-T0))):(tt<TD?Id():I2()),w=Lv()/I,v=A?w:.5*I*w*w;hi=Math.max(hi,v);pts.push([tt,v]);}
    const I=Inow(),w=Lv()/I;api.plot('plot',{xmax:te,ymin:0,ymax:hi*1.15+.1,xl:'t (s)',yl:A?'ω (rad/s)':'K (J)',series:[{pts,col:A?'#7c9cff':'#36e2c4',w:2.4},{pts:[[Math.min(t,te),A?w:.5*I*w*w]],col:'#ffb547',dot:1}]});}
  function newRound(){const typeS=api.G.level<3,list=[],clean=v=>Math.abs(v*2-Math.round(v*2))<1e-9;
    if(typeS){for(const I0 of[.5,1,1.5,2])for(const m of[.5,1,1.5,2,3])for(const r1 of[.8,1,1.2])for(const w1 of[1,2,3,4])for(let r2=.2;r2<r1-.05;r2+=.1){const rr2=Math.round(r2*100)/100,I1v=I0+2*m*r1*r1,I2v=I0+2*m*rr2*rr2,w=I1v*w1/I2v;if(clean(w)&&w>w1)list.push({I0,m,r1,w1,r2:rr2,w});}}
    else{for(const M of[2,4,6])for(const R of[.5,.6,.8,1])for(const md of[1,2,3])for(const wd of[2,3,4,6,8])for(let rh=.2;rh<=R+1e-9;rh+=.1){const rho2=Math.round(rh*100)/100,Iv=.5*M*R*R,w=Iv*wd/(Iv+md*rho2*rho2);if(clean(w)&&w>=1)list.push({M,R,md,wd,rho:rho2,w});}}
    const c=list[Math.random()*list.length|0];api.hideAns=true;['sc','I0','m','r1','r2','w1','M','R','rho','md','wd'].forEach(k=>api.disable(k,true));
    if(typeS){api.set('sc','skater');['I0','m','r1','w1'].forEach(k=>api.set(k,c[k]));api.set('r2',c.r1>.9&&c.r2!==.5?.5:.3);api.disable('r2',false);target={k:'r2',v:c.r2};reset();
      api.game.goal('Σκιέρ με $I_0$ = <b>'+fmt(c.I0,1)+' kg·m²</b>, δύο βάρη $m$ = <b>'+fmt(c.m,1)+' kg</b>, $r_1$ = <b>'+fmt(c.r1,1)+' m</b>, $ω_1$ = <b>'+c.w1+' rad/s</b>. Ρύθμισε την <b>τελική απόσταση $r_2$</b> ώστε η τελική ταχύτητα να είναι <b>$ω_2$ = '+fmt(c.w,1)+' rad/s</b>. Πάτα <b>Έλεγχος</b>.','$I_1 ω_1 = I_2 ω_2$ με $I = I_0 + 2 m r^2$. Βρες πρώτα το $I_2$.');}
    else{api.set('sc','drop');['M','R','md','wd'].forEach(k=>api.set(k,c[k]));api.set('rho',c.rho===.5?.3:.5);api.disable('rho',false);target={k:'rho',v:c.rho};reset();
      api.game.goal('Δίσκος $M$ = <b>'+c.M+' kg</b>, $R$ = <b>'+fmt(c.R,2)+' m</b>, $ω_1$ = <b>'+c.wd+' rad/s</b>. Σώμα $m$ = <b>'+c.md+' kg</b> πέφτει και κολλά. Ρύθμισε την <b>απόσταση $ρ$</b> ώστε η τελική ταχύτητα να είναι <b>$ω_2$ = '+fmt(c.w,1)+' rad/s</b>. Πάτα <b>Έλεγχος</b>.','$I_δ ω_1 = (I_δ + m ρ^2) ω_2$ με $I_δ = \\frac{1}{2} M R^2$.');}}
  reset();lock();
  return{
   probe:()=>({log:LOG.slice(),ran:done,target}),probeReset(){LOG=[];},
   frame(dt){if(!api.W)return;if(run){const d=dt*(S.slow?.3:1),t0=t;t+=d;ang+=wnow()*d;if(sk()){if(t0<T0&&t>=T0)SFX.play('whoosh');}else if(t0<TD&&t>=TD){SFX.play('bonk');api.shake&&api.shake();}if(wnow()>3&&((t*5)|0)!==((t0*5)|0))SFX.play('tick');if(t>=dur()){t=dur();run=false;done=true;playLab();SFX.play('ding');}}draw();api.tick()&&graph();},
   act(a){if(a==='play'){api.coachOff();if(done){reset();run=true;}else run=!run;playLab();}
     if(a==='reset')reset();if(a==='slow'){S.slow=!S.slow;api.btn('slow',null,S.slow);}
     if(a==='check'&&api.isGame()&&!api.G.busy&&target){const ok=Math.abs(S[target.k]-target.v)<.026;api.hideAns=false;vals();run=true;playLab();
       if(ok)api.game.win(api.W/2,api.H/2.4,'ω₂ = '+fmt(w2(),1)+' rad/s');else api.game.miss('Όχι ακριβώς','Βγήκε ω₂ = '+fmt(w2(),1)+' rad/s',target.k==='r2'?'Σωστό: $r_2$ = '+fmt(target.v,2)+' m':'Σωστό: $ρ$ = '+fmt(target.v,2)+' m');}},
   change(k){if(k==='_x'){reset();lock();return;}if(k==='sc')lock();reset();},
   mode(gm){api.hideAns=gm;if(!gm){target=null;const d={sc:'skater',I0:1,m:2,r1:1,r2:.5,w1:2,M:4,R:.5,rho:.5,md:1,wd:6};for(const k in d)api.set(k,d[k]);api.disable('sc',false);lock();}reset();},
   newRound,
   hit(){return null;},cursor:()=>'default',tap(){api.tip();},
  };
 }});
