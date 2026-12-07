/* ============ Στάσιμα Κύματα ============ */
reg({id:'standing',cls:'c',isNew:true,title:'Στάσιμα Κύματα',sub:'Χορδή με σταθερά άκρα',game:true,
 secret:['lam','f','dn','nn','na','amp','st'],
 desc:'Χορδή με σταθερά άκρα. Δες δεσμούς και κοιλίες και βρες ποιες συχνότητες χωράνε.',
 art(c,w,h,col){const y=h/2,x0=18,x1=w-18;c.lineWidth=2.5;for(const s of[1,-1]){c.globalAlpha=s>0?1:.35;c.beginPath();for(let x=0;x<=1;x+=.01)c.lineTo(x0+x*(x1-x0),y-s*34*Math.sin(3*Math.PI*x));c.stroke();}
   c.globalAlpha=1;c.fillStyle=col;[1/3,2/3].forEach(f=>{c.beginPath();c.arc(x0+f*(x1-x0),y,5,0,7);c.fill();});c.beginPath();c.moveTo(x0,y-12);c.lineTo(x0,y+12);c.moveTo(x1,y-12);c.lineTo(x1,y+12);c.stroke();},
 coach:'Άλλαξε την αρμονική $n$ και μέτρα τους δεσμούς και τις κοιλίες. Σύρε το σημείο P πάνω στη χορδή.',
 bar:`<button data-act="pause" title="Παύση">${UI.ico.pause}</button><button data-act="slow" title="Αργή κίνηση">½×</button>`,
 gameActs:'<button data-act="check">Έλεγχος</button>',
 state:{n:3,L:1.2,v:60,A:1,comps:true,mark:true,env:true,slow:false,paused:false,plot:'env'},
 panel:
  UI.sec('Χορδή',UI.range('n','Αρμονική $n$',1,6,1,3,'',0)+UI.range('L','Μήκος χορδής $L$',.6,2,.05,1.2,'m',2)+UI.range('v','Ταχύτητα κύματος $υ$',20,100,5,60,'m/s',0)+UI.range('A','Πλάτος κάθε κύματος $A$',.5,2,.1,1,'cm',1)+'<p class="note">Τα δύο άκρα είναι σταθερά, άρα είναι δεσμοί. Η κίνηση φαίνεται σε αργή αναπαραγωγή.</p>')+
  UI.sec('Εμφάνιση',UI.sw('comps','Τα δύο κύματα που συμβάλλουν','#36e2c4',true)+UI.sw('mark','Δεσμοί και κοιλίες','#ff6fa8',true)+UI.sw('env','Περιβάλλουσα $2A\\,|ημ\\frac{2πx}{λ}|$','#7c3aed',true))+
  UI.sec('Στάσιμο κύμα',UI.res([['lam','Μήκος κύματος $λ$'],['f','Συχνότητα $f$'],['dn','Απόσταση διαδοχικών δεσμών'],['nn','Δεσμοί (με τα άκρα)'],['na','Κοιλίες']]))+
  UI.sec('Σημείο P',UI.res([['x','Θέση $x$ από το αριστερό άκρο'],['amp','Πλάτος ταλάντωσης'],['st','Το P είναι']]))+
  UI.plot('plot','Διάγραμμα',[['env','Πλάτος $A(x)$'],['yt','$y(t)$ στο P']],'env')+
  UI.theory('Στάσιμο: συμβολή δύο όμοιων κυμάτων που διαδίδονται αντίθετα. Κάθε σημείο ταλαντώνεται με πλάτος $2A\\,|ημ\\frac{2πx}{λ}|$ ($x$ από δεσμό).<br>Δεσμοί: $x = N\\frac{λ}{2}$. Κοιλίες: $x = (2N + 1)\\frac{λ}{4}$. Διαδοχικοί δεσμοί απέχουν $\\frac{λ}{2}$.<br>Χορδή με σταθερά άκρα: $L = n\\frac{λ}{2}$, άρα $f_n = n\\frac{υ}{2L}$.<br>Δεσμοί (με τα άκρα): $n + 1$. Κοιλίες: $n$. Ταχύτητα: $υ = λ f$.'),
 build(api){
  const {S,ctx}=api;
  let t=0,xp=.3,LOG=[],pendX=null,target=null;
  const lay=()=>{const W=api.W,H=api.H,mx=Math.max(34,W*.07);return{W,H,mx,Lp:W-2*mx,by:H*.46,yc:Math.min(H*.065,40)};};
  const lam=()=>2*S.L/S.n,fr=()=>S.n*S.v/(2*S.L);
  const ampAt=x=>2*S.A*Math.abs(Math.sin(2*Math.PI*x/lam()));
  const kindAt=x=>{const u=x/(lam()/2),r=Math.abs(u-Math.round(u));if(r<.06)return'Δεσμός';const w=(x/(lam()/4)),q=Math.abs(w-Math.round(w));return q<.06&&Math.round(w)%2===1?'Κοιλία':'Ενδιάμεσο';};
  function vals(log){xp=clamp(xp,0,S.L);api.out('lam',fmt(lam(),2)+' m');api.out('f',fmt(fr(),1)+' Hz');api.out('dn',fmt(lam()/2,2)+' m');api.out('nn',String(S.n+1));api.out('na',String(S.n));
    api.out('x',fmt(xp,2)+' m');api.out('amp',fmt(ampAt(xp),2)+' cm');api.out('st',kindAt(xp));
    if(log){LOG.push({n:S.n,L:S.L,v:S.v,A:S.A,lam:lam(),f:fr(),x:xp,amp:ampAt(xp),kind:kindAt(xp)});if(LOG.length>300)LOG.shift();}}
  const ph=()=>2*Math.PI*.5*S.n*t;
  function curve(l,fn,col,w,dash){const c=ctx;c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash||[]);c.beginPath();for(let i=0;i<=200;i++){const x=S.L*i/200,X=l.mx+l.Lp*i/200,Y=l.by-fn(x)*l.yc;i?c.lineTo(X,Y):c.moveTo(X,Y);}c.stroke();c.setLineDash([]);}
  function draw(){const l=lay(),c=ctx,k=2*Math.PI/lam(),p=ph(),XP=x=>l.mx+x/S.L*l.Lp;
    const bg=c.createLinearGradient(0,0,0,l.H);bg.addColorStop(0,'#eaf1ff');bg.addColorStop(1,'#d6e2fb');c.fillStyle=bg;c.fillRect(0,0,l.W,l.H);
    c.strokeStyle='rgba(22,32,74,.06)';c.lineWidth=1;for(let x=0;x<l.W;x+=24){c.beginPath();c.moveTo(x,0);c.lineTo(x,l.H);c.stroke();}for(let y=0;y<l.H;y+=24){c.beginPath();c.moveTo(0,y);c.lineTo(l.W,y);c.stroke();}
    c.strokeStyle='rgba(22,32,74,.25)';c.lineWidth=1.5;c.setLineDash([3,5]);c.beginPath();c.moveTo(l.mx,l.by);c.lineTo(l.mx+l.Lp,l.by);c.stroke();c.setLineDash([]);
    if(S.env){curve(l,x=>ampAt(x),'rgba(124,58,237,.55)',2,[6,5]);curve(l,x=>-ampAt(x),'rgba(124,58,237,.55)',2,[6,5]);}
    if(S.comps){curve(l,x=>S.A*Math.sin(k*x-p),'rgba(0,160,200,.9)',2.2);curve(l,x=>S.A*Math.sin(k*x+p),'rgba(255,143,0,.95)',2.2);}
    curve(l,x=>2*S.A*Math.sin(k*x)*Math.cos(p),'#16204a',5);
    // άκρα
    c.fillStyle='#5b6795';for(const x of[l.mx,l.mx+l.Lp]){c.fillRect(x-7,l.by-46,14,92);c.fillStyle='#16204a';c.fillRect(x-7,l.by-46,14,5);c.fillRect(x-7,l.by+41,14,5);c.fillStyle='#5b6795';}
    if(S.mark){for(let N=0;N<=S.n;N++){const X=XP(N*lam()/2);c.fillStyle='#1e88e5';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(X,l.by,6.5,0,7);c.fill();c.stroke();}
      for(let N=0;N<S.n;N++){const X=XP((N+.5)*lam()/2);c.fillStyle='#ff2d6f';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(X,l.by-2*S.A*Math.sin(k*(N+.5)*lam()/2)*Math.cos(p)*l.yc,6.5,0,7);c.fill();c.stroke();}
      c.font='700 12px Inter,system-ui';c.textAlign='left';c.textBaseline='middle';c.fillStyle='#1e88e5';c.beginPath();c.arc(l.mx+4,l.H-78,6,0,7);c.fill();c.fillStyle='#16204a';c.fillText('δεσμός',l.mx+16,l.H-78);
      c.fillStyle='#ff2d6f';c.beginPath();c.arc(l.mx+84,l.H-78,6,0,7);c.fill();c.fillStyle='#16204a';c.fillText('κοιλία',l.mx+96,l.H-78);}
    const yP=2*S.A*Math.sin(k*xp)*Math.cos(p),PX=XP(xp),PY=l.by-yP*l.yc;
    c.strokeStyle='rgba(22,32,74,.4)';c.lineWidth=1.5;c.setLineDash([3,4]);c.beginPath();c.moveTo(PX,l.by);c.lineTo(PX,PY);c.stroke();c.setLineDash([]);
    c.fillStyle='#ffb547';c.strokeStyle='#16204a';c.lineWidth=3;c.beginPath();c.arc(PX,PY,10,0,7);c.fill();c.stroke();pill(c,PX,PY-24,'$P$','#16204a','#fff',12);
    pill(c,l.mx,l.by+62,'$L$ = '+fmt(S.L,2)+' m','#fff','#16204a',11);
    api.hud([['λ',api.hideAns?'?':fmt(lam(),2)+' m'],['f',api.hideAns?'?':fmt(fr(),1)+' Hz'],['n',String(S.n)]]);}
  function graph(){const A2=2*S.A;
    if(S.plot==='env'){const pts=[];for(let i=0;i<=160;i++){const x=S.L*i/160;pts.push([x,ampAt(x)]);}
      api.plot('plot',{xmax:S.L,ymin:0,ymax:A2*1.15,xl:'x (m)',yl:'A (cm)',series:[{pts,col:'#7c3aed',w:2.4},{pts:[[xp,ampAt(xp)]],col:'#ffb547',dot:1}]});}
    else{const f=fr(),te=3/f,pts=[],k=2*Math.PI/lam();for(let i=0;i<=160;i++){const tt=te*i/160;pts.push([tt,2*S.A*Math.sin(k*xp)*Math.cos(2*Math.PI*f*tt)]);}
      const tm=((.5*S.n*t)%3)/f;
      api.plot('plot',{xmax:te,ymin:-A2*1.15,ymax:A2*1.15,xl:'t (s)',yl:'y (cm)',series:[{pts,col:'#36e2c4',w:2.4},{pts:[[tm,2*S.A*Math.sin(k*xp)*Math.cos(2*Math.PI*f*tm)]],col:'#ffb547',dot:1}]});}}
  function pickCombo(kind){for(let i=0;i<500;i++){
      if(kind==='n'){const L=[.8,1,1.2,1.5,2][Math.random()*5|0],v=[40,50,60,80,100][Math.random()*5|0],n=2+(Math.random()*5|0),f=n*v/(2*L);if(Math.abs(f-Math.round(f))<1e-9)return{L,v,n,f:Math.round(f)};}
      else{const n=2+(Math.random()*3|0),v=[40,60,80,100][Math.random()*4|0],f=20+5*(Math.random()*37|0),L=n*v/(2*f);if(L>=.6&&L<=2&&Math.abs(L*20-Math.round(L*20))<1e-9)return{L:Math.round(L*20)/20,v,n,f};}}
    return kind==='n'?{L:1.2,v:60,n:3,f:75}:{L:1.5,v:60,n:3,f:60};}
  function newRound(){const lv=api.G.level;api.hideAns=true;api.set('mark',true);api.set('env',false);api.set('comps',true);api.set('A',1);
    if(lv<3){const c=pickCombo('n');target={type:'n',n:c.n,f:c.f};api.set('L',c.L);api.set('v',c.v);api.set('n',c.n===3?2:3);['L','v','A'].forEach(k=>api.disable(k,true));api.disable('n',false);
      vals();api.game.goal(`Χορδή με σταθερά άκρα, $L$ = <b>${fmt(c.L,1)} m</b> και $υ$ = <b>${c.v} m/s</b>. Διάλεξε την αρμονική <b>$n$</b> ώστε η συχνότητα να είναι <b>${c.f} Hz</b>. Πάτα <b>Έλεγχος</b>.`,'Στη χορδή με σταθερά άκρα $f_n = n\\frac{υ}{2L}$. Λύσε ως προς $n$.');}
    else{const c=pickCombo('L');target={type:'L',L:c.L,f:c.f};api.set('n',c.n);api.set('v',c.v);api.set('L',c.L===1.2?1.5:1.2);['n','v','A'].forEach(k=>api.disable(k,true));api.disable('L',false);
      vals();api.game.goal(`Αρμονική <b>$n$ = ${c.n}</b>, $υ$ = <b>${c.v} m/s</b>. Ρύθμισε το μήκος <b>$L$</b> ώστε η συχνότητα να είναι <b>${c.f} Hz</b> (±0,05 m). Πάτα <b>Έλεγχος</b>.`,'Από $f_n = n\\frac{υ}{2L}$ βρίσκεις $L = n\\frac{υ}{2f}$.');}}
  vals();
  return{
   probe:()=>({log:LOG.slice(),x:xp,target}),probeReset(){LOG=[];},
   frame(dt){if(!api.W)return;if(!S.paused)t+=dt*(S.slow?.25:1);draw();api.tick()&&graph();},
   exSetup(o){if(o.x!=null)pendX=o.x;},exMode(on){if(!on)pendX=null;},
   act(a){if(a==='reset'){t=0;xp=.3;pendX=null;vals();return;}
     if(a==='pause'){S.paused=!S.paused;api.btn('pause',null,S.paused);}if(a==='slow'){S.slow=!S.slow;api.btn('slow',null,S.slow);}
     if(a==='check'&&api.isGame()&&!api.G.busy&&target){const l=lay();let ok,msg,sub;
       if(target.type==='n'){ok=S.n===target.n;msg=`$n$ = ${S.n} ⇒ $f$ = ${fmt(fr(),1)} Hz`;sub=`Χρειαζόταν $n$ = ${target.n} για ${target.f} Hz.`;}
       else{ok=Math.abs(S.L-target.L)<.026;msg=`$L$ = ${fmt(S.L,2)} m ⇒ $f$ = ${fmt(fr(),1)} Hz`;sub=`Χρειαζόταν $L$ = ${fmt(target.L,2)} m για ${target.f} Hz.`;}
       api.hideAns=false;vals();if(ok)api.game.win(l.W/2,l.by,msg);else{api.game.miss(target.type==='n'?'Όχι αυτή η αρμονική':'Δεν είναι αυτό το μήκος',msg,sub);}}},
   change(k){if(k==='_x'){if(pendX!=null){xp=pendX;pendX=null;}vals();return;}vals(true);},
   mode(g){api.hideAns=g;['n','L','v','A'].forEach(k=>api.disable(k,g));if(!g){target=null;api.set('n',3);api.set('L',1.2);api.set('v',60);api.set('A',1);api.set('env',true);xp=.3;}vals();},
   newRound,
   hit(p){const l=lay(),PX=l.mx+xp/S.L*l.Lp;if(Math.abs(p.x-PX)<34&&Math.abs(p.y-l.by)<l.H*.34)return'P';return null;},
   cursor:()=>'ew-resize',
   down(k,p,d){},
   drag(k,p,d){const l=lay();if(k==='P'){xp=clamp((p.x-l.mx)/l.Lp*S.L,0,S.L);vals();}},
   up(k,p,d){if(k==='P')vals(true);},
   tap(){api.tip();},
  };
 }});
