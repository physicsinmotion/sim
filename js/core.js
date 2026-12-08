'use strict';
/* =========================================================
   Physics Lab — core: registry, shell, controls, game, fx, plots
   ========================================================= */
const PL={sims:[],cur:null,mute:false};
const CLS={g:['Γ΄ Γυμνασίου','#ffb547'],a:['Α΄ Λυκείου','#7c9cff'],b:['Β΄ Λυκείου','#36e2c4'],c:['Γ΄ Λυκείου','#ff6fa8']};
const fmt=(v,d=1)=>{if(!isFinite(v))return'–';const r=v.toFixed(d);return(/^-0[,.]?0*$/.test(r)?r.slice(1):r).replace('.',',');};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const reg=s=>PL.sims.push(s);
const RM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}};
const DPR=()=>Math.min(2,window.devicePixelRatio||1);
const store={get(k,d){try{const v=localStorage.getItem('pl-'+k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem('pl-'+k,JSON.stringify(v));}catch(e){}}};

/* ---------------- sound ---------------- */
const SFX=(()=>{let ac=null;
  function osc(type,f0,f1,dur,vol,delay=0){const n=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.connect(g);g.connect(ac.destination);
    o.frequency.setValueAtTime(f0,n);if(f1)o.frequency.exponentialRampToValueAtTime(f1,n+dur);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(vol,n+.01);g.gain.exponentialRampToValueAtTime(.0001,n+dur);o.start(n);o.stop(n+dur+.02);}
  function noise(dur,vol,f0,f1,q,delay=0){const n=ac.currentTime+delay,len=Math.max(1,Math.floor(ac.sampleRate*dur)),buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
    const src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();src.buffer=buf;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,n);if(f1)f.frequency.exponentialRampToValueAtTime(f1,n+dur);
    g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(vol,n+.005);g.gain.exponentialRampToValueAtTime(.0001,n+dur);src.connect(f);f.connect(g);g.connect(ac.destination);src.start(n);src.stop(n+dur+.02);}
  const HAP={clack:12,thud:18,crash:25,boom:30,ding:8,bonk:14};
  return{play(k){if(PL.mute)return;try{if(HAP[k]&&navigator.vibrate)navigator.vibrate(HAP[k]);ac=ac||new(window.AudioContext||window.webkitAudioContext)();
    if(k==='clack'){noise(.06,.5,3200,1800,2);osc('sine',1500,700,.07,.2);}
    else if(k==='tick')osc('square',1700,0,.012,.025);
    else if(k==='ding'){osc('sine',1320,0,.5,.18);osc('sine',2640,0,.3,.07);}
    else if(k==='creak'){noise(.4,.09,450,260,6);osc('sawtooth',150,105,.35,.025);}
    else if(k==='whoosh')noise(.3,.12,500,1700,.8);
    else if(k==='bonk'){osc('triangle',240,110,.09,.25);noise(.05,.2,900,400,2);}
    else 
    if(k==='boom')osc('sawtooth',140,40,.3,.35);
    else if(k==='thud')osc('triangle',90,30,.18,.3);
    else if(k==='win')[523,659,784,1047].forEach((f,i)=>osc('triangle',f,0,.25,.2,i*.09));
    else if(k==='miss')osc('sine',300,170,.22,.15);
    else if(k==='click')osc('square',900,0,.04,.05);
    else if(k==='snip')osc('square',2200,600,.08,.08);
    else if(k==='pop')osc('sine',500,900,.1,.15);
    else if(k==='zap'){osc('sawtooth',1200,80,.35,.18);osc('square',60,30,.4,.15);}
    else if(k==='crash'){osc('sawtooth',200,30,.4,.3);osc('square',80,40,.3,.2,.05);}
  }catch(e){}}};})();

/* ---------------- drawing helpers ---------------- */
function shadowE(c,x,y,rx,ry,a=.22){c.save();c.fillStyle='rgba(8,14,40,'+a+')';c.beginPath();c.ellipse(x,y,Math.max(1,rx),Math.max(1,ry),0,0,7);c.fill();c.restore();}
function ball3d(c,x,y,r,col,o={}){c.save();if(o.shadow!==false)shadowE(c,x+r*.15,y+r*.95,r*.95,r*.3,.28);
  const g=c.createRadialGradient(x-r*.38,y-r*.42,r*.06,x,y,r*1.05);g.addColorStop(0,'#fff');g.addColorStop(.2,col);g.addColorStop(1,'#0b1030');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();
  if(o.num){c.fillStyle='rgba(255,255,255,.93)';c.beginPath();c.arc(x+r*.05,y+r*.05,r*.42,0,7);c.fill();c.fillStyle='#16204a';c.font='900 '+Math.round(r*.55)+'px Inter,system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(o.num,x+r*.05,y+r*.07);}
  c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.ellipse(x-r*.4,y-r*.47,r*.22,r*.13,-.6,0,7);c.fill();c.restore();}
function metalRect(c,x,y,w,h,col,rad=6){c.save();const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.35,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.4)');
  c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,rad);c.fill();c.fillStyle=g;c.fill();c.strokeStyle='#16204a';c.lineWidth=2.5;c.stroke();c.restore();}
function woodBoard(c,x,y,w,h,rad=6){c.save();const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#e3b97c');g.addColorStop(.5,'#c28b4d');g.addColorStop(1,'#8f5d2c');c.fillStyle=g;c.beginPath();c.roundRect(x,y,w,h,rad);c.fill();
  c.clip();c.strokeStyle='rgba(90,52,20,.35)';c.lineWidth=1.2;for(let k=1;k<5;k++){const yy=y+h*k/5+Math.sin(k*3.1)*2;c.beginPath();for(let xx=x;xx<=x+w;xx+=14)c.lineTo(xx,yy+Math.sin(xx*.05+k)*1.6);c.stroke();}c.restore();c.save();c.strokeStyle='#4a2c12';c.lineWidth=2.5;c.beginPath();c.roundRect(x,y,w,h,rad);c.stroke();c.restore();}
function arrow(c,x,y,dx,dy,col,lab,o={}){const m=Math.hypot(dx,dy);if(m<3)return;c.save();c.lineCap='round';
  const a=Math.atan2(dy,dx),hl=o.head||11,w=o.w||3;
  if(o.dash)c.setLineDash(o.dash);
  for(const[lw,cc]of[[w+3,'rgba(255,255,255,.85)'],[w,col]]){c.strokeStyle=cc;c.lineWidth=lw;c.beginPath();c.moveTo(x,y);c.lineTo(x+dx-Math.cos(a)*hl*.6,y+dy-Math.sin(a)*hl*.6);c.stroke();}
  c.setLineDash([]);c.fillStyle=col;c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(x+dx,y+dy);c.lineTo(x+dx-hl*Math.cos(a-.5),y+dy-hl*Math.sin(a-.5));c.lineTo(x+dx-hl*Math.cos(a+.5),y+dy-hl*Math.sin(a+.5));c.closePath();c.stroke();c.fill();
  if(lab){const off=o.off??12;const lx=x+dx+Math.cos(a)*10-Math.sin(a)*off,ly=y+dy+Math.sin(a)*10+Math.cos(a)*off;TX.draw(c,lab,lx,ly,16,col,'center','#fff');}
  c.restore();}
function pill(c,x,y,txt,bg='#fff',fg='#16204a',size=12){c.save();const m=/\$/.test(txt);c.font=`800 ${size}px Inter,system-ui`;const w=(m?TX.measure(c,txt,size+1):c.measureText(txt).width)+16,h=size+10;c.fillStyle=bg;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,h/2);c.fill();
  if(m)TX.draw(c,txt,x,y+.5,size+1,fg,'center',null);else{c.font=`800 ${size}px Inter,system-ui`;c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x,y+.5);}c.restore();return w;}
function label(c,x,y,txt,col='#16204a',size=12,align='center'){if(/\$/.test(txt)||/^[A-Za-zΑ-Ωα-ωΣΔΛ]{1,2}([_^].*)?$/.test(txt)){TX.draw(c,txt,x,y,size+2,col,align);return;}c.save();c.font=`800 ${size}px Inter,system-ui`;c.textAlign=align;c.textBaseline='middle';c.lineWidth=3.5;c.strokeStyle='rgba(255,255,255,.9)';c.strokeText(txt,x,y);c.fillStyle=col;c.fillText(txt,x,y);c.restore();}
function handle(c,x,y,dir='ns',txt){c.save();const w=txt?60:30;c.fillStyle='#fff';c.strokeStyle='#16204a';c.lineWidth=2;c.beginPath();c.roundRect(x-w/2,y-12,w,24,12);c.fill();c.stroke();c.fillStyle='#16204a';
  const ax=txt?x-w/2+14:x;
  if(dir==='ns'){c.beginPath();c.moveTo(ax-5,y-2);c.lineTo(ax,y-8);c.lineTo(ax+5,y-2);c.moveTo(ax-5,y+2);c.lineTo(ax,y+8);c.lineTo(ax+5,y+2);c.fill();}
  else{c.beginPath();c.moveTo(ax-2,y-5);c.lineTo(ax-8,y);c.lineTo(ax-2,y+5);c.moveTo(ax+2,y-5);c.lineTo(ax+8,y);c.lineTo(ax+2,y+5);c.fill();}
  if(txt){c.font='800 11px Inter,system-ui';c.textAlign='left';c.textBaseline='middle';c.fillText(txt,ax+10,y+.5);}c.restore();}
function sky(c,W,H,top,bot){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,bot);c.fillStyle=g;c.fillRect(0,0,W,H);}
function cloud(c,x,y,s,col='rgba(255,255,255,.88)'){c.fillStyle=col;c.beginPath();c.arc(x,y,s,0,7);c.arc(x+s*1.1,y+s*.2,s*.8,0,7);c.arc(x-s*1.1,y+s*.25,s*.7,0,7);c.arc(x+s*.3,y-s*.5,s*.75,0,7);c.fill();}
function spring(c,x1,y1,x2,y2,coils=12,amp=9,col='#16204a',w=2.5){const L=Math.hypot(x2-x1,y2-y1),a=Math.atan2(y2-y1,x2-x1);c.save();c.translate(x1,y1);c.rotate(a);c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.beginPath();c.moveTo(0,0);const e=Math.min(10,L*.1);c.lineTo(e,0);
  const n=coils*2;for(let i=1;i<n;i++)c.lineTo(e+(L-2*e)*i/n,(i%2?1:-1)*amp);c.lineTo(L-e,0);c.lineTo(L,0);c.stroke();c.restore();}

