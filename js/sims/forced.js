/* ============ Εξαναγκασμένη Ταλάντωση ============ */
reg({id:'forced',cls:'c',title:'Εξαναγκασμένη Ταλάντωση',sub:'Συντονισμός',game:true,secret:['f0','A','Am','st'],
 desc:'Ένας κινητήρας κουνάει το ελατήριο. Γύρνα τη συχνότητα και βρες τον συντονισμό.',
 art(c,w,h,col){c.beginPath();c.moveTo(16,h-18);for(let x=0;x<w-32;x++){const f=x/(w-32)*2;c.lineTo(16+x,h-18-80/Math.sqrt((1-f*f)**2+.06*f*f)/4.5);}c.stroke();
   c.setLineDash([4,4]);c.globalAlpha=.5;c.beginPath();c.moveTo(16+(w-32)/2,10);c.lineTo(16+(w-32)/2,h-10);c.stroke();c.setLineDash([]);c.globalAlpha=1;},
 coach:'Σύρε οριζόντια πάνω στον κινητήρα για να αλλάξεις τη συχνότητα. Όταν f ≈ $f_0$, το πλάτος γίνεται μέγιστο!',
 bar:`<button data-act="reset" title="Επαναφορά">${UI.ico.reset}</button>${UI.playBtn}<button data-act="slow" title="Αργή κίνηση">½×</button><button data-act="fast" title="Γρήγορα">3×</button>${K3.btn}`,
 overlay:K3.tool([['front','Μπροστά'],['34','3/4']]),
 gameActs:'<button data-act="lock">Κλείδωμα συχνότητας</button>',
 state:{f:1,m:1,k:100,b:1,y0:.1,vec:false,meas:true,plot:'A',slow:false},
 panel:
  UI.sec('Διεγέρτης',UI.range('f','Συχνότητα διεγέρτη $f$',.2,4,.01,1,'Hz',2)+UI.range('y0','Πλάτος κίνησης άκρου $y_0$',.05,.25,.01,.1,'m',2))+
  UI.sec('Ταλαντωτής',UI.range('m','Μάζα $m$',.5,5,.5,1,'kg',1)+UI.range('k','Σταθερά ελατηρίου $k$',20,200,5,100,'N/m',0)+UI.range('b','Σταθερά απόσβεσης $b$',.2,4,.1,1,'kg/s',1)+'<p class="note" data-f0></p>')+
  UI.sec('Εμφάνιση',UI.sw('vec','Δυνάμεις','#e53935',false)+UI.sw('meas','Καταγραφή μετρήσεων στην καμπύλη','#ffb547',true))+
  UI.sec('Μεγέθη',UI.res([['f0','Ιδιοσυχνότητα $f_0$'],['A','Πλάτος $A$ (θεωρία)'],['Am','Πλάτος $A$ (μέτρηση)'],['st','Κατάσταση']]))+
  UI.plot('plot','Διάγραμμα',[['A','Συντονισμός $A(f)$'],['x','$x(t)$']],'A')+
  UI.theory('Η συχνότητα ταλάντωσης ισούται με τη συχνότητα $f$ του διεγέρτη.<br>Ιδιοσυχνότητα: $f_0 = \\frac{1}{2π}\\sqrt{\\frac{k}{m}}$<br>Συντονισμός: μέγιστο πλάτος όταν $f \\approx f_0$.<br>Μεγαλύτερη απόσβεση $b$: μικρότερο και πιο «πλατύ» μέγιστο.'),
 build(api){
  const {S,ctx}=api;
  let x=0,v=0,t=0,run=true,ph=0,hist=[],meas=[],win={max:0,t0:0,f:S.f},Am=0,target=null,sc=100,locked=false;
  const w0=()=>Math.sqrt(S.k/S.m),f0=()=>w0()/(2*Math.PI);
  const Ath=f=>{const w=2*Math.PI*f;return S.k*S.y0/S.m/Math.sqrt((w0()**2-w*w)**2+(S.b*w/S.m)**2);};
  function vals(){const hide=api.isGame()||api.hideAns;api.out('f0',hide?'?':fmt(f0(),2)+' Hz');api.out('A',hide?'?':fmt(Ath(S.f),3)+' m');api.$('[data-f0]').textContent=hide?'Η ιδιοσυχνότητα είναι κρυφή. Βρες τη με πείραμα!':`$f_0$ = ${fmt(f0(),2)} Hz`;
    const r=S.f/f0();api.out('st',hide?'–':Math.abs(r-1)<.05?'Συντονισμός!':r<1?'f < $f_0$':'f > $f_0$');}
  function scale(){const Amax=Math.max(Ath(f0()),Ath(S.f));sc=Math.min((api.H-230)/2/Math.min(Amax+S.y0,2.2),260);}
  function reset(){x=0;v=0;t=0;ph=0;hist=[];win={max:0,t0:0,f:S.f};Am=0;api.out('Am','–');run=true;api.btn('play',UI.ico.pause+' Παύση');scale();}
  const ys=tt=>S.y0*Math.sin(ph);
  function step(h){const w=2*Math.PI*S.f;const y=S.y0*Math.sin(ph);const a=(-S.k*(x-y)-S.b*v)/S.m;v+=a*h;x+=v*h;ph+=w*h;t+=h;}
  let cx=0,topY=0,eqY=0;
  function draw(){const W=api.W,H=api.H,c=ctx;cx=W<520?W*.55:W*.32;topY=40;const wheelY=topY+34,R=26;
    const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#2a2350');bg.addColorStop(1,'#141c40');c.fillStyle=bg;c.fillRect(0,0,W,H);
    // motor
    c.fillStyle='#3d4a7a';c.beginPath();c.roundRect(cx-70,topY-24,140,22,6);c.fill();
    c.fillStyle='#5b6795';c.beginPath();c.arc(cx,wheelY,R+6,0,7);c.fill();c.fillStyle='#cdd5f5';c.beginPath();c.arc(cx,wheelY,R,0,7);c.fill();
    const yk=S.y0*Math.sin(ph);const pr=Math.min(R-6,S.y0*sc);const px=cx+pr*Math.cos(ph),py=wheelY-pr*Math.sin(ph);
    c.strokeStyle='#16204a';c.lineWidth=3;for(let i=0;i<3;i++){const a=ph+i*2.094;c.beginPath();c.moveTo(cx,wheelY);c.lineTo(cx+(R-3)*Math.cos(a),wheelY-(R-3)*Math.sin(a));c.stroke();}
    const yokeY=wheelY-yk*sc;c.fillStyle='#ffb547';c.fillRect(cx-36,yokeY-4,72,8);c.fillStyle='#16204a';c.beginPath();c.arc(px,yokeY,5,0,7);c.fill();
    pill(c,cx+(W<520?-80:90),wheelY,'$f$ = '+fmt(S.f,2)+' Hz','#ffb547','#1b1300',12);
    eqY=wheelY+40+Math.min(H*.32,(H-240)*.55);
    const tw=Math.min(200,W*.38),tTop=Math.max(wheelY+60,eqY-(H-240)*.45),tBot=H-90;
    const bcol=`rgba(${100+S.b*30|0},${170-S.b*20|0},${255-S.b*50|0},${.25+S.b*.1})`;tank(c,cx-tw/2,tTop,tw,tBot-tTop,bcol);
    c.strokeStyle='rgba(255,225,77,.55)';c.setLineDash([5,5]);c.beginPath();c.moveTo(cx-tw/2-8,eqY);c.lineTo(cx+tw/2+8,eqY);c.stroke();c.setLineDash([]);
    if(Am>0){c.strokeStyle='rgba(255,111,168,.7)';c.setLineDash([3,4]);[1,-1].forEach(s=>{c.beginPath();c.moveTo(cx-tw/2+6,eqY-s*Am*sc);c.lineTo(cx+tw/2-6,eqY-s*Am*sc);c.stroke();});c.setLineDash([]);}
    const my=eqY-x*sc;spring(c,cx,yokeY+4,cx,my-6,14,10,'#cdd5f5',2.5);const wh=weight(c,cx,my-8,S.m,'#ff6fa8');
    if(S.vec){const fk=Math.min(70,sc*.5)/Math.max(S.k*(Ath(f0())+S.y0),1)*3;arrow(c,cx-34,my+wh/2-8,0,S.k*(x-yk)*fk,'#e53935','F_{ελ}',{off:22});arrow(c,cx+34,my+wh/2-8,0,S.b*v*fk,'#ff8f00','F_{αντ}',{off:22});}
    if(Math.abs(v)>.4&&Math.random()<.3)FX.burst(cx+(Math.random()-.5)*30,my+wh,{n:1,a0:-Math.PI/2,spread:.3,v:40,col:'rgba(255,255,255,',r:3,grav:-80,life:.8});
    meter(c,W,H);
    api.hud([['f',fmt(S.f,2)+' Hz'],['x',fmt(x,3)+' m'],['A',Am?fmt(Am,3)+' m':'…']]);}
  function meter(c,W,H){
    if(W>520){const mx0=W*.6,mx1=W-24,my0=H*.16,my1=H*.6;c.fillStyle='rgba(11,16,32,.55)';c.beginPath();c.roundRect(mx0,my0,mx1-mx0,my1-my0,14);c.fill();
      c.fillStyle='#cdd5f5';c.font='700 11px Inter,system-ui';c.textAlign='left';c.textBaseline='top';c.fillText('x(t) και κίνηση άκρου',mx0+12,my0+8);
      const mid=(my0+my1)/2,amp=(my1-my0)*.4,span=6,t0=Math.max(0,t-span),XX=tt=>mx0+10+(tt-t0)/span*(mx1-mx0-20);const Amx=Math.max(Ath(f0()),S.y0)*1.05;
      c.strokeStyle='rgba(255,181,71,.8)';c.lineWidth=1.6;c.beginPath();let f1=true;hist.forEach(h=>{if(h[0]<t0)return;const yy=mid-h[2]/Amx*amp;f1?c.moveTo(XX(h[0]),yy):c.lineTo(XX(h[0]),yy);f1=false;});c.stroke();
      c.strokeStyle='#ff6fa8';c.lineWidth=2.4;c.beginPath();f1=true;hist.forEach(h=>{if(h[0]<t0)return;const yy=mid-h[1]/Amx*amp;f1?c.moveTo(XX(h[0]),yy):c.lineTo(XX(h[0]),yy);f1=false;});c.stroke();
      c.fillStyle='#ff6fa8';c.fillText('— σώμα',mx0+12,my1-22);c.fillStyle='#ffb547';c.fillText('— άκρο',mx0+80,my1-22);}
  }
  function graph(){if(S.plot==='x'){const pts=hist.map(h=>[h[0],h[1]]),pe=hist.map(h=>[h[0],h[2]]);let a=S.y0;pts.forEach(p=>a=Math.max(a,Math.abs(p[1])));
      api.plot('plot',{xmin:Math.max(0,t-10),xmax:Math.max(10,t),ymin:-a*1.1,ymax:a*1.1,xl:'t (s)',yl:'x (m)',series:[{pts:pe,col:'rgba(255,181,71,.7)',w:1.6},{pts,col:'#ff6fa8',dot:1}]});return;}
    const fmax=4,curve=[];let amax=.05;for(let i=0;i<=200;i++){const f=.2+(fmax-.2)*i/200,A=Ath(f);curve.push([f,A]);amax=Math.max(amax,A);}meas.forEach(m=>amax=Math.max(amax,m[1]));
    const g=api.isGame()||api.hideAns;api.plot('plot',{xmin:.2,xmax:fmax,ymin:0,ymax:amax*1.1,xl:'f (Hz)',yl:'A (m)',series:g?[]:[{pts:curve,col:'#a78bfa'}],
      marks:[...(S.meas?meas.map(m=>({x:m[0],y:m[1],col:'#ffb547',r:4})):[]),...(g?[]:[{x:S.f,y:Ath(S.f),col:'#ff6fa8',r:6}])],vlines:[{x:S.f,col:'#ff6fa8'},...(g?[]:[{x:f0(),col:'rgba(255,255,255,.5)',lab:'$f_0$'}])]});}
  function newRound(){meas=[];api.set('m',[.5,1,1.5,2,3][Math.random()*5|0]);api.set('k',Math.round((40+Math.random()*150)/5)*5);api.set('b',.6);api.set('y0',.1);
    const ff=f0();if(ff<.4||ff>3.6)return newRound();target={f0:ff,tol:Math.max(.025,.06-api.G.level*.006)};api.set('f',Math.round((ff*(Math.random()<.5?.5:1.6))*100)/100);reset();vals();locked=false;
    api.game.goal(`Η μάζα και η σταθερά του ελατηρίου είναι <b>κρυφές</b>. Άλλαξε τη συχνότητα του διεγέρτη, περίμενε να σταθεροποιηθεί το πλάτος και βρες τον <b>συντονισμό</b> (±${fmt(target.tol*100,0)}%). Μετά πάτα <b>Κλείδωμα</b>.`,
      'Οι κίτρινες κουκκίδες στην καμπύλη είναι οι μετρήσεις σου. Δοκίμασε συχνότητες δεξιά και αριστερά: όπου το πλάτος είναι μέγιστο, εκεί είναι το $f_0$.');}
  let LOG=[];
  vals();reset();
  /* =================== 3D =================== */
  const EQ3=2.1,TOP3=4.9;
  const V3=K3.view(api,{presets:{front:{theta:0,phi:.1},'34':{theta:-.55,phi:.3}},build:sg=>{
   const T=sg.T,W3=sg.scene,V=(a,b,c)=>new T.Vector3(a,b,c);K3.lab(T,W3,0x221c44);
   const steel=new T.MeshStandardMaterial({color:0x5b6795,metalness:.5,roughness:.45});
   const housing=new T.Mesh(new T.BoxGeometry(2.2,.8,.9),steel);housing.position.set(0,TOP3+.55,-.2);housing.castShadow=true;W3.add(housing);
   [-1,1].forEach(xx=>{const p=new T.Mesh(new T.CylinderGeometry(.06,.06,TOP3+.2,10),steel);p.position.set(xx,(TOP3+.2)/2,-.45);p.castShadow=true;W3.add(p);});
   const wheel=new T.Group();const disk=new T.Mesh(new T.CylinderGeometry(.42,.42,.08,40),new T.MeshStandardMaterial({color:0xcdd5f5,metalness:.6,roughness:.3}));disk.rotation.x=Math.PI/2;wheel.add(disk);
   for(let i=0;i<3;i++){const sp=new T.Mesh(new T.BoxGeometry(.8,.05,.1),new T.MeshStandardMaterial({color:0x16204a}));sp.rotation.z=i*Math.PI/3;sp.position.z=.05;wheel.add(sp);}
   const pin=new T.Mesh(new T.CylinderGeometry(.04,.04,.25,10),new T.MeshStandardMaterial({color:0xffb547}));pin.rotation.x=Math.PI/2;W3.add(pin);
   wheel.position.set(0,TOP3+.55,.3);W3.add(wheel);
   const yoke=new T.Mesh(new T.BoxGeometry(1,.1,.12),new T.MeshStandardMaterial({color:0xffb547,metalness:.4,roughness:.4}));yoke.castShadow=true;W3.add(yoke);
   const rod=new T.Mesh(new T.CylinderGeometry(.03,.03,1,8),steel);W3.add(rod);
   const spr=K3.spring(T,new T.MeshStandardMaterial({color:0xdfe6ff,metalness:.8,roughness:.25}));
   const wt=new T.Mesh(new T.CylinderGeometry(1,1,1,32),new T.MeshStandardMaterial({color:0xff6fa8,metalness:.5,roughness:.3}));wt.castShadow=true;W3.add(wt);
   const tank=K3.tank(T,.85,3.7);W3.add(tank.group);
   const ring=(col)=>{const m=new T.Mesh(new T.TorusGeometry(.87,.012,6,64),new T.MeshBasicMaterial({color:col}));m.rotation.x=Math.PI/2;W3.add(m);return m;};const eqR=ring(0xffe14d),aU=ring(0xff6fa8),aD=ring(0xff6fa8);
   let wh=.3,sc3=1;
   return{
    sync(dt){tank.set(0x6aa0ff,clamp(.2+S.b*.1,.2,.6));const A3=Math.max(Ath(f0()),Ath(S.f))+S.y0;sc3=Math.min(1,1.35/A3);
     const yk=S.y0*Math.sin(ph);const wy=TOP3+.55;wheel.rotation.z=ph;const pr=.3;pin.position.set(pr*Math.cos(ph),wy+pr*Math.sin(ph),.42);
     const yy=wy-.75+yk*sc3*1.6;yoke.position.set(0,yy,.1);K3.stick(rod,V(0,yy,.1),V(pin.position.x,pin.position.y,.1));
     const r=.22+S.m*.04;wh=.18+S.m*.05;const yb=EQ3+x*sc3;wt.scale.set(r,wh,r);wt.position.set(0,yb-wh/2,0);spr.set(W3,0,yy-.05,yb+.04);
     eqR.position.y=EQ3;aU.visible=aD.visible=Am>0;aU.position.y=EQ3+Am*sc3;aD.position.y=EQ3-Am*sc3;
     sg.focus.set(0,2.7,0);sg.dist=7.6/Math.min(api.W/Math.max(1,api.H),1.15);sg.update(dt);sg.sun.position.set(-4,10,6);sg.sun.target.position.set(0,2,0);sg.render();},
    overlay(){const c=ctx,W=api.W,H=api.H;const q=sg.toScreen(1.25,TOP3+.55,0);if(q.ok)pill(c,q.x+40,q.y,'$f$ = '+fmt(S.f,2)+' Hz','#ffb547','#1b1300',12);
     const e=sg.toScreen(-.95,EQ3,0);if(e.ok)pill(c,e.x-24,e.y,'Θ.Ι.','#ffe14d','#16204a',10);
     meter(c,W,H);api.hud([['f',fmt(S.f,2)+' Hz'],['x',fmt(x,3)+' m'],['A',Am?fmt(Am,3)+' m':'…']]);},
    hit(p){const q=sg.toScreen(0,TOP3+.55,.3);return q.ok&&Math.hypot(p.x-q.x,p.y-q.y)<60?'motor':null;},
    down(k,p,d){if(V3.on)return V3.down(k,p,d);d.f=S.f;},
    drag(k,p,d){if(V3.on)return V3.drag(k,p,d);api.set('f',clamp(Math.round((d.f+(p.x-d.x0)/120)*100)/100,.2,4));win={max:0,t0:t,f:S.f};Am=0;vals();},
   };}});
  return{
   probe:()=>({meas:meas.slice(),f0:f0(),b:S.b,f:S.f,bLog:LOG.slice()}),probeReset(){LOG=[];},
   frame(dt){if(run){const k=S.slow?.35:S.fast?3:1,n=20,h=dt*k/n;for(let i=0;i<n;i++)step(h);hist.push([t,x,S.y0*Math.sin(ph)]);if(hist.length>1800)hist.shift();
      // amplitude measurement (after settling)
      const tau=2*S.m/S.b,T=1/S.f;if(t-win.t0>Math.min(3*tau,8)){win.max=Math.max(win.max,Math.abs(x));if(t-win.t0>Math.min(3*tau,8)+Math.max(T*2,1)){Am=win.max;api.out('Am',fmt(Am,3)+' m');
        if(S.meas){const i=meas.findIndex(m=>Math.abs(m[0]-S.f)<.005);if(i>=0)meas[i][1]=Am;else meas.push([S.f,Am]);}win={max:0,t0:t-Math.min(3*tau,8),f:S.f};}}}
     if(!V3.frame(dt))draw();api.tick()&&graph();},
   destroy(){V3.destroy();},
   act(a){if(V3.act(a))return;if(a==='play'){run=!run;api.btn('play',run?UI.ico.pause+' Παύση':UI.ico.play+' Συνέχεια');}if(a==='reset'){reset();meas=[];}if(a==='slow'){S.slow=!S.slow;S.fast=false;api.btn('slow',null,S.slow);api.btn('fast',null,false);}if(a==='fast'){S.fast=!S.fast;S.slow=false;api.btn('fast',null,S.fast);api.btn('slow',null,false);}
     if(a==='lock'&&api.isGame()&&target&&!api.G.busy){const r=Math.abs(S.f-target.f0)/target.f0;
       if(r<=target.tol)api.game.win(cx,eqY,`$f_0$ = ${fmt(target.f0,2)} Hz, εσύ: ${fmt(S.f,2)} Hz`);
       else api.game.miss(S.f<target.f0?'Ψάξε σε μεγαλύτερη συχνότητα':'Ψάξε σε μικρότερη συχνότητα',`Απέχεις ${fmt(r*100,0)}% από το $f_0$`,`Ήταν $f_0$ = ${fmt(target.f0,2)} Hz`);}},
   change(k){if(k==='b')LOG.push({b:S.b});if(k==='f'){win={max:0,t0:t,f:S.f};Am=0;api.out('Am','…');}else{if(k!=='y0')meas=[];reset();}if(k!=='f')scale();vals();},
   mode(g){['m','k','b','y0'].forEach(k=>api.disable(k,g));if(!g){target=null;meas=[];api.set('m',1);api.set('k',100);api.set('b',1);api.set('f',1);reset();}vals();},
   newRound,
   hit(p){if(V3.on)return V3.hit(p);if(Math.hypot(p.x-cx,p.y-(topY+34))<44)return'motor';return null;},
   cursor:k=>k==='orbit'?'grab':'ew-resize',
   down(k,p,d){d.f=S.f;},
   drag(k,p,d){api.set('f',clamp(Math.round((d.f+(p.x-d.x0)/120)*100)/100,.2,4));win={max:0,t0:t,f:S.f};Am=0;vals();},
   up(k,p,d){if(V3.on)V3.up(k,p,d);},
   tap(){api.tip();},
  };
 }});
