'use strict';
/* =========================================================
   PiM SIM · μικρός δημιουργός QR (offline, χωρίς βιβλιοθήκη)
   Byte mode, εκδόσεις 1–10, διόρθωση σφαλμάτων L ή M (χωράει έως ~210 χαρακτήρες).
   QR.make(text) → {size, get(x,y)} ή null αν δεν χωράει · QR.draw(canvas, text, scale)
   ========================================================= */
const QR=(()=>{
  /* [ec codewords ανά block, [[πλήθος blocks, data codewords]...]] για εκδόσεις 1..10 */
  const TB={
    L:[null,[7,[[1,19]]],[10,[[1,34]]],[15,[[1,55]]],[20,[[1,80]]],[26,[[1,108]]],[18,[[2,68]]],[20,[[2,78]]],[24,[[2,97]]],[30,[[2,116]]],[18,[[2,68],[2,69]]]],
    M:[null,[10,[[1,16]]],[16,[[1,28]]],[26,[[1,44]]],[18,[[2,32]]],[24,[[2,43]]],[16,[[4,27]]],[18,[[4,31]]],[22,[[2,38],[2,39]]],[22,[[3,36],[2,37]]],[26,[[4,43],[1,44]]]]};
  const FMT={L:1,M:0};
  const mul=(a,b)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((b>>>i)&1)*a;}return z&255;};
  function rsDiv(deg){const r=new Array(deg).fill(0);r[deg-1]=1;let root=1;for(let i=0;i<deg;i++){for(let j=0;j<deg;j++){r[j]=mul(r[j],root);if(j+1<deg)r[j]^=r[j+1];}root=mul(root,2);}return r;}
  function rsRem(data,div){const r=new Array(div.length).fill(0);for(const b of data){const f=b^r.shift();r.push(0);div.forEach((c,i)=>{r[i]^=mul(c,f);});}return r;}
  const dataCap=(lv,v)=>TB[lv][v][1].reduce((s,[n,d])=>s+n*d,0);
  const utf8=s=>[...unescape(encodeURIComponent(s))].map(c=>c.charCodeAt(0));
  function codewords(bytes,lv,v){
    const cap=dataCap(lv,v),bits=[],put=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push((x>>>i)&1);};
    put(4,4);put(bytes.length,v<10?8:16);bytes.forEach(b=>put(b,8));
    put(0,Math.min(4,cap*8-bits.length));while(bits.length%8)bits.push(0);
    const d=[];for(let i=0;i<bits.length;i+=8)d.push(parseInt(bits.slice(i,i+8).join(''),2));
    for(let p=0xEC;d.length<cap;p^=0xEC^0x11)d.push(p);
    const [ec,groups]=TB[lv][v],div=rsDiv(ec),blocks=[];let k=0;
    groups.forEach(([n,len])=>{for(let i=0;i<n;i++){const dd=d.slice(k,k+len);k+=len;blocks.push({d:dd,e:rsRem(dd,div)});}});
    const out=[],maxLen=Math.max(...blocks.map(b=>b.d.length));
    for(let i=0;i<maxLen;i++)blocks.forEach(b=>{if(i<b.d.length)out.push(b.d[i]);});
    for(let i=0;i<ec;i++)blocks.forEach(b=>out.push(b.e[i]));
    return out;}
  const alignPos=v=>{if(v===1)return[];const n=Math.floor(v/7)+2,size=v*4+17,step=Math.ceil((v*4+4)/(n*2-2))*2,r=[6];for(let p=size-7;r.length<n;p-=step)r.splice(1,0,p);return r;};
  function build(cw,lv,v){
    const size=v*4+17,m=[],fn=[];for(let y=0;y<size;y++){m.push(new Array(size).fill(false));fn.push(new Array(size).fill(false));}
    const setFn=(x,y,d)=>{if(x<0||y<0||x>=size||y>=size)return;m[y][x]=!!d;fn[y][x]=true;};
    for(let i=0;i<size;i++){setFn(6,i,i%2===0);setFn(i,6,i%2===0);}
    [[3,3],[size-4,3],[3,size-4]].forEach(([cx,cy])=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy));setFn(cx+dx,cy+dy,d!==2&&d!==4);}});
    const ap=alignPos(v);ap.forEach((a,i)=>ap.forEach((b,j)=>{if((i===0&&j===0)||(i===0&&j===ap.length-1)||(i===ap.length-1&&j===0))return;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)setFn(b+dx,a+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1);}));
    const fmtBits=mask=>{const data=(FMT[lv]<<3)|mask;let r=data;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const bits=((data<<10)|r)^0x5412,g=i=>((bits>>>i)&1)===1;
      for(let i=0;i<=5;i++)setFn(8,i,g(i));setFn(8,7,g(6));setFn(8,8,g(7));setFn(7,8,g(8));for(let i=9;i<15;i++)setFn(14-i,8,g(i));
      for(let i=0;i<8;i++)setFn(size-1-i,8,g(i));for(let i=8;i<15;i++)setFn(8,size-15+i,g(i));setFn(8,size-8,true);};
    fmtBits(0);
    if(v>=7){let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const bits=(v<<12)|r;for(let i=0;i<18;i++){const c=((bits>>>i)&1)===1,a=size-11+i%3,b=Math.floor(i/3);setFn(a,b,c);setFn(b,a,c);}}
    let i=0;for(let right=size-1;right>=1;right-=2){if(right===6)right=5;for(let vert=0;vert<size;vert++)for(let j=0;j<2;j++){const x=right-j,up=((right+1)&2)===0,y=up?size-1-vert:vert;if(!fn[y][x]&&i<cw.length*8){m[y][x]=((cw[i>>>3]>>>(7-(i&7)))&1)===1;i++;}}}
    const MASK=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,(x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
    const apply=k=>{for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(!fn[y][x]&&MASK[k](x,y))m[y][x]=!m[y][x];};
    function penalty(){let p=0;
      const line=get=>{let run=1,prev=get(0);for(let k=1;k<size;k++){const c=get(k);if(c===prev)run++;else{if(run>=5)p+=run-2;run=1;prev=c;}}if(run>=5)p+=run-2;
        for(let k=0;k+10<size;k++){const s=[...Array(11)].map((_,q)=>get(k+q)?1:0).join('');if(s==='10111010000'||s==='00001011101')p+=40;}};
      for(let y=0;y<size;y++)line(k=>m[y][k]);for(let x=0;x<size;x++)line(k=>m[k][x]);
      for(let y=0;y<size-1;y++)for(let x=0;x<size-1;x++){const c=m[y][x];if(c===m[y][x+1]&&c===m[y+1][x]&&c===m[y+1][x+1])p+=3;}
      let dark=0;m.forEach(r=>r.forEach(c=>{if(c)dark++;}));p+=Math.floor(Math.abs(dark*20-size*size*10)/(size*size))*10;return p;}
    let best=0,bp=1e9;for(let k=0;k<8;k++){apply(k);fmtBits(k);const p=penalty();if(p<bp){bp=p;best=k;}apply(k);}
    apply(best);fmtBits(best);
    return{size,get:(x,y)=>m[y][x]};}
  function make(text){const bytes=utf8(text);
    for(const lv of['M','L'])for(let v=1;v<=10;v++){const need=Math.ceil((4+(v<10?8:16)+bytes.length*8)/8);if(need<=dataCap(lv,v))return build(codewords(bytes,lv,v),lv,v);}
    return null;}
  function draw(cv,text,scale=8){const q=make(text);if(!q)return false;const q4=4,n=q.size+q4*2;cv.width=cv.height=n*scale;const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);c.fillStyle='#000';
    for(let y=0;y<q.size;y++)for(let x=0;x<q.size;x++)if(q.get(x,y))c.fillRect((x+q4)*scale,(y+q4)*scale,scale,scale);return true;}
  return{make,draw};
})();
if(typeof module!=='undefined')module.exports=QR;