/* ---------------- particles ---------------- */
const FX=(()=>{let P=[];return{
  burst(x,y,o={}){if(P.length>700||RM())return;const n=o.n||16;for(let i=0;i<n;i++){const a=(o.a0??-Math.PI)+(o.spread??Math.PI)*Math.random(),v=(o.v||120)*(.4+Math.random()*.8);
    const col=Array.isArray(o.col)?o.col[i%o.col.length]:(o.col||'rgba(150,110,70,');
    P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:(o.life||.8)*(.6+Math.random()*.6),c:col,r:(o.r||3)*(.6+Math.random()*.8),grav:o.grav??520,sq:o.sq,grow:o.grow});}},
  puff(x,y,dir=1){this.burst(x,y,{n:14,a0:dir>0?-.8:Math.PI-.8,spread:1.6,v:120,col:'rgba(240,240,240,',r:6,grav:-30,grow:1,life:.7});},
  confetti(x,y){this.burst(x,y,{n:80,a0:-Math.PI/2-.8,spread:1.6,v:380,col:['rgba(255,45,111,','rgba(255,193,7,','rgba(0,145,234,','rgba(0,168,107,','rgba(124,58,237,'],r:4,sq:1,life:1.8});},
  sparks(x,y){this.burst(x,y,{n:26,a0:0,spread:Math.PI*2,v:200,col:['rgba(255,230,80,','rgba(255,140,0,','rgba(255,255,255,'],r:2.2,grav:200,life:.6});},
  draw(c,dt){P=P.filter(p=>(p.life-=dt)>0);for(const p of P){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.grav*dt;p.vx*=.985;
    c.fillStyle=p.c+Math.min(1,p.life*1.6)+')';if(p.sq)c.fillRect(p.x,p.y,p.r,p.r*1.6);else{c.beginPath();c.arc(p.x,p.y,p.r*(p.grow?1+(1-p.life)*1.5:1),0,7);c.fill();}}},
  clear(){P=[];}};})();

/* ---------------- plots ---------------- */
function plot(cv,o){const r=DPR(),w=cv.width/r,h=cv.height/r,c=cv.getContext('2d');c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,w,h);
  const L=40,B=24,T=10,R=10,pw=w-L-R,ph=h-T-B;c.strokeStyle='#26305a';c.lineWidth=1;c.strokeRect(L,T,pw,ph);
  if(o.empty){c.fillStyle='#5d6894';c.font='13px Inter,system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(o.empty,L+pw/2,T+ph/2);return;}
  const x0=o.xmin||0,x1=o.xmax,y0=o.ymin??0,y1=o.ymax;const X=v=>L+(v-x0)/(x1-x0||1)*pw,Y=v=>T+ph-(v-y0)/(y1-y0||1)*ph;
  c.font='11px Inter,system-ui';c.fillStyle='#6b78a8';
  const dd=v=>Math.abs(v)<10&&v%1?1:0;
  c.textAlign='right';c.textBaseline='middle';for(let i=0;i<=4;i++){const v=y0+(y1-y0)*i/4;c.fillText(fmt(v,dd(v)),L-5,Y(v));c.strokeStyle='rgba(38,48,90,.6)';c.beginPath();c.moveTo(L,Y(v));c.lineTo(L+pw,Y(v));c.stroke();}
  c.textAlign='center';c.textBaseline='top';for(let i=0;i<=4;i++){const v=x0+(x1-x0)*i/4;c.fillText(fmt(v,dd(v)),X(v),T+ph+5);}
  if(y0<0&&y1>0){c.strokeStyle='#3a4785';c.beginPath();c.moveTo(L,Y(0));c.lineTo(L+pw,Y(0));c.stroke();}
  const ax=t=>!t||/\$/.test(t)?t||'':t.replace(/^(\S+)/,'$$$1$$');TX.draw(c,ax(o.xl),L+pw-4,T+ph-11,14,'#b9b0e0','right',null);TX.draw(c,ax(o.yl),L+5,T+11,14,'#b9b0e0','left',null);
  c.save();c.beginPath();c.rect(L,T,pw,ph);c.clip();
  (o.series||[]).forEach(s=>{if(!s.pts||s.pts.length<1)return;c.strokeStyle=s.col;c.lineWidth=s.w||2.4;c.setLineDash(s.dash||[]);c.beginPath();s.pts.forEach((p,i)=>i?c.lineTo(X(p[0]),Y(p[1])):c.moveTo(X(p[0]),Y(p[1])));c.stroke();c.setLineDash([]);
    if(s.dot){const p=s.pts[s.pts.length-1];c.fillStyle=s.col;c.beginPath();c.arc(X(p[0]),Y(p[1]),4.5,0,7);c.fill();}});
  (o.vlines||[]).forEach(v=>{c.strokeStyle=v.col||'#ffb547';c.setLineDash([4,4]);c.beginPath();c.moveTo(X(v.x),T);c.lineTo(X(v.x),T+ph);c.stroke();c.setLineDash([]);if(v.lab){c.fillStyle=v.col||'#ffb547';c.textAlign='center';c.textBaseline='top';c.fillText(v.lab,X(v.x),T+3);}});
  (o.marks||[]).forEach(m=>{c.fillStyle=m.col||'#ffb547';c.beginPath();c.arc(X(m.x),Y(m.y),m.r||5,0,7);c.fill();});
  c.restore();}

/* ---------------- UI builders ---------------- */
const UI={
  range:(k,lab,min,max,step,val,unit='',dec=1)=>`<div class="ctl"><div class="row"><span>${lab}</span><output data-o="${k}"></output></div><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${val}" data-unit="${unit}" data-dec="${dec}" aria-label="${lab}"></div>`,
  seg:(k,opts,val,cls='')=>`<div class="seg ${cls}" data-seg="${k}">${opts.map(([v,l])=>`<button data-v="${v}" class="${String(v)===String(val)?'on':''}">${l}</button>`).join('')}</div>`,
  segRow:(k,lab,opts,val,outTxt='')=>`<div class="ctl"><div class="row"><span>${lab}</span><output data-o="${k}">${outTxt}</output></div>${UI.seg(k,opts,val)}</div>`,
  sw:(k,lab,col,on)=>`<div class="tog"><span><i class="dot" style="background:${col}"></i>${lab}</span><button class="sw ${on?'on':''}" data-sw="${k}" aria-label="${lab}"></button></div>`,
  sec:(t,inner,cls='')=>`<div class="sec ${cls}">${t?`<h4>${t}</h4>`:''}${inner}</div>`,
  res:list=>`<div class="res">${list.map(([k,l])=>`<div><small>${l}</small><b data-r="${k}">–</b></div>`).join('')}</div>`,
  plot:(k,title,tabs,val)=>`<div class="sec"><div class="graphHead"><h4>${title}</h4>${tabs?UI.seg(k,tabs,val,'sm'):''}</div><canvas class="plot" data-plot="${k}"></canvas></div>`,
  theory:html=>`<div class="sec theory"><h4>Θεωρία</h4>${html}</div>`,
  ico:{
    reset:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    play:'<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>',
    pause:'<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
    trash:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
    snd:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9a4 4 0 0 1 0 6"/></svg>',
    scissors:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/></svg>',
  },
  playBtn:'<button data-act="play" title="Εκκίνηση / Παύση" class="go blue"></button>',
};

/* ---------------- σύνδεσμοι καθηγητή: οι ρυθμίσεις ταξιδεύουν στο hash ---------------- */
const hashId=()=>location.hash.slice(1).split('?')[0];
const hashQ=()=>new URLSearchParams(location.hash.split('?')[1]||'');
function shareURL(sim,api,mode,v3){const S=api.S,def=sim.state||{},q=new URLSearchParams();
  Object.keys(def).forEach(k=>{if(k==='slow')return;const v=S[k],d=def[k];if(typeof v==='boolean'||typeof v==='string'||(typeof v==='number'&&isFinite(v))){const r=typeof v==='number'?+v.toFixed(4):v;if(r!==d)q.set(k,String(r));}});
  if(mode&&mode!=='explore')q.set('m',mode);if(v3)q.set('v','3d');
  const s=q.toString();return location.href.split('#')[0]+'#'+sim.id+(s?'?'+s:'');}
function applyQuery(sim,api,inst){const q=hashQ();if(![...q.keys()].length)return;let n=0;const def=sim.state||{},R=api.root;
  Object.keys(def).forEach(k=>{if(!q.has(k))return;let v=q.get(k);const d=def[k];
    try{const sl=R.querySelector(`[data-k="${k}"]`),sg=R.querySelector(`[data-seg="${k}"]`),sw=R.querySelector(`[data-sw="${k}"]`);
      if(typeof d==='number'){v=parseFloat(v);if(!isFinite(v)||(!sl&&!sg))return;if(sl)v=clamp(v,+sl.min,+sl.max);else if(!sg.querySelector(`[data-v="${v}"]`))return;}
      else if(typeof d==='boolean'){if(!sw)return;v=v==='true';}
      else if(typeof d==='string'){if(!sg||!sg.querySelector(`[data-v="${CSS.escape(v)}"]`))return;}
      else return;
      api.set(k,v);inst.change&&inst.change(k,v);n++;}catch(e){}});
  const m=q.get('m');if(m&&((m==='act'&&sim.activity)||(m==='game'&&sim.game))){const b=R.querySelector(`.mode [data-m="${m}"]`);if(b)b.click();}
  if(q.get('v')==='3d'&&sim.has3d)setTimeout(()=>{if(!api.dead&&inst.act)inst.act('view');},500);
  if(n||m)api.banner('Ρυθμίσεις από σύνδεσμο','Η προσομοίωση άνοιξε έτοιμη, όπως την έστειλε ο καθηγητής σου.',2800);}
