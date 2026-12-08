/* ============ Ομαλή Κυκλική Κίνηση ============ */
reg({id:'circular',cls:'b',title:'Ομαλή Κυκλική Κίνηση',sub:'Κεντρομόλος',game:true,secret:['u','w','f','a','F'],
 desc:'Σφαίρα σε νήμα πάνω σε πάγο. Κόψε το νήμα και δες πού φεύγει. Πέτυχε το καλάθι.',
 art(c,w,h,col){c.beginPath();c.arc(w/2,h/2,40,0,7);c.stroke();c.beginPath();c.moveTo(w/2,h/2);c.lineTo(w/2+40,h/2);c.stroke();c.beginPath();c.arc(w/2+40,h/2,8,0,7);c.fill();
   c.setLineDash([4,5]);c.beginPath();c.moveTo(w/2+40,h/2);c.lineTo(w/2+40,h/2-54);c.stroke();c.setLineDash([]);c.fillStyle='#ff6fa8';c.beginPath();c.arc(w/2+40,h/2-58,6,0,7);c.fill();},
 coach:'Σύρε τη σφαίρα για να αλλάξεις την ακτίνα. Πάτα το ψαλίδι για να κόψεις το νήμα!',
 bar:`<button data-act="reset" title="Επαναφορά">${UI.ico.reset}</button>${UI.playBtn}<button data-act="cut" class="go">${UI.ico.scissors} Κόψε</button><button data-act="slow" title="Αργή κίνηση">½×</button>${K3.btn}`,
 overlay:K3.tool([['34','3/4'],['top','Από πάνω'],['low','Χαμηλά'],['follow','Πάνω στη σφαίρα']]),
 state:{R:2,T:2,m:1,dir:1,two:false,R2:1,T2:2,ph2:90,uv:true,av:true,Fv:false,trail:true,proj:false,plot:'x',slow:false},
 panel:
  UI.sec('Σώμα 1',UI.range('R','Ακτίνα $R$',.5,3,.1,2,'m',1)+UI.range('T','Περίοδος $T$',.5,6,.1,2,'s',1)+UI.range('m','Μάζα $m$',.2,5,.1,1,'kg',1)+UI.segRow('dir','Φορά',[[1,'Αριστερόστροφα'],[-1,'Δεξιόστροφα']],1))+
  UI.sec('Σύγκριση',UI.sw('two','2ο σώμα','#ff8f00',false)+'<div data-two style="display:none;margin-top:10px">'+UI.range('R2','Ακτίνα $R_2$',.5,3,.1,1,'m',1)+UI.range('T2','Περίοδος $T_2$',.5,6,.1,2,'s',1)+UI.range('ph2','Αρχική θέση',0,355,5,90,'°',0)+'</div>')+
  UI.sec('Εμφάνιση',UI.sw('uv','Ταχύτητα $u$','#00a86b',true)+UI.sw('av','Κεντρομόλος επιτάχυνση $α_κ$','#e53935',true)+UI.sw('Fv','Κεντρομόλος δύναμη $F_κ$ (τάση νήματος)','#7c3aed',false)+UI.sw('trail','Ίχνος','#7c9cff',true)+UI.sw('proj','Σκιά στον άξονα $x$','#94a0c8',false))+
  UI.sec('Μεγέθη σώματος 1',UI.res([['u','Ταχύτητα $u$'],['w','Γωνιακή ταχύτητα $ω$'],['f','Συχνότητα $f$'],['a','Κεντρομόλος $α_κ$'],['F','Κεντρομόλος $F_κ$'],['n','Περιστροφές $N$']]))+
  UI.plot('plot','Διάγραμμα',[['x','$x(t)$'],['th','$θ(t)$']],'x')+
  UI.theory('$u = \\frac{2πR}{T}$, $ω = \\frac{2π}{T}$, $u = ωR$<br>Κεντρομόλος επιτάχυνση: $α_κ = \\frac{u^2}{R} = ω^2 R$<br>Κεντρομόλος δύναμη: $F_κ = m \\frac{u^2}{R}$<br>Αν κοπεί το νήμα, το σώμα συνεχίζει ευθύγραμμα κατά την εφαπτομένη.'),
 build(api){
  const {S,ctx}=api;
  let t=0,run=true,th1=0,th2=S.ph2*Math.PI/180,cut=null,tr1=[],tr2=[],hist=[],basket=null,shot=null,revs=0;
  let cx=0,cy=0,sc=60;const P=(r,a)=>({x:cx+r*sc*Math.cos(a),y:cy-r*sc*Math.sin(a)});
  const omega=(T,d)=>d*2*Math.PI/T;
  let LOG=[];
  function vals(){const u=2*Math.PI*S.R/S.T,a=u*u/S.R;LOG.push({R:S.R,T:S.T,a,u});if(LOG.length>300)LOG.shift();api.out('u',fmt(u,2)+' m/s');api.out('w',fmt(2*Math.PI/S.T,2)+' rad/s');api.out('f',fmt(1/S.T,2)+' Hz');api.out('a',fmt(a,2)+' m/s²');api.out('F',fmt(S.m*a,2)+' N');}
  function reset(){t=0;th1=0;th2=S.ph2*Math.PI/180;cut=null;tr1=[];tr2=[];hist=[];revs=0;run=true;shot=null;api.btn('play',UI.ico.pause+' Παύση');api.btn('cut',UI.ico.scissors+' Κόψε');vals();}
  function doCut(){if(cut)return;LOG.push({cut:true});const u=2*Math.PI*S.R/S.T;const p=P(S.R,th1);const dirA=th1+S.dir*Math.PI/2;cut={x:S.R*Math.cos(th1),y:S.R*Math.sin(th1),vx:u*Math.cos(dirA),vy:u*Math.sin(dirA),t:0};
    SFX.play('snip');FX.sparks(cx+(p.x-cx)*.5,cy+(p.y-cy)*.5);api.btn('cut','Κομμένο!');api.coachOff();
    if(api.isGame()&&basket){const b=basket;const dx=b.x-cut.x,dy=b.y-cut.y,vl=Math.hypot(cut.vx,cut.vy);const along=(dx*cut.vx+dy*cut.vy)/vl,perp=Math.abs(dx*cut.vy-dy*cut.vx)/vl;shot={along,perp,hit:along>0&&perp<=b.r,done:false};}}
  function draw(){const W=api.W,H=api.H,c=ctx;cx=W/2;cy=(H-70)/2+10;sc=Math.min(W,H-110)*.4/3.1;
    const bg=c.createRadialGradient(cx,cy,10,cx,cy,Math.max(W,H)*.7);bg.addColorStop(0,'#f4fbff');bg.addColorStop(1,'#bfe3f7');c.fillStyle=bg;c.fillRect(0,0,W,H);
    c.strokeStyle='rgba(30,136,229,.25)';c.lineWidth=3;c.beginPath();c.arc(cx,cy,3.2*sc,0,7);c.stroke();c.strokeStyle='rgba(229,57,53,.25)';c.beginPath();c.moveTo(0,cy);c.lineTo(W,cy);c.stroke();c.beginPath();c.moveTo(cx,0);c.lineTo(cx,H);c.stroke();
    c.strokeStyle='rgba(22,32,74,.12)';c.lineWidth=1;for(let r=.5;r<=3.01;r+=.5){c.beginPath();c.arc(cx,cy,r*sc,0,7);c.stroke();}
    c.fillStyle='rgba(22,32,74,.45)';c.font='700 10px Inter,system-ui';c.textAlign='left';for(let r=1;r<=3;r++)c.fillText(r+' m',cx+r*sc+3,cy-4);
    // basket
    if(basket){const b=P(Math.hypot(basket.x,basket.y),Math.atan2(basket.y,basket.x)),br=basket.r*sc;c.fillStyle='rgba(255,111,168,.18)';c.beginPath();c.arc(b.x,b.y,br,0,7);c.fill();c.strokeStyle='#ff2d6f';c.lineWidth=4;c.stroke();
      c.strokeStyle='rgba(255,45,111,.5)';c.lineWidth=1.5;for(let k=-2;k<=2;k++){c.beginPath();c.moveTo(b.x+k*br/3,b.y-br*.9);c.lineTo(b.x+k*br/3,b.y+br*.9);c.stroke();c.beginPath();c.moveTo(b.x-br*.9,b.y+k*br/3);c.lineTo(b.x+br*.9,b.y+k*br/3);c.stroke();}}
    // projection axis
    if(S.proj){const p=P(S.R,th1);c.strokeStyle='rgba(22,32,74,.35)';c.setLineDash([4,4]);c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x,H-100);c.stroke();c.setLineDash([]);c.fillStyle='#16204a';c.beginPath();c.arc(p.x,H-100,6,0,7);c.fill();label(c,p.x,H-84,'$x$ = '+fmt(S.R*Math.cos(th1),2)+' m','#16204a',11);}
    // trails
    const tr=(arr,col)=>{if(!S.trail||arr.length<2)return;c.strokeStyle=col;c.lineWidth=3;c.lineCap='round';c.beginPath();arr.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();};
    tr(tr1,'rgba(124,156,255,.55)');if(S.two)tr(tr2,'rgba(255,143,0,.5)');
    // body 2
    if(S.two){const p=P(S.R2,th2);c.strokeStyle='#5d6894';c.lineWidth=2;c.beginPath();c.moveTo(cx,cy);c.lineTo(p.x,p.y);c.stroke();puck(p.x,p.y,'#ff8f00',S.m);const u2=2*Math.PI*S.R2/S.T2;
      if(S.uv){const a=th2+Math.sign(1)*S.dir*Math.PI/2;arrow(c,p.x,p.y,Math.cos(a)*u2*14,-Math.sin(a)*u2*14,'#00a86b','u_2');}
      if(S.av){const ac=u2*u2/S.R2;const k=Math.min(70,ac*5);arrow(c,p.x,p.y,(cx-p.x)/Math.hypot(cx-p.x,cy-p.y)*k,(cy-p.y)/Math.hypot(cx-p.x,cy-p.y)*k,'#e53935','α_{κ2}');}}
    // body 1
    let bp;if(cut){bp={x:cx+cut.x*sc,y:cy-cut.y*sc};}else{bp=P(S.R,th1);c.strokeStyle='#16204a';c.lineWidth=2.5;c.beginPath();c.moveTo(cx,cy);c.lineTo(bp.x,bp.y);c.stroke();}
    c.fillStyle='#16204a';c.beginPath();c.arc(cx,cy,7,0,7);c.fill();c.fillStyle='#ffb547';c.beginPath();c.arc(cx,cy,3,0,7);c.fill();
    if(cut){c.strokeStyle='rgba(22,32,74,.5)';c.lineWidth=2;c.setLineDash([3,5]);const s0={x:cx+(cut.x-cut.vx*cut.t)*sc,y:cy-(cut.y-cut.vy*cut.t)*sc};c.beginPath();c.moveTo(s0.x,s0.y);c.lineTo(bp.x,bp.y);c.stroke();c.setLineDash([]);
      c.strokeStyle='#16204a';c.lineWidth=2.5;const sa=Math.atan2(s0.y-cy,s0.x-cx);c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.cos(sa)*S.R*sc*.45,cy+Math.sin(sa)*S.R*sc*.45);c.stroke();}
    puck(bp.x,bp.y,'#3d5cff',S.m);
    const u=2*Math.PI*S.R/S.T;
    if(S.uv){if(cut)arrow(c,bp.x,bp.y,cut.vx*14,-cut.vy*14,'#00a86b','u');else{const a=th1+S.dir*Math.PI/2;arrow(c,bp.x,bp.y,Math.cos(a)*u*14,-Math.sin(a)*u*14,'#00a86b','u');}}
    if(!cut){const ac=u*u/S.R,d=Math.hypot(cx-bp.x,cy-bp.y)||1;if(S.av){const k=Math.min(S.R*sc*.9,ac*5);arrow(c,bp.x,bp.y,(cx-bp.x)/d*k,(cy-bp.y)/d*k,'#e53935','α_κ');}
      if(S.Fv){const k=Math.min(S.R*sc*.9,S.m*ac*3);arrow(c,bp.x+6,bp.y+6,(cx-bp.x)/d*k,(cy-bp.y)/d*k,'#7c3aed','F');}}
    if(!run&&!cut&&!api.isGame())handle(c,bp.x+(bp.x-cx)/(S.R*sc)*26,bp.y+(bp.y-cy)/(S.R*sc)*26,'ew');
    api.hud([['t',fmt(t,2)+' s'],['θ',fmt(((th1*180/Math.PI)%360+360)%360,0)+'°'],['u',fmt(cut?Math.hypot(cut.vx,cut.vy):u,2)+' m/s'],['N',revs+' περ.']]);}
  function puck(x,y,col,m){const r=8+m*2.4;const g=ctx.createRadialGradient(x-r*.3,y-r*.3,1,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.35,col);g.addColorStop(1,'#16204a');ctx.fillStyle='rgba(0,0,0,.15)';ctx.beginPath();ctx.ellipse(x+3,y+4,r,r*.8,0,0,7);ctx.fill();ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();}
  function graph(){const te=Math.max(S.T*2,t);const pts=hist.map(h=>[h[0],S.plot==='x'?h[1]:h[2]]);
    const o=S.plot==='x'?{ymin:-3,ymax:3,yl:'x (m)'}:{ymin:0,ymax:Math.max(360,...pts.map(p=>p[1])),yl:'θ (°)'};
    api.plot('plot',Object.assign(o,{xmax:te,xl:'t (s)',series:[{pts,col:'#7c9cff',dot:1}]}));}
  function newRound(){api.set('R',[1,1.5,2,2.5][Math.random()*4|0]);api.set('T',Math.max(.8,3-api.G.level*.3+Math.random()*.6));reset();
    const ang=Math.random()*Math.PI*2,d=Math.min(S.R+1.2+Math.random()*.6,3.1);basket={x:d*Math.cos(ang),y:d*Math.sin(ang),r:Math.max(.18,.42-api.G.level*.04)};
    api.game.goal('Κόψε το νήμα τη σωστή στιγμή ώστε η σφαίρα να μπει στο <b>καλάθι</b>.','Όταν κόβεται το νήμα, η σφαίρα φεύγει κατά την <b>εφαπτομένη</b> του κύκλου, κάθετα στο νήμα. Κόψε λίγο <b>πριν</b> η σφαίρα φτάσει απέναντι από το καλάθι.');}
  reset();
  /* =================== 3D =================== */
  const V3=K3.view(api,{presets:{'34':{theta:-.35,phi:.72},top:{theta:0,phi:1.45},low:{theta:-.7,phi:.14},follow:{}},build:st=>{
   const T=st.T,W3=st.scene,V=(x,y,z)=>new T.Vector3(x,y,z);W3.background=new T.Color(0xcfe9fb);W3.fog=new T.Fog(0xcfe9fb,25,80);
   const floor=new T.Mesh(new T.PlaneGeometry(120,120),new T.MeshStandardMaterial({color:0x9fb4d8,roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-.31;floor.receiveShadow=true;W3.add(floor);
   const ice=new T.Mesh(new T.CylinderGeometry(4.3,4.3,.3,72),new T.MeshStandardMaterial({color:0xf2fbff,roughness:.12,metalness:.05}));ice.position.y=-.15;ice.receiveShadow=true;W3.add(ice);
   const boards=new T.Mesh(new T.CylinderGeometry(4.45,4.45,.55,72,1,true),new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.5}));boards.position.y=0;boards.castShadow=boards.receiveShadow=true;W3.add(boards);
   const stripe=new T.Mesh(new T.TorusGeometry(4.46,.04,6,96),new T.MeshStandardMaterial({color:0x1e88e5}));stripe.rotation.x=Math.PI/2;stripe.position.y=.18;W3.add(stripe);
   [1,2,3].forEach(r=>{const m=new T.Mesh(new T.TorusGeometry(r,.012,4,120),new T.MeshBasicMaterial({color:0x9ec5e8}));m.rotation.x=Math.PI/2;m.position.y=.002;W3.add(m);});
   [[8.6,.03],[.03,8.6]].forEach(([w,d])=>{const m=new T.Mesh(new T.BoxGeometry(w,.004,d),new T.MeshBasicMaterial({color:0xef9a9a}));m.position.y=.003;W3.add(m);});
   const pole=new T.Mesh(new T.CylinderGeometry(.06,.08,.45,16),new T.MeshStandardMaterial({color:0x16204a,metalness:.5,roughness:.4}));pole.position.y=.22;pole.castShadow=true;W3.add(pole);
   const capm=new T.Mesh(new T.SphereGeometry(.09,16,12),new T.MeshStandardMaterial({color:0xffb547,metalness:.4}));capm.position.y=.46;W3.add(capm);
   const strMat=new T.MeshStandardMaterial({color:0x16204a,roughness:.6});const str1=new T.Mesh(new T.CylinderGeometry(.012,.012,1,6),strMat),str2=str1.clone();W3.add(str1);W3.add(str2);
   const stub=str1.clone();W3.add(stub);
   const b1=new T.Mesh(new T.SphereGeometry(1,28,18),new T.MeshStandardMaterial({color:0x3d5cff,roughness:.3,metalness:.2}));b1.castShadow=true;W3.add(b1);
   const b2=new T.Mesh(new T.SphereGeometry(1,28,18),new T.MeshStandardMaterial({color:0xff8f00,roughness:.3,metalness:.2}));b2.castShadow=true;W3.add(b2);
   const aU=K3.arrow(T,0x00a86b),aA=K3.arrow(T,0xe53935),aF=K3.arrow(T,0x7c3aed),aU2=K3.arrow(T,0x00a86b),aA2=K3.arrow(T,0xe53935);[aU,aA,aF,aU2,aA2].forEach(a=>W3.add(a));
   const bask=new T.Group();const ringM=new T.Mesh(new T.TorusGeometry(1,.06,10,40),new T.MeshStandardMaterial({color:0xff2d6f,emissive:0x661030}));ringM.rotation.x=Math.PI/2;ringM.position.y=.3;bask.add(ringM);
   const net=new T.Mesh(new T.CylinderGeometry(1,.75,.3,20,3,true),new T.MeshBasicMaterial({color:0xff6fa8,wireframe:true}));net.position.y=.15;bask.add(net);W3.add(bask);
   const tr1m=K3.trail(T,W3,320,.03,0x7c9cff),tr2m=K3.trail(T,W3,320,.03,0xffb547);
   let t1=[],t2=[],lastCut=null;
   const w1=()=>cut?V(cut.x,0,-cut.y):V(S.R*Math.cos(th1),0,-S.R*Math.sin(th1));
   let rb=.2;
   return{
    sync(dt,camName){rb=.1+S.m*.03;const p=w1();p.y=rb;b1.scale.setScalar(rb);b1.position.copy(p);
     const top=V(0,.42,0);if(!cut){str1.visible=true;K3.stick(str1,top,V(p.x,rb,p.z));stub.visible=false;}else{str1.visible=false;const a=Math.atan2(cut.y-cut.vy*cut.t,cut.x-cut.vx*cut.t);K3.stick(stub,top,V(Math.cos(a)*S.R*.45,.3,-Math.sin(a)*S.R*.45));}
     b2.visible=str2.visible=S.two;if(S.two){const q=V(S.R2*Math.cos(th2),rb,-S.R2*Math.sin(th2));b2.scale.setScalar(rb);b2.position.copy(q);K3.stick(str2,top,q);}
     if(cut!==lastCut){t1=[];lastCut=cut;}
     if(run){t1.push(V(p.x,.03,p.z));const lim=cut?300:Math.max(30,S.T*60*.9);while(t1.length>lim)t1.shift();if(S.two){t2.push(V(b2.position.x,.03,b2.position.z));while(t2.length>S.T2*54)t2.shift();}}
     tr1m.mesh.visible=S.trail;tr2m.mesh.visible=S.trail&&S.two;if(run){tr1m.path(t1.map(q=>[q.x,q.y,q.z]),.03,1.4);if(S.two)tr2m.path(t2.map(q=>[q.x,q.y,q.z]),.03,1.4);}
     const u=2*Math.PI*S.R/S.T,ac=u*u/S.R,ku=.18;[aU,aA,aF,aU2,aA2].forEach(a=>a.visible=false);
     const O=V(p.x,rb*1.2,p.z);
     if(S.uv){if(cut)aU.userData.set(O,V(cut.vx*ku,0,-cut.vy*ku),.55);else{const a=th1+S.dir*Math.PI/2;aU.userData.set(O,V(Math.cos(a)*u*ku,0,-Math.sin(a)*u*ku),.55);}}
     if(!cut){const d=V(-p.x,0,-p.z).normalize();if(S.av)aA.userData.set(O,d.clone().multiplyScalar(Math.min(S.R*.9,ac*.08)),.55);if(S.Fv)aF.userData.set(V(p.x,rb*2.2,p.z),d.clone().multiplyScalar(Math.min(S.R*.9,S.m*ac*.05)),.5);}
     if(S.two){const q=b2.position,u2=2*Math.PI*S.R2/S.T2;if(S.uv){const a=th2+S.dir*Math.PI/2;aU2.userData.set(V(q.x,rb*1.2,q.z),V(Math.cos(a)*u2*ku,0,-Math.sin(a)*u2*ku),.5);}if(S.av)aA2.userData.set(V(q.x,rb*1.2,q.z),V(-q.x,0,-q.z).normalize().multiplyScalar(Math.min(S.R2*.9,u2*u2/S.R2*.08)),.5);}
     bask.visible=!!basket;if(basket){bask.position.set(basket.x,0,-basket.y);bask.scale.set(basket.r,1,basket.r);}
     st.focus.set(0,0,0);const asp=api.W/Math.max(1,api.H);st.dist=10.5/Math.min(asp,1.25);
     let ov=null;if(camName==='follow'){let d;if(cut)d=V(cut.vx,0,-cut.vy).normalize();else{const a=th1+S.dir*Math.PI/2;d=V(Math.cos(a),0,-Math.sin(a));}ov={pos:p.clone().addScaledVector(d,-1.6).add(V(0,.75,0)),look:p.clone().addScaledVector(d,2).setY(.1)};}
     st.update(dt,ov);st.sun.position.set(-6,14,8);st.sun.target.position.set(0,0,0);st.render();},
    overlay(){const c=ctx;[1,2,3].forEach(r=>{const q=st.toScreen(r,0,0);if(q.ok)label(c,q.x+14,q.y-6,r+' m','#16204a',11);});
     const p=w1(),u=2*Math.PI*S.R/S.T,ku=.18,lab=(x,y,z,t,col)=>{const q=st.toScreen(x,y,z);if(q.ok)label(c,q.x,q.y-12,t,col,13);};
     if(S.uv&&!cut){const a=th1+S.dir*Math.PI/2;lab(p.x+Math.cos(a)*u*ku,rb*1.2,p.z-Math.sin(a)*u*ku,'u','#00a86b');}
     if(S.av&&!cut){const d=V(-p.x,0,-p.z).normalize().multiplyScalar(Math.min(S.R*.9,u*u/S.R*.08));lab(p.x+d.x,rb*1.2,p.z+d.z,'α_κ','#e53935');}
     api.hud([['t',fmt(t,2)+' s'],['θ',fmt(((th1*180/Math.PI)%360+360)%360,0)+'°'],['u',fmt(cut?Math.hypot(cut.vx,cut.vy):u,2)+' m/s'],['N',revs+' περ.']]);},
    hit(p){if(cut||api.isGame())return null;const q=st.toScreen(...w1().setY(rb).toArray());return q.ok&&Math.hypot(p.x-q.x,p.y-q.y)<30?'b1':null;},
    down(k,p,d){if(V3.on)return V3.down(k,p,d);run=false;api.btn('play',UI.ico.play+' Συνέχεια');},
    drag(k,p){const h=st.rayPlane(p.x,p.y,V(0,1,0),-rb);if(!h)return;const x=h.x,y=-h.z;api.set('R',clamp(Math.round(Math.hypot(x,y)*10)/10,.5,3));th1=Math.atan2(y,x);t1=[];tr1=[];hist=[];vals();},
   };}});
  return{
   probe:()=>({log:LOG.slice()}),probeReset(){LOG=[];},
   pxm:()=>V3.on?0:sc,
   frame(dt){const k=S.slow?.35:1;
     if(run){const d=dt*k;t+=d;if(!cut){const prev=th1;th1+=omega(S.T,S.dir)*d;if(Math.floor(Math.abs(th1)/(2*Math.PI))>Math.floor(Math.abs(prev)/(2*Math.PI)))revs++;}
       else{cut.x+=cut.vx*d;cut.y+=cut.vy*d;cut.t+=d;
         if(shot&&!shot.done){const b=basket;const dd=Math.hypot(cut.x-b.x,cut.y-b.y);const prog=(cut.t*Math.hypot(cut.vx,cut.vy));
           if(shot.hit&&prog>=shot.along){shot.done=true;run=false;const p=P(Math.hypot(b.x,b.y),Math.atan2(b.y,b.x));api.game.win(p.x,p.y,'Στο καλάθι!');}
           else if(!shot.hit&&(prog>Math.max(shot.along,0)+.4||Math.hypot(cut.x,cut.y)>4.5)){shot.done=true;api.game.miss('Άστοχο!','Φεύγει κατά την εφαπτομένη. Δοκίμασε άλλη στιγμή.','Κόψε όταν το νήμα είναι κάθετο στη γραμμή προς το καλάθι.');setTimeout(()=>{if(api.isGame()&&!api.G.busy){reset();}},1500);}}
         if(Math.hypot(cut.x,cut.y)>6&&!api.isGame()){run=false;api.btn('play',UI.ico.play+' Ξανά');}}
       if(S.two)th2+=omega(S.T2,S.dir)*d;
       const p1=cut?{x:cx+cut.x*sc,y:cy-cut.y*sc}:P(S.R,th1);tr1.push([p1.x,p1.y]);if(tr1.length>(cut?400:Math.max(40,S.T*60*.9)))tr1.shift();
       if(S.two){const p2=P(S.R2,th2);tr2.push([p2.x,p2.y]);if(tr2.length>S.T2*60*.9)tr2.shift();}
       hist.push([t,cut?cut.x:S.R*Math.cos(th1),th1*180/Math.PI*S.dir]);if(hist.length>1500)hist.shift();}
     if(!V3.frame(dt))draw();api.tick()&&graph();},
   destroy(){V3.destroy();},
   act(a){if(V3.act(a))return;if(a==='play'){if(cut&&!run){reset();return;}run=!run;api.btn('play',run?UI.ico.pause+' Παύση':UI.ico.play+' Συνέχεια');}
     if(a==='reset')reset();if(a==='cut'){if(cut){reset();return;}if(!run){run=true;api.btn('play',UI.ico.pause+' Παύση');}doCut();}
     if(a==='slow'){S.slow=!S.slow;api.btn('slow',null,S.slow);}},
   change(k){if(k==='two')api.$('[data-two]').style.display=S.two?'':'none';if(k==='ph2'&&!run)th2=S.ph2*Math.PI/180;if(['R','T','dir','R2','T2'].includes(k)){tr1=[];tr2=[];hist=[];}vals();},
   mode(g){['R','T','dir','two'].forEach(k=>api.disable(k,g));if(!g){basket=null;api.set('T',2);api.set('R',2);}else{api.set('two',false);api.$('[data-two]').style.display='none';}reset();},
   newRound,
   hit(p){if(V3.on)return V3.hit(p);if(cut||api.isGame())return null;const b=P(S.R,th1);if(Math.hypot(p.x-b.x,p.y-b.y)<26)return'b1';return null;},
   down(){run=false;api.btn('play',UI.ico.play+' Συνέχεια');},
   drag(k,p,d){if(V3.on)return V3.drag(k,p,d);const r=Math.hypot(p.x-cx,p.y-cy)/sc;api.set('R',clamp(Math.round(r*10)/10,.5,3));th1=Math.atan2(cy-p.y,p.x-cx);tr1=[];hist=[];vals();},
   up(k,p,d){if(V3.on)V3.up(k,p,d);},
   cursor:k=>k==='orbit'?'grab':'move',
   tap(){api.tip();},
  };
 }});
