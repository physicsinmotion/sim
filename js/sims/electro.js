/* ============ Ηλεκτροστατική: νόμος του Coulomb και πεδίο (Β΄) ============ */
const sci=v=>{if(!isFinite(v)||v===0)return '0';const e=Math.floor(Math.log10(Math.abs(v)));return fmt(v/10**e,2)+'·10'+String(e).split('').map(ch=>'⁰¹²³⁴⁵⁶⁷⁸⁹⁻'['0123456789-'.indexOf(ch)]).join('');};
reg({id:'electro',cls:'b',isNew:true,title:'Ηλεκτρικά Φορτία: Coulomb και Πεδίο',sub:'Δύναμη και ηλεκτρικό πεδίο',game:true,
 secret:['F','F2','typ','E','Ex','Ey','ang','Ft'],
 desc:'Δύο φορτία έλκονται ή απωθούνται με δύναμη Coulomb. Δες επίσης το ηλεκτρικό πεδίο και τις δυναμικές γραμμές τους.',
 art(c,w,h,col){c.fillStyle='#e53935';c.beginPath();c.arc(w*.3,h/2,13,0,7);c.fill();c.fillStyle='#2f6bff';c.beginPath();c.arc(w*.7,h/2,13,0,7);c.fill();c.strokeStyle=col;c.lineWidth=2;
   [-26,-14,0,14,26].forEach(o=>{c.beginPath();c.moveTo(w*.3+12,h/2+o*.3);c.quadraticCurveTo(w/2,h/2+o*1.6,w*.7-12,h/2+o*.3);c.stroke();});},
 simple:['q1','q2','r'],coach:'Τι θα γίνει στη δύναμη αν διπλασιάσεις την απόσταση; Μάντεψε και σύρε το δεξί φορτίο.',
 bar:`<button data-act="reset" title="Επαναφορά">${UI.ico.reset}</button>`,
 gameActs:'<button data-act="check">Έλεγχος</button>',
 state:{sc:'coul',q1:2,q2:-3,r:.3,qt:1,px:0,py:.4,lines:true,vec:true,plot:'F'},
 panel:
  UI.sec('Σκηνή','<div style="margin-bottom:12px">'+UI.seg('sc',[['coul','Δύναμη Coulomb'],['field','Ηλεκτρικό πεδίο']],'coul')+'</div>'+
   UI.range('q1','Φορτίο $q_1$',-8,8,1,2,'μC',0)+UI.range('q2','Φορτίο $q_2$',-8,8,1,-3,'μC',0)+UI.range('r','Απόσταση $r$',.1,1,.05,.3,'m',2)+
   UI.range('qt','Δοκιμαστικό φορτίο $q_{δ}$',-5,5,1,1,'μC',0)+UI.range('px','Θέση σημείου P: $x$',-1,1,.05,0,'m',2)+UI.range('py','Θέση σημείου P: $y$',-1,1,.05,.4,'m',2)+
   '<p class="note">$k$ = 9·10⁹ N·m²/C². 1 μC = 10⁻⁶ C. Τα φορτία $q_1$, $q_2$ βρίσκονται στον οριζόντιο άξονα, συμμετρικά ως προς το κέντρο.</p>')+
  UI.sec('Εμφάνιση',UI.sw('vec','Διανύσματα','#e53935',true)+UI.sw('lines','Δυναμικές γραμμές','#2f6bff',true))+
  UI.sec('Αποτελέσματα',UI.res([['F','Δύναμη Coulomb $F$'],['typ','Είδος δύναμης'],['F2','$F$ αν η απόσταση διπλασιαστεί'],['E','Ένταση πεδίου $E$ στο P'],['Ex','Συνιστώσα $E_x$'],['Ey','Συνιστώσα $E_y$'],['ang','Κατεύθυνση του $E$'],['Ft','Δύναμη στο $q_{δ}$']]))+
  UI.plot('plot','Διάγραμμα',[['F','$F$ – $r$ ή $E$ κατά $y$']],'F')+
  UI.theory('Νόμος του Coulomb: $F = k \\frac{|q_1 q_2|}{r^2}$, με $k = 9 \\cdot 10^9$ N·m²/C².<br>Ομώνυμα φορτία απωθούνται, ετερώνυμα έλκονται. Οι δυνάμεις είναι ίσες και αντίθετες (3ος νόμος).<br>Αν η απόσταση διπλασιαστεί, η δύναμη γίνεται τέταρτη: $F \\propto \\frac{1}{r^2}$. Αν διπλασιαστεί ένα φορτίο, διπλασιάζεται η δύναμη.<br>Ένταση πεδίου φορτίου $Q$ σε απόσταση $r$: $E = k \\frac{|Q|}{r^2}$, με φορά από το θετικό και προς το αρνητικό.<br>Ορισμός: $E = \\frac{F}{q_{δ}}$, δηλαδή $F = q_{δ} E$. Πολλά φορτία: $\\vec{E} = \\vec{E}_1 + \\vec{E}_2$ (διανυσματικά).'),
 build(api){
  const {S,ctx}=api,k=9e9,UC=1e-6;
  let target=null,gr=false,LOG=[],dragK=null,pend=null;
  const coul=()=>S.sc==='coul',Fc=r=>k*Math.abs(S.q1*S.q2)*UC*UC/(r*r);
  const ch=()=>[{x:-S.r/2,y:0,q:S.q1*UC},{x:S.r/2,y:0,q:S.q2*UC}];
  function Eat(x,y){let ex=0,ey=0;ch().forEach(c=>{const dx=x-c.x,dy=y-c.y,d2=dx*dx+dy*dy+1e-6,d=Math.sqrt(d2),e=k*c.q/d2;ex+=e*dx/d;ey+=e*dy/d;});return[ex,ey];}
  const show=(kk,on)=>{const e=api.$(`[data-k="${kk}"]`);if(e)e.closest('.ctl').style.display=on?'':'none';};
  function layout(){['qt','px','py'].forEach(q=>show(q,!coul()));['F','typ','F2'].forEach(q=>{const e=api.$(`[data-r="${q}"]`);if(e)e.parentElement.style.display=coul()?'':'none';});['E','Ex','Ey','ang','Ft'].forEach(q=>{const e=api.$(`[data-r="${q}"]`);if(e)e.parentElement.style.display=coul()?'none':'';});
    const l=api.$('[data-sw="lines"]');if(l)l.closest('.tog').style.display=coul()?'none':'';}
  function vals(){const F=Fc(S.r);api.out('F',fmt(F,3)+' N');api.out('typ',S.q1*S.q2>0?'Απωστική':S.q1*S.q2<0?'Ελκτική':'Καμία (ένα φορτίο είναι 0)');api.out('F2',fmt(F/4,4)+' N');
    const[ex,ey]=Eat(S.px,S.py),E=Math.hypot(ex,ey);api.out('E',sci(E)+' N/C');api.out('Ex',sci(ex)+' N/C');api.out('Ey',sci(ey)+' N/C');api.out('ang',E<1e-6?'–':fmt(Math.atan2(ey,ex)*180/Math.PI,0)+'°');api.out('Ft',sci(Math.abs(S.qt)*UC*E)+' N');
    LOG.push({sc:S.sc,q1:S.q1,q2:S.q2,r:S.r,px:S.px,py:S.py,qt:S.qt});if(LOG.length>200)LOG.shift();}
  const lay=()=>{const W=api.W,H=api.H;return{W,H,sc:coul()?(W-130)/1:Math.min(W/2.6,(H-150)/2),fy:H*.6};};
  function drawCharge(c,x,y,q,txt){const r=14+Math.abs(q)*2.3,col=q>0?'#e53935':q<0?'#2f6bff':'#9aa6c8';const gr2=c.createRadialGradient(x-r*.3,y-r*.3,2,x,y,r);gr2.addColorStop(0,'#fff');gr2.addColorStop(.3,col);gr2.addColorStop(1,'#16204a');c.fillStyle=gr2;c.beginPath();c.arc(x,y,r,0,7);c.fill();
    c.fillStyle='#fff';c.font='900 '+Math.round(r*1.1)+'px Inter,system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(q>0?'+':q<0?'−':'0',x,y+1);if(txt)pill(c,x,y+r+20,txt,'#fff','#16204a',11);return r;}
  function drawCoul(c,W,H){const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#f1f7ff');bg.addColorStop(1,'#cfe2f7');c.fillStyle=bg;c.fillRect(0,0,W,H);
    const{sc,fy}=lay(),x1=60,x2=x1+S.r*sc,F=Fc(S.r),rep=S.q1*S.q2>0,len0=F<1e-9?0:24+22*Math.log10(1+F*10),len=Math.min(len0,Math.max(18,(x2-x1)*.42));
    c.strokeStyle='rgba(22,32,74,.3)';c.lineWidth=1.5;c.beginPath();c.moveTo(20,fy);c.lineTo(W-20,fy);c.stroke();
    c.strokeStyle='#16204a';c.lineWidth=2;c.beginPath();c.moveTo(x1,fy-92);c.lineTo(x2,fy-92);c.moveTo(x1,fy-100);c.lineTo(x1,fy-84);c.moveTo(x2,fy-100);c.lineTo(x2,fy-84);c.stroke();pill(c,(x1+x2)/2,fy-110,'$r$ = '+fmt(S.r,2)+' m','#fff','#16204a',12);
    const r1=drawCharge(c,x1,fy,S.q1,'$q_1$ = '+S.q1+' μC'),r2=drawCharge(c,x2,fy,S.q2,'$q_2$ = '+S.q2+' μC');
    if(S.vec&&len>0&&S.q1*S.q2!==0){arrow(c,x2,fy-r2-14,rep?len:-len,0,'#7c3aed','$F_{12}$');arrow(c,x1,fy-r1-14,rep?-len:len,0,'#7c3aed','$F_{21}$');}
    if(!api.isGame()||true)handle(c,x2,fy+r2+46,'ew');
    api.hud([['r',fmt(S.r,2)+' m'],['F',api.hideAns?'?':fmt(F,3)+' N']]);}
  function trace(x0,y0,sg){const pts=[[x0,y0]];let x=x0,y=y0;for(let i=0;i<500;i++){const[ex,ey]=Eat(x,y),e=Math.hypot(ex,ey);if(e<1)break;x+=sg*ex/e*.02;y+=sg*ey/e*.02;pts.push([x,y]);if(Math.abs(x)>2||Math.abs(y)>1.6)break;
      if(ch().some(cc=>Math.hypot(x-cc.x,y-cc.y)<.045))break;}return pts;}
  function drawField(c,W,H){const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#f1f7ff');bg.addColorStop(1,'#cfe2f7');c.fillStyle=bg;c.fillRect(0,0,W,H);
    const{sc}=lay(),cx=W/2,cy=H*.46,X=x=>cx+x*sc,Y=y=>cy-y*sc;
    c.strokeStyle='rgba(22,32,74,.08)';c.lineWidth=1;for(let m=-3;m<=3;m+=.5){c.beginPath();c.moveTo(X(m),0);c.lineTo(X(m),H);c.stroke();c.beginPath();c.moveTo(0,Y(m));c.lineTo(W,Y(m));c.stroke();}
    if(S.lines){const qs=ch(),mx=Math.max(Math.abs(qs[0].q),Math.abs(qs[1].q))||1;c.strokeStyle='rgba(47,107,255,.55)';c.lineWidth=1.6;
      qs.forEach(q=>{if(q.q===0)return;const n=Math.max(3,Math.round(14*Math.abs(q.q)/mx)),sg=Math.sign(q.q);for(let i=0;i<n;i++){const a=i/n*Math.PI*2+.01,pts=trace(q.x+.05*Math.cos(a),q.y+.05*Math.sin(a),sg);c.beginPath();pts.forEach((p,j)=>j?c.lineTo(X(p[0]),Y(p[1])):c.moveTo(X(p[0]),Y(p[1])));c.stroke();
        const m=pts[Math.floor(pts.length*.35)],m2=pts[Math.floor(pts.length*.35)+1];if(m&&m2){const dx=(m2[0]-m[0])*sg,dy=(m2[1]-m[1])*sg,an=Math.atan2(-dy,dx)*(sg>0?1:1);c.save();c.translate(X(m[0]),Y(m[1]));c.rotate(Math.atan2(-(m2[1]-m[1]),(m2[0]-m[0]))+(sg>0?0:Math.PI));c.fillStyle='rgba(47,107,255,.85)';c.beginPath();c.moveTo(5,0);c.lineTo(-4,-4);c.lineTo(-4,4);c.fill();c.restore();}}});}
    const qs=ch();drawCharge(c,X(qs[0].x),Y(0),S.q1,null);drawCharge(c,X(qs[1].x),Y(0),S.q2,null);
    const[ex,ey]=Eat(S.px,S.py),E=Math.hypot(ex,ey),pxp=X(S.px),pyp=Y(S.py);
    c.fillStyle='#ffb547';c.strokeStyle='#16204a';c.lineWidth=2.5;c.beginPath();c.arc(pxp,pyp,8,0,7);c.fill();c.stroke();pill(c,pxp+22,pyp+18,'P','#fff','#16204a',12);
    if(S.vec&&E>1){arrow(c,pxp,pyp,ex/E*70,-ey/E*70,'#7c3aed','$E$');const f=S.qt*UC*E;if(S.qt!==0)arrow(c,pxp,pyp,(S.qt>0?1:-1)*ex/E*45,-(S.qt>0?1:-1)*ey/E*45,'#00a86b','$F$');}
    pill(c,pxp,pyp-24,'$E$ = '+sci(E)+' N/C','#16204a','#fff',11);
    api.hud([['x',fmt(S.px,2)+' m'],['y',fmt(S.py,2)+' m'],['E',api.hideAns?'?':sci(E)+' N/C']]);}
  function graph(){const pts=[];let ym,xl,yl,xmax,xmin=0,mark;
    if(coul()){for(let i=0;i<=80;i++){const r=.1+.9*i/80;pts.push([r,Fc(r)]);}xl='r (m)';yl='F (N)';xmax=1;xmin=.1;ym=Math.max(Fc(.2),Fc(S.r)*1.2,.01);mark=[S.r,Fc(S.r)];}
    else{const e0=Math.hypot(...Eat(S.px,S.py)),cap=Math.max(e0*3,2e5);for(let i=0;i<=80;i++){const y=-1+2*i/80,e=Math.hypot(...Eat(S.px,y));pts.push([i/80*2,Math.min(e,cap)]);}xl='y + 1 (m)';yl='E (N/C)';xmax=2;ym=cap;mark=[S.py+1,e0];}
    api.plot('plot',{xmax,xmin,ymin:0,ymax:ym*1.05,xl,yl,series:[{pts,col:'#7c3aed',w:2.4},{pts:[mark],col:'#ffb547',dot:1}]});}
  function newRound(){const lvl=api.G.level,opts=[];gr=true;api.hideAns=true;api.set('sc','coul');layout();
    for(const q1 of[1,2,3,4])for(const q2 of[1,2,3,4,5,6])for(const r of[.2,.3,.4,.5,.6]){opts.push({q1,q2,r,F:k*q1*q2*UC*UC/(r*r)});}
    const o=opts[Math.random()*opts.length|0];['sc','q1','q2','r'].forEach(q=>api.disable(q,true));api.set('q1',o.q1);
    if(lvl<3){api.set('r',o.r);api.set('q2',o.q2===3?4:3);api.disable('q2',false);target={k:'q2',v:o.q2};
      api.game.goal(`Τα φορτία απωθούνται. $q_1$ = ${o.q1} μC και $r$ = ${fmt(o.r,2)} m. Ρύθμισε το <b>$q_2$</b> ώστε η δύναμη να είναι <b>$F$ = ${fmt(o.F,2)} N</b>. Πάτα <b>Έλεγχος</b>.`,'$F = k \\frac{q_1 q_2}{r^2}$ ⇒ $q_2 = \\frac{F r^2}{k q_1}$');}
    else{api.set('q2',o.q2);api.set('r',o.r===.4?.3:.4);api.disable('r',false);target={k:'r',v:o.r};
      api.game.goal(`$q_1$ = ${o.q1} μC και $q_2$ = ${o.q2} μC (ομώνυμα). Ρύθμισε την <b>απόσταση $r$</b> ώστε η δύναμη να είναι <b>$F$ = ${fmt(o.F,2)} N</b>. Πάτα <b>Έλεγχος</b>.`,'$F = k \\frac{q_1 q_2}{r^2}$ ⇒ $r = \\sqrt{\\frac{k q_1 q_2}{F}}$');}
    vals();}
  layout();vals();
  return{
   probe:()=>({runs:LOG.slice(),target}),probeReset(){LOG=[];},
   frame(dt){if(!api.W)return;if(coul())drawCoul(ctx,api.W,api.H);else drawField(ctx,api.W,api.H);if(api.tick())graph();},
   act(a){if(a==='reset'){api.set('q1',2);api.set('q2',-3);api.set('r',.3);api.set('px',0);api.set('py',.4);vals();}
     if(a==='check'&&api.isGame()&&!api.G.busy&&target){api.hideAns=false;vals();const ok=Math.abs(S[target.k]-target.v)<(target.k==='q2'?.01:.026);const l=lay();
       if(ok)api.game.win(l.W/2,l.fy,`$F$ = ${fmt(Fc(S.r),2)} N`);else api.game.miss('Δεν βγαίνει η δύναμη',`Βγήκε $F$ = ${fmt(Fc(S.r),2)} N`,target.k==='q2'?`Σωστό: $q_2$ = ${target.v} μC`:`Σωστό: $r$ = ${fmt(target.v,2)} m`);}},
   change(kk){if(kk==='_x'){layout();vals();return;}if(kk==='sc'){layout();vals();return;}vals();},
   mode(gm){gr=gm;api.hideAns=gm;['sc','q1','q2','r'].forEach(q=>api.disable(q,gm));if(!gm){target=null;api.set('sc','coul');api.set('q1',2);api.set('q2',-3);api.set('r',.3);layout();}vals();},
   newRound,
   hit(p){if(api.isGame()&&!(target&&target.k==='r'))return coul()?null:(Math.hypot(p.x-(api.W/2+S.px*lay().sc),p.y-(api.H*.46-S.py*lay().sc))<26?'P':null);
     const l=lay();if(coul()){const x2=60+S.r*l.sc;return Math.abs(p.x-x2)<40&&Math.abs(p.y-l.fy)<50?'q':null;}
     return Math.hypot(p.x-(l.W/2+S.px*l.sc),p.y-(l.H*.46-S.py*l.sc))<26?'P':null;},
   cursor:()=>'grab',down(){},
   drag(kk,p){const l=lay();if(kk==='q'||(coul()&&kk!=='P')){if(!api.isGame()||(target&&target.k==='r'))api.set('r',clamp(Math.round((p.x-60)/l.sc*20)/20,.1,1));vals();}
     else{api.set('px',clamp(Math.round((p.x-l.W/2)/l.sc*20)/20,-1,1));api.set('py',clamp(Math.round((l.H*.46-p.y)/l.sc*20)/20,-1,1));vals();}},
   up(){},tap(){api.tip();},
  };
 }});