function closeShare(){const d=document.getElementById('shareDlg');if(!d)return;d.remove();const b=document.querySelector('#simView .sh');if(b)b.focus({preventScroll:true});}
function openShare(sim,api){closeShare();
  const modes=[['explore','Εξερεύνηση']];if(sim.activity)modes.push(['act','Διερεύνηση']);if(sim.game)modes.push(['game','Παιχνίδι ★']);
  let mode=modes.some(m=>m[0]===api.S.mode)?api.S.mode:'explore',v3=false;
  const d=document.createElement('div');d.id='shareDlg';d.className='dlg';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Κοινοποίηση προσομοίωσης');
  d.innerHTML=`<div class="dlgb"><button class="x" aria-label="Κλείσιμο">✕</button><h3>Στείλε την προσομοίωση</h3><p>Ο σύνδεσμος (ή το QR) ανοίγει το «${sim.title}» με τις ρυθμίσεις που έχεις τώρα. Ιδανικό για να το δώσεις στους μαθητές ή να το προβάλεις.</p>
   ${modes.length>1?`<div class="lbl">Να ανοίγει σε:</div><div class="seg" data-dm>${modes.map(([v,l])=>`<button data-v="${v}" class="${v===mode?'on':''}" aria-pressed="${v===mode}">${l}</button>`).join('')}</div>`:''}
   ${sim.has3d?`<div class="tog"><span>Να ανοίγει σε 3D</span><button class="sw" data-d3 role="switch" aria-checked="false" aria-label="Να ανοίγει σε 3D"></button></div>`:''}
   <canvas class="qr" role="img" aria-label="Κωδικός QR με τον σύνδεσμο"></canvas><p class="note" data-nq style="display:none">Ο σύνδεσμος είναι πολύ μεγάλος για QR. Αντίγραψέ τον.</p>
   <input class="lnk" readonly aria-label="Σύνδεσμος"><div class="acts"><button data-s="copy">Αντιγραφή συνδέσμου</button>${navigator.share?'<button data-s="share" class="alt">Κοινοποίηση…</button>':''}<button data-s="big" class="alt">QR σε μεγάλο μέγεθος</button></div></div>`;
  document.body.appendChild(d);
  const cv=d.querySelector('canvas'),inp=d.querySelector('input');
  function refresh(){const url=shareURL(sim,api,mode,v3);inp.value=url;const ok=QR.draw(cv,url,8);cv.style.display=ok?'':'none';d.querySelector('[data-nq]').style.display=ok?'none':'';d.querySelector('[data-s=big]').style.display=ok?'':'none';}
  refresh();
  d.addEventListener('click',e=>{if(e.target===d||e.target.closest('.x')){closeShare();return;}
    const sg=e.target.closest('[data-dm] button');if(sg){mode=sg.dataset.v;d.querySelectorAll('[data-dm] button').forEach(x=>{x.classList.toggle('on',x===sg);x.setAttribute('aria-pressed',x===sg);});refresh();return;}
    const t=e.target.closest('[data-d3]');if(t){v3=!v3;t.classList.toggle('on',v3);t.setAttribute('aria-checked',v3);refresh();return;}
    const b=e.target.closest('[data-s]');if(!b)return;const k=b.dataset.s;
    if(k==='copy'){const done=()=>{b.textContent='Αντιγράφηκε ✓';setTimeout(()=>{b.textContent='Αντιγραφή συνδέσμου';},1600);};
      const old=()=>{inp.select();try{document.execCommand('copy');}catch(_){}done();};
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(inp.value).then(done,old);else old();}
    if(k==='share')navigator.share({title:sim.title+' · PiM SIM',url:inp.value}).catch(()=>{});
    if(k==='big'){d.classList.toggle('big');b.textContent=d.classList.contains('big')?'Μικρότερο QR':'QR σε μεγάλο μέγεθος';}});
  d.querySelector('.x').focus();}

