/* ============ Συνάντηση Δύο Σωμάτων ============ */
reg({id:'meeting',cls:'a',title:'Συνάντηση Δύο Σωμάτων',sub:'ΕΟΚ και ΕΟΜΚ',game:true,secret:['tm','xm','uAm','uBm'],
 desc:'Δύο οχήματα στον ίδιο δρόμο. Πότε και πού θα συναντηθούν; Μάντεψε και έλεγξε.',
 art(c,w,h,col){c.fillStyle='#2b3360';c.fillRect(0,h*.55,w,h*.3);c.strokeStyle='#fff';c.setLineDash([10,10]);c.lineWidth=2;c.beginPath();c.moveTo(0,h*.7);c.lineTo(w,h*.7);c.stroke();c.setLineDash([]);
   c.fillStyle='#7c9cff';c.beginPath();c.roundRect(30,h*.5,48,18,6);c.fill();c.fillStyle='#ffb547';c.beginPath();c.roundRect(w-80,h*.66,48,18,6);c.fill();
   c.strokeStyle=col;c.lineWidth=2.5;c.beginPath();c.moveTo(w/2,h*.2);c.lineTo(w/2,h*.48);c.stroke();c.fillStyle='#ff4d4d';c.beginPath();c.moveTo(w/2,h*.2);c.lineTo(w/2+18,h*.26);c.lineTo(w/2,h*.32);c.fill();},
 coach:'Σύρε τα οχήματα για να αλλάξεις την αρχική θέση. Σύρε τη μύτη του βέλους για να αλλάξεις την ταχύτητα.',
 bar:`<button data-act="reset" title="Επαναφορά">${UI.ico.reset}</button>${UI.playBtn}<button data-act="slow" title="Αργή κίνηση">½×</button>`,
 gameActs:'<button data-act="check">Έλεγχος</button>',
 state:{preset:0,L:200,xA:20,uA:15,aA:1,xB:140,uB:-10,aB:0,vec:true,acc:false,pred:false,trail:true,plot:'xt',slow:false},
 panel:
  UI.sec('Σενάρια',UI.seg('preset',[[0,'Ελεύθερο'],[1,'Κλασική συνάντηση'],[2,'Καταδίωξη'],[3,'Φρενάρισμα']],0,'col'))+
  UI.sec('<span style="color:#5b8cff">●</span> Όχημα Α',UI.range('xA','Αρχική θέση $x_0$',0,200,1,20,'m',0)+UI.range('uA','Ταχύτητα $u_0$',-25,25,.5,15,'m/s',1)+UI.range('aA','Επιτάχυνση $α$',-3,3,.1,1,'m/s²',1))+
  UI.sec('<span style="color:#ff8f00">●</span> Όχημα Β',UI.range('xB','Αρχική θέση $x_0$',0,200,1,140,'m',0)+UI.range('uB','Ταχύτητα $u_0$',-25,25,.5,-10,'m/s',1)+UI.range('aB','Επιτάχυνση $α$',-3,3,.1,0,'m/s²',1))+
  UI.sec('Δρόμος',UI.segRow('L','Μήκος δρόμου',[[100,'100 m'],[200,'200 m'],[500,'500 m']],200)+UI.sw('vec','Διανύσματα ταχύτητας','#00a86b',true)+UI.sw('acc','Διανύσματα επιτάχυνσης','#ff2d6f',false)+UI.sw('trail','Ίχνη ανά 1 s','#94a0c8',true)+UI.sw('pred','Δείξε πού θα συναντηθούν','#ffb547',false))+
  UI.sec('Συνάντηση',UI.res([['tm','Χρόνος'],['xm','Θέση'],['uAm','$u_Α$ τότε'],['uBm','$u_Β$ τότε']]))+
  UI.plot('plot','Διάγραμμα',[['xt','$x$ – $t$'],['ut','$u$ – $t$']],'xt')+
  UI.theory('ΕΟΚ: $x = x_0 + u \\cdot t$<br>ΕΟΜΚ: $x = x_0 + u_0 t + \\frac{1}{2} α t^2$, $u = u_0 + α t$<br>Συνάντηση όταν $x_Α(t) = x_Β(t)$.<br>Όταν φρενάρει, το όχημα σταματά τη στιγμή $t = -u_0/α$ και μένει ακίνητο.'),
 build(api){
  const {S,ctx}=api;
  const PRE=[null,{L:200,xA:20,uA:15,aA:0,xB:140,uB:-10,aB:0},{L:500,xA:0,uA:0,aA:2,xB:60,uB:15,aB:0},{L:200,xA:10,uA:12,aA:0,xB:160,uB:-16,aB:1.2}];
  let t=0,run=false,met=null,metShown=false,flag=null,checking=false,buildings=[];
  const kin=(x0,u0,a,t)=>{if(a&&u0&&Math.sign(a)!==Math.sign(u0)){const ts=-u0/a;if(t>ts)return[x0+u0*ts+.5*a*ts*ts,0];}return[x0+u0*t+.5*a*t*t,u0+a*t];};
  const A=t=>kin(S.xA,S.uA,S.aA,t),B=t=>kin(S.xB,S.uB,S.aB,t);
  const tEnd=()=>{if(met)return Math.max(met.t*1.4,met.t+2);let te=0;for(;te<60;te+=.1){const a=A(te)[0],b=B(te)[0];if((a<-.1*S.L||a>1.1*S.L)&&(b<-.1*S.L||b>1.1*S.L))break;}return Math.max(5,te);};
  function solve(){met=null;let prev=A(0)[0]-B(0)[0];if(Math.abs(prev)<1e-6){met={t:0,x:A(0)[0]};return;}
    for(let tt=.01;tt<=90;tt+=.01){const d=A(tt)[0]-B(tt)[0];if(Math.sign(d)!==Math.sign(prev)||d===0){let lo=tt-.01,hi=tt;for(let i=0;i<40;i++){const m=(lo+hi)/2;(Math.sign(A(m)[0]-B(m)[0])===Math.sign(prev))?lo=m:hi=m;}
      const tm=(lo+hi)/2;met={t:tm,x:A(tm)[0]};break;}prev=d;}
    if(met){api.out('tm',fmt(met.t,2)+' s');api.out('xm',fmt(met.x)+' m');api.out('uAm',fmt(A(met.t)[1])+' m/s');api.out('uBm',fmt(B(met.t)[1])+' m/s');}
    else['tm','xm','uAm','uBm'].forEach(k=>api.out(k,api.isGame()?'?':'Δεν συναντώνται'));
    if(api.isGame())['tm','xm','uAm','uBm'].forEach(k=>api.out(k,'?'));}
  function reset(){t=0;run=false;metShown=false;checking=false;api.btn('play',UI.ico.play+' Έναρξη');}
  function rangesFor(L){['xA','xB'].forEach(k=>{const el=api.$(`[data-k="${k}"]`);el.max=L;if(S[k]>L)api.set(k,L);else api.set(k,S[k]);});}
  function applyPreset(i){const p=PRE[i];if(!p)return;api.set('L',p.L);rangesFor(p.L);for(const k of['xA','uA','aA','xB','uB','aB'])api.set(k,p[k]);reset();solve();}
  buildings=[...Array(40)].map((_,i)=>({w:30+Math.random()*50,h:40+Math.random()*120,c:['#4a63b8','#5a73c8','#3f56a6','#6d82d6'][i%4]}));
  const kind=who=>S.preset===2?(who==='A'?'police':'moto'):'car';

  let x0=40,x1=0,roadY=0;const X=x=>x0+x/S.L*(x1-x0),WX=px=>(px-x0)/(x1-x0)*S.L;
  function vehicle(c,x,y,dir,col,k){c.save();c.translate(x,y);if(dir<0)c.scale(-1,1);
    if(k==='moto'){c.fillStyle='#222';for(const wx of[-14,14]){c.beginPath();c.arc(wx,-8,8,0,7);c.fill();}c.fillStyle='#ff8f00';c.beginPath();c.moveTo(-16,-12);c.lineTo(10,-14);c.lineTo(16,-8);c.lineTo(-12,-6);c.fill();
      c.fillStyle='#16204a';c.beginPath();c.arc(0,-28,6,0,7);c.fill();c.fillRect(-4,-24,8,12);}
    else{const body=k==='police'?'#f4f6ff':col;c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(0,0,30,4,0,0,7);c.fill();
      c.fillStyle=body;c.beginPath();c.roundRect(-28,-20,56,14,6);c.fill();c.beginPath();c.moveTo(-16,-20);c.lineTo(-9,-31);c.lineTo(10,-31);c.lineTo(18,-20);c.fill();
      c.fillStyle='#bfe3ff';c.beginPath();c.moveTo(-12,-20);c.lineTo(-7,-28);c.lineTo(0,-28);c.lineTo(0,-20);c.fill();c.beginPath();c.moveTo(3,-20);c.lineTo(3,-28);c.lineTo(9,-28);c.lineTo(14,-20);c.fill();
      if(k==='police'){c.fillStyle='#16204a';c.fillRect(-28,-14,56,4);const on=(performance.now()/180|0)%2;c.fillStyle=on?'#ff2d2d':'#2d6bff';c.fillRect(-6,-35,6,4);c.fillStyle=on?'#2d6bff':'#ff2d2d';c.fillRect(0,-35,6,4);}
      c.fillStyle='#ffe066';c.fillRect(24,-17,4,4);c.fillStyle='#1d1f2b';for(const wx of[-16,16]){c.beginPath();c.arc(wx,-5,6,0,7);c.fill();c.fillStyle='#9aa3c0';c.beginPath();c.arc(wx,-5,2.5,0,7);c.fill();c.fillStyle='#1d1f2b';}}
    c.restore();}

  function gauge(c,x,y,r,u,n,col){c.save();c.fillStyle='#fff';c.beginPath();c.arc(x,y,r,Math.PI,0);c.lineTo(x+r,y+8);c.lineTo(x-r,y+8);c.fill();c.strokeStyle='#16204a';c.lineWidth=2;c.stroke();
    for(let i=0;i<=5;i++){const a=Math.PI+i/5*Math.PI;c.beginPath();c.moveTo(x+Math.cos(a)*r*.78,y+Math.sin(a)*r*.78);c.lineTo(x+Math.cos(a)*r*.92,y+Math.sin(a)*r*.92);c.stroke();}
    const a=Math.PI+clamp(Math.abs(u)/30,0,1)*Math.PI;c.strokeStyle=col;c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*r*.75,y+Math.sin(a)*r*.75);c.stroke();
    c.fillStyle='#16204a';c.beginPath();c.arc(x,y,4,0,7);c.fill();c.restore();pill(c,x,y-r-12,n+': '+fmt(Math.abs(u))+' m/s',col,'#fff');}
  function draw(){const W=api.W,H=api.H,c=ctx;x0=Math.max(40,W*.05);x1=W-Math.max(40,W*.05);roadY=Math.min(H*.6,H-200);
    sky(c,W,roadY,'#59a8ff','#cbe9ff');
    let bx=-10;buildings.forEach(b=>{c.fillStyle=b.c;c.globalAlpha=.55;c.fillRect(bx,roadY-34-b.h*H/700,b.w,b.h*H/700+40);bx+=b.w+4;});c.globalAlpha=1;
    c.fillStyle='#5cc64a';c.fillRect(0,roadY-34,W,10);for(let tx=30;tx<W;tx+=140){c.fillStyle='#6b4423';c.fillRect(tx-3,roadY-58,6,26);c.fillStyle='#2f9e44';c.beginPath();c.arc(tx,roadY-66,16,0,7);c.arc(tx-10,roadY-58,11,0,7);c.arc(tx+10,roadY-58,11,0,7);c.fill();}c.fillStyle='#9aa0b8';c.fillRect(0,roadY-24,W,6);
    c.fillStyle='#3a3f55';c.fillRect(0,roadY-18,W,74);c.strokeStyle='#fff';c.lineWidth=3;c.setLineDash([24,18]);c.beginPath();c.moveTo(0,roadY+19);c.lineTo(W,roadY+19);c.stroke();c.setLineDash([]);
    c.fillStyle='#9aa0b8';c.fillRect(0,roadY+56,W,6);c.fillStyle='#5cc64a';c.fillRect(0,roadY+62,W,H-roadY);
    const step=[5,10,20,25,50,100].find(s=>(X(s)-X(0))>=55);c.font='700 11px Inter,system-ui';c.textAlign='center';c.textBaseline='top';c.fillStyle='#16204a';
    for(let x=0;x<=S.L+1e-6;x+=step){c.fillRect(X(x)-1,roadY+64,2,8);c.fillText(x+' m',X(x),roadY+76);}
    const yA=roadY+8,yB=roadY+46;
    if(S.trail&&t>0){for(let k=0;k<=t+1e-9;k+=1){for(const[f,y,cc]of[[A,yA,'#5b8cff'],[B,yB,'#ff8f00']]){c.fillStyle=cc;c.globalAlpha=.55;c.beginPath();c.arc(X(f(k)[0]),y+6,3.5,0,7);c.fill();}}c.globalAlpha=1;}
    if((S.pred&&!api.isGame()&&met)||(met&&metShown)){const mx=X(met.x);c.strokeStyle='#ffb547';c.lineWidth=3;c.setLineDash([6,5]);c.beginPath();c.moveTo(mx,roadY-60);c.lineTo(mx,roadY+56);c.stroke();c.setLineDash([]);
      pill(c,mx,roadY-72,`${fmt(met.x)} m · ${fmt(met.t,2)} s`,'#ffb547','#1b1300');}
    if(api.isGame()&&flag!=null){const fx=X(flag);c.strokeStyle='#16204a';c.lineWidth=3;c.beginPath();c.moveTo(fx,roadY+56);c.lineTo(fx,roadY-62);c.stroke();c.fillStyle='#ffe14d';c.beginPath();c.moveTo(fx,roadY-62);c.lineTo(fx+30,roadY-53);c.lineTo(fx,roadY-44);c.fill();c.strokeStyle='#16204a';c.lineWidth=2;c.stroke();
      handle(c,fx,roadY+36,'ew');pill(c,fx,roadY+104,'Πρόβλεψη: '+fmt(flag,0)+' m','#16204a','#ffe14d');}
    const [xa,ua]=A(t),[xb,ub]=B(t);
    const dirA=ua?Math.sign(ua):(S.uA?Math.sign(S.uA):1),dirB=ub?Math.sign(ub):(S.uB?Math.sign(S.uB):-1);
    vehicle(c,X(xa),yA,dirA,'#5b8cff',kind('A'));vehicle(c,X(xb),yB,dirB,'#ff8f00',kind('B'));
    label(c,X(xa),yA-44,'Α','#2d55d9',13);label(c,X(xb),yB-44,'Β','#d96a00',13);
    const vs=3;
    if(S.vec){arrow(c,X(xa),yA-22,ua*vs,0,'#00a86b','u');arrow(c,X(xb),yB-22,ub*vs,0,'#00a86b','u');}
    if(S.acc){if(Math.abs(ua)>0||!S.aA)arrow(c,X(xa),yA-8,S.aA*14,0,'#ff2d6f','α',{w:2.4});if(Math.abs(ub)>0||!S.aB)arrow(c,X(xb),yB-8,S.aB*14,0,'#ff2d6f','α',{w:2.4});}
    if(t===0&&!api.isGame()){handle(c,X(xa)+S.uA*vs,yA-22,'ew');handle(c,X(xb)+S.uB*vs,yB-22,'ew');}
    const gr=Math.min(56,H-80-(roadY+120));if(gr>26){const gyy=roadY+112+gr;gauge(c,W/2-gr*1.5,gyy,gr,ua,'Α','#5b8cff');gauge(c,W/2+gr*1.5,gyy,gr,ub,'Β','#ff8f00');}
    api.hud([['t',fmt(t,2)+' s'],['x_Α',fmt(xa)+' m'],['x_Β',fmt(xb)+' m'],['Δx',fmt(Math.abs(xb-xa))+' m']]);
  }
  function graph(){const te=tEnd(),n=120,pa=[],pb=[],fa=[],fb=[];const idx=S.plot==='xt'?0:1;
    let lo=Infinity,hi=-Infinity;for(let i=0;i<=n;i++){const tt=te*i/n,a=A(tt)[idx],b=B(tt)[idx];fa.push([tt,a]);fb.push([tt,b]);lo=Math.min(lo,a,b);hi=Math.max(hi,a,b);if(tt<=t){pa.push([tt,a]);pb.push([tt,b]);}}
    pa.push([t,A(t)[idx]]);pb.push([t,B(t)[idx]]);if(idx===0){lo=Math.min(lo,0);hi=Math.max(hi,S.L);}else{lo=Math.min(lo,0)-1;hi=Math.max(hi,0)+1;}
    const show=!api.isGame()||metShown;
    api.plot('plot',{xmax:te,ymin:lo,ymax:hi,xl:'t (s)',yl:idx?'u (m/s)':'x (m)',series:[{pts:show?fa:[],col:'rgba(91,140,255,.25)',w:2},{pts:show?fb:[],col:'rgba(255,143,0,.25)',w:2},{pts:pa,col:'#5b8cff',dot:1},{pts:pb,col:'#ff8f00',dot:1}],
      marks:met&&idx===0&&(metShown||(S.pred&&!api.isGame()))?[{x:met.t,y:met.x,col:'#fff'}]:[],vlines:met&&metShown?[{x:met.t,lab:'συνάντηση'}]:[]});}
  function randomRound(){const L=200;api.set('L',L);rangesFor(L);
    for(let k=0;k<200;k++){const type=Math.random();let p;
      if(type<.4)p={xA:Math.round(Math.random()*40),uA:Math.round(5+Math.random()*15),aA:0,xB:Math.round(120+Math.random()*80),uB:-Math.round(4+Math.random()*14),aB:0};
      else if(type<.75)p={xA:0,uA:0,aA:Math.round((1+Math.random()*2.5)*2)/2,xB:Math.round(20+Math.random()*50),uB:Math.round(4+Math.random()*10),aB:0};
      else p={xA:Math.round(Math.random()*30),uA:Math.round(4+Math.random()*12),aA:Math.round(Math.random()*15)/10,xB:Math.round(130+Math.random()*60),uB:-Math.round(3+Math.random()*10),aB:0};
      for(const kk in p)api.set(kk,p[kk]);solve();if(met&&met.x>15&&met.x<185&&met.t>2&&met.t<30)break;}
    flag=100;reset();}
  function newRound(){api.set('preset',0);randomRound();const lvlTol=Math.max(4,10-api.G.level);api.G.tol=lvlTol;
    const desc=(n,x,u,a)=>`${n}: $x_0$ = ${x} m, $u_0$ = ${fmt(u)} m/s${a?`, $α$ = ${fmt(a)} m/s²`:''}`;
    api.game.goal(`Σύρε την κίτρινη σημαία εκεί που πιστεύεις ότι θα συναντηθούν και πάτα <b>Έλεγχος</b>. Ανοχή ±${lvlTol} m.<br><small>${desc('Α',S.xA,S.uA,S.aA)}<br>${desc('Β',S.xB,S.uB,S.aB)}</small>`,
      `Γράψε $x_Α(t)$ και $x_Β(t)$, βάλε τις ίσες και λύσε ως προς $t$. Μετά βάλε το $t$ σε μία από τις δύο.`);}
  let LOG=[];
  solve();reset();
  return{
   probe:()=>({met:LOG.slice()}),probeReset(){LOG=[];},
   frame(dt){if(run){t+=dt*(S.slow?.35:1);
      if(met&&!metShown&&t>=met.t){metShown=true;LOG.push({uA:S.uA,uB:S.uB,aA:S.aA,aB:S.aB,xA:S.xA,xB:S.xB,xm:met.x,tm:met.t,L:S.L});const mx=X(met.x);FX.sparks(mx,roadY+20);SFX.play(Math.sign(S.uA)!==Math.sign(S.uB)&&!S.aA&&!S.aB?'crash':'pop');
        if(api.isGame()&&checking){run=false;t=met.t;api.btn('play',UI.ico.play+' Συνέχεια');const d=Math.abs(flag-met.x);
          if(d<=api.G.tol)api.game.win(mx,roadY,`Συνάντηση στα ${fmt(met.x)} m (t = ${fmt(met.t,2)} s)`);
          else{api.game.miss(flag<met.x?'Πιο δεξιά!':'Πιο αριστερά!',`Η πρόβλεψη απείχε ${fmt(d)} m`,`Συναντήθηκαν στα ${fmt(met.x)} m, t = ${fmt(met.t,2)} s`);setTimeout(()=>{if(api.G.tries>0)reset();},1600);}
          checking=false;solve();}
        else api.banner('Συνάντηση!',`t = ${fmt(met.t,2)} s · x = ${fmt(met.x)} m`);}
      if(t>tEnd()){t=tEnd();run=false;api.btn('play',UI.ico.play+' Ξανά');}}
     draw();api.tick()&&graph();},
   act(a){if(a==='play'){if(api.isGame()&&!run&&t===0)return this.act('check');if(t>=tEnd())reset();run=!run;api.btn('play',run?UI.ico.pause+' Παύση':UI.ico.play+' Συνέχεια');}
     if(a==='reset')reset();if(a==='slow'){S.slow=!S.slow;api.btn('slow',null,S.slow);}
     if(a==='check'&&api.isGame()&&!api.G.busy){reset();checking=true;run=true;api.btn('play',UI.ico.pause+' Παύση');}},
   change(k,v){if(k==='preset'){applyPreset(v);return;}if(k==='L')rangesFor(v);if(['xA','uA','aA','xB','uB','aB','L'].includes(k)&&S.preset!==0)api.set('preset',0);reset();solve();},
   mode(g){['xA','uA','aA','xB','uB','aB','L','preset'].forEach(k=>api.disable(k,g));if(!g){flag=null;api.set('preset',1);applyPreset(1);}reset();},
   newRound,
   hit(p){if(api.isGame()){if(flag!=null&&Math.abs(p.x-X(flag))<22&&p.y>roadY-90&&p.y<roadY+60)return'flag';return null;}
     if(t!==0)return null;const vs=3;
     if(Math.hypot(p.x-(X(S.xA)+S.uA*vs),p.y-(roadY+8-22))<16)return'uA';if(Math.hypot(p.x-(X(S.xB)+S.uB*vs),p.y-(roadY+46-22))<16)return'uB';
     if(Math.abs(p.x-X(S.xA))<32&&Math.abs(p.y-(roadY-4))<22)return'xA';if(Math.abs(p.x-X(S.xB))<32&&Math.abs(p.y-(roadY+34))<22)return'xB';return null;},
   cursor:()=>'ew-resize',
   drag(k,p){if(k==='flag'){flag=clamp(Math.round(WX(p.x)),0,S.L);return;}
     if(k==='xA'||k==='xB'){api.set(k,clamp(Math.round(WX(p.x)),0,S.L));}
     if(k==='uA')api.set('uA',clamp(Math.round((p.x-X(S.xA))/3*2)/2,-25,25));if(k==='uB')api.set('uB',clamp(Math.round((p.x-X(S.xB))/3*2)/2,-25,25));
     api.set('preset',0);solve();},
   tap(p){api.tip();},
  };
 }});
