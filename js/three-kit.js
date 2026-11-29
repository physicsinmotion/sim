'use strict';
/* =========================================================
   Physics Lab — 3D kit (Three.js r128, loaded on demand)
   ========================================================= */
const K3={
  src:'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
  _p:null,
  load(){if(window.THREE)return Promise.resolve();if(this._p)return this._p;
    this._p=new Promise((res,rej)=>{const s=document.createElement('script');s.src=this.src;s.async=true;s.onload=()=>window.THREE?res():rej(new Error('no THREE'));s.onerror=()=>{this._p=null;rej(new Error('load failed'));};document.head.appendChild(s);});
    return this._p;},
  _gl:null,
  mobile:()=>matchMedia('(pointer:coarse)').matches||innerWidth<900,
  webgl(){if(this._gl!==null)return this._gl;try{const c=document.createElement('canvas');const g=c.getContext('webgl')||c.getContext('experimental-webgl');this._gl=!!g;const ext=g&&g.getExtension('WEBGL_lose_context');if(ext)ext.loseContext();}catch(e){this._gl=false;}return this._gl;},
  /* basic stage: renderer + scene + camera + lights + orbit state */
  stage(api,o={}){const T=THREE;const gl=document.createElement('canvas');gl.className='gl';if(api.dead||!api.cv.isConnected)throw new Error('stale');api.cv.parentNode.insertBefore(gl,api.cv);
    const mob=K3.mobile();const renderer=new T.WebGLRenderer({canvas:gl,antialias:!mob,powerPreference:'default'});renderer.setPixelRatio(Math.min(mob?1.25:1.75,window.devicePixelRatio||1));
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=mob?T.PCFShadowMap:T.PCFSoftShadowMap;renderer.outputEncoding=T.sRGBEncoding;
    gl.addEventListener('webglcontextlost',e=>{e.preventDefault();st.lost=true;o.onLost&&o.onLost();},false);
    const scene=new T.Scene();const camera=new T.PerspectiveCamera(o.fov||45,1,.1,3000);
    const hemi=new T.HemisphereLight(0xffffff,0x40503a,.8);scene.add(hemi);
    const sun=new T.DirectionalLight(0xfff1d6,1.05);sun.castShadow=true;const sm=mob?512:1024;sun.shadow.mapSize.set(sm,sm);
    const sc=sun.shadow.camera;sc.left=-150;sc.right=150;sc.top=150;sc.bottom=-150;sc.near=1;sc.far=800;sun.shadow.bias=-.0005;scene.add(sun);scene.add(sun.target);
    const st={T,gl,renderer,scene,camera,hemi,sun,theta:o.theta??-.45,phi:o.phi??.28,zoom:1,focus:new T.Vector3(),dist:50,cur:{pos:new T.Vector3(),look:new T.Vector3(),init:false},
      resize(){const W=api.W,H=api.H;if(!W||!H)return;renderer.setSize(W,H,false);camera.aspect=W/H;camera.updateProjectionMatrix();},
      toScreen(x,y,z){const v=new T.Vector3(x,y,z).project(camera);return{x:(v.x+1)/2*api.W,y:(1-v.y)/2*api.H,ok:v.z<1&&v.z>-1};},
      rayPlane(px,py,normal,const0=0){const rc=new T.Raycaster();rc.setFromCamera(new T.Vector2(px/api.W*2-1,-(py/api.H)*2+1),camera);const hit=new T.Vector3();return rc.ray.intersectPlane(new T.Plane(normal,const0),hit)?hit:null;},
      orbit(dx,dy){this.theta-=dx*.006;this.phi=clamp(this.phi+dy*.004,-.05,1.35);},
      /* move camera smoothly toward spherical position around focus */
      update(dt,override){const tgtPos=new T.Vector3(),tgtLook=new T.Vector3();
        if(override){tgtPos.copy(override.pos);tgtLook.copy(override.look);}
        else{const d=this.dist*this.zoom;tgtLook.copy(this.focus);tgtPos.set(this.focus.x+d*Math.sin(this.theta)*Math.cos(this.phi),this.focus.y+d*Math.sin(this.phi),this.focus.z+d*Math.cos(this.theta)*Math.cos(this.phi));}
        const k=this.cur.init?1-Math.pow(.0015,dt):1;this.cur.pos.lerp(tgtPos,k);this.cur.look.lerp(tgtLook,k);this.cur.init=true;
        camera.position.copy(this.cur.pos);camera.lookAt(this.cur.look);},
      _ft:[],low:false,
      render(){if(this.lost)return;const n=performance.now();if(this._last){this._ft.push(n-this._last);if(this._ft.length>90){const avg=this._ft.reduce((a,b)=>a+b,0)/this._ft.length;this._ft=[];if(avg>45&&!this.low){this.low=true;renderer.setPixelRatio(1);renderer.shadowMap.enabled=false;sun.castShadow=false;scene.traverse(m=>{if(m.material)m.material.needsUpdate=true;});st.resize();}}}this._last=n;renderer.render(scene,camera);},
      dispose(){try{scene.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material){(Array.isArray(m.material)?m.material:[m.material]).forEach(x=>{if(x.map)x.map.dispose();x.dispose();});}});renderer.dispose();renderer.forceContextLoss&&renderer.forceContextLoss();}catch(e){}gl.remove();},
      show(v){gl.style.display=v?'block':'none';}};
    st.resize();return st;},
  /* thick arrow: shaft + cone, set(origin Vector3, vec Vector3, thickness) */
  arrow(T,color){const g=new T.Group();const m=new T.MeshStandardMaterial({color,roughness:.5,emissive:color,emissiveIntensity:.25});
    const shaft=new T.Mesh(new T.CylinderGeometry(.1,.1,1,10),m);const head=new T.Mesh(new T.ConeGeometry(.28,.7,14),m);shaft.castShadow=head.castShadow=true;g.add(shaft);g.add(head);
    const Y=new T.Vector3(0,1,0);
    g.userData.set=(o,v,s=1)=>{const L=v.length();if(L<.05){g.visible=false;return;}g.visible=true;const hl=Math.min(.7*s,L*.45);
      g.position.copy(o);g.quaternion.setFromUnitVectors(Y,v.clone().normalize());shaft.scale.set(s,Math.max(.01,L-hl),s);shaft.position.y=(L-hl)/2;head.scale.set(s,hl/.7,s);head.position.y=L-hl/2;};
    return g;},
  canvasTex(T,w,h,paint,rep=[1,1]){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep[0],rep[1]);t.encoding=T.sRGBEncoding;return t;},
  noise(c,w,h,base,spots,n=1400,size=3){c.fillStyle=base;c.fillRect(0,0,w,h);for(let i=0;i<n;i++){c.fillStyle=spots[i%spots.length];c.globalAlpha=.25+Math.random()*.35;c.fillRect(Math.random()*w,Math.random()*h,size*(.5+Math.random()),size*(.5+Math.random()));}c.globalAlpha=1;},
  cloud(T){const g=new T.Group();const m=new T.MeshLambertMaterial({color:0xffffff});for(let i=0;i<5;i++){const s=new T.Mesh(new T.SphereGeometry(2+Math.random()*2,12,10),m);s.position.set(i*2.6-5,Math.random()*1.2,Math.random()*2-1);g.add(s);}return g;},
};