/* ---------------- shell / mount ---------------- */
function mount(sim,root){
  const game=!!sim.game;
  root.innerHTML=`<div class="sim${sim.inScene?' so':''}">
   <div class="top"><button class="back" aria-label="Πίσω">←</button><div class="t"><h2>${sim.title}</h2><small>${CLS[sim.cls][0]}${sim.sub?' · '+sim.sub:''}</small></div><div class="sp"></div><button class="back sh" aria-label="Κοινοποίηση και QR" title="Κοινοποίηση και QR"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg></button><button class="back fs" aria-label="Πλήρης οθόνη" title="Πλήρης οθόνη (F)"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
    ${game||sim.activity||sim.exercises?`<div class="mode" role="tablist" aria-label="Τρόπος"><button data-m="explore" class="on">Εξερεύνηση</button><button data-try>Δοκίμασε ▸</button>${sim.activity?'<button data-m="act" class="sub">Διερεύνηση</button>':''}${sim.exercises?'<button data-m="ex" class="sub">Ασκήσεις</button>':''}${game?'<button data-m="game" class="sub">Παιχνίδι ★</button>':''}</div>`:''}</div>
   <div class="scene"><canvas></canvas><div class="ov hud"></div>${sim.overlay||''}
    <div class="ov game"><div class="lv" data-g="toggle" title="Σύμπτυξη"><span>▾ Επίπεδο <span data-g="lv">1</span></span><span class="stars" data-g="sc">★ 0</span></div><div class="goal" data-g="goal"></div><div class="tries" data-g="tries"></div><div class="acts" data-g="acts">${sim.gameActs||''}</div><div class="hint" data-g="hint">Θέλω βοήθεια</div><div class="hintTxt" data-g="hintTxt"></div></div>
    <div class="ov actbox" role="region" aria-label="Διερεύνηση" aria-live="polite"></div>
    ${sim.coach?`<div class="ov coach">${sim.coach}</div>`:''}<div class="ov banner"></div><div class="tip"></div>
    <div class="ov bar">${sim.bar||''}<button data-act="tools" title="Εργαλεία"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17 17 3l4 4L7 21z"/><path d="m7 13 2 2m1-5 2 2m1-5 2 2"/></svg></button><button data-act="fsx" class="fsx" title="Έξοδος από πλήρη οθόνη"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg></button><button data-act="snd" class="${PL.mute?'':'on'}" title="Ήχος">${UI.ico.snd}</button></div></div>
   <aside class="panel">${sim.panel||''}</aside></div>`;
  const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
  const cv=$('.scene>canvas'),ctx=cv.getContext('2d'),scene=$('.scene');
  /* accessibility */
  cv.setAttribute('role','img');cv.setAttribute('aria-label',sim.title+': διαδραστική προσομοίωση. Χρησιμοποίησε τα χειριστήρια στο πλάι για να αλλάξεις τις τιμές.');
  $('.banner').setAttribute('role','status');$('.banner').setAttribute('aria-live','polite');$('.hud').setAttribute('aria-hidden','true');
  root.querySelectorAll('button[title]:not([aria-label])').forEach(b=>b.setAttribute('aria-label',b.title));
  root.querySelectorAll('.sw').forEach(b=>{b.setAttribute('role','switch');b.setAttribute('aria-checked',b.classList.contains('on'));});
  root.querySelectorAll('.seg button,.mode button').forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('on')));
  new MutationObserver(ms=>ms.forEach(m=>{const b=m.target;if(b.classList.contains('sw'))b.setAttribute('aria-checked',b.classList.contains('on'));else if(b.closest&&b.closest('.seg,.mode'))b.setAttribute('aria-pressed',b.classList.contains('on'));})).observe(root,{subtree:true,attributes:true,attributeFilter:['class']});
  const S=sim.state?structuredClone(sim.state):{};S.mode='explore';
  const api={root,$,$$,cv,ctx,S,W:0,H:0,dt:0,
    isGame:()=>S.mode==='game'&&!api.dead,
    set(k,v){S[k]=v;const el=root.querySelector(`[data-k="${k}"]`);if(el){el.value=v;paint(el);}
      const sg=root.querySelector(`[data-seg="${k}"]`);if(sg)sg.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v==String(v)));
      const sw=root.querySelector(`[data-sw="${k}"]`);if(sw)sw.classList.toggle('on',!!v);},
    out(k,t){const e=root.querySelector(`[data-r="${k}"]`);if(e)e.textContent=api.hideAns&&sim.secret&&sim.secret.includes(k)?'?':t;},
    outO(k,t){const e=root.querySelector(`[data-o="${k}"]`);if(e)e.textContent=t;},
    disable(k,d){const el=root.querySelector(`[data-k="${k}"]`);if(el)el.disabled=d;const sg=root.querySelector(`[data-seg="${k}"]`);if(sg)sg.style.opacity=d?.4:1,sg.style.pointerEvents=d?'none':'';},
    hud(rows){const h=rows.map(([k,v])=>`<b>${/\$/.test(k)?k:'$'+k+'$'}</b><span>${api.hideAns&&sim.secretHud&&sim.secretHud.includes(k)?'?':v}</span>`).join('');if(h!==api._hh){api._hh=h;$('.hud').innerHTML=h;}},
    tip(x,y,html){const t=$('.tip');if(!html){t.style.display='none';return;}t.innerHTML=html;t.style.left=x+'px';t.style.top=y+'px';t.style.display='block';},
    banner(a,b,ms=1500){const el=$('.banner');el.innerHTML=a+(b?`<small>${b}</small>`:'');el.classList.add('show');clearTimeout(api._bt);api._bt=setTimeout(()=>el.classList.remove('show'),ms);},
    shake(){cv.classList.remove('shake');void cv.offsetWidth;cv.classList.add('shake');},
    coachOff(){const c=$('.coach');if(c)c.style.display='none';},
    tick(){if(api._pt>=.066||!api._pinit){api._pt=0;api._pinit=1;return true;}return false;},
    plot(k,o){const c=root.querySelector(`[data-plot="${k}"]`);if(c&&c.width)plot(c,o);},
    btn(act,html,on){const b=root.querySelector(`[data-act="${act}"]`);if(b){if(html!=null)b.innerHTML=html;if(on!=null)b.classList.toggle('on',on);}},
  };
  function paint(el){el.style.setProperty('--p',(el.value-el.min)/(el.max-el.min)*100+'%');const o=root.querySelector(`[data-o="${el.dataset.k}"]`);if(o)o.textContent=fmt(+el.value,+el.dataset.dec)+(el.dataset.unit?' '+el.dataset.unit:'');}
  /* game */
  const G={level:1,score:0,tries:3,busy:false};
  api.G=G;
  api.game={
    goal(html,hint){$('[data-g=goal]').innerHTML=html;$('[data-g=hintTxt]').innerHTML=hint||'';$('[data-g=hint]').style.display=hint?'':'none';$('[data-g=hintTxt]').style.display='none';render();},
    round(){G.tries=3;G.busy=false;FX.clear();inst.newRound&&inst.newRound();render();},
    win(x,y,sub){if(G.busy)return;const st=G.tries;G.score+=st;G.level++;G.busy=true;if(G.score>store.get('best-'+sim.id,0))store.set('best-'+sim.id,G.score);
      api.banner(st===3?'Τέλειο! ★★★':st===2?'Μπράβο! ★★':'Το βρήκες! ★',sub||`+${st} αστέρια`,1800);if(x!=null)FX.confetti(x,y);SFX.play('win');render();setTimeout(()=>{if(api.isGame())api.game.round();},2100);},
    miss(title,sub,reveal){if(G.busy)return;G.tries--;render();SFX.play('miss');
      if(G.tries<=0){G.busy=true;api.banner('Τέλος προσπαθειών',reveal,2600);setTimeout(()=>{if(api.isGame())api.game.round();},2800);}else api.banner(title,sub);},
  };
  function render(){$('[data-g=lv]').textContent=G.level;$('[data-g=sc]').textContent='★ '+G.score;$('[data-g=tries]').innerHTML=[0,1,2].map(i=>`<i class="${i<3-G.tries?'used':''}"></i>`).join('');}
  $('[data-g=toggle]').onclick=()=>$('.game').classList.toggle('min');
  $('[data-g=hint]').onclick=()=>{const h=$('[data-g=hintTxt]');h.style.display=h.style.display==='block'?'none':'block';};

  const inst=sim.build(api);api.inst=inst;
  /* wiring */
  $$('input[type=range][data-k]').forEach(el=>{S[el.dataset.k]??=+el.value;el.value=S[el.dataset.k];paint(el);
    el.addEventListener('input',()=>{S[el.dataset.k]=+el.value;paint(el);inst.change&&inst.change(el.dataset.k,+el.value);});});
  $$('[data-seg]').forEach(sg=>sg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=sg.dataset.seg;let v=b.dataset.v;if(v!==''&&!isNaN(v))v=+v;
    S[k]=v;sg.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));SFX.play('click');inst.change&&inst.change(k,v);}));
  $$('[data-sw]').forEach(sw=>{const k=sw.dataset.sw;S[k]??=sw.classList.contains('on');sw.classList.toggle('on',!!S[k]);
    sw.onclick=()=>{S[k]=!S[k];sw.classList.toggle('on',S[k]);SFX.play('click');inst.change&&inst.change(k,S[k]);};});


  /* ===== Απλή προβολή: λίγα χειριστήρια, τα υπόλοιπα στο «Περισσότερα» ===== */
  (function simple(){const P=$('.panel');if(!P)return;const N=sim.simpleN||3,keys=sim.simple||null;
    const mq=matchMedia('(max-width:860px),(max-width:960px) and (orientation:landscape) and (max-height:520px)');
    const tabbed=()=>P.classList.toggle('tabbed',mq.matches);tabbed();mq.addEventListener&&mq.addEventListener('change',tabbed);
    if(store.get('all',0))P.classList.add('all');
    const hid=el=>{for(let e=el;e&&e!==P;e=e.parentElement)if(e.style.display==='none')return true;return false;};
    const btn=document.createElement('button');btn.className='morebtn';btn.dataset.tab='set';
    const lab=()=>{btn.textContent=P.classList.contains('all')?'▴ Λιγότερα':'▾ Περισσότερα (γράφημα, θεωρία, ρυθμίσεις)';};lab();
    btn.onclick=()=>{P.classList.toggle('all');store.set('all',P.classList.contains('all')?1:0);lab();SFX.play('click');setTimeout(()=>{resize();if(inst.resize)inst.resize();},40);};
    let first=[...P.children].find(k=>k.dataset.tab&&k.dataset.tab!=='set');first?P.insertBefore(btn,first):P.appendChild(btn);
    function run(){
      const ex=S.mode==='explore'||!S.mode,ctls=[...P.querySelectorAll('.ctl')].filter(c=>c.querySelector('input[type=range]')),vis=ctls.filter(c=>!hid(c)&&!(ex&&c.querySelector('input[type=range]').disabled)),keyOf=c=>c.querySelector('input[type=range]').dataset.k;
      let pri=[];if(keys)keys.forEach(k=>{const c=vis.find(x=>keyOf(x)===k);if(c&&pri.length<N&&!pri.includes(c))pri.push(c);});
      if(!pri.length)pri=vis.slice(0,N);
      if(!ex)pri=vis.slice();
      ctls.forEach(c=>c.classList.toggle('adv',!pri.includes(c)));
      P.querySelectorAll('.tog,p.note').forEach(e=>{if(!e.closest('.sec.theory'))e.classList.add('adv');});
      const rows=[...P.querySelectorAll('.res>div')];let n=0;rows.forEach(r=>{const h=hid(r);if(!h&&n<2){r.classList.remove('advr');n++;}else r.classList.add('advr');});
      P.querySelectorAll('.sec').forEach(sc=>{if(sc.querySelector('canvas.plot')||sc.classList.contains('theory')){sc.classList.add('adv2');return;}
        if(sc.querySelector('.res'))return;
        const kids=[...sc.children].filter(k=>k.tagName!=='H4');sc.classList.toggle('adv',kids.length>0&&kids.every(k=>k.classList.contains('adv')));});
      let any=!!P.querySelector('.adv:not(.sec),.adv2,.advr');btn.style.display=any?'':'none';}
    let q=0;const sched=()=>{cancelAnimationFrame(q);q=requestAnimationFrame(run);};
    new MutationObserver(sched).observe(P,{subtree:true,attributes:true,attributeFilter:['style','disabled']});P.addEventListener('click',sched);const md=$('.mode');md&&md.addEventListener('click',()=>{setTimeout(sched,30);setTimeout(sched,400);});run();api.simplify=run;})();
  /* ===== Κοινή εργαλειοθήκη: χρονόμετρο, γωνιόμετρο, μετροταινία, στιγμιότυπο ===== */
  const TBX=(()=>{const NS='http://www.w3.org/2000/svg',T={open:false};
    const box=document.createElement('div');box.className='tbx';scene.appendChild(box);
    const tray=document.createElement('div');tray.className='tbtray';box.appendChild(tray);
    const svg=document.createElementNS(NS,'svg');svg.setAttribute('class','tbsvg');box.appendChild(svg);
    const el=(n,a,par=svg)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);par.appendChild(e);return e;};
    const lead=el('line',{stroke:'#fff','stroke-width':2,'stroke-dasharray':'3 4',opacity:.85});lead.style.display='none';const ldot=el('circle',{r:5,fill:'rgba(255,255,255,.55)'});ldot.style.display='none';
    const drag=(h,f)=>{h.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();h.setPointerCapture(e.pointerId);const r=scene.getBoundingClientRect(),lift=e.pointerType==='touch'?64:0;
      const mv=ev=>{const x=ev.clientX-r.left,y=ev.clientY-r.top;f(x,y-lift);if(lift){lead.setAttribute('x1',x);lead.setAttribute('y1',y-lift);lead.setAttribute('x2',x);lead.setAttribute('y2',y);ldot.setAttribute('cx',x);ldot.setAttribute('cy',y);lead.style.display=ldot.style.display='';}};
      if(lift)mv(e);h.addEventListener('pointermove',mv);const up=()=>{h.removeEventListener('pointermove',mv);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up);lead.style.display=ldot.style.display='none';};h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up);});};
    const crossE=[];const cross=g=>{const e=el('path',{stroke:'#16204a','stroke-width':1.6,fill:'none','pointer-events':'none'},g);crossE.push(e);return e;};
    const setCross=(e,x,y)=>e.setAttribute('d',`M${x-9} ${y}H${x+9}M${x} ${y-9}V${y+9}`);
    const W=()=>scene.clientWidth,H=()=>scene.clientHeight;
    /* χρονόμετρο */
    const sw=document.createElement('div');sw.className='tbw';sw.style.display='none';sw.innerHTML='<div class="tbh"><span>⏱ Χρονόμετρο</span><b data-x>✕</b></div><div class="swd">00:00.00</div><div class="swb"><button data-s>Έναρξη</button><button data-r>Μηδέν</button></div>';box.appendChild(sw);
    let t0=0,acc=0,runw=false;const swd=sw.querySelector('.swd'),sb=sw.querySelector('[data-s]');
    const swt=()=>acc+(runw?performance.now()-t0:0),swf=()=>{const t=swt()/1000,m=Math.floor(t/60);swd.textContent=String(m).padStart(2,'0')+':'+(t%60).toFixed(2).padStart(5,'0');};
    sb.onclick=()=>{if(runw){acc+=performance.now()-t0;runw=false;sb.textContent='Συνέχεια';}else{t0=performance.now();runw=true;sb.textContent='Στοπ';}SFX.play('click');swf();};
    sw.querySelector('[data-r]').onclick=()=>{acc=0;runw=false;sb.textContent='Έναρξη';swf();};
    sw.querySelector('[data-x]').onclick=()=>show('sw',false);
    drag(sw.querySelector('.tbh'),(x,y)=>{sw.style.left=clamp(x-60,0,W()-sw.offsetWidth)+'px';sw.style.top=clamp(y-12,0,H()-sw.offsetHeight)+'px';});
    sw.style.left='12px';sw.style.top='128px';
    const iv=setInterval(()=>{if(!box.isConnected){clearInterval(iv);return;}if(runw)swf();updTp();},50);
    /* γωνιόμετρο */
    const gp=el('g',{});gp.style.display='none';const P={x:0,y:0,a1:0,a2:Math.PI/3,L:90,init:false};
    const l1=el('line',{stroke:'#ffd400','stroke-width':3,'stroke-linecap':'round'},gp),l2=el('line',{stroke:'#ffd400','stroke-width':3,'stroke-linecap':'round'},gp),arc=el('path',{fill:'rgba(255,212,0,.22)',stroke:'#ffd400','stroke-width':1.5},gp),
      tx=el('text',{fill:'#fff','font-size':15,'font-weight':800,'text-anchor':'middle','paint-order':'stroke',stroke:'#16204a','stroke-width':4},gp),
      hc=el('circle',{r:12,fill:'rgba(255,255,255,.75)',stroke:'#16204a','stroke-width':2.5,class:'tbh2'},gp),h1=el('circle',{r:11,fill:'rgba(255,212,0,.7)',stroke:'#16204a','stroke-width':2.5,class:'tbh2'},gp),h2=el('circle',{r:11,fill:'rgba(255,212,0,.7)',stroke:'#16204a','stroke-width':2.5,class:'tbh2'},gp);
    const xc=cross(gp),x1=cross(gp),x2=cross(gp);
    function updPr(){const x=P.x,y=P.y,e1=[x+P.L*Math.cos(P.a1),y-P.L*Math.sin(P.a1)],e2=[x+P.L*Math.cos(P.a2),y-P.L*Math.sin(P.a2)];
      l1.setAttribute('x1',x);l1.setAttribute('y1',y);l1.setAttribute('x2',e1[0]);l1.setAttribute('y2',e1[1]);l2.setAttribute('x1',x);l2.setAttribute('y1',y);l2.setAttribute('x2',e2[0]);l2.setAttribute('y2',e2[1]);
      setCross(xc,x,y);setCross(x1,e1[0],e1[1]);setCross(x2,e2[0],e2[1]);hc.setAttribute('cx',x);hc.setAttribute('cy',y);h1.setAttribute('cx',e1[0]);h1.setAttribute('cy',e1[1]);h2.setAttribute('cx',e2[0]);h2.setAttribute('cy',e2[1]);
      let d=((P.a2-P.a1)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);const sg=d>Math.PI;const ang=sg?2*Math.PI-d:d,r=34,s1=sg?P.a2:P.a1,s2=s1+ang;
      arc.setAttribute('d',`M${x} ${y}L${x+r*Math.cos(s1)} ${y-r*Math.sin(s1)}A${r} ${r} 0 ${ang>Math.PI?1:0} 0 ${x+r*Math.cos(s2)} ${y-r*Math.sin(s2)}Z`);
      const m=s1+ang/2;tx.setAttribute('x',x+(r+24)*Math.cos(m));tx.setAttribute('y',y-(r+24)*Math.sin(m)+5);tx.textContent=fmt(ang*180/Math.PI,1)+'°';}
    drag(hc,(px,py)=>{P.x=clamp(px,14,W()-14);P.y=clamp(py,14,H()-14);updPr();});
    drag(h1,(px,py)=>{P.a1=Math.atan2(-(py-P.y),px-P.x);updPr();});drag(h2,(px,py)=>{P.a2=Math.atan2(-(py-P.y),px-P.x);updPr();});
    /* μετροταινία */
    const gt=el('g',{});gt.style.display='none';const Q={ax:0,ay:0,bx:0,by:0};
    const tl=el('line',{stroke:'#00ff9d','stroke-width':3,'stroke-dasharray':'8 5','stroke-linecap':'round'},gt),tt=el('text',{fill:'#fff','font-size':15,'font-weight':800,'text-anchor':'middle','paint-order':'stroke',stroke:'#16204a','stroke-width':4},gt),
      ta=el('circle',{r:11,fill:'rgba(0,255,157,.6)',stroke:'#16204a','stroke-width':2.5,class:'tbh2'},gt),tb=el('circle',{r:11,fill:'rgba(0,255,157,.6)',stroke:'#16204a','stroke-width':2.5,class:'tbh2'},gt);
    const xa=cross(gt),xb=cross(gt);
    function updTp(){if(gt.style.display==='none')return;const k=inst.pxm?inst.pxm():0;tl.setAttribute('x1',Q.ax);tl.setAttribute('y1',Q.ay);tl.setAttribute('x2',Q.bx);tl.setAttribute('y2',Q.by);
      setCross(xa,Q.ax,Q.ay);setCross(xb,Q.bx,Q.by);ta.setAttribute('cx',Q.ax);ta.setAttribute('cy',Q.ay);tb.setAttribute('cx',Q.bx);tb.setAttribute('cy',Q.by);tt.setAttribute('x',(Q.ax+Q.bx)/2);tt.setAttribute('y',(Q.ay+Q.by)/2-12);
      tt.textContent=k?fmt(Math.hypot(Q.bx-Q.ax,Q.by-Q.ay)/k,2)+' m':'–';}
    drag(ta,(x,y)=>{Q.ax=clamp(x,6,W()-6);Q.ay=clamp(y,6,H()-6);updTp();});drag(tb,(x,y)=>{Q.bx=clamp(x,6,W()-6);Q.by=clamp(y,6,H()-6);updTp();});
    const SHOW={sw:false,pr:false,tp:false};
    function show(k,on){SHOW[k]=on;if(k==='sw')sw.style.display=on?'':'none';
      if(k==='pr'){if(on&&!P.init){P.x=W()*.5;P.y=H()*.55;P.init=true;}gp.style.display=on?'':'none';updPr();}
      if(k==='tp'){if(on&&!Q.ax){Q.ax=W()*.3;Q.ay=H()*.5;Q.bx=W()*.6;Q.by=H()*.5;}gt.style.display=on?'':'none';updTp();}
      tray.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',!!SHOW[b.dataset.t]));}
    function build(){tray.innerHTML='';[['sw','⏱','Χρονόμετρο'],['pr','📐','Γωνιόμετρο'],['tp','📏','Μετροταινία'],['ss','📷','Στιγμιότυπο']].forEach(([k,ic,lab])=>{if(k==='tp'&&!inst.pxm)return;
      const b=document.createElement('button');b.dataset.t=k;b.innerHTML=ic+'<span>'+lab+'</span>';b.title=lab;b.onclick=e=>{e.stopPropagation();SFX.play('click');
        if(k==='ss'){cv.toBlob(bl=>{if(!bl)return;const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='PiM-'+sim.id+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);api.banner('Στιγμιότυπο','Αποθηκεύτηκε η εικόνα.',1800);});}else show(k,!SHOW[k]);};tray.appendChild(b);});}
    T.toggle=()=>{T.open=!T.open;if(T.open)build();tray.style.display=T.open?'flex':'none';if(!T.open){['sw','pr','tp'].forEach(k=>show(k,false));}};
    tray.style.display='none';return T;})();
  {let lt=0;root.addEventListener('input',e=>{if(e.target.type!=='range')return;const n=performance.now();if(n-lt<70)return;lt=n;SFX.play('tick');if(navigator.vibrate)navigator.vibrate(4);},{capture:true});}
  const ac=new AbortController();api.signal=ac.signal;
  root.addEventListener('click',e=>{if(api.dead)return;const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
    if(a==='snd'){PL.mute=!PL.mute;b.classList.toggle('on',!PL.mute);return;}if(a==='fsx'){api.fullscreen();return;}if(a==='tools'){TBX.toggle();b.classList.toggle('on',TBX.open);SFX.play('click');return;}inst.act&&inst.act(a,b);},{signal:ac.signal});
  $('.back').onclick=()=>go('home');$('.sh').onclick=()=>openShare(sim,api);
  const fsBtn=$('.fs');if(!document.fullscreenEnabled)fsBtn.style.display='none';
  api.fullscreen=()=>{try{if(document.fullscreenElement){document.exitFullscreen();screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock();}else{const r=root.querySelector('.sim').requestFullscreen();if(r&&r.then&&matchMedia('(max-width:860px)').matches)r.then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{});}}catch(e){}};fsBtn.onclick=api.fullscreen;
  const tryB=$('[data-try]');if(tryB)tryB.onclick=()=>{SFX.play('click');const f=$('.mode .sub');f&&f.click();};
  $$('.mode button[data-m]').forEach(b=>b.onclick=()=>{S.mode=b.dataset.m;$$('.mode button[data-m]').forEach(x=>x.classList.toggle('on',x===b));$('.mode').classList.toggle('tr',S.mode!=='explore');
    const gm=S.mode==='game',am=S.mode==='act',xm=S.mode==='ex';$('.game').classList.toggle('show',gm);$('.actbox').classList.toggle('show',am||xm);api.hideAns=false;XS.i=-1;if(inst.exMode)inst.exMode(xm);FX.clear();api.tip();inst.mode&&inst.mode(gm);if(xm){api.coachOff();xRender();}if(gm){G.level=1;G.score=0;api.game.round();}
    if(am){api.coachOff();if(ACT.i>=sim.activity.length){ACT.i=0;ACT.ans={};ACT.perm={};}enterStep();}});
  /* ---------- Διερεύνηση (guided inquiry) ---------- */
  const ACT={i:0,ans:{},ok:false,t:0};api.ACT=ACT;
  const KIND={predict:'Πρόβλεψε',do:'Δοκίμασε',explain:'Εξήγησε'};
  function enterStep(){ACT.ok=false;ACT.t=0;const s=sim.activity[ACT.i];if(s){inst.probeReset&&inst.probeReset();try{s.setup&&s.setup(api);}catch(e){console.error(e);}}actRender();}
  function actRender(){const box=$('.actbox'),steps=sim.activity;if(!box||!steps)return;const min=box.classList.contains('min')?' ':'';
    if(ACT.i>=steps.length){const preds=steps.map((s,i)=>s.kind==='predict'?[s,i]:null).filter(Boolean);
      box.innerHTML=`<div class="ah" data-a="min"><span>Διερεύνηση ολοκληρώθηκε</span><span class="tag do">✓</span></div><div class="at">Μπράβο! Δες πώς πήγαν οι προβλέψεις σου:</div>`+
        preds.map(([s,i])=>{const ok=ACT.ans[i]===s.correct;return`<div class="sum ${ok?'y':'n'}">${ok?'✓':'✗'} ${s.short}: <b>${s.choices[ACT.ans[i]]??'–'}</b>${ok?'':`<br><small>Σωστό: ${s.choices[s.correct]}</small>`}</div>`;}).join('')+
        `<div class="acts"><button data-a="restart" class="alt">Ξανά από την αρχή</button></div>`;store.set('act-'+sim.id,1);return;}
    const s=steps[ACT.i],a=ACT.ans[ACT.i];let h=`<div class="ah" data-a="min"><span>▾ Διερεύνηση · ${ACT.i+1}/${steps.length}</span><span class="tag ${s.kind}">${KIND[s.kind]}</span></div><div class="dots">${steps.map((_,i)=>`<i class="${i<=ACT.i?'on':''}"></i>`).join('')}</div><div class="at">${s.text}</div>`;
    if(s.choices){ACT.perm=ACT.perm||{};const ord=ACT.perm[ACT.i]||(ACT.perm[ACT.i]=s.choices.map((_,i)=>i).sort(()=>Math.random()-.5));h+=ord.map(i=>[s.choices[i],i]).map(([c,i])=>{let cl='ch';if(a!=null){if(s.kind==='explain'){if(i===s.correct)cl+=' right';else if(i===a)cl+=' wrong';}else if(i===a)cl+=' pick';}return`<button class="${cl}" data-c="${i}" ${a!=null?'disabled':''}>${c}</button>`;}).join('');
      if(a!=null){if(s.kind==='predict')h+=`<div class="fb info">Η πρόβλεψή σου καταγράφηκε. Τώρα ας το ελέγξουμε!</div>`;else h+=`<div class="fb ${a===s.correct?'ok':'no'}">${a===s.correct?'Σωστά! ':'Όχι ακριβώς. '}${s.why||''}</div>`;
        h+=`<div class="acts"><button data-a="next">Συνέχεια →</button></div>`;}}
    else if(s.kind==='do'){h+=`<div class="wait ${ACT.ok?'ok':''}">${ACT.ok?'✓ Το έκανες!'+(s.done?' '+s.done:''):'Περιμένω να το δοκιμάσεις στην προσομοίωση…'}</div>`+(s.hint&&!ACT.ok?`<div class="hint" data-a="hint">Βοήθεια</div><div class="hintTxt">${s.hint}</div>`:'')+
      `<div class="acts">${ACT.ok?'<button data-a="next">Συνέχεια →</button>':'<button data-a="next" class="alt">Παράλειψη</button>'}</div>`;}
    box.innerHTML=h;}
  api.act={render:actRender};
  $('.actbox').addEventListener('click',e=>{const c=e.target.closest('[data-c]'),a=e.target.closest('[data-a]');
    if(c&&!c.disabled){ACT.ans[ACT.i]=+c.dataset.c;const s=sim.activity[ACT.i];SFX.play(s.kind==='explain'?(+c.dataset.c===s.correct?'win':'miss'):'pop');actRender();return;}
    if(!a)return;const k=a.dataset.a;if(k==='min'){$('.actbox').classList.toggle('min');return;}
    if(k==='hint'){const t=a.nextElementSibling;if(t)t.style.display=t.style.display==='block'?'none':'block';return;}
    if(k==='next'){ACT.i++;SFX.play('click');enterStep();}if(k==='restart'){ACT.i=0;ACT.ans={};ACT.perm={};enterStep();}});
  api.actTick=dt=>{if(S.mode!=='act'||api.dead)return;const s=sim.activity[ACT.i];if(!s||s.kind!=='do'||ACT.ok)return;ACT.t+=dt;if(ACT.t<.3)return;ACT.t=0;
    let ok=false;try{ok=!!s.check(Object.assign({S},inst.probe?inst.probe():{}));}catch(e){}
    if(ok){ACT.ok=true;SFX.play('win');FX.confetti(api.W/2,api.H*.4);actRender();}};
  /* ---------- Ασκήσεις βιβλίου ---------- */
  const XS={i:-1,vals:{},st:{},tries:0,solved:false,shown:false},EXS=sim.exercises||[];
  api.hideAns=false;api.xRefresh=()=>{if(XS.i>=0&&EXS[XS.i]&&EXS[XS.i].fault&&!XS.solved&&!XS.shown)xRender();};
  const xDone=e=>store.get('ex-'+e.id,0);
  const xNum=v=>{const t=String(v||'').replace(/−/g,'-').replace(',','.').replace(/[^0-9.\-eE+]/g,'');const n=parseFloat(t);return isFinite(n)?n:NaN;};
  function xSetup(o,simo){inst.act&&inst.act('reset');if(simo&&inst.exSetup)inst.exSetup(simo);for(const k in o){api.set(k,o[k]);inst.change&&inst.change(k,o[k]);}inst.change&&inst.change('_x');}
  function xUnlock(){if(!api.hideAns)return;api.hideAns=false;inst.change&&inst.change('_x');}
  function xRender(){const box=$('.actbox');if(!box||!EXS.length)return;const min=box.classList.contains('min');
    if(XS.i<0){const n=EXS.filter(xDone).length;
      box.innerHTML=`<div class="ah" data-x="min"><span>▾ Ασκήσεις του βιβλίου</span><span class="tag do">${n}/${EXS.length}</span></div><div class="at">Λύσε την άσκηση <b>πρώτα στο χαρτί</b>. Μετά γράψε τα αποτελέσματα και δες την κίνηση για να ελέγξεις.</div>`+
        EXS.map((e,i)=>`<button class="ch" data-xo="${i}">${xDone(e)?'✓ ':''}<b>${e.title}</b><br><small>${e.sec}</small></button>`).join('');return;}
    const e=EXS[XS.i];let h=`<div class="ah" data-x="min"><span>▾ ${e.title}</span><span class="tag predict">${e.fault?'Μετρήσεις: '+(inst.measCount?inst.measCount():0):(XS.i+1)+'/'+EXS.length}</span></div><div class="at">${e.text}</div>`;
    if(e.fault){const F=e.fault,els=[...new Set(e.setup.topo.replace(/-/g,'').split('').map(Number))],mc=inst.measCount?inst.measCount():0;
      h+=`<div class="xq"><span>Μετρήσεις που έκανες: <b>${mc}</b> · Πάτα πάνω σε ένα στοιχείο για να μετρήσεις $V$ και $I$.</span></div>`;
      h+=`<div class="xq"><span>Ποιο στοιχείο είναι χαλασμένο;</span><span class="xpick">`+els.map(i=>`<button data-xp="${i}" class="${XS.pick===i?'on':''}" ${XS.solved||XS.shown?'disabled':''}>$R_${i+1}$</button>`).join('')+`</span></div>`;
      h+=`<div class="xq"><span>Τι βλάβη έχει;</span><span class="xpick"><button data-xt="open" class="${XS.ft==='open'?'on':''}" ${XS.solved||XS.shown?'disabled':''}>Διακοπή (ανοιχτό)</button><button data-xt="short" class="${XS.ft==='short'?'on':''}" ${XS.solved||XS.shown?'disabled':''}>Βραχυκύκλωμα</button></span></div>`;}
    else h+=e.ask.map((q,j)=>{const st=XS.st[j]||'';return`<label class="xq"><span>${q.label}</span><span class="xi"><input inputmode="decimal" autocomplete="off" data-xi="${j}" class="${st}" value="${(XS.vals[j]??'').toString().replace(/"/g,'')}" ${st==='ok'||XS.shown?'disabled':''} aria-label="${q.label.replace(/\$/g,'')}"><em>${q.unit||''}</em><i class="xm ${st}"></i></span></label>`;}).join('');
    if(XS.solved)h+=`<div class="fb ok">Σωστά! ${e.fault?'Βρήκες τη βλάβη με '+(inst.measCount?inst.measCount():0)+' μετρήσεις'+((inst.measCount?inst.measCount():0)<=e.fault.par?' (εξαιρετικά!).':'.'):'Έλυσες την άσκηση.'}${e.after?' '+e.after:''}</div>`;
    else if(XS.msg)h+=`<div class="fb no">${XS.msg}</div>`;
    if(XS.shown)h+=`<div class="fb info"><b>Λύση</b><br>${e.sol}${e.after?'<br><br>'+e.after:''}</div>`;
    h+=`<div class="acts">`+(XS.solved||XS.shown?'':'<button data-x="check">Έλεγχος</button>')+(XS.solved||XS.shown?'<button data-x="watch">▶ Δες την κίνηση</button>':'')+`</div>`;
    if(!XS.solved&&!XS.shown){h+=`<div class="hint" data-x="hint">Βοήθεια</div><div class="hintTxt">${e.hint}</div>`;if(XS.tries>=2)h+=`<div class="hint" data-x="sol">Δείξε μου τη λύση</div>`;}
    h+=`<div class="hint" data-x="list">← Όλες οι ασκήσεις</div>`;box.innerHTML=h;if(min)box.classList.add('min');}
  function xOpen(i){const e=EXS[i];XS.pick=null;XS.ft=null;XS.i=i;XS.vals={};XS.st={};XS.tries=0;XS.solved=false;XS.shown=false;XS.msg='';api.hideAns=true;xSetup(e.setup,e.sim);xRender();$('.actbox').classList.remove('min');}
  function xCheck(){const e=EXS[XS.i];let all=true;XS.msg='';
    if(e.fault){all=XS.pick===e.fault.bad&&XS.ft===e.fault.type;if(XS.pick==null||!XS.ft){XS.msg='Διάλεξε στοιχείο και είδος βλάβης.';xRender();return;}}else
    e.ask.forEach((q,j)=>{if(XS.st[j]==='ok')return;const v=xNum(XS.vals[j]),tol=q.tol??.03,okv=isFinite(v)&&Math.abs(v-q.ans)<=Math.max(Math.abs(q.ans)*tol,.011);XS.st[j]=okv?'ok':'no';if(!okv)all=false;});
    XS.tries++;
    if(all){XS.solved=true;store.set('ex-'+e.id,1);SFX.play('win');FX.confetti(api.W/2,api.H*.4);xUnlock();}
    else{SFX.play('miss');XS.msg=e.fault?(XS.pick!==e.fault.bad?'Όχι αυτό το στοιχείο. Μέτρησε ξανά την τάση και το ρεύμα.':'Σωστό στοιχείο, αλλά άλλο είδος βλάβης. Σκέψου τι δείχνει η μέτρηση.'):XS.tries>=2?'Κάτι δεν βγαίνει ακόμα. Δες τη βοήθεια ή ξαναδές τις μονάδες και τα πρόσημα.':'Όχι ακόμα. Ξαναελέγξε τους υπολογισμούς σου.';}
    xRender();}
  function xWatch(){const e=EXS[XS.i];xSetup(Object.assign({},e.setup,e.watch||{}),e.sim);if(e.go!=='none')inst.act&&inst.act(e.go||'play');}
  $('.actbox').addEventListener('click',ev=>{const o=ev.target.closest('[data-xo]'),a=ev.target.closest('[data-x]'),xp=ev.target.closest('[data-xp]'),xt=ev.target.closest('[data-xt]');
    if(xp){XS.pick=+xp.dataset.xp;XS.msg='';xRender();return;}if(xt){XS.ft=xt.dataset.xt;XS.msg='';xRender();return;}
    if(o){xOpen(+o.dataset.xo);return;}if(!a)return;const k=a.dataset.x;
    if(k==='min'){$('.actbox').classList.toggle('min');return;}
    if(k==='list'){XS.i=-1;api.hideAns=false;inst.change&&inst.change('_x');xRender();return;}
    if(k==='hint'){const t=a.nextElementSibling;if(t)t.style.display=t.style.display==='block'?'none':'block';return;}
    if(k==='check'){xCheck();return;}
    if(k==='sol'){XS.shown=true;xUnlock();xRender();return;}
    if(k==='watch')xWatch();});
  $('.actbox').addEventListener('input',ev=>{const i=ev.target.closest('[data-xi]');if(i){XS.vals[i.dataset.xi]=i.value;}});
  $('.actbox').addEventListener('keydown',ev=>{if(ev.key==='Enter'&&ev.target.closest('[data-xi]')){ev.preventDefault();xCheck();}});
  /* pointer */
  let drag=null;
  const pos=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};};
  cv.addEventListener('pointerdown',e=>{const p=pos(e);if(innerWidth<700&&api.isGame())$('.game').classList.add('min');if(innerWidth<700&&(S.mode==='act'||S.mode==='ex'))$('.actbox').classList.add('min');const k=inst.hit&&inst.hit(p);
    if(k){cv.setPointerCapture(e.pointerId);drag={k,x0:p.x,y0:p.y,moved:false};api.tip();inst.down&&inst.down(k,p,drag);api.coachOff();return;}
    inst.tap&&inst.tap(p);});
  cv.addEventListener('pointermove',e=>{const p=pos(e);if(!drag){const k=inst.hit&&inst.hit(p);cv.style.cursor=k?(inst.cursor?inst.cursor(k):'grab'):'default';return;}
    if(Math.hypot(p.x-drag.x0,p.y-drag.y0)>5)drag.moved=true;inst.drag&&inst.drag(drag.k,p,drag);});
  const up=e=>{if(!drag)return;const d=drag;drag=null;inst.up&&inst.up(d.k,pos(e),d);};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>{drag=null;});
  api.dragging=()=>drag;
  /* resize */
  function resize(){const r=DPR(),b=cv.getBoundingClientRect();api.W=b.width;api.H=b.height;cv.width=Math.round(b.width*r);cv.height=Math.round(b.height*r);ctx.setTransform(r,0,0,r,0,0);
    $$('canvas.plot').forEach(p=>{const pb=p.getBoundingClientRect();p.width=Math.round(pb.width*r);p.height=Math.round(pb.height*r);});inst.resize&&inst.resize();}
  const ro=new ResizeObserver(resize);ro.observe(scene);ro.observe($('.panel'));
  /* υπόδειξη: οριζόντια θέση για περισσότερο χώρο (μία φορά) */
  (function rot(){if(!matchMedia('(max-width:600px) and (orientation:portrait)').matches||store.get('rot-hint',0))return;
    const h=document.createElement('div');h.className='ov rothint';h.innerHTML='<span>↻ Γύρισε το κινητό οριζόντια για μεγαλύτερη οθόνη</span><button aria-label="Κλείσιμο">✕</button>';scene.appendChild(h);
    const kill=()=>{h.remove();store.set('rot-hint',1);};h.querySelector('button').onclick=kill;setTimeout(kill,9000);})();
  /* ντοκ καρτελών για κινητό: ομαδοποιεί τα πλαίσια σε Τιμές / Διάγραμμα / Αποτελέσματα / Θεωρία */
  (function dock(){const P=$('.panel');if(!P)return;let lastPlot=null;
    [...P.children].forEach(k=>{
      if(k.classList.contains('sec')){const t=k.querySelector('canvas.plot')?'plot':k.querySelector('.res')?'res':k.classList.contains('theory')?'th':'set';k.dataset.tab=t;lastPlot=t==='plot'?k:null;}
      else if(lastPlot&&k.querySelector('.dot')){lastPlot.appendChild(k);lastPlot=null;}
      else{k.dataset.tab='set';lastPlot=null;}});
    const names={set:'Τιμές',plot:'Γράφημα',res:'Αποτελ.',th:'Θεωρία'},have=Object.keys(names).filter(t=>P.querySelector(`[data-tab="${t}"]`));
    if(have.length<2)return;
    const bar=document.createElement('div');bar.className='dtabs';bar.setAttribute('role','tablist');
    bar.innerHTML=have.map(t=>`<button data-t="${t}" role="tab">${names[t]}</button>`).join('');P.prepend(bar);P.dataset.t=have[0];
    const paint=()=>bar.querySelectorAll('button').forEach(b=>{const on=b.dataset.t===P.dataset.t&&!P.classList.contains('col');b.classList.toggle('on',on);b.setAttribute('aria-selected',on);});
    bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset.t;
      if(P.dataset.t===t&&!P.classList.contains('col'))P.classList.add('col');else{P.classList.remove('col');P.dataset.t=t;}
      paint();P.scrollTop=0;setTimeout(()=>{resize();if(inst.resize)inst.resize();},40);});
    paint();})();
  api._ro=ro;resize();render();setTimeout(()=>{if(!api.dead)applyQuery(sim,api,inst);},0);
  return{api,inst,frame(dt){api.dt=dt;const r=DPR();ctx.setTransform(r,0,0,r,0,0);api._pt=(api._pt||0)+dt;inst.frame(dt);FX.draw(ctx,dt);api.actTick&&api.actTick(dt);},destroy(){api.dead=true;ac.abort();ro.disconnect();inst.destroy&&inst.destroy();FX.clear();}};
}

