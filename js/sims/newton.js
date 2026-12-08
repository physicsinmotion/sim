/* ============ Ελεύθερη Πτώση και 2ος Νόμος του Newton (Α΄) ============ */
const PLAN={earth:['Γη',10,'#dff0ff','#bcd9f2'],moon:['Σελήνη',1.6,'#2a2f4a','#14172b'],mars:['Άρης',3.7,'#f6d9c3','#d9a784'],jup:['Δίας',24.8,'#f4e2c4','#d8b98a']};
reg({id:'newton',cls:'a',isNew:true,title:'Ελεύθερη Πτώση και Νόμος του Newton',sub:'Βαρύτητα · δύναμη · τριβή',game:true,
 secret:['tf','uf','Sf','ac','st','uu','xx'],
 desc:'Άφησε δύο σώματα να πέσουν σε Γη, Σελήνη, Άρη ή Δία. Μετά σύρε ένα κιβώτιο με δύναμη και τριβή και δες την επιτάχυνση.',
 art(c,w,h,col){c.fillStyle=col;[[.28,.2],[.28,.42],[.28,.64]].forEach(([x,y])=>{c.globalAlpha=.4+y*.6;c.beginPath();c.arc(w*x,h*y,8,0,7);c.fill();});c.globalAlpha=1;c.fillRect(w*.52,h*.5,34,24);arrow(c,w*.52,h*.62,-34,0,'#ffb547');arrow(c,w*.52+34,h*.62,40,0,col);},
 simple:['m1','m2','h','F','mu','m'],coach:'Ποιο πέφτει πρώτο, το βαρύ ή το ελαφρύ; Μάντεψε και άφησέ τα.',
 bar:`<button data-act="reset" title="Επαναφορά">${UI.ico.reset}</button>${UI.playBtn}<button data-act="slow" title="Αργή κίνηση">½×</button>`,
 gameActs:'<button data-act="check">Έλεγχος</button>',
 state:{sc:'fall',pl:'earth',h:20,m1:1,m2:5,m:5,F:20,mu:.2,vec:true,slow:false,plot:'a'},
 panel:
  UI.sec('Σκηνή','<div style="margin-bottom:12px">'+UI.seg('sc',[['fall','Ελεύθερη πτώση'],['push','2ος νόμος Newton']],'fall')+'</div>'+
   '<div>'+UI.seg('pl',[['earth','Γη'],['moon','Σελήνη'],['mars','Άρης'],['jup','Δίας']],'earth')+'<div style="height:12px"></div></div>'+
   UI.range('h','Ύψος $h$',2,50,1,20,'m',0)+UI.range('m1','Μάζα σώματος 1',.5,10,.5,1,'kg',1)+UI.range('m2','Μάζα σώματος 2',.5,10,.5,5,'kg',1)+
   UI.range('m','Μάζα κιβωτίου $m$',1,10,1,5,'kg',0)+UI.range('F','Δύναμη $F$',0,60,.5,20,'N',1)+UI.range('mu','Συντελεστής τριβής $μ$',0,.6,.05,.2,'',2))+
  UI.sec('Εμφάνιση',UI.sw('vec','Δυνάμεις','#e53935',true))+
  UI.sec('Μεγέθη',UI.res([['gg','Επιτάχυνση βαρύτητας $g$'],['tf','Χρόνος πτώσης $t$'],['uf','Ταχύτητα στο έδαφος $u$'],
   ['Wt','Βάρος $w = mg$'],['N','Κάθετη δύναμη $N$'],['Tm','Μέγιστη τριβή $T_{max} = μN$'],['Sf','Συνισταμένη $ΣF$'],['ac','Επιτάχυνση $α$'],['st','Κατάσταση'],['uu','Ταχύτητα $u$'],['xx','Μετατόπιση $x$']]))+
  UI.plot('plot','Διάγραμμα',[['a','$u$ – $t$'],['b','$y$ ή $x$ – $t$']],'a')+
  UI.theory('Ελεύθερη πτώση (χωρίς αντίσταση αέρα): $α = g$, $u = g t$, $y = \\frac{1}{2} g t^2$, $t = \\sqrt{\\frac{2h}{g}}$, $u = \\sqrt{2 g h}$. Δεν εξαρτώνται από τη μάζα.<br>$g$: Γη 10, Σελήνη 1,6, Άρης 3,7, Δίας 24,8 m/s².<br>2ος νόμος: $ΣF = m α$. Βάρος $w = m g$.<br>Τριβή ολίσθησης: $T = μ N$, με $N = m g$ σε οριζόντιο επίπεδο, αντίθετη στην κίνηση.<br>Με $F \\leq μ N$ το σώμα μένει ακίνητο και η τριβή ισούται με $F$. Με $F > μ N$: $α = \\frac{F - μ m g}{m}$.<br>$u = α t$ και $x = \\frac{1}{2} α t^2$.'),
 build(api){
  const {S,ctx}=api;
  let t=0,run=false,done=false,target=null,checkAt=null,LOG=[],trail=[];
  const gv=()=>PLAN[S.pl][1],fall=()=>S.sc==='fall',tf=()=>Math.sqrt(2*S.h/gv()),Tm=()=>S.mu*S.m*10;
  const moving=()=>S.F>Tm()+1e-9,ac=()=>moving()?(S.F-Tm())/S.m:0,TEND=6;
  const show=(k,on)=>{const e=api.$(`[data-k="${k}"]`);if(e)e.closest('.ctl').style.display=on?'':'none';};
  function layout(){['h','m1','m2'].forEach(k=>show(k,fall()));['m','F','mu'].forEach(k=>show(k,!fall()));const sg=api.$('[data-seg="pl"]');if(sg)sg.parentElement.style.display=fall()?'':'none';
    ['gg','tf','uf'].forEach(k=>{const e=api.$(`[data-r="${k}"]`);if(e)e.parentElement.style.display=fall()?'':'none';});['Wt','N','Tm','Sf','ac','st','uu','xx'].forEach(k=>{const e=api.$(`[data-r="${k}"]`);if(e)e.parentElement.style.display=fall()?'none':'';});}
  const tt=()=>fall()?Math.min(t,tf()):Math.min(t,TEND),xx=()=>.5*ac()*tt()*tt(),uu=()=>ac()*tt();
  function vals(){api.out('gg',fmt(gv(),1)+' m/s²');api.out('tf',fmt(tf(),2)+' s');api.out('uf',fmt(gv()*tf(),2)+' m/s');
    api.out('Wt',fmt(S.m*10,0)+' N');api.out('N',fmt(S.m*10,0)+' N');api.out('Tm',fmt(Tm(),1)+' N');api.out('Sf',moving()?fmt(S.F-Tm(),1)+' N':'0 N');api.out('ac',fmt(ac(),2)+' m/s²');
    api.out('st',moving()?'Κινείται':'Ακίνητο (τριβή = '+fmt(S.F,1)+' N)');api.out('uu',fmt(uu(),2)+' m/s');api.out('xx',fmt(xx(),2)+' m');
    LOG.push({sc:S.sc,pl:S.pl,h:S.h,m1:S.m1,m2:S.m2,m:S.m,F:S.F,mu:S.mu,tf:tf(),a:ac()});if(LOG.length>200)LOG.shift();}
  function playLab(){api.btn('play',run?UI.ico.pause+' Παύση':done?UI.ico.play+' Ξανά':t>0?UI.ico.play+' Συνέχεια':UI.ico.play+' Εκκίνηση');}
  function reset(){t=0;run=false;done=false;trail=[];playLab();vals();}
  const rad=m=>11+m*2.4;
  function drawFall(c,W,H){const P=PLAN[S.pl],gy=H-70,top=60,sc=(gy-top)/S.h;sky(c,W,H,P[2],P[3]);
    c.fillStyle=S.pl==='moon'?'#8a8fa8':'#7a8aa8';c.fillRect(0,gy,W,H-gy);c.fillStyle='rgba(22,32,74,.25)';c.fillRect(0,gy,W,3);
    c.strokeStyle=S.pl==='moon'?'rgba(255,255,255,.6)':'rgba(22,32,74,.5)';c.fillStyle=c.strokeStyle;c.lineWidth=1.5;c.font='700 11px Inter,system-ui';c.textAlign='left';c.textBaseline='middle';
    const st=S.h>30?10:S.h>12?5:2;for(let k=0;k<=S.h;k+=st){const y=gy-k*sc;c.beginPath();c.moveTo(14,y);c.lineTo(28,y);c.stroke();c.fillText(k+' m',32,y);}
    const y=Math.min(t,tf()),h0=S.h-.5*gv()*y*y;const xs=[W*.4,W*.65],ms=[S.m1,S.m2],cols=['#2f6bff','#e0457b'];
    trail.forEach(q=>{xs.forEach((x,i)=>{c.fillStyle=cols[i];c.globalAlpha=.35;c.beginPath();c.arc(x,gy-q*sc,3.5,0,7);c.fill();});});c.globalAlpha=1;
    xs.forEach((x,i)=>{const r=rad(ms[i]),py=gy-h0*sc-r;const gr=c.createRadialGradient(x-r*.3,py-r*.3,2,x,py,r);gr.addColorStop(0,'#fff');gr.addColorStop(.35,cols[i]);gr.addColorStop(1,'#16204a');c.fillStyle=gr;c.beginPath();c.arc(x,py,r,0,7);c.fill();
      c.fillStyle='#16204a';c.font='800 11px Inter,system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(fmt(ms[i],1)+' kg',x-r-26,py);
      if(S.vec){const k=Math.min(1,ms[i]*10/100)*60+16;arrow(c,x+r+10,py,0,k,'#7c3aed','$w$');}});
    pill(c,W*.52,gy-h0*sc-4,'$y$ = '+fmt(h0,1)+' m','#fff','#16204a',11);
    api.hud([['t',fmt(y,2)+' s'],['u',fmt(gv()*y,1)+' m/s'],['g',fmt(gv(),1)+' m/s²']]);}
  function drawPush(c,W,H){const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#f1f7ff');bg.addColorStop(1,'#cfe2f7');c.fillStyle=bg;c.fillRect(0,0,W,H);
    const fy=H*.52,bw=44+S.m*5,bh=34+S.m*4,x=W*.42,sc=34;c.fillStyle='#b5c7e6';c.fillRect(0,fy+bh/2,W,H);c.fillStyle='rgba(22,32,74,.2)';c.fillRect(0,fy+bh/2,W,3);
    const off=xx()*sc;c.strokeStyle='rgba(22,32,74,.5)';c.fillStyle='#16204a';c.lineWidth=2;c.font='700 11px Inter,system-ui';c.textAlign='center';c.textBaseline='top';
    for(let m=0;m<60;m++){const px=x-off+m*sc-4*sc;if(px<-20||px>W+20)continue;c.beginPath();c.moveTo(px,fy+bh/2+3);c.lineTo(px,fy+bh/2+(m%5===0?16:9));c.stroke();if(m%5===0)c.fillText((m-4)+' m',px,fy+bh/2+19);}
    const g2=c.createLinearGradient(0,fy-bh/2,0,fy+bh/2);g2.addColorStop(0,'#ffcf6b');g2.addColorStop(1,'#ff9a1f');c.fillStyle=g2;c.strokeStyle='#16204a';c.lineWidth=3;c.beginPath();c.roundRect(x-bw/2,fy-bh/2,bw,bh,8);c.fill();c.stroke();
    c.fillStyle='#16204a';c.font='800 14px Inter,system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(fmt(S.m,0)+' kg',x,fy);
    if(S.vec){const k=1.6;arrow(c,x+bw/2,fy-6,S.F*k,0,'#7c3aed','$F$');const Tf=moving()?Tm():S.F;arrow(c,x-bw/2,fy+bh/2-8,-Tf*k,0,'#e53935','$T$');
      arrow(c,x-bw*.22,fy-bh/2,0,-Math.min(70,S.m*10*.6+10),'#00a86b','$N$');arrow(c,x+bw*.22,fy+bh/2,0,Math.min(70,S.m*10*.6+10),'#00a86b','$w$');}
    if(moving()&&t>0&&!done&&uu()>.3)pill(c,x,fy-bh/2-82,'$u$ = '+fmt(uu(),1)+' m/s','#16204a','#fff',12);
    api.hud([['t',fmt(tt(),2)+' s'],['x',api.hideAns?'?':fmt(xx(),2)+' m'],['u',api.hideAns?'?':fmt(uu(),2)+' m/s'],['α',api.hideAns?'?':fmt(ac(),2)+' m/s²']]);}
  function draw(){const c=ctx;if(fall())drawFall(c,api.W,api.H);else drawPush(c,api.W,api.H);}
  function graph(){let ser,te,yl,ym,xl='t (s)';
    if(fall()){te=tf();const A=S.plot==='b',pts=[],n=60;for(let i=0;i<=n;i++){const q=te*i/n;pts.push([q,A?S.h-.5*gv()*q*q:gv()*q]);}ym=A?S.h:gv()*te;yl=A?'y (m)':'u (m/s)';
      ser=[{pts,col:'#2f6bff',w:2.4},{pts:[[Math.min(t,te),A?S.h-.5*gv()*Math.min(t,te)**2:gv()*Math.min(t,te)]],col:'#ffb547',dot:1}];}
    else{te=TEND;const A=S.plot==='a',pts=[],n=60;for(let i=0;i<=n;i++){const q=te*i/n;pts.push([q,A?ac()*q:.5*ac()*q*q]);}ym=Math.max(1,A?ac()*te:.5*ac()*te*te);yl=A?'u (m/s)':'x (m)';
      ser=[{pts,col:'#e0457b',w:2.4},{pts:[[tt(),A?uu():xx()]],col:'#ffb547',dot:1}];}
    api.plot('plot',{xmax:te,ymin:0,ymax:ym*1.1,xl,yl,series:ser});}
  function newRound(){const lvl=api.G.level,opts=[];api.hideAns=true;api.set('sc','push');layout();
    for(const m of[2,4,5,10])for(const mu of[.1,.2,.3])for(const a of[1,2,3]){const F=m*(a+mu*10);if(F<=60)opts.push({m,mu,a,F});}
    const o=opts[Math.random()*opts.length|0];['sc','pl','m','F','mu'].forEach(k=>api.disable(k,true));api.set('m',o.m);
    if(lvl<3){api.set('mu',o.mu);api.set('F',Math.round(o.F/2));api.disable('F',false);target={k:'F',v:o.F};reset();
      api.game.goal(`Κιβώτιο <b>$m$ = ${o.m} kg</b> με $μ$ = ${fmt(o.mu,1)}. Ρύθμισε τη <b>δύναμη $F$</b> ώστε να αποκτά επιτάχυνση <b>$α$ = ${o.a} m/s²</b>. Πάτα <b>Έλεγχος</b>.`,'$ΣF = m α$ ⇒ $F - μ m g = m α$ ⇒ $F = m (α + μ g)$, με $g$ = 10 m/s².');}
    else{api.set('F',o.F);api.set('mu',o.mu===.2?.1:.2);api.disable('mu',false);target={k:'mu',v:o.mu};reset();
      api.game.goal(`Κιβώτιο <b>$m$ = ${o.m} kg</b>. Με <b>$F$ = ${fmt(o.F,0)} N</b> αποκτά επιτάχυνση <b>$α$ = ${o.a} m/s²</b>. Ρύθμισε τον <b>συντελεστή τριβής $μ$</b> και πάτα <b>Έλεγχος</b>.`,'$F - μ m g = m α$ ⇒ $μ = \\frac{F - m α}{m g}$');}}
  layout();vals();playLab();
  return{
   probe:()=>({runs:LOG.slice(),t,run,done,target}),probeReset(){LOG=[];},
   frame(dt){if(!api.W)return;if(run){const k=S.slow?.35:1,before=t;t+=dt*k;
      if(fall()){if(Math.floor(before/.25)<Math.floor(Math.min(t,tf())/.25))trail.push(S.h-.5*gv()*Math.min(t,tf())**2);if(t>=tf()){t=tf();run=false;done=true;playLab();FX.burst(api.W*.5,api.H-70,{n:14,spread:Math.PI,a0:-Math.PI,v:100,col:'rgba(150,110,70,',r:3});}}
      else if(t>=TEND){t=TEND;run=false;done=true;playLab();}}
     if(checkAt&&t>=2){checkAt=null;const ok=Math.abs(S[target.k]-target.v)<=(target.k==='F'?.26:.026);
       if(ok)api.game.win(api.W*.42,api.H*.5,'Σωστός υπολογισμός');else api.game.miss('Δεν βγαίνει η επιτάχυνση',`Με αυτή την τιμή $α$ = ${fmt(ac(),2)} m/s²`,target.k==='F'?`Σωστό: $F$ = ${fmt(target.v,0)} N`:`Σωστό: $μ$ = ${fmt(target.v,1)}`);}
     draw();const tk=api.tick();if(tk&&!fall()){api.out('uu',fmt(uu(),2)+' m/s');api.out('xx',fmt(xx(),2)+' m');}if(tk)graph();},
   act(a){if(a==='reset'){reset();return;}if(a==='slow'){S.slow=!S.slow;api.btn('slow',null,S.slow);return;}
     if(a==='play'){api.coachOff();if(done){reset();}run=!run;playLab();}
     if(a==='check'&&api.isGame()&&!api.G.busy&&target){api.hideAns=false;vals();reset();run=true;checkAt=1;playLab();}},
   change(k){if(k==='_x'){reset();layout();return;}if(k==='sc'){layout();reset();return;}if(['pl','h','m1','m2','m','F','mu'].includes(k))reset();else vals();},
   mode(gm){api.hideAns=gm;['sc','pl','h','m1','m2','m','F','mu'].forEach(k=>api.disable(k,gm));if(!gm){target=null;checkAt=null;api.set('sc','fall');api.set('pl','earth');api.set('h',20);api.set('m1',1);api.set('m2',5);api.set('m',5);api.set('F',20);api.set('mu',.2);layout();}reset();},
   newRound,
   hit(){return null;},cursor:()=>'default',down(){},drag(){},up(){},tap(){api.tip();},
  };
 }});
