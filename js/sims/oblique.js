/* ============ Πλάγιες Κρούσεις (Γ΄) ============ */
reg({id:'oblique',cls:'c',isNew:true,title:'Πλάγιες Κρούσεις',sub:'Ορμή σε δύο διαστάσεις',game:true,
 secret:['px1','py1','K1','Q','v1','v2','th','fi'],
 desc:'Κρούσεις στο επίπεδο. Η ορμή διατηρείται ξεχωριστά στον άξονα $x$ και στον $y$. Δες τις γωνίες και τις συνιστώσες.',
 art(c,w,h,col){const y=h/2;c.lineWidth=2.5;c.fillStyle=col;c.beginPath();c.arc(w*.28,y,14,0,7);c.fill();c.fillStyle='#ffb547';c.beginPath();c.arc(w*.55,y-6,11,0,7);c.fill();
   const ar=(x1,y1,x2,y2,cc)=>{c.strokeStyle=cc;c.fillStyle=cc;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();const a=Math.atan2(y2-y1,x2-x1);c.beginPath();c.moveTo(x2+6*Math.cos(a),y2+6*Math.sin(a));c.lineTo(x2-4*Math.cos(a)+5*Math.sin(a),y2-4*Math.sin(a)-5*Math.cos(a));c.lineTo(x2-4*Math.cos(a)-5*Math.sin(a),y2-4*Math.sin(a)+5*Math.cos(a));c.fill();};
   ar(w*.55,y-6,w*.84,y-34,'#ffb547');ar(w*.28,y,w*.5,y+30,col);c.setLineDash([3,4]);c.strokeStyle='rgba(255,255,255,.4)';c.beginPath();c.moveTo(w*.08,y);c.lineTo(w*.3,y);c.stroke();c.setLineDash([]);},
 coach:'Διάλεξε ελαστική ή πλαστική κρούση, άλλαξε μάζες και γωνία και πάτα ▶. Δες πώς φεύγουν τα σώματα.',
 bar:`<button data-act="reset" title="Επαναφορά">${UI.ico.reset}</button>${UI.playBtn}<button data-act="slow" title="Αργή κίνηση">½×</button>`,
 state:{sc:'el',m1:2,m2:2,u1:5,u2:3,ph:30,uv:true,pv:true,trail:true,slow:false,plot:'py'},
 panel:
  UI.sec('Είδος κρούσης','<div style="margin-bottom:14px">'+UI.seg('sc',[['el','Ελαστική πλάγια'],['pl','Πλαστική κάθετων']],'el')+'</div><p class="note">Ελαστική: το σώμα 2 είναι ακίνητο και η ευθεία των κέντρων σχηματίζει γωνία $φ$ με τον άξονα $x$. Πλαστική: το 1 κινείται κατά $x$ και το 2 κατά $y$.</p>')+
  UI.sec('<span style="color:#5b8cff">●</span> Σώμα 1',UI.range('m1','Μάζα $m_1$',.5,5,.5,2,'kg',1)+UI.range('u1','Ταχύτητα $u_1$ (κατά $x$)',1,6,.5,5,'m/s',1))+
  UI.sec('<span style="color:#ff8f00">●</span> Σώμα 2',UI.range('m2','Μάζα $m_2$',.5,5,.5,2,'kg',1)+UI.range('u2','Ταχύτητα $u_2$ (κατά $y$)',1,5,.5,3,'m/s',1)+UI.range('ph','Γωνία κρούσης $φ$',-60,60,5,30,'°',0))+
  UI.sec('Εμφάνιση',UI.sw('uv','Ταχύτητες $u$','#00a86b',true)+UI.sw('pv','Ορμές $p$','#7c3aed',true)+UI.sw('trail','Ίχνος','#7c9cff',true))+
  UI.sec('Αποτελέσματα',UI.res([['px0','Ορμή πριν $p_x$'],['py0','Ορμή πριν $p_y$'],['px1','Ορμή μετά $p_x$'],['py1','Ορμή μετά $p_y$'],['K0','Κινητική πριν $K$'],['K1','Κινητική μετά $K$'],['Q','Απώλεια $Q$'],['v1','Ταχύτητα $u_1′$'],['v2','Ταχύτητα $u_2′$'],['th','Γωνία μεταξύ $u_1′$ και $u_2′$'],['fi','Κατεύθυνση συσσωματώματος $φ$']]))+
  UI.plot('plot','Διάγραμμα',[['px','$p_x$ – $t$'],['py','$p_y$ – $t$']],'py')+
  '<div style="display:flex;gap:14px;font-size:12px;color:#a9a0d0;margin:-4px 0 10px"><span><i class="dot" style="background:#7c9cff"></i>σώμα 1</span><span><i class="dot" style="background:#ffb547"></i>σώμα 2</span><span><i class="dot" style="background:#e8e3ff"></i>σύνολο</span></div>'+
  UI.theory('Η ορμή είναι διάνυσμα και διατηρείται σε κάθε κρούση, <b>ξεχωριστά σε κάθε άξονα</b>:<br>$p_{x,πριν} = p_{x,μετά}$ και $p_{y,πριν} = p_{y,μετά}$, με $p_x = m u_x$, $p_y = m u_y$.<br>Μέτρο και γωνία: $p = \\sqrt{p_x^2 + p_y^2}$, $\\text{εφ}φ = \\frac{p_y}{p_x}$.<br>Ελαστική κρούση ίσων μαζών με ακίνητο σώμα: τα σώματα φεύγουν <b>κάθετα</b> ($θ_1 + θ_2 = 90°$).<br>Πλαστική κρούση: $\\vec{V} = \\frac{\\vec{p}_{ολ}}{m_1 + m_2}$, οπότε $V = \\frac{\\sqrt{(m_1 u_1)^2 + (m_2 u_2)^2}}{m_1 + m_2}$ και $\\text{εφ}φ = \\frac{m_2 u_2}{m_1 u_1}$.<br>Απώλεια: $Q = K_{πριν} - K_{μετά}$.'),
 build(api){
  const {S,ctx}=api;
  const R=m=>.28+.1*Math.sqrt(m),D2=Math.PI/180;
  let b1,b2,t=0,run=false,hit=false,done=false,thit=0,goal=null,outcome=null;
  let tr1=[],tr2=[],hist=[],RUNS=[];
  let sc=50,cx=0,cy=0;const SX=x=>cx+x*sc,SY=y=>cy-y*sc;
  const body=(x,y,vx,vy,m)=>({x,y,vx,vy,m,r:R(m)});
  const T0=.7;
  function init(){if(S.sc==='el'){const D=R(S.m1)+R(S.m2);b1=body(-4.5,0,S.u1,0,S.m1);b2=body(0,D*Math.sin(S.ph*D2),0,0,S.m2);}
    else{b1=body(-S.u1*T0,0,S.u1,0,S.m1);b2=body(0,-S.u2*T0,0,S.u2,S.m2);}}
  const P=()=>[b1.m*b1.vx+b2.m*b2.vx,b1.m*b1.vy+b2.m*b2.vy];
  const K=()=>.5*b1.m*(b1.vx**2+b1.vy**2)+.5*b2.m*(b2.vx**2+b2.vy**2);
  const sp=(x,y)=>Math.hypot(x,y);
  /* θεωρητικό αποτέλεσμα (ίδιος τύπος με την κίνηση) */
  function calc(){const m1=S.m1,m2=S.m2;let v1,v2;
    if(S.sc==='pl'){const M=m1+m2,Vx=m1*S.u1/M,Vy=m2*S.u2/M;v1=[Vx,Vy];v2=[Vx,Vy];}
    else{const c=Math.cos(S.ph*D2),s=Math.sin(S.ph*D2),j=2*S.u1*c/(1/m1+1/m2);v1=[S.u1-j/m1*c,-j/m1*s];v2=[j/m2*c,j/m2*s];}
    return{v1,v2};}
  const P0=()=>S.sc==='pl'?[S.m1*S.u1,S.m2*S.u2]:[S.m1*S.u1,0];
  const K0=()=>S.sc==='pl'?.5*S.m1*S.u1**2+.5*S.m2*S.u2**2:.5*S.m1*S.u1**2;
  const ang=(x,y)=>Math.atan2(y,x)/D2;
  const vt=v=>sp(v[0],v[1])<1e-6?'ακίνητο':fmt(sp(v[0],v[1]),2)+' m/s, '+fmt(ang(v[0],v[1]),0)+'°';
  function vals(){const p0=P0(),c=calc(),pl=S.sc==='pl';
    api.out('px0',fmt(p0[0],2)+' kg·m/s');api.out('py0',fmt(p0[1],2)+' kg·m/s');api.out('K0',fmt(K0(),2)+' J');
    const px=S.m1*c.v1[0]+S.m2*c.v2[0],py=S.m1*c.v1[1]+S.m2*c.v2[1],K1=.5*S.m1*sp(c.v1[0],c.v1[1])**2+.5*S.m2*sp(c.v2[0],c.v2[1])**2;
    api.out('px1',fmt(px,2)+' kg·m/s');api.out('py1',fmt(py,2)+' kg·m/s');api.out('K1',fmt(K1,2)+' J');api.out('Q',fmt(Math.max(0,K0()-K1),2)+' J');
    if(pl){api.out('v1',fmt(sp(c.v1[0],c.v1[1]),2)+' m/s (κοινή)');api.out('v2','ίδια με το σώμα 1');api.out('th','–');api.out('fi',fmt(ang(c.v1[0],c.v1[1]),1)+'°');}
    else{api.out('v1',vt(c.v1));api.out('v2',vt(c.v2));const a=sp(c.v1[0],c.v1[1])*sp(c.v2[0],c.v2[1]);
      api.out('th',a<1e-9?'–':fmt(Math.acos(clamp((c.v1[0]*c.v2[0]+c.v1[1]*c.v2[1])/a,-1,1))/D2,1)+(a<1e-9?'':'°'));api.out('fi','–');}}
  function playLab(){api.btn('play',run?UI.ico.pause+' Παύση':done?UI.ico.play+' Ξανά':t>0?UI.ico.play+' Συνέχεια':UI.ico.play+' Εκκίνηση');}
  function reset(){init();t=0;run=false;hit=false;done=false;thit=0;outcome=null;tr1=[];tr2=[];hist=[];playLab();vals();}
  const move=(b,d)=>{b.x+=b.vx*d;b.y+=b.vy*d;};
  function collide(){const c=calc();b1.vx=c.v1[0];b1.vy=c.v1[1];b2.vx=c.v2[0];b2.vy=c.v2[1];hit=true;thit=t;
    const p=P(),k=K(),pl=S.sc==='pl',a1=Math.abs(ang(b1.vx,b1.vy)),a2=ang(b2.vx,b2.vy);outcome={p,k};
    RUNS.push({sc:S.sc,m1:S.m1,m2:S.m2,u1:S.u1,u2:S.u2,ph:S.ph,th:pl?0:Math.acos(clamp((b1.vx*b2.vx+b1.vy*b2.vy)/Math.max(1e-9,sp(b1.vx,b1.vy)*sp(b2.vx,b2.vy)),-1,1))/D2,fi:ang(b1.vx,b1.vy),px:p[0],py:p[1]});if(RUNS.length>40)RUNS.shift();
    SFX.play(pl?'thud':'crash');if(!V3off)FX.sparks(SX((b1.x+b2.x)/2),SY((b1.y+b2.y)/2));
    if(api.isGame()&&goal){const f=ang(b1.vx,b1.vy);
      if(Math.abs(f-45)<=.6)api.game.win(SX(b1.x),SY(b1.y),'Κατεύθυνση '+fmt(f,1)+'°');
      else{api.game.miss('Άστοχο!','Βγήκε φ = '+fmt(f,1)+'° αντί για 45°',goal.reveal);setTimeout(()=>{if(api.isGame()&&!api.G.busy)reset();},1700);}}
    else api.banner(pl?'Πλαστική κρούση':'Ελαστική κρούση',pl?'Χάθηκαν '+fmt(Math.max(0,K0()-k),2)+' J':'Η κινητική ενέργεια διατηρήθηκε',2400);}
  const V3off=true;
  function finish(){if(done)return;done=true;run=false;playLab();
    if(!hit){if(api.isGame()&&goal){api.game.miss('Δεν έγινε κρούση','Τα σώματα δεν συναντήθηκαν.',goal.reveal);setTimeout(()=>{if(api.isGame()&&!api.G.busy)reset();},1700);}else api.banner('Δεν συγκρούστηκαν','Άλλαξε τη γωνία $φ$.',2400);}}
  function advance(d){let rem=d;
    if(!hit){const rx=b2.x-b1.x,ry=b2.y-b1.y,wx=b2.vx-b1.vx,wy=b2.vy-b1.vy,RR=b1.r+b2.r,a=wx*wx+wy*wy,b=2*(rx*wx+ry*wy),c=rx*rx+ry*ry-RR*RR;
      if(a>1e-9&&b<0&&c>0){const disc=b*b-4*a*c;if(disc>=0){const tau=(-b-Math.sqrt(disc))/(2*a);if(tau>=0&&tau<=d){move(b1,tau);move(b2,tau);rem=d-tau;collide();}}}}
    move(b1,rem);move(b2,rem);
    const out=b=>Math.abs(b.x)>8.5||Math.abs(b.y)>5;
    if(out(b1)&&out(b2))finish();else if(hit&&t-thit>7)finish();else if(!hit&&t>30)finish();}
  function record(){const p1x=b1.m*b1.vx,p2x=b2.m*b2.vx,p1y=b1.m*b1.vy,p2y=b2.m*b2.vy;hist.push([t,p1x,p2x,p1x+p2x,p1y,p2y,p1y+p2y]);if(hist.length>1600)hist.shift();
    tr1.push([b1.x,b1.y]);tr2.push([b2.x,b2.y]);if(tr1.length>500){tr1.shift();tr2.shift();}}
  function puck(c,x,y,r,col){const g=c.createRadialGradient(x-r*.35,y-r*.35,1,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.4,col);g.addColorStop(1,'#16204a');c.fillStyle='rgba(0,0,0,.15)';c.beginPath();c.ellipse(x+3,y+5,r,r*.85,0,0,7);c.fill();c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();}
  const ku=()=>sc*.22,kp=()=>sc*.05;
  function hud(){const p=P();api.hud([['t',fmt(t,2)+' s'],['p_x',fmt(p[0],2)+' kg·m/s'],['p_y',fmt(p[1],2)+' kg·m/s']]);}
  function draw(){const W=api.W,H=api.H,c=ctx;cx=W/2;cy=(H-70)/2+8;sc=Math.max(20,Math.min(W*.94/13,(H-130)/7.4));
    const bg=c.createRadialGradient(cx,cy,10,cx,cy,Math.max(W,H)*.7);bg.addColorStop(0,'#f4fbff');bg.addColorStop(1,'#bfe3f7');c.fillStyle=bg;c.fillRect(0,0,W,H);
    c.fillStyle='rgba(255,255,255,.55)';c.strokeStyle='rgba(30,136,229,.35)';c.lineWidth=3;c.beginPath();c.roundRect(SX(-6.5),SY(3.7),13*sc,7.4*sc,16);c.fill();c.stroke();
    c.strokeStyle='rgba(22,32,74,.1)';c.lineWidth=1;for(let x=-6;x<=6;x++){c.beginPath();c.moveTo(SX(x),SY(3.7));c.lineTo(SX(x),SY(-3.7));c.stroke();}for(let y=-3;y<=3;y++){c.beginPath();c.moveTo(SX(-6.5),SY(y));c.lineTo(SX(6.5),SY(y));c.stroke();}
    c.strokeStyle='rgba(22,32,74,.35)';c.lineWidth=1.5;c.setLineDash([4,5]);c.beginPath();c.moveTo(SX(-6.5),SY(0));c.lineTo(SX(6.5),SY(0));c.stroke();c.beginPath();c.moveTo(SX(0),SY(3.7));c.lineTo(SX(0),SY(-3.7));c.stroke();c.setLineDash([]);
    c.fillStyle='rgba(22,32,74,.55)';c.font='700 11px Inter,system-ui';c.textAlign='left';c.fillText('x',SX(6.5)-14,SY(0)-6);c.fillText('y',SX(0)+6,SY(3.7)+14);
    if(S.trail){const tr=(arr,col)=>{if(arr.length<2)return;c.strokeStyle=col;c.lineWidth=3;c.lineCap='round';c.beginPath();arr.forEach((p,i)=>i?c.lineTo(SX(p[0]),SY(p[1])):c.moveTo(SX(p[0]),SY(p[1])));c.stroke();};tr(tr1,'rgba(91,140,255,.5)');tr(tr2,'rgba(255,143,0,.5)');}
    if(S.sc==='el'&&!hit){const ph=S.ph*D2,D=b1.r+b2.r;c.strokeStyle='rgba(229,57,53,.6)';c.setLineDash([5,5]);c.lineWidth=2;c.beginPath();c.moveTo(SX(b2.x-D*Math.cos(ph)-.6*Math.cos(ph)),SY(b2.y-D*Math.sin(ph)-.6*Math.sin(ph)));c.lineTo(SX(b2.x+.9*Math.cos(ph)),SY(b2.y+.9*Math.sin(ph)));c.stroke();c.setLineDash([]);}
    [[b1,'#3d5cff'],[b2,'#ff8f00']].forEach(([b,col])=>puck(c,SX(b.x),SY(b.y),b.r*sc,col));
    const idle=t===0&&!hit;[[b1,S.m1,'1'],[b2,S.m2,'2']].forEach(([b,m,n])=>{if(idle)pill(c,SX(b.x),SY(b.y)+b.r*sc+16,'$m_'+n+'$ = '+fmt(m,1)+' kg','#fff','#16204a',11);else TX.draw(c,'$m_'+n+'$',SX(b.x),SY(b.y)+b.r*sc+12,15,'#16204a','center');});
    const pr=hit?'′':'';
    [[b1,'1'],[b2,'2']].forEach(([b,n])=>{const x=SX(b.x),y=SY(b.y);
      if(S.uv&&sp(b.vx,b.vy)>.01)arrow(c,x,y,b.vx*ku(),-b.vy*ku(),'#00a86b','$u_'+n+pr+'$');
      if(S.pv&&sp(b.vx,b.vy)>.01){const k=kp()*b.m;arrow(c,x,y-b.r*sc-12,b.vx*k,-b.vy*k,'#7c3aed','$p_'+n+pr+'$',{off:-12});}});
    hud();}
  function graph(){const X=S.plot==='px',a=X?[1,2,3]:[4,5,6];let lo=0,hi=0;hist.forEach(h=>a.forEach(i=>{lo=Math.min(lo,h[i]);hi=Math.max(hi,h[i]);}));
    const pad=Math.max(.5,(hi-lo)*.08);api.plot('plot',{xmax:Math.max(4,t),ymin:lo-pad,ymax:hi+pad,xl:'t (s)',yl:X?'p_x (kg·m/s)':'p_y (kg·m/s)',series:[{pts:hist.map(h=>[h[0],h[a[0]]]),col:'#7c9cff'},{pts:hist.map(h=>[h[0],h[a[1]]]),col:'#ffb547'},{pts:hist.map(h=>[h[0],h[a[2]]]),col:'#e8e3ff',dash:[6,4],w:2}]});}
  function lock(){const pl=S.sc==='pl';api.disable('u2',!pl||api.isGame());api.disable('ph',pl||api.isGame());}
  /* ---- παιχνίδι: κάθετες κινήσεις, πλαστική κρούση, φ = 45° ---- */
  function newRound(){const typeP=api.G.level<3,list=[],half=v=>Math.abs(v*2-Math.round(v*2))<1e-9;
    for(const m1 of[1,2,3,4])for(const u1 of[2,3,4,5,6])for(const m2 of[1,2,3,4,5]){const u2=m1*u1/m2;if(half(u2)&&u2>=1&&u2<=5)list.push({m1,u1,m2,u2});}
    const c=list[Math.random()*list.length|0];
    ['m1','m2','u1','u2','ph','sc'].forEach(k=>api.disable(k,true));api.set('sc','pl');api.set('m1',c.m1);api.set('u1',c.u1);
    if(typeP){api.set('m2',c.m2);api.set('u2',c.u2===3?2:3);api.disable('u2',false);goal={reveal:'Σωστό: $u_2$ = '+fmt(c.u2,1)+' m/s'};
      reset();api.game.goal('Πλαστική κρούση: $m_1$ = <b>'+c.m1+' kg</b>, $u_1$ = <b>'+c.u1+' m/s</b>, $m_2$ = <b>'+c.m2+' kg</b>. Ρύθμισε την <b>ταχύτητα $u_2$</b> ώστε το συσσωμάτωμα να φύγει υπό <b>45°</b>. Μετά πάτα ▶.','Για 45° πρέπει $p_x = p_y$, δηλαδή $m_1 u_1 = m_2 u_2$.');}
    else{api.set('u2',c.u2);api.set('m2',c.m2===3?2:3);api.disable('m2',false);goal={reveal:'Σωστό: $m_2$ = '+fmt(c.m2,1)+' kg'};
      reset();api.game.goal('Πλαστική κρούση: $m_1$ = <b>'+c.m1+' kg</b>, $u_1$ = <b>'+c.u1+' m/s</b>, $u_2$ = <b>'+fmt(c.u2,1)+' m/s</b>. Ρύθμισε τη <b>μάζα $m_2$</b> ώστε το συσσωμάτωμα να φύγει υπό <b>45°</b>. Μετά πάτα ▶.','Για 45° πρέπει $p_x = p_y$, δηλαδή $m_1 u_1 = m_2 u_2$.');}}
  reset();lock();
  return{
   probe:()=>({runs:RUNS.slice()}),probeReset(){RUNS=[];},
   frame(dt){if(!api.W)return;if(run){const d=dt*(S.slow?.3:1);t+=d;advance(d);record();}draw();if(api.tick())graph();},
   act(a){if(a==='play'){api.coachOff();if(done){reset();run=true;}else run=!run;playLab();}
     if(a==='reset')reset();if(a==='slow'){S.slow=!S.slow;api.btn('slow',null,S.slow);}},
   change(k){if(k==='_x'){reset();lock();return;}if(k==='sc')lock();if(['sc','m1','m2','u1','u2','ph'].includes(k))reset();},
   mode(g){['sc','m1','m2','u1','u2','ph'].forEach(k=>api.disable(k,g));
     if(!g){goal=null;api.set('sc','el');api.set('m1',2);api.set('m2',2);api.set('u1',5);api.set('u2',3);api.set('ph',30);lock();}reset();},
   newRound,
   hit(){return null;},cursor:()=>'default',tap(){api.tip();},
  };
 }});