/* ---------------- home + routing ---------------- */
const TOPIC={circuits:'Ηλεκτρισμός',meeting:'Κινηματική',inclined:'Δυναμική',projectile:'Βολή',circular:'Κυκλική κίνηση',loop:'Κυκλική κίνηση',collisions:'Κρούσεις',oblique:'Κρούσεις',damped:'Ταλαντώσεις',forced:'Ταλαντώσεις',interference:'Κύματα',standing:'Κύματα',torque:'Στερεό σώμα',rotation:'Στερεό σώμα',angmom:'Στερεό σώμα',shm:'Ταλαντώσεις',newton:'Δυναμική',energy:'Ενέργεια',electro:'Ηλεκτρισμός'};
const TORD=['Ηλεκτρισμός','Κινηματική','Δυναμική','Ενέργεια','Βολή','Κυκλική κίνηση','Κρούσεις','Ταλαντώσεις','Κύματα','Στερεό σώμα'];
const HS={v:store.get('view',matchMedia('(max-width:700px)').matches?'l':'c'),f:'all',t:'all',q:'',col:store.get('home-col',null)};
function simCard(s){const b=document.createElement('button');b.className='card';
  const best=store.get('best-'+s.id,0),actDone=store.get('act-'+s.id,0);
  b.innerHTML=`<canvas class="art"></canvas>${best||actDone?`<span class="badge">${[best?'★ '+best:'',actDone?'✓ Διερεύνηση':''].filter(Boolean).join(' · ')}</span>`:s.isNew?'<span class="badge">Νέο</span>':''}<span class="tag" style="color:${CLS[s.cls][1]}">${CLS[s.cls][0]} · ${TOPIC[s.id]||''}</span><h3>${s.title}</h3><p>${s.desc}</p><div class="feat">${s.activity?'<span>Διερεύνηση</span>':''}${s.exercises?'<span>Ασκήσεις</span>':''}${s.game?'<span>Παιχνίδι ★</span>':''}${s.has3d?'<span>3D</span>':''}</div>`;
  const fv=store.get('fav',[]),st=document.createElement('span');st.className='star'+(fv.includes(s.id)?' on':'');st.setAttribute('role','button');st.setAttribute('aria-label','Αγαπημένο');st.textContent=fv.includes(s.id)?'★':'☆';
  st.onclick=e=>{e.stopPropagation();const l=store.get('fav',[]),i=l.indexOf(s.id);i<0?l.push(s.id):l.splice(i,1);store.set('fav',l);renderHome();};b.appendChild(st);
  b.onclick=()=>go(s.id);
  requestAnimationFrame(()=>{const cv=b.querySelector('canvas'),r=DPR(),w=cv.clientWidth,h=cv.clientHeight;if(!w)return;cv.width=w*r;cv.height=h*r;const c=cv.getContext('2d');c.scale(r,r);
    const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2a1a5e');gr.addColorStop(1,'#160f35');c.fillStyle=gr;c.beginPath();c.roundRect(0,0,w,h,12);c.fill();
    c.strokeStyle=c.fillStyle=CLS[s.cls][1];c.lineWidth=2.5;c.lineCap='round';c.lineJoin='round';try{s.art&&s.art(c,w,h,CLS[s.cls][1]);}catch(e){}});
  return b;}
