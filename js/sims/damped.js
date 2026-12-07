/* ============ Φθίνουσα Ταλάντωση ============ */
const LIQ=[['air','Αέρας',.05,'rgba(200,230,255,.12)'],['water','Νερό',.5,'rgba(64,156,255,.38)'],['oil','Λάδι',1.5,'rgba(230,170,40,.45)'],['honey','Μέλι',4,'rgba(214,130,20,.72)']];
function tank(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y+h*.12,w,h*.88);c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+h);c.lineTo(x+w,y+h);c.lineTo(x+w,y);c.stroke();
  c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2;c.beginPath();c.moveTo(x+8,y+h*.2);c.lineTo(x+8,y+h-10);c.stroke();}
function ceiling(c,x0,x1,y){c.fillStyle='#5b6795';c.fillRect(x0,y-14,x1-x0,14);c.strokeStyle='#3d4a7a';c.lineWidth=2;for(let x=x0;x<x1;x+=12){c.beginPath();c.moveTo(x,y-14);c.lineTo(x+10,y-24);c.stroke();}}
function weight(c,x,y,m,col='#3d5cff'){const w=46+m*8,h=28+m*5;const g=c.createLinearGradient(x-w/2,0,x+w/2,0);g.addColorStop(0,col);g.addColorStop(.5,'#fff');g.addColorStop(1,col);c.fillStyle=g;c.beginPath();c.roundRect(x-w/2,y,w,h,6);c.fill();c.strokeStyle='#16204a';c.lineWidth=2;c.stroke();
  c.fillStyle='#16204a';c.font='800 13px Inter,system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(fmt(m,1)+' kg',x,y+h/2);c.beginPath();c.moveTo(x,y);c.lineTo(x,y-6);c.stroke();return h;}

reg({id:'damped',cls:'c',title:'Φθίνουσα Ταλάντωση',sub:'Απόσβεση',game:true,secret:['L','T','th','r','reg','E'],
 desc:'Τράβα το βαρίδι και άφησέ το σε αέρα, νερό, λάδι ή μέλι. Πόσο γρήγορα σβήνει;',
 art(c,w,h,col){c.beginPath();c.moveTo(16,h/2);for(let x=0;x<w-32;x++)c.lineTo(16+x,h/2-38*Math.exp(-x/90)*Math.cos(x/9));c.stroke();c.globalAlpha=.4;c.setLineDash([4,4]);c.beginPath();for(let x=0;x<w-32;x++)c.lineTo(16+x,h/2-38*Math.exp(-x/90));c.stroke();c.setLineDash([]);c.globalAlpha=1;},
 coach:'Τράβα το βαρίδι προς τα κάτω ή πάνω και άφησέ το! Άλλαξε το υγρό για να δεις πώς σβήνει η ταλάντωση.',
 bar:`<button data-act="reset" title="Επαναφορά">${UI.ico.reset}</button>${UI.playBtn}<button data-act="slow" title="Αργή κίνηση">½×</button>${K3.btn}`,
 overlay:K3.tool([['front','Μπροστά'],['34','3/4'],['top','Από ψηλά']]),
 gameActs:'<button data-act="check">Έλεγχος</button>',
 state:{liq:'water',m:1,k:80,b:.5,A0:1,env:true,vec:false,plot:'x',slow:false},
 panel:
  UI.sec('Υγρό',UI.seg('liq',LIQ.map(l=>[l[0],l[1]]),'water')+'<div style="height:12px"></div>'+UI.range('b','Σταθερά απόσβεσης $b$',0,8,.05,.5,'kg/s',2))+
  UI.sec('Ταλαντωτής',UI.range('m','Μάζα $m$',.5,5,.5,1,'kg',1)+UI.range('k','Σταθερά ελατηρίου $k$',10,200,5,80,'N/m',0)+UI.range('A0','Αρχικό πλάτος $A_0$',.2,1.5,.05,1,'m',2))+
  UI.sec('Εμφάνιση',UI.sw('env','Περιβάλλουσα $A_0 e^{-Λt}$','#ffb547',true)+UI.sw('vec','Δυνάμεις','#e53935',false))+
  UI.sec('Μεγέθη',UI.res([['L','$Λ = b/2m$'],['T','Περίοδος $T$'],['th','Χρόνος υποδιπλ. $t_{1/2}$'],['r','Λόγος $A_n/A_{n+1}$'],['reg','Είδος απόσβεσης'],['E','Ενέργεια $E$']]))+
  UI.plot('plot','Διάγραμμα',[['x','$x(t)$'],['E','$E(t)$']],'x')+
  UI.theory('Δύναμη απόσβεσης: $F = -b \\cdot u$<br>Πλάτος: $A = A_0 e^{-Λt}$, $Λ = \\frac{b}{2m}$<br>Χρόνος υποδιπλασιασμού: $t_{1/2} = \\frac{\\ln 2}{Λ}$<br>Ο λόγος δύο διαδοχικών μεγίστων μένει σταθερός: $\\frac{A_n}{A_{n+1}} = e^{ΛT}$'),
 build(api){
  const {S,ctx}=api;
  let sgn=1,x=S.A0,v=0,t=0,run=false,hist=[],peaks=[],grab=false,target=null,checkAt=null;
  function vals(){const L=S.b/(2*S.m),w0=Math.sqrt(S.k/S.m),d=w0*w0-L*L;api.out('L',fmt(L,3)+' s⁻¹');
    if(d>0){const T=2*Math.PI/Math.sqrt(d);api.out('T',fmt(T,2)+' s');api.out('r',fmt(Math.exp(L*T),2));}else{api.out('T','–');api.out('r','–');}
    api.out('th',L>0?fmt(Math.LN2/L,2)+' s':'∞');api.out('reg',d>1e-6?(L<.02?'Σχεδόν αμείωτη':'Υποκρίσιμη (ταλαντώνεται)'):Math.abs(d)<=1e-6?'Κρίσιμη':'Υπερκρίσιμη (δεν ταλαντώνεται)');
    if(api.isGame()){api.out('L','?');api.out('th','?');api.out('r','?');}}
  let LOG=[],logged=false;
  function reset(keep){logged=false;x=keep?x:S.A0*sgn;v=0;t=0;hist=[];peaks=[];run=false;api.btn('play',UI.ico.play+' Άφησέ το');}
  const acc=(x,v)=>(-S.k*x-S.b*v)/S.m;
  function step(h){const a1=acc(x,v),k1x=v,k2x=v+h/2*a1,a2=acc(x+h/2*k1x,k2x),k3x=v+h/2*a2,a3=acc(x+h/2*k2x,k3x),k4x=v+h*a3,a4=acc(x+h*k3x,k4x);
    const nx=x+h/6*(k1x+2*k2x+2*k3x+k4x),nv=v+h/6*(a1+2*a2+2*a3+a4);if(v>0&&nv<=0)peaks.push([t,nx]);x=nx;v=nv;t+=h;}
  let topY=40,eqY=0,sc=80,cx=0;
  function draw(){const W=api.W,H=api.H,c=ctx;cx=W<520?W*.55:W*.32;topY=46;sc=Math.min((H-200)/3.6,150);eqY=topY+40+1.9*sc;
    const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#263266');bg.addColorStop(1,'#141c40');c.fillStyle=bg;c.fillRect(0,0,W,H);
    ceiling(c,cx-90,cx+90,topY);
    const liq=LIQ.find(l=>l[0]===S.liq)||['custom','',0,'rgba(120,180,255,.3)'];const col=liq[3];
    const tw=Math.min(190,W*.36),tTop=eqY-1.55*sc,tBot=eqY+1.7*sc+40;tank(c,cx-tw/2,tTop,tw,tBot-tTop,col);
    // ruler
    const rx=cx+tw/2+26;c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=1.5;c.beginPath();c.moveTo(rx,eqY-1.5*sc);c.lineTo(rx,eqY+1.5*sc);c.stroke();c.fillStyle='#cdd5f5';c.font='700 10px Inter,system-ui';c.textAlign='left';c.textBaseline='middle';
    for(let k=-1.5;k<=1.51;k+=.5){c.beginPath();c.moveTo(rx-6,eqY+k*sc);c.lineTo(rx,eqY+k*sc);c.stroke();c.fillText(fmt(-k,1),rx+5,eqY+k*sc);}
    c.strokeStyle='rgba(255,225,77,.6)';c.setLineDash([5,5]);c.beginPath();c.moveTo(cx-tw/2-10,eqY);c.lineTo(rx,eqY);c.stroke();c.setLineDash([]);pill(c,cx-tw/2-30,eqY,'Θ.Ι.','#ffe14d','#16204a',10);
    if(S.env){const A=Math.abs(S.A0)*Math.exp(-S.b/(2*S.m)*t);c.strokeStyle='#ffb547';c.lineWidth=2;c.setLineDash([3,4]);[1,-1].forEach(s=>{c.beginPath();c.moveTo(cx-tw/2+6,eqY-s*A*sc);c.lineTo(cx+tw/2-6,eqY-s*A*sc);c.stroke();});c.setLineDash([]);}
    const my=eqY-x*sc;spring(c,cx,topY,cx,my-6,14,10,'#cdd5f5',2.5);const wh=weight(c,cx,my-8,S.m,'#7c9cff');
    // bubbles in liquid when moving
    if(Math.abs(v)>.3&&S.liq!=='air'&&Math.random()<.4)FX.burst(cx+(Math.random()-.5)*30,my+wh,{n:1,a0:-Math.PI/2,spread:.3,v:40,col:'rgba(255,255,255,',r:3,grav:-80,life:.8});
    if(S.vec){const fk=Math.min(60,sc*.4)/Math.max(S.k*S.A0,1);arrow(c,cx-30,my+wh/2-8,0,S.k*x*fk,'#e53935','F_{επ}',{off:20});arrow(c,cx+30,my+wh/2-8,0,S.b*v*fk,'#ff8f00','F_{αντ}',{off:20});}
    if(!run)handle(c,cx,my+wh+4,'ns');
    scope(c,W,H);
    const E=.5*S.k*x*x+.5*S.m*v*v;api.out('E',fmt(E,2)+' J');
    api.hud([['t',fmt(t,2)+' s'],['x',fmt(x,2)+' m'],['u',fmt(v,2)+' m/s'],['A',fmt(S.A0*Math.exp(-S.b/(2*S.m)*t),2)+' m']]);}
  function scope(c,W,H){
    if(W>520){const gx0=W*.56,gx1=W-24,gy0=H*.2,gy1=H*.62;c.fillStyle='rgba(11,16,32,.55)';c.beginPath();c.roundRect(gx0,gy0,gx1-gx0,gy1-gy0,14);c.fill();
      const midY=(gy0+gy1)/2,amp=(gy1-gy0)*.42;const span=12;const t0=Math.max(0,t-span);c.strokeStyle='rgba(255,255,255,.12)';c.beginPath();c.moveTo(gx0+10,midY);c.lineTo(gx1-10,midY);c.stroke();
      const XX=tt=>gx0+10+(tt-t0)/span*(gx1-gx0-20);
      if(S.env){c.strokeStyle='rgba(255,181,71,.7)';c.setLineDash([3,4]);[1,-1].forEach(s=>{c.beginPath();for(let tt=t0;tt<=t;tt+=.1){const yy=midY-s*S.A0*Math.exp(-S.b/(2*S.m)*tt)/1.5*amp;tt===t0?c.moveTo(XX(tt),yy):c.lineTo(XX(tt),yy);}c.stroke();});c.setLineDash([]);}
      c.strokeStyle='#36e2c4';c.lineWidth=2.4;c.beginPath();let first=true;hist.forEach(h=>{if(h[0]<t0)return;const yy=midY-h[1]/1.5*amp;first?c.moveTo(XX(h[0]),yy):c.lineTo(XX(h[0]),yy);first=false;});c.stroke();
      peaks.forEach(p=>{if(p[0]<t0)return;c.fillStyle='#ffb547';c.beginPath();c.arc(XX(p[0]),midY-p[1]/1.5*amp,4,0,7);c.fill();});
      c.fillStyle='#cdd5f5';c.font='700 11px Inter,system-ui';c.textAlign='left';c.textBaseline='top';c.fillText('x(t) · τελευταία 12 s',gx0+12,gy0+8);
      if(target){const yh=midY-S.A0/2/1.5*amp;c.strokeStyle='#ff6fa8';c.setLineDash([6,4]);c.beginPath();c.moveTo(gx0+10,yh);c.lineTo(gx1-10,yh);c.stroke();c.setLineDash([]);c.fillStyle='#ff6fa8';c.textAlign='right';c.fillText('$A_0$/2',gx1-12,yh-14);
        if(target.th>=t0&&target.th<=t0+span){c.strokeStyle='#ff6fa8';c.beginPath();c.moveTo(XX(target.th),gy0+24);c.lineTo(XX(target.th),gy1-6);c.stroke();c.textAlign='center';c.fillText('στόχος $t_{1/2}$',XX(target.th),gy1-20);}}}
  }
  function graph(){const k=S.plot==='x'?1:2;const pts=hist.map(h=>[h[0],h[k]]);const te=Math.max(8,t);
    const ser=[{pts,col:k===1?'#36e2c4':'#a78bfa',dot:1}];
    if(S.env){const e1=[],e2=[];for(let i=0;i<=80;i++){const tt=te*i/80,A=S.A0*Math.exp(-S.b/(2*S.m)*tt);if(k===1){e1.push([tt,A]);e2.push([tt,-A]);}else e1.push([tt,.5*S.k*A*A]);}ser.push({pts:e1,col:'rgba(255,181,71,.6)',dash:[4,4],w:1.6});if(e2.length)ser.push({pts:e2,col:'rgba(255,181,71,.6)',dash:[4,4],w:1.6});}
    api.plot('plot',{xmax:te,ymin:k===1?-S.A0*1.1:0,ymax:k===1?S.A0*1.1:.5*S.k*S.A0*S.A0*1.1,xl:'t (s)',yl:k===1?'x (m)':'E (J)',series:ser});}
  function newRound(){api.set('liq','custom');api.set('m',[1,1.5,2,3][Math.random()*4|0]);api.set('k',100);api.set('A0',1);
    const th=Math.round((1.5+Math.random()*5)*2)/2;const bNeed=2*S.m*Math.LN2/th;if(bNeed>7.5)return newRound();target={th,bNeed};api.set('b',Math.round((bNeed*(Math.random()<.5?.4:2))*20)/20);reset();vals();
    api.game.goal(`Βαρίδι <b>$m$ = ${fmt(S.m,1)} kg</b>. Ρύθμισε τη σταθερά απόσβεσης <b>$b$</b> ώστε το πλάτος να υποδιπλασιάζεται σε <b>$t_{1/2}$ = ${fmt(th,1)} s</b> (±8%). Πάτα <b>Έλεγχος</b>.`,
      `$t_{1/2} = \\frac{\\ln 2}{Λ}$ και $Λ = \\frac{b}{2m}$<br>$\\Rightarrow b = \\frac{2m \\ln 2}{t_{1/2}}$ = ;`);}
  function release(){grab=false;const A=Math.round(Math.abs(x)*20)/20;if(A<.05){reset();return;}sgn=Math.sign(x)||1;api.set('A0',clamp(A,.2,1.5));x=sgn*S.A0;v=0;t=0;hist=[];peaks=[];run=true;api.btn('play',UI.ico.pause+' Παύση');api.coachOff();SFX.play('pop');}
  vals();reset();
  /* =================== 3D =================== */
  const EQ3=2.2,TOP3=4.7;
  const V3=K3.view(api,{presets:{front:{theta:0,phi:.1},'34':{theta:-.55,phi:.3},top:{theta:-.2,phi:.95}},build:sg=>{
   const T=sg.T,W3=sg.scene,V=(a,b,c)=>new T.Vector3(a,b,c);K3.lab(T,W3);
   const beam=new T.Mesh(new T.BoxGeometry(2.6,.25,.9),new T.MeshStandardMaterial({color:0x5b6795,metalness:.4,roughness:.5}));beam.position.set(0,TOP3+.12,0);beam.castShadow=true;W3.add(beam);
   [-1.1,1.1].forEach(xx=>{const p=new T.Mesh(new T.CylinderGeometry(.06,.06,TOP3+.1,10),new T.MeshStandardMaterial({color:0x3d4a7a,metalness:.5}));p.position.set(xx,(TOP3+.1)/2,-.35);p.castShadow=true;W3.add(p);});
   const spr=K3.spring(T,new T.MeshStandardMaterial({color:0xdfe6ff,metalness:.8,roughness:.25}));
   const wMat=new T.MeshStandardMaterial({color:0x7c9cff,metalness:.6,roughness:.3});const wt=new T.Mesh(new T.CylinderGeometry(1,1,1,32),wMat);wt.castShadow=true;W3.add(wt);
   const hook=new T.Mesh(new T.TorusGeometry(.07,.018,8,16),new T.MeshStandardMaterial({color:0xdfe6ff,metalness:.8}));W3.add(hook);
   const tank=K3.tank(T,.85,3.9);W3.add(tank.group);
   const ringM=(col)=>{const m=new T.Mesh(new T.TorusGeometry(.87,.012,6,64),new T.MeshBasicMaterial({color:col}));m.rotation.x=Math.PI/2;W3.add(m);return m;};
   const eqR=ringM(0xffe14d),envU=ringM(0xffb547),envD=ringM(0xffb547);
   const rul=new T.Mesh(new T.BoxGeometry(.06,3,.02),new T.MeshBasicMaterial({color:0xffffff}));rul.position.set(1.15,EQ3,0);W3.add(rul);
   for(let k=-1.5;k<=1.51;k+=.25){const m=new T.Mesh(new T.BoxGeometry(Math.abs(k*2%1)<.01?.18:.1,.012,.02),new T.MeshBasicMaterial({color:0xffffff}));m.position.set(1.1,EQ3+k,0);W3.add(m);}
   const bub=[...Array(24)].map(()=>{const m=new T.Mesh(new T.SphereGeometry(.03,8,6),new T.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.7}));m.visible=false;m.userData.life=0;W3.add(m);return m;});
   let wh=.3;
   return{
    sync(dt){const liq=LIQ.find(l=>l[0]===S.liq);const op=liq?{air:0,water:.35,oil:.45,honey:.7}[liq[0]]:clamp(.15+S.b*.1,.15,.75);
     tank.set(liq?{air:0xcfe8ff,water:0x4aa0ff,oil:0xe6aa28,honey:0xd6820f}[liq[0]]:0x78b4ff,op);
     const r=.22+S.m*.04;wh=.18+S.m*.05;const yb=EQ3+x;wt.scale.set(r,wh,r);wt.position.set(0,yb-wh/2,0);hook.position.set(0,yb+.06,0);
     spr.set(W3,0,TOP3,yb+.12);
     eqR.position.y=EQ3;const A=S.A0*Math.exp(-S.b/(2*S.m)*t);envU.visible=envD.visible=S.env;envU.position.y=EQ3+A;envD.position.y=EQ3-A;
     if(run&&Math.abs(v)>.25&&op>0&&Math.random()<.5){const b=bub.find(q=>!q.visible);if(b){b.visible=true;b.userData.life=1.2;b.position.set((Math.random()-.5)*r*1.6,yb-wh,(Math.random()-.5)*r*1.6);}}
     bub.forEach(b=>{if(!b.visible)return;b.userData.life-=dt;b.position.y+=dt*(1.2-S.b*.15);if(b.userData.life<=0||b.position.y>3.3)b.visible=false;});
     sg.focus.set(0,2.5,0);sg.dist=7.2/Math.min(api.W/Math.max(1,api.H),1.15);sg.update(dt);sg.sun.position.set(-4,9,6);sg.sun.target.position.set(0,2,0);sg.render();},
    overlay(){const c=ctx,W=api.W,H=api.H;const q=sg.toScreen(-.95,EQ3,0);if(q.ok)pill(c,q.x-24,q.y,'Θ.Ι.','#ffe14d','#16204a',10);
     const wq=sg.toScreen(0,EQ3+x-wh/2,.6);if(wq.ok){pill(c,wq.x,wq.y,fmt(S.m,1)+' kg','#fff','#16204a',11);if(!run)handle(c,wq.x,wq.y+28,'ns');}
     scope(c,W,H);const E=.5*S.k*x*x+.5*S.m*v*v;api.out('E',fmt(E,2)+' J');
     api.hud([['t',fmt(t,2)+' s'],['x',fmt(x,2)+' m'],['u',fmt(v,2)+' m/s'],['A',fmt(S.A0*Math.exp(-S.b/(2*S.m)*t),2)+' m']]);},
    hit(p){if(api.isGame())return null;const q=sg.toScreen(0,EQ3+x-wh/2,0);return q.ok&&Math.abs(p.x-q.x)<50&&Math.abs(p.y-q.y)<50?'w':null;},
    down(k,p,d){if(V3.on)return V3.down(k,p,d);grab=true;run=false;},
    drag(k,p){const h=sg.rayPlane(p.x,p.y,V(0,0,1),0);if(h){x=clamp(h.y+wh/2-EQ3,-1.5,1.5);v=0;}},
    up(){release();},
   };}});
  return{
   probe:()=>({runs:LOG.slice()}),probeReset(){LOG=[];},
   frame(dt){if(run&&!grab){const k=S.slow?.35:1,n=10,h=dt*k/n;for(let i=0;i<n;i++)step(h);if(!logged&&t>3){logged=true;LOG.push({liq:S.liq,b:S.b,m:S.m,k:S.k,L:S.b/(2*S.m),w0:Math.sqrt(S.k/S.m),A0:S.A0});}hist.push([t,x,.5*S.k*x*x+.5*S.m*v*v]);if(hist.length>3000)hist.shift();
      if(checkAt&&t>=target.th){const ok=Math.abs(S.b-target.bNeed)/target.bNeed<=.08;checkAt=null;
        if(ok)api.game.win(cx,eqY,`Με $b$ = ${fmt(S.b,2)} kg/s, $t_{1/2}$ = ${fmt(2*S.m*Math.LN2/S.b,2)} s`);
        else api.game.miss(S.b<target.bNeed?'Σβήνει πολύ αργά':'Σβήνει πολύ γρήγορα',`Με αυτό το $b$: $t_{1/2}$ = ${fmt(S.b>0?2*S.m*Math.LN2/S.b:Infinity,2)} s`,`Χρειαζόταν $b$ ≈ ${fmt(target.bNeed,2)} kg/s`);}}
     if(!V3.frame(dt))draw();api.tick()&&graph();},
   destroy(){V3.destroy();},
   act(a){if(V3.act(a))return;if(a==='play'){if(!run&&t>0&&Math.abs(x)<.01){reset();}run=!run;api.btn('play',run?UI.ico.pause+' Παύση':UI.ico.play+' Συνέχεια');}
     if(a==='reset')reset();if(a==='slow'){S.slow=!S.slow;api.btn('slow',null,S.slow);}
     if(a==='check'&&api.isGame()&&!api.G.busy){reset();run=true;checkAt=1;api.btn('play',UI.ico.pause+' Παύση');}},
   change(k,v2){if(k==='liq'){const l=LIQ.find(q=>q[0]===v2);if(l)api.set('b',l[2]);}if(k==='b'&&!api.isGame()){const l=LIQ.find(q=>Math.abs(q[2]-S.b)<1e-9);api.set('liq',l?l[0]:'custom');}
     if(k==='A0'||k==='m'||k==='k'){reset();}if(k==='b'&&api.isGame())reset();vals();},
   mode(g){['liq','m','k','A0'].forEach(k=>api.disable(k,g));if(!g){target=null;checkAt=null;api.set('liq','water');api.set('b',.5);}reset();vals();},
   newRound,
   hit(p){if(V3.on)return V3.hit(p);if(api.isGame())return null;const my=eqY-x*sc;if(Math.abs(p.x-cx)<46&&p.y>my-20&&p.y<my+50)return'w';return null;},
   cursor:k=>k==='orbit'?'grab':'ns-resize',
   down(){grab=true;run=false;},
   drag(k,p,d){if(V3.on)return V3.drag(k,p,d);x=clamp((eqY-(p.y-20))/sc,-1.5,1.5);v=0;},
   up(k,p,d){if(V3.on)return V3.up(k,p,d);release();},
   tap(){api.tip();},
  };
 }});
