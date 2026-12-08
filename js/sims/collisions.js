/* ============ Κρούσεις ============ */
reg({id:'collisions',inScene:true,cls:'c',isNew:true,title:'Κρούσεις',sub:'Ορμή και ενέργεια',game:true,secret:['P0','P1','K0','K1','Q','v1','v2'],
 desc:'Δύο σώματα συγκρούονται: ελαστικά, πλαστικά ή πλάγια. Δες την ορμή να διατηρείται και την ενέργεια να χάνεται.',
 art(c,w,h,col){const y=h/2;c.lineWidth=2.5;
   c.fillStyle=col;c.beginPath();c.arc(w*.3,y,15,0,7);c.fill();c.fillStyle='#ffb547';c.beginPath();c.arc(w*.66,y+3,11,0,7);c.fill();
   const ar=(x1,x2,yy,cc)=>{c.strokeStyle=cc;c.fillStyle=cc;c.beginPath();c.moveTo(x1,yy);c.lineTo(x2,yy);c.stroke();c.beginPath();c.moveTo(x2+7,yy);c.lineTo(x2-3,yy-6);c.lineTo(x2-3,yy+6);c.fill();};
   ar(w*.12,w*.24,y-28,col);ar(w*.72,w*.88,y-3,'#ffb547');c.setLineDash([3,4]);c.strokeStyle='rgba(255,255,255,.4)';c.beginPath();c.moveTo(w*.3,y+22);c.lineTo(w*.66,y+22);c.stroke();c.setLineDash([]);},
 simple:['m1','u1','m2'],coach:'Πού θα πάει το κάθε σώμα μετά την κρούση; Μάντεψε και πάτα ▶.',
 bar:`<button data-act="reset" title="Επαναφορά">${UI.ico.reset}</button>${UI.playBtn}<button data-act="slow" title="Αργή κίνηση">½×</button>${K3.btn}`,
 overlay:K3.tool([['34','3/4'],['top','Από πάνω'],['low','Χαμηλά']])+'<div class="ov kchips"><button data-act="kk_el" data-kk="el">Ελαστική</button><button data-act="kk_in" data-kk="in">Ανελαστική</button><button data-act="kk_pl" data-kk="pl">Πλαστική</button></div>',
 state:{x1:null,x2:null,m1:2,u1:4,m2:2,u2:0,d:0,kind:'el',e:1,uv:true,pv:false,cm:false,trail:true,plot:'p',slow:false},
 panel:
  UI.sec('Είδος κρούσης','<div style="margin-bottom:14px">'+UI.seg('kind',[['el','Ελαστική'],['in','Ανελαστική'],['pl','Πλαστική']],'el')+'</div>'+UI.range('e','Συντελεστής αποκατάστασης $e$',0,1,.05,1,'',2)+UI.range('d','Πλάγια κρούση: μετατόπιση $d$',-.7,.7,.05,0,'m',2))+
  UI.sec('<span style="color:#5b8cff">●</span> Σώμα 1',UI.range('m1','Μάζα $m_1$',.5,5,.5,2,'kg',1)+UI.range('u1','Ταχύτητα $u_1$',0,8,.5,4,'m/s',1))+
  UI.sec('<span style="color:#ff8f00">●</span> Σώμα 2',UI.range('m2','Μάζα $m_2$',.5,5,.5,2,'kg',1)+UI.range('u2','Ταχύτητα $u_2$',-6,6,.5,0,'m/s',1))+
  UI.sec('Εμφάνιση',UI.sw('uv','Ταχύτητες $u$','#00a86b',true)+UI.sw('pv','Ορμές $p$','#7c3aed',false)+UI.sw('cm','Κέντρο μάζας','#e53935',false)+UI.sw('trail','Ίχνος','#7c9cff',true))+
  UI.sec('Αποτελέσματα',UI.res([['P0','Ορμή πριν $p_{πριν}$'],['P1','Ορμή μετά $p_{μετά}$'],['K0','Κινητική πριν $K_{πριν}$'],['K1','Κινητική μετά $K_{μετά}$'],['Q','Απώλεια $Q$'],['e','Συντελεστής $e$'],['v1','Ταχύτητα $u_1′$'],['v2','Ταχύτητα $u_2′$']]))+
  UI.plot('bars','Ορμή και ενέργεια',null,'')+
  UI.plot('plot','Διάγραμμα',[['p','$p_x$ – $t$'],['K','$K$ – $t$']],'p')+
  '<div style="display:flex;gap:14px;font-size:12px;color:#a9a0d0;margin:-4px 0 10px"><span><i class="dot" style="background:#7c9cff"></i>σώμα 1</span><span><i class="dot" style="background:#ffb547"></i>σώμα 2</span><span><i class="dot" style="background:#e8e3ff"></i>σύνολο</span></div>'+
  UI.theory('Ορμή: $\\vec{p} = m \\vec{u}$. Κινητική ενέργεια: $K = \\frac{1}{2} m u^2$<br>Σε <b>κάθε</b> κρούση διατηρείται η ορμή: $\\vec{p}_{ολ,πριν} = \\vec{p}_{ολ,μετά}$<br>Ελαστική ($K$ διατηρείται), κεντρική:<br>$u_1′ = \\frac{m_1 - m_2}{m_1 + m_2} u_1 + \\frac{2 m_2}{m_1 + m_2} u_2$<br>$u_2′ = \\frac{2 m_1}{m_1 + m_2} u_1 + \\frac{m_2 - m_1}{m_1 + m_2} u_2$<br>Πλαστική (μένουν ενωμένα): $V = \\frac{m_1 u_1 + m_2 u_2}{m_1 + m_2}$<br>Απώλεια ενέργειας: $Q = K_{πριν} - K_{μετά}$<br>Συντελεστής αποκατάστασης: $e = \\frac{u_2′ - u_1′}{u_1 - u_2}$ ($e = 1$ ελαστική, $e = 0$ πλαστική)'),
 build(api){
  const {S,ctx}=api;
  const R=m=>.28+.1*Math.sqrt(m);
  let b1,b2,t=0,run=false,hit=false,stuck=false,thit=0,done=false,goal=null,outcome=null;
  let tr1=[],tr2=[],trc=[],hist=[],LOG=[],RUNS=[];
  let sc=50,cx=0,cy=0;const SX=x=>cx+x*sc,SY=y=>cy-y*sc;
  const body=(x,y,vx,m)=>({x,y,vx,vy:0,m,r:R(m)});
  const P=()=>[b1.m*b1.vx+b2.m*b2.vx,b1.m*b1.vy+b2.m*b2.vy];
  const K=()=>.5*b1.m*(b1.vx*b1.vx+b1.vy*b1.vy)+.5*b2.m*(b2.vx*b2.vx+b2.vy*b2.vy);
  const cm=()=>{const M=b1.m+b2.m;return[(b1.m*b1.x+b2.m*b2.x)/M,(b1.m*b1.y+b2.m*b2.y)/M];};
  let P0=[0,0],K0=0;
  const free=()=>!S.mode||S.mode==='explore';
  function init(){b1=body(free()&&S.x1!=null?S.x1:-4,0,S.u1,S.m1);b2=body(free()&&S.x2!=null?S.x2:1.5,S.d,S.u2,S.m2);P0=P();K0=K();}
  function chips(){const g=api.isGame();document.querySelectorAll('#simView .kchips').forEach(k=>{k.style.display=g?'none':'';k.querySelectorAll('[data-kk]').forEach(b=>b.classList.toggle('on',b.dataset.kk===S.kind));});}
  function playLab(){api.btn('play',run?UI.ico.pause+' Παύση':done?UI.ico.play+' Ξανά':t>0?UI.ico.play+' Συνέχεια':UI.ico.play+' Εκκίνηση');}
  function vals(){api.out('P0',fmt(Math.hypot(P0[0],P0[1]),2)+' kg·m/s');api.out('K0',fmt(K0,1)+' J');api.out('e',S.kind==='el'?'1':S.kind==='pl'?'0':fmt(S.e,2));
    if(!outcome)['P1','K1','Q','v1','v2'].forEach(k=>api.out(k,'–'));}
  function reset(){init();t=0;run=false;hit=false;stuck=false;thit=0;done=false;outcome=null;tr1=[];tr2=[];trc=[];hist=[];playLab();vals();chips();}
  const move=(b,d)=>{b.x+=b.vx*d;b.y+=b.vy*d;};
  const sp=(vx,vy)=>Math.hypot(vx,vy);
  function vtxt(b){return Math.abs(S.d)<.001||stuck?fmt(b.vx,2)+' m/s':fmt(sp(b.vx,b.vy),2)+' m/s, '+fmt(((Math.atan2(b.vy,b.vx)*180/Math.PI)+360)%360,0)+'°';}
  function collide(){
    const dx=b2.x-b1.x,dy=b2.y-b1.y,dist=Math.hypot(dx,dy)||1,nx=dx/dist,ny=dy/dist;
    const px=b1.x+nx*b1.r,py=b1.y+ny*b1.r;
    if(S.kind==='pl'){const M=b1.m+b2.m,Vx=(b1.m*b1.vx+b2.m*b2.vx)/M,Vy=(b1.m*b1.vy+b2.m*b2.vy)/M;b1.vx=b2.vx=Vx;b1.vy=b2.vy=Vy;stuck=true;}
    else{const e=S.kind==='el'?1:S.e,vn=(b1.vx-b2.vx)*nx+(b1.vy-b2.vy)*ny,j=(1+e)*vn/(1/b1.m+1/b2.m);
      b1.vx-=j/b1.m*nx;b1.vy-=j/b1.m*ny;b2.vx+=j/b2.m*nx;b2.vy+=j/b2.m*ny;}
    hit=true;thit=t;const P1=P(),K1=K(),Q=Math.max(0,K0-K1);
    outcome={P1,K1,Q};
    api.out('P1',fmt(Math.hypot(P1[0],P1[1]),2)+' kg·m/s');api.out('K1',fmt(K1,1)+' J');api.out('Q',fmt(Q,1)+' J');api.out('v1',vtxt(b1));api.out('v2',vtxt(b2));
    RUNS.push({m1:S.m1,m2:S.m2,u1:S.u1,u2:S.u2,d:S.d,kind:S.kind,e:S.e,P0:Math.hypot(P0[0],P0[1]),P1:Math.hypot(P1[0],P1[1]),K0,K1,v1:b1.vx,v2:b2.vx});if(RUNS.length>40)RUNS.shift();
    SFX.play(S.kind==='pl'?'thud':'clack');api.shake&&api.shake();if(!V3.on&&sc)FX.sparks(SX(px),SY(py));
    if(api.isGame()&&goal){const got=goal.kind==='B'?sp(b1.vx,b1.vy):sp(b2.vx,b2.vy);
      if(Math.abs(got-goal.target)<=.11)api.game.win(SX(b2.x),SY(b2.y),'Βγήκε '+fmt(got,1)+' m/s');
      else{api.game.miss('Άστοχο!','Βγήκε '+fmt(got,1)+' m/s αντί για '+fmt(goal.target,1)+' m/s',goal.reveal);setTimeout(()=>{if(api.isGame()&&!api.G.busy)reset();},1700);}}
    else api.banner(S.kind==='el'?'Ελαστική κρούση':S.kind==='pl'?'Πλαστική κρούση':'Ανελαστική κρούση',Q<.005?'Η κινητική ενέργεια διατηρήθηκε':'Χάθηκαν '+fmt(Q,1)+' J ως θερμότητα',2400);}
  function finish(){if(done)return;done=true;run=false;playLab();
    if(!hit){if(api.isGame()&&goal){api.game.miss('Δεν έγινε κρούση','Τα σώματα δεν συναντήθηκαν.',goal.reveal);setTimeout(()=>{if(api.isGame()&&!api.G.busy)reset();},1700);}else api.banner('Δεν συγκρούστηκαν','Το σώμα 2 φεύγει πιο γρήγορα ή η μετατόπιση $d$ είναι πολύ μεγάλη.',2400);}}
  function advance(d){let rem=d;
    if(!stuck&&!hit){const rx=b2.x-b1.x,ry=b2.y-b1.y,wx=b2.vx-b1.vx,wy=b2.vy-b1.vy,RR=b1.r+b2.r,a=wx*wx+wy*wy,b=2*(rx*wx+ry*wy),c=rx*rx+ry*ry-RR*RR;
      if(a>1e-9&&b<0&&c>0){const disc=b*b-4*a*c;if(disc>=0){const tau=(-b-Math.sqrt(disc))/(2*a);if(tau>=0&&tau<=d){move(b1,tau);move(b2,tau);rem=d-tau;collide();}}}}
    move(b1,rem);move(b2,rem);
    const out=b=>Math.abs(b.x)>8.5||Math.abs(b.y)>5;
    if(out(b1)&&out(b2))finish();else if(hit&&t-thit>7)finish();else if(!hit&&t>30)finish();}
  function record(){const p1=b1.m*b1.vx,p2=b2.m*b2.vx,k1=.5*b1.m*sp(b1.vx,b1.vy)**2,k2=.5*b2.m*sp(b2.vx,b2.vy)**2;
    hist.push([t,p1,p2,p1+p2,k1,k2,k1+k2]);if(hist.length>1600)hist.shift();
    tr1.push([b1.x,b1.y]);tr2.push([b2.x,b2.y]);const c=cm();trc.push(c);if(tr1.length>500){tr1.shift();tr2.shift();trc.shift();}}
  /* ------------ 2D ------------ */
  function puck(c,x,y,r,col){const g=c.createRadialGradient(x-r*.35,y-r*.35,1,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.4,col);g.addColorStop(1,'#16204a');c.fillStyle='rgba(0,0,0,.15)';c.beginPath();c.ellipse(x+3,y+5,r,r*.85,0,0,7);c.fill();c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();}
  const ku=()=>sc*.22;
  const tipX=(b,u)=>{const L=Math.abs(u)*ku(),mn=b.r*sc+18;return SX(b.x)+(u<0?-1:1)*Math.max(L,mn);};
  const canGrab=()=>t===0&&!run&&S.mode!=='game';
  const MB=64;function mbtn(c,x,y,ch){c.save();c.fillStyle='#ffd400';c.strokeStyle='#16204a';c.lineWidth=2.5;c.beginPath();c.arc(x,y,14,0,7);c.fill();c.stroke();c.fillStyle='#16204a';c.font='900 19px Inter,system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(ch,x,y+1);c.restore();}
  function hud(){const p=P();api.hud([['t',fmt(t,2)+' s'],['p_{ολ}',fmt(Math.hypot(p[0],p[1]),2)+' kg·m/s'],['K',fmt(K(),1)+' J']]);}
  function draw(){const W=api.W,H=api.H,c=ctx;cx=W/2;cy=(H-70)/2+8;sc=Math.max(20,Math.min(W*.94/13,(H-130)/7.4));
    const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#3a2a1c');bg.addColorStop(1,'#241810');c.fillStyle=bg;c.fillRect(0,0,W,H);
    woodBoard(c,SX(-6.9),SY(4.1),13.8*sc,8.2*sc,18);
    {const fx=SX(-6.5),fy=SY(3.7),fw=13*sc,fh=7.4*sc,fg=c.createRadialGradient(cx,cy,10,cx,cy,fw*.6);fg.addColorStop(0,'#2fa36b');fg.addColorStop(1,'#16744a');
     c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=14;c.fillStyle=fg;c.beginPath();c.roundRect(fx,fy,fw,fh,10);c.fill();c.restore();}
    c.strokeStyle='rgba(255,255,255,.14)';c.lineWidth=1;for(let x=-6;x<=6;x++){c.beginPath();c.moveTo(SX(x),SY(3.7));c.lineTo(SX(x),SY(-3.7));c.stroke();}for(let y=-3;y<=3;y++){c.beginPath();c.moveTo(SX(-6.5),SY(y));c.lineTo(SX(6.5),SY(y));c.stroke();}
    c.fillStyle='rgba(255,255,255,.7)';c.font='700 10px Inter,system-ui';c.textAlign='center';for(let x=-6;x<=6;x+=2)c.fillText(x+' m',SX(x),SY(-3.7)+14);
    // trails
    if(S.trail){const tr=(arr,col)=>{if(arr.length<2)return;c.strokeStyle=col;c.lineWidth=3;c.lineCap='round';c.beginPath();arr.forEach((p,i)=>i?c.lineTo(SX(p[0]),SY(p[1])):c.moveTo(SX(p[0]),SY(p[1])));c.stroke();};tr(tr1,'rgba(91,140,255,.5)');tr(tr2,'rgba(255,143,0,.5)');}
    // centre of mass
    if(S.cm){const m=cm(),x=SX(m[0]),y=SY(m[1]);if(trc.length>1){c.strokeStyle='rgba(229,57,53,.55)';c.setLineDash([5,5]);c.lineWidth=2;c.beginPath();trc.forEach((p,i)=>i?c.lineTo(SX(p[0]),SY(p[1])):c.moveTo(SX(p[0]),SY(p[1])));c.stroke();c.setLineDash([]);}
      c.fillStyle='#e53935';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(x,y-9);c.lineTo(x+9,y);c.lineTo(x,y+9);c.lineTo(x-9,y);c.closePath();c.fill();c.stroke();pill(c,x,y-22,'ΚΜ','#e53935','#fff',11);}
    // bodies
    [[b1,'#3d5cff','1'],[b2,'#ff8f00','2']].forEach(([b,col,n])=>{const x=SX(b.x),y=SY(b.y),r=b.r*sc;ball3d(c,x,y,r,col,{num:n});});
    const idle=t===0&&!hit;[[b1,S.m1,'1'],[b2,S.m2,'2']].forEach(([b,m,n])=>{if(idle){const px=SX(b.x),py=SY(b.y)+b.r*sc+16;pill(c,px,py,'$m_'+n+'$ = '+fmt(m,1)+' kg','#fff','#16204a',11);if(canGrab()){mbtn(c,px-MB,py,'−');mbtn(c,px+MB,py,'+');}}else TX.draw(c,'$m_'+n+'$',SX(b.x),SY(b.y)+b.r*sc+12,15,'#16204a','center');});
    // arrows
    const pr=hit?'′':'';
    [[b1,'1'],[b2,'2']].forEach(([b,n])=>{const x=SX(b.x),y=SY(b.y);
      if(S.uv)arrow(c,x,y,b.vx*ku(),-b.vy*ku(),'#00a86b','$u_'+n+pr+'$');
      if(S.pv){const k=sc*.05*b.m;arrow(c,x,y-b.r*sc-12,b.vx*k,-b.vy*k,'#7c3aed','$p_'+n+pr+'$',{off:-12});}});
    if(canGrab()){handle(c,tipX(b1,S.u1),SY(b1.y),'ew');handle(c,tipX(b2,S.u2),SY(b2.y),'ew');}
    hud();}
  function bars(){const cv=api.$('[data-plot=bars]');if(!cv||!cv.width)return;const r=DPR(),w=cv.width/r,h=cv.height/r,c=cv.getContext('2d');c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,w,h);
    const p=P(),pn=Math.hypot(p[0],p[1]),p0=Math.hypot(P0[0],P0[1]),k=K();const L=92,pw=w-L-52,rows=[['$p_{πριν}$',p0,p0,'#7c3aed','kg·m/s',2],['$p_{τώρα}$',pn,p0,'#b9a8ff','kg·m/s',2],['$K_{πριν}$',K0,K0,'#00a86b','J',1],['$K_{τώρα}$',k,K0,'#36e2c4','J',1],['$Q$',outcome?outcome.Q:0,K0,'#ff4d6d','J',1]];
    const rh=(h-8)/rows.length;rows.forEach(([lab,v,mx,col,u,dd],i)=>{const y=4+i*rh,bh=Math.min(18,rh-8);TX.draw(c,lab,L-8,y+rh/2,14,'#b9b0e0','right',null);
      c.fillStyle='#1d1650';c.beginPath();c.roundRect(L,y+(rh-bh)/2,pw,bh,5);c.fill();const f=mx>1e-6?clamp(v/mx,0,1):0;if(f>0){c.fillStyle=col;c.beginPath();c.roundRect(L,y+(rh-bh)/2,Math.max(6,pw*f),bh,5);c.fill();}
      c.fillStyle='#d9d2ff';c.font='700 11px Inter,system-ui';c.textAlign='left';c.textBaseline='middle';c.fillText(fmt(v,dd),L+pw+6,y+rh/2);});}
  function graph(){const K_=S.plot==='K',a=K_?[4,5,6]:[1,2,3];let lo=0,hi=0;hist.forEach(h=>a.forEach(i=>{lo=Math.min(lo,h[i]);hi=Math.max(hi,h[i]);}));
    const pad=Math.max(.5,(hi-lo)*.08);const te=Math.max(4,t);
    api.plot('plot',{xmax:te,ymin:lo-(lo<0?pad:0),ymax:hi+pad,xl:'t (s)',yl:K_?'K (J)':'p_x (kg·m/s)',series:[{pts:hist.map(h=>[h[0],h[a[0]]]),col:'#7c9cff'},{pts:hist.map(h=>[h[0],h[a[1]]]),col:'#ffb547'},{pts:hist.map(h=>[h[0],h[a[2]]]),col:'#e8e3ff',dash:[6,4],w:2}]});}
  /* ------------ παιχνίδι ------------ */
  function newRound(){const typeB=Math.random()<.5,list=[],clean=v=>Math.abs(v*10-Math.round(v*10))<1e-6;
    if(typeB){for(const m1 of[1,2,3,4])for(const m2 of[1,2,3,4])for(const u of[2,3,4,5,6,8]){const V=u*m1/(m1+m2);if(clean(V)&&V>=.5)list.push({m1,m2,u,V});}}
    else{for(const m1 of[1,2,3,4,5])for(const m2 of[1,2,3,4])for(const u of[2,3,4,5,6]){const V=2*m1*u/(m1+m2);if(clean(V)&&V>=1)list.push({m1,m2,u,V});}}
    const c=list[Math.random()*list.length|0];
    ['m1','m2','u1','u2','d'].forEach(k=>api.disable(k,true));api.disable('kind',true);api.disable('e',true);
    api.set('d',0);api.set('u2',0);api.set('m2',c.m2);
    if(typeB){api.set('kind','pl');api.set('e',0);api.set('m1',c.m1);api.set('u1',1);api.disable('u1',false);
      goal={kind:'B',target:c.V,reveal:'Σωστό: $u_1$ = '+fmt(c.u,1)+' m/s'};
      reset();api.game.goal('Πλαστική κρούση: ρύθμισε την <b>ταχύτητα $u_1$</b> ώστε το συσσωμάτωμα να φύγει με <b>$V$ = '+fmt(c.V,1)+' m/s</b>. Μετά πάτα ▶.','Διατήρηση ορμής: $m_1 u_1 = (m_1 + m_2) V$, άρα $u_1 = \\frac{(m_1 + m_2) V}{m_1}$.');}
    else{api.set('kind','el');api.set('e',1);api.set('u1',c.u);api.set('m1',1);api.disable('m1',false);
      goal={kind:'C',target:c.V,reveal:'Σωστό: $m_1$ = '+fmt(c.m1,1)+' kg'};
      reset();api.game.goal('Ελαστική κρούση με ακίνητο σώμα 2: ρύθμισε τη <b>μάζα $m_1$</b> ώστε το σώμα 2 να φύγει με <b>$u_2′$ = '+fmt(c.V,1)+' m/s</b>. Μετά πάτα ▶.','$u_2′ = \\frac{2 m_1}{m_1 + m_2} u_1$. Μεγαλύτερη μάζα $m_1$ δίνει μεγαλύτερη ταχύτητα στο σώμα 2.');}}
  reset();
  /* =================== 3D =================== */
  const V3=K3.view(api,{presets:{'34':{theta:-.35,phi:.72},top:{theta:0,phi:1.45},low:{theta:-.7,phi:.2}},build:st=>{
   const T=st.T,W3=st.scene,V=(x,y,z)=>new T.Vector3(x,y,z);W3.background=new T.Color(0xcfe9fb);W3.fog=new T.Fog(0xcfe9fb,30,90);
   const floor=new T.Mesh(new T.PlaneGeometry(140,140),new T.MeshStandardMaterial({color:0x9fb4d8,roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-.31;floor.receiveShadow=true;W3.add(floor);
   const slab=new T.Mesh(new T.BoxGeometry(13.4,.3,7.6),new T.MeshStandardMaterial({color:0xeaf6ff,roughness:.15,metalness:.05}));slab.position.y=-.15;slab.receiveShadow=true;W3.add(slab);
   const rm=new T.MeshStandardMaterial({color:0xffffff,roughness:.5});[[13.9,.3,.25,0,-3.9],[13.9,.3,.25,0,3.9],[.25,.3,7.6,-6.85,0],[.25,.3,7.6,6.85,0]].forEach(([w,h,d,x,z])=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),rm);m.position.set(x,.05,z);m.castShadow=m.receiveShadow=true;W3.add(m);});
   const lm=new T.MeshBasicMaterial({color:0xbcd9ef});for(let x=-6;x<=6;x++){const m=new T.Mesh(new T.BoxGeometry(.03,.004,7.4),lm);m.position.set(x,.003,0);W3.add(m);}for(let z=-3;z<=3;z++){const m=new T.Mesh(new T.BoxGeometry(13,.004,.03),lm);m.position.set(0,.003,z);W3.add(m);}
   const mk=col=>{const m=new T.Mesh(new T.CylinderGeometry(1,1,1,40),new T.MeshStandardMaterial({color:col,roughness:.25,metalness:.25}));m.castShadow=true;W3.add(m);return m;};
   const d1=mk(0x3d5cff),d2=mk(0xff8f00);
   const aU1=K3.arrow(T,0x00a86b),aU2=K3.arrow(T,0x00a86b),aP1=K3.arrow(T,0x7c3aed),aP2=K3.arrow(T,0x7c3aed);[aU1,aU2,aP1,aP2].forEach(a=>W3.add(a));
   const cmm=new T.Mesh(new T.OctahedronGeometry(.18),new T.MeshStandardMaterial({color:0xe53935,emissive:0x661010}));W3.add(cmm);
   const t1=K3.trail(T,W3,320,.04,0x7c9cff),t2=K3.trail(T,W3,320,.04,0xffb547);let lastN=-1;
   const H=.22;
   return{
    sync(dt,camName){
     [[d1,b1],[d2,b2]].forEach(([m,b])=>{m.scale.set(b.r,H,b.r);m.position.set(b.x,H/2,-b.y);});
     const ku=.25,kp=.05;[aU1,aU2,aP1,aP2].forEach(a=>a.visible=false);
     [[aU1,aP1,b1],[aU2,aP2,b2]].forEach(([au,ap,b])=>{if(S.uv)au.userData.set(V(b.x,H+.12,-b.y),V(b.vx*ku,0,-b.vy*ku),.5);if(S.pv)ap.userData.set(V(b.x,H+.6,-b.y),V(b.vx*kp*b.m,0,-b.vy*kp*b.m),.5);});
     const c=cm();cmm.visible=S.cm;cmm.position.set(c[0],.5,-c[1]);cmm.rotation.y+=dt*2;
     t1.mesh.visible=S.trail;t2.mesh.visible=S.trail;if(S.trail&&(run||lastN!==tr1.length)){lastN=tr1.length;t1.path(tr1.map(p=>[p[0],.03,-p[1]]),.04,1.4);t2.path(tr2.map(p=>[p[0],.03,-p[1]]),.04,1.4);}
     st.focus.set(0,0,0);const asp=api.W/Math.max(1,api.H);st.dist=15.5/Math.min(asp,1.25);
     st.update(dt,null);st.sun.position.set(-6,14,8);st.sun.target.position.set(0,0,0);st.render();},
    overlay(){const c=ctx;[[b1,'1'],[b2,'2']].forEach(([b,n])=>{const q=st.toScreen(b.x,H+.45,-b.y);if(q.ok)label(c,q.x,q.y,'$m_'+n+'$','#16204a',12);});hud();},
    hit(){return null;},
   };}});
  api.disable('e',true);
  return{
   probe:()=>({runs:RUNS.slice()}),probeReset(){RUNS=[];},
   pxm:()=>V3.on?0:sc,
   frame(dt){const k=S.slow?.3:1;if(run){const d=dt*k;t+=d;advance(d);record();}
     if(!V3.frame(dt))draw();if(api.tick()){graph();bars();}},
   destroy(){V3.destroy();},
   act(a){if(a&&a.startsWith('kk_')){if(api.isGame())return;const b=api.$(`[data-seg="kind"] button[data-v="${a.slice(3)}"]`);b&&b.click();setTimeout(chips,0);return;}if(V3.act(a))return;
     if(a==='play'){api.coachOff();if(done){reset();run=true;}else run=!run;playLab();}
     if(a==='reset')reset();
     if(a==='slow'){S.slow=!S.slow;api.btn('slow',null,S.slow);}},
   change(k){if(k==='_x'){reset();return;}if(k==='kind')setTimeout(chips,0);if(k==='kind'){if(S.kind==='el')api.set('e',1);else if(S.kind==='pl')api.set('e',0);else if(S.e===0||S.e===1)api.set('e',.5);api.disable('e',S.kind!=='in'||api.isGame());}
     if(['m1','m2','u1','u2','d','kind','e'].includes(k))reset();},
   mode(g){S.x1=null;S.x2=null;chips();['kind','e','d','u2','m2','m1','u1'].forEach(k=>api.disable(k,g));
     if(!g){goal=null;api.set('kind','el');api.set('e',1);api.set('d',0);api.set('u2',0);api.set('m1',2);api.set('m2',2);api.set('u1',4);api.disable('e',true);}reset();},
   newRound,
   hit(p){if(V3.on)return V3.hit(p);if(!canGrab())return null;
     for(const [b,n] of [[b1,1],[b2,2]]){const px=SX(b.x),py=SY(b.y)+b.r*sc+16;if(Math.hypot(p.x-(px-MB),p.y-py)<20)return'm'+n+'-';if(Math.hypot(p.x-(px+MB),p.y-py)<20)return'm'+n+'+';}
     if(Math.hypot(p.x-tipX(b1,S.u1),p.y-SY(b1.y))<22)return'u1';if(Math.hypot(p.x-tipX(b2,S.u2),p.y-SY(b2.y))<22)return'u2';
     if(free()){if(Math.hypot(p.x-SX(b2.x),p.y-SY(b2.y))<Math.max(20,b2.r*sc+4))return'p2';if(Math.hypot(p.x-SX(b1.x),p.y-SY(b1.y))<Math.max(20,b1.r*sc+4))return'p1';}return null;},
   down(k,p,d){if(V3.on)return V3.down(k,p,d);if(k[0]==='m'){const key=k[1]==='1'?'m1':'m2',v=clamp(S[key]+(k[2]==='+'?.5:-.5),.5,5);api.set(key,v);SFX.play('pop');reset();}},
   drag(k,p,d){if(V3.on)return V3.drag(k,p,d);if(!canGrab())return;
     if(k[0]==='m')return;
     if(k==='p1'){S.x1=clamp(Math.round((p.x-cx)/sc*10)/10,-6.4+b1.r,S.x2-b1.r-b2.r-.2);reset();return;}
     if(k==='p2'){S.x2=clamp(Math.round((p.x-cx)/sc*10)/10,S.x1+b1.r+b2.r+.2,6.4-b2.r);const dl=api.$('[data-k="d"]'),dm=dl?+dl.max:1;api.set('d',clamp(Math.round(-(p.y-cy)/sc*10)/10,-dm,dm));reset();return;}
     if(k==='u1'){api.set('u1',clamp(Math.round((p.x-SX(b1.x))/ku()*2)/2,0,8));}else if(k==='u2'){api.set('u2',clamp(Math.round((p.x-SX(b2.x))/ku()*2)/2,-6,6));}
     reset();},
   up(k,p,d){if(V3.on)V3.up(k,p,d);},
   cursor:k=>k==='orbit'?'grab':k&&k[0]==='m'?'pointer':k&&k[0]==='p'?'grab':'ew-resize',
   tap(){api.tip();},
  };
 }});