function renderHome(f){if(f!==undefined&&f!==HS.f){HS.f=f;HS.t='all';}
  const root=document.getElementById('grid'),tc=document.getElementById('tchips');root.innerHTML='';root.className=HS.v==='l'?'cmp':'';document.getElementById('vt').textContent=HS.v==='l'?'▦':'☰';
  const nz=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),q=nz(HS.q.trim()),last=store.get('last',null),lastSim=PL.sims.find(x=>x.id===last);
  if(HS.col===null){const open=(lastSim&&lastSim.cls)||'c';HS.col={};['g','a','b','c'].forEach(k=>HS.col[k]=k!==open);}
  /* υπο-φίλτρα θεμάτων */
  const topics=[...new Set(PL.sims.filter(x=>x.cls===HS.f).map(x=>TOPIC[x.id]))].sort((a,b)=>TORD.indexOf(a)-TORD.indexOf(b));
  if(HS.f!=='all'&&topics.length>1&&!q){tc.hidden=false;tc.innerHTML=[['all','Όλα']].concat(topics.map(t=>[t,t])).map(([v,l])=>`<button class="chip sm ${HS.t===v?'on':''}" data-t="${v}">${l}</button>`).join('');}else{tc.hidden=true;tc.innerHTML='';}
  const hit=x=>q?(nz(x.title+' '+x.desc+' '+TOPIC[x.id]+' '+CLS[x.cls][0]).includes(q)):(HS.f==='all'||x.cls===HS.f)&&(HS.t==='all'||TOPIC[x.id]===HS.t);
  const list=PL.sims.filter(hit);
  const add=(title,sub,sims,opt={})=>{const sec=document.createElement('section');sec.className='grp';
    const h=document.createElement(opt.col?'button':'div');h.className='gh';h.innerHTML=`${opt.color?`<i style="background:${opt.color}"></i>`:''}<b>${title}</b><span>${sub}</span>${opt.col?`<em>${opt.closed?'▸':'▾'}</em>`:''}`;sec.appendChild(h);
    const g=document.createElement('div');g.className='grid';sims.forEach(x=>g.appendChild(simCard(x)));
    if(opt.col){h.setAttribute('aria-expanded',!opt.closed);h.onclick=()=>{HS.col[opt.key]=!HS.col[opt.key];store.set('home-col',HS.col);renderHome();};if(opt.closed)g.hidden=true;}
    sec.appendChild(g);root.appendChild(sec);};
  const n=k=>k===1?'1 προσομοίωση':k+' προσομοιώσεις';
  if(!list.length){root.innerHTML='<p class="empty">Δεν βρέθηκε προσομοίωση. Δοκίμασε άλλη λέξη.</p>';return;}
  if(q){add('Αποτελέσματα',n(list.length),list);return;}
  {const fav=store.get('fav',[]).map(id=>PL.sims.find(x=>x.id===id)).filter(Boolean),qs=[];
   if(lastSim&&!fav.includes(lastSim))qs.push(`<button class="qc last" data-id="${lastSim.id}"><i>↺</i>${lastSim.title}</button>`);
   fav.forEach(x=>qs.push(`<button class="qc" data-id="${x.id}"><i>★</i>${x.title}</button>`));
   if(qs.length){const d=document.createElement('div');d.className='quick';d.innerHTML='<small>Γρήγορα</small>'+qs.join('');d.onclick=e=>{const t=e.target.closest('.qc');if(t)go(t.dataset.id);};root.appendChild(d);}}
  if(HS.f==='all'){
    ['g','a','b','c'].forEach(k=>{const l=list.filter(x=>x.cls===k).sort((x,y)=>TORD.indexOf(TOPIC[x.id])-TORD.indexOf(TOPIC[y.id]));if(l.length)add(CLS[k][0],n(l.length),l,{col:1,key:k,closed:!!HS.col[k],color:CLS[k][1]});});}
  else{const ts=[...new Set(list.map(x=>TOPIC[x.id]))].sort((a,b)=>TORD.indexOf(a)-TORD.indexOf(b));
    if(ts.length===1&&HS.t==='all'&&topics.length<2)add(CLS[HS.f][0],n(list.length),list,{color:CLS[HS.f][1]});
    else ts.forEach(t=>add(t,n(list.filter(x=>TOPIC[x.id]===t).length),list.filter(x=>TOPIC[x.id]===t),{color:CLS[HS.f][1]}));}}