/* ---------- generic 2D/3D controller for a sim ---------- */
K3.btn='<button data-act="view" title="2D / 3D">3D</button>';
K3.tool=list=>`<div class="ov tool3" style="display:none">${list.map(([k,l],i)=>`<button data-act="cam-${k}" class="${i?'':'on'}">${l}</button>`).join('')}<button data-act="zin" aria-label="Μεγέθυνση">+</button><button data-act="zout" aria-label="Σμίκρυνση">−</button></div>`;
K3.view=(api,o)=>{const c={on:false,v:null,st:null,cam:Object.keys(o.presets)[0]};
  const tool=v=>{const t=api.$('.tool3');if(t)t.style.display=v?'flex':'none';};
  const camBtns=()=>api.$$('.tool3 [data-act^=cam-]').forEach(b=>b.classList.toggle('on',b.dataset.act==='cam-'+c.cam));
  c.toggle=()=>{if(c.on){c.on=false;c.st.show(false);api.btn('view','3D',false);tool(false);return;}
    if(!K3.webgl()){api.banner('Χωρίς 3D','Η συσκευή δεν υποστηρίζει WebGL');return;}api.btn('view','…');
    K3.load().then(()=>{if(api.dead)return;try{if(!c.v){c.st=K3.stage(api,Object.assign({},o.presets[c.cam],{onLost:()=>c.lost()}));c.v=o.build(c.st);}}catch(e){console.error(e);api.banner('Σφάλμα 3D',String(e.message||e));api.btn('view','3D',false);return;}
      c.st.show(true);c.st.cur.init=false;c.on=true;api.btn('view','2D',true);tool(true);c.st.resize();})
     .catch(()=>{api.banner('Δεν φορτώθηκε το 3D','Χρειάζεται internet την πρώτη φορά');api.btn('view','3D',false);});};
  c.lost=()=>{c.on=false;tool(false);api.btn('view','3D',false);api.banner('Το 3D σταμάτησε','Η συσκευή έμεινε χωρίς μνήμη γραφικών. Γύρισα στο 2D.',2600);const st=c.st;c.st=null;c.v=null;setTimeout(()=>{try{st&&st.dispose();}catch(e){}},50);};
  c.setCam=n=>{c.cam=n;const p=o.presets[n];if(p&&c.st&&p.theta!=null){c.st.theta=p.theta;c.st.phi=p.phi;}camBtns();};
  c.act=a=>{if(a==='view'){c.toggle();return true;}if(a.startsWith('cam-')){c.setCam(a.slice(4));return true;}
    if(a==='zin'||a==='zout'){if(c.st)c.st.zoom=clamp(c.st.zoom*(a==='zin'?.85:1.18),.3,2.5);return true;}return false;};
  c.frame=dt=>{if(!c.on||!c.v)return false;c.v.sync(dt,c.cam);api.ctx.clearRect(0,0,api.W,api.H);c.v.overlay&&c.v.overlay();return true;};
  c.hit=p=>(c.v.hit&&c.v.hit(p))||'orbit';
  c.down=(k,p,d)=>{d.lx=p.x;d.ly=p.y;if(k!=='orbit'&&c.v.down)c.v.down(k,p,d);};
  c.drag=(k,p,d)=>{if(k==='orbit'){c.st.orbit(p.x-d.lx,p.y-d.ly);d.lx=p.x;d.ly=p.y;if(c.cam==='follow'){c.cam=null;camBtns();}return;}c.v.drag&&c.v.drag(k,p,d);};
  c.up=(k,p,d)=>{if(k==='orbit'){if(!d.moved&&c.v.tap)c.v.tap(p);return;}c.v.up&&c.v.up(k,p,d);};
  c.destroy=()=>{if(c.st)c.st.dispose();};
  api.cv.addEventListener('wheel',e=>{if(!c.on||!c.st)return;e.preventDefault();c.st.zoom=clamp(c.st.zoom*(e.deltaY>0?1.1:.9),.3,2.5);},{passive:false});
  return c;};
