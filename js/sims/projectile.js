/* ============ Οριζόντια Βολή ============ */
reg({id:'projectile',cls:'b',title:'Οριζόντια Βολή',sub:'Σύνθεση κινήσεων',game:true,secret:['T','R','U','A'],
 desc:'Ρίξε με κανόνι από γκρεμό σε Γη, Άρη ή Σελήνη. Πέτυχε τον στόχο.',
 art(c,w,h,col){c.globalAlpha=.3;c.fillRect(18,34,30,h-34);c.globalAlpha=1;c.setLineDash([3,6]);c.beginPath();c.moveTo(48,36);for(let x=0;x<=1;x+=.02)c.lineTo(48+x*(w-90),36+x*x*(h-52));c.stroke();c.setLineDash([]);
   c.beginPath();c.arc(48+.55*(w-90),36+.3*(h-52),7,0,7);c.fill();c.fillStyle='#ff4d4d';c.beginPath();c.ellipse(w-40,h-14,14,4,0,0,7);c.fill();},
 coach:'Τράβα το κανόνι προς τα πίσω και άφησέ το για να ρίξεις. Σύρε τη λαβή ↕ του γκρεμού για να αλλάξεις το ύψος.',
 bar:`<button data-act="clear" title="Καθαρισμός τροχιών">${UI.ico.trash}</button><button data-act="pause" title="Παύση">${UI.ico.pause}</button><button data-act="fire" class="go">Φωτιά!</button><button data-act="slow" title="Αργή κίνηση">½×</button><button data-act="view" title="2D / 3D">3D</button>`,
 overlay:'<div class="ov tool3" style="display:none"><button data-act="cam-free" class="on">Ελεύθερη</button><button data-act="cam-side">Πλάγια</button><button data-act="cam-follow">Ακολούθησε</button><button data-act="zin" aria-label="Μεγέθυνση">+</button><button data-act="zout" aria-label="Σμίκρυνση">−</button></div>',
 state:{h:20,u0:10,g:9.81,ball:0,slow:false,paused:false,vec:true,gv:false,dots:true,tape:false,ghost:false,plot:'yx'},
 panel:
  UI.sec('Βλήμα','<div class="pick" data-pick></div><p class="note" data-mass></p>')+
  UI.sec('Ρυθμίσεις',UI.range('u0','Αρχική ταχύτητα $u_0$',2,25,.5,10,'m/s',1)+UI.range('h','Ύψος $h$',2,45,1,20,'m',0)+UI.segRow('g','Πλανήτης',[[9.81,'Γη'],[3.71,'Άρης'],[1.62,'Σελήνη']],9.81,'9,81 m/s²'))+
  UI.sec('Εργαλεία',UI.sw('vec','Διανύσματα ταχύτητας','#00a86b',true)+UI.sw('gv','Διάνυσμα $g$','#ff8f00',false)+UI.sw('dots','Σημεία κάθε 0,2 s','#ff2d6f',true)+UI.sw('tape','Μετροταινία','#ffe14d',false)+UI.sw('ghost','Πρόβλεψη τροχιάς','#94a0c8',false)+'<p class="note">Πάτα ένα σημείο της τροχιάς για να δεις t, x, y και u.</p>')+
  UI.sec('Τελευταία βολή',UI.res([['T','Χρόνος πτώσης'],['R','Βεληνεκές'],['U','Τελική ταχύτητα'],['A','Γωνία πρόσκρουσης']]))+
  UI.plot('plot','Διάγραμμα',[['yx','$y(x)$'],['uy','$u_y(t)$'],['ux','$u_x(t)$']],'yx')+
  UI.theory('Οριζόντια: ευθύγραμμη ομαλή, $x = u_0 \\cdot t$<br>Κατακόρυφα: ελεύθερη πτώση, $y = \\frac{1}{2} g t^2$<br>Χρόνος πτώσης: $t = \\sqrt{\\frac{2h}{g}}$, δεν εξαρτάται από το $u_0$ ούτε από τη μάζα.<br>Βεληνεκές: $x = u_0 \\sqrt{\\frac{2h}{g}}$'),
 build(api){
  const {S,ctx}=api;
  const PLAN={'9.81':{name:'Γη',sky:['#3f8cff','#a8dcff'],grd:'#5cc64a',dirt:'#8b5a2b',rock:['#9a7552','#6e5038'],far:'#7fc6a4'},
    '3.71':{name:'Άρη',sky:['#b8532f','#f2b48a'],grd:'#c0532c',dirt:'#7d2f17',rock:['#a4492a','#6e2b16'],far:'#d98a62'},
    '1.62':{name:'Σελήνη',sky:['#03040c','#1b2045'],grd:'#a6abb5',dirt:'#5f6470',rock:['#8d929c','#5a5e68'],far:'#2e3352'}};
  const BALLS=[
   {name:'Μπάλα',m:'0,45 kg',r:9,draw:(c,x,y,r)=>{c.fillStyle='#fff';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle='#16204a';c.beginPath();c.arc(x,y,r*.42,0,7);c.fill();c.strokeStyle='#16204a';c.lineWidth=1.4;c.beginPath();c.arc(x,y,r,0,7);c.stroke();}},
   {name:'Οβίδα',m:'8 kg',r:10,draw:(c,x,y,r)=>{const g=c.createRadialGradient(x-r*.4,y-r*.4,1,x,y,r);g.addColorStop(0,'#8a93a8');g.addColorStop(1,'#1d2233');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();}},
   {name:'Καρπούζι',m:'5 kg',r:12,melon:1,draw:(c,x,y,r)=>{c.fillStyle='#2f9e44';c.beginPath();c.ellipse(x,y,r*1.15,r,0,0,7);c.fill();c.strokeStyle='#1b6b2b';c.lineWidth=2.2;for(const k of[.15,.6]){c.beginPath();c.ellipse(x,y,r*1.15*k,r,0,-1.3,1.3);c.stroke();c.beginPath();c.ellipse(x,y,r*1.15*k,r,0,Math.PI-1.3,Math.PI+1.3);c.stroke();}}}];
  const COLS=['#ff2d6f','#7c3aed','#0091ea','#ff8f00','#00a86b'];
  let sc=8,shots=[],colI=0,recoil=0,aim=false,clouds=[],stars=[];
  const tape={a:[2,0],b:[12,0]},target={x:22};
  let ox=90,gy=0;const X=x=>ox+x*sc,Y=y=>gy-y*sc,WX=px=>(px-ox)/sc,WY=py=>(gy-py)/sc;
  const tf=(h,g)=>Math.sqrt(2*h/g),posAt=(s,t)=>[s.u0*t,Math.max(0,s.h-.5*s.g*t*t)],last=()=>shots[shots.length-1];
  let tol=1;
  clouds=[...Array(5)].map(()=>({x:Math.random(),y:.08+Math.random()*.3,s:.6+Math.random()*.8,v:.004+Math.random()*.008}));
  stars=[...Array(90)].map(()=>[Math.random(),Math.random()*.8,Math.random()*1.4+.3]);
  // ball picker
  const pk=api.$('[data-pick]');pk.innerHTML=BALLS.map((b,i)=>`<button data-i="${i}" class="${i?'':'on'}"><canvas></canvas>${b.name}</button>`).join('');
  pk.querySelectorAll('button').forEach(btn=>{const c=btn.querySelector('canvas'),r=devicePixelRatio||1;c.width=30*r;c.height=30*r;const x=c.getContext('2d');x.scale(r,r);BALLS[+btn.dataset.i].draw(x,15,15,10);
   btn.onclick=()=>{S.ball=+btn.dataset.i;pk.querySelectorAll('button').forEach(z=>z.classList.toggle('on',z===btn));massNote();SFX.play('click');};});
  const massNote=()=>api.$('[data-mass]').textContent=`Μάζα: ${BALLS[S.ball].m}. Ρίξε με το ίδιο $u_0$: αλλάζει η τροχιά;`;massNote();

  function fire(){const T=tf(S.h,S.g);shots.push({h:S.h,u0:S.u0,g:S.g,t:0,tf:T,R:S.u0*T,col:COLS[colI++%5],ball:S.ball,landed:false});if(shots.length>6)shots.shift();
    recoil=1;SFX.play('boom');S.paused=false;api.btn('pause',null,false);FX.puff(X(0)+6,Y(S.h)-14,1);api.coachOff();}
  let LOG=[];
  function land(s){s.landed=true;LOG.push({h:s.h,u0:s.u0,g:s.g,tf:s.tf,R:s.R,ball:s.ball});const B=BALLS[s.ball];
    FX.burst(X(s.R),gy-2,{n:B.melon?34:18,v:B.melon?220:130,col:B.melon?['rgba(235,40,60,','rgba(235,40,60,','rgba(40,150,60,']:'rgba(150,110,70,',r:B.melon?4:3});
    SFX.play('thud');results();const d=s.R-target.x;
    if(api.isGame()){if(Math.abs(d)<=tol)api.game.win(X(target.x),gy-4,`+${api.G.tries} αστέρια`);
      else api.game.miss(d<0?'Πιο δυνατά!':'Πιο σιγά!',`Έπεσε ${fmt(Math.abs(d))} m ${d<0?'πιο κοντά':'πιο μακριά'}`,`Χρειαζόταν $u_0$ ≈ ${fmt(target.x/tf(s.h,s.g))} m/s`);}
    else if(Math.abs(d)<=1){api.banner('Στο στόχο!',`x = ${fmt(s.R)} m`);FX.confetti(X(target.x),gy-4);SFX.play('win');}}
  function results(){const s=last();if(!s||!s.landed){if(!s)['T','R','U','A'].forEach(k=>api.out(k,'–'));return;}const uy=s.g*s.tf;
    api.out('T',fmt(s.tf,2)+' s');api.out('R',fmt(s.R)+' m');api.out('U',fmt(Math.hypot(s.u0,uy))+' m/s');api.out('A',fmt(Math.atan2(uy,s.u0)*180/Math.PI)+'°');}

  function draw(dt){const W=api.W,H=api.H,P=PLAN[S.g]||PLAN['9.81'],c=ctx;
    let wx=Math.max(14,target.x+4,S.u0*tf(S.h,S.g)+3),wy=Math.max(12,S.h+4);shots.forEach(s=>{wx=Math.max(wx,s.R+3);wy=Math.max(wy,s.h+4);});
    ox=clamp(W*.16,70,130);gy=H-Math.max(96,H*.14);const scT=Math.min((W-ox-24)/wx,(gy-(H<560?125:80))/wy,40);const dr=api.dragging();sc+=(scT-sc)*(dr&&dr.k!=='cannon'?.25:.08);
    sky(c,W,gy,P.sky[0],P.sky[1]);
    if(S.g<2){c.fillStyle='#fff';stars.forEach(s=>{c.globalAlpha=.5+.5*Math.sin(performance.now()/700+s[0]*50);c.beginPath();c.arc(s[0]*W,s[1]*gy,s[2],0,7);c.fill();});c.globalAlpha=1;
      c.fillStyle='#3f8cff';c.beginPath();c.arc(W*.82,gy*.22,22,0,7);c.fill();c.fillStyle='#5cc64a';c.beginPath();c.arc(W*.82-6,gy*.22-4,9,0,7);c.fill();}
    else{const sun=c.createRadialGradient(W*.85,gy*.18,4,W*.85,gy*.18,70);sun.addColorStop(0,'rgba(255,250,200,1)');sun.addColorStop(.25,'rgba(255,236,150,.9)');sun.addColorStop(1,'rgba(255,236,150,0)');c.fillStyle=sun;c.beginPath();c.arc(W*.85,gy*.18,70,0,7);c.fill();
      clouds.forEach(k=>{k.x+=k.v*dt;if(k.x>1.2)k.x=-.2;cloud(c,k.x*W,k.y*gy,k.s*28,S.g>5?'rgba(255,255,255,.85)':'rgba(255,220,200,.35)');});}
    c.fillStyle=P.far;c.beginPath();c.moveTo(0,gy);for(let x=0;x<=W;x+=20)c.lineTo(x,gy-28-18*Math.sin(x/90)-10*Math.sin(x/37));c.lineTo(W,gy);c.fill();
    c.fillStyle=P.dirt;c.fillRect(0,gy,W,H-gy);c.fillStyle=P.grd;c.fillRect(0,gy,W,9);
    const step=[1,2,5,10,20,50].find(s=>s*sc>=46)||100;c.font='700 11px Inter,system-ui';c.textAlign='center';c.textBaseline='top';
    for(let x=0;X(x)<W;x+=step){c.fillStyle='rgba(255,255,255,.85)';c.fillRect(X(x)-1,gy+9,2,7);c.fillText(x+' m',X(x),gy+19);}
    if(S.ghost&&!api.isGame()){c.strokeStyle='rgba(255,255,255,.75)';c.setLineDash([3,7]);c.lineWidth=2;c.beginPath();const T=tf(S.h,S.g);for(let i=0;i<=50;i++){const t=T*i/50;i?c.lineTo(X(S.u0*t),Y(S.h-.5*S.g*t*t)):c.moveTo(X(0),Y(S.h));}c.stroke();c.setLineDash([]);}
    const tx=X(target.x),tr=Math.max(14,tol*sc);[[1,'#ff2d2d'],[.66,'#fff'],[.33,'#ff2d2d']].forEach(([k,cc])=>{c.fillStyle=cc;c.beginPath();c.ellipse(tx,gy+3,tr*k,tr*k*.32,0,0,7);c.fill();});
    c.strokeStyle='#5a3a1a';c.lineWidth=3;c.beginPath();c.moveTo(tx,gy+2);c.lineTo(tx,gy-44);c.stroke();c.fillStyle='#ff2d2d';c.beginPath();c.moveTo(tx,gy-44);c.lineTo(tx+24,gy-37);c.lineTo(tx,gy-30);c.fill();pill(c,tx,gy-56,fmt(target.x)+' m');
    const cl=X(0),ct=Y(S.h);const rg=c.createLinearGradient(0,0,cl,0);rg.addColorStop(0,P.rock[1]);rg.addColorStop(1,P.rock[0]);c.fillStyle=rg;
    c.beginPath();c.moveTo(-5,gy+1);c.lineTo(-5,ct);c.lineTo(cl,ct);c.lineTo(cl+3,ct+(gy-ct)*.35);c.lineTo(cl-2,ct+(gy-ct)*.7);c.lineTo(cl+4,gy+1);c.fill();
    c.strokeStyle='rgba(0,0,0,.15)';c.lineWidth=2;for(let y=ct+18;y<gy;y+=22){c.beginPath();c.moveTo(8+(y%40),y);c.lineTo(cl-14-(y%30),y+4);c.stroke();}
    c.fillStyle=P.grd;c.fillRect(-5,ct-5,cl+5,8);
    if(!api.isGame())handle(c,cl/2,ct+16,'ns',fmt(S.h,0)+' m');
    c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1.5;c.setLineDash([4,4]);c.beginPath();c.moveTo(cl+8,ct);c.lineTo(cl+8,gy);c.stroke();c.setLineDash([]);
    recoil=Math.max(0,recoil-dt*4);const cx0=X(0)-24,cy0=ct-14,rc=recoil*8+(aim?Math.min(18,(S.u0-2)*.8):0);
    c.save();c.translate(cx0-rc,cy0);c.fillStyle='#2b2f45';c.beginPath();c.roundRect(-8,-8,40,16,7);c.fill();c.fillStyle='#454b6b';c.fillRect(28,-9,6,18);c.fillStyle='#ffb547';c.fillRect(4,-8,4,16);c.restore();
    c.fillStyle='#6b3f1d';c.beginPath();c.arc(cx0,cy0+6,11,0,7);c.fill();c.strokeStyle='#3a2010';c.lineWidth=3;c.stroke();c.fillStyle='#3a2010';c.beginPath();c.arc(cx0,cy0+6,3,0,7);c.fill();
    if(aim)pill(c,cx0,cy0-30,'$u_0$ = '+fmt(S.u0)+' m/s','#ff3d2e','#fff');
    shots.forEach(s=>{if(s.landed)return;const[x,y]=posAt(s,s.t),k=1-clamp(y/(S.h+6),0,1)*.6;c.fillStyle=`rgba(0,0,0,${.28*k})`;c.beginPath();c.ellipse(X(x),gy+3,14*k+4,4*k+1.5,0,0,7);c.fill();});
    shots.forEach((s,i)=>{const isL=i===shots.length-1;c.globalAlpha=isL?1:.55;c.beginPath();const n=Math.max(1,Math.ceil(s.t/s.tf*60));
      for(let k=0;k<=n;k++){const[x,y]=posAt(s,Math.min(s.t,s.tf*k/60));k?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y));}
      c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=5;c.stroke();c.strokeStyle=s.col;c.lineWidth=2.6;c.stroke();
      if(S.dots)for(let t=0;t<=s.t+1e-9;t+=.2){const[x,y]=posAt(s,t);c.fillStyle='#fff';c.beginPath();c.arc(X(x),Y(y),4.2,0,7);c.fill();c.fillStyle=s.col;c.beginPath();c.arc(X(x),Y(y),2.6,0,7);c.fill();}
      const[x,y]=posAt(s,s.t),B=BALLS[s.ball];
      if(!s.landed||isL){c.save();c.translate(X(x),Y(y)-(s.landed?B.r*.7:0));if(!s.landed)c.rotate(s.t*6);
        if(s.landed&&B.melon){c.fillStyle='#e8283c';c.beginPath();c.ellipse(0,B.r*.5,B.r*1.6,B.r*.45,0,0,7);c.fill();c.fillStyle='#2f9e44';c.beginPath();c.ellipse(0,B.r*.45,B.r*1.6,B.r*.45,0,Math.PI,0,true);c.fill();}
        else B.draw(c,0,0,B.r);c.restore();}c.globalAlpha=1;});
    const s=last();
    if(s){const[x,y]=posAt(s,s.t),bx=X(x),by=Y(y),uy=s.g*s.t,vs=clamp(sc*.5,2.8,7);
      if(S.vec&&!s.landed){arrow(c,bx,by,s.u0*vs,0,'#2563eb','$u_x$');if(uy>.3)arrow(c,bx,by,0,uy*vs,'#2563eb','$u_y$');arrow(c,bx,by,s.u0*vs,uy*vs,'#00a86b','u');}
      if(S.gv&&!s.landed)arrow(c,bx-22,by,0,42,'#ff8f00','g');
      api.hud([['t',fmt(s.t,2)+' s'],['x',fmt(x)+' m'],['y',fmt(y)+' m'],['u',fmt(Math.hypot(s.u0,uy))+' m/s']]);}
    else api.hud([['t','0,00 s'],['x','0,0 m'],['y',fmt(S.h)+' m'],['u',fmt(S.u0)+' m/s']]);
    if(S.tape){const ax=X(tape.a[0]),ay=Y(tape.a[1]),bx=X(tape.b[0]),by=Y(tape.b[1]);c.lineCap='round';c.strokeStyle='#16204a';c.lineWidth=8;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();c.strokeStyle='#ffe14d';c.lineWidth=5;c.stroke();c.lineCap='butt';
      [[ax,ay],[bx,by]].forEach(([x,y])=>{c.fillStyle='#ffe14d';c.beginPath();c.arc(x,y,9,0,7);c.fill();c.strokeStyle='#16204a';c.lineWidth=2.5;c.stroke();c.beginPath();c.moveTo(x-4,y);c.lineTo(x+4,y);c.moveTo(x,y-4);c.lineTo(x,y+4);c.stroke();});
      pill(c,(ax+bx)/2,(ay+by)/2-18,fmt(Math.hypot(tape.b[0]-tape.a[0],tape.b[1]-tape.a[1]),2)+' m','#16204a','#ffe14d');}
  }
  function graph(){const s=last();if(!s){api.plot('plot',{empty:'Ρίξε μια βολή για να δεις το διάγραμμα'});return;}
    let o,fx;if(S.plot==='yx'){o={xmax:Math.max(s.R,1),ymax:s.h,xl:'x (m)',yl:'y (m)'};fx=t=>posAt(s,t);}
    else if(S.plot==='uy'){o={xmax:s.tf,ymax:s.g*s.tf,xl:'t (s)',yl:'$u_y$ (m/s)'};fx=t=>[t,s.g*t];}
    else{o={xmax:s.tf,ymax:Math.max(s.u0*1.4,1),xl:'t (s)',yl:'$u_x$ (m/s)'};fx=t=>[t,s.u0];}
    const full=[],pts=[];for(let i=0;i<=60;i++){full.push(fx(s.tf*i/60));if(s.tf*i/60<=s.t)pts.push(fx(s.tf*i/60));}pts.push(fx(s.t));
    o.series=[{pts:full,col:'rgba(124,156,255,.25)',w:2},{pts,col:s.col,dot:1}];api.plot('plot',o);}
  function newRound(){const h=2+Math.floor(Math.random()*36),need=Math.round((4+Math.random()*18)*2)/2;shots=[];results();
    tol=Math.max(.5,1.3-.1*(api.G.level-1));api.set('h',h);target.x=Math.round(need*tf(h,S.g)*10)/10;
    api.game.goal(`Πέτυχε τον στόχο στα <b>${fmt(target.x)} m</b> από ύψος <b>${h} m</b> (στη ${(PLAN[S.g]||PLAN['9.81']).name}). Άλλαξε μόνο το $u_0$.`,`$t = \\sqrt{2h/g}$ = ${fmt(tf(h,S.g),2)} s<br>$u_0 = x/t$ = ;`);}
  /* =================== 3D VIEW =================== */
  let V3=null,view='2d',cam='free';
  const bounds=()=>{let wx=Math.max(14,target.x+4,S.u0*tf(S.h,S.g)+3),wy=Math.max(12,S.h+4);shots.forEach(s=>{wx=Math.max(wx,s.R+3);wy=Math.max(wy,s.h+4);});return[wx,wy];};
  function setView(v){
    if(v==='3d'){if(!K3.webgl()){api.banner('Χωρίς 3D','Η συσκευή δεν υποστηρίζει WebGL');return;}
      api.btn('view','…');
      K3.load().then(()=>{if(api.dead)return;try{if(!V3)V3=build3D();}catch(e){console.error(e);api.banner('Σφάλμα 3D',String(e.message||e));api.btn('view','3D',false);return;}
        V3.st.show(true);V3.st.cur.init=false;view='3d';api.btn('view','2D',true);api.$('.tool3').style.display='flex';V3.st.resize();})
       .catch(()=>{api.banner('Δεν φορτώθηκε το 3D','Χρειάζεται internet την πρώτη φορά');api.btn('view','3D',false);});}
    else{view='2d';if(V3)V3.st.show(false);api.btn('view','3D',false);api.$('.tool3').style.display='none';}}
  function build3D(){
   const st=K3.stage(api,{theta:-.55,phi:.3,onLost:()=>{view='2d';api.btn('view','3D',false);api.$('.tool3').style.display='none';api.banner('Το 3D σταμάτησε','Η συσκευή έμεινε χωρίς μνήμη γραφικών. Γύρισα στο 2D.',2600);const old=V3;V3=null;setTimeout(()=>{try{old&&old.st.dispose();}catch(e){}},50);}});const T=st.T,W3=st.scene,V=(x,y,z)=>new T.Vector3(x,y,z);
   const PL3={'9.81':{sky:0x8fc8ff,ground:0x5cc64a,rock:0x9a7552,far:0x7fc6a4},'3.71':{sky:0xe6a37e,ground:0xc0532c,rock:0xa4492a,far:0xd98a62},'1.62':{sky:0x05060f,ground:0xa6abb5,rock:0x8d929c,far:0x3a4060}};
   const grassTex=K3.canvasTex(T,128,128,(c,w,h)=>K3.noise(c,w,h,'#ffffff',['#d6d6d6','#bcbcbc','#f2f2f2']),[80,40]);
   const capTex=K3.canvasTex(T,128,128,(c,w,h)=>K3.noise(c,w,h,'#ffffff',['#d6d6d6','#bcbcbc']),[2,2]);
   const rockTex=K3.canvasTex(T,128,128,(c,w,h)=>{K3.noise(c,w,h,'#ffffff',['#cfcfcf','#a5a5a5'],900,5);c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=3;for(let y=10;y<h;y+=22){c.beginPath();c.moveTo(0,y);c.lineTo(w,y+7);c.stroke();}},[2,3]);
   const groundMat=new T.MeshStandardMaterial({color:0x5cc64a,map:grassTex,roughness:1});
   const ground=new T.Mesh(new T.PlaneGeometry(1400,700),groundMat);ground.rotation.x=-Math.PI/2;ground.position.set(250,0,0);ground.receiveShadow=true;W3.add(ground);
   const rockMat=new T.MeshStandardMaterial({color:0x9a7552,map:rockTex,roughness:.95});
   const cliff=new T.Mesh(new T.BoxGeometry(14,1,18),rockMat);cliff.castShadow=cliff.receiveShadow=true;W3.add(cliff);
   const capMat=new T.MeshStandardMaterial({color:0x5cc64a,map:capTex,roughness:1});
   const cap=new T.Mesh(new T.BoxGeometry(14.3,.5,18.3),capMat);cap.receiveShadow=true;cap.castShadow=true;W3.add(cap);
   // ruler stripes on ground
   const tickMat=new T.MeshBasicMaterial({color:0xffffff});const ticks=[];for(let i=0;i<60;i++){const m=new T.Mesh(new T.BoxGeometry(.25,.05,2.2),tickMat);m.position.set(i*5,.03,7);W3.add(m);ticks.push(m);}
   const hills=[];for(let i=0;i<10;i++){const m=new T.Mesh(new T.SphereGeometry(35+Math.random()*35,24,12),new T.MeshStandardMaterial({color:0x7fc6a4,roughness:1}));m.scale.y=.32;m.position.set(-80+i*60,-5,-170-Math.random()*80);W3.add(m);hills.push(m);}
   const clouds=[];for(let i=0;i<8;i++){const c=K3.cloud(T);c.position.set(-60+i*40,40+Math.random()*25,-80-Math.random()*90);c.scale.setScalar(1.3+Math.random());W3.add(c);clouds.push(c);}
   const sp=[];for(let i=0;i<700;i++){const a=Math.random()*Math.PI*2,b=Math.random()*Math.PI*.45,r=1000;sp.push(r*Math.cos(a)*Math.cos(b),r*Math.sin(b)+10,r*Math.sin(a)*Math.cos(b));}
   const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(sp,3));const stars=new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,fog:false}));W3.add(stars);
   const earth=new T.Mesh(new T.SphereGeometry(45,32,20),new T.MeshStandardMaterial({color:0x3f8cff,emissive:0x16306a,roughness:.8,fog:false}));earth.position.set(380,260,-800);W3.add(earth);
   // cannon
   const cannon=new T.Group(),iron=new T.MeshStandardMaterial({color:0x2b2f45,metalness:.6,roughness:.35}),wood=new T.MeshStandardMaterial({color:0x6b3f1d,roughness:.8});
   const bg=new T.Group(),barrel=new T.Mesh(new T.CylinderGeometry(.42,.6,3.2,20),iron);barrel.rotation.z=-Math.PI/2;barrel.position.set(.4,1.15,0);barrel.castShadow=true;bg.add(barrel);
   const band=new T.Mesh(new T.TorusGeometry(.58,.1,8,24),new T.MeshStandardMaterial({color:0xffb547,metalness:.5,roughness:.4}));band.rotation.y=Math.PI/2;band.position.set(-.6,1.15,0);bg.add(band);cannon.add(bg);
   [-.75,.75].forEach(z=>{const w=new T.Mesh(new T.CylinderGeometry(.75,.75,.25,22),wood);w.rotation.x=Math.PI/2;w.position.set(-.4,.75,z);w.castShadow=true;cannon.add(w);});
   const car=new T.Mesh(new T.BoxGeometry(2,.5,1.2),wood);car.position.set(-.6,.75,0);car.castShadow=true;cannon.add(car);W3.add(cannon);
   // target
   const tgt=new T.Group(),discs=[];[[2.2,0xff2d2d],[1.47,0xffffff],[.73,0xff2d2d]].forEach(([r,c],i)=>{const d=new T.Mesh(new T.CylinderGeometry(r,r,.08,40),new T.MeshStandardMaterial({color:c,roughness:.6}));d.position.y=.05+i*.02;d.receiveShadow=true;tgt.add(d);discs.push(d);});
   const pole=new T.Mesh(new T.CylinderGeometry(.08,.08,6,8),new T.MeshStandardMaterial({color:0x5a3a1a}));pole.position.y=3;pole.castShadow=true;tgt.add(pole);
   const flag=new T.Mesh(new T.BoxGeometry(2,1.2,.06),new T.MeshStandardMaterial({color:0xff2d2d}));flag.position.set(1,5.3,0);flag.castShadow=true;tgt.add(flag);W3.add(tgt);
   const ghostMat=new T.LineDashedMaterial({color:0xffffff,dashSize:.8,gapSize:.8,transparent:true,opacity:.85});let ghost=null,ghostKey='';
   const aU=K3.arrow(T,0x00a86b),aUx=K3.arrow(T,0x2563eb),aUy=K3.arrow(T,0x2563eb),aG=K3.arrow(T,0xff8f00);[aU,aUx,aUy,aG].forEach(a=>W3.add(a));
   const ballGeo=new T.SphereGeometry(1,28,18),dotGeo=new T.SphereGeometry(1,10,8);
   const stripeTex=K3.canvasTex(T,64,64,(c,w,h)=>{c.fillStyle='#2f9e44';c.fillRect(0,0,w,h);c.fillStyle='#1b6b2b';for(let x=0;x<w;x+=16)c.fillRect(x,0,7,h);});
   const ballMats=[new T.MeshStandardMaterial({color:0xffffff,roughness:.35}),new T.MeshStandardMaterial({color:0x2a2f40,metalness:.7,roughness:.3}),new T.MeshStandardMaterial({map:stripeTex,roughness:.5})];
   const splatMat=new T.MeshStandardMaterial({color:0xe8283c,roughness:.6});
   const m3=new Map();
   function meshes(s){let o=m3.get(s);if(o)return o;const col=new T.Color(s.col);const ball=new T.Mesh(ballGeo,ballMats[s.ball]);ball.castShadow=true;W3.add(ball);
     o={ball,trail:K3.trail(T,W3,320,.2,col),dots:[],dotMat:new T.MeshStandardMaterial({color:0xffffff,emissive:col,emissiveIntensity:.6}),lastT:-1};m3.set(s,o);return o;}
   function drop(s){const o=m3.get(s);if(!o)return;W3.remove(o.ball);o.trail.dispose();o.dots.forEach(d=>W3.remove(d));o.dotMat.dispose();m3.delete(s);}
   let plan=null;
   function setPlanet(){const P=PL3[S.g];W3.background=new T.Color(P.sky);W3.fog=new T.Fog(P.sky,S.g<2?500:200,S.g<2?2000:900);groundMat.color.set(P.ground);capMat.color.set(P.ground);rockMat.color.set(P.rock);
     hills.forEach(h=>h.material.color.set(P.far));clouds.forEach(c=>c.visible=S.g>2);stars.visible=earth.visible=S.g<2;st.hemi.intensity=S.g<2?.4:.85;st.sun.intensity=S.g<2?1.4:1.05;plan=S.g;}
   let rb=.5,wx=30,wy=20;
   function sync(dt){if(plan!==S.g)setPlanet();[wx,wy]=bounds();rb=clamp(wx/70,.35,1.3);
     cliff.scale.y=S.h;cliff.position.set(-7,S.h/2,0);cap.position.set(-7,S.h+.25,0);
     recoil=Math.max(0,recoil-dt*4);cannon.position.set(-2,S.h+.5,0);cannon.scale.setScalar(clamp(wx/40,.8,2.2));bg.position.x=-(recoil*1.1+(aim?Math.min(1.2,(S.u0-2)*.05):0));
     tgt.position.set(target.x,0,0);const tk=Math.max(tol,.6)/2.2;discs.forEach(d=>d.scale.set(tk,1,tk));pole.scale.y=flag.scale.x=1;
     const step=[1,2,5,10,20,50].find(s=>s>=wx/12)||50;ticks.forEach((m,i)=>{m.position.x=i*step;m.visible=i*step<wx*1.6;});
     const gk=S.ghost&&!api.isGame()?[S.h,S.u0,S.g,rb.toFixed(2)].join('|'):'';if(gk===ghostKey){}else if(gk){ghostKey=gk;const Tf=tf(S.h,S.g),pts=[];for(let i=0;i<=50;i++){const t=Tf*i/50;pts.push(V(S.u0*t,S.h-.5*S.g*t*t+rb,0));}
       if(ghost){W3.remove(ghost);ghost.geometry.dispose();}ghost=new T.Line(new T.BufferGeometry().setFromPoints(pts),ghostMat);ghost.computeLineDistances();W3.add(ghost);}
     else{ghostKey='';if(ghost){W3.remove(ghost);ghost.geometry.dispose();ghost=null;}}
     for(const s of [...m3.keys()])if(!shots.includes(s))drop(s);
     const rt=clamp(wx/260,.09,.35),rd=rt*1.9;
     shots.forEach((s,i)=>{const o=meshes(s),isL=i===shots.length-1,[x,y]=posAt(s,s.t),B=BALLS[s.ball],r=rb*(B.melon?1.25:1);
       o.ball.visible=!s.landed||isL;
       if(s.landed&&B.melon){o.ball.material=splatMat;o.ball.scale.set(r*1.9,r*.3,r*1.9);o.ball.position.set(x,r*.3,0);}
       else{o.ball.scale.setScalar(r);o.ball.position.set(x,y+r,0);if(!s.landed)o.ball.rotation.z=-s.t*6;}
       if(o.lastT!==s.t){o.lastT=s.t;const n=Math.max(2,Math.ceil(s.t/s.tf*40)),pts=[];for(let k=0;k<=n;k++){const[px,py]=posAt(s,s.t*k/n);pts.push([px,py+r,0]);}
         if(s.t>0)o.trail.path(pts,rt,1.6);
         const need=Math.floor(s.t/.2+1e-9)+1;while(o.dots.length<need){const k=o.dots.length,[px,py]=posAt(s,k*.2),d=new T.Mesh(dotGeo,o.dotMat);d.position.set(px,py+r,0);d.scale.setScalar(rd);W3.add(d);o.dots.push(d);}}
       o.trail.mesh.visible=true;o.dots.forEach(d=>d.visible=S.dots);});
     const s=shots[shots.length-1];[aU,aUx,aUy,aG].forEach(a=>a.visible=false);
     if(s&&!s.landed){const[x,y]=posAt(s,s.t),uy=s.g*s.t,k=clamp(wx/55,.25,1.4),th=clamp(wx/45,.6,2.6),O=V(x,y+rb,0);
       if(S.vec){aUx.userData.set(O,V(s.u0*k,0,0),th);if(uy>.3)aUy.userData.set(O,V(0,-uy*k,0),th);aU.userData.set(O,V(s.u0*k,-uy*k,0),th);}
       if(S.gv)aG.userData.set(V(x-rb*2.5,y+rb,0),V(0,-3*th,0),th);}
     clouds.forEach(c=>{c.position.x+=dt*1.5;if(c.position.x>400)c.position.x=-120;});
     st.focus.set((wx-16)/2,Math.max(4,wy*.42),0);const asp=api.W/Math.max(1,api.H);st.dist=Math.max((wx+20)/(2*Math.tan(22.5*Math.PI/180))/Math.min(asp,1.7)*1.08,wy*1.7);
     let ov=null;if(cam==='follow'&&s&&!s.landed){const[x,y]=posAt(s,s.t),f=clamp(wx/45,.7,2.2);ov={pos:V(x-9*f,y+rb+3.5*f,13*f),look:V(x+6*f,Math.max(0,y-2*f),0)};}
     st.update(dt,ov);st.sun.position.set(st.focus.x-70,140,90);st.sun.target.position.copy(st.focus);st.render();}
   const P2=(x,y,z=0)=>st.toScreen(x,y,z);
   function overlay(){const c=ctx,W=api.W,H=api.H;c.clearRect(0,0,W,H);const step=[1,2,5,10,20,50].find(s=>s>=wx/12)||50;
     for(let x=0;x<wx*1.6;x+=step){const p=P2(x,0,8.6);if(p.ok&&p.x>-20&&p.x<W+20)label(c,p.x,p.y+8,x+' m','#16204a',11);}
     const tp=P2(target.x,7.4,0);if(tp.ok)pill(c,tp.x,tp.y,fmt(target.x)+' m');
     if(!api.isGame()){const hp=P2(-7,S.h,9.2);if(hp.ok)handle(c,hp.x,hp.y+14,'ns',fmt(S.h,0)+' m');}
     if(aim){const cp=P2(-2,S.h+4,0);pill(c,cp.x,cp.y,'$u_0$ = '+fmt(S.u0)+' m/s','#ff3d2e','#fff');}
     const s=shots[shots.length-1];
     if(s&&!s.landed&&(S.vec||S.gv)){const[x,y]=posAt(s,s.t),uy=s.g*s.t,k=clamp(wx/55,.25,1.4),th=clamp(wx/45,.6,2.6),yy=y+rb;
       const lab=(px,py,t,col)=>{const p=P2(px,py,0);if(p.ok)label(c,p.x+10,p.y+10,t,col,13);};
       if(S.vec){lab(x+s.u0*k,yy,'$u_x$','#2563eb');if(uy>.3)lab(x,yy-uy*k,'$u_y$','#2563eb');lab(x+s.u0*k,yy-uy*k,'u','#00a86b');}if(S.gv)lab(x-rb*2.5,yy-3*th,'g','#ff8f00');}
     if(S.tape){const a=P2(tape.a[0],tape.a[1]),b=P2(tape.b[0],tape.b[1]);c.lineCap='round';c.strokeStyle='#16204a';c.lineWidth=8;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();c.strokeStyle='#ffe14d';c.lineWidth=5;c.stroke();c.lineCap='butt';
       [a,b].forEach(q=>{c.fillStyle='#ffe14d';c.beginPath();c.arc(q.x,q.y,9,0,7);c.fill();c.strokeStyle='#16204a';c.lineWidth=2.5;c.stroke();});pill(c,(a.x+b.x)/2,(a.y+b.y)/2-18,fmt(Math.hypot(tape.b[0]-tape.a[0],tape.b[1]-tape.a[1]),2)+' m','#16204a','#ffe14d');}
     hudNow();}
   function hit(p){const near=(q,d=26)=>q.ok&&Math.hypot(p.x-q.x,p.y-q.y)<d;
     if(near(P2(-2,S.h+1.6,0),40))return'cannon';
     if(!api.isGame()){const hp=P2(-7,S.h,9.2);if(hp.ok&&Math.hypot(p.x-hp.x,p.y-hp.y-14)<30)return'height';}
     if(S.tape){if(near(P2(tape.a[0],tape.a[1])))return'ta';if(near(P2(tape.b[0],tape.b[1])))return'tb';}
     if(!api.isGame()&&near(P2(target.x,3,0),34))return'target';return'orbit';}
   function down(k,p,d){d.lx=p.x;d.ly=p.y;if(k==='height'){const a=P2(-7,S.h,9.2),b=P2(-7,S.h+1,9.2);d.ppm=Math.max(2,Math.abs(a.y-b.y));d.h0=S.h;}if(k==='cannon'){d.cx=P2(-2,S.h+1.6,0).x;}}
   function drag(k,p,d){if(k==='orbit'){st.orbit(p.x-d.lx,p.y-d.ly);d.lx=p.x;d.ly=p.y;if(cam!=='free'){cam='free';camBtns();}return;}
     if(k==='cannon'){aim=true;api.set('u0',clamp(Math.round((2+Math.max(0,d.cx-p.x)/7)*2)/2,2,25));}
     if(k==='height')api.set('h',clamp(Math.round(d.h0+(d.y0-p.y)/d.ppm),2,45));
     const q=st.rayPlane(p.x,p.y,V(0,0,1),0);if(q){if(k==='target')target.x=Math.max(0,Math.round(q.x*10)/10);if(k==='ta')tape.a=[q.x,Math.max(0,q.y)];if(k==='tb')tape.b=[q.x,Math.max(0,q.y)];}}
   function tap(p){let best=null,bd=20;shots.forEach(s=>{for(let t=0;t<=s.t+1e-9;t+=.2){const[x,y]=posAt(s,t),q=P2(x,y+rb);const d=Math.hypot(q.x-p.x,q.y-p.y);if(q.ok&&d<bd){bd=d;best={s,t,x,y,q};}}});
     if(best){const uy=best.s.g*best.t;api.tip(best.q.x,best.q.y,`$t$ = ${fmt(best.t,2)} s · $x$ = ${fmt(best.x)} m<br>$y$ = ${fmt(best.y)} m · $u$ = ${fmt(Math.hypot(best.s.u0,uy))} m/s`);}else api.tip();}
   api.cv.addEventListener('wheel',e=>{if(view!=='3d')return;e.preventDefault();st.zoom=clamp(st.zoom*(e.deltaY>0?1.1:.9),.3,2.5);},{passive:false});
   return{st,sync,overlay,hit,down,drag,tap};}
  function camBtns(){api.$$('.tool3 [data-act^=cam-]').forEach(b=>b.classList.toggle('on',b.dataset.act==='cam-'+cam));}
  function hudNow(){const s=shots[shots.length-1];if(s){const[x,y]=posAt(s,s.t),uy=s.g*s.t;api.hud([['t',fmt(s.t,2)+' s'],['x',fmt(x)+' m'],['y',fmt(y)+' m'],['u',fmt(Math.hypot(s.u0,uy))+' m/s']]);}
    else api.hud([['t','0,00 s'],['x','0,0 m'],['y',fmt(S.h)+' m'],['u',fmt(S.u0)+' m/s']]);}
  return{
   probe:()=>({shots:LOG.slice()}),probeReset(){LOG=[];},
   frame(dt){if(!S.paused){const k=S.slow?.35:1;shots.forEach(s=>{if(!s.landed){s.t+=dt*k;if(s.t>=s.tf){s.t=s.tf;land(s);}}});}if(view==='3d'&&V3&&!V3.st.lost){V3.sync(S.paused?0:dt);V3.overlay();}else draw(S.paused?0:dt);api.tick()&&graph();},
   destroy(){if(V3)V3.st.dispose();},
   act(a){if(a==='view'){setView(view==='3d'?'2d':'3d');return;}if(a.startsWith('cam-')){cam=a.slice(4);if(V3){if(cam==='side'){V3.st.theta=0;V3.st.phi=.04;}if(cam==='free'){V3.st.theta=-.55;V3.st.phi=.3;}}camBtns();return;}if(a==='zin'&&V3){V3.st.zoom=clamp(V3.st.zoom*.85,.3,2.5);return;}if(a==='zout'&&V3){V3.st.zoom=clamp(V3.st.zoom*1.18,.3,2.5);return;}if(a==='fire')fire();if(a==='reset'){shots=[];results();}if(a==='clear'){shots=[];results();}if(a==='pause'){S.paused=!S.paused;api.btn('pause',null,S.paused);}if(a==='slow'){S.slow=!S.slow;api.btn('slow',null,S.slow);}},
   exMode(on){if(!on&&S.g===10)api.set('g',9.81);},
   change(k,v){if(k==='_x'){results();return;}if(k==='g'){api.outO('g',fmt(v,2)+' m/s²');shots=[];results();if(api.isGame())newRound();}},
   mode(g){shots=[];results();api.disable('h',g);if(g){api.set('ghost',false);}else{tol=1;}},
   newRound,
   hit(p){if(view==='3d'&&V3)return V3.hit(p);const near=(x,y,d=24)=>Math.hypot(p.x-x,p.y-y)<d;
     if(near(X(0)-20,Y(S.h)-14,34))return'cannon';
     if(!api.isGame()&&near(X(0)/2,Y(S.h)+16,30))return'height';
     if(S.tape){if(near(X(tape.a[0]),Y(tape.a[1])))return'ta';if(near(X(tape.b[0]),Y(tape.b[1])))return'tb';}
     if(!api.isGame()&&near(X(target.x),gy-20,28))return'target';return null;},
   down(k,p,d){if(view==='3d'&&V3)V3.down(k,p,d);},
   cursor:k=>k==='orbit'?'grab':k==='height'?'ns-resize':k==='cannon'?'grab':'move',
   drag(k,p,d){if(view==='3d'&&V3){V3.drag(k,p,d);return;}if(k==='cannon'){const pull=Math.max(0,X(0)-24-p.x);aim=true;api.set('u0',clamp(Math.round((2+pull/7)*2)/2,2,25));}
     if(k==='height')api.set('h',clamp(Math.round(WY(p.y)),2,45));
     if(k==='target')target.x=Math.max(0,Math.round(WX(p.x)*10)/10);
     if(k==='ta')tape.a=[WX(p.x),Math.max(0,WY(p.y))];if(k==='tb')tape.b=[WX(p.x),Math.max(0,WY(p.y))];},
   up(k,p,d){if(k==='cannon'){aim=false;fire();}if(k==='orbit'&&!d.moved&&V3)V3.tap(p);},
   tap(p){if(view==='3d')return;let best=null,bd=18;shots.forEach(s=>{for(let t=0;t<=s.t+1e-9;t+=.2){const[x,y]=posAt(s,t),d=Math.hypot(X(x)-p.x,Y(y)-p.y);if(d<bd){bd=d;best={s,t,x,y};}}
       if(s.landed&&Math.hypot(X(s.R)-p.x,gy-p.y)<bd){bd=0;best={s,t:s.tf,x:s.R,y:0};}});
     if(best){const uy=best.s.g*best.t;api.tip(X(best.x),Y(best.y),`$t$ = ${fmt(best.t,2)} s · $x$ = ${fmt(best.x)} m<br>$y$ = ${fmt(best.y)} m · $u$ = ${fmt(Math.hypot(best.s.u0,uy))} m/s`);}else api.tip();},
  };
 }});