function go(id){const home=id==='home'||!PL.sims.find(s=>s.id===id);
  if(hashId()!==(home?'':id)){location.hash=home?'':id;return;}
  closeShare();
  if(PL.cur){PL.cur.destroy();PL.cur=null;}
  document.getElementById('home').classList.toggle('on',home);document.getElementById('simView').classList.toggle('on',!home);
  if(!home){const sim=PL.sims.find(s=>s.id===id);store.set('last',id);PL.cur=mount(sim,document.getElementById('simView'));try{document.querySelector('#simView .back').focus({preventScroll:true});}catch(e){}document.title=sim.title+' · PiM SIM';}
  else{document.title='PiM SIM · Physics in Motion';renderProg();renderHome();}
  window.scrollTo(0,0);}
let _lt=0;function _loop(ts){const dt=_lt?Math.min(.05,(ts-_lt)/1000):0;_lt=ts;if(PL.cur){try{PL.cur.frame(dt);}catch(e){console.error(e);}}requestAnimationFrame(_loop);}
addEventListener('keydown',e=>{if(document.getElementById('shareDlg')){if(e.key==='Escape')closeShare();return;}if(!PL.cur||e.target.closest&&e.target.closest('input,textarea'))return;const r=document.getElementById('simView');
  const click=sel=>{const b=r.querySelector(sel);if(b){b.click();e.preventDefault();}};
  if(e.code==='Space')click('.bar [data-act=fire],.bar [data-act=play]');else if(e.key==='r'||e.key==='R'||e.key==='ρ')click('.bar [data-act=reset],.bar [data-act=clear],.bar [data-act=fix]');
  else if(e.key==='f'||e.key==='F'||e.key==='φ'){PL.cur.api.fullscreen();e.preventDefault();}else if(e.key==='Escape'&&!document.fullscreenElement)go('home');});
