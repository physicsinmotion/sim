/* ============ Πλάγιες Κρούσεις (Γ΄) ============ */
reg({id:'oblique',cls:'c',isNew:true,title:'Πλάγιες Κρούσεις',sub:'Ορμή σε δύο διαστάσεις',game:true,
 secret:['px1','py1','K1','Q','v1','v2','th','fi'],
 desc:'Κρούσεις στο επίπεδο. Η ορμή διατηρείται ξεχωριστά στον άξονα $x$ και στον $y$. Δες τις γωνίες και τις συνιστώσες.',
 art(c,w,h,col){const y=h/2;c.lineWidth=2.5;c.fillStyle=col;c.beginPath();c.arc(w*.28,y,14,0,7);c.fill();c.fillStyle='#ffb547';c.beginPath();c.arc(w*.55,y-6,11,0,7);c.fill();
   const ar=(x1,y1,x2,y2,cc)=>{c.strokeStyle=cc;c.fillStyle=cc;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();const a=Math.atan2(y2-y1,x2-x1);c.beginPath();c.moveTo(x2+6*Math.cos(a),y2+6*Math.sin(a));c.lineTo(x2-4*Math.cos(a)+5*Math.sin(a),y2-4*Math.sin(a)-5*Math.cos(a));c.lineTo(x2-4*Math.cos(a)-5*Math.sin(a),y2-4*Math.sin(a)+5*Math.cos(a));c.fill();};
   ar(w*.55,y-6,w*.84,y-34,'#ffb547');ar(w*.28,y,w*.5,y+30,col);c.setLineDash([3,4]);c.strokeStyle='rgba(255,255,255,.4)';c.beginPath();c.moveTo(w*.08,y);c.lineTo(w*.3,y);c.stroke();c.setLineDash([]);},
 coach:'Διάλεξε ελαστική ή πλαστική κρούση, άλλαξε μάζες και γωνία και πάτα ▶. Δες πώς φεύγουν τα σώματα.',
 bar:`<button data-act="reset" title="Επαναφορά">${UI.ico.reset}</button>${UI.playBtn}<button data-act="slow" title="Αργή κίνηση">½×</button>`,
 state:{fm:1.5,fe:.9,ff:.15,fw:true,fp:false,fcm:false,sc:'el',m1:2,m2:2,u1:5,u2:3,ph:30,uv:true,pv:true,trail:true,slow:false,plot:'py'},
 panel:
  UI.sec('Είδος κρούσης','<div style="margin-bottom:14px">'+UI.seg('sc',[['el','Πλάγια'],['pl','Κάθετων'],['free','Ελεύθερο']],'el')+'</div><p class="note osec">Πλάγια (ελαστική): το σώμα 2 είναι ακίνητο και η ευθεία των κέντρων σχηματίζει γωνία $φ$ με τον άξονα $x$. Κάθετων (πλαστική): το 1 κινείται κατά $x$ και το 2 κατά $y$.</p>')+
  UI.sec('Ελεύθερο εργαστήριο','<div class="fbtns"><button data-act="fadd">＋ Μπάλα</button><button data-act="fdel">Διαγραφή</button><button data-act="fclr">Καθάρισμα</button></div><p class="note">Σύρε μια μπάλα για να τη μετακινήσεις. Σύρε το άσπρο σημάδι της για να της δώσεις ταχύτητα. Πάτα ▶ και δες τι γίνεται.</p>'+UI.range('fm','Μάζα επιλεγμένης μπάλας',.5,5,.5,1.5,'kg',1)+UI.range('fe','Ελαστικότητα $e$ (0 = πλαστική, 1 = ελαστική)',0,1,.05,.9,'',2)+UI.range('ff','Τριβή τραπεζιού',0,1,.05,.15,'',2)+UI.sw('fw','Τοιχώματα','#e8b46a',true)+UI.sw('fp','Τρύπες','#ff6b6b',false)+UI.sw('fcm','Κέντρο μάζας και ολική ορμή','#ffd400',false),'fsec')+
  UI.sec('Αποτελέσματα (όλο το σύστημα)',UI.res([['fN','Μπάλες'],['fpx','Ολική ορμή $p_x$'],['fpy','Ολική ορμή $p_y$'],['fK','Ολική κινητική $K$'],['fcmv','Ταχύτητα κέντρου μάζας']]),'fsec')+
  UI.sec('<span style="color:#5b8cff">●</span> Σώμα 1',UI.range('m1','Μάζα $m_1$',.5,5,.5,2,'kg',1)+UI.range('u1','Ταχύτητα $u_1$ (κατά $x$)',1,6,.5,5,'m/s',1),'osec')+
  UI.sec('<span style="color:#ff8f00">●</span> Σώμα 2',UI.range('m2','Μάζα $m_2$',.5,5,.5,2,'kg',1)+UI.range('u2','Ταχύτητα $u_2$ (κατά $y$)',1,5,.5,3,'m/s',1)+UI.range('ph','Γωνία κρούσης $φ$',-60,60,5,30,'°',0),'osec')+
  UI.sec('Εμφάνιση',UI.sw('uv','Ταχύτητες $u$','#00a86b',true)+UI.sw('pv','Ορμές $p$','#7c3aed',true)+UI.sw('trail','Ίχνος','#7c9cff',true))+
  UI.sec('Αποτελέσματα',UI.res([['px0','Ορμή πριν $p_x$'],['py0','Ορμή πριν $p_y$'],['px1','Ορμή μετά $p_x$'],['py1','Ορμή μετά $p_y$'],['K0','Κινητική πριν $K$'],['K1','Κινητική μετά $K$'],['Q','Απώλεια $Q$'],['v1','Ταχύτητα $u_1′$'],['v2','Ταχύτητα $u_2′$'],['th','Γωνία μεταξύ $u_1′$ και $u_2′$'],['fi','Κατεύθυνση συσσωματώματος $φ$']]),'osec')+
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
  function init(){if(S.sc==='free'){initFree();return;}if(S.sc==='el'){const D=R(S.m1)+R(S.m2);b1=body(-4.5,0,S.u1,0,S.m1);b2=body(0,D*Math.sin(S.ph*D2),0,0,S.m2);}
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
  function reset(){init();t=0;run=false;hit=false;done=false;thit=0;outcome=null;tr1=[];tr2=[];hist=[];showScene();playLab();if(free())fvals();else vals();}
  const move=(b,d)=>{b.x+=b.vx*d;b.y+=b.vy*d;};
  function collide(){const c=calc();b1.vx=c.v1[0];b1.vy=c.v1[1];b2.vx=c.v2[0];b2.vy=c.v2[1];hit=true;thit=t;
    const p=P(),k=K(),pl=S.sc==='pl',a1=Math.abs(ang(b1.vx,b1.vy)),a2=ang(b2.vx,b2.vy);outcome={p,k};
    RUNS.push({sc:S.sc,m1:S.m1,m2:S.m2,u1:S.u1,u2:S.u2,ph:S.ph,th:pl?0:Math.acos(clamp((b1.vx*b2.vx+b1.vy*b2.vy)/Math.max(1e-9,sp(b1.vx,b1.vy)*sp(b2.vx,b2.vy)),-1,1))/D2,fi:ang(b1.vx,b1.vy),px:p[0],py:p[1]});if(RUNS.length>40)RUNS.shift();
    hx=(b1.x+b2.x)/2;hy=(b1.y+b2.y)/2;SFX.play(pl?'thud':'clack');if(!pl)setTimeout(()=>SFX.play('clack'),55);api.shake&&api.shake();if(!V3off)FX.sparks(SX((b1.x+b2.x)/2),SY((b1.y+b2.y)/2));
    if(api.isGame()&&goal){const f=ang(b1.vx,b1.vy);
      if(Math.abs(f-45)<=.6)api.game.win(SX(b1.x),SY(b1.y),'Κατεύθυνση '+fmt(f,1)+'°');
      else{api.game.miss('Άστοχο!','Βγήκε φ = '+fmt(f,1)+'° αντί για 45°',goal.reveal);setTimeout(()=>{if(api.isGame()&&!api.G.busy)reset();},1700);}}
    else api.banner(pl?'Πλαστική κρούση':'Ελαστική κρούση',pl?'Χάθηκαν '+fmt(Math.max(0,K0()-k),2)+' J':'Η κινητική ενέργεια διατηρήθηκε',2400);}

  /* ======== ΕΛΕΥΘΕΡΟ ΕΡΓΑΣΤΗΡΙΟ (sandbox) ======== */
  const free=()=>S.sc==='free';
  const PAL=['#2f5bff','#ff8f00','#e53935','#00a86b','#7c3aed','#ffd400','#e84393','#12b5cb'];
  let FB=[],sel=0,fhist=[],fcnt=0,lastSnd=0,pocketed=0;
  const fball=(x,y,vx,vy,m)=>({x,y,vx,vy,m,r:R(m),col:PAL[(fcnt++)%PAL.length],tr:[],hold:false});
  function initFree(){fcnt=0;pocketed=0;FB=[fball(-4.5,0,6,0,1.5),fball(0,0,0,0,1.5),fball(.8,.5,0,0,1.5),fball(.8,-.5,0,0,1.5)];sel=0;fhist=[];api.set('fm',FB[0].m);}
  const vk=()=>sc*.3;
  const pockets=[[-6.5,3.7],[6.5,3.7],[-6.5,-3.7],[6.5,-3.7],[0,3.7],[0,-3.7]];
  function snd(k,speed){const n=performance.now();if(n-lastSnd<50||speed<.6)return;lastSnd=n;SFX.play(k);}
  function stepFree(dt){const n=Math.max(1,Math.ceil(dt/.004)),h=dt/n;
    for(let s2=0;s2<n;s2++){
      FB.forEach(b=>{if(b.hold)return;b.x+=b.vx*h;b.y+=b.vy*h;
        if(S.ff>0){const v=sp(b.vx,b.vy),a=S.ff*3*h;if(v<=a){b.vx=0;b.vy=0;}else{b.vx-=b.vx/v*a;b.vy-=b.vy/v*a;}}
        if(S.fw){const e=Math.max(.4,S.fe),lx=6.5-b.r,ly=3.7-b.r;
          if(b.x>lx){b.x=lx;if(b.vx>0){snd('tick',b.vx*3);b.vx=-b.vx*e;}}if(b.x<-lx){b.x=-lx;if(b.vx<0){snd('tick',-b.vx*3);b.vx=-b.vx*e;}}
          if(b.y>ly){b.y=ly;if(b.vy>0){snd('tick',b.vy*3);b.vy=-b.vy*e;}}if(b.y<-ly){b.y=-ly;if(b.vy<0){snd('tick',-b.vy*3);b.vy=-b.vy*e;}}}});
      for(let i=0;i<FB.length;i++)for(let j=i+1;j<FB.length;j++){const a=FB[i],b=FB[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),D=a.r+b.r;if(d>=D||d<1e-9)continue;
        const nx=dx/d,ny=dy/d,vn=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny,ia=a.hold?0:1/a.m,ib=b.hold?0:1/b.m,iw=ia+ib;if(iw<=0)continue;
        const ov=D-d;a.x-=nx*ov*ia/iw;a.y-=ny*ov*ia/iw;b.x+=nx*ov*ib/iw;b.y+=ny*ov*ib/iw;
        if(vn<0){const jn=-(1+S.fe)*vn/iw;a.vx-=jn*ia*nx;a.vy-=jn*ia*ny;b.vx+=jn*ib*nx;b.vy+=jn*ib*ny;
          const sev=-vn;snd(S.fe<.3?'thud':'clack',sev);if(sev>5&&api.shake)api.shake();}}
      if(S.fp||!S.fw){for(let i=FB.length-1;i>=0;i--){const b=FB[i];let gone=false;
        if(S.fp&&S.fw)gone=pockets.some(q=>Math.hypot(b.x-q[0],b.y-q[1])<.34);else if(!S.fw)gone=Math.abs(b.x)>9||Math.abs(b.y)>5.2;
        if(gone){FB.splice(i,1);pocketed++;if(sel>=FB.length)sel=Math.max(0,FB.length-1);SFX.play('pop');}}}}
    FB.forEach(b=>{b.tr.push([b.x,b.y]);if(b.tr.length>90)b.tr.shift();});}
  const FP=()=>FB.reduce((a,b)=>[a[0]+b.m*b.vx,a[1]+b.m*b.vy],[0,0]);
  const FK=()=>FB.reduce((a,b)=>a+.5*b.m*(b.vx*b.vx+b.vy*b.vy),0);
  const FM=()=>FB.reduce((a,b)=>a+b.m,0);
  function fvals(){const p=FP(),M=FM();api.out('fN',String(FB.length));api.out('fpx',fmt(p[0],2)+' kg·m/s');api.out('fpy',fmt(p[1],2)+' kg·m/s');api.out('fK',fmt(FK(),2)+' J');api.out('fcmv',M>0?fmt(sp(p[0],p[1])/M,2)+' m/s':'–');}
  function drawFree(c){
    if(S.trail)FB.forEach(b=>{if(b.tr.length<2)return;c.strokeStyle=b.col+'66';c.lineWidth=3;c.lineCap='round';c.beginPath();b.tr.forEach((q,i)=>i?c.lineTo(SX(q[0]),SY(q[1])):c.moveTo(SX(q[0]),SY(q[1])));c.stroke();});
    FB.forEach((b,i)=>{const x=SX(b.x),y=SY(b.y),r=b.r*sc;
      if(i===sel){c.save();c.strokeStyle='#fff';c.lineWidth=2.5;c.setLineDash([5,4]);c.beginPath();c.arc(x,y,r+7,0,7);c.stroke();c.restore();}
      ball3d(c,x,y,r,b.col,{num:b.m%1?b.m.toFixed(1):String(b.m)});});
    FB.forEach((b,i)=>{const x=SX(b.x),y=SY(b.y),v=sp(b.vx,b.vy);
      if(S.uv&&v>.05)arrow(c,x,y,b.vx*vk(),-b.vy*vk(),'#00ff9d','');
      if(S.pv&&v>.05){const k=sc*.05*b.m;arrow(c,x,y-b.r*sc-14,b.vx*k,-b.vy*k,'#b79bff','');}
      if(i===sel&&!api.isGame()){const hx=v>.05?x+b.vx*vk():x+b.r*sc+22,hy=v>.05?y-b.vy*vk():y;c.save();c.fillStyle='rgba(255,255,255,.95)';c.strokeStyle='#16204a';c.lineWidth=2;c.beginPath();c.arc(hx,hy,8,0,7);c.fill();c.stroke();c.restore();}});
    if(S.fcm&&FB.length){const M=FM(),p=FP();let gx=0,gy=0;FB.forEach(b=>{gx+=b.m*b.x/M;gy+=b.m*b.y/M;});const x=SX(gx),y=SY(gy);
      c.save();c.strokeStyle='#ffd400';c.lineWidth=3;c.beginPath();c.moveTo(x-9,y-9);c.lineTo(x+9,y+9);c.moveTo(x+9,y-9);c.lineTo(x-9,y+9);c.stroke();c.restore();
      arrow(c,x,y,p[0]*sc*.05,-p[1]*sc*.05,'#ffd400','$p$');}
    if(S.fp&&S.fw){c.save();c.strokeStyle='rgba(255,107,107,.9)';c.lineWidth=3;pockets.forEach(q=>{c.beginPath();c.arc(SX(q[0]),SY(q[1]),sc*.34,0,7);c.stroke();});c.restore();}
    const p=FP();api.hud([['μπάλες',String(FB.length)],['p_x',fmt(p[0],2)+' kg·m/s'],['p_y',fmt(p[1],2)+' kg·m/s'],['K',fmt(FK(),2)+' J']]);}
  function graphFree(){let lo=0,hi=1;fhist.forEach(h=>{for(let i=1;i<4;i++){lo=Math.min(lo,h[i]);hi=Math.max(hi,h[i]);}});const pad=Math.max(.5,(hi-lo)*.08);
    api.plot('plot',{xmax:Math.max(4,t),ymin:lo-pad,ymax:hi+pad,xl:'t (s)',yl:'ολική $p_x$, $p_y$, $K$',series:[{pts:fhist.map(h=>[h[0],h[1]]),col:'#7c9cff'},{pts:fhist.map(h=>[h[0],h[2]]),col:'#ffb547'},{pts:fhist.map(h=>[h[0],h[3]]),col:'#e8e3ff',dash:[6,4],w:2}]});}
  function showScene(){const f=free();document.querySelectorAll('#simView .osec').forEach(e=>e.style.display=f?'none':'');document.querySelectorAll('#simView .fsec').forEach(e=>e.style.display=f?'':'none');
    const pe=api.$('[data-plot-sel]');}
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
  let hx=0,hy=0;function puck(c,x,y,r,col,n,b){ball3d(c,x,y,r,col,{num:n});const v=b?sp(b.vx,b.vy):0;if(v>.3){c.save();c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2;c.lineCap='round';const a=Math.atan2(-b.vy,b.vx);for(let k=1;k<=3;k++){c.globalAlpha=.35/k;c.beginPath();c.moveTo(x-Math.cos(a)*(r+k*7),y-Math.sin(a)*(r+k*7)-r*.2);c.lineTo(x-Math.cos(a)*(r+k*7+8),y-Math.sin(a)*(r+k*7+8)-r*.2);c.stroke();}c.restore();}}
  const ku=()=>sc*.22,kp=()=>sc*.05;
  function hud(){const p=P();api.hud([['t',fmt(t,2)+' s'],['p_x',fmt(p[0],2)+' kg·m/s'],['p_y',fmt(p[1],2)+' kg·m/s']]);}
  function draw(){const W=api.W,H=api.H,c=ctx;cx=W/2;cy=(H-70)/2+8;sc=Math.max(20,Math.min(W*.94/13,(H-130)/7.4));
    const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#3a2a1c');bg.addColorStop(1,'#241810');c.fillStyle=bg;c.fillRect(0,0,W,H);
    woodBoard(c,SX(-6.9),SY(4.1),13.8*sc,8.2*sc,18);
    const fx=SX(-6.5),fy=SY(3.7),fw=13*sc,fh=7.4*sc,fg=c.createRadialGradient(cx,cy,10,cx,cy,fw*.6);fg.addColorStop(0,'#2fa36b');fg.addColorStop(1,'#16744a');
    c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=14;c.fillStyle=fg;c.beginPath();c.roundRect(fx,fy,fw,fh,10);c.fill();c.restore();
    c.save();c.beginPath();c.roundRect(fx,fy,fw,fh,10);c.clip();c.fillStyle='rgba(255,255,255,.03)';for(let k=0;k<260;k++){c.fillRect((k*97.3)%fw+fx,(k*53.7)%fh+fy,1.5,1.5);}c.restore();
    [[-6.5,3.7],[6.5,3.7],[-6.5,-3.7],[6.5,-3.7],[0,3.7],[0,-3.7]].forEach(([x,y])=>{c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.arc(SX(x),SY(y),sc*.22,0,7);c.fill();});
    c.strokeStyle='rgba(255,255,255,.14)';c.lineWidth=1;for(let x=-6;x<=6;x++){c.beginPath();c.moveTo(SX(x),SY(3.7));c.lineTo(SX(x),SY(-3.7));c.stroke();}for(let y=-3;y<=3;y++){c.beginPath();c.moveTo(SX(-6.5),SY(y));c.lineTo(SX(6.5),SY(y));c.stroke();}
    c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=1.5;c.setLineDash([4,5]);c.beginPath();c.moveTo(SX(-6.5),SY(0));c.lineTo(SX(6.5),SY(0));c.stroke();c.beginPath();c.moveTo(SX(0),SY(3.7));c.lineTo(SX(0),SY(-3.7));c.stroke();c.setLineDash([]);
    c.fillStyle='rgba(255,255,255,.75)';c.font='700 11px Inter,system-ui';c.textAlign='left';c.fillText('x',SX(6.5)-14,SY(0)-6);c.fillText('y',SX(0)+6,SY(3.7)+14);
    if(free()){drawFree(c);return;}
    if(S.trail){const tr=(arr,col)=>{if(arr.length<2)return;c.strokeStyle=col;c.lineWidth=3;c.lineCap='round';c.beginPath();arr.forEach((p,i)=>i?c.lineTo(SX(p[0]),SY(p[1])):c.moveTo(SX(p[0]),SY(p[1])));c.stroke();};tr(tr1,'rgba(91,140,255,.5)');tr(tr2,'rgba(255,143,0,.5)');}
    if(S.sc==='el'&&!hit){const ph=S.ph*D2,D=b1.r+b2.r;c.strokeStyle='rgba(229,57,53,.6)';c.setLineDash([5,5]);c.lineWidth=2;c.beginPath();c.moveTo(SX(b2.x-D*Math.cos(ph)-.6*Math.cos(ph)),SY(b2.y-D*Math.sin(ph)-.6*Math.sin(ph)));c.lineTo(SX(b2.x+.9*Math.cos(ph)),SY(b2.y+.9*Math.sin(ph)));c.stroke();c.setLineDash([]);}
    [[b1,'#2f5bff','1'],[b2,'#ff8f00','2']].forEach(([b,col,n])=>puck(c,SX(b.x),SY(b.y),b.r*sc,col,n,b));
    if(hit&&t-thit<.5){const q=(t-thit)/.5;c.save();c.strokeStyle='rgba(255,255,255,'+(.8*(1-q))+')';c.lineWidth=3*(1-q)+1;c.beginPath();c.arc(SX(hx),SY(hy),sc*(.3+q*1.4),0,7);c.stroke();c.restore();}
    const idle=t===0&&!hit;[[b1,S.m1,'1'],[b2,S.m2,'2']].forEach(([b,m,n])=>{if(idle)pill(c,SX(b.x),SY(b.y)+b.r*sc+16,'$m_'+n+'$ = '+fmt(m,1)+' kg','#fff','#16204a',11);else TX.draw(c,'$m_'+n+'$',SX(b.x),SY(b.y)+b.r*sc+12,15,'#fff','center');});
    const pr=hit?'′':'';
    [[b1,'1'],[b2,'2']].forEach(([b,n])=>{const x=SX(b.x),y=SY(b.y);
      if(S.uv&&sp(b.vx,b.vy)>.01)arrow(c,x,y,b.vx*ku(),-b.vy*ku(),'#00a86b','$u_'+n+pr+'$');
      if(S.pv&&sp(b.vx,b.vy)>.01){const k=kp()*b.m;arrow(c,x,y-b.r*sc-12,b.vx*k,-b.vy*k,'#7c3aed','$p_'+n+pr+'$',{off:-12});}});
    hud();}
  function graph(){if(free())return graphFree();const X=S.plot==='px',a=X?[1,2,3]:[4,5,6];let lo=0,hi=0;hist.forEach(h=>a.forEach(i=>{lo=Math.min(lo,h[i]);hi=Math.max(hi,h[i]);}));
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
   frame(dt){if(!api.W)return;if(run){const d=dt*(S.slow?.3:1);t+=d;if(free()){stepFree(Math.min(d,.05));fhist.push([t,FP()[0],FP()[1],FK()]);if(fhist.length>1600)fhist.shift();fvals();}else{advance(d);record();}}draw();if(api.tick())graph();},
   act(a){if(a==='play'){api.coachOff();if(done){reset();run=true;}else run=!run;playLab();}
     if(a==='fadd'&&free()){if(FB.length<8){const m=S.fm,b=fball(-5+Math.random()*10,-3+Math.random()*6,0,0,m);FB.push(b);sel=FB.length-1;SFX.play('pop');fvals();}else api.tip&&api.tip();}
     if(a==='fdel'&&free()&&FB.length){FB.splice(sel,1);sel=Math.max(0,Math.min(sel,FB.length-1));if(FB[sel])api.set('fm',FB[sel].m);fvals();}
     if(a==='fclr'&&free()){FB=[];sel=0;fvals();}
     if(a==='reset')reset();if(a==='slow'){S.slow=!S.slow;api.btn('slow',null,S.slow);}},
   change(k){if(k==='fm'){const b=FB[sel];if(b){b.m=S.fm;b.r=R(b.m);fvals();}return;}if(k==='_x'){reset();lock();return;}if(k==='sc')lock();if(['sc','m1','m2','u1','u2','ph'].includes(k))reset();},
   mode(g){['sc','m1','m2','u1','u2','ph'].forEach(k=>api.disable(k,g));
     if(!g){goal=null;api.set('sc','el');api.set('m1',2);api.set('m2',2);api.set('u1',5);api.set('u2',3);api.set('ph',30);lock();}reset();},
   newRound,
   pxm:()=>sc,
   hit(p){if(!free()||api.isGame())return null;const b=FB[sel];
     if(b){const x=SX(b.x),y=SY(b.y),v=sp(b.vx,b.vy),hx=v>.05?x+b.vx*vk():x+b.r*sc+22,hy=v>.05?y-b.vy*vk():y;if(Math.hypot(p.x-hx,p.y-hy)<18)return 'v'+sel;}
     for(let i=FB.length-1;i>=0;i--){const q=FB[i];if(Math.hypot(p.x-SX(q.x),p.y-SY(q.y))<Math.max(18,q.r*sc+4))return 'b'+i;}return null;},
   cursor:k=>k&&k[0]==='v'?'crosshair':'grab',
   down(k){const i=+k.slice(1);if(FB[i]){sel=i;api.set('fm',FB[i].m);if(k[0]==='b')FB[i].hold=true;}},
   drag(k,p){const i=+k.slice(1),b=FB[i];if(!b)return;
     if(k[0]==='b'){b.x=clamp((p.x-cx)/sc,-6.5+b.r,6.5-b.r);b.y=clamp(-(p.y-cy)/sc,-3.7+b.r,3.7-b.r);b.vx=0;b.vy=0;b.tr=[];fvals();}
     else{let vx=(p.x-SX(b.x))/vk(),vy=-(p.y-SY(b.y))/vk();const v=sp(vx,vy);if(v>10){vx*=10/v;vy*=10/v;}if(v<.25){vx=0;vy=0;}b.vx=vx;b.vy=vy;fvals();}},
   up(k){const b=FB[+k.slice(1)];if(b)b.hold=false;},
   tap(){api.tip();},
  };
 }});
