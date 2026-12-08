/* ============ Κατακόρυφη Ανακύκλωση ============ */
reg({id:'loop',cls:'b',title:'Κατακόρυφη Ανακύκλωση',sub:'Ενέργεια & τάση νήματος',game:true,isNew:true,
 desc:'Σφαίρα σε νήμα σε κατακόρυφο κύκλο. Θα κάνει ανακύκλωση ή θα χαλαρώσει το νήμα;',
 art(c,w,h,col){c.beginPath();c.arc(w/2,h/2-6,42,0,7);c.setLineDash([4,5]);c.stroke();c.setLineDash([]);c.beginPath();c.moveTo(w/2,h/2-6);c.lineTo(w/2-30,h/2-36);c.stroke();c.beginPath();c.arc(w/2-30,h/2-36,8,0,7);c.fill();
   c.fillStyle='#16204a';c.beginPath();c.arc(w/2,h/2-6,4,0,7);c.fill();},
 coach:'Ρύθμισε την ταχύτητα στο κάτω σημείο και πάτα Έναρξη. Χρειάζεται τουλάχιστον √(5gR) για ανακύκλωση.',
 bar:`<button data-act="reset" title="Επαναφορά">${UI.ico.reset}</button>${UI.playBtn}<button data-act="cut" class="go">${UI.ico.scissors} Κόψε</button><button data-act="slow" title="Αργή κίνηση">½×</button>${K3.btn}`,
 overlay:K3.tool([['front','Μπροστά'],['34','3/4'],['follow','Δίπλα στη σφαίρα']]),
 state:{R:1.5,u0:9,m:1,uv:true,wv:true,Tv:true,trail:true,bars:true,plot:'T',slow:false},
 panel:
  UI.sec('Ρυθμίσεις',UI.range('u0','Ταχύτητα στο κάτω σημείο $u_0$',0,16,.1,9,'m/s',1)+UI.range('R','Μήκος νήματος $R$',.5,3,.1,1.5,'m',1)+UI.range('m','Μάζα $m$',.2,5,.1,1,'kg',1)+'<p class="note" data-min></p>')+
  UI.sec('Εμφάνιση',UI.sw('uv','Ταχύτητα $u$','#00a86b',true)+UI.sw('wv','Βάρος $w$','#e53935',true)+UI.sw('Tv','Τάση νήματος $T$','#7c3aed',true)+UI.sw('trail','Ίχνος','#7c9cff',true)+UI.sw('bars','Ενέργειες','#ffb547',true))+
  UI.sec('Μεγέθη',UI.res([['ut','$u$ στην κορυφή'],['Tt','$T$ στην κορυφή'],['Tb','$T$ στο κάτω σημείο'],['st','Κατάσταση']]))+
  UI.plot('plot','Διάγραμμα',[['T','$T(t)$'],['u','$u(t)$']],'T')+
  UI.theory('Διατήρηση ενέργειας: $u^2 = u_0^2 - 2gR(1 - συνφ)$<br>Τάση νήματος: $T = m\\frac{u^2}{R} + mg\\,συνφ$ ($φ$ από το κάτω σημείο)<br>Στην κορυφή: $T + mg = m\\frac{u^2}{R}$<br>Ελάχιστη ταχύτητα: στην κορυφή $\\sqrt{gR}$, στο κάτω σημείο $\\sqrt{5gR}$.'),
 build(api){
  const {S,ctx}=api;const g=9.81;
  let st,hist,trail,run,t,testing,status;
  function reset(){st={mode:'rope',phi:0,w:S.u0/S.R,x:0,y:-S.R,vx:S.u0,vy:0,loops:0,maxPhi:0,slackAt:null};hist=[];trail=[];run=false;t=0;testing=false;status='';api.btn('play',UI.ico.play+' Έναρξη');api.btn('cut',UI.ico.scissors+' Κόψε');info();}
  const tension=(phi,w)=>S.m*(S.R*w*w+g*Math.cos(phi));
  function info(){const umin=Math.sqrt(5*g*S.R);api.$('[data-min]').textContent=`Για ανακύκλωση: $u_0 \\ge \\sqrt{5gR}$ = ${fmt(umin,2)} m/s`;
    const ut2=S.u0*S.u0-4*g*S.R;api.out('ut',ut2>=0?fmt(Math.sqrt(ut2),2)+' m/s':'δεν φτάνει');api.out('Tt',ut2>=0?fmt(S.m*(ut2/S.R-g),1)+' N':'–');api.out('Tb',fmt(S.m*(S.u0*S.u0/S.R+g),1)+' N');api.out('st',status||'–');}
  function setStatus(s){status=s;api.out('st',s);}
  function stepRope(h){// RK4 on phi'' = -(g/R) sin phi
    const f=(p,w)=>[w,-(g/S.R)*Math.sin(p)];const[k1a,k1b]=f(st.phi,st.w),[k2a,k2b]=f(st.phi+h/2*k1a,st.w+h/2*k1b),[k3a,k3b]=f(st.phi+h/2*k2a,st.w+h/2*k2b),[k4a,k4b]=f(st.phi+h*k3a,st.w+h*k3b);
    const prev=st.phi;st.phi+=h/6*(k1a+2*k2a+2*k3a+k4a);st.w+=h/6*(k1b+2*k2b+2*k3b+k4b);
    if(Math.floor((st.phi+Math.PI)/(2*Math.PI))>Math.floor((prev+Math.PI)/(2*Math.PI))&&st.phi>0){st.loops++;onLoop();}
    st.maxPhi=Math.max(st.maxPhi,Math.abs(st.phi));
    if(tension(st.phi,st.w)<-1e-6){const p=st.phi;st.mode='free';st.x=S.R*Math.sin(p);st.y=-S.R*Math.cos(p);st.vx=S.R*st.w*Math.cos(p);st.vy=S.R*st.w*Math.sin(p);st.slackAt=p;
      LOG.push({ev:'slack',u0:S.u0,R:S.R});setStatus('Χαλάρωσε το νήμα!');SFX.play('miss');if(testing)gameResult(false);}}
  function stepFree(h){st.vy-=g*h;st.x+=st.vx*h;st.y+=st.vy*h;const d=Math.hypot(st.x,st.y);
    if(st.mode==='free'&&d>=S.R){// rope taut again
      const nx=st.x/d,ny=st.y/d,vr=st.vx*nx+st.vy*ny;if(vr>0){st.vx-=vr*nx;st.vy-=vr*ny;}st.x=nx*S.R;st.y=ny*S.R;const phi=Math.atan2(st.x,-st.y);st.phi=phi;st.w=(st.vx*Math.cos(phi)+st.vy*Math.sin(phi))/S.R;st.mode='rope';SFX.play('thud');}
    if(st.y<-S.R-0.6){st.y=-S.R-.6;FX.burst(X(st.x),Y(st.y),{n:12,col:'rgba(120,90,60,',v:90});SFX.play('thud');st.mode='ground';run=false;api.btn('play',UI.ico.play+' Ξανά');}}
  let LOG=[];
  function onLoop(){LOG.push({ev:'loop',u0:S.u0,R:S.R});if(!testing){setStatus('Ανακύκλωση! ('+st.loops+')');SFX.play('pop');}else gameResult(true);}
  function gameResult(ok){testing=false;const umin=Math.sqrt(5*g*S.R);const p=pos();
    if(!ok)api.game.miss('Χαλάρωσε το νήμα!','Χρειάζεται μεγαλύτερη ταχύτητα κάτω.',`Ελάχιστη: $\\sqrt{5gR}$ = ${fmt(umin,2)} m/s`);
    else if(S.u0<=umin*1.05+1e-9)api.game.win(X(p.x),Y(p.y),`$u_0$ = ${fmt(S.u0,1)} m/s ≈ √(5gR) = ${fmt(umin,2)}`);
    else api.game.miss('Ανακύκλωση, αλλά…',`Θέλουμε την ελάχιστη ταχύτητα (±5%). Μείωσέ την.`,`Ελάχιστη: $\\sqrt{5gR}$ = ${fmt(umin,2)} m/s`);
    setTimeout(()=>{if(api.isGame()&&!api.G.busy)reset();},1700);}
  const pos=()=>st.mode==='rope'?{x:S.R*Math.sin(st.phi),y:-S.R*Math.cos(st.phi)}:{x:st.x,y:st.y};
  const vel=()=>st.mode==='rope'?{x:S.R*st.w*Math.cos(st.phi),y:S.R*st.w*Math.sin(st.phi)}:st.mode==='ground'?{x:0,y:0}:{x:st.vx,y:st.vy};
  let cx=0,cy=0,sc=60;const X=x=>cx+x*sc,Y=y=>cy-y*sc;
  function draw(){const W=api.W,H=api.H,c=ctx;sc=Math.min((H-140)/(2*S.R+.6),(W-100)/(2*S.R+1),130);cx=W/2;cy=44+S.R*sc+((H-140)-(2*S.R+.6)*sc)/2;
    sky(c,W,H,'#2a3a7a','#8fb1ff');for(let i=0;i<6;i++)cloud(c,(i*197+40)%W,40+(i*71)%120,14+i%3*6,'rgba(255,255,255,.25)');
    const gy=Y(-S.R-.6);c.fillStyle='#5aa647';c.fillRect(0,gy,W,H-gy);c.fillStyle='#4a8d3a';c.fillRect(0,gy,W,5);
    // frame
    c.strokeStyle='#5b4a3a';c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(cx-S.R*sc-40,gy);c.lineTo(cx,cy-16);c.lineTo(cx+S.R*sc+40,gy);c.stroke();
    c.setLineDash([6,8]);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2;c.beginPath();c.arc(cx,cy,S.R*sc,0,7);c.stroke();c.setLineDash([]);
    [[0,'κάτω'],[Math.PI,'κορυφή']].forEach(([a,n])=>{const px=X(S.R*Math.sin(a)),py=Y(-S.R*Math.cos(a));c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(px,py,4,0,7);c.fill();label(c,px+(a?0:0),py+(a?-16:18),n,'#16204a',11);});
    if(S.trail&&trail.length>1){c.strokeStyle='rgba(255,225,77,.85)';c.lineWidth=3;c.beginPath();trail.forEach((p,i)=>i?c.lineTo(X(p[0]),Y(p[1])):c.moveTo(X(p[0]),Y(p[1])));c.stroke();}
    const p=pos(),v=vel(),bx=X(p.x),by=Y(p.y);const d=Math.hypot(p.x,p.y);
    if(st.mode!=='cut'&&st.mode!=='ground'){c.strokeStyle='#f4f6ff';c.lineWidth=2.5;if(st.mode==='free'&&d<S.R-.02){c.beginPath();const mx=(cx+bx)/2,my=(cy+by)/2,sag=(S.R-d)*sc*.6;c.moveTo(cx,cy);c.quadraticCurveTo(mx,my+sag,bx,by);c.stroke();}else{c.beginPath();c.moveTo(cx,cy);c.lineTo(bx,by);c.stroke();}}
    c.fillStyle='#16204a';c.beginPath();c.arc(cx,cy,7,0,7);c.fill();
    const r=9+S.m*2;const gr=c.createRadialGradient(bx-r*.3,by-r*.3,1,bx,by,r);gr.addColorStop(0,'#fff');gr.addColorStop(.35,'#ff5d73');gr.addColorStop(1,'#7a0f22');c.fillStyle=gr;c.beginPath();c.arc(bx,by,r,0,7);c.fill();
    const fk=Math.min(70,sc*.8)/Math.max(S.m*g,1);
    if(S.wv)arrow(c,bx,by,0,S.m*g*fk,'#e53935','w');
    if(S.Tv&&st.mode==='rope'){const T=tension(st.phi,st.w);if(T>0)arrow(c,bx,by,(cx-bx)/Math.max(1,d*sc)*T*fk,(cy-by)/Math.max(1,d*sc)*T*fk,'#7c3aed','T');}
    if(S.uv)arrow(c,bx,by,v.x*10,-v.y*10,'#00a86b','u');
    if(S.bars){const K=.5*S.m*(v.x*v.x+v.y*v.y),U=S.m*g*(p.y+S.R),E=.5*S.m*S.u0*S.u0;const bw=26,bh=Math.min(120,H*.22),x0=api.isGame()?18:W-3*(bw+10)-24,y0=api.isGame()?H-120:24+bh;
      if(!(api.isGame()&&W<700)){c.fillStyle='rgba(255,255,255,.88)';c.beginPath();c.roundRect(x0-10,y0-bh-20,3*(bw+10)+12,bh+44,12);c.fill();
      [['K',K,'#00a86b'],['U',U,'#1e88e5'],['E',K+U,'#ff8f00']].forEach(([n,val,col],i)=>{const hh=clamp(val/Math.max(E,1)*bh*.9,0,bh);const x=x0+i*(bw+10);c.fillStyle=col;c.fillRect(x,y0-hh,bw,hh);c.fillStyle='#16204a';c.font='800 11px Inter,system-ui';c.textAlign='center';c.textBaseline='top';c.fillText(n,x+bw/2,y0+4);c.textBaseline='bottom';c.font='700 10px Inter,system-ui';c.fillText(fmt(val,0),x+bw/2,y0-hh-2);});}}
    const T=st.mode==='rope'?tension(st.phi,st.w):0;
    api.hud([['t',fmt(t,2)+' s'],['u',fmt(Math.hypot(v.x,v.y),2)+' m/s'],['T',fmt(Math.max(0,T),1)+' N'],['φ',fmt(((st.phi*180/Math.PI)%360+360)%360,0)+'°']]);}
  function graph(){const k=S.plot==='T'?1:2;const pts=hist.map(h=>[h[0],h[k]]);let hi=1;pts.forEach(p=>hi=Math.max(hi,p[1]));
    api.plot('plot',{xmax:Math.max(3,t),ymin:k===1?Math.min(0,...pts.map(p=>p[1])):0,ymax:hi*1.1,xl:'t (s)',yl:k===1?'T (N)':'u (m/s)',series:[{pts,col:k===1?'#a78bfa':'#36e2c4',dot:1}]});}
  function newRound(){api.set('R',[.8,1,1.2,1.5,2,2.5][Math.random()*6|0]);api.set('m',[.5,1,2][Math.random()*3|0]);api.set('u0',Math.round((3+Math.random()*4)*10)/10);reset();
    api.game.goal(`Νήμα <b>R = ${fmt(S.R,1)} m</b>. Βρες την <b>ελάχιστη</b> ταχύτητα $u_0$ στο κάτω σημείο ώστε η σφαίρα να κάνει ανακύκλωση (ανοχή +5%). Πάτα <b>Έναρξη</b>.`,
      'Στην κορυφή, με $T = 0$: $mg = m\\frac{u_κ^2}{R} \\Rightarrow u_κ = \\sqrt{gR}$<br>Διατήρηση ενέργειας κάτω → κορυφή: $\\frac{1}{2}u_0^2 = \\frac{1}{2}u_κ^2 + g \\cdot 2R$<br>$\\Rightarrow u_0 = \\sqrt{5gR}$');}
  reset();
  /* =================== 3D =================== */
  const V3=K3.view(api,{presets:{front:{theta:0,phi:.08},'34':{theta:-.6,phi:.28},follow:{}},build:sg=>{
   const T=sg.T,W3=sg.scene,V=(x,y,z)=>new T.Vector3(x,y,z);W3.background=new T.Color(0x8fb1ff);W3.fog=new T.Fog(0x8fb1ff,40,160);
   const ground=new T.Mesh(new T.PlaneGeometry(300,300),new T.MeshStandardMaterial({color:0x5aa647,roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;W3.add(ground);
   for(let i=0;i<8;i++){const m=new T.Mesh(new T.SphereGeometry(12+Math.random()*10,20,10),new T.MeshStandardMaterial({color:0x6fb85a,roughness:1}));m.scale.y=.35;m.position.set(-50+i*15,-2,-40-Math.random()*20);W3.add(m);}
   for(let i=0;i<6;i++){const c=K3.cloud(T);c.scale.setScalar(.6);c.position.set(-30+i*12,14+Math.random()*6,-35);W3.add(c);}
   const wood=new T.MeshStandardMaterial({color:0x6b4a32,roughness:.85}),metal=new T.MeshStandardMaterial({color:0x9aa3c0,metalness:.7,roughness:.3});
   const legs=[0,1,2,3].map(()=>{const m=new T.Mesh(new T.CylinderGeometry(.07,.09,1,10),wood);m.castShadow=true;W3.add(m);return m;});
   const axle=new T.Mesh(new T.CylinderGeometry(.06,.06,1.6,12),metal);axle.rotation.x=Math.PI/2;axle.castShadow=true;W3.add(axle);
   const guide=new T.Mesh(new T.TorusGeometry(1,.015,6,120),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55}));W3.add(guide);
   const str=new T.Mesh(new T.CylinderGeometry(.015,.015,1,6),new T.MeshStandardMaterial({color:0xf4f6ff,transparent:true}));W3.add(str);
   const ball=new T.Mesh(new T.SphereGeometry(1,28,18),new T.MeshStandardMaterial({color:0xff3d5a,roughness:.3,metalness:.15}));ball.castShadow=true;W3.add(ball);
   const aU=K3.arrow(T,0x00a86b),aW=K3.arrow(T,0xe53935),aT=K3.arrow(T,0x7c3aed);[aU,aW,aT].forEach(a=>W3.add(a));
   const trm=K3.trail(T,W3,400,.035,0xffe14d);let trT=-1;
   let H0=2,rb=.15;const w=(x,y)=>V(x,y+H0,0);
   return{
    sync(dt,camName){H0=S.R+.6;rb=.1+S.m*.03;const piv=V(0,H0,0),sp=S.R+.9;
     [[-sp,.6],[sp,.6],[-sp,-.6],[sp,-.6]].forEach(([x,z],i)=>K3.stick(legs[i],V(x,0,z),V(0,H0+.15,z*.35)));axle.position.copy(piv);
     guide.position.copy(piv);guide.scale.set(S.R,S.R,S.R);
     const p=pos(),v=vel(),bp=w(p.x,p.y);ball.scale.setScalar(rb);ball.position.copy(bp);
     const slack=st.mode==='free'&&Math.hypot(p.x,p.y)<S.R-.02;str.visible=st.mode==='rope'||st.mode==='free';if(str.visible){K3.stick(str,piv,bp);str.material.opacity=slack?.35:1;}
     trm.mesh.visible=S.trail;if(t!==trT){trT=t;trm.path(trail.map(q=>[q[0],q[1]+H0,0]),.035,1.4);}
     const fk=Math.min(1.1,S.R*.6)/Math.max(S.m*g,1);[aU,aW,aT].forEach(a=>a.visible=false);
     if(S.wv)aW.userData.set(bp,V(0,-S.m*g*fk,0),.5);
     if(S.Tv&&st.mode==='rope'){const Tn=tension(st.phi,st.w);if(Tn>0)aT.userData.set(bp,V(-p.x,-p.y,0).normalize().multiplyScalar(Tn*fk),.5);}
     if(S.uv&&Math.hypot(v.x,v.y)>.05)aU.userData.set(V(bp.x,bp.y,.05),V(v.x*.12,v.y*.12,0),.5);
     sg.focus.set(0,H0*.62,0);const asp=api.W/Math.max(1,api.H);sg.dist=(2*S.R+2.6)*1.6/Math.min(asp,1.25);
     let ov=null;if(camName==='follow'){ov={pos:V(bp.x*1.15,bp.y+.4,2.4),look:V(0,H0,0)};}
     sg.update(dt,ov);sg.sun.position.set(-8,18,12);sg.sun.target.position.set(0,H0*.5,0);sg.render();},
    overlay(){const c=ctx,W=api.W,H=api.H;[[0,'κάτω'],[Math.PI,'κορυφή']].forEach(([a,n])=>{const q=sg.toScreen(0,H0-S.R*Math.cos(a)+(a?.25:-.25),0);if(q.ok)label(c,q.x,q.y,n,'#16204a',11);});
     const p=pos(),v=vel(),fk=Math.min(1.1,S.R*.6)/Math.max(S.m*g,1),lab=(x,y,t,col)=>{const q=sg.toScreen(x,y+H0,0);if(q.ok)label(c,q.x+12,q.y,t,col,13);};
     if(S.wv)lab(p.x,p.y-S.m*g*fk,'w','#e53935');if(S.uv)lab(p.x+v.x*.12,p.y+v.y*.12,'u','#00a86b');
     if(S.bars&&!(api.isGame()&&W<700)){const K=.5*S.m*(v.x*v.x+v.y*v.y),U=S.m*g*(p.y+S.R),E=.5*S.m*S.u0*S.u0;const bw=26,bh=Math.min(120,H*.22),x0=api.isGame()?18:W-3*(bw+10)-24,y0=api.isGame()?H-120:24+bh;
       c.fillStyle='rgba(255,255,255,.88)';c.beginPath();c.roundRect(x0-10,y0-bh-20,3*(bw+10)+12,bh+44,12);c.fill();
       [['K',K,'#00a86b'],['U',U,'#1e88e5'],['E',K+U,'#ff8f00']].forEach(([n,val,col],i)=>{const hh=clamp(val/Math.max(E,1)*bh*.9,0,bh),x=x0+i*(bw+10);c.fillStyle=col;c.fillRect(x,y0-hh,bw,hh);c.fillStyle='#16204a';c.font='800 11px Inter,system-ui';c.textAlign='center';c.textBaseline='top';c.fillText(n,x+bw/2,y0+4);c.textBaseline='bottom';c.font='700 10px Inter,system-ui';c.fillText(fmt(val,0),x+bw/2,y0-hh-2);});}
     const Tn=st.mode==='rope'?tension(st.phi,st.w):0;api.hud([['t',fmt(t,2)+' s'],['u',fmt(Math.hypot(v.x,v.y),2)+' m/s'],['T',fmt(Math.max(0,Tn),1)+' N'],['φ',fmt(((st.phi*180/Math.PI)%360+360)%360,0)+'°']]);},
    hit(p){if(run||api.isGame())return null;const b=pos(),q=sg.toScreen(b.x,b.y+H0,0);return q.ok&&Math.hypot(p.x-q.x,p.y-q.y)<30?'b':null;},
    down(k,p,d){if(V3.on)return V3.down(k,p,d);d.u=S.u0;},
    drag(k,p,d){if(V3.on)return V3.drag(k,p,d);api.set('u0',clamp(Math.round((d.u+(p.x-d.x0)/14)*10)/10,0,16));reset();},
   };}});
  return{
   probe:()=>({log:LOG.slice(),umin:Math.sqrt(5*g*S.R)}),probeReset(){LOG=[];},
   pxm:()=>V3.on?0:sc,
   frame(dt){if(run){const k=S.slow?.35:1,n=20,h=dt*k/n;for(let i=0;i<n;i++){if(st.mode==='rope')stepRope(h);else if(st.mode==='free'||st.mode==='cut')stepFree(h);if(!run)break;}t+=dt*k;
      const p=pos(),v=vel();trail.push([p.x,p.y]);if(trail.length>240)trail.shift();hist.push([t,st.mode==='rope'?tension(st.phi,st.w):0,Math.hypot(v.x,v.y)]);if(hist.length>1500)hist.shift();
      if(st.mode==='rope'&&!status.startsWith('Χαλ')&&st.loops===0&&Math.abs(st.w)<.02&&st.maxPhi<Math.PI/2)setStatus('Ταλαντώνεται σαν εκκρεμές');
      if(testing&&st.mode==='rope'&&st.maxPhi<Math.PI/2&&t>.3&&Math.abs(st.w)<.05)gameResult(false);}
     if(!V3.frame(dt))draw();api.tick()&&graph();},
   destroy(){V3.destroy();},
   act(a){if(V3.act(a))return;if(a==='play'){if(st.mode==='ground'||(api.isGame()&&!run&&t>0))reset();if(api.isGame()&&!run&&t===0){testing=true;}run=!run;api.btn('play',run?UI.ico.pause+' Παύση':UI.ico.play+' Συνέχεια');}
     if(a==='reset')reset();if(a==='slow'){S.slow=!S.slow;api.btn('slow',null,S.slow);}
     if(a==='cut'&&!api.isGame()){if(st.mode==='cut'||st.mode==='ground'){reset();return;}const p=pos(),v=vel();st.mode='cut';st.x=p.x;st.y=p.y;st.vx=v.x;st.vy=v.y;SFX.play('snip');FX.sparks(X(p.x/2),Y(p.y/2));setStatus('Κομμένο νήμα: πλάγια βολή');api.btn('cut','Κομμένο!');if(!run){run=true;api.btn('play',UI.ico.pause+' Παύση');}}},
   change(k){if(!run||k==='u0'||k==='R')reset();info();},
   mode(g){['R','m'].forEach(k=>api.disable(k,g));if(!g)api.set('u0',9);reset();},
   newRound,
   hit(p){if(V3.on)return V3.hit(p);if(run||api.isGame())return null;const b=pos();if(Math.hypot(p.x-X(b.x),p.y-Y(b.y))<26)return'b';return null;},
   cursor:k=>k==='orbit'?'grab':'ew-resize',
   down(k,p,d){d.u=S.u0;},
   drag(k,p,d){api.set('u0',clamp(Math.round((d.u+(p.x-d.x0)/14)*10)/10,0,16));reset();},
   up(k,p,d){if(V3.on)V3.up(k,p,d);},
   tap(){api.tip();},
  };
 }});