function renderProg(){const el=document.getElementById('prog');if(!el)return;let stars=0,acts=0;PL.sims.forEach(s=>{stars+=store.get('best-'+s.id,0);acts+=store.get('act-'+s.id,0)?1:0;});
  const n=PL.sims.filter(s=>s.activity).length;let ex=0,exn=0;PL.sims.forEach(s=>(s.exercises||[]).forEach(e=>{exn++;if(store.get('ex-'+e.id,0))ex++;}));el.innerHTML=stars||acts||ex?`<div><b>★ ${stars}</b>αστέρια</div><div><b>${acts}/${n}</b>Διερευνήσεις</div>${exn?`<div><b>${ex}/${exn}</b>Ασκήσεις</div>`:''}`:'';}
function hero(){const cv=document.getElementById('heroCv');if(!cv)return;const c=cv.getContext('2d');let W=0,H=0,shots=[],t0=0,stars=[];
  const COL=['#ff5fae','#ffb547','#b9a8ff','#36e2c4'];
  function size(){const r=DPR(),b=cv.getBoundingClientRect();W=b.width;H=b.height;cv.width=W*r;cv.height=H*r;c.setTransform(r,0,0,r,0,0);stars=[...Array(70)].map(()=>[Math.random()*W,Math.random()*H*.75,Math.random()*1.3+.3,Math.random()*6]);}
  new ResizeObserver(size).observe(cv);size();
  function spawn(){const u=.42+Math.random()*.5;shots.push({u,t:0,col:COL[shots.length%4]});if(shots.length>4)shots.shift();}
  let last=0,acc=1.2;function frame(ts){const dt=last?Math.min(.05,(ts-last)/1000):0;last=ts;
    if(document.getElementById('home').classList.contains('on')&&W){acc+=dt;if(acc>1.4){acc=0;spawn();}
      c.clearRect(0,0,W,H);const tt=ts/1000;
      stars.forEach(s=>{c.globalAlpha=.35+.35*Math.sin(tt*1.5+s[3]);c.fillStyle='#fff';c.beginPath();c.arc(s[0],s[1],s[2],0,7);c.fill();});c.globalAlpha=1;
      // planet with orbit (top right)
      const px=W*.8,py=H*.24,pr=Math.min(W,H)*.09;const pg=c.createRadialGradient(px-pr*.4,py-pr*.4,2,px,py,pr);pg.addColorStop(0,'#ffd0e8');pg.addColorStop(.5,'#db2777');pg.addColorStop(1,'#4c1d95');c.fillStyle=pg;c.beginPath();c.arc(px,py,pr,0,7);c.fill();
      c.save();c.translate(px,py);c.rotate(-.35);c.strokeStyle='rgba(255,181,71,.55)';c.lineWidth=2;c.beginPath();c.ellipse(0,0,pr*2.1,pr*.6,0,0,7);c.stroke();const oa=tt*1.3;c.fillStyle='#ffb547';c.beginPath();c.arc(Math.cos(oa)*pr*2.1,Math.sin(oa)*pr*.6,4.5,0,7);c.fill();c.restore();
      // ground + cliff
      const gy=H*.86,cx=W*.12,cy=H*.38;c.fillStyle='#24164f';c.fillRect(0,gy,W,H-gy);c.fillStyle='#3a2378';c.fillRect(0,cy,cx,gy-cy);c.fillStyle='#7c3aed';c.fillRect(0,cy-4,cx,6);
      // target
      const tx=W*.72;[[26,'#ff5fae'],[17,'#fff'],[8,'#ff5fae']].forEach(([r,cc])=>{c.fillStyle=cc;c.beginPath();c.ellipse(tx,gy+2,r,r*.3,0,0,7);c.fill();});
      // shots
      const span=W*.82-cx,hh=gy-cy;
      shots.forEach(s=>{s.t=Math.min(1,s.t+dt*.55);const X=k=>cx+k*span*s.u,Y=k=>cy+k*k*hh;c.fillStyle=s.col;
        for(let k=0;k<=s.t;k+=.07){c.globalAlpha=.25+.6*(k/Math.max(s.t,.01));c.beginPath();c.arc(X(k),Y(k),2.6+2*(k/Math.max(s.t,.01)),0,7);c.fill();}c.globalAlpha=1;
        const bx=X(s.t),by=Y(s.t);const g=c.createRadialGradient(bx-3,by-3,1,bx,by,9);g.addColorStop(0,'#fff');g.addColorStop(1,s.col);c.fillStyle=g;c.beginPath();c.arc(bx,by,8,0,7);c.fill();});
      // cannon
      c.fillStyle='#ffb547';c.beginPath();c.roundRect(cx-34,cy-20,40,14,6);c.fill();c.fillStyle='#16204a';c.beginPath();c.arc(cx-24,cy-6,8,0,7);c.fill();
      // velocity arrow on newest
      const s=shots[shots.length-1];if(s&&s.t<1){const k=s.t,bx=cx+k*span*s.u,by=cy+k*k*hh,vx=span*s.u*.12,vy=2*k*hh*.12;c.strokeStyle='#36e2c4';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(bx,by);c.lineTo(bx+vx,by+vy);c.stroke();const a=Math.atan2(vy,vx);c.fillStyle='#36e2c4';c.beginPath();c.moveTo(bx+vx,by+vy);c.lineTo(bx+vx-9*Math.cos(a-.5),by+vy-9*Math.sin(a-.5));c.lineTo(bx+vx-9*Math.cos(a+.5),by+vy-9*Math.sin(a+.5));c.fill();}
    }
    requestAnimationFrame(frame);}
  if(!RM())requestAnimationFrame(frame);else{size();acc=0;spawn();shots[0].t=1;requestAnimationFrame(t=>{last=0;frame(t);});}}
function boot(){const order=['circuits','meeting','newton','inclined','energy','electro','projectile','circular','loop','shm','damped','forced','collisions','oblique','interference','standing','torque','rotation','angmom'];PL.sims.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
  PL.sims.forEach(x=>{x.has3d=/data-act="view"/.test(x.bar||'');});
  renderHome();renderProg();hero();document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));document.querySelectorAll('[data-scroll]').forEach(b=>b.onclick=()=>document.getElementById(b.dataset.scroll).scrollIntoView({behavior:RM()?'auto':'smooth'}));
  if(matchMedia('(max-width:700px)').matches){const l=PL.sims.find(x=>x.id===store.get('last',null)),k=(l&&l.cls)||'c';HS.f=k;document.querySelectorAll('#chips .chip').forEach(x=>x.classList.toggle('on',x.dataset.f===k));}
  document.getElementById('chips').onclick=e=>{const t=e.target.closest('.chip');if(!t)return;document.querySelectorAll('#chips .chip').forEach(x=>x.classList.toggle('on',x===t));renderHome(t.dataset.f);};
  document.getElementById('tchips').onclick=e=>{const t=e.target.closest('.chip');if(!t)return;HS.t=t.dataset.t;renderHome();};
  document.getElementById('vt').onclick=()=>{HS.v=HS.v==='l'?'c':'l';store.set('view',HS.v);renderHome();};
  const qi=document.getElementById('q');qi.oninput=()=>{HS.q=qi.value;renderHome();};
  addEventListener('hashchange',()=>go(hashId()||'home'));go(hashId()||'home');requestAnimationFrame(_loop);}