/* place a unit-height cylinder (axis y) between points a and b */
K3.stick=(m,a,b)=>{const T=THREE,d=new T.Vector3().subVectors(b,a),L=d.length();if(L<1e-4){m.visible=false;return;}m.visible=true;m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());m.scale.y=L;};
/* helical spring tube between (x,yTop) and (x,yBot) */
K3.spring=(T,mat,r=.16,coils=13,tube=.028)=>{const o={mesh:null};
  /* built once as a unit-height helix (y from 1 down to 0), then only moved and scaled */
  const pts=[],N=coils*14,e=.03;pts.push(new T.Vector3(0,1,0));for(let i=0;i<=N;i++){const a=i/N*coils*Math.PI*2;pts.push(new T.Vector3(r*Math.cos(a),1-e-(1-2*e)*i/N,r*Math.sin(a)));}pts.push(new T.Vector3(0,0,0));
  const geo=new T.TubeGeometry(new T.CatmullRomCurve3(pts),N+8,tube,6,false);
  o.set=(scene,x,yTop,yBot,z=0)=>{if(!o.mesh){o.mesh=new T.Mesh(geo,mat);o.mesh.castShadow=true;scene.add(o.mesh);}const L=Math.max(.05,yTop-yBot);o.mesh.position.set(x,yBot,z);o.mesh.scale.set(1,L,1);};
  return o;};
