'use strict';
/* =========================================================
   PiM SIM · μικρός renderer LaTeX (λειτουργεί offline)
   HTML:   κείμενο με $...$  →  τυπογραφημένος τύπος (αυτόματα σε όλη τη σελίδα)
   Canvas: TX.draw(ctx, 'u_{x}', x, y, size, ...) για ετικέτες διανυσμάτων/αξόνων
   Υποστηρίζει: _{} ^{} \frac{}{} \sqrt{} \vec{} \text{} \cdot \times \to \Rightarrow
                \approx \neq \le \ge \pm \infty \Delta \Sigma \Lambda \lambda \omega \pi
                \alpha \theta \mu \varphi \phi \tau \rho \eta \sigma \Omega \circ, \, \; \quad
   ========================================================= */
const TX=(()=>{
  const SYM={'\\cdot':'·','\\times':'×','\\to':'→','\\Rightarrow':'⇒','\\approx':'≈','\\neq':'≠','\\le':'≤','\\ge':'≥','\\leq':'≤','\\geq':'≥','\\pm':'±','\\infty':'∞',
    '\\Delta':'Δ','\\Sigma':'Σ','\\Lambda':'Λ','\\Omega':'Ω','\\lambda':'λ','\\omega':'ω','\\pi':'π','\\alpha':'α','\\theta':'θ','\\mu':'μ','\\varphi':'φ','\\phi':'φ',
    '\\tau':'τ','\\rho':'ρ','\\eta':'η','\\sigma':'σ','\\circ':'°','\\degree':'°','\\,':'\u2009','\;':'\u2005','\\quad':'\u2003','\\ ':' ','\\{':'{','\\}':'}','\\%':'%','\\minus':'−','\\ldots':'…','\\dots':'…'};
  const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  /* tokenizer → tree */
  function parse(s){let i=0;
    function group(){if(s[i]==='{'){i++;const r=seq('}');i++;return r;}if(s[i]==='\\'){const c=cmd();return [c];}const ch=s[i++];return ch==null?[]:[{t:'c',v:ch}];}
    function cmd(){const m=/^\\([A-Za-z]+|.)/.exec(s.slice(i));i+=m[0].length;const n=m[0];
      if(n==='\\frac'){const a=group(),b=group();return{t:'frac',a,b};}
      if(n==='\\sqrt'){return{t:'sqrt',a:group()};}
      if(n==='\\vec'){return{t:'vec',a:group()};}
      if(n==='\\text'||n==='\\mathrm'){return{t:'text',a:group()};}
      if(SYM[n]!=null)return{t:'c',v:SYM[n],op:/[→⇒≈≠≤≥±×·]/.test(SYM[n])};
      return{t:'c',v:n.slice(1)};}
    function seq(end){const out=[];while(i<s.length&&s[i]!==end){const ch=s[i];
        if(ch==='_'||ch==='^'){i++;const g=group();const base=out.pop()||{t:'c',v:''};out.push({t:ch==='_'?'sub':'sup',base,a:g});continue;}
        if(ch==='\\'){out.push(cmd());continue;}
        if(ch==='{'){i++;out.push({t:'grp',a:seq('}')});i++;continue;}
        out.push({t:'c',v:ch});i++;}
      return out;}
    return seq(null);}
  /* letters: single letter → italic variable, runs of ≥2 letters → upright (ημ, συν, ολ, τελ) */
  const FN=/(τοξεφ|ημ|συν|εφ|σφ|sin|cos|tan|ln|log|max|min|exp)/;
  const isL=c=>/[A-Za-zΑ-Ωα-ωάέήίόύώϊϋΐΰ]/.test(c);
  function html(nodes,up){let out='',run='';
    const flush=()=>{if(!run)return;if(up&&run.length>1){out+=`<span class="tu">${esc(run)}</span>`;run='';return;}
      run.split(FN).forEach((part,j)=>{if(!part)return;out+=j%2?`<span class="tu">${esc(part)}</span>`:/^π+$/.test(part)?esc(part):`<i>${esc(part)}</i>`;});run='';};
    for(let k=0;k<nodes.length;k++){const n=nodes[k];
      if(n.t==='c'&&isL(n.v)&&n.v.length===1){run+=n.v;continue;}flush();
      if(n.t==='c'){const v=n.v;out+=/[=+−\-<>]/.test(v)||n.op?`<span class="to">${esc(v==='-'?'−':v)}</span>`:esc(v);}
      else if(n.t==='grp')out+=html(n.a,up);
      else if(n.t==='text')out+=`<span class="tu">${esc(plain(n.a))}</span>`;
      else if(n.t==='sub'||n.t==='sup')out+=html([n.base],up)+`<${n.t}>${html(n.a,false)}</${n.t}>`;
      else if(n.t==='frac')out+=`<span class="tf"><span>${html(n.a)}</span><span>${html(n.b)}</span></span>`;
      else if(n.t==='sqrt')out+=`<span class="ts">√<span>${html(n.a)}</span></span>`;
      else if(n.t==='vec')out+=`<span class="tv">${html(n.a)}</span>`;}
    flush();return out;}
  const plain=nodes=>nodes.map(n=>n.t==='c'?n.v:n.t==='grp'||n.t==='text'?plain(n.a):n.t==='sub'||n.t==='sup'?plain([n.base])+plain(n.a):n.t==='frac'?plain(n.a)+'/'+plain(n.b):n.t==='sqrt'?'√'+plain(n.a):n.t==='vec'?plain(n.a):'').join('');
  const render=src=>`<span class="tx">${html(parse(src))}</span>`;
  /* replace $...$ in a string of HTML/text */
  const inline=str=>str.replace(/\$([^$]+)\$/g,(_,m)=>render(m));
  /* auto-typeset text nodes that contain $...$ */
  function scan(root){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>/\$[^$]+\$/.test(n.nodeValue)&&!(n.parentElement&&n.parentElement.closest('script,style,textarea,code.raw'))?1:3});
    const list=[];while(w.nextNode())list.push(w.currentNode);
    list.forEach(n=>{const sp=document.createElement('span');sp.innerHTML=n.nodeValue.split(/\$([^$]+)\$/).map((p,i)=>i%2?render(p):esc(p)).join('');n.replaceWith(...sp.childNodes);});}
  function watch(root=document.body){scan(root);new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData'){if(/\$[^$]+\$/.test(m.target.nodeValue||''))scan(m.target.parentNode||root);}else m.addedNodes.forEach(n=>{if(n.nodeType===3){if(/\$[^$]+\$/.test(n.nodeValue)&&n.parentNode)scan(n.parentNode);}else if(n.nodeType===1&&/\$[^$]+\$/.test(n.textContent))scan(n);});}}).observe(root,{subtree:true,childList:true,characterData:true});}
  /* ---------- canvas ---------- */
  const SERIF='"Cambria Math","STIX Two Math","Times New Roman",Georgia,serif';
  function runs(nodes,lvl,out){nodes.forEach(n=>{
      if(n.t==='c')out.push({s:n.v,lvl,it:isL(n.v)});else if(n.t==='grp'||n.t==='vec')runs(n.a,lvl,out);else if(n.t==='text')out.push({s:plain(n.a),lvl,it:false});
      else if(n.t==='sub'||n.t==='sup'){runs([n.base],lvl,out);runs(n.a,n.t==='sub'?-1:1,out);}else out.push({s:plain([n]),lvl,it:false});});return out;}
  function mathPieces(src){const p=runs(parse(src),0,[]);const out=[];
    p.forEach(r=>{const l=out[out.length-1];if(l&&l.lvl===r.lvl&&l.it===r.it&&r.it)l.s+=r.s;else out.push({...r});});
    const fin=[];out.forEach(r=>{if(r.lvl!==0&&r.s.length>1){r.it=false;fin.push(r);return;}if(!r.it){fin.push(r);return;}
      r.s.split(FN).forEach((part,j)=>{if(part)fin.push({s:part,lvl:r.lvl,it:!(j%2)&&!/^π+$/.test(part)});});});return fin;}
  function pieces(str){if(!/\$/.test(str))return mathPieces(str);const out=[];str.split('$').forEach((seg,k)=>{if(!seg)return;if(k%2)out.push(...mathPieces(seg));else out.push({s:seg,lvl:0,it:false,txt:true});});return out;}
  function measure(c,str,size){const P=pieces(str);let w=0;P.forEach(r=>{c.font=font(r,size);w+=c.measureText(r.s).width;});return w;}
  const font=(r,size)=>r.txt?`800 ${Math.round(size*.85)}px Inter,system-ui,sans-serif`:`${r.it?'italic ':''}700 ${r.lvl?Math.round(size*.68):size}px ${SERIF}`;
  /* draw: align 'center'|'left'|'right', vertical middle */
  function draw(c,str,x,y,size,col,align='center',stroke='rgba(255,255,255,.9)'){c.save();const P=pieces(str);let w=0;P.forEach(r=>{c.font=font(r,size);r.w=c.measureText(r.s).width;w+=r.w;});
    let cx=align==='center'?x-w/2:align==='right'?x-w:x;c.textAlign='left';c.textBaseline='middle';
    P.forEach(r=>{c.font=font(r,size);const dy=r.lvl<0?size*.32:r.lvl>0?-size*.38:0;if(stroke){c.lineWidth=3.5;c.strokeStyle=stroke;c.strokeText(r.s,cx,y+dy);}c.fillStyle=col;c.fillText(r.s,cx,y+dy);cx+=r.w;});c.restore();return w;}
  return{render,inline,scan,watch,draw,measure,plain:s=>plain(parse(s.replace(/\$/g,'')))};
})();
