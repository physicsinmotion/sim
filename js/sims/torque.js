/* ============ Ροπή και Ισορροπία (Γ΄) ============ */
reg({id:'torque',cls:'c',isNew:true,title:'Ροπή και Ισορροπία',sub:'Στερεό σώμα: ράβδος σε στήριγμα',game:true,
 secret:['tl','tr','ts','I','al','N','st'],
 desc:'Ράβδος στηρίζεται σε ένα σημείο. Κρέμασε σώματα, βρες τις ροπές και δες πότε ισορροπεί.',
 art(c,w,h,col){const y=h/2;c.lineWidth=4;c.strokeStyle=col;c.fillStyle=col;c.save();c.translate(w/2,y);c.rotate(-.12);c.beginPath();c.moveTo(-w*.38,0);c.lineTo(w*.38,0);c.stroke();c.fillStyle='#ffb547';c.fillRect(-w*.3,6,18,18);c.fillRect(w*.2,6,12,12);c.restore();
   c.fillStyle=col;c.beginPath();c.moveTo(w/2,y+2);c.lineTo(w/2-14,y+34);c.lineTo(w/2+14,y+34);c.closePath();c.fill();},
 simple:['m1','a1','m2','a2'],simpleN:4,coach:'Θα ισορροπήσει η ράβδος; Μάντεψε, σύρε τα βάρη και πάτα «Άφησε».',
 bar:`<button data-act="reset" title="Επαναφορά">${UI.ico.reset}</button>${UI.playBtn}`,
 gameActs:'<button data-act="check">Έλεγχος</button>',
 state:{M:2,p:2,m1:3,a1:.5,m2:1.5,a2:3,arms:true,fv:true,paused:false},
 panel:
  UI.sec('Ράβδος (μήκος 4 m)',UI.range('M','Μάζα ράβδου $M$',0,6,.5,2,'kg',1)+UI.range('p','Θέση στηρίγματος (από το αριστερό άκρο)',.5,3.5,.25,2,'m',2)+'<p class="note">Η ράβδος είναι ομογενής: το βάρος της δρα στο μέσο της. Με $M$ = 0 θεωρείται αβαρής. Παίρνουμε $g$ = 10 m/s².</p>')+
  UI.sec('<span style="color:#5b8cff">●</span> Σώμα 1',UI.range('m1','Μάζα $m_1$',0,6,.5,3,'kg',1)+UI.range('a1','Θέση από το αριστερό άκρο',0,4,.25,.5,'m',2))+
  UI.sec('<span style="color:#ff8f00">●</span> Σώμα 2',UI.range('m2','Μάζα $m_2$',0,6,.5,1.5,'kg',1)+UI.range('a2','Θέση από το αριστερό άκρο',0,4,.25,3,'m',2))+
  UI.sec('Εμφάνιση',UI.sw('arms','Μοχλοβραχίονες $d$','#e53935',true)+UI.sw('fv','Βάρη $w = mg$','#7c3aed',true))+
  UI.sec('Ροπές ως προς το στήριγμα',UI.res([['tl','Αριστερόστροφες ροπές'],['tr','Δεξιόστροφες ροπές'],['ts','Συνολική ροπή $Στ$'],['N','Δύναμη στηρίγματος $N$'],['I','Ροπή αδράνειας $I$ ως προς το στήριγμα'],['al','Αρχική γωνιακή επιτάχυνση $α_{γων}$'],['st','Η ράβδος']]))+
  UI.theory('Ροπή δύναμης ως προς σημείο: $τ = F \\cdot d$, όπου $d$ ο μοχλοβραχίονας (κάθετη απόσταση από τον φορέα της δύναμης).<br>Ισορροπία στερεού: $ΣF = 0$ και $Στ = 0$ (ως προς οποιοδήποτε σημείο).<br>Δεξιόστροφες ροπές = αριστερόστροφες ροπές.<br>Το βάρος ομογενούς ράβδου δρα στο μέσο της.<br>Δύναμη στηρίγματος: $N = (M + m_1 + m_2) g$.<br>Αν $Στ \\neq 0$, η ράβδος στρέφεται με $α_{γων} = \\frac{Στ}{I}$.'),
 build(api){
  const {S,ctx}=api,L=4,g=10,TM=.35;
  let th=0,om=0,go=false,hold=true,target=null,tt=0;
  const arm=(a)=>a-S.p,rodArm=()=>L/2-S.p;
  const tauR=()=>g*(S.M*rodArm()+S.m1*arm(S.a1)+S.m2*arm(S.a2));/* δεξιόστροφη θετική */
  const Itot=()=>S.M*L*L/12+S.M*rodArm()**2+S.m1*arm(S.a1)**2+S.m2*arm(S.a2)**2;
  function sums(){let l=0,r=0;[[S.M,rodArm()],[S.m1,arm(S.a1)],[S.m2,arm(S.a2)]].forEach(([m,d])=>{const t=m*g*d;if(t>0)r+=t;else l-=t;});return{l,r};}
  function vals(){const s=sums(),tau=tauR(),I=Itot();
    api.out('tl',fmt(s.l,1)+' N·m');api.out('tr',fmt(s.r,1)+' N·m');
    api.out('ts',Math.abs(tau)<1e-6?'0 N·m':fmt(Math.abs(tau),1)+' N·m '+(tau>0?'(δεξιόστροφη)':'(αριστερόστροφη)'));
    api.out('N',fmt((S.M+S.m1+S.m2)*g,0)+' N');api.out('I',fmt(I,2)+' kg·m²');
    api.out('al',I>1e-9?fmt(Math.abs(tau)/I,2)+' rad/s²':'–');
    api.out('st',Math.abs(tau)<1e-6?'Ισορροπεί':tau>0?'Γέρνει δεξιά':'Γέρνει αριστερά');}
  function playLab(){api.btn('play',go?UI.ico.pause+' Παύση':UI.ico.play+' Άφησε');}
  function reset(){th=0;om=0;go=false;hold=true;tt=0;playLab();vals();}
  const lay=()=>{const W=api.W,H=api.H;const sc=Math.min(W*.8/4.3,(H-150)/3.1);return{W,H,sc,cx:W/2,cy:H*.4};};
  let ck=0;function step(dt){if(!go)return;ck-=dt;if(ck<=0&&Math.abs(om)>.12){SFX.play('creak');ck=.55;}const I=Itot();const al=I>1e-9?g*Math.cos(th)*(S.M*rodArm()+S.m1*arm(S.a1)+S.m2*arm(S.a2))/I:0;
    om+=(al-.8*om)*dt;th+=om*dt;tt+=dt;if(Math.abs(th)>=TM){th=Math.sign(th)*TM;if(Math.abs(om)>.05){SFX.play('bonk');api.shake&&api.shake();}om=0;}if(Math.abs(tauR())<1e-6){if(th!==0||Math.abs(om)>1e-3)SFX.play('ding');th=0;om=0;}}
  function draw(){const l=lay(),c=ctx,{W,H,sc,cx,cy}=l;
    const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#27324f');bg.addColorStop(1,'#3b4a73');c.fillStyle=bg;c.fillRect(0,0,W,H);
    c.strokeStyle='rgba(255,255,255,.05)';c.lineWidth=1;for(let y=0;y<cy+1.9*sc;y+=28){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();for(let x=((y/28|0)%2)*30;x<W;x+=60){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+28);c.stroke();}}
    const fy=cy+1.9*sc,fg=c.createLinearGradient(0,fy,0,H);fg.addColorStop(0,'#b98a55');fg.addColorStop(1,'#7a5530');c.fillStyle=fg;c.fillRect(0,fy,W,H-fy);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,fy,W,4);
    c.strokeStyle='rgba(60,35,12,.35)';c.lineWidth=1;for(let x=0;x<W;x+=70){c.beginPath();c.moveTo(x,fy);c.lineTo(x-20,H);c.stroke();}
    const px=cx,py=cy,cs=Math.cos(th),sn=Math.sin(th);const pos=a=>[px+(a-S.p)*sc*cs,py+(a-S.p)*sc*sn];
    // στήριγμα
    shadowE(c,px+.1*sc,cy+1.9*sc+3,.42*sc,.07*sc,.35);
    {const g2=c.createLinearGradient(px-.28*sc,0,px+.28*sc,0);g2.addColorStop(0,'#8c97b8');g2.addColorStop(.45,'#e4e9f7');g2.addColorStop(1,'#5b6795');c.fillStyle=g2;c.strokeStyle='#16204a';c.lineWidth=2.5;c.beginPath();c.moveTo(px,py+3);c.lineTo(px-.28*sc,cy+1.9*sc);c.lineTo(px+.28*sc,cy+1.9*sc);c.closePath();c.fill();c.stroke();}
    // ράβδος
    const p0=pos(0),p1=pos(L);c.save();c.translate(p0[0],p0[1]);c.rotate(th);{const rh=Math.max(10,.15*sc);c.save();c.shadowColor='rgba(0,0,0,.4)';c.shadowBlur=8;c.shadowOffsetY=5;woodBoard(c,-.05*sc,-rh/2,L*sc+.1*sc,rh,4);c.restore();}c.restore();c.lineCap='round';
    for(let i=0;i<=8;i++){const q=pos(i*.5),big=i%2===0;c.strokeStyle='rgba(22,32,74,.55)';c.lineWidth=1.5;c.beginPath();c.moveTo(q[0]-sn*(big?-.09:-.06)*sc,q[1]+cs*(big?-.09:-.06)*sc);c.lineTo(q[0]-sn*(big?-.2:-.12)*sc,q[1]+cs*(big?-.2:-.12)*sc);c.stroke();}
    c.fillStyle='#ffb547';c.strokeStyle='#16204a';c.lineWidth=3;c.beginPath();c.arc(px,py,.1*sc,0,7);c.fill();c.stroke();
    // σώματα
    const blk=(a,m,col,n)=>{if(m<=0)return;const q=pos(a),s=(.22+.07*m)*sc,len=.5*sc;c.strokeStyle='#16204a';c.lineWidth=2;c.beginPath();c.moveTo(q[0],q[1]);c.lineTo(q[0],q[1]+len);c.stroke();
      shadowE(c,q[0]+3,cy+1.9*sc-2,s*.6,s*.12,.3);metalRect(c,q[0]-s/2,q[1]+len,s,s,col,6);c.strokeStyle='#e8ecf7';c.lineWidth=3;c.beginPath();c.arc(q[0],q[1]+len-3,4,0,7);c.stroke();c.fillStyle='#fff';c.font='800 '+Math.round(Math.min(15,s*.5))+'px Inter,system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('m'+(n==='1'?'₁':'₂'),q[0],q[1]+len+s/2);
      if(S.fv){const k=.025*sc;arrow(c,q[0],q[1]+len+s,0,Math.max(10,m*g*k),'#7c3aed','$w_'+n+'$');}};
    blk(S.a1,S.m1,'#3d5cff','1');blk(S.a2,S.m2,'#ff8f00','2');
    if(S.M>0){const q=pos(L/2);if(S.fv)arrow(c,q[0],q[1]+.12*sc,0,Math.max(10,S.M*g*.025*sc),'#7c3aed','$w_ρ$');}
    // μοχλοβραχίονες
    if(S.arms&&Math.abs(th)<.02){const y=py-.95*sc;c.setLineDash([4,4]);c.lineWidth=2;[[S.a1,S.m1,'#3d5cff','1'],[S.a2,S.m2,'#ff8f00','2']].forEach(([a,m,col,n])=>{if(m<=0)return;const x=px+(a-S.p)*sc;if(Math.abs(a-S.p)<.01)return;
        c.strokeStyle=col;c.beginPath();c.moveTo(px,y);c.lineTo(x,y);c.stroke();c.beginPath();c.moveTo(x,y);c.lineTo(x,py-.1*sc);c.stroke();pill(c,(px+x)/2,y-14,'$d_'+n+'$ = '+fmt(Math.abs(a-S.p),2)+' m','#fff','#16204a',11);});
      if(S.M>0&&Math.abs(rodArm())>.01){const x=px+rodArm()*sc,y2=py-1.45*sc;c.strokeStyle='#7c3aed';c.beginPath();c.moveTo(px,y2);c.lineTo(x,y2);c.stroke();c.beginPath();c.moveTo(x,y2);c.lineTo(x,py-.1*sc);c.stroke();pill(c,(px+x)/2,y2-14,'$d_ρ$ = '+fmt(Math.abs(rodArm()),2)+' m','#fff','#16204a',11);}
      c.setLineDash([]);}
    api.hud([['θ',fmt(th/Math.PI*180,1)+'°'],['Στ',api.hideAns?'?':fmt(Math.abs(tauR()),1)+' N·m'],['N',api.hideAns?'?':fmt((S.M+S.m1+S.m2)*g,0)+' N']]);}
  const sc2a=x=>{const l=lay();return(x-l.cx)/l.sc+S.p;};
  function newRound(){const typeA=api.G.level<3,list=[];
    for(const M of[0,1,2,3,4])for(const p of[1,1.5,2,2.5,3])for(const m1 of[1,2,3,4,5])for(const a1 of[.5,1,1.5,2,2.5,3,3.5])for(const m2 of[1,1.5,2,3,4,5]){
      const num=-(M*(2-p)+m1*(a1-p));
      if(typeA){const a2=p+num/m2;if(a2>=.25&&a2<=3.75&&Math.abs(a2*4-Math.round(a2*4))<1e-9&&Math.abs(a2-p)>.2)list.push({M,p,m1,a1,m2,a2});}
      else{const a2=[0,.5,1,1.5,2,2.5,3,3.5,4][(a1*2+3)%9];if(Math.abs(a2-p)<.2)continue;const m=num/(a2-p);if(m>=.5&&m<=6&&Math.abs(m*2-Math.round(m*2))<1e-9&&m!==m2)list.push({M,p,m1,a1,m2:m,a2,mm:1});}}
    const c=list[Math.random()*list.length|0];api.hideAns=true;
    ['M','p','m1','a1','m2','a2'].forEach(k=>api.disable(k,true));api.set('M',c.M);api.set('p',c.p);api.set('m1',c.m1);api.set('a1',c.a1);api.set('arms',false);
    if(typeA){api.set('m2',c.m2);api.set('a2',c.a2<2?3:1);api.disable('a2',false);target={k:'a2',v:c.a2};
      reset();api.game.goal('Ρύθμισε τη <b>θέση του σώματος 2</b> ώστε η ράβδος να ισορροπεί. Πάτα <b>Έλεγχος</b>.','Ισορροπία: δεξιόστροφες ροπές = αριστερόστροφες. $m_2 g d_2 = \\ldots$ (μην ξεχάσεις το βάρος της ράβδου, αν $M > 0$).');}
    else{api.set('a2',c.a2);api.set('m2',c.m2===3?2:3);api.disable('m2',false);target={k:'m2',v:c.m2};
      reset();api.game.goal('Ρύθμισε τη <b>μάζα $m_2$</b> ώστε η ράβδος να ισορροπεί. Πάτα <b>Έλεγχος</b>.','Ισορροπία: δεξιόστροφες ροπές = αριστερόστροφες.');}}
  vals();playLab();
  return{
   probe:()=>({th,go,target}),
   pxm:()=>lay().sc,
   frame(dt){if(!api.W)return;step(dt);draw();},
   act(a){if(a==='reset'){reset();return;}
     if(a==='play'){api.coachOff();if(!go&&Math.abs(th)>=TM-1e-6){th=0;om=0;}go=!go;playLab();}
     if(a==='check'&&api.isGame()&&!api.G.busy&&target){const ok=Math.abs(S[target.k]-target.v)<.02;api.hideAns=false;vals();go=true;playLab();const l=lay();
       if(ok)api.game.win(l.cx,l.cy,'Ισορροπεί: οι ροπές είναι ίσες');else api.game.miss('Δεν ισορροπεί',Math.abs(tauR())<1e-6?'':'Στ = '+fmt(Math.abs(tauR()),1)+' N·m, γέρνει '+(tauR()>0?'δεξιά':'αριστερά'),target.k==='a2'?'Σωστό: $d_2$ = '+fmt(Math.abs(target.v-S.p),2)+' m δεξιά/αριστερά του στηρίγματος (θέση '+fmt(target.v,2)+' m)':'Σωστό: $m_2$ = '+fmt(target.v,1)+' kg');}},
   change(k){if(k==='_x'){reset();return;}if(['M','p','m1','a1','m2','a2'].includes(k)){reset();}else vals();},
   mode(gm){api.hideAns=gm;['M','p','m1','a1','m2','a2'].forEach(k=>api.disable(k,gm));if(!gm){target=null;api.set('M',2);api.set('p',2);api.set('m1',3);api.set('a1',.5);api.set('m2',1.5);api.set('a2',3);api.set('arms',true);}reset();},
   newRound,
   hit(p){const l=lay();if(go||(api.hideAns&&!api.isGame()))return null;
     for(const [k,a,m] of[['a1',S.a1,S.m1],['a2',S.a2,S.m2]]){if(m<=0)continue;const h=(.22+.07*m)*l.sc/2,x=l.cx+(a-S.p)*l.sc,y=l.cy+.5*l.sc+h;if(Math.abs(p.x-x)<h+10&&Math.abs(p.y-y)<h+16)return k;}return null;},
   cursor:()=>'ew-resize',down(){},
   drag(k,p){if(api.isGame()&&!(target&&target.k===k))return;api.set(k,clamp(Math.round(sc2a(p.x)*4)/4,0,4));reset();},
   up(){},tap(){api.tip();},
  };
 }});