/* glass tank with liquid */
K3.tank=(T,r=.75,h=3.6)=>{const g=new T.Group();
  const glass=new T.Mesh(new T.CylinderGeometry(r,r,h,48,1,true),new T.MeshStandardMaterial({color:0xddeeff,transparent:true,opacity:.18,roughness:.05,metalness:.1,side:T.DoubleSide,depthWrite:false}));glass.position.y=h/2;g.add(glass);
  const rim=new T.Mesh(new T.TorusGeometry(r,.03,8,48),new T.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.6}));rim.rotation.x=Math.PI/2;rim.position.y=h;g.add(rim);
  const base=new T.Mesh(new T.CylinderGeometry(r+.05,r+.05,.08,48),new T.MeshStandardMaterial({color:0x9aa3c0,roughness:.4}));base.position.y=.04;base.receiveShadow=true;g.add(base);
  const liqMat=new T.MeshStandardMaterial({color:0x4aa0ff,transparent:true,opacity:.4,roughness:.1,depthWrite:false});
  const liquid=new T.Mesh(new T.CylinderGeometry(r-.03,r-.03,h*.83,48),liqMat);liquid.position.y=.08+h*.83/2;g.add(liquid);
  return{group:g,liquid,set(col,op){liqMat.color.set(col);liqMat.opacity=op;liquid.visible=op>.02;}};};
/* lab room: floor + back wall */
K3.lab=(T,scene,col=0x1c2450)=>{scene.background=new T.Color(col);scene.fog=new T.Fog(col,18,60);
  const floor=new T.Mesh(new T.PlaneGeometry(80,80),new T.MeshStandardMaterial({color:0x3a4370,roughness:.9}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
  const wall=new T.Mesh(new T.PlaneGeometry(80,30),new T.MeshStandardMaterial({color:0x2a3260,roughness:1}));wall.position.set(0,15,-6);wall.receiveShadow=true;scene.add(wall);
  const grid=new T.GridHelper(80,80,0x55609a,0x46508a);grid.position.y=.002;scene.add(grid);};

/* preallocated bead trail: no per-frame allocation */
K3.trail=(T,scene,max,radius,color,opacity=1)=>{const g=new T.SphereGeometry(1,8,6),m=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.35,roughness:.5,transparent:opacity<1,opacity});
  const im=new T.InstancedMesh(g,m,max);im.count=0;im.frustumCulled=false;scene.add(im);const d=new T.Object3D();
  return{mesh:im,mat:m,
    set(pts,r=radius){const n=Math.min(max,pts.length);for(let i=0;i<n;i++){const p=pts[i];d.position.set(p[0],p[1],p[2]||0);d.scale.setScalar(r);d.updateMatrix();im.setMatrixAt(i,d.matrix);}im.count=n;im.instanceMatrix.needsUpdate=true;},
    /* densify a polyline so beads touch */
    path(pts,r=radius,gap=1.25){const out=[];for(let i=0;i<pts.length-1&&out.length<max;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1],(b[2]||0)-(a[2]||0)),k=Math.max(1,Math.ceil(L/(r*gap)));for(let j=0;j<k&&out.length<max;j++){const f=j/k;out.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,(a[2]||0)+((b[2]||0)-(a[2]||0))*f]);}}if(pts.length&&out.length<max)out.push(pts[pts.length-1]);this.set(out,r);},
    dispose(){scene.remove(im);g.dispose();m.dispose();}};};
