/* ============ Στροφική Κίνηση (Γ΄) ============ */
reg({id:'rotation',cls:'c',isNew:true,title:'Στροφική Κίνηση',sub:'Ροπή αδράνειας · κύλιση',game:true,
 secret:['I','tau','al','om','th','nr','K','a','tt','u','f','Kt','Kr'],
 desc:'Δύναμη σε τροχό και κύλιση στο κεκλιμένο: στεφάνι, δίσκος και σφαίρα. Δες πώς η ροπή αδράνειας αλλάζει τα πάντα.',
 art(c,w,h,col){const y=h/2;c.lineWidth=3;c.strokeStyle=col;c.beginPath();c.arc(w*.34,y,24,0,7);c.stroke();c.beginPath();c.moveTo(w*.34,y);c.lineTo(w*.34+17,y-17);c.stroke();c.fillStyle='#ffb547';c.beginPath();c.arc(w*.34,y,3.5,0,7);c.fill();
   c.strokeStyle='rgba(255,255,255,.55)';c.beginPath();c.moveTo(w*.54,y-24);c.lineTo(w*.92,y+26);c.stroke();c.strokeStyle='#ffb547';c.beginPath();c.arc(w*.7,y-4,11,0,7);c.stroke();c.beginPath();c.moveTo(w*.7,y-4);c.lineTo(w*.7+8,y-12);c.stroke();},
 simple:['m','R','F'],coach:'Ποιο σχήμα θα επιταχυνθεί πιο εύκολα με την ίδια δύναμη; Μάντεψε και πάτα ▶.',
 bar:`<button data-act="reset" title="Επαναφορά">${UI.ico.reset}</button>${UI.playBtn}<button data-act="slow" title="Αργή κίνηση">½×</button>`,
 gameActs:'<button data-act="check">Έλεγχος</button>',
 state:{sc:'spin',sh:'disc',m:4,R:.5,F:2,T:3,phi:30,s:4,slow:false,plot:'a'},
 panel:
  UI.sec('Σκηνή','<div style="margin-bottom:14px">'+UI.seg('sc',[['spin','Ροπή σε τροχό'],['roll','Κύλιση σε κεκλιμένο']],'spin')+'</div>'+UI.seg('sh',[['ring','Στεφάνι'],['disc','Δίσκος'],['sphere','Σφαίρα']],'disc')+'<p class="note">Στεφάνι: $I = mR^2$. Δίσκος: $I = \\frac{1}{2} mR^2$. Συμπαγής σφαίρα: $I = \\frac{2}{5} mR^2$. Παίρνουμε $g$ = 10 m/s².</p>')+
  UI.sec('Σώμα',UI.range('m','Μάζα $m$',.5,10,.5,4,'kg',1)+UI.range('R','Ακτίνα $R$',.1,1,.05,.5,'m',2))+
  UI.sec('Ροπή σε τροχό',UI.range('F','Δύναμη $F$ (εφαπτομενική στο χείλος)',.5,10,.5,2,'N',1)+UI.range('T','Διάρκεια δύναμης $t_1$',.5,6,.5,3,'s',1))+
  UI.sec('Κεκλιμένο επίπεδο',UI.range('phi','Γωνία κλίσης $φ$',10,45,5,30,'°',0)+UI.range('s','Μήκος διαδρομής $s$',1,6,.1,4,'m',1))+
  UI.sec('Αποτελέσματα',UI.res([['I','Ροπή αδράνειας $I$'],['tau','Ροπή $τ = F R$'],['al','Γωνιακή επιτάχυνση $α_{γων}$'],['om','Γωνιακή ταχύτητα μετά τον χρόνο $t_1$'],['th','Γωνία στροφής'],['nr','Αριθμός στροφών'],['K','Κινητική ενέργεια $K$'],
    ['a','Επιτάχυνση κέντρου μάζας $α$'],['tt','Χρόνος διαδρομής'],['u','Ταχύτητα στο τέλος $u$'],['f','Στατική τριβή $T_{στ}$'],['Kt','Μεταφορική $K_{μετ}$ στο τέλος'],['Kr','Στροφική $K_{στρ}$ στο τέλος']]))+
  UI.plot('plot','Διάγραμμα',[['a','$ω$ ή $x$ – $t$'],['b','$θ$ ή $u$ – $t$']],'a')+
  UI.theory('Γωνιακά μεγέθη: $ω = \\frac{Δθ}{Δt}$, $α_{γων} = \\frac{Δω}{Δt}$. Με σταθερή $α_{γων}$: $ω = α_{γων} t$, $θ = \\frac{1}{2} α_{γων} t^2$. Σημείο σε απόσταση $R$: $u = ω R$.<br>Ροπή: $τ = F R$ και θεμελιώδης νόμος $Στ = I α_{γων}$. Ροπή αδράνειας: $I = \\sum m r^2$.<br>Στροφική κινητική: $K_{στρ} = \\frac{1}{2} I ω^2$. Έργο ροπής: $W = τ θ$.<br>Κύλιση χωρίς ολίσθηση: $u_{cm} = ω R$, $α_{cm} = α_{γων} R$. Ολική κινητική: $K = \\frac{1}{2} m u^2 + \\frac{1}{2} I ω^2$.<br>Στο κεκλιμένο ($I = c\\, m R^2$): $α = \\frac{g \\text{ημ}φ}{1 + c}$, στατική τριβή $T_{στ} = \\frac{c}{1 + c} m g \\text{ημ}φ$. Δεν εξαρτώνται από $m$ και $R$.'),
 build(api){
  const {S,ctx}=api,g=10,CS={ring:1,disc:.5,sphere:.4},NM={ring:'Στεφάνι',disc:'Δίσκος',sphere:'Σφαίρα',slide:'Χωρίς τριβή'};
  const LANES=[['ring','#e0457b'],['disc','#2f6bff'],['sphere','#00a86b'],['slide','#a0a8c0']];
  let t=0,run=false,done=false,target=null,LOG=[];
  const cc=()=>CS[S.sh],Iv=()=>cc()*S.m*S.R*S.R;
  const al=()=>S.F*S.R/Iv(),om1=()=>al()*S.T,th1=()=>.5*al()*S.T*S.T;
  const ac=c=>g*Math.sin(S.phi*Math.PI/180)/(1+c),tEnd=c=>Math.sqrt(2*S.s/ac(c));
  const fr=()=>S.m*g*Math.sin(S.phi*Math.PI/180)*cc()/(1+cc());
  function vals(){const spin=S.sc==='spin',I=Iv();LOG.push({sc:S.sc,sh:S.sh,m:S.m,R:S.R,F:S.F,T:S.T,phi:S.phi,s:S.s,al:spin?al():ac(cc())/S.R});if(LOG.length>200)LOG.shift();api.out('I',fmt(I,3)+' kg·m²');
    if(spin){api.out('tau',fmt(S.F*S.R,2)+' N·m');api.out('al',fmt(al(),2)+' rad/s²');api.out('om',fmt(om1(),2)+' rad/s');api.out('th',fmt(th1(),2)+' rad');api.out('nr',fmt(th1()/(2*Math.PI),2));api.out('K',fmt(.5*I*om1()**2,2)+' J');
      ['a','tt','u','f','Kt','Kr'].forEach(k=>api.out(k,'–'));}
    else{const a=ac(cc()),tt=tEnd(cc()),u=a*tt;['tau','om','th','nr','K'].forEach(k=>api.out(k,'–'));api.out('al',fmt(a/S.R,2)+' rad/s²');api.out('a',fmt(a,2)+' m/s²');api.out('tt',fmt(tt,2)+' s');api.out('u',fmt(u,2)+' m/s');api.out('f',fmt(fr(),2)+' N');
      api.out('Kt',fmt(.5*S.m*u*u,2)+' J');api.out('Kr',fmt(.5*I*(u/S.R)**2,2)+' J');}
    const spinOnly=['tau','om','th','nr','K'],rollOnly=['a','tt','u','f','Kt','Kr'];
    spinOnly.forEach(k=>{const e=api.$(`[data-r="${k}"]`);if(e)e.parentElement.style.display=spin?'':'none';});rollOnly.forEach(k=>{const e=api.$(`[data-r="${k}"]`);if(e)e.parentElement.style.display=spin?'none':'';});}
  const dur=()=>S.sc==='spin'?S.T+2:tEnd(0)+.7;
  const ang=()=>t<S.T?.5*al()*t*t:th1()+om1()*(t-S.T);
  const omg=()=>al()*Math.min(t,S.T);
  const dist=c=>Math.min(S.s,.5*ac(c)*t*t);
  function playLab(){api.btn('play',run?UI.ico.pause+' Παύση':done?UI.ico.play+' Ξανά':t>0?UI.ico.play+' Συνέχεια':UI.ico.play+' Εκκίνηση');}
  function reset(){t=0;run=false;done=false;playLab();vals();}
    function wheel(c,x,y,R,k,ang,col,fast){c.save();c.translate(x,y);c.rotate(-ang);
    if(k==='ring'){c.strokeStyle='#16204a';c.lineWidth=Math.max(6,R*.2);c.beginPath();c.arc(0,0,R-3,0,7);c.stroke();c.strokeStyle=col;c.lineWidth=Math.max(4,R*.14);c.beginPath();c.arc(0,0,R-3,0,7);c.stroke();
      c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=Math.max(1.5,R*.04);c.beginPath();c.arc(0,0,R-3-R*.04,-.9,.1);c.stroke();
      if(R>20){c.strokeStyle='rgba(22,32,74,.5)';c.lineWidth=2;for(let i=0;i<6;i++){c.beginPath();c.moveTo(0,0);c.lineTo((R-5)*Math.cos(i*1.0472),(R-5)*Math.sin(i*1.0472));c.stroke();}}}
    else{const gr=c.createRadialGradient(-R*.3,-R*.3,2,0,0,R);gr.addColorStop(0,'#fff');gr.addColorStop(.3,col);gr.addColorStop(1,'#0b1030');c.fillStyle=gr;c.beginPath();c.arc(0,0,R,0,7);c.fill();c.strokeStyle='#16204a';c.lineWidth=Math.max(1.5,R*.05);c.stroke();
      if(k==='disc'&&R>20){c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=1.5;for(let q=.3;q<1;q+=.22){c.beginPath();c.arc(0,0,R*q,0,7);c.stroke();}}}
    if(fast){c.fillStyle='rgba(255,255,255,.12)';c.beginPath();c.arc(0,0,R,0,7);c.fill();}
    c.strokeStyle='#fff';c.lineWidth=Math.max(2.5,R*.08);c.lineCap='round';c.beginPath();c.moveTo(0,0);c.lineTo(R*.82,0);c.stroke();c.beginPath();c.moveTo(0,0);c.lineTo(-R*.82,0);c.stroke();
    c.fillStyle='#ffb547';c.strokeStyle='#16204a';c.lineWidth=2;c.beginPath();c.arc(R*.82,0,Math.max(3,R*.1),0,7);c.fill();c.stroke();c.restore();}
  function drawSpin(c,W,H){const cx=W/2,cy=(H-96)/2+14,R=Math.min(W*.3,(H-190)/2)*(.45+.55*S.R),th=ang();
    const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#27324f');bg.addColorStop(1,'#3b4a73');c.fillStyle=bg;c.fillRect(0,0,W,H);
    c.strokeStyle='rgba(255,255,255,.05)';c.lineWidth=1;for(let x=0;x<W;x+=24){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke();}for(let y=0;y<H;y+=24){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();}
    {const fy=cy+R+26;c.fillStyle='#7a5530';c.fillRect(0,fy,W,H-fy);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,fy,W,4);
     const g2=c.createLinearGradient(cx-18,0,cx+18,0);g2.addColorStop(0,'#6c779d');g2.addColorStop(.5,'#e4e9f7');g2.addColorStop(1,'#5b6795');c.fillStyle=g2;c.strokeStyle='#16204a';c.lineWidth=2.5;c.beginPath();c.moveTo(cx-10,cy);c.lineTo(cx-30,fy);c.lineTo(cx+30,fy);c.lineTo(cx+10,cy);c.closePath();c.fill();c.stroke();
     shadowE(c,cx+6,fy+6,R*.9,10,.3);}
    const wv=Math.abs(omg());if(wv>6){c.save();c.globalAlpha=Math.min(.35,(wv-6)/40);c.strokeStyle='#fff';c.lineWidth=3;for(let q=0;q<3;q++){c.beginPath();c.arc(cx,cy,R*(1.06+q*.04),th*-1+q,th*-1+q+1.1);c.stroke();}c.restore();}
    wheel(c,cx,cy,R,S.sh,th,S.sh==='ring'?'#e0457b':S.sh==='disc'?'#2f6bff':'#00a86b',wv>12);
    c.fillStyle='#e4e9f7';c.strokeStyle='#16204a';c.lineWidth=2;c.beginPath();c.arc(cx,cy,6,0,7);c.fill();c.stroke();
    c.setLineDash([4,4]);c.strokeStyle='#ff6b6b';c.lineWidth=2;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+R,cy);c.stroke();c.setLineDash([]);pill(c,cx+R/2,cy+16,'$R$ = '+fmt(S.R,2)+' m','#fff','#16204a',11);
    if(t<S.T||t===0)arrow(c,cx+R,cy,0,-Math.max(24,S.F*7),'#7c3aed','$F$');
    if(t>0){const w=omg();if(w>.05)pill(c,cx,cy-R-18,'$ω$ = '+fmt(w,1)+' rad/s','#16204a','#fff',12);}
    api.hud([['t',fmt(t,2)+' s'],['ω',fmt(omg(),2)+' rad/s'],['θ',fmt(th,1)+' rad']]);}
  function drawRoll(c,W,H){const ph=S.phi*Math.PI/180,r=11,laneH=34,x0=26,y0=W<500?118:44;const Lpx=Math.min((W-60)/Math.cos(ph),(H-96-y0-4*laneH-20)/Math.sin(ph));
    const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#27324f');bg.addColorStop(1,'#3b4a73');c.fillStyle=bg;c.fillRect(0,0,W,H);
    LANES.forEach(([k,col],i)=>{const oy=y0+i*laneH,ex=x0+Lpx*Math.cos(ph),ey=oy+Lpx*Math.sin(ph);
      c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(x0,oy+3);c.lineTo(ex,ey+3);c.stroke();c.strokeStyle=k===S.sh?'#f0c488':'#b98a55';c.lineWidth=k===S.sh?6:5;c.beginPath();c.moveTo(x0,oy);c.lineTo(ex,ey);c.stroke();c.strokeStyle='#4a2c12';c.lineWidth=1.2;c.beginPath();c.moveTo(x0,oy+3);c.lineTo(ex,ey+3);c.stroke();
      c.strokeStyle='#fff';c.setLineDash([3,3]);c.lineWidth=2;c.beginPath();c.moveTo(ex-Math.sin(ph)*14,ey+Math.cos(ph)*14);c.lineTo(ex+Math.sin(ph)*14,ey-Math.cos(ph)*14);c.stroke();c.setLineDash([]);
      c.fillStyle=col;c.font='800 11px Inter,system-ui';c.textAlign='left';c.textBaseline='middle';c.fillText(NM[k],x0+4,oy-8-(i?0:0));
      const cs=k==='slide'?0:CS[k],f=dist(cs)/S.s,px=x0+f*Lpx*Math.cos(ph)+Math.sin(ph)*r,py=oy+f*Lpx*Math.sin(ph)-Math.cos(ph)*r;
      if(k==='slide'){c.save();c.translate(px,py);c.rotate(ph);c.fillStyle=col;c.fillRect(-r,-r*.8,2*r,1.6*r);c.restore();}
      else wheel(c,px,py,r,k,dist(cs)/S.R*1.0,col);
      if(dist(cs)>=S.s-1e-9){pill(c,Math.min(W-40,ex+8),ey-14,fmt(tEnd(cs),2)+' s','#16204a','#fff',11);}});
    api.hud([['t',fmt(t,2)+' s'],['φ',S.phi+'°'],['s',fmt(S.s,1)+' m']]);}
  function draw(){const W=api.W,H=api.H,c=ctx;if(S.sc==='spin')drawSpin(c,W,H);else drawRoll(c,W,H);}
  function graph(){const spin=S.sc==='spin',te=dur();let series;
    if(spin){const A=S.plot==='a';const pts=[],n=100;let hi=0;for(let i=0;i<=n;i++){const tt=te*i/n,w=al()*Math.min(tt,S.T),th=tt<S.T?.5*al()*tt*tt:th1()+om1()*(tt-S.T);const v=A?w:th;hi=Math.max(hi,v);pts.push([tt,v]);}
      api.plot('plot',{xmax:te,ymin:0,ymax:Math.max(1,hi*1.1),xl:'t (s)',yl:A?'ω (rad/s)':'θ (rad)',series:[{pts,col:'#7c9cff',w:2.4},{pts:[[Math.min(t,te),A?omg():ang()]],col:'#ffb547',dot:1}]});}
    else{const A=S.plot==='a';series=LANES.map(([k,col])=>{const cs=k==='slide'?0:CS[k],te2=tEnd(cs),pts=[],n=60;for(let i=0;i<=n;i++){const tt=te2*i/n;pts.push([tt,A?.5*ac(cs)*tt*tt:ac(cs)*tt]);}return{pts,col,w:k===S.sh?3:1.8};});
      const xm=tEnd(0);api.plot('plot',{xmax:xm,ymin:0,ymax:A?S.s*1.05:ac(0)*xm*1.05,xl:'t (s)',yl:A?'x (m)':'u (m/s)',series});}}
  function lock(){const spin=S.sc==='spin',gm=api.isGame();['F','T'].forEach(k=>api.disable(k,!spin||gm));['phi','s'].forEach(k=>api.disable(k,spin||gm));}
  function newRound(){const typeF=api.G.level<3,list=[];
    for(const sh of['ring','disc','sphere'])for(const m of[1,2,3,4])for(const R of[.2,.25,.4,.5])for(const T of[1,2,3,4])for(let F=1;F<=10;F+=.5){const w=F*T/(CS[sh]*m*R);if(Math.abs(w*2-Math.round(w*2))<1e-9&&w>=2&&w<=40)list.push({sh,m,R,T,F,w});}
    const c=list[Math.random()*list.length|0];api.hideAns=true;api.set('sc','spin');api.set('sh',c.sh);api.set('m',c.m);api.set('R',c.R);['sc','sh','m','R','F','T','phi','s'].forEach(k=>api.disable(k,true));
    if(typeF){api.set('T',c.T);api.set('F',c.F===2?3:2);api.disable('F',false);target={k:'F',v:c.F};reset();
      api.game.goal('Το '+NM[c.sh].toLowerCase()+' έχει $m$ = <b>'+c.m+' kg</b>, $R$ = <b>'+fmt(c.R,2)+' m</b>. Ρύθμισε τη <b>δύναμη $F$</b> ώστε μετά από $t_1$ = <b>'+c.T+' s</b> να έχει <b>$ω$ = '+fmt(c.w,1)+' rad/s</b>. Πάτα <b>Έλεγχος</b>.','$ω = α_{γων} t_1$ με $α_{γων} = \\frac{F R}{I}$ και $I = c\\, m R^2$.');}
    else{api.set('F',c.F);api.set('T',c.T===2?3:2);api.disable('T',false);target={k:'T',v:c.T};reset();
      api.game.goal('Το '+NM[c.sh].toLowerCase()+' έχει $m$ = <b>'+c.m+' kg</b>, $R$ = <b>'+fmt(c.R,2)+' m</b> και η δύναμη είναι $F$ = <b>'+fmt(c.F,1)+' N</b>. Ρύθμισε τη <b>διάρκεια $t_1$</b> ώστε να φτάσει <b>$ω$ = '+fmt(c.w,1)+' rad/s</b>. Πάτα <b>Έλεγχος</b>.','$ω = α_{γων} t_1$, άρα $t_1 = \\frac{ω}{α_{γων}}$.');}}
  reset();lock();
  return{
   probe:()=>({log:LOG.slice(),ran:done,target}),probeReset(){LOG=[];},
   frame(dt){if(!api.W)return;if(run){const t0=t;t+=dt*(S.slow?.3:1);if(S.sc==='roll'){LANES.forEach(([k])=>{const te=tEnd(k==='slide'?0:CS[k]);if(t0<te&&t>=te)SFX.play('ding');});}else if(omg()>3&&((t*4)|0)!==((t0*4)|0))SFX.play('tick');if(t>=dur()){t=dur();run=false;done=true;playLab();}}draw();api.tick()&&graph();},
   act(a){if(a==='play'){api.coachOff();if(done){reset();run=true;}else run=!run;playLab();}
     if(a==='reset')reset();if(a==='slow'){S.slow=!S.slow;api.btn('slow',null,S.slow);}
     if(a==='check'&&api.isGame()&&!api.G.busy&&target){const ok=Math.abs(S[target.k]-target.v)<.02;api.hideAns=false;vals();run=true;playLab();
       if(ok)api.game.win(api.W/2,api.H/2.4,'ω = '+fmt(om1(),1)+' rad/s');else api.game.miss('Όχι ακριβώς','Βγήκε ω = '+fmt(om1(),1)+' rad/s',target.k==='F'?'Σωστό: $F$ = '+fmt(target.v,1)+' N':'Σωστό: $t_1$ = '+fmt(target.v,1)+' s');}},
   change(k){if(k==='_x'){reset();lock();return;}if(k==='sc')lock();reset();},
   mode(gm){api.hideAns=gm;if(!gm){target=null;api.set('sc','spin');api.set('sh','disc');api.set('m',4);api.set('R',.5);api.set('F',2);api.set('T',3);api.set('phi',30);api.set('s',4);['sc','sh','m','R'].forEach(k=>api.disable(k,false));lock();}reset();},
   newRound,
   hit(){return null;},cursor:()=>'default',tap(){api.tip();},
  };
 }});
