/* ============ Ηλεκτρικά Κυκλώματα ============ */
reg({id:'circuits',cls:'g',title:'Ηλεκτρικά Κυκλώματα',sub:'Νόμος του Ohm',game:true,secret:['Req','It','Vs','P'],
 desc:'Λάμπες και αντιστάτες σε σειρά και παράλληλα. Δες το ρεύμα να κυλά, αλλά μην κάψεις τις λάμπες.',
 art(c,w,h,col){c.strokeRect(w/2-70,h/2-34,140,68);c.fillStyle='#151d3b';c.fillRect(w/2-80,h/2-12,20,24);c.beginPath();c.moveTo(w/2-78,h/2-6);c.lineTo(w/2-62,h/2-6);c.moveTo(w/2-74,h/2+4);c.lineTo(w/2-66,h/2+4);c.stroke();
   const g=c.createRadialGradient(w/2+10,h/2-34,2,w/2+10,h/2-34,34);g.addColorStop(0,'rgba(255,230,120,.9)');g.addColorStop(1,'rgba(255,230,120,0)');c.fillStyle=g;c.beginPath();c.arc(w/2+10,h/2-34,34,0,7);c.fill();
   c.fillStyle='#fff6c8';c.beginPath();c.arc(w/2+10,h/2-34,12,0,7);c.fill();c.stroke();},
 coach:'Σύρε οριζόντια πάνω σε μια λάμπα για να αλλάξεις την αντίστασή της. Σύρε την μπαταρία πάνω-κάτω για την τάση. Πάτα τον διακόπτη.',
 bar:`<button data-act="fix" title="Νέες λάμπες">${UI.ico.reset} Νέες λάμπες</button><button data-act="sw" class="go blue">Διακόπτης</button>`,
 gameActs:'<button data-act="check">Έλεγχος</button>',
 state:{topo:'0-1',kind:'bulb',ctl:'V',V:6,I:.2,R1:20,R2:30,R3:40,R4:50,flow:true,meters:true},
 panel:
  UI.sec('Συνδεσμολογία',UI.seg('topo',[['0','1 λάμπα'],['0-1','$R_1$, $R_2$ σε σειρά'],['01','$R_1$ ∥ $R_2$ παράλληλα'],['0-1-2','3 σε σειρά'],['012','3 παράλληλα'],['01-2','($R_1$ ∥ $R_2$) + $R_3$'],['0-12','$R_1$ + ($R_2$ ∥ $R_3$)'],['01-23','($R_1$ ∥ $R_2$) + ($R_3$ ∥ $R_4$)'],['012-3','($R_1$ ∥ $R_2$ ∥ $R_3$) + $R_4$']],'0-1','col'))+
  UI.sec('Στοιχεία',UI.seg('kind',[['bulb','Λάμπες'],['res','Αντιστάτες']],'bulb')+'<div style="height:12px"></div>'+UI.range('R1','$R_1$',1,200,1,20,'Ω',0)+UI.range('R2','$R_2$',1,200,1,30,'Ω',0)+UI.range('R3','$R_3$',1,200,1,40,'Ω',0)+UI.range('R4','$R_4$',1,200,1,50,'Ω',0)+'<p class="note">Οι λάμπες αντέχουν έως 12 V. Πάνω από αυτό καίγονται.</p>')+
  UI.sec('Πηγή',UI.seg('ctl',[['V','Ορίζω τάση $V$'],['I','Ορίζω ρεύμα $I$']],'V')+'<div style="height:12px"></div>'+UI.range('V','Τάση πηγής $V$',0,24,.1,6,'V',1)+UI.range('I','Ολικό ρεύμα $I$',0,1.5,.01,.2,'A',2))+
  UI.sec('Εμφάνιση',UI.sw('flow','Ροή ρεύματος','#ffe14d',true)+UI.sw('meters','Ενδείξεις I, V σε κάθε στοιχείο','#36e2c4',true))+
  UI.sec('Κύκλωμα',UI.res([['Req','Ολική αντίσταση'],['It','Ολικό ρεύμα'],['Vs','Τάση πηγής'],['P','Ολική ισχύς']]))+
  `<div class="sec"><h4>Ανάλυση στοιχείων</h4><div data-table class="note" style="margin:0"></div></div>`+
  UI.theory('Νόμος του Ohm: $I = \\frac{V}{R}$<br>Σειρά: $R_{ολ} = R_1 + R_2 + \\ldots$: ίδιο ρεύμα, οι τάσεις προστίθενται.<br>Παράλληλα: $\\frac{1}{R_{ολ}} = \\frac{1}{R_1} + \\frac{1}{R_2} + \\ldots$: ίδια τάση, τα ρεύματα προστίθενται.<br>Ισχύς: $P = V \\cdot I$'),
 build(api){
  const {S,ctx}=api;const VMAX=12;
  let LOG=[];
  let fault=null,meas=new Set();const dead=i=>burnt[i]||(fault&&fault.bad===i&&fault.type==='open'),Rs=i=>fault&&fault.bad===i&&fault.type==='short'?.001:Rv(i);
  let burnt=[0,0,0,0],closed=true,phase=[0,0,0,0],mainPhase=0,sol=null,layout=null,target=null,scrub=null;
  const groups=()=>S.topo.split('-').map(g=>g.split('').map(Number));
  const Rv=i=>S['R'+(i+1)];
  function solve(){const G=groups();let Rt=0,open=!closed;const gR=G.map(g=>{let inv=0;g.forEach(i=>{if(!dead(i))inv+=1/Rs(i);});if(inv===0){open=true;return Infinity;}return 1/inv;});
    gR.forEach(r=>Rt+=r);let I,V;
    if(S.ctl==='V'){V=S.V;I=open?0:V/Rt;}else{I=open?0:S.I;V=open?S.V:I*Rt;}
    const el=[];G.forEach((g,gi)=>{const Vg=open?0:I*gR[gi];g.forEach(i=>{el[i]={V:burnt[i]?Vg:Vg,I:dead(i)?0:Vg/Rs(i),g:gi};});});
    sol={I,V,Rt:open&&!closed?Rt:Rt,el,open,G};LOG.push({topo:S.topo,R:[S.R1,S.R2,S.R3,S.R4],I,V,closed,open,kind:S.kind,ctl:S.ctl,el:el.map(e=>e?{I:e.I,V:e.V}:null)});if(LOG.length>200)LOG.shift();
    api.out('Req',isFinite(Rt)?fmt(Rt,1)+' Ω':'∞ (ανοιχτό)');api.out('It',fmt(I,3)+' A');api.out('Vs',fmt(V,1)+' V');api.out('P',fmt(V*I,2)+' W');
    api.$('[data-table]').innerHTML=api.hideAns?'Οι τιμές εμφανίζονται όταν λύσεις την άσκηση.':'<table style="width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;color:#cdd5f5;font-size:13px">'+
      '<tr style="color:#94a0c8"><td>Στοιχείο</td><td style="text-align:right">$R$</td><td style="text-align:right">$V$</td><td style="text-align:right">$I$</td></tr>'+
      G.flat().sort().map(i=>`<tr><td>$${S.kind==='bulb'?'Λ':'R'}_${i+1}$${burnt[i]?' (καμένη)':''}</td><td style="text-align:right">${Rv(i)} Ω</td><td style="text-align:right">${fmt(el[i].V,2)} V</td><td style="text-align:right">${fmt(el[i].I,3)} A</td></tr>`).join('')+'</table>';
    if(S.kind==='bulb'&&closed){let pop=false;G.flat().forEach(i=>{if(!burnt[i]&&el[i].V>VMAX+1e-9){burnt[i]=1;pop=true;const L=layout&&layout.el[i];if(L){FX.sparks(L.x,L.y);FX.burst(L.x,L.y-10,{n:12,col:'rgba(120,120,130,',v:60,grav:-40,r:6,grow:1,life:1.2});}}});
      if(pop){SFX.play('zap');api.banner('Κάηκε η λάμπα!','Πάνω από 12 V. Πάτα «Νέες λάμπες».');if(api.isGame()&&target&&target.checking){target.checking=false;api.game.miss('Κάηκε!','Η τάση ήταν πολύ μεγάλη.',`Χρειαζόταν V = ${fmt(target.Vneed,1)} V`);}solve();}}}
  function doLayout(){const W=api.W,H=api.H,G=sol.G;const maxB=Math.max(...G.map(g=>g.length));const sp=clamp((H-250)/Math.max(1,maxB),70,125);
    const xL=Math.max(60,W*.1),xR=W-Math.max(40,W*.08);const hh=Math.max(200,(maxB-1)*sp+170);const yT=Math.max(80,(H-90-hh)/2+40);const yB=Math.min(H-96,yT+hh);
    const rail=yT+(maxB-1)*sp/2+10;const gw=(xR-xL-60)/G.length;const el=[];const gx=[];
    G.forEach((g,gi)=>{const cx=xL+50+gw*(gi+.5);gx.push({cx,l:cx-gw*.42,r:cx+gw*.42,n:g.length});g.forEach((i,k)=>{el[i]={x:cx,y:rail+(k-(g.length-1)/2)*sp,gi};});});
    layout={xL,xR,yT,yB,rail,el,gx,sp,bat:{x:xL,y:(rail+yB)/2},sw:{x:(xL+xR)/2,y:yB}};}
  function wire(pts,ph,I){const c=ctx;c.lineJoin='round';c.lineCap='round';c.strokeStyle='#16204a';c.lineWidth=7;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();
    c.strokeStyle='#e9c46a';c.lineWidth=3;c.stroke();
    if(S.flow&&I>1e-6){c.save();c.strokeStyle='#fff6a0';c.lineWidth=5;c.setLineDash([.1,16]);c.lineDashOffset=-ph;c.stroke();c.restore();}}
  function bulb(x,y,i){const c=ctx,e=sol.el[i],b=burnt[i];const P=e.V*e.I,br=b?0:clamp(Math.sqrt(P/1.6),0,1.4);
    if(br>.02){const g=c.createRadialGradient(x,y-14,2,x,y-14,30+60*br);g.addColorStop(0,`rgba(255,240,150,${.8*Math.min(1,br)})`);g.addColorStop(1,'rgba(255,240,150,0)');c.fillStyle=g;c.beginPath();c.arc(x,y-14,30+60*br,0,7);c.fill();}
    c.fillStyle='#8a8fa3';c.fillRect(x-9,y-2,18,12);c.strokeStyle='#16204a';c.lineWidth=2;c.strokeRect(x-9,y-2,18,12);
    c.fillStyle=b?'#6b6f80':`rgb(${235+20*Math.min(1,br)|0},${235+15*Math.min(1,br)|0},${200+50*Math.min(1,br)*0|0})`;if(!b&&br>.05)c.fillStyle=`rgba(255,${240-40*Math.min(1,br)|0},${160-80*Math.min(1,br)|0},1)`;
    c.beginPath();c.arc(x,y-18,17,0,7);c.fill();c.stroke();
    c.strokeStyle=b?'#2b2f45':(br>.05?'#fff':'#7a6a40');c.lineWidth=1.8;c.beginPath();c.moveTo(x-6,y-2);c.lineTo(x-4,y-18);c.lineTo(x-1,y-14);c.lineTo(x+1,y-20);c.lineTo(x+4,y-14);c.lineTo(x+6,y-2);c.stroke();
    if(b){c.strokeStyle='#16204a';c.beginPath();c.moveTo(x-10,y-28);c.lineTo(x-2,y-20);c.lineTo(x-6,y-14);c.stroke();}}
  function resistor(x,y,i){const c=ctx;c.fillStyle='#e7d3a8';c.strokeStyle='#16204a';c.lineWidth=2;c.beginPath();c.roundRect(x-26,y-10,52,20,8);c.fill();c.stroke();
    const cols=['#8d4e2a','#000','#e53935','#ff9800','#fdd835','#43a047','#1e88e5','#8e24aa','#757575','#fff'];const r=Rv(i);const d=String(Math.round(r)).padStart(2,'0');
    [cols[+d[0]],cols[+d[1]],cols[Math.max(0,d.length-2)],'#c9a227'].forEach((cc,k)=>{c.fillStyle=cc;c.fillRect(x-16+k*9,y-10,5,20);});}
  function battery(x,y){const c=ctx;const h=Math.max(60,30+S.V*2.4);c.fillStyle='#16204a';c.beginPath();c.roundRect(x-20,y-h/2,40,h,8);c.fill();c.fillStyle='#ffb547';c.beginPath();c.roundRect(x-20,y-h/2,40,h*.3,[8,8,0,0]);c.fill();
    c.fillStyle='#16204a';c.fillRect(x-8,y-h/2-6,16,6);c.fillStyle='#fff';c.font='900 14px Inter,system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('+',x,y-h/2+h*.15);c.fillText('−',x,y+h/2-12);
    c.save();c.translate(x-30,y);c.rotate(-Math.PI/2);c.font='800 12px Inter,system-ui';c.fillStyle='#16204a';c.fillText(fmt(sol.V,1)+' V',0,0);c.restore();return h;}
  function draw(dt){const W=api.W,H=api.H,c=ctx;doLayout();const Lo=layout;
    const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#eaf1ff');bg.addColorStop(1,'#d6e2fb');c.fillStyle=bg;c.fillRect(0,0,W,H);
    c.strokeStyle='rgba(22,32,74,.06)';c.lineWidth=1;for(let x=0;x<W;x+=24){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke();}for(let y=0;y<H;y+=24){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();}
    const I=sol.I,k=60;mainPhase+=I*k*dt;sol.G.flat().forEach(i=>phase[i]+=sol.el[i].I*k*dt);
    const bh=Math.max(60,30+S.V*2.4),bt=Lo.bat.y-bh/2-6,bb=Lo.bat.y+bh/2;
    // main loop wires
    const G=sol.G,gx=Lo.gx;
    wire([[Lo.xL,bt],[Lo.xL,Lo.rail],[gx[0].l,Lo.rail]],mainPhase,I);
    for(let gi=0;gi<G.length-1;gi++)wire([[gx[gi].r,Lo.rail],[gx[gi+1].l,Lo.rail]],mainPhase,I);
    wire([[gx[G.length-1].r,Lo.rail],[Lo.xR,Lo.rail],[Lo.xR,Lo.yB],[Lo.sw.x+28,Lo.yB]],mainPhase,I);
    wire([[Lo.sw.x-28,Lo.yB],[Lo.xL,Lo.yB],[Lo.xL,bb]],mainPhase,I);
    // groups
    G.forEach((g,gi)=>{const X=gx[gi];if(g.length>1){const ys=g.map(i=>Lo.el[i].y),y0=Math.min(...ys),y1=Math.max(...ys);
        wire([[X.l,y0],[X.l,y1]],mainPhase,0);wire([[X.r,y0],[X.r,y1]],mainPhase,0);c.fillStyle='#16204a';[[X.l,Lo.rail],[X.r,Lo.rail]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,5,0,7);c.fill();});}
      g.forEach(i=>{const e=Lo.el[i];wire([[X.l,e.y],[e.x-26,e.y]],phase[i],sol.el[i].I);wire([[e.x+26,e.y],[X.r,e.y]],phase[i],sol.el[i].I);
        c.save();if(scrub===i){c.shadowColor='#7c9cff';c.shadowBlur=16;}
        if(S.kind==='bulb'){wire([[e.x-26,e.y],[e.x-9,e.y],[e.x-9,e.y+6]],phase[i],0);wire([[e.x+26,e.y],[e.x+9,e.y],[e.x+9,e.y+6]],phase[i],0);bulb(e.x,e.y+10,i);}else resistor(e.x,e.y,i);c.restore();
        const nm='$'+(S.kind==='bulb'?'Λ':'R')+'_'+(i+1)+'$';pill(ctx,e.x,e.y+(S.kind==='bulb'?36:24),`${nm} · ${Rv(i)} Ω`,scrub===i?'#7c9cff':'#fff','#16204a',11);
        if(fault?(!api.hideAns||meas.has(i)):(S.meters&&!api.hideAns)){const t1=`${fmt(sol.el[i].I,3)} A · ${fmt(sol.el[i].V,2)} V`;pill(ctx,e.x,e.y-(S.kind==='bulb'?52:24),t1,burnt[i]?'#6b6f80':'#16204a',burnt[i]?'#fff':'#ffe14d',11);}});});
    // battery & switch
    battery(Lo.bat.x,Lo.bat.y);
    const sx=Lo.sw.x,sy=Lo.yB;c.fillStyle='#16204a';c.beginPath();c.arc(sx-28,sy,6,0,7);c.arc(sx+28,sy,6,0,7);c.fill();
    c.strokeStyle='#16204a';c.lineWidth=6;c.lineCap='round';const ang=closed?0:-.6;c.beginPath();c.moveTo(sx-28,sy);c.lineTo(sx-28+56*Math.cos(ang),sy+56*Math.sin(ang));c.stroke();
    pill(c,sx,sy+26,closed?'Διακόπτης κλειστός':'Διακόπτης ανοιχτός',closed?'#16204a':'#ff3d2e','#fff',11);
    // ammeter
    const ax=(Lo.xL+gx[0].l)/2,ay=Lo.rail;c.fillStyle='#fff';c.strokeStyle='#16204a';c.lineWidth=2.5;c.beginPath();c.arc(ax,ay,17,0,7);c.fill();c.stroke();c.fillStyle='#16204a';c.font='900 14px Inter,system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('A',ax,ay+1);
    pill(c,ax,ay-30,api.hideAns&&!fault?'? A':fmt(I,3)+' A','#16204a','#fff',11);
    const hd=api.hideAns;api.hud([['V',fmt(sol.V,1)+' V'],['I',hd&&!fault?'?':fmt(I,3)+' A'],['R_{ολ}',hd?'?':isFinite(sol.Rt)?fmt(sol.Rt,1)+' Ω':'∞']]);}
  function rangesVis(){const used=new Set(groups().flat());[0,1,2,3].forEach(i=>{const el=api.$(`[data-k="R${i+1}"]`).closest('.ctl');el.style.display=used.has(i)?'':'none';});
    api.$('[data-k="V"]').closest('.ctl').style.display=S.ctl==='V'?'':'none';api.$('[data-k="I"]').closest('.ctl').style.display=S.ctl==='I'?'':'none';}
  function newRound(){const opts=api.G.level<3?['0-1','01','0']:['01-2','0-12','0-1-2','012','01-23'];
    for(let k=0;k<300;k++){api.set('topo',opts[Math.random()*opts.length|0]);const n=groups().flat().length;for(let i=0;i<4;i++)api.set('R'+(i+1),[10,15,20,25,30,40,50,60,80,100][Math.random()*10|0]);
      burnt=[0,0,0,0];closed=true;api.set('ctl','V');const who=groups().flat()[Math.random()*n|0];
      api.set('V',1);solve();const perV=sol.el[who].I;const Itarget=Math.round((.05+Math.random()*.35)*100)/100;const Vneed=Itarget/perV;
      api.set('V',Vneed);solve();const ok=Vneed>2&&Vneed<=24&&Math.max(...groups().flat().map(i=>sol.el[i].V))<=VMAX*.95;
      if(ok){target={who,I:Itarget,Vneed,checking:false};break;}}
    api.set('V',Math.max(0,Math.round((target.Vneed*(Math.random()<.5?.4:.7))*10)/10));api.set('kind','bulb');rangesVis();solve();
    api.game.goal(`Ρύθμισε την <b>τάση της πηγής</b> ώστε η λάμπα <b>$Λ_${target.who+1}$</b> να διαρρέεται από ρεύμα <b>${fmt(target.I,2)} A</b> (±3%). Πάτα <b>Έλεγχος</b>. Πρόσεχε μην καεί καμία λάμπα!`,
      `Βρες πρώτα την ολική αντίσταση $R_{ολ}$.<br>Στοιχείο σε σειρά: $V = I \\cdot R_{ολ}$.<br>Παράλληλος κλάδος: βρες την τάση του κλάδου $V = I \\cdot R$ και μετά το ολικό ρεύμα.`);}
  solve();rangesVis();
  return{
   probe:()=>({log:LOG.slice()}),probeReset(){LOG=[];},
   frame(dt){if(!api.W)return;draw(dt);},
   act(a){if(a==='reset'){burnt=[0,0,0,0];closed=true;fault=null;meas.clear();solve();return;}if(a==='fix'){burnt=[0,0,0,0];SFX.play('pop');solve();}
     if(a==='sw'){closed=!closed;SFX.play('click');solve();}
     if(a==='check'&&api.isGame()&&!api.G.busy){burnt=[0,0,0,0];closed=true;target.checking=true;solve();if(!target.checking)return;target.checking=false;const I=sol.el[target.who].I;
       if(Math.abs(I-target.I)<=target.I*.03+1e-9){const L=layout.el[target.who];api.game.win(L.x,L.y,`I = ${fmt(I,3)} A με V = ${fmt(S.V,1)} V`);}
       else api.game.miss(I<target.I?'Λίγο ρεύμα, ανέβασε την τάση':'Πολύ ρεύμα, κατέβασε την τάση',`Τώρα: ${fmt(I,3)} A`,`Χρειαζόταν V ≈ ${fmt(target.Vneed,1)} V`);}},
   exSetup(o){if(o.fault){fault=o.fault;meas.clear();solve();}},measCount:()=>meas.size,
   exMode(on){if(!on&&fault){fault=null;meas.clear();solve();}},
   change(k){if(k==='topo'||k==='kind'||k==='ctl'){rangesVis();}if(k==='kind'&&S.kind==='res')burnt=[0,0,0,0];solve();},
   mode(g){['topo','kind','ctl','R1','R2','R3','R4','I'].forEach(k=>api.disable(k,g));if(!g){target=null;burnt=[0,0,0,0];closed=true;api.set('topo','0-1');api.set('V',6);rangesVis();solve();}},
   newRound,
   hit(p){if(!layout)return null;const Lo=layout;
     if(Math.abs(p.x-Lo.bat.x)<30&&Math.abs(p.y-Lo.bat.y)<60)return fault?null:'bat';
     if(Math.abs(p.x-Lo.sw.x)<40&&Math.abs(p.y-Lo.sw.y)<30)return'swt';
     if(!api.isGame())for(const i of groups().flat()){const e=Lo.el[i];if(Math.abs(p.x-e.x)<34&&Math.abs(p.y-e.y)<34)return(fault?'m':'e')+i;}return null;},
   cursor:k=>k==='bat'?'ns-resize':k==='swt'?'pointer':'ew-resize',
   down(k,p,d){if(k[0]==='e'){scrub=+k[1];d.r0=Rv(scrub);}if(k==='bat'){d.v0=S.ctl==='V'?S.V:S.I;}},
   drag(k,p,d){if(k[0]==='e'){const i=+k[1];api.set('R'+(i+1),clamp(Math.round(d.r0+(p.x-d.x0)/2),1,200));solve();}
     if(k==='bat'){if(S.ctl==='V')api.set('V',clamp(Math.round((d.v0-(p.y-d.y0)/8)*10)/10,0,24));else api.set('I',clamp(Math.round((d.v0-(p.y-d.y0)/300)*100)/100,0,1.5));solve();}},
   up(k,p,d){scrub=null;if(k&&k[0]==='m'&&!d.moved){meas.add(+k[1]);SFX.play('click');api.xRefresh&&api.xRefresh();return;}if(k==='swt'&&!d.moved)this.act('sw');},
   tap(){api.tip();},
  };
 }});
