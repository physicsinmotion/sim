/* ============ Συμβολή Κυμάτων ============ */
reg({id:'interference',cls:'c',isNew:true,title:'Συμβολή Κυμάτων',sub:'Σύμφωνες πηγές',game:true,
 secret:['dr','n','ap','st','nc','nd','v'],
 desc:'Δύο πηγές στην επιφάνεια νερού. Βρες πού τα κύματα ενισχύονται και πού σβήνουν.',
 art(c,w,h,col){const y=h/2,x1=w*.32,x2=w*.68;c.lineWidth=2;for(let r=14;r<=62;r+=16){c.globalAlpha=.9-r/90;c.beginPath();c.arc(x1,y,r,0,7);c.stroke();c.beginPath();c.arc(x2,y,r,0,7);c.stroke();}
   c.globalAlpha=1;c.fillStyle=col;c.beginPath();c.arc(x1,y,6,0,7);c.arc(x2,y,6,0,7);c.fill();c.globalAlpha=.55;c.setLineDash([4,5]);c.beginPath();c.moveTo(w/2,8);c.lineTo(w/2,h-8);c.stroke();c.setLineDash([]);c.globalAlpha=1;},
 coach:'Σύρε το σημείο P στο νερό και δες το πλάτος του. Τράβα τις πηγές για να τις πλησιάσεις ή να τις απομακρύνεις.',
 bar:`<button data-act="pause" title="Παύση">${UI.ico.pause}</button><button data-act="slow" title="Αργή κίνηση">½×</button>`,
 gameActs:'<button data-act="check">Έλεγχος</button>',
 state:{lam:2,f:1,d:6,hyp:true,rays:true,slow:false,paused:false},
 panel:
  UI.sec('Πηγές',UI.range('lam','Μήκος κύματος $λ$',1,4,.1,2,'cm',1)+UI.range('f','Συχνότητα $f$',.5,3,.1,1,'Hz',1)+UI.range('d','Απόσταση πηγών $d$',2,12,.5,6,'cm',1)+'<p class="note">Οι δύο πηγές έχουν ίδια συχνότητα, ίδιο πλάτος $A$ και ταλαντώνονται σε φάση.</p>')+
  UI.sec('Εμφάνιση',UI.sw('hyp','Γραμμές ενίσχυσης και απόσβεσης','#ffe14d',true)+UI.sw('rays','Αποστάσεις $r_1$, $r_2$','#36e2c4',true))+
  UI.sec('Σημείο P',UI.res([['r1','Απόσταση $r_1$ από την $S_1$'],['r2','Απόσταση $r_2$ από την $S_2$'],['dr','Διαφορά $Δr = |r_1 - r_2|$'],['n','Λόγος $\\frac{Δr}{λ}$'],['ap','Πλάτος $\\frac{A_P}{A}$'],['st','Συμβολή στο P']]))+
  UI.sec('Κύμα και πηγές',UI.res([['v','Ταχύτητα $υ = λ f$'],['nc','Σημεία ενίσχυσης στο $S_1S_2$'],['nd','Σημεία απόσβεσης στο $S_1S_2$']]))+
  UI.plot('plot','Ταλάντωση του P',null,'')+
  UI.theory('Σύμφωνες πηγές: ίδια $f$, ίδιο πλάτος $A$, ίδια φάση. Στο σημείο P: $Δr = |r_1 - r_2|$.<br>Ενίσχυση: $Δr = Nλ$ με $N = 0, 1, 2, \\ldots$ και πλάτος $2A$.<br>Απόσβεση: $Δr = (2N + 1)\\frac{λ}{2}$ και πλάτος $0$.<br>Γενικά: $A_P = 2A \\left| συν\\frac{πΔr}{λ} \\right|$.<br>Τα σημεία με σταθερό $Δr$ ανήκουν σε υπερβολή με εστίες τις πηγές. Ταχύτητα: $υ = λ f$.'),
 build(api){
  const {S,ctx}=api;
  let t=0,P={x:5,y:4},LOG=[],pendP=null,G=null,target=null,drag=null;
  const lay=()=>{const W=api.W,H=api.H,sc=Math.min(W/30,H/16);return{W,H,sc,cx:W/2,cy:H/2+8};};
  const dists=()=>{const h=S.d/2,r1=Math.hypot(P.x+h,P.y),r2=Math.hypot(P.x-h,P.y);return{r1,r2,dr:Math.abs(r1-r2),n:Math.abs(r1-r2)/S.lam};};
  const kind=n=>{const m=n*2,r=Math.round(m);if(Math.abs(m-r)<.1)return r%2===0?'Ενίσχυση':'Απόσβεση';return'Ενδιάμεση';};
  const lines=()=>{let nc=1,nd=0;for(let N=1;N*S.lam<S.d-1e-9;N++)nc+=2;for(let m=0;(m+.5)*S.lam<S.d-1e-9;m++)nd+=2;return{nc,nd};};
  function vals(log){const q=dists(),ap=2*Math.abs(Math.cos(Math.PI*q.n)),L=lines();
    api.out('r1',fmt(q.r1,1)+' cm');api.out('r2',fmt(q.r2,1)+' cm');api.out('dr',fmt(q.dr,2)+' cm');api.out('n',fmt(q.n,2));api.out('ap',fmt(ap,2));api.out('st',kind(q.n));
    api.out('v',fmt(S.lam*S.f,1)+' cm/s');api.out('nc',String(L.nc));api.out('nd',String(L.nd));
    if(log){LOG.push({lam:S.lam,f:S.f,d:S.d,r1:q.r1,r2:q.r2,dr:q.dr,n:q.n,ap,kind:kind(q.n)});if(LOG.length>300)LOG.shift();}}
  function clampP(){const l=lay(),hw=l.W/2/l.sc-.6,hh=l.H/2/l.sc-.9;P.x=clamp(P.x,-hw,hw);P.y=clamp(P.y,-hh,hh);}
  function placeP(r1,r2){const d=S.d;if(r1+r2<d||Math.abs(r1-r2)>d)return;const x=(r1*r1-r2*r2)/(2*d),yy=r1*r1-(x+d/2)*(x+d/2);P.x=x;P.y=Math.sqrt(Math.max(0,yy));}
  /* πεδίο: precompute cos και sin του k·r ώστε κάθε καρέ να έχει μόνο πολλαπλασιασμούς */
  function grid(){const l=lay(),cell=3,key=[l.W,l.H,S.lam,S.d].join('|');if(G&&G.key===key)return G;
    const gw=Math.ceil(l.W/cell),gh=Math.ceil(l.H/cell),C=new Float32Array(gw*gh),N=new Float32Array(gw*gh),k=2*Math.PI/S.lam,h=S.d/2;
    for(let j=0;j<gh;j++){const y=(l.cy-(j*cell+cell/2))/l.sc;for(let i=0;i<gw;i++){const x=(i*cell+cell/2-l.cx)/l.sc,a=k*Math.hypot(x+h,y),b=k*Math.hypot(x-h,y);C[j*gw+i]=Math.cos(a)+Math.cos(b);N[j*gw+i]=Math.sin(a)+Math.sin(b);}}
    const off=document.createElement('canvas');off.width=gw;off.height=gh;G={key,gw,gh,cell,C,N,off,octx:off.getContext('2d'),img:null};G.img=G.octx.createImageData(gw,gh);return G;}
  const TROUGH=[7,40,116],MID=[52,146,232],CREST=[226,247,255];
  function field(){const g=grid(),w=2*Math.PI*S.f*t,s=Math.sin(w),c=Math.cos(w),d=g.img.data;
    for(let q=0,p=0;q<g.C.length;q++,p+=4){const v=(s*g.C[q]-c*g.N[q])*.5,u=v<0?-v:v;let r,gg,b;
      if(v<0){r=MID[0]+(TROUGH[0]-MID[0])*u;gg=MID[1]+(TROUGH[1]-MID[1])*u;b=MID[2]+(TROUGH[2]-MID[2])*u;}else{r=MID[0]+(CREST[0]-MID[0])*u;gg=MID[1]+(CREST[1]-MID[1])*u;b=MID[2]+(CREST[2]-MID[2])*u;}
      d[p]=r;d[p+1]=gg;d[p+2]=b;d[p+3]=255;}
    g.octx.putImageData(g.img,0,0);const l=lay();ctx.imageSmoothingEnabled=true;ctx.drawImage(g.off,0,0,g.gw*g.cell,g.gh*g.cell);}
  function hyper(delta,col,dash){const l=lay(),c=S.d/2;ctx.strokeStyle=col;ctx.lineWidth=2.2;ctx.setLineDash(dash);
    if(delta<1e-9){ctx.beginPath();ctx.moveTo(l.cx,0);ctx.lineTo(l.cx,l.H);ctx.stroke();ctx.setLineDash([]);return;}
    const a=delta/2,b=Math.sqrt(Math.max(0,c*c-a*a));
    for(const sg of[-1,1]){ctx.beginPath();for(let s=-3.4;s<=3.4;s+=.06){const x=sg*a*Math.cosh(s),y=b*Math.sinh(s),X=l.cx+x*l.sc,Y=l.cy-y*l.sc;s<-3.39?ctx.moveTo(X,Y):ctx.lineTo(X,Y);}ctx.stroke();}ctx.setLineDash([]);}
  function draw(){const l=lay(),c=ctx,h=S.d/2,X=x=>l.cx+x*l.sc,Y=y=>l.cy-y*l.sc;field();
    if(S.hyp){for(let m=0;(m+.5)*S.lam<S.d-1e-9;m++)hyper((m+.5)*S.lam,'rgba(255,111,168,.95)',[7,6]);for(let N=0;N*S.lam<S.d-1e-9;N++)hyper(N*S.lam,'rgba(255,225,80,.95)',[]);}
    const q=dists();
    if(S.rays){c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=2;c.beginPath();c.moveTo(X(-h),Y(0));c.lineTo(X(P.x),Y(P.y));c.moveTo(X(h),Y(0));c.lineTo(X(P.x),Y(P.y));c.stroke();
      pill(c,(X(-h)+X(P.x))/2,(Y(0)+Y(P.y))/2-12,`$r_1$ = ${fmt(q.r1,1)} cm`,'#fff','#16204a',11);pill(c,(X(h)+X(P.x))/2,(Y(0)+Y(P.y))/2+12,`$r_2$ = ${fmt(q.r2,1)} cm`,'#fff','#16204a',11);}
    for(const sx of[-h,h]){c.fillStyle='#ff8f00';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(X(sx),Y(0),10,0,7);c.fill();c.stroke();}
    pill(c,X(-h),Y(0)+26,'$S_1$','#16204a','#fff',12);pill(c,X(h),Y(0)+26,'$S_2$','#16204a','#fff',12);
    const w=2*Math.PI*S.f*t,k=2*Math.PI/S.lam,u=Math.sin(w-k*q.r1)+Math.sin(w-k*q.r2);
    c.fillStyle='#ff2d6f';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(X(P.x),Y(P.y)-u*3,9,0,7);c.fill();c.stroke();
    pill(c,X(P.x),Y(P.y)-u*3-22,'$P$','#16204a','#fff',12);
    if(S.hyp){c.font='700 11px Inter,system-ui';c.textBaseline='middle';c.textAlign='right';c.fillStyle='#fff';c.fillText('ενίσχυση',l.W-14,l.H*0+84);c.fillStyle='rgba(255,225,80,1)';c.fillRect(l.W-80,78,22,4);
      c.fillStyle='#fff';c.fillText('απόσβεση',l.W-14,102);c.fillStyle='rgba(255,111,168,1)';c.fillRect(l.W-80,96,6,4);c.fillRect(l.W-72,96,6,4);c.fillRect(l.W-64,96,6,4);}
    api.hud([['r_1',fmt(q.r1,1)+' cm'],['r_2',fmt(q.r2,1)+' cm'],['Δr',api.hideAns?'?':fmt(q.dr,2)+' cm']]);}
  function graph(){const q=dists(),T=1/S.f,k=2*Math.PI/S.lam,w=2*Math.PI*S.f,te=3*T,y1=[],y2=[],ys=[];
    for(let i=0;i<=120;i++){const tt=te*i/120,a=Math.sin(w*tt-k*q.r1),b=Math.sin(w*tt-k*q.r2);y1.push([tt,a]);y2.push([tt,b]);ys.push([tt,a+b]);}
    const tm=t%te,cur=Math.sin(w*tm-k*q.r1)+Math.sin(w*tm-k*q.r2);
    api.plot('plot',{xmax:te,ymin:-2.2,ymax:2.2,xl:'t (s)',yl:'y (cm)',series:[{pts:y1,col:'#36e2c4',w:1.6},{pts:y2,col:'#ffb547',w:1.6},{pts:ys,col:'#e8e3ff',w:2.8},{pts:[[tm,cur]],col:'#ff2d6f',dot:1}]});}
  function newRound(){const lv=api.G.level,lams=[1.5,2,2.5,3];api.set('lam',lams[Math.random()*4|0]);api.set('d',[5,6,7,8,9,10][Math.random()*6|0]);api.set('f',1);api.set('hyp',false);api.set('rays',true);
    P.x=(Math.random()<.5?-1:1)*(1+Math.random()*3);P.y=2.5+Math.random()*3;clampP();G=null;
    if(lv<3)target={type:'node'};else{const opts=[1,2,3].filter(N=>N*S.lam<S.d-.4);target={type:'N',N:opts[Math.random()*opts.length|0]||1};}
    vals();
    if(target.type==='node')api.game.goal('Σύρε το σημείο <b>$P$</b> σε ένα σημείο <b>απόσβεσης</b>, όπου το νερό μένει ακίνητο. Πάτα <b>Έλεγχος</b>.','Στην απόσβεση $Δr = (2N + 1)\\frac{λ}{2}$: το $Δr$ είναι περιττό πολλαπλάσιο του $\\frac{λ}{2}$. Δες τις αποστάσεις $r_1$ και $r_2$.');
    else api.game.goal(`Σύρε το $P$ σε σημείο <b>ενίσχυσης</b> με $Δr = ${target.N}λ$ = <b>${fmt(target.N*S.lam,1)} cm</b>. Πάτα <b>Έλεγχος</b>.`,'Βρες σημείο όπου η διαφορά $|r_1 - r_2|$ είναι ακριβώς αυτή. Σύρε το $P$ μέχρι να την πετύχεις (±0,1 cm).');}
  vals();
  return{
   probe:()=>({log:LOG.slice(),P:{x:P.x,y:P.y},target}),probeReset(){LOG=[];},
   frame(dt){if(!api.W)return;if(!S.paused)t+=dt*(S.slow?.25:1);clampP();draw();api.tick()&&graph();},
   exSetup(o){if(o.P)pendP=o.P;},exMode(on){if(!on){pendP=null;}},
   act(a){if(a==='reset'){t=0;P={x:5,y:4};pendP=null;vals();return;}
     if(a==='pause'){S.paused=!S.paused;api.btn('pause',null,S.paused);}if(a==='slow'){S.slow=!S.slow;api.btn('slow',null,S.slow);}
     if(a==='check'&&api.isGame()&&!api.G.busy&&target){const q=dists(),l=lay(),px=l.cx+P.x*l.sc,py=l.cy-P.y*l.sc;let ok,msg,sub;
       if(target.type==='node'){const m=Math.round(q.n-.5)+.5,dev=Math.abs(q.n-m);ok=dev<.06;msg=`$Δr$ = ${fmt(q.dr,2)} cm = ${fmt(q.n,2)}λ`;sub=`Χρειάζεται $Δr$ = ${fmt(m*S.lam,2)} cm ή άλλο περιττό πολλαπλάσιο του λ/2.`;}
       else{ok=Math.abs(q.n-target.N)<.05;msg=`$Δr$ = ${fmt(q.dr,2)} cm = ${fmt(q.n,2)}λ`;sub=`Ζητούσαμε $Δr$ = ${target.N}λ = ${fmt(target.N*S.lam,1)} cm.`;}
       if(ok)api.game.win(px,py,msg);else api.game.miss(target.type==='node'?'Δεν είναι απόσβεση':'Δεν είναι εκεί',msg,sub);}},
   change(k){if(k==='_x'){if(pendP){placeP(pendP[0],pendP[1]);pendP=null;}G=null;vals();return;}
     if(['lam','d'].includes(k))G=null;vals(true);},
   mode(g){['lam','f','d'].forEach(k=>api.disable(k,g));if(!g){target=null;api.set('lam',2);api.set('d',6);api.set('f',1);api.set('hyp',true);P={x:5,y:4};G=null;vals();}},
   newRound,
   hit(p){const l=lay(),h=S.d/2,px=l.cx+P.x*l.sc,py=l.cy-P.y*l.sc;
     if(Math.hypot(p.x-px,p.y-py)<30)return'P';
     if(!api.isGame()){for(const sx of[-h,h])if(Math.hypot(p.x-(l.cx+sx*l.sc),p.y-l.cy)<26)return'S';}return null;},
   cursor:k=>k==='S'?'ew-resize':'grab',
   down(k,p,d){},
   drag(k,p,d){const l=lay();if(k==='P'){P.x=(p.x-l.cx)/l.sc;P.y=(l.cy-p.y)/l.sc;clampP();vals();}
     if(k==='S'){api.set('d',clamp(Math.round(Math.abs(p.x-l.cx)/l.sc*4)/2,2,12));G=null;vals();}},
   up(k,p,d){if(k==='P'||k==='S')vals(true);},
   tap(){api.tip();},
  };
 }});
