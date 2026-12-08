/* ============ Κεκλιμένο Επίπεδο ============ */
reg({id:'inclined',cls:'a',title:'Κεκλιμένο Επίπεδο',sub:'Δυνάμεις & τριβή',game:true,secret:['N','T','a','state'],secretHud:['α'],
 desc:'Κιβώτιο σε πλαγιά: βάρος, κάθετη αντίδραση, τριβή, ενέργειες. Βρες την οριακή γωνία.',
 art(c,w,h,col){c.globalAlpha=.25;c.beginPath();c.moveTo(20,h-16);c.lineTo(w-20,h-16);c.lineTo(w-20,24);c.closePath();c.fill();c.globalAlpha=1;c.stroke();
   const a=Math.atan2(h-40,w-40);c.save();c.translate(w*.58,h*.5);c.rotate(-a);c.fillStyle='#c8873a';c.fillRect(-16,-26,32,26);c.restore();
   c.save();c.translate(w*.58,h*.5);c.strokeStyle='#ff6fa8';c.beginPath();c.moveTo(0,-10);c.lineTo(0,30);c.stroke();c.restore();},
 simple:['th','mu','m'],coach:'Πότε θα αρχίσει να γλιστράει το κιβώτιο; Σήκωσε σιγά σιγά την πλαγιά.',
 bar:`<button data-act="reset" title="Επαναφορά">${UI.ico.reset}</button>${UI.playBtn}<button data-act="slow" title="Αργή κίνηση">½×</button>`,
 gameActs:'<button data-act="test">Δοκιμή</button>',
 state:{preset:0,th:25,mu:.15,m:5,F:0,phi:0,w:true,wc:false,N:true,T:true,Fv:true,net:false,uv:true,bars:true,plot:'ut',slow:false},
 panel:
  UI.sec('Σενάρια',UI.seg('preset',[[0,'Ελεύθερο'],[1,'Κάθοδος χωρίς τριβή'],[2,'Κάθοδος με τριβή'],[3,'Έλξη προς τα πάνω'],[4,'Οριακή ισορροπία']],0,'col'))+
  UI.sec('Πλαγιά & κιβώτιο',UI.range('th','Γωνία $θ$',5,60,1,25,'°',0)+UI.range('mu','Συντελεστής τριβής $μ$',0,1,.01,.15,'',2)+'<p class="note" data-mat></p>'+UI.range('m','Μάζα $m$',1,20,.5,5,'kg',1))+
  UI.sec('Δύναμη F',UI.range('F','Μέτρο $F$',0,200,1,0,'N',0)+UI.range('phi','Γωνία με την πλαγιά $φ$',0,60,1,0,'°',0))+
  UI.sec('Διανύσματα',UI.sw('w','Βάρος $w$','#e53935',true)+UI.sw('wc','Συνιστώσες $w_x$, $w_y$','#ef9a9a',false)+UI.sw('N','Κάθετη αντίδραση $N$','#1e88e5',true)+UI.sw('T','Τριβή $T$','#fb8c00',true)+UI.sw('Fv','Δύναμη $F$','#8e24aa',true)+UI.sw('net','Συνισταμένη $ΣF$','#16204a',false)+UI.sw('uv','Ταχύτητα $u$','#00a86b',true)+UI.sw('bars','Ενέργειες','#ffb547',true))+
  UI.sec('Τιμές',UI.res([['N','Κάθετη αντίδραση $N$'],['T','Τριβή $T$'],['a','Επιτάχυνση $α$'],['state','Κατάσταση']]))+
  UI.plot('plot','Διάγραμμα',[['ut','$u$ – $t$'],['st','$x$ – $t$']],'ut')+
  UI.theory('Συνιστώσες βάρους: $w_x = mg\\,ημθ$, $w_y = mg\\,συνθ$<br>Κάθετη αντίδραση: $N = mg\\,συνθ - F\\,ημφ$<br>Τριβή ολίσθησης: $T = μN$<br>Γλιστράει μόνο του αν $εφθ > μ$.<br>Θεμελιώδης νόμος: $ΣF = m \\cdot α$'),
 build(api){
  const {S,ctx}=api;const L=10;let g=9.81;
  const PRE=[null,{th:25,mu:0,F:0,phi:0,s:.85},{th:30,mu:.2,F:0,phi:0,s:.85},{th:25,mu:.15,F:35,phi:0,s:.2},{th:20,mu:.36,F:0,phi:0,s:.5}];
  let s0=.85*L,s=s0,v=0,t=0,run=false,Q=0,WF=0,hist=[],status='',thc=0,testing=false,lastA=0,stuckT=0;
  const mat=mu=>mu<.06?'πάγος':mu<.25?'λείο ξύλο':mu<.5?'τραχύ ξύλο':mu<.75?'λάστιχο':'γυαλόχαρτο';
  const matCol=mu=>mu<.06?'#bfe9ff':mu<.25?'#e0b070':mu<.5?'#b07a3c':mu<.75?'#3a3f55':'#8d6e63';
  function forces(vv){const th=S.th*Math.PI/180,ph=S.phi*Math.PI/180,m=S.m;
    let N=m*g*Math.cos(th)-S.F*Math.sin(ph);if(N<0)N=0;const D=S.F*Math.cos(ph)-m*g*Math.sin(th);let T,a,st;
    if(Math.abs(vv)<1e-4){if(Math.abs(D)<=S.mu*N+1e-9){T=-D;a=0;st='Ακίνητο (στατική τριβή)';}else{T=-Math.sign(D)*S.mu*N;a=(D+T)/m;st=D>0?'Ανεβαίνει':'Κατεβαίνει';}}
    else{T=-Math.sign(vv)*S.mu*N;a=(D+T)/m;st=vv>0?'Ανεβαίνει':'Κατεβαίνει';}
    return{N,T,a,D,st,th,ph};}
  let LOG=[],logged=false;
  function reset(){logged=false;s=s0;v=0;t=0;Q=0;WF=0;hist=[[0,s,0]];run=false;status='';testing=false;stuckT=0;api.btn('play',UI.ico.play+' Έναρξη');values();}
  function values(){const f=forces(v);api.out('N',fmt(f.N)+' N');api.out('T',fmt(Math.abs(f.T))+' N');api.out('a',fmt(f.a,2)+' m/s²');api.out('state',status||f.st);lastA=f.a;}
  function step(dt){const n=8,h=dt/n;for(let i=0;i<n;i++){const f=forces(v);let nv=v+f.a*h;
      if(Math.abs(v)>1e-4&&Math.sign(nv)!==Math.sign(v)){nv=0;}
      const ds=(v+nv)/2*h;s+=ds;Q+=Math.abs(f.T)*Math.abs(ds)*(Math.abs(v)>1e-4||Math.abs(nv)>1e-4?1:0);WF+=S.F*Math.cos(f.ph)*ds;v=nv;
      if(s<=0){s=0;if(v<0){impact();v=0;}}if(s>=L){s=L;if(v>0){v=0;status='Έφτασε στην κορυφή';}}}
    t+=dt;hist.push([t,s,v]);if(hist.length>2000)hist.shift();}
  function impact(){status='Έφτασε στη βάση';SFX.play('thud');const p=P(0,0);FX.burst(p.x,p.y,{n:16,col:'rgba(180,150,110,',v:120});run=false;api.btn('play',UI.ico.play+' Ξανά');}
  // geometry
  let bx=60,gy=0,sc=30;
  function geo(){const W=api.W,H=api.H;gy=H-Math.max(96,H*.14);sc=Math.min((W-(W<600?70:140))/L,(gy-110)/(L*.87));bx=Math.max(W<600?24:50,(W-L*sc)/2-30);}
  const P=(ss,nn)=>{const th=S.th*Math.PI/180;return{x:bx+ss*sc*Math.cos(th)-nn*sc*Math.sin(th),y:gy-ss*sc*Math.sin(th)-nn*sc*Math.cos(th)};};
  function draw(){const W=api.W,H=api.H,c=ctx,th=S.th*Math.PI/180;geo();
    sky(c,W,gy,'#79b8ff','#e3f2ff');cloud(c,W*.2,gy*.18,22);cloud(c,W*.7,gy*.12,18);
    c.fillStyle='#9ed36a';c.beginPath();c.moveTo(0,gy);for(let x=0;x<=W;x+=20)c.lineTo(x,gy-40-20*Math.sin(x/120));c.lineTo(W,gy);c.fill();
    c.fillStyle='#6fb34d';c.fillRect(0,gy,W,H-gy);c.fillStyle='#5a9a3e';c.fillRect(0,gy,W,6);
    const top=P(L,0);
    // ramp body
    const rg=c.createLinearGradient(bx,gy,top.x,top.y);rg.addColorStop(0,'#c7cbe0');rg.addColorStop(1,'#a5abc8');c.fillStyle=rg;
    c.beginPath();c.moveTo(bx,gy);c.lineTo(top.x,top.y);c.lineTo(top.x,gy);c.closePath();c.fill();c.strokeStyle='#16204a';c.lineWidth=2;c.stroke();
    c.strokeStyle=matCol(S.mu);c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(bx,gy-1);c.lineTo(top.x,top.y);c.stroke();c.lineCap='butt';
    // angle arc
    c.strokeStyle='#16204a';c.lineWidth=2;c.beginPath();c.arc(bx,gy,46,-th,0);c.stroke();label(c,bx+62*Math.cos(th/2),gy-62*Math.sin(th/2)+2,'$θ$ = '+S.th+'°','#16204a',12);
    // ruler ticks along ramp
    for(let k=0;k<=L;k+=1){const a=P(k,0),b=P(k,-.25);c.strokeStyle='rgba(22,32,74,.45)';c.lineWidth=1.5;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();}
    // top handle
    if(!run&&(t===0)&&!(api.isGame()&&testing))handle(c,top.x+28,top.y,'ns');
    // block
    const bw=1.1,bh=.8,ctr=P(s,bh/2);
    c.save();c.translate(ctr.x,ctr.y);c.rotate(-th);const pw=bw*sc,ph=bh*sc;
    c.fillStyle='#c8873a';c.fillRect(-pw/2,-ph/2,pw,ph);c.strokeStyle='#7a4e1c';c.lineWidth=2;c.strokeRect(-pw/2,-ph/2,pw,ph);
    c.beginPath();c.moveTo(-pw/2,-ph/2);c.lineTo(pw/2,ph/2);c.moveTo(pw/2,-ph/2);c.lineTo(-pw/2,ph/2);c.stroke();
    c.fillStyle='#fff';c.font=`800 ${Math.max(11,ph*.32)|0}px Inter,system-ui`;c.textAlign='center';c.textBaseline='middle';c.fillText(fmt(S.m,1)+' kg',0,0);c.restore();
    // vectors
    const f=forces(v),k=Math.min(110,sc*3)/Math.max(S.m*g,S.F,1),ux=Math.cos(th),uy=-Math.sin(th),nx=-Math.sin(th),ny=-Math.cos(th);
    const C=P(s,bh/2),Bt=P(s,0);
    if(S.w)arrow(c,C.x,C.y,0,S.m*g*k,'#e53935','w');
    if(S.wc){const wx=-S.m*g*Math.sin(th)*k,wy=-S.m*g*Math.cos(th)*k;arrow(c,C.x,C.y,ux*wx,uy*wx,'#ef9a9a','w_x',{dash:[5,4],w:2.4});arrow(c,C.x,C.y,nx*wy,ny*wy,'#ef9a9a','w_y',{dash:[5,4],w:2.4});}
    /* κανόνας: όλες οι δυνάμεις ξεκινούν από το κέντρο του σώματος */
    if(S.N&&f.N>0)arrow(c,C.x,C.y,nx*f.N*k,ny*f.N*k,'#1e88e5','N');
    if(S.T&&Math.abs(f.T)>.05){arrow(c,C.x,C.y,ux*f.T*k,uy*f.T*k,'#fb8c00','T');}
    if(S.Fv&&S.F>0){const fp=C,ph=f.ph;const dx=(ux*Math.cos(ph)+nx*Math.sin(ph))*S.F*k,dy=(uy*Math.cos(ph)+ny*Math.sin(ph))*S.F*k;arrow(c,fp.x,fp.y,dx,dy,'#8e24aa','F');}
    if(S.net){const net=S.m*f.a;if(Math.abs(net)>.05)arrow(c,C.x,C.y,ux*net*k,uy*net*k,'#16204a','ΣF',{w:3.4});}
    if(S.uv&&Math.abs(v)>.05)arrow(c,P(s,bh+.3).x,P(s,bh+.3).y,ux*v*14,uy*v*14,'#00a86b','u');
    // energy bars
    if(S.bars&&!(api.isGame()&&W<700)){const K=.5*S.m*v*v,U=S.m*g*s*Math.sin(th),E0=S.m*g*s0*Math.sin(th);const items=[['K',K,'#00a86b'],['U',U,'#1e88e5'],['Q',Q,'#fb8c00'],['W_F',WF,'#8e24aa']];
      const bw2=W<600?22:30,gap=10,bh2=Math.min(140,gy*.42),x0=W-(bw2+gap)*4-20,y0=api.isGame()?gy*.55:24+bh2;const mx=Math.max(E0+Math.max(0,WF),K+U+Q,1)*1.1;
      c.fillStyle='rgba(255,255,255,.88)';c.beginPath();c.roundRect(x0-12,y0-bh2-22,(bw2+gap)*4+14,bh2+50,14);c.fill();
      items.forEach(([n,val,cc],i)=>{const x=x0+i*(bw2+gap),hh=clamp(Math.abs(val)/mx*bh2,0,bh2);c.fillStyle=cc;c.fillRect(x,val>=0?y0-hh:y0,bw2,hh);TX.draw(c,n,x+bw2/2,y0+13,14,'#16204a','center',null);c.fillStyle='#16204a';c.textBaseline='bottom';c.font='700 10px Inter,system-ui';c.fillText(fmt(val,0),x+bw2/2,(val>=0?y0-hh:y0)-2);});
      c.strokeStyle='#16204a';c.lineWidth=1;c.beginPath();c.moveTo(x0-4,y0);c.lineTo(x0+(bw2+gap)*4-6,y0);c.stroke();c.font='700 10px Inter,system-ui';c.textAlign='left';c.textBaseline='bottom';c.fillStyle='#5b6795';c.fillText('Ενέργειες (J)',x0-4,y0-bh2-6);}
    api.hud([['t',fmt(t,2)+' s'],['x',fmt(s,2)+' m'],['u',fmt(v,2)+' m/s'],['α',fmt(f.a,2)+' m/s²']]);
  }
  function graph(){const idx=S.plot==='ut'?2:1;const te=Math.max(4,t*1.1);let lo=0,hi=idx===1?L:1;hist.forEach(p=>{lo=Math.min(lo,p[idx]);hi=Math.max(hi,p[idx]);});
    api.plot('plot',{xmax:te,ymin:lo,ymax:hi*1.05,xl:'t (s)',yl:idx===1?'x (m)':'u (m/s)',series:[{pts:hist.map(p=>[p[0],p[idx]]),col:idx===1?'#7c9cff':'#36e2c4',dot:1}]});}
  function applyPreset(i){const p=PRE[i];if(!p)return;for(const k of['th','mu','F','phi'])api.set(k,p[k]);s0=p.s*L;reset();matNote();}
  const matNote=()=>api.$('[data-mat]').textContent='Επιφάνεια: '+mat(S.mu)+' · οριακή γωνία $θ$ ≈ '+fmt(Math.atan(S.mu)*180/Math.PI,1)+'°';
  function newRound(){const mu=Math.round((.15+Math.random()*.75)*100)/100;thc=Math.atan(mu)*180/Math.PI;api.set('mu',mu);api.set('F',0);api.set('phi',0);api.set('th',clamp(Math.round(thc+(Math.random()<.5?-1:1)*(6+Math.random()*10)),5,60));
    s0=.75*L;reset();matNote();api.$('[data-mat]').textContent='Επιφάνεια: '+mat(S.mu);
    api.game.goal(`Η επιφάνεια είναι <b>${mat(mu)}</b> με <b>μ = ${fmt(mu,2)}</b>. Βρες τη <b>μικρότερη</b> γωνία στην οποία το κιβώτιο γλιστράει μόνο του. Σύρε την κορυφή και πάτα <b>Δοκιμή</b>.`,
      `Στο όριο: $w_x = T$<br>$mg\\,ημθ = μ\\,mg\\,συνθ \\Rightarrow εφθ = μ$<br>$θ = τοξεφ$(${fmt(mu,2)}) = ;`);}
  matNote();reset();
  return{
   probe:()=>({runs:LOG.slice()}),probeReset(){LOG=[];},
   pxm:()=>sc,
   frame(dt){if(run){step(dt*(S.slow?.35:1));values();if(!logged&&(t>1.2||status.startsWith('Έφτασε'))){logged=true;LOG.push({m:S.m,mu:S.mu,th:S.th,F:S.F,slid:Math.abs(s-s0)>.02,a:forces(v).a});}
      if(Math.abs(v)<1e-4&&Math.abs(forces(0).a)<1e-9){stuckT+=dt;}else stuckT=0;
      if(testing&&t>1.2){testing=false;run=false;const moved=Math.abs(s-s0)>.02;
        if(!moved)api.game.miss('Δεν κουνιέται!','Η στατική τριβή το κρατάει. Μεγάλωσε τη γωνία.',`Η οριακή γωνία ήταν ≈ ${fmt(thc,1)}°`);
        else if(S.th-thc<=2.0001)api.game.win(P(s,0).x,P(s,0).y,`εφ${S.th}° = ${fmt(Math.tan(S.th*Math.PI/180),2)} > μ`);
        else api.game.miss('Γλιστράει, αλλά…','Βρες μικρότερη γωνία που γλιστράει ακόμα.',`Η οριακή γωνία ήταν ≈ ${fmt(thc,1)}°`);
        setTimeout(()=>{if(api.isGame()&&!api.G.busy)reset();},1400);}
      if(!testing&&stuckT>1.5&&!api.isGame()){run=false;api.btn('play',UI.ico.play+' Συνέχεια');}}
     draw();api.tick()&&graph();},
   exMode(on){g=on?10:9.81;},exSetup(o){if(o.dist!=null)s0=o.dist;},
   act(a){if(a==='play'){if(api.isGame())return this.act('test');if(status.startsWith('Έφτασε'))reset();run=!run;api.btn('play',run?UI.ico.pause+' Παύση':UI.ico.play+' Συνέχεια');stuckT=0;}
     if(a==='reset')reset();if(a==='slow'){S.slow=!S.slow;api.btn('slow',null,S.slow);}
     if(a==='test'&&api.isGame()&&!api.G.busy&&!testing){reset();testing=true;run=true;api.btn('play',UI.ico.pause+' Δοκιμή');}},
   change(k,v2){if(k==='preset'){applyPreset(v2);return;}if(S.preset!==0&&['th','mu','F','phi'].includes(k))api.set('preset',0);if(k==='mu')matNote();if(!run)reset();else values();},
   mode(gm){['mu','F','phi','preset','m'].forEach(k=>api.disable(k,gm));if(!gm){api.set('preset',0);applyPreset(2);api.set('preset',2);}reset();},
   newRound,
   hit(p){if(run)return null;const top=P(L,0);if(Math.hypot(p.x-(top.x+28),p.y-top.y)<26)return'th';
     if(!api.isGame()){const C=P(s,.4);if(Math.hypot(p.x-C.x,p.y-C.y)<Math.max(26,sc*.6))return'blk';}return null;},
   cursor:k=>k==='th'?'ns-resize':'grab',
   drag(k,p){if(k==='th'){const ang=Math.atan2(gy-p.y,Math.max(1,p.x-28-bx))*180/Math.PI;api.set('th',clamp(Math.round(ang),5,60));if(S.preset)api.set('preset',0);reset();}
     if(k==='blk'){const th=S.th*Math.PI/180;const d=((p.x-bx)*Math.cos(th)+(gy-p.y)*Math.sin(th))/sc;s0=clamp(d,0,L);reset();}},
   tap(){api.tip();},
  };
 }});
