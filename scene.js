// dimensions
'use strict';
// Metres for the rule-based reconstruction. Axis labels follow the seminar
// drawings, sheets 31–34. Record rows use the source's original millimetres.
// Do not turn an elevation into a column length. The base datum is separate.
const eastFrame={
 x:[-17.01,-12.6,-7.56,-2.52,2.52,7.56,12.6,17.01],z:[-8.82,-4.41,0,4.41,8.82],
 rise:[.2205,.126,.0525,0,0,.0525,.126,.2205],center:4.9875,
 side:[5.208,5.145,4.9875,5.145,5.208],
 inner:[5.145,5.0925,5.04,4.9875,4.9875,5.04,5.0925,5.145],
 reach:1.974, head:2.457, overhang:1.764, centerPurlin:9.8175, ridge:12.2745,
 sampled:[5211.6,5113.4,5044.2,4991.2,4985.9,5006.4,5016.6,4965.9],
 names:['北尽间北缝','北梢间北缝','北次间北缝','明间北缝','明间南缝','南次间南缝','南梢间南缝','南尽间南缝']
};
eastFrame.heights=eastFrame.rise.map(y=>eastFrame.center+y);
// Heights refer to purlin centre lines. To avoid conflating different readings,
// the section follows the explicit level annotations in sheet 34. Intermediates
// and the run-out beyond the eave purlin are interpolated, not survey points.
function eastPurlinLevel(z){
 const d=Math.abs(z),a=eastFrame.center+eastFrame.head,m=eastFrame.centerPurlin,r=eastFrame.ridge;
 if(d<=2.205)return r-((r-m)*.5+.315)*d/2.205;
 if(d<=4.41)return m+((r-m)*.5-.315)*(4.41-d)/2.205;
 if(d<=10.794)return a+(m-a)*(10.794-d)/(10.794-4.41);
 return a-(d-10.794)*.318
}
function signedMM(v){return (v>.0001?'+':'')+(Math.abs(v)<.0001?'0.0':v.toFixed(1))}
function offsetB(i){return eastFrame.sampled[i]-eastFrame.sampled[3]}
function codeB(i){return 'B'+(i+2)}
function viewB(i){return 'postB'+(i+2)}


;
// core
'use strict';
/* One unit = one metre. -X north, -Z east, +Y up. All construction groups use a local west-facing front. */
const T=THREE, pi=Math.PI, TAU=pi*2, clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), D=[-1,1], vec=(...args)=>new T.Vector3(...args), col=c=>new T.Color(c);
let seed=857; function rand(){return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
const $=id=>document.getElementById(id), scene=new T.Scene(), camera=new T.PerspectiveCamera(54,1,.025,640);
const renderer=new T.WebGLRenderer({canvas:$('world'),antialias:!window.tourCompact,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
renderer.outputColorSpace=T.SRGBColorSpace;
const sun=new T.DirectionalLight(0xffe1ab,2.78),hemi=new T.HemisphereLight(0xe3effc,0xc5b09b,1.387);
sun.castShadow=true;
let shadowSize=Math.min(renderer.capabilities.maxTextureSize,window.tourCompact?1024:3072);
sun.shadow.mapSize.set(shadowSize,shadowSize);
Object.assign(sun.shadow.camera,{left:-55,right:55,bottom:-60,top:60,near:5,far:228});sun.shadow.camera.updateProjectionMatrix();
sun.shadow.normalBias=.017;sun.shadow.bias=-.00014;sun.shadow.radius=2;
sun.target.position.set(0,6,13);sun.position.copy(sun.target.position).add(vec(60,96,68));
const aperture=new T.DirectionalLight(0xffe7c6, .38);aperture.position.set(2,3,9);
scene.add(aperture);
for(let [x,y,z,intensity,dist] of [[-3,17.6,-14.8,51,14],[8,16,-15,22,9],[-12,16.8,-15,24,9],[-22,4,54,48,14]]){let l=new T.PointLight(0xffebd3,intensity,dist,1.65);l.position.set(x,y,z);scene.add(l)}
const torch=new T.PointLight(0xffe3b4,0,13,1.6);
const bounce=new T.DirectionalLight(0xadc9ff,.57);bounce.position.set(-6,5,-9);
scene.add(sun,sun.target,hemi,torch,bounce);
function relight(){renderer.shadowMap.needsUpdate=true}
const transparent=(opacity)=>({transparent:true,opacity,depthWrite:false});
const mat=(color,params)=>new T.MeshStandardMaterial({color,roughness:.88,...params});
const sceneRoot=new T.Group();sceneRoot.name='五台山佛光寺';scene.add(sceneRoot);
function group(parent,x=0,y=0,z=0,angle=0,name=''){let g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle;g.name=name;parent.add(g);return g}
const node=(g,geo,m,x=0,y=0,z=0)=>{let a=new T.Mesh(geo,m);a.position.set(x,y,z);g.add(a);return a};
const unitBox=new T.BoxGeometry(1,1,1),unitPlane=new T.PlaneGeometry(1,1),shapeCache=new Map();
function geom(key,fn){if(!shapeCache.has(key))shapeCache.set(key,fn());return shapeCache.get(key)}
function box(g,m,x,y,z,w,h,d){const a=node(g,unitBox,m,x,y,z);a.scale.set(w,h,d);return a}
function plane(g,m,x,y,z,w,h,ry=0,rx=0){const a=node(g,unitPlane,m,x,y,z);a.scale.set(w,h,1);a.rotation.set(rx,ry,0,'YXZ');return a}
function rod(g,m,x,y,z,r,h,n=12,top=1){let a=node(g,geom('r'+n+'_'+top,()=>new T.CylinderGeometry(top,1,1,n)),m,x,y,z);a.scale.set(r,h,r);return a}
function orb(g,m,x,y,z,w,h=w,d=w,n=10){let a=node(g,geom('o'+n,()=>new T.SphereGeometry(1,n,Math.floor(n*.7))),m,x,y,z);a.scale.set(w,h,d);return a}
function ring(g,m,x,y,z,r,s,rx=0,n=18){let a=node(g,geom('t'+[r,s,n],()=>new T.TorusGeometry(r,s,6,n)),m,x,y,z);a.rotation.x=rx;return a}
function beam(g,m,a,b,r,h=0,n=8){
 let diff=vec(...b).sub(vec(...a)),length=diff.length(),o=h?box(g,m,0,0,0,r,length,h):rod(g,m,0,0,0,r,length,n);
 o.position.copy(vec(...a).lerp(vec(...b),.5)); o.quaternion.setFromUnitVectors(vec(0,1,0),diff.normalize());return o
}
function outline(g,m,pts,d,x=0,y=0,z=0,angle=0,bevel=0){
 let key='s'+pts+'_'+d+'_'+bevel;
 let geo=geom(key,()=>{const sh=new T.Shape(pts.map(a=>new T.Vector2(...a)));let q=new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1});q.translate(0,0,-d/2);return q});
 let a=node(g,geo,m,x,y,z);a.rotation.y=angle;return a
}
function grid(g,m,A,B,point,tex=(s,t)=>[s,t],flip=false){
 let v=[],uv=[],idx=[];
 for(let i=0;i<=A;i++)for(let j=0;j<=B;j++){let s=i/A,t=j/B;v.push(...point(s,t));uv.push(...tex(s,t));if(i<A&&j<B){let k=i*(B+1)+j,l=k+B+1;idx.push(...(flip?[k,l+1,l,k,k+1,l+1]:[k,l,l+1,k,l+1,k+1]))}}
 let a=new T.BufferGeometry();a.setAttribute('position',new T.Float32BufferAttribute(v,3));a.setAttribute('uv',new T.Float32BufferAttribute(uv,2));a.setIndex(idx);a.computeVertexNormals();return node(g,a,m)
}
// Keep component identities after batching. Each interval names a contiguous set
// of triangles. Object selection therefore follows the geometry even when doors move.
function identify(group,id,label=''){
 group.userData.catalogTag=[id,label];return group
}
// Bake each static layer in its own frame. Keep texture orientation parallel to the longest grain.
function bake(g,shade=true) {
 g.updateWorldMatrix(true,true);const inv=g.matrixWorld.clone().invert(),chunks=new Map();
 g.traverse(o=>{if(!o.isMesh)return;const m=o.material;let e=chunks.get(m);if(!e){e={list:[],nv:0,ni:0};chunks.set(m,e)}
 let b=o.geometry;e.nv+=b.attributes.position.count;e.ni+=b.index?b.index.count:b.attributes.position.count;let ref=o;while(ref&&ref!==g&&!ref.userData.catalogTag)ref=ref.parent;
 if(ref?.userData.catalogTag)o.userData.catalogTag=ref.userData.catalogTag;
 e.list.push(o)});
 g.clear();
 for(let [m,e] of chunks){
  let P=new Float32Array(3*e.nv),N=new Float32Array(3*e.nv),U=new Float32Array(2*e.nv),C=m.vertexColors?new Float32Array(3*e.nv):null,I=e.nv>65535?new Uint32Array(e.ni):new Uint16Array(e.ni);
  let u=0,j=0,tagRuns=[];const p=vec(),n=vec(),M=new T.Matrix4(),NM=new T.Matrix3();
  for(let o of e.list){
   let ref=o;while(ref&&ref!==g&&!ref.userData.catalogTag)ref=ref.parent;
   let tag=ref?.userData.catalogTag||null;
   if(o.userData.tagRuns?.length){for(let [start,info] of o.userData.tagRuns)tagRuns.push([j/3+start,info||tag])}
   else if(tag!==(tagRuns.at(-1)?.[1]||null))tagRuns.push([j/3,tag]);
   const b=o.geometry;M.multiplyMatrices(inv,o.matrixWorld);NM.getNormalMatrix(M);
   const {position,normal,uv,color}=b.attributes,idx=b.index,sc=o.scale;
   let k=m.userData.tiles,sz=[sc.x,sc.y,sc.z],f=rand()*5,h=rand()*4;
   let dim=k&&b===unitBox,bark=k&&b.type==='CylinderGeometry';
   let scaleTone=(m.userData.vary?.83+rand()*.26:1)*(o.userData.shade??1);
   for(let i=0;i<position.count;i++){
    const off=(i+u)*3; p.fromBufferAttribute(position,i).applyMatrix4(M);p.toArray(P,off);
    n.fromBufferAttribute(normal,i).applyNormalMatrix(NM);n.toArray(N,off);
    if(uv){let a=uv.getX(i),b0=uv.getY(i);
     if(dim){
      let side=Math.floor(i/8),x=side===0?sz[2]:sz[0],y=side===1?sz[2]:sz[1];
      if(m.userData.grain&&y>x)[a,b0,x,y]=[b0,a,y,x];
      a=a*x/k[0]+f;b0=b0*y/k[1]+h;
     }else if(bark){let along=sc.y/k[0],across=TAU*sc.x/k[1];if(m.userData.grain)[a,b0]=[b0*along+h,a*across+f];else [a,b0]=[a*TAU*sc.x/k[0],b0*sc.y/k[1]]}
     U[(i+u)*2]=a;U[(i+u)*2+1]=b0;
    }
    if(C){let v=scaleTone;if(m.userData.grain&&dim&&i%4<2)v*=.96;
     C[off]=v*(color?color.getX(i):1);C[off+1]=v*(color?color.getY(i):1);C[off+2]=v*(color?color.getZ(i):1)}
   }
   for(let i=0;i<(idx?idx.count:position.count);i++)I[j++]=u+(idx?idx.getX(i):i);
   u+=position.count;
  }
  let a=new T.BufferGeometry();a.setAttribute('position',new T.BufferAttribute(P,3));a.setAttribute('normal',new T.BufferAttribute(N,3));a.setAttribute('uv',new T.BufferAttribute(U,2));
  if(C)a.setAttribute('color',new T.BufferAttribute(C,3));a.setIndex(new T.BufferAttribute(I,1));a.computeBoundingSphere();
  let o=node(g,a,m);if(tagRuns.length)o.userData.tagRuns=tagRuns;o.castShadow=shade&&!m.transparent&&!m.userData.noshadow;o.receiveShadow=true;o.name=m.name||g.name;
 }
 return g
}
function canvasTex(width,height,draw,repeat=true) {
 const c=document.createElement('canvas');c.width=width;c.height=height;
 draw(c.getContext('2d'),width,height);
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
function noiseCanvas(type) {
 let wood=type==='wood',floor=type==='floor',bricks=type==='brick',rock=type==='rock',tiles=type==='tile';
 return canvasTex(128,wood?64:128,(c,w,h)=>{
 let q=c.createImageData(w,h),lattice=new Float32Array(256*256);for(let i=0;i<lattice.length;i++)lattice[i]=rand()-.5;
 function noise(x,y,xx,yy){
   let i=Math.floor(x),j=Math.floor(y),s=x-i,t=y-j;s*=s*(3-2*s);t*=t*(3-2*t);
   let a=i&(xx-1),b=i+1&(xx-1),e=(j&(yy-1))*256,d=(j+1&(yy-1))*256;
   return (lattice[a+e]*(1-s)+lattice[b+e]*s)*(1-t)+(lattice[a+d]*(1-s)+lattice[b+d]*s)*t
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let i=(y*w+x)*4,a=x/w,b=y/h,warp=noise(a*8,b*8,8,8);
  let v=203+warp*34+noise(a*32,b*32,32,32)*23+noise(a*128,b*128,128,128)*17+(rand()-.5)*(wood?34:43);
  if(wood){
   let z=b+warp*.008+noise(a*4,b*8,4,8)*.025;
   v+=noise(a*4,z*128,4,128)*54+noise(a*16,z*256,16,256)*39+noise(a*8,z*32,8,32)*23;
   v-=14*Math.pow(Math.abs(Math.sin(2*pi*z*92)),9);
  }
  let ratio=(v-185)/85;q.data[i]=v+3;q.data[i+1]=v+(wood?ratio*6:0);q.data[i+2]=v+(wood?ratio*14:0);q.data[i+3]=255;
 }
 c.putImageData(q,0,0);
 if(wood){
   for(let i=0;i<310;i++){let x=rand()*w,y=rand()*h,l=12+Math.pow(rand(),2)*420; c.strokeStyle='rgba(49,30,16,'+(.11+rand()*.34)+')';c.lineWidth=.4+rand()*1.6;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*.53,y-3+rand()*6,x+l,y-3+rand()*6);c.stroke()}
 }else if(floor||bricks||rock||tiles){
   let rows=floor?8:bricks?18:tiles?16:9,cols=floor?6:bricks?8:tiles?8:5,h0=h/rows;
   for(let j=0;j<rows;j++){
    let y=j*h0,off=(j%2)*w/cols/2,x=-off;
    while(x<w-.1){
     let len=rock?w/cols*(.55+rand()*.8):w/cols;
     let b=y+(rock?rand()*3:0),d=rock?9:floor?3:tiles?2:4;
     c.fillStyle='rgba(50,37,22,'+(rand()*(bricks?.21:.19))+')';c.fillRect(x,b,len,h0);
     c.lineWidth=d+2;c.strokeStyle='rgba(42,34,28,.29)';c.strokeRect(x,b,len,h0);
     c.lineWidth=d*.6;c.strokeStyle=bricks?'rgba(250,237,199,.52)':'rgba(39,36,31,.62)'; c.strokeRect(x,b,len,h0);
     c.lineWidth=1.5;c.strokeStyle='rgba(255,255,245,.44)';c.beginPath();c.moveTo(x+3,b+h0-2);c.lineTo(x+3,b+3);c.lineTo(x+len-3,b+3);c.stroke();x+=len
    }
   }
 }
 })
}
let tex={};function surface(name,c,type,a,b,bump=.022){
 let map=tex[type]??(tex[type]=noiseCanvas(type));let o=mat(c,{map,bumpMap:map,bumpScale:bump,vertexColors:true});
 o.userData={tiles:[a,b],grain:type==='wood',vary:true};o.name=name;return o
}
const old=surface('素木',0xa97d5c,'wood',3.8,1.15),wood=surface('枋木',0x876049,'wood',4,1.3),dark=surface('深色木材',0x664333,'wood',4,1.25),
red=surface('土朱木',0xac5035,'wood',4.1,1.15), doorWood=surface('板门',0xb3593c,'wood',4.8,1.4),doorBack=surface('门背',0x916e50,'wood',4.5,.92),
raf=surface('椽木',0xab7050,'wood',3,.85), lime=surface('灰泥',0xf6e3c2,'plaster',1.8,1.8), blush=surface('朱墙',0xc76449,'plaster',2.6,2.4),
earth=surface('夯土',0xc1af8d,'plaster',6,6,.05), rock=surface('毛石',0xa19076,'rock',4.7,3.8,.075),brick=surface('青砖',0xa19482,'brick',2.9,2.2,.035),
pave=surface('条石',0xcdbea7,'floor',5,4.9,.043),stone=surface('石雕',0xc7b69d,'plaster',1.1,1,.036), slate=surface('砖地',0x958776,'floor',3.9,3.7,.03),
grass=surface('草皮',0x99a062,'plaster',1.6,1.5,.095),tile=surface('板瓦',0x595f65,'tile',2,4),roll=surface('筒瓦',0x666b70,'plaster',.6,.7),
brass=mat(0xb6864e,{metalness:.44,roughness:.53}),iron=mat(0x40332e,{metalness:.4}),ivory=mat(0xeadabc),soot=mat(0x302821),green=mat(0x41675f),ochre=mat(0xbc914b);
const fadeMap=canvasTex(128,128,(c,w,h)=>{let d=c.createRadialGradient(64,64,0,64,64,64);d.addColorStop(0,'#fff');d.addColorStop(.35,'#ffffffaa');d.addColorStop(1,'#ffffff00');c.fillStyle=d;c.fillRect(0,0,w,h)},false);
const ao=new T.MeshBasicMaterial({map:fadeMap,color:0x2e1d0b,...transparent(.54)});
function shade(g,x,y,z,w,d){return plane(g,ao,x,y+.009,z,w,d,0,-pi/2)}
function plaque(g,str,x,y,z,w,h,blue=false) {
 let p=group(g,x,y,z);
 const label=mat(0xffffff,{map:canvasTex(1024,Math.floor(1024*h/w),(c,W,H)=>{
  c.fillStyle=blue?'#334554':'#362920';c.fillRect(0,0,W,H);c.strokeStyle='#c6974c';c.lineWidth=5;c.strokeRect(10,10,W-20,H-20);c.lineWidth=2;c.strokeRect(19,19,W-38,H-38);
  c.fillStyle='#e1b76a';c.textBaseline='middle';c.textAlign='center';const sp=(W-68)/str.length;
  c.font='bold '+Math.min(sp*.93,H*.75)+'px STKaiti, KaiTi, "Songti SC", serif';
  [...str].forEach((s,i)=>c.fillText(s,W-34-sp*(i+.5),H*.54))
 },false)});
 box(p,dark,0,0,0,w+.085,h+.085,.09);plane(p,label,0,0,.048,w,h);
}
const layers={roof:[],rafter:[],structure:[],ceiling:[],wall:[],altar:[],inscriptions:[],site:[],nature:[],pines:[]};
function layer(g,key,name){let p=group(g,0,0,0,0,name);layers[key].push(p);return p}
const obstacles=[],levels=[];
function block(g,x,z,w,d,condition=null) {
 g.updateWorldMatrix(true,false);let a=vec(x,0,z).applyMatrix4(g.matrixWorld),b=vec(w,0,d).applyQuaternion(g.getWorldQuaternion(new T.Quaternion()));
 obstacles.push({x:a.x,z:a.z,w:Math.abs(b.x)/2,d:Math.abs(b.z)/2,condition,p:a.y});
}
function terrace(g,x,z,w,d,y){
 g.updateWorldMatrix(true,false);let a=vec(x,y,z).applyMatrix4(g.matrixWorld),b=vec(w,0,d).applyQuaternion(g.getWorldQuaternion(new T.Quaternion()));levels.push({x:a.x,z:a.z,w:Math.abs(b.x)/2,d:Math.abs(b.z)/2,h:a.y})
}
const eaveRise=eastFrame.rise,plainPosts=[1,2,3];
const X=eastFrame.x,Z=eastFrame.z,EAST=[0,13.9,-21.42],WEN=[-29,.85,52];


;
// daylight
'use strict';
const tourLight={views:{},loaded:false,scans:{},requests:[],direction:vec(0,1,0),ao:{east:{value:null},court:{value:null},on:{value:0},available:false},sceneGain:{value:1},directGain:{value:1}};
function skyData(key){return tourLight.views[key]}
async function getWebSurfaces(){
 if(window.tourBinary) {
   const s=atob(window.tourBinary);delete window.tourBinary;const a=new Uint8Array(s.length);
   for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);
   return a.buffer;
 }
 const request=async small=>{
   const response=await fetch(small?'light.bin':'full.bin');
   if(!response.ok)throw new Error('材质读取失败');
   const len=Number(response.headers.get('content-length'));
   if(!response.body||!len)return response.arrayBuffer();
   const reader=response.body.getReader(),chunks=[];let n=0;
   while(true){
     const {done,value}=await reader.read();if(done)break;
     n+=value.length;chunks.push(value);
     if(window.tourProgress)tourProgress(Math.min(63,Math.floor(60*n/len)+3));
   }
   return new Blob(chunks).arrayBuffer()
 };
 try{return await request(window.tourCompact)}catch{return await request(true)}
}
async function setupLightGrid(k,data) {
 if(!renderer.capabilities.isWebGL2||!window.DecompressionStream)return false;
 const [x,y,z]=k==='court'?[120,40,170]:[152,52,120];
 const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
 const bytes=new Uint8Array(await new Response(stream).arrayBuffer());
 if(bytes.length!==x*y*z)return false;
 let tex=new T.Data3DTexture(bytes,x,y,z);tex.format=T.RedFormat;tex.type=T.UnsignedByteType;
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;tex.unpackAlignment=1;tex.needsUpdate=true;
 tourLight.ao[k].value=tex;return true
}
async function unpackTexture(info,data) {
 const {k,sunX,elev}=info;
 const img=new Image(),url=URL.createObjectURL(new Blob([data],{type:'image/webp'}));
 try{img.src=url;await img.decode()}finally{URL.revokeObjectURL(url)}
 const t=new T.Texture(img);t.name=k;
 if(sunX!=null){
   t.flipY=false;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;
   t.wrapS=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;
   tourLight.views[k]={map:t,sunX,elev}
 }else{
   if(!k.endsWith('A')&&!k.endsWith('N'))t.colorSpace=T.SRGBColorSpace;
   t.wrapS=t.wrapT=T.RepeatWrapping;
   t.anisotropy=Math.min(window.tourCompact?1:k.endsWith('N')?2:4,renderer.capabilities.getMaxAnisotropy());
   tourLight.scans[k]=t
 }
 t.needsUpdate=true;
}
const dayStart=(async()=>{
 const data=await getWebSurfaces(),len=new DataView(data).getUint32(0,true),meta=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,len)));
 let pos=4+len;const grids=[],images=[];
 for(const v of meta){
   const raw=new Uint8Array(data,pos,v.n);pos+=v.n;
   if(v.k==='east'||v.k==='court')grids.push(setupLightGrid(v.k,raw).catch(()=>false));
   else images.push(unpackTexture(v,raw));
 }
 await Promise.all(images);
 tourLight.ao.available=(await Promise.all(grids)).every(Boolean);
 tourLight.loaded=true;window.tourProgress?.(68);
})().catch(err=>{console.error(err);tourLight.loadFailed=true});

// The three sky domes share the direction of the calculated sun. The distant
// horizon is kept fixed. The night sky is illustrative, including lunar light.
function blueDome(){
 const a=skyData('sunny'),b=skyData('late'),c=skyData('mist');
 const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
  uniforms:{clearSky:{value:a.map},amberSky:{value:b.map},cloudSky:{value:c.map},
   xSun:{value:vec(a.sunX,b.sunX,c.sunX)}, ySun:{value:vec(1-a.elev*2/pi,1-b.elev*2/pi,1-c.elev*2/pi)},
   turn:{value:0},pivot:{value:.5},glow:{value:1},clouds:{value:0},twilight:{value:0},dusk:{value:0},expose:{value:1},
   key:{value:col(0xfff8f1)},tint:{value:col(0xffffff)},dirSun:{value:vec()},mistColor:{value:col(0xd6e0e5)}},
  vertexShader:'varying vec3 D;void main(){D=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:[
   'uniform sampler2D clearSky,amberSky,cloudSky;',
   'uniform vec3 xSun,ySun,key,tint,dirSun,mistColor;uniform float turn,pivot,glow,clouds,twilight,dusk,expose;varying vec3 D;',
   'float starHash(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));h+=dot(h,h.yzx+19.19);return fract((h.x+h.y)*h.z);}',
   'float stars(vec3 d){vec2 p=d.xz/(max(0.,d.y)+.69)*194.;vec2 q=floor(p);float h=starHash(q);',
   'vec2 offset=vec2(starHash(q+.714),starHash(q+17.34)); float r=length(fract(p)-.28-.44*offset);',
   'return smoothstep(.972,1.,h)*(1.-smoothstep(0.,.215,r))*.44*smoothstep(.12,.50,d.y);}',
   'void main(){vec3 d=normalize(D);float v=acos(clamp(d.y,0.0,1.0))*.63661977;',
   'float s=atan(d.x,d.z)*.159154943-turn;',
   'vec3 ty=v<pivot?ySun*v/pivot:mix(ySun,vec3(1.),(v-pivot)/(1.-pivot));ty=min(ty,vec3(.972));',
   'vec3 x=s+xSun;vec3 bright=texture2D(clearSky,vec2(x.x,ty.x)).rgb;',
   'vec3 gold=texture2D(amberSky,vec2(x.y,ty.y)).rgb;',
   'vec3 grey=texture2D(cloudSky,vec2(x.z,ty.z)).rgb;',
   'float mu=dot(d,dirSun);float nearSun=max(0.,mu);float moon=max(0.,-mu);',
   'float air=1.-smoothstep(.0,.52,d.y);',
   'vec3 c=mix(bright,gold,twilight);c=mix(c,grey,clouds*.961);',
   'c*=mix(vec3(.871,.956,1.024),mix(vec3(1.06,.76,.545),vec3(.782,.825,.946),smoothstep(.09,.87,d.y)),twilight);',
   'c*=mix(.674,1.,glow);',
   'c+=(vec3(.66,.21,.061)*twilight*air*pow(nearSun,5.)+key*(.51*pow(nearSun,44.)+1.2*pow(nearSun,427.)))*(1.-clouds);',
   'c+=mix(vec3(1.),key,.47)*(1.-clouds*clouds)*smoothstep(.99989,.99996,mu)*glow*4.;',
   'vec3 nightSky=mix(vec3(.028,.060,.123),vec3(.0028,.0063,.024),smoothstep(-.096,.697,d.y));',
   'nightSky+=grey*vec3(.012,.022,.044)*(.42+.96*clouds);',
   'nightSky+=vec3(.53,.68,1.)*(stars(d)+.049*pow(moon,19.)+.112*pow(moon,190.)+.88*smoothstep(.99989,.99996,moon))*(1.-clouds);',
   'c=mix(c,nightSky,dusk)*tint*expose;',
   'c=mix(mistColor,c,smoothstep(-.018,.165,d.y));',
   'gl_FragColor=vec4(c,1.);',
   '#include <colorspace_fragment>','}'
  ].join('\n')
 });
 const obj=node(scene,new T.SphereGeometry(450,52,32),m);
 obj.name='天空 · 环境示意';obj.frustumCulled=false;obj.renderOrder=1;
 return obj
}

function groundLight(){
 if(!tourLight.loaded)return;
 const a=tourLight.ao;
 let active=!exhibit&&layerState.roof&&layerState.wall&&section>=21&&layerState.structure;
 a.on.value=a.available&&active?(doorShift?.42:1):0;
 const p=camera.position;
 const x=Math.abs(p.x),z=Math.abs(p.z+21.42);
 const ih=active?Math.min(clamp((19.37-x)/3,0,1),clamp((11.15-z)/3.713,0,1),clamp((26.4-p.y)/3,0,1)):0;
 const iw=active?Math.min(clamp((12-Math.abs(p.x+29))/4,0,1),clamp((17-Math.abs(p.z-52))/3,0,1),clamp((13-p.y)/3,0,1)):0;
 const indoor=Math.max(ih,iw);
 tourLight.sceneGain.value=1+indoor*(.96+seasonWorld.night.value*.416);
 seasonWorld.coating.value=exhibit?0:seasonWorld.snow.value;
 tourLight.directGain.value=exhibit?0:active?1:.18;
}


;
// season
'use strict';
// Representative dates in a common year, local civil time (UTC+8).
// The equations for declination and equation of time follow NOAA GML's
// General Solar Position Calculations. Not a historic or terrain survey.
const seasons=[
 {name:'春',date:'4 月 15 日',day:105,accent:'#f2bbb3',leaf:0xa8c577,fir:0x668652,land:0x95ad5c},
 {name:'夏',date:'7 月 15 日',day:196,accent:'#a5cc90',leaf:0x587c3e,fir:0x385f42,land:0x6b863e},
 {name:'秋',date:'10 月 15 日',day:288,accent:'#eba45c',leaf:0xa17845,fir:0x506446,land:0xb39a55},
 {name:'冬',date:'1 月 15 日',day:15,accent:'#b8dcf3',leaf:0x78634d,fir:0x536658,land:0x8c8273}
];
const skyDefaults={season:2,minutes:915,colorMode:'auto',temperature:5200,color:'#ffd39f',exposure:0,cloud:.18,snow:.85,lamps:true};
const seasonWorld={distant:[],sprays:[],uniform:{value:2},snow:{value:0},coating:{value:0},night:{value:0},bloom:null,fallen:null,hill:null};
const climate={...skyDefaults};
const skyStore='foguang.seasons.v2';
let sunMotion=false,sunTick=0,playBase=0,playStart=0,storageTimer=0;
function readSkyPrefs(){
 try{
  const o=JSON.parse(localStorage.getItem(skyStore)||'{}');
  for(const [key,lo,hi] of [['minutes',0,1439],['season',0,3],['temperature',2000,10000],['exposure',-1.6,1.6],['cloud',0,1],['snow',0,1]]){
   if(Number.isFinite(o[key]))climate[key]=clamp(o[key],lo,hi)
  }
  climate.season=Math.round(climate.season);climate.minutes=Math.round(climate.minutes);
  if(['auto','temp','tint'].includes(o.colorMode))climate.colorMode=o.colorMode;
  if(/^#[0-9a-f]{6}$/i.test(o.color||''))climate.color=o.color;
  if(typeof o.lamps==='boolean')climate.lamps=o.lamps
 }catch{}
}
readSkyPrefs();
function storeSky(){
 if(document.documentElement.hasAttribute('data-presenting'))return;
 clearTimeout(storageTimer);
 try{localStorage.setItem(skyStore,JSON.stringify(climate))}catch{}
}
function saveSkySoon(){clearTimeout(storageTimer);storageTimer=setTimeout(storeSky,280)}
function solarClock(minute=climate.minutes,season=climate.season){
 const rad=pi/180,phi=38.86917*rad,lon=113.38778;
 const a=TAU/365*(seasons[season].day-1+minute/1440-.5),sin=Math.sin,cos=Math.cos;
 const eq=229.18*(.000075+.001868*cos(a)-.032077*sin(a)-.014615*cos(2*a)-.040849*sin(2*a));
 const d=.006918-.399912*cos(a)+.070257*sin(a)-.006758*cos(2*a)+.000907*sin(2*a)-.002697*cos(3*a)+.00148*sin(3*a);
 const noon=720-(eq+4*lon-480),angle=(minute-noon)*rad/4;
 const arc=4*Math.acos(clamp((cos(90.833*rad)-sin(d)*sin(phi))/(cos(phi)*cos(d)),-1,1))/rad;
 const v=vec(sin(phi)*cos(d)*cos(angle)-cos(phi)*sin(d),sin(phi)*sin(d)+cos(phi)*cos(d)*cos(angle),cos(d)*sin(angle));
 const elevation=Math.asin(clamp(v.y,-1,1));
 return {v,elevation,degrees:elevation/rad,az:Math.atan2(v.x,v.z),noon,rise:noon-arc,set:noon+arc}
}
const riseSet=seasons.map((_,i)=>solarClock(720,i));
const dayEase=(a,b,x)=>{let u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)};
const displayTime=m=>{let t=(Math.round(m)%1440+1440)%1440;return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};
function warmLight(k){
 const samples=[[2000,0xff8433],[2600,0xffa259],[3200,0xffb777],[3800,0xffc38b],[4500,0xffd2aa],[5100,0xffdfbd],[5600,0xffe9d2],[6500,0xfffaf4],[7500,0xe4edff],[8500,0xcbdeff],[10000,0xb1cdff]];
 const i=Math.max(1,samples.findIndex(x=>x[0]>=k)),u=samples[i-1],v=samples[i];
 return col(u[1]).lerp(col(v[1]),clamp((k-u[0])/(v[0]-u[0]),0,1))
}
function refreshFoliage(){
 const env=seasonWorld,k=climate.season,plant=seasons[k],amount=k===3?climate.snow:0;
 env.uniform.value=k;env.snow.value=amount;
 if(!env.hill)return;
 const pine=col(plant.fir),broad=col(plant.leaf);
 for(const t of env.distant){
  const buf=t.mesh.instanceColor.array,n=t.mesh.count;
  const tmp=col(0);
  for(let i=0;i<n;i++){
   const j=t.order[i],a=Math.abs(Math.sin(j*332.27+t.id*12.46)),b=(Math.cos(j*22.264+t.id*79)+1)*.5;
   let c=tmp.copy(t.evergreen?pine:broad);
   if(!t.evergreen){
    if(k===0)c.lerp(col(0xfdd8d4),a>.968?.621:a*.032);
    if(k===2)c.lerp(col(b<.48?0x9b4726:0xc38b3f),a*.96);
    if(k===3)c.lerp(col(0xd5e1e9),amount*(.14+.63*b))
   }else if(k===3)c.lerp(col(0xd3dfed),amount*(.03+.238*b));
   const brightness=t.base[i*3+1]/.164;
   c.multiplyScalar((.767+brightness*.542)*(.681+b*.434)*(t.evergreen?1.186:.861));
   c.toArray(buf,i*3)
  }
  t.mesh.instanceColor.needsUpdate=true;
  t.mesh.material.alphaTest=k===3&&!t.evergreen?.088:.24
 }
 for(const t of env.sprays){
  t.mesh.visible=t.evergreen||k!==3;
  if(t.evergreen)t.mesh.material.color.setRGB(...[[1.02,1.26,.86],[.81,.99,.87],[.89,.815,.72],[.782,.906,.938]][k]);
  else{
   const slots=[[1.75,1.43,.813],[.921,1,.8],[[5.93,.87,.33],[4.73,.42,.24],[5.73,1.99,.531],[4.997,.914,.27]][t.id-4],[1,1,1]];
   t.mesh.material.color.setRGB(...slots[k])
  }
 }
 env.bloom.visible=k===0;env.fallen.visible=k===2;
 const [scrub,stems,flowers]=env.herbs;
 scrub.visible=k!==3||amount<.31;stems.visible=k!==3;flowers.visible=k===0||k===1;
 for(const o of [scrub,stems])o.material.color.setRGB(...[[1.25,1.31,1],[.78,.918,.875],[1.804,.762,.55],[1.219,.707,.699]][k]);
 flowers.material.color.setHex(k===0?0xffdedb:0xfff5e9);
 env.hill.color.setHex([0xf3ffcb,0xe6f3cf,0xffcb91,0xd0c8bb][k]);
 relight()
}
function seasonLightState(){
 const s=solarClock(),degrees=s.degrees,a=climate.cloud,night=1-dayEase(-10,1.7,degrees),day=dayEase(-4,14,degrees),gold=1-dayEase(4,27,degrees),gain=Math.pow(2,climate.exposure);
 const autoK=Math.round(2350+dayEase(-1,35,degrees)*3070+a*390+night*6580);
 let auto=warmLight(clamp(autoK,2000,10000));
 let key=climate.colorMode==='auto'?auto:climate.colorMode==='temp'?warmLight(climate.temperature):col(climate.color);
 key.lerp(col(0x88acff),climate.colorMode==='auto'?night:0);
 return {s,degrees,cloud:a,night,day,gold,gain,autoK,key}
}

// Static lighting in the isolated component viewer keeps joinery legible.
// On the grounds, +X points south and +Z points west.
function ambientLamps(night,gain){
 if(!tourLight.roomLights){
  const inside=scene.children.filter(o=>o.isPointLight&&o!==torch);
  tourLight.roomLights=inside.map((o,i)=>[o,o.intensity,[47,25,26,40][i]]);
  for(const [x,y,z,strength,reach] of [[0,16.26,-10.47,38,12],[0,2.81,82.45,25,11],[-18.6,3.9,51,26,10]]){
   const bulb=new T.PointLight(0xffa35c,0,reach,1.96);
   bulb.position.set(x,y,z);scene.add(bulb);tourLight.roomLights.push([bulb,0,strength])
  }
 }
 const dim=dayEase(.02,.9,night);
 for(const [bulb,day,late] of tourLight.roomLights){
  bulb.intensity=exhibit?0:gain*(day*(1-dim)+(climate.lamps?late:0)*dim);
  bulb.color.setHex(0xffdfbc).lerp(col(0xffa061),dim)
 }
}
function applyDaylight(forceShadow=true){
 if(!tourLight.loaded)return;
 const {s,degrees,cloud,night,day,gold,gain,key}=seasonLightState();
 seasonWorld.night.value=night;
 const twilight=gold*(1-night),tuned=climate.colorMode!=='auto';
 const tint=col(0xffffff).lerp(key,tuned?.62:0);
 const fog=col(0xc9deef).lerp(col(0xd9ddde),cloud).lerp(col(0xffc794),twilight*(1-.42*cloud));
 fog.lerp(col(0x31486e),night).multiply(tint).multiplyScalar(Math.pow(gain,.68));
 scene.fog?.color.copy(fog);
 tourLight.haze=(.00305+cloud*.00395+twilight*.00163+night*.00117+[.00052,.00026,.0001,.00088][climate.season]);
 if(sky){
  const u=sky.material.uniforms;
  u.mistColor.value.copy(fog);
  u.turn.value=s.az/TAU;u.pivot.value=clamp(1.-s.elevation*2/pi,.12,.932);
  u.dirSun.value.copy(s.v);u.key.value.copy(key);u.tint.value.copy(tint);
  u.expose.value=Math.pow(gain,.68);u.twilight.value=gold;u.clouds.value=cloud;
  u.glow.value=dayEase(-.83,7.5,degrees);u.dusk.value=night
 }
 const V=tourLight.direction.copy(s.v);
 if(degrees<0)V.negate();
 V.y=Math.max(.032,V.y);V.normalize();
 ambientLamps(night,gain);
 if(exhibit){
  sun.color.setHex(0xffe5c0);sun.intensity=3.26;
  hemi.color.setHex(0xe9f0ff);hemi.groundColor.setHex(0xd9b994);hemi.intensity=1.92;
  bounce.color.setHex(0xadc9ff);bounce.intensity=.61;
  aperture.color.setHex(0xffe7c6);aperture.intensity=.44;
 }else{
  sun.color.copy(key);
  const direct=dayEase(0,6,degrees)*(3.84+.94*day)*(1-.921*cloud);
  sun.intensity=(direct+.415*dayEase(.4,8,-degrees)*(1-.612*cloud))*gain;
  sun.target.position.set(0,10,26);
  sun.position.copy(sun.target.position).addScaledVector(V,140);
  Object.assign(sun.shadow.camera,{left:-92,right:92,bottom:-85,top:85,near:1.5,far:315});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.013;sun.shadow.bias=-.000054;
  hemi.color.setHex(0xcfe3ff).lerp(col(0xe4eefa),cloud).lerp(col(0xb6cfff),twilight).lerp(col(0x829ed7),night).multiply(tint);
  hemi.groundColor.setHex(0xeacdaa).lerp(col(0xf3b078),twilight).lerp(col(0x6a80aa),night).multiply(tint);
  hemi.intensity=((1.811+.72*cloud)*(.72+.28*day)*(1.-night)+night*.397)*gain;
  aperture.color.setHex(0xffedce).lerp(col(0xffbf84),twilight).lerp(col(0xb4c9f6),night).multiply(tint);
  aperture.intensity=(.206-.083*twilight-.157*night)*gain;
  bounce.color.setHex(0xb1cafe).multiply(tint);bounce.intensity=aperture.intensity*.55;
 }
 if(forceShadow)relight();
 dirty=true
}

;
// patina
'use strict';
// Material targets are illustrative. Projected inscriptions retain their own sampling
// and do not pass through these simulated wear, stain or colour operations.
const matter={
 '素木':['grain',0xa48c72,.55,.82,1],'枋木':['grain',0x957963,.6,.83,1],'深色木材':['grain',0x725142,.52,.82,1],
 '椽木':['grain',0x926748,.58,.84,1],'土朱木':['grain',0xa55740,.41,.78,2],'板门':['grain',0xa65c45,.52,.8,2],
 '门背':['grain',0x87684d,.69,.84,1],
 '松皮':['bark',0x634431,1.05,.93,0],'树皮':['bark',0x675845,1.13,.94,0],
 '朱墙':['zhu',0xb96448,.49,.89,3],'灰泥':['plaster',0xe5d7bc,.36,.95,3],
 '条石':['pave',0xb9a991,.94,.85,3],'砖地':['slate',0x928373,.69,.88,3],'青砖':['brick',0x898377,.64,.92,3],
 '塔砖':['brick',0xcbb68d,.35,.93,3],'毛石':['blocks',0x92836b,.87,.92,3],'石雕':['sandstone',0xc3ad90,.94,.91,4],
 '青砂石':['sandstone',0xc6b69b,.79,.87,4],'幢身':['sandstone',0xc5b18d,.96,.84,4],
 '铸铁':['sandstone',0x76513c,.9,.8,4],'夯土':['soil',0xaf9971,.77,.99,3],'草皮':['ground',0x849052,0,1,3],
 '板瓦':['plaster',0x514e47,.46,.69,5],'筒瓦':['plaster',0x595753,.51,.67,5],
 '陶瓦':['plaster',0x635e54,.49,.73,4]
};
const naturalMean={
 grain:0x6b6157,pave:0x64564b,slate:0x6b5f49,brick:0x6b6562,blocks:0x928568,sandstone:0xa88e69,
 soil:0x8d8063,bark:0x665240,ground:0x736631,plaster:0x998770,zhu:0x946751
};
const shaderKind = new WeakMap();
const worldLib=[
 'varying vec3 pTemple;',
 'varying vec3 templeN;',
 'uniform float probeFactor, sceneGain,coverSnow,snowKind,seasonTone;',
 'uniform vec3 mapDivisor;',
 'uniform sampler2D weatherMap;',
 '#ifdef REAL_PROBES',
 'uniform highp sampler3D entireCourt;',
 'uniform highp sampler3D mainHall;',
 '#endif',
 'float patchNoise(vec3 p){return texture2D(weatherMap,vec2(.86*p.x-.54*p.z,.93*p.y+.46*p.z+.19*p.x)).g;}',
 'float receiveSky(float activeProbe){',
 '#ifdef REAL_PROBES',
 'if(activeProbe>.01){',
 'vec3 e=pTemple+normalize(templeN)*.193;',
 'vec3 ea=(e-vec3(-24.32,12.,-37.92))/vec3(48.64,16.64,38.4);',
 'vec3 margin=min(ea,1.-ea)*vec3(48.64,16.64,38.4);',
 'float dst=min(margin.x,min(margin.y,margin.z));',
 'float skyLevel=0.;',
 'if(dst<1.0){vec3 ca=(e+normalize(templeN)*.253-vec3(-52.8,-3.96,-44.0))/vec3(105.6,35.2,149.6);',
 'vec3 limits=min(ca,1.-ca);float weight=smoothstep(0.,.044,min(limits.x,min(limits.y,limits.z)));',
 'skyLevel=mix(1.,texture(entireCourt,ca).r,weight);}',
 'if(dst>0.)skyLevel=mix(skyLevel,texture(mainHall,ea).r,smoothstep(0.,1.,dst));',
 'return mix(1.,clamp(skyLevel,0.,1.),activeProbe);}',
 '#endif',
 'return 1.;}'
].join('\n')+'\n';
const surfaceShaders=[
 '',
 // Timber. The rotated grain runs parallel to the member, including on curved posts.
 'vec2 strand=vMapUv;float line=texture2D(weatherMap,strand.yx*vec2(3.6,1.17)).g;float fleck=patchNoise(pTemple*.35);float openGrain=dot(sampledDiffuseColor.rgb,vec3(.22,.69,.09));'+
 'diffuseColor.rgb*=.89+.105*smoothstep(.025,.137,line)+.136*smoothstep(.024,.101,fleck);'+
 'float grayFiber=clamp((openGrain-.136)*2.1+.08,0.,.42);float lightness=dot(diffuseColor.rgb,vec3(.25,.64,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(lightness)*vec3(1.11,1.,.91),grayFiber);',
 // Layers of red wash, worn to a less saturated wood at exposed edges and along lower boards.
 'vec2 strand=vMapUv;float fleck=texture2D(weatherMap,strand.yx*vec2(4.7,.912)).r;float pat=texture2D(weatherMap,strand.yx*vec2(1.713,.423)).r;'+
 'float grain=dot(sampledDiffuseColor.rgb,vec3(.23,.65,.12));float dGround=pTemple.y-(pTemple.z<0.&&pTemple.y>=13.6?13.9:pTemple.x<-17.? .85:0.);'+
 'float weathering=smoothstep(.096,.267,fleck*.71+pat*.4+grain*.26+.046*(1.-smoothstep(0.,.5,abs(dGround))));'+
 'diffuseColor.rgb=mix(diffuseColor.rgb*vec3(1.11,.853,.825),grain*vec3(1.34,1.12,.887),weathering*.97);'+
 'diffuseColor.rgb*=.94+.19*smoothstep(.02,.18,pat);',
 // Vary dirt and plaster at a coarser scale than the joints of the paving.
 'float broad=patchNoise(pTemple*.127);float trace=texture2D(weatherMap,vMapUv.yx*vec2(5.3,3.8)).r;'+
 'diffuseColor.rgb*=(.84+.27*smoothstep(.02,.126,broad))*(.956+.10*smoothstep(.026,.145,trace));',
 // Mineral grain and fine impurities on carved stone.
 'float grainSmall=patchNoise(pTemple*3.14);float grainWide=patchNoise(pTemple*.73);'+
 'diffuseColor.rgb*=.78+.147*smoothstep(.022,.150,grainSmall)+.208*smoothstep(.018,.14,grainWide);',
 // Crests and channels are separate geometry. Weathering on the clay uses no mock joints.
 'float level=patchNoise(pTemple*.218);float granular=patchNoise(pTemple*1.56);'+
 'diffuseColor.rgb*=(.77+.42*smoothstep(.024,.182,level))*(.951+.125*smoothstep(.024,.128,granular));',
 // Muted clay on the sculptural study, preserving all modelled folds.
 'float a=patchNoise(pTemple*1.74),b=patchNoise(pTemple*.485);float l=dot(diffuseColor.rgb,vec3(.235,.67,.095));'+
 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l)*vec3(1.11,1.,.877),.267+.24*smoothstep(.03,.142,a));'+
 'diffuseColor.rgb*=.70+.27*smoothstep(.019,.151,b)+.19*smoothstep(.023,.18,a);',
 // Ferrous hardware
 'float pit=patchNoise(pTemple*8.5);diffuseColor.rgb*=.55+1.37*smoothstep(.023,.118,pit);'
];
// Approximate exposed snow from the undeformed object normal and the two
// ambient-visibility grids. Vertical faces, the sheltered interior, writing
// and isolated assemblies stay readable with the snow slider at maximum.
const dusting=[
 'if(snowKind>2.5){diffuseColor.rgb*=seasonTone<.5?vec3(.986,1.26,.857):seasonTone<1.5?vec3(.61,.913,.65):seasonTone<2.5?vec3(1.37,.995,.826):vec3(1.12,1.,1.12);}',
 'if(snowKind>.5&&coverSnow>.001){',
 'float incline=normalize(templeN).y;',
 'float facingUp=smoothstep(.18,.83,incline);',
 'if(facingUp>.001){',
 'float openTop=receiveSky(1.);',
 '#ifndef REAL_PROBES',
 'if(snowKind>1.5&&((abs(pTemple.x)<18.86&&abs(pTemple.z+21.4)<10.375)||(abs(pTemple.x+29.)<10.58&&abs(pTemple.z-52.)<15.37)))openTop=0.;',
 '#endif',
 'float lightSnow=smoothstep(.27,.741,openTop);',
 'float coarse=smoothstep(.02,.157,patchNoise(.321*pTemple));',
 'float fine=smoothstep(.032,.154,patchNoise(1.736*pTemple));',
 'float flake=smoothstep(.36,1.14,coverSnow+coarse*.423+fine*.174-(snowKind>2.5?.128:snowKind>1.5?.317:.007));',
 'float deposit=min(1.,coverSnow*2.51)*lightSnow*facingUp*flake;',
 'vec3 white=vec3(.765,.848,.964)*(.855+.155*fine+.052*coarse);',
 'diffuseColor.rgb=mix(diffuseColor.rgb,white,deposit*.944);}}'
].join('\n')+'\n';
function dressMaterial(m,kind=0,divisor=new T.Vector3(1,1,1)){
 if(!m?.isMeshStandardMaterial||m.userData.noshadow||m.transparent||shaderKind.has(m))return;
 const state=tourLight,probe=state.ao,compiled=probe.available;
 shaderKind.set(m,[kind,divisor]);
 m.customProgramCacheKey=()=>('study-light-v1-'+kind+'-'+compiled);
 m.onBeforeCompile=shader=>{
   const u=shader.uniforms;
   u.coverSnow=seasonWorld.coating;u.seasonTone=seasonWorld.uniform;
   u.snowKind={value:m.name==='草皮'||m.name==='夯土'?3:kind===5||m.name==='陶瓦'?1:['条石','砖地','青砖','塔砖','毛石','石雕','青砂石','幢身'].includes(m.name)?2:0};
   u.probeFactor=probe.on;u.entireCourt=probe.court;u.mainHall=probe.east;
   u.mapDivisor={value:divisor};u.sceneGain=state.sceneGain;u.weatherMap={value:state.scans.flake};
   shader.vertexShader='varying vec3 pTemple;\nvarying vec3 templeN;\n'+shader.vertexShader.replace('#include <project_vertex>',
     '#include <project_vertex>\n pTemple=(modelMatrix*vec4(transformed,1.)).xyz;templeN=mat3(modelMatrix)*objectNormal;\n');
   shader.fragmentShader=(compiled?'#define REAL_PROBES\n':'')+worldLib+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
     '#include <map_fragment>\n diffuseColor.rgb*=mapDivisor;\n'+surfaceShaders[kind]+'\n'+(kind>=3&&kind<=5?dusting:''));
   shader.fragmentShader=shader.fragmentShader.replace('#include <aomap_fragment>',
     '#include <aomap_fragment>\n float skyExposure=receiveSky(probeFactor);\n'+
     'vec3 ambient= mix(vec3(.107,.086,.073),vec3(1.04,1.055,1.07),pow(skyExposure,1.14));'+
     'reflectedLight.indirectDiffuse*=ambient;reflectedLight.indirectSpecular*=ambient;'+
     'reflectedLight.directDiffuse*=mix(.73,1.,smoothstep(.03,.48,skyExposure));\n');
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
    'outgoingLight*=sceneGain;vec3 highlights=max(vec3(0.),outgoingLight-.612);'+
    'outgoingLight=min(outgoingLight,vec3(.612))+highlights/(1.+2.42*highlights);\n#include <opaque_fragment>')
 };
 m.needsUpdate=true
}
function copyFinish(src,dst){
 const info=shaderKind.get(src);if(info)dressMaterial(dst,...info)
}
function prepareSurfaces(){
 if(!tourLight.loaded)return;
 const maps=tourLight.scans;
 for(let t of [maps.grain,maps.grainN,maps.grainA]){t.rotation=-pi/2;t.updateMatrix()}
 for(let m of [old,wood,dark,red,raf,doorBack,doorWood,lime,blush,earth,rock,brick,pave,stone,slate,grass,tile,roll,gray,yellowStone]){
  const cfg=matter[m.name];if(!cfg)continue;
  const [id,hex,strength,roughness,kind]=cfg;
  const mean=col(naturalMean[id]);
  const divisor=vec(1/mean.r,1/mean.g,1/mean.b);
  m.color.setHex(hex);m.map=maps[id];m.roughness=roughness;
  m.bumpMap=null;
  if(strength&&maps[id+'N']){
   m.normalMap=maps[id+'N'];m.normalScale.setScalar(strength)
  }
  dressMaterial(m,kind,divisor)
 }
 iron.color.setHex(0x50423a);iron.roughness=.58;iron.metalness=.29;
 brass.color.setHex(0x977453);
 dressMaterial(iron,7);dressMaterial(brass,7)
}
function applyQuality(){
 const list=new Set();
 sceneRoot.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||!o.material.isMeshStandardMaterial)return;
   let m=o.material;if(list.has(m)||m.userData.natural)return;
   list.add(m);
   if(shaderKind.has(m))return;
   let cfg=matter[m.name];
   if(cfg&&tourLight.loaded){
    const [id,hex,str,rough,kind]=cfg,mean=col(naturalMean[id]);
    m.color.setHex(hex);m.map=tourLight.scans[id];m.roughness=rough;m.bumpMap=null;
    if(str&&tourLight.scans[id+'N']){m.normalMap=tourLight.scans[id+'N'];m.normalScale.setScalar(str)}
    dressMaterial(m,kind,vec(1/mean.r,1/mean.g,1/mean.b));return
   }
   dressMaterial(m,(m.vertexColors&&!m.map)?6:0);
 });
 // Entrance light bounces are deliberately local. Illumination of a room is
 // primarily set by its openings and the corresponding probe field.
 let n=0;
 for(let o of scene.children)if(o.isPointLight&&o!==torch){
  o.intensity=[15,9,10,18][n++]||9;o.color.setHex(0xffdfbc);o.decay=1.88
 }
}


;
// roof
'use strict';
// The four roof planes meet at the diagonal hips. Courses are measured radially from the ridge.
function roofSystem(g,w,d,y,rise,kind='annex'){
 const hip=kind==='east',main=hip||kind==='wen', R=hip?w-d:w;
 let tiles=layer(g,'roof','瓦面与正脊'), battens=layer(g,'rafter','椽、望板与角梁');
 const n=main?10:4,course=main?.269:.32;
 function height(a,v,side=false){
  let t=v/d, edge=clamp((Math.abs(a)-(side?0:R)) /d,0,1);
  let u=hip?(edge**3.25*t*.83):(.22*(Math.abs(a)/w)**4*(.4+t*.6));
  return hip?eastPurlinLevel(v)+.465+u:y+rise*(1-t)*(.99-.35*t)+u;
 }
 function coursebeam(p,m,a,b,h,thick=.1){
   const v=vec(...b).sub(vec(...a)),l=v.length(),mid=vec(...a).lerp(vec(...b),.5);
   let o=box(p,m,...mid.toArray(),l+.014,h,thick);
   o.rotation.order='YXZ';o.rotation.y=-Math.atan2(v.z,v.x);o.rotation.z=Math.asin(v.y/l);
 }
 for(let face=0;face<(hip?4:2);face++){
  let side=face>=2,f=side?R:0,len=side?d:w,base=side?0:R;
  let a=[0,pi,pi/2,-pi/2][face],p=group(tiles,0,0,0,a),q=group(battens,0,0,0,a);
  const Y=(s,t)=>height(s,t,side);
  const footprint=(s,t,lift)=>{let v=t*d,x=(s*2-1)*(hip?base+v:len);return [x,Y(x,v)+lift,v+f]};
  let uv=(s,t)=>[(s*2-1)*(hip?base+t*d:len)/2,t*d/4];
  grid(p,tile,32,n,(s,t)=>footprint(s,t,0),uv,true);
  grid(q,dark,32,n,(s,t)=>footprint(s,t,-.172),uv);
  grid(p,roll,32,1,(s,t)=>footprint(s,1,-.18*t),uv,true);
  // Curved rows of pan tiles with round cover tiles. A single mesh per face after baking.
  const count=Math.round(len/course),gap=len/count;
  for(let i=-count;i<=count;i++){
   let x=i*gap,start=hip?Math.max(0,Math.abs(x)-base):0;
   if(start>=d-.001)continue;
   let s=.079,rows=main?Math.max(2,Math.ceil((d-start)*(window.tourCompact?.54:.84))):2;
   grid(p,roll,main&&!window.tourCompact?5:3,rows,(a,t)=>{
    let v=start+(d-start+.075)*t,r=x+s*Math.cos(a*pi);
    return [r,Y(x,v)+s*Math.sin(a*pi)+.008,v+f]
   },(a,t)=>[a*.5,t*3]);
   if(main){
    let z=d+f+.085,ey=Y(x,d);
    rod(p,roll,x,ey+.012,z,.089,.067,12).rotation.x=pi/2;
    if(hip){
     rod(p,tile,x,ey+.012,z+.034,.064,.019,10).rotation.x=pi/2;
     rod(p,roll,x,ey+.012,z+.048,.031,.014,8).rotation.x=pi/2;
    }
   }
  }
  let ends=Math.round(len/(main?.292:.38));
  for(let i=-ends;i<=ends;i++){
   let x=(i/(ends+.55))*len,v0=hip?Math.max(0,Math.abs(x)-base):0;
   if(v0>d-.12)continue;
   let rows=main?Math.max(2,Math.ceil((d-v0)/2.2)):2;
   for(let j=0;j<rows;j++){
    let t=v0+(d-v0)*j/rows,u=v0+(d-v0)*(j+1)/rows;
    beam(q,raf,[x,Y(x,t)-.232,t+f],[x,Y(x,u)-.232,u+f],main?.073:.056,0,main?8:6)
   }
  }
  // Fascia and under-eave purlin.
  let cuts=main?24:10;
  for(let j=0;j<cuts;j++){
   let l=len*(-1+2*j/cuts),r=l+2*len/cuts;
   coursebeam(q,wood,[l,Y(l,d)-.17,d+f-.05],[r,Y(r,d)-.17,d+f-.05],.15,.12);
  }
  if(hip){
   for(let j=0;j<n;j++){
    let t=d*j/n,l=d*(j+1)/n;
    let A=(v,h)=>[base+v,Y(base+v,v)+h,v+f];
    coursebeam(p,tile,A(t,.106),A(l,.106),.225,.37);
    beam(p,roll,A(t,.231),A(l,.231),.108);
    coursebeam(q,wood,A(t,-.38),A(l,-.38),.42,.39);
    if(j>=n-3)coursebeam(q,old,A(t,-.175),A(l,-.175),.19,.28);
   }
  }else{
   for(let s of D)for(let j=0;j<n;j++){
    let t=d*j/n,l=d*(j+1)/n,x=s*len;
    coursebeam(q,wood,[x,Y(x,t)-.19,t],[x,Y(x,l)-.19,l],main?.41:.31,.2);
    coursebeam(p,roll,[x,Y(x,t)+.06,t],[x,Y(x,l)+.06,l],.2,.23);
   }
  }
 }
 let top=height(0,0);
 // Curved main ridge, grey ceramic finials.
 let ridge=(x)=>top+(hip?.12:.092)*(x/R)**4;
 for(let i=0;i<20;i++){
  let a=-R+2*R*i/20,b=-R+2*R*(i+1)/20;
  let H=main?.54:.26;
  coursebeam(tiles,tile,[a,ridge(a)+H*.45,0],[b,ridge(b)+H*.45,0],H,main?.51:.36);
  for(let n of [0,1])coursebeam(tiles,roll,[a,ridge(a)+n*H,0],[b,ridge(b)+n*H,0],.09,main?.6:.42)
 }
 if(main){
  for(let s of D){
   let p=group(tiles,s*(R-(hip?.22:.65)),ridge(R),0,s===1?0:pi);p.scale.setScalar(hip?1:.62);
   const profile=[[-.94,0],[-.86,.44],[-.7,.63],[-.74,.88],[-.54,.9],[-.34,1.04],[-.17,1.4],[-.18,1.78],[-.43,2.13],[-.08,2.06],[.28,1.9],[.6,1.6],[.82,1.23],[.94,.76],[.88,.14],[.68,-.3],[.34,-.22],[0,.04]];
   outline(p,roll,profile,.6,0,0,0,0,.024);
   for(let s0 of D){
    for(let j=0;j<11;j++){
     let t=j/10;
     let ang=t*1.73-.21;
     beam(p,tile,[.22+.3*Math.cos(ang),.67+.76*Math.sin(ang),s0*.31],[.06+.86*Math.cos(ang),.61+1.32*Math.sin(ang),s0*.31],.028);
    }
    ring(p,tile,-.14,.815,.31*s0,.167,.051);
    orb(p,roll,-.14,.815,.326*s0,.107,.107,.083);
    for(let k=0;k<4;k++)orb(p,tile,-.62+k*.19,.49,.313*s0,.103,.135,.047)
   }
  }
 }
 if(main)finial(tiles,top+.56,hip);
 bake(tiles);bake(battens);return height
}
function strut(p,m,y,z,dy,dz,w,h,x=0){let o=box(p,m,x,y+dy/2,z+dz/2,w,h,Math.hypot(dz,dy));o.rotation.x=-Math.atan2(dy,dz);return o}
function purlin(g,m,y,z,length,r=.155,x=0){rod(g,m,x,y,z,r,length,14).rotation.z=pi/2}
function truss(g,hip,H,xs,d,w) {
 let p=layer(g,'structure',hip?'草栿、平梁与叉手':'减柱与通长梁架');
 const h=z=>H(0,Math.abs(z))-.465;
 let colD=hip?4.41:4.425, half=colD*.5;
 for(let s of D){
  for(let n of [1,2,3,4]){
   let z=n*half,l=hip?(8.19+z)*2+.16:w*2-.52;
   if(hip&&n===4)box(p,wood,0,h(z),s*z,l,.31,.218);
   else purlin(p,old,h(z),s*z,l);
   if(hip){
    const q=group(p,s*(8.19+z),0,0,pi/2);
    if(n===4)box(q,wood,0,h(z),0,z*2+.18,.31,.218);else purlin(q,old,h(z),0,z*2+.18)
   }
  }
 }
 purlin(p,old,h(0),0,hip?16.52:w*2-.26,.184);
 const x0=hip?xs.slice(2,-2):xs;
 for(let x of x0){
  if(hip){
   eastBent(identify(group(p,x,0,0),'trusslab','明间梁架与草栿'));
   continue
  }
  let b=group(p,x,0,0),topY=h(0),flat=h(half)-.48;
  box(b,wood,0,flat,0,.365,.425,2*half+.48);
  box(b,old,0,h(colD)-.63,0,.395,.53,colD*2+.36);
  box(b,wood,0,topY-.315,0,.29,.31,.48);
  box(b,old,0,topY-.221,0,1.28,.174,.25);
  for(let s of D){
   strut(b,old,flat+.198,half*.94*s,topY-.51-flat,-s*half*.91,.265,.264);
   box(b,wood,0,flat+.25,s*half,.302,.14,.27);
   let low=h(colD)-.38,midZ=s*(half-.2);
   box(b,wood,0,(low+flat)/2,midZ,.29,flat-low,.347);
   box(b,old,0,low+.09,midZ,.36,.18,.66);
   box(b,old,0,flat-.302,midZ,.39,.21,.48);
   box(b,wood,0,h(colD)-.26,s*colD,.36,.27,.42);
   let y0=h(colD*2)-.52;
   box(b,wood,0,y0,s*colD*1.474,.33,.395,colD*1.117);
   box(b,wood,0,(h(1.5*colD)+y0)/2,s*1.5*colD,.26,Math.abs(h(1.5*colD)-y0),.27);
   {
    box(b,wood,0,y0,0,.37,.535,4*colD+.6);
    box(b,wood,0,(y0+h(colD)-.63)/2,s*colD,.32,h(colD)-.63-y0,.39);
    strut(b,wood,y0+.147,s*colD*1.74,h(colD)-.75-y0,-s*colD*.7,.32,.265)
   }
  }
 }
 if(hip)for(let s of D){
  for(let z of [-3.9,0,3.9]){
   let p1=group(p,s*7.56,0,z,s*pi/2);strut(p1,old,h(colD)-.33,0,-.26,5.24,.37,.42);
   box(p1,wood,0,8.153,7.12,.33,.423,4.45);
   box(p1,wood,0,8.79,5.04,.37,.56,.39)
  }
  for(let k of D){
   beam(p,old,[s*7.6,8.71,4.41*k],[s*12.6,8.64,0],.171);

  }
 }else {
  for(let s of D){
   let z=s*4.425;
   box(p,wood,0,h(8.85)-1.05,z,30.7,.68,.45);
   for(let ds of D)box(p,old,ds*(s>0?7.06:6.697),6.2,z,.52,1.51,.48);
  }
 }
 bake(p)
}


// The central glazed finial and the ridge-end ornaments are separate components.
// Silhouette after photographs only. Its decoration is not an exact copy.
function finial(g,base,hip){
 let p=identify(group(g,0,base,0),hip?'crown':'wencrown','正脊 · 琉璃刹');
 p.scale.setScalar(hip?1:.826);
 const glaze=mat(0x586c49,{roughness:.47}),copper=mat(0xb9904a,{roughness:.46}),deep=mat(0x374538,{roughness:.52});
 for(const [y,h,r,t,m] of [[0,.082,.451,1,copper],[.082,.1,.431,.712,glaze],[.182,.078,.305,1.11,deep],[.26,.143,.284,.784,glaze],[.405,.067,.302,.89,copper],[.472,.227,.231,.766,glaze],[.702,.112,.184,1.276,copper],[.814,.06,.223,.764,deep]]){
  rod(p,m,0,y+h/2,0,r,h,8,t).rotation.y=pi/8
 }
 orb(p,glaze,0,.969,0,.154,.158,.154,12);
 rod(p,copper,0,1.158,0,.087,.186,12,.067);
 for(let i=0;i<8;i++){
  let q=group(p,0,0,0,i*pi/4);
  orb(q,copper,0,.239,.289,.082,.128,.053,8).rotation.x=.389;
  orb(q,deep,0,.564,.201,.052,.098,.044,7);
  orb(q,copper,0,.562,.232,.023,.057,.022,7)
 }
}

;
// joints

function panelSet(parent) {
 return jointSet(parent,'东大殿 · 板门构造',make=>{
  // One leaf at true nominal scale; the back face points in the negative z direction.
  const w=1.93,h=4.205,H=h-.226,y=h/2+.072;
  let frame=make('门颊和上下槛','竖直的门颊属于门框。咸通七年的四个字就在右二次间门颊的背面。',[-.68,0,-.51],[-1.124,1.828,0]);
  box(frame,red,-1.118,h*.5,0,.306,h,.247);
  box(frame,doorBack,-1.118,h*.5,-.129,.278,h-.022,.025);
  box(frame,wood,-.151,.057,0,2.394,.114,.344);
  box(frame,red,0,.163,0,w,.141,.182);
  box(frame,red,-.139,h+.283,0,2.303,.602,.286);
  let hinge=make('转轴与连楹','在门扇侧边找竖轴，向上看轴端与门上横木的关系。此处略去轴窝。',[-.406,0,-.857],[-.918,3.427,-.125]);
  rod(hinge,wood,-.918,y,-.125,.061,h-.018,12);
  for(let y0 of [h-.058,.177])box(hinge,old,-.117,y0,-.263,2.168,.16,.234);
  for(let j of [-1.5,-.5])box(hinge,wood,j*.87+w/2,h+.056,-.235,.133,.174,.271);
  let braces=make('门背横木','五道横木贯通门板，沿同一高度找到正面的门钉。',[-.018,0,-1.763],[.491,2.128,-.17]);
  let leaf=make('竖向门板','示意板缝和门扇内外两面。咸通八年的文字留在另一处门扇背面。',[0,0,.04],[.314,2.538,.018]);
  for(let i=0;i<6;i++){
   let x=(i-2.5)*w/6,b=w/6-.006;
   box(leaf,wood,x,y,-.044,b,H,.077);
   box(leaf,doorWood,x,y,-.001,b,H,.034);
   box(leaf,doorBack,x,y,-.086,b,H,.033)
  }
  let nail=make('五排门钉','每排十一枚，一扇共五十五枚。以排数和门背横木互相核对。',[0,0,1.044],[.7,2.129,.035]);
  for(let j=0;j<5;j++){
   let v=.344+j*(H-.407)/4;
   box(braces,wood,0,v,-.156,w-.01,.136,.124);
   for(let n=0;n<11;n++){
    let x=.084+(w-.169)*n/10-w/2;
    orb(nail,iron,x,v,.017,.028,.028,.019,12);
    rod(nail,iron,x,v,-.081,.009,.184,8).rotation.x=pi/2;
   }
  }
  let ringSide=make('铺首与门环','铺首和门环便于开合。五金可能更换，单凭今天看到的形状难以断定门板年代。',[.49,0,1.701],[.727,1.764,.136]);
  rod(ringSide,iron,.724,1.82,.035,.105,.038,14).rotation.x=pi/2;
  rod(ringSide,brass,.724,1.82,.068,.049,.049,14).rotation.x=pi/2;
  ring(ringSide,iron,.724,1.737,.112,.094,.015,0,28);
 })
}

// Local z points toward the eaves. Post-head arrangement after Liang's survey diagram.
function jointSet(parent,title,fn){
 const markAssembly=title==='东大殿 · 柱头铺作'?'dougong':'';
 const parts=[];
 fn(function(name,description,offset,anchor){
  let p=group(parent,0,0,0,0,name);
  if(typeof markAssembly==='string'&&markAssembly)identify(p,markAssembly,name);
  parts.push({p,name,description,offset:vec(...offset),anchor:vec(...anchor)});
  return p
 });
 return {parent,title,parts}
}
// The local section is read from Liang's figures 10 and 11. The drawing shows
// the connections, not individual mortises. A cut length is used in the lab.
function eastHead(parent,display=false){
 return jointSet(parent,'东大殿 · 柱头铺作',make=>{
 const step=eastFrame.reach/4,firstJump=.546,fromPost=2*step;
 const base=make('栌斗','先认柱头与阑额。大栌斗接住两支方向垂直的栱。',[0,-1.16,0],[0,.15,.293]);
 if(display){
  postHead(base,0,0,0,.259,red);
  for(const s of D)box(base,red,s*.695,-.211,0,.971,.421,.293)
 }
 dou(base,0,0,0,.635,.349,wood);
 const first=make('第一跳华栱','泥道栱沿檐口，华栱从中穿出。第一跳端头只有斗，没有横栱，这一做法称为偷心。',[0,-.65,.084],[0,.48,firstJump]);
 gong(first,0,.441,0,1.402,.315,.21,-pi/2,old);
 transverseGong(first,0,.441,1.37);
 for(const s of D)dou(first,0,.584,s*firstJump,.31,.202,wood);
 const second=make('第二跳与明乳栿','外端接第二跳，向里的部分连作明乳栿。沿木材向外看，端头有两层横栱，分别是瓜子栱和慢栱。',[0,-.14,.14],[-.045,.86,fromPost]);
 if(display){
  // The rest of the visible tie is truncated toward the inner column.
  outline(second,wood,[[-2.34,.734],[-1.41,.734],[-1.24,.72],[-.972,.711],[-.813,.752],[-.701,.834],[-.58,.741],[.76,.741],[.882,.772],[1.002,.802],[1.11,.885],[1.15,.937],[1.15,1.047],[-2.34,1.047]],.222,0,0,0,-pi/2,.006);
 }else gong(second,0,.892,.221,1.884,.306,.215,-pi/2,wood);
 dou(second,0,1.032,fromPost,.311,.204,old);
 transverseGong(second,fromPost,1.319,1.239,true);
 const ang1=make('第一层下昂','昂头下斜，斜斗之上接第二层下昂。第三跳也没有横栱。沿斜木往里看，昂尾上方是草乳栿。',[.21,.25,.32],[.02,1.038,1.536]);
 const pitch=21/47;
 function cutAng(p,z,y,back,top,thick){
  const len=z+back,lead=top-y,at=(lead-.135)/pitch;
  const profile=[[-len,lead-.048],[-len,lead],[-at,lead],[0,.13],[.149,.064],[.19,-.14],[-.14,-.138],[-(len-.285),(len-.285)*pitch-.132]];
  outline(p,old,profile,thick,0,y,z,-pi/2,.005)
 }
 cutAng(ang1,3*step,1.041,2.55,2.98,.216);
 dou(ang1,0,1.152,step*3,.305,.356,wood);
 const ang2=make('第二层下昂','第二支下昂出到第四跳，昂头上方承令栱。向内的一端压在草乳栿下，尾端斜削只示意轮廓。',[-.11,.78,.396],[-.047,1.416,2.131]);
 cutAng(ang2,4*step,1.406,1.427,2.98,.218);
 dou(ang2,0,1.527,4*step,.318,.218,old);
 const top=make('令栱与替木','最外一跳，横向的令栱与翼形耍头相交。耍头旁的斗和上方的替木一起承托檐槫。',[0,1.486,.499],[-.484,1.896,1.974]);
 transverseGong(top,step*4,1.877,1.316);
 gong(top,0,2.205,step*4,2.367,.207,.239,0,old);
 outline(top,wood,[[-.743,-.077],[-.743,.12],[.405,.12],[.565,.246],[.683,.21],[.697,.058],[.548,-.114],[.405,-.162],[-.3,-.102]],.199,0,1.897,1.759,-pi/2,.006);
 dou(top,0,2.002,step*4,.24,.137,wood);
 if(display){
  const end=make('橑檐槫','沿檐口通长的圆木。把它和替木、令栱合起来，观察檐部怎样一层层向外挑出。',[0,2.139,.683],[0,2.457,1.974]);
  purlin(end,old,eastFrame.head,eastFrame.reach,3.068,.156)
 }
 const body=display?make('柱头枋与压槽枋','沿着柱心线上看，从泥道栱之上到草乳栿。这里截取通长枋材的中段，枋面隐出的栱形一并示意。',[2.22,.117,-.383],[-.673,1.313,0]):second;
 gong(body,0,.885,0,2.244,.309,.205,0,old);
 for(const s of D)dou(body,s*.978,1.026,0,.289,.194);
 if(display){
  for(let i=0;i<4;i++){
   const y=1.316+i*.432;
   box(body,i%2?old:wood,0,y,0,2.79,.31,.206);
   if(i<3)gong(body,0,y,0,i===1?2.243:1.431,.307,.225,0,wood);
   for(const side of D)dou(body,side*(i===1?.979:.584),y+.146,0,.292,.164,old);
  }
 }
 const inner=display?make('里转令栱与平棊枋','柱内侧的木件承托天花。沿下层横木找到半驼峰，再向上看交互斗、令栱和平棊枋。',[-1.13,.365,-1.32],[-.24,1.72,-.976]):top;
 outline(inner,old,[[-1.098,1.077],[-.677,1.077],[-.48,1.17],[.91,1.17],[.96,1.258],[.96,1.455],[-.731,1.455],[-.818,1.51],[-.939,1.567],[-1.087,1.567]],.204,0,0,0,-pi/2,.005);
 dou(inner,0,1.552,-.963,.302,.147);
 transverseGong(inner,-.963,1.79,1.316);
 box(inner,old,0,1.956,-.647,.219,.266,1.313);
 if(display)box(inner,wood,0,2.194,-.963,2.66,.179,.213);
 const outer=display?make('第二跳上方的枋','从瓜子栱、慢栱向上找罗汉枋。沿檐口通长的枋在这里仅截取一段，旧图对上方一件的名称标有问号。',[1.261,1.423,.231],[-.611,2.249,.987]):second;
 const span=display?2.69:1.996;
 box(outer,wood,0,2.222,fromPost,span,.272,.211);
 box(outer,old,0,2.517,fromPost,span,.326,.192);
 if(display){
  const grass=make('草乳栿与下平槫','上层的草乳栿压在两支下昂的后尾。顺着垫木往上看，可以找到另一道槫。此处没有展开完整屋架。',[0,1.32,-1.074],[-.153,3.23,-2.161]);
  box(grass,wood,0,3.172,-1.224,.33,.397,2.81);
  const low=eastPurlinLevel(6.615)-eastFrame.center;
  box(grass,old,0,3.451,-1.994,.37,.18,1.373);
  box(grass,wood,0,(3.54+low-.252)/2,-2.205,.322,low-.252-3.54,.5);
  gong(grass,0,low-.235,-2.205,1.796,.18,.245,0,old);
  purlin(grass,old,low,-2.205,2.163,.155)
 }
 })
}

const wenRatio=vec(.936,.924,.966);
function wenHead(p,diagonal=false,display=false){
 const step=.469;
 if(!display)p.scale.copy(wenRatio);
 return jointSet(p,'文殊殿 · 外檐铺作',make=>{
  const base=make('栌斗与柱头','从柱头上的斗开始，沿内外两个方向观察第一跳。',[0,-.693,0],[0,.081,.227]);
  if(display){
   postHead(base,0,0,0,.257,red,false,.552);
   for(const s of D)box(base,red,s*.617,-.186,0,.856,.379,.275)
  }
  dou(base,0,0,0,.526,.297);
  const first=make('一跳华栱','向外挑出的一跳华栱。参看东大殿同部位的两跳。',[0,-.33,.104],[0,.372,.541]);
  transverseGong(first,0,.382,1.215);
  gong(first,0,.376,0,1.238,.257,.177,-pi/2,old);
  for(let s of D)dou(first,0,.492,s*step,.264,.186);
  const stack=make('横栱与斗','观察与华栱正交的横向构件。各构件位置取示意值。',[0,.043,-.061],[-.538,.794,.469]);
  if(diagonal){
   for(let s of D){
    let arm=group(stack,0,.778,0,s*pi/4);
    gong(arm,0,0,.104,2.674,.287,.191,-pi/2);
    for(let z of [-1.061,1.215]){
     dou(arm,0,.139,z,.283,.188,old);
     gong(arm,0,.437,z,.855,.232,.174,-s*pi/4,old)
    }
   }
  }else{
   const ang=make('下昂','看完整斜木。上面那支只有端头形似下昂，要分开比较。',[0,.358,.317],[0,.696,.99]);
   tipAng(ang,0,.701,step*2,2.377,.991,.194);
   dou(ang,0,.841,step*2,.278,.208);
   gong(stack,0,.774,0,1.959,.242,.181);
   for(let s of D)dou(stack,s*.853,.883,0,.25,.183);
   const secondary=make('耍头','外端削成近似昂嘴的形状，转到侧面可以看清它的走向与下昂不同。',[0,.769,.47],[0,1.156,1.105]);
   let tip=group(secondary,0,1.207,.856,-pi/2);
   outline(tip,wood,[[-1.33,-.119],[.11,-.119],[.374,-.224],[.339,-.003],[.177,.144],[-1.33,.123]],.176);
   box(secondary,old,0,1.387,-step,.202,.266,1.524)
  }
  const upper=make('令栱与替木','看檐下横向木料与最外层的支承关系。',[0,1.183,.32],[-.532,1.499,.937]);
  gong(upper,0,1.523,step*2,1.998,.191,.216,0,old);
  if(!diagonal)transverseGong(upper,step*2,1.146,1.25);
  else box(upper,old,0,1.387,-step,.202,.266,1.524);
  for(let s of D){
   let a=group(stack,0,.763,s*step);
   outline(a,wood,[[-.64,.213],[-.49,.194],[-.368,.134],[-.119,.111],[.119,.111],[.368,.134],[.49,.194],[.64,.213],[.536,-.053],[.45,-.077],[.319,-.1],[0,-.108],[-.319,-.1],[-.45,-.077],[-.536,-.053]],.176);
   for(let v of D)dou(a,v*.481,.151,0,.236,.161,old)
  }
  if(display){
   let tie=make('檐槫','指示上方通长圆木的位置。拆解距离只用来区分构件。',[0,1.583,.232],[0,1.745,.938]);
   rod(tie,old,0,1.758,.938,.143,2.296,22).rotation.z=pi/2
  }
 })
}

;
// woodwork
'use strict';
function foot(g,x,z,y=0,carved=true,r=.27){
 const p=group(g,x,y,z);
 box(p,stone,0,.058,0,r*3.32,.116,r*3.32);
 rod(p,stone,0,.146,0,r*1.53,.085,24,.85);
 if(carved)for(let i=0;i<16;i++){
   let q=group(p,0,.111,0,i*pi/8);
   let petal=orb(q,stone,0,.023,r*1.26,.067,.047,.091,9);petal.rotation.x=.49;
   for(let j of D)orb(q,stone,j*.023,.046,r*1.29,.018,.025,.054,7).rotation.x=.51;
 }
 rod(p,stone,0,.19,0,r*1.18,.034,22,.94);shade(g,x,y,z,1.95,1.95);
}
// Smooth idealised head termination. Only the distinction, not the exact
// reduction curve or the date of any individual timber, is represented.
function postHead(g,x,y,z,r,m,straight=false,h=.788){
 const a=geom('postEnd:'+straight+':'+h+':'+r,()=>{
  const outline=straight?[[1,0]]:[[.996,-.17],[.978,-.124],[.941,-.076],[.889,-.033],[.833,0]];
  const profile=[[.0001,-h],[1.0384,-h],[1,-.21],...outline,[.0001,0]].map(([rx,y])=>new T.Vector2(rx*r,y));
  const b=new T.LatheGeometry(profile,32);
  const {uv,position}=b.attributes;
  for(let v=0;v<uv.count;v++)uv.setXY(v,(position.getY(v)+h)/4.1+.251,uv.getX(v)*TAU*r/1.15+.341);
  return b
 });
 node(g,a,m,x,y,z)
}
function pillar(g,x,z,H,r=.27,carved=false,m=red,straight=false){
 foot(g,x,z,0,carved,r);
 postHead(g,x,H,z,r*.963,m,straight,H-.204);
 block(g,x,z,r*1.82,r*1.82)
}
// Raking ends and stepped shoulders on sheng and lu-dou.
function dou(g,x,y,z,b=.35,h=.255,m=wood){
 let l=.5*b;
 let gg=geom('dou'+b+','+h,()=>{
  const pts=[[-.67*l,0],[.67*l,0],[.67*l,h*.22],[l,h*.65],[l,h],[-l,h],[-l,h*.65],[-.67*l,h*.22]];
  const s=new T.Shape(pts.map(p=>new T.Vector2(...p)));
  let geo=new T.ExtrudeGeometry(s,{depth:b*.87,bevelEnabled:false});
  let p=geo.attributes.position;
  for(let k=0;k<p.count;k++){let yy=p.getY(k)/h;p.setZ(k,(p.getZ(k)-b*.435)*(.68+.32*clamp((yy-.22)/.43,0,1)))}
  geo.computeVertexNormals();return geo
 });
 node(g,gg,m,x,y,z);
 if(b>.5){for(let s of D)box(g,old,x+s*l*.75,y+h+.039,z,b*.24,.08,b*.82)}
}
function gong(g,x,y,z,L,h=.285,thick=.21,angle=0,m=wood){
 let a=L/2,d=Math.min(.377,L*.24);
 let pts=[[-a,h/2],[a,h/2],[a,h*.17],[a-d*.12,-.06*h],[a-d*.41,-.285*h],[a-d*.7,-.432*h],[a-d,-.5*h],[-a+d,-.5*h],[-a+d*.7,-.432*h],[-a+d*.41,-.285*h],[-a+d*.12,-.06*h],[-a,.17*h]];
 outline(g,m,pts,thick,x,y,z,angle,.006);
}
function transverseGong(g,dist,y,L=1.31,stack=false,m=wood){
 gong(g,0,y,dist,L,.289,.209,0,m);
 for(let s of D)dou(g,s*(L/2-.136),y+.127,dist,.285,.196,old);
 if(stack){
   gong(g,0,y+.456,dist,2.244,.31,.21,0,old);
   for(let s of D)dou(g,s*.978,y+.606,dist,.29,.19,wood)
 }
}
function tipAng(p,x,y,z,length,drop,r=.215){
 let q=group(p,x,y,z,-pi/2); // The long tail slopes back into the roof.
 let pts=[[-length,drop+.136],[0,.13],[.149,.064],[.19,-.14],[-.14,-.138],[-length,drop-.131]];
 outline(q,old,pts,r,0,0,0,0,.006);
}
function brackets(g,x,y,z,a,type){
 const p=group(g,x,y,z,a),step=.4935;
 if(type==='head')identify(p,'dougong','外檐柱头铺作');
 if(type==='wen'||type==='wenDiagonal')identify(p,'wenbr',type==='wenDiagonal'?'文殊殿 · 斜栱':'文殊殿 · 铺作');
 if(type==='mid')identify(p,'bracket','补间铺作');
 if(type==='inner')identify(p,'ceiling','内柱铺作');
 if(type==='corner')identify(p,'corner','转角铺作');
 if(type==='head')return eastHead(p);
 if(type==='wen'||type==='wenDiagonal')return wenHead(p,type==='wenDiagonal');
 if(type==='mid'){
  gong(p,0,1.245,0,1.28,.246,.196,-pi/2);
  gong(p,0,1.686,0,2.195,.268,.196,-pi/2);
  for(let s of D){
   dou(p,0,1.36,s*step,.307,.229);
   transverseGong(p,s*step,1.68,1.4,false,old);
   dou(p,0,1.797,s*2*step,.322,.197);
   transverseGong(p,s*2*step,2.118,1.35);
   box(p,old,0,2.124,s*.797,.23,.278,1.22)
  }
  return
 }
 const inside=type==='inner', diag=type==='corner',wen=type==='wen';
 if(wen)p.scale.set(.9,.92,.93);
 if(!diag){dou(p,0,0,0,.635,.36,wood);transverseGong(p,0,.447,1.37,true)}
 for(let i=1;i<=(inside?4:2);i++){
  let reach=step*i*(diag?1.414:1),back=diag?.74:step,alt=.452+(i-1)*.435;
  gong(p,0,alt,(reach-back)/2,reach+back+.318,.311,.211,-pi/2,i%2?old:wood);
  dou(p,0,alt+.144,reach,.304,.194,i%2?wood:old);
  if(i===1)dou(p,0,alt+.144,-step,.3,.193);
  if(i===2&&!inside)transverseGong(p,reach,alt+.433,1.23,!wen);
 }
 if(inside){
   gong(p,0,2.206,-step,1.275,.272,.2,0,old);
   dou(p,0,2.404,1.856,.34,.235);
   transverseGong(p,1.858,2.785,1.35);
   box(p,old,0,2.696,1.07,.266,.265,2.34);
   return
 }
 if(wen){
   box(p,wood,0,1.48,.619,.222,.24,1.512);
   box(p,old,0,1.7,step*2,1.62,.156,.26);return
 }
 let end=diag?step*1.414:step;
 for(let i=0;i<(diag?3:2);i++){
   let y0=1.03+.341*i,z0=(3+i)*end;
   tipAng(p,0,y0,z0,z0+1.6,(z0+1.6)*(diag?.31:.447));
   dou(p,0,y0+.155,z0,.324,.232);
 }
 transverseGong(p,end*4,1.85,1.322);
 gong(p,0,2.181,4*end,2.458,.187,.245,0,old);
 box(p,wood,0,1.874,3.74*end,.217,.22,1.162);
 if(diag)rod(p,old,0,2.323,4.98*end,.16,.565,10,.68);
 else {
   transverseGong(p,-step,1.746,1.3);
   box(p,old,0,1.959,-.625,.211,.257,1.27)
 }
}
function midTie(p,x,z,angle,L,H,y2=H,wen=false){
 let q=group(p,x,H,z,angle);
 q.rotation.z=Math.atan((y2-H)/L);
 box(q,red,0,(y2-H)*.5-.215,0,L,.43,.29);
 for(let i=0;i<(wen?3:5);i++)box(q,i%2?wood:old,0,(y2-H)*.5+.463+i*.433,0,L,.297,.205);
 box(q,lime,0,(y2-H)*.5+(wen?.54:1.04),.014,L,wen?1.08:2.09,.13);
 if(wen)brackets(q,0,(y2-H)*.5,0,0,wen===2?'wenDiagonal':'wen');
 else brackets(q,0,(y2-H)*.5,0,0,'mid')
}
function latticeWindow(g,x,z,w,y0,y1,count=15,wall=brick){
 let p=group(g,x,0,z);
 if(wall!==blush)box(p,wall,0,y0/2,0,w,y0,.37);
 box(p,stone,0,y0,0,w,.13,.417);
 for(let s of D)box(p,red,s*(w/2-.288),.5*(y1+y0),0,.25,y1-y0,.22);
 for(let i=0;i<count;i++)box(p,red,(i-(count-1)*.5)*(w-.76)/(count+1),.5*(y1+y0),0,.108,y1-y0,.105);
 for(let v of [y0+.155,(y1+y0)*.49,y1])box(p,red,0,v,0,w-.46,.139,.158);
 box(p,red,0,y1+.325,0,w,.644,.25)
}
function labelText(g,lines,x,y,z,w,h,side='back',tone='#291811'){
 let u=Array.isArray(lines)?lines:[lines],cwid=u.length*168,ch=Math.min(4096,Math.floor(cwid*h/w));
 let t=canvasTex(cwid,ch,(ctx,W,H)=>{
  ctx.fillStyle=tone;ctx.textAlign='center';ctx.textBaseline='middle';
  u.forEach((str,j)=>{
   let arr=[...str],s=Math.min(W/u.length*.94,H/arr.length*.962);
   ctx.font='600 '+s+'px STKaiti, KaiTi, "Songti SC", serif';
   let step=H/arr.length;
   arr.forEach((c,i)=>ctx.fillText(c,(u.length-j-.5)*W/u.length,step*(i+.52)))
  })
 },false);
 let m=mat(0xffffff,{map:t,alphaTest:.34,polygonOffset:true,polygonOffsetFactor:-1});
 m.name='文字释读（非原迹）';m.userData.noshadow=true;
 return plane(g,m,x,y,z,w,h,side==='back'?pi:0,side==='down'?pi*.5:0)
}
const doorHinges=[];
let doorOpen=true,doorShift=false;
const doorSections=[];
function panels(p,x,z,w,h,idx,temple){
 const east=temple==='east',main=east||temple==='wen',center=idx===0;
 const f=group(p,x,0,z,0,'门框'),opening=w-(east?1.18:main?1.49:.76),leaf=opening/2;
 let jamb=main?.306:.19,y=h/2+.102;
 let front=group(f),text=layer(f,'inscriptions','门上题记释文');
 if(east){
  identify(f,'door','板门');
  identify(text,idx===-2?'doorleft':idx===-1?'late':'jamb')
 }
 for(let s of D){
   let jx=s*(leaf+jamb*.5);
   box(front,red,jx,h*.5,0,jamb,h,.247);
   box(front,doorBack,jx,h*.5,-.129,jamb-.028,h-.022,.025);
   box(front,wood,s*(leaf+.011),y,-.102,.057,h-.11,.083);
   let g=group(f,s*leaf,0,-.044,0,'双扇板门'),slab=group(g),writing=layer(g,'inscriptions','门扇释文');
   if(east)identify(writing,idx===-2?'year8':idx===-1?'late':'door');
   if(center)doorHinges.push({o:g,side:s,east,temple});
   let cx=-s*leaf/2,H=h-.226,face=y-.03,boards=main?6:4;
   box(slab,dark,cx,face,0,leaf-.026,H,.074);
   for(let k=0;k<boards;k++){
    let xx=-s*leaf*(k+.5)/boards,bw=leaf/boards-.006;
    box(slab,doorWood,xx,face,.043,bw,H,.034);
    box(slab,doorBack,xx,face,-.042,bw,H,.033)
   }
   rod(slab,wood,-s*.047,face,-.081,.061,h-.018,10);
   let kCount=main?5:3;
   for(let j=0;j<kCount;j++){
    let v=.344+j*(H-.407)/(kCount-1);
    box(slab,wood,cx,v,-.112,leaf-.01,main?.136:.114,.124);
    if(main)for(let n=0;n<11;n++){
     let l=-s*(.084+(leaf-.169)*n/10);
     orb(slab,iron,l,v,.061,.028,.028,.019,7);
    }
   }
   let latch=main?1.82:1.4,xx=-s*(leaf-.241);
   rod(slab,iron,xx,latch,.079,.105,.038,10).rotation.x=pi/2;
   rod(slab,brass,xx,latch,.112,.049,.049,10).rotation.x=pi/2;
   ring(slab,iron,xx,latch-.083,.156,.094,.015);
   if(east){
    if(idx===2&&s===1)labelText(text,'咸通七年',jx,1.57,-.143,.031,.12);
    if(idx===-2&&s===-1){
     labelText(writing,'咸通八年四月二日記',-s*.56,1.58,-.061,.028,.192);
     labelText(text,'乾符五年',jx,2,-.143,.024,.091)
    }
    if(idx===-1&&s===1){
     labelText(text,['天祐十八年','五月廿三日','同光三年'],jx,1.5,-.143,.09,.19);
     labelText(writing,['天德五年','五月一日'],-s*.562,1.75,-.061,.222,.425);
     labelText(writing,'泰和四年五月廿九日',-s*.995,1.75,-.061,.063,.565)
    }
   }
   if(center){bake(slab);bake(writing)}else{front.attach(slab);text.attach(writing)}
 }
 box(front,wood,0,.055,0,w,.11,.344);box(front,red,0,.163,0,opening,.141,.182);
 box(front,red,0,h+.283,0,w,.602,.286);
 box(front,old,0,h-.058,-.219,w-.66,.171,.257);
 box(front,old,0,.177,-.199,w-.61,.159,.22);
 if(east)for(let k=0;k<4;k++)box(front,wood,(-1.5+k)*.87,h+.056,-.235,.133,.174,.271);
 if(main&&!east)for(let s of D){
  let fill=(w-opening)*.5-.246;
  box(front,doorWood,s*(opening+fill)/2,h*.5,0,fill,h,.142);
  for(let y0 of [.35,1.73,h-.16])box(front,red,s*(opening+fill)/2,y0,.076,fill,.087,.06)
 }
 if(!main)for(let s of D)box(front,red,s*(w+opening)/4,h*.5,0,(w-opening)/2,h,.158);
 bake(front);bake(text);return opening
}
function setDoorGeometry(instant=false) {
 for(let h of doorHinges){
   h.target=doorOpen?-h.side*pi*.485:0;
   if(instant)h.o.rotation.y=h.target
 }
 for(let f of doorSections)f.position.z=doorShift?4.41:8.82;
 relight()
}
function frameEast(g) {
 const wall=layer(g,'wall','东大殿围护'),p=layer(g,'structure','外檐柱网与铺作'),inr=layer(g,'structure','内槽及明栿'),ceil=layer(g,'ceiling','平闇及方格'),ink=layer(g,'inscriptions','四椽明栿题记释文');
 const heights=eastFrame.heights;
 for(let s of D){
  let z=8.82*s;
  for(let i=0;i<8;i++){
   let x=X[i],H=heights[i],a=s>0?0:pi;
   pillar(p,x,z,H,.27,s===1,red,s<0&&plainPosts.includes(i));
   brackets(p,x,H,z,a,'head');
   if(i<7){
    let l=X[i+1]-x;
    const rise=heights[i+1]-H;
    const rails=group(p,x+l/2,H+rise/2,z);
    rails.rotation.z=Math.atan2(rise,l);
    box(rails,old,0,2.575,0,l,.31,.208);
    box(rails,wood,0,2.838,0,l,.262,.207);
    midTie(p,x+l/2,z,a,l,s===1?H:heights[i+1],s===1?heights[i+1]:H);
    beam(p,old,[x,H+eastFrame.head,z+eastFrame.reach*s],[X[i+1],heights[i+1]+eastFrame.head,z+eastFrame.reach*s],.156,0,12)
   }
  }
  for(let i=0;i<5;i++){
   let x=17.01*s,z=Z[i],H=eastFrame.side[i],a=s*pi/2;
   if(i!==0&&i!==4)pillar(p,x,z,H);
   brackets(p,x,H,z,a,'head');
   if(!i||i===4)brackets(p,x,H,z,Math.atan2(s,Math.sign(z)),'corner');
   if(i<4){
    let H2=eastFrame.side[i+1];
    midTie(p,x,z+2.205,a,4.41,s>0?H2:H,s>0?H:H2);
    beam(p,old,[x+s*eastFrame.reach,H+eastFrame.head,z],[x+s*eastFrame.reach,H2+eastFrame.head,z+4.41],.156,0,12)
   }
  }
  // White lime plinth, vermilion render and high vent on the rear bay.
  let r=group(wall,s*17.104,0,0,pi/2);
  box(r,lime,0,.705,0,17.892,1.41,.604);
  box(r,blush,-2.13,3.204,0,13.61,3.615,.6);
  box(r,blush,6.81,2.086,0,4.297,1.364,.598);
  latticeWindow(r,6.56,0,3.7,2.775,4.612,15,blush);
  for(let a of [4.865,8.322])box(r,blush,a,3.929,0,.946,2.165,.6);
  box(r,lime,0,5.359,0,17.976,.86,.47);box(r,blush,0,4.832,0,17.87,.347,.6);
  block(g,s*17,0,.62,17.85)
 }
 box(wall,lime,0,.68,-8.915,34.53,1.36,.59);
 box(wall,blush,0,3.18,-8.915,34.53,3.72,.589);
 box(wall,lime,0,5.348,-8.915,34.48,.857,.52);
 block(g,0,-8.84,34.38,.59);
 bake(wall);
 const front=identify(layer(g,'wall','前壁与板门'),'door');doorSections.push(front);front.position.z=8.82;
 let edging=group(front);
 // The short timber steps are an aid visible on the 2013 photograph.
 const doorstep=identify(group(front,0,0,0,0,'门槛前踏步'),'threshold');
 for(let n=0;n<2;n++){
  const h=.083*(2-n);
  box(doorstep,wood,0,h/2,.308+.257*n,1.702,h,.257);
  box(doorstep,old,0,h,.308+.257*n,1.717,.025,.255)
 }
 for(const sign of D)strut(doorstep,wood,.229,.136,-.204,.602,.083,.056,.826*sign);
 bake(doorstep);
 for(let i=-2;i<=2;i++){
  panels(front,i*5.04,0,5.04,4.205,i,'east');
  if(i)block(g,i*5.04,8.82,5.04,.32,()=>!doorShift&&front.visible),block(g,i*5.04,4.41,5.04,.32,()=>doorShift&&front.visible)
 }
 for(let s of D){
  let x=s*14.805;
  latticeWindow(edging,x,0,4.41,1.41,4.226,15,lime);
  block(g,x,8.82,4.41,.4,()=>!doorShift&&front.visible);block(g,x,4.41,4.41,.4,()=>doorShift&&front.visible);
  for(let z of [8.82,4.41]){
   block(g,s*2.225,z,.5,.33,()=>doorShift===(z<5)&&front.visible);
   block(g,s*1.903,z-.964,.19,1.931,()=>doorOpen&&(doorShift===(z<5))&&front.visible);
  }
 }
 for(let z of [8.82,4.41])block(g,0,z,4,.3,()=>!doorOpen&&(doorShift===(z<5))&&front.visible);
 let tag=identify(group(p,0,5.56,1.12+8.82),'plaque');tag.rotation.x=-.12;
 outline(tag,old,[[-1,-1.31],[-.74,-.92],[-.83,.6],[-1,1.1],[-.8,1.21],[.8,1.21],[1,1.1],[.83,.6],[.74,-.92],[1,-1.31],[.55,-1.2],[.26,-1.26],[0,-1.35],[-.26,-1.26],[-.55,-1.2]],.095);
 box(tag,wood,0,0,.044,1.303,2.274,.067);
 for(let s of D){box(tag,ochre,s*.632,0,.086,.031,2.23,.037);box(tag,ochre,0,s*1.115,.086,1.29,.027,.038)}
 for(const side of D){
  const line=[[-.52,1.16],[-.153,1.271],[.138,1.263],[.467,1.14],[.755,1.063],[.912,.976]];
  for(let j=1;j<line.length;j++){
   const pt=([x,y])=>[x*side,y,.094];
   beam(tag,old,pt(line[j-1]),pt(line[j]),.036);
  }
  const pts=[[.613,1.089],[.774,1.036],[.868,.844],[.718,.701],[.834,.415],[.792,.106],[.739,-.186],[.679,-.813],[.758,-1.041],[.83,-1.295],[.714,-1.507],[.689,-1.421],[.625,-1.066]];
  outline(tag,old,pts.map(([x,y])=>[x*side,y]),.092,0,0,.048,0,.009)
 }
 const transcription=identify(layer(g,'inscriptions','匾额排印释读'),'plaque');
 transcription.position.copy(tag.position);transcription.rotation.copy(tag.rotation);
 labelText(transcription,['佛光真','容禪寺'],0,.017,.085,1.205,2.097,'front','#dcc08e');
 if(tourLight.loaded){
  transcription.userData.reading='east130x';
  const tile=identify(layer(g,'inscriptions','匾额 · 实拍局部近似配准'),'plaque');
  tile.userData.print='east130x';tile.position.copy(tag.position);tile.rotation.copy(tag.rotation);
  const material=mat(0xfff5de,{map:tourLight.scans.tablet,roughness:.93});
  material.name='实拍局部 · 前檐正匾';
  const q=grid(tile,material,6,6,(s,t)=>[(s-.5)*1.241,(t-.5)*2.185+.017,.082],
   (s,t)=>[(175+141*s+t*(6-s*12))/500,1-(471-184*t)/667]);
  q.receiveShadow=true
 }else bake(transcription,false);
 bake(edging);bake(p);
 for(let s of D){
   for(let x of X.slice(1,-1)){
    let z=s*4.41,H=eastFrame.inner[X.indexOf(x)];
    pillar(inr,x,z,H,.285,false,wood);
    brackets(inr,x,H,z,s===1?pi:0,'inner');
    shortVisibleTie(inr,x,s);
    if(Math.abs(x)>12)brackets(inr,x,H,z,Math.atan2(-Math.sign(x),-s),'inner')
   }
   pillar(inr,12.6*s,0,5.04,.285,false,wood);
   for(let z of [-4.41,0,4.41]){
    brackets(inr,12.6*s,z===0?5.04:5.0925,z,-s*pi/2,'inner');
    box(inr,wood,s*14.805,5.962,z,4.41,.43,.284)
   }
   for(let j=0;j<5;j++){
    box(inr,j%2?wood:old,0,5.466+.433*j,s*4.41,25.2,.298,.206);
    box(inr,j%2?wood:old,s*12.6,5.466+.433*j,0,.2,.295,8.82)
   }
   box(inr,red,0,4.823,s*4.41,25.2,.423,.222);
   box(inr,red,12.6*s,4.823,0,.215,.426,8.87);
   for(let j=-2;j<=2;j++){
    let x=5.04*j;
    let subhead=identify(group(inr,x,6.002,s*4.41,s>0?pi:0),'ceiling','内槽 · 补间铺作');
    for(let i=0;i<3;i++){
     gong(subhead,0,i*.437,.07,1.22+i*.88,.3,.205,pi/2);
     dou(subhead,0,.127+i*.437,.492*(i+1),.326,.208)
    }
    transverseGong(subhead,1.475,1.283,1.4)
   }
 }
 // Curved four-rafter exposed tie beams. Text excerpts are a readout, not facsimiles.
 let phrases=['功德主故右軍中尉王　佛殿主上都送供女弟子寧公遇','敕河東節度觀察處置等使　　河東監軍使元','奉為國敬造佛殿柒間　伏願龍天歡喜','代州都督供軍使前御史中丞'];
 for(let i=0;i<4;i++){
  let x=X[i+2];
  let tie=identify(group(inr,x,6.99,0,-pi/2),['beam','zheng','wish','lu'][i]);
  visibleTie(tie);
  identify(labelText(ink,phrases[i],x,6.761,0,.226,4.184,'down','#251c17'),['beam','zheng','wish','lu'][i]);
 }
 // Outer and inner coffer grids are at different levels.
 function coffers(x,z,w,d,h){
  box(ceil,dark,x,h+.1,z,w,.104,d);
  let nw=Math.round(w/.306),nd=Math.round(d/.306);
  for(let i=0;i<=nw;i++)box(ceil,raf,x+w*(i/nw-.5),h,z,.091,.102,d);
  for(let j=0;j<=nd;j++)box(ceil,old,x,h+.009,z+d*(j/nd-.5),w,.094,.088)
 }
 coffers(0,0,25.21,8.82,8.217);
 for(let s of D){
  coffers(0,s*6.64,34.02,4.41,7.141);
  coffers(s*14.8,0,4.41,8.82,7.141);
  box(ceil,wood,0,7.973,4.25*s,25.24,.283,.313);
  box(ceil,wood,0,6.921,6.58*s,34,.235,.26);
  for(let i=0;i<92;i++){
   strut(ceil,old,7.086,s*4.54,.982,-s*1.197,.1,.113,-12.48+i*.274)
  }
 }
 for(let x of X.slice(1,-1)){
  box(ceil,wood,x,8.035,0,.27,.237,8.83)
 }
 for(let k=-2;k<=2;k++)for(let t of D){
   let x=k*5.04,z=t*2.205;
   rod(ceil,wood,x,8.125,z,.446,.162,8);
   rod(ceil,green,x,8.053,z,.378,.046,8);
   rod(ceil,old,x,8.026,z,.31,.033,8);
   for(let i=0;i<8;i++)orb(ceil,ochre,x+.217*Math.sin(pi*i/4),8.012,z+.217*Math.cos(pi*i/4),.034,.012,.037,6)
 }
 box(ceil,wood,0,8.017,0,25.21,.222,.25);
 bake(ceil);bake(inr);bake(ink,false);
}


;
// bent
'use strict';
// One middle transverse frame of the East Hall. Local +Z faces the entrance.
// Control elevations and axes are shared with the roof. The section of each
// intermediate timber is interpretive. Longitudinal members are cut short in
// the separate study. No closed joints have been inferred.
function visibleTie(p){
 outline(p,old,[[-4.49,-.21],[4.49,-.21],[4.49,.068],[3.82,.068],[3.36,.24],[2.94,.29],[-2.94,.29],[-3.36,.24],[-3.82,.068],[-4.49,.068]],.32,0,0,0,0,.014);
 for(const t of [0,-2.15,2.15]){
  outline(p,wood,[[-.61,.28],[.61,.28],[.43,.39],[.28,.544],[-.28,.544],[-.43,.39]],.34,t);
  dou(p,t,.542,0,.355,.208);gong(p,t,.862,0,1.13,.235,.193)
 }
}
function shortVisibleTie(parent,x,sign){
 const p=group(parent,x,5.96,sign*6.615,-sign*pi/2);
 outline(p,old,[[-2.24,-.128],[-1.919,-.128],[-1.73,-.171],[-1.328,-.234],[1.274,-.234],[1.63,-.156],[1.82,-.12],[2.22,-.12],[2.22,.097],[1.84,.097],[1.58,.202],[1.224,.24],[-1.305,.24],[-1.648,.164],[-1.885,.122],[-2.24,.122]],.294,0,0,0,0,.009);
 box(p,wood,0,.39,0,4.39,.308,.24)
}
function smallSupport(g,level,z){
 // Two short, crossing pieces carry a segment of a longitudinal purlin.
 gong(g,0,level-.424,z,1.361,.25,.201);
 for(const s of D)dou(g,s*.528,level-.317,z,.261,.15,wood);
 gong(g,0,level-.212,z,1.87,.135,.221,0,old)
}
function ceilingSlice(g){
 function course(z,len,y){
  box(g,dark,0,y+.102,z,1.292,.1,len);
  for(let n=-2;n<=2;n++)box(g,raf,.305*n,y,z,.09,.107,len);
  const count=Math.round(len/.306);
  for(let n=0;n<=count;n++)box(g,old,0,y+.01,z+(n/count-.5)*len,1.292,.093,.091)
 }
 course(0,8.82,8.217);
 for(const s of D){
  course(s*6.64,4.41,7.141);
  box(g,wood,0,7.973,4.25*s,1.33,.283,.313);
  box(g,wood,0,6.921,6.58*s,1.33,.235,.26);
  for(let i=-2;i<=2;i++)strut(g,old,7.086,s*4.54,.982,-s*1.197,.1,.113,i*.274)
 }
 box(g,wood,0,8.035,0,.27,.237,8.83)
}
function eastBent(parent,lab=false){
 return jointSet(parent,'东大殿 · 明间梁架',make=>{
  const h=eastPurlinLevel,inner=4.41,half=inner/2,outer=inner*2,edge=outer+eastFrame.reach;
  const rise=h(0),flat=h(half)-.48,zero=eastFrame.center;
  if(lab){
   const supports=make('柱头与铺作','只保留柱的上段。前檐在左，后檐在右。向内一跨是内柱的铺作，上面承托明栿和草架。',[0,-2.61,0],[0,5.224,8.86]);
   for(const s of D){
    for(const z of [inner,outer]){
     postHead(supports,0,zero,s*z,z===inner?.285:.27,z===inner?wood:red,false,.987);
     brackets(supports,0,zero,s*z,z===inner?(s>0?pi:0):(s>0?0:pi),z===inner?'inner':'head');
     for(let k=0;k<5;k++)box(supports,k%2?wood:old,0,zero+.46+k*.433,s*z,2.024,.297,.205)
    }
    box(supports,old,0,7.566,s*outer,2.35,.31,.208);
    box(supports,wood,0,7.829,s*outer,2.35,.262,.207)
   }
   const short=make('明乳栿','外槽中从檐柱跨至内柱的一对短梁。向外的一端与柱头铺作的第二跳华栱相接。',[.02,-1.536,.06],[0,5.96,6.3]);
   for(const s of D)shortVisibleTie(short,0,s);
   const tie=make('四椽明栿','从殿内能看到这根梁。底面有墨迹，梁背的驼峰和斗栱托着平闇。关闭拆解可到梁底读原图。',[.142,-1.571,.06],[.08,6.865,1.557]);
   visibleTie(group(tie,0,6.99,0,-pi/2));
   const coffer=make('平闇','这是天花的一条窄带。内槽居中而较高，两侧外槽较低。它把明栿和上部草架分在上下两层。',[-1.662,-.757,.04],[-.317,8.288,-1.35]);
   ceilingSlice(coffer)
  }
  const shortRough=make('草乳栿','在明乳栿上方找这两段梁。外端靠近昂尾，内端承托上层垫木，支起草四椽栿。',[0,.042,.008],[.09,8.129,5.83]);
  const pads=make('缴背和垫木','短梁背上有木料加厚。向两侧看，下平槫下面有替木。靠近内柱的一端承接上层长梁。',[.05,.591,-.1],[.147,8.716,-4.48]);
  const rough=make('草四椽栿','这根通跨长梁在平闇以上。向两端追到中平槫，再向上看承托平梁的两处斗。',[0,1.114,0],[0,9.187,1.47]);
  const tieTop=make('平梁与斗','草四椽栿上以垫木和斗承短平梁。两端与横向的令栱相交，平梁上竖起叉手。',[0,1.682,0],[.1,10.239,-.687]);
  const arms=make('叉手','从平梁两侧斜向脊下相交，中间没有单独立起的侏儒柱。文殊殿也可以看到叉手。',[0,2.244,.055],[.081,11.211,1.09]);
  const ridgeSet=make('脊下令栱与替木','两根叉手的交点处，横向令栱和上方替木承托脊槫。只保留容易看清方向的一小段。',[0,2.838,0],[.602,11.856,0]);
  const y0=8.159;
  // Profile of the exposed ends and the raised middle of the upper tie.
  outline(tieTop,wood,[[-2.45,-.15],[-2.14,-.15],[-1.783,-.204],[1.783,-.204],[2.14,-.15],[2.45,-.15],[2.45,.094],[2.094,.098],[1.784,.221],[-1.784,.221],[-2.094,.098],[-2.45,.094]],.365,0,flat,0,-pi/2,.008);
  box(rough,old,0,h(inner)-.63,0,.395,.53,2*inner+.36);
  box(ridgeSet,wood,0,rise-.399,0,.29,.376,.479);
  gong(ridgeSet,0,rise-.45,0,1.344,.268,.213,0,old);
  for(const s of D)dou(ridgeSet,s*.543,rise-.346,0,.267,.153,old);
  gong(ridgeSet,0,rise-.245,0,1.762,.149,.245);
  for(const s of D){
   strut(arms,old,flat+.104,s*half*.96,rise-.456-flat,-s*half*.938,.265,.264);
   let t=h(inner)-.366,za=s*half;
   const padH=flat-.417-t;
   box(tieTop,wood,0,t+padH/2,za,.329,padH,.528);
   box(tieTop,old,0,t+.033,za,.372,.096,.684);
   dou(tieTop,0,flat-.423,za,.51,.328);
   smallSupport(tieTop,h(half),za);
   smallSupport(rough,h(inner),s*inner);
   // The short rough tie crosses the line of the outer column heads.
   box(shortRough,wood,0,y0,s*6.605,.33,.397,4.93);
   box(shortRough,old,0,7.826,s*inner,1.327,.284,.24);
   box(shortRough,old,0,7.561,s*inner,.313,.267,.502);
   box(pads,old,0,8.44,s*5.68,.353,.18,3.041);
   box(pads,wood,0,8.719,s*inner,.389,.416,.616);
   const lower=h(1.5*inner);
   box(pads,wood,0,(lower-.252+8.53)/2,s*1.5*inner,.322,lower-.252-8.53,.5);
   gong(pads,0,lower-.235,s*1.5*inner,1.796,.18,.245,0,old)
  }
  if(lab){
   const poles=make('各层槫与檐枋','圆木沿面阔方向通长。这里各保留一段，脊槫最高，最外两道是橑檐槫。檐柱上方的枋用矩形截面。',[.05,3.506,.01],[.17,rise,0]);
   purlin(poles,old,rise,0,2.588,.184);
   for(const s of D){
    for(const z of [half,inner,1.5*inner,edge])purlin(poles,old,h(z),s*z,2.588,.155);
    box(poles,wood,0,h(outer),s*outer,2.588,.31,.218)
   }
   const sticks=make('檐椽与上部椽段','顺坡放置的椽子跨过横向的槫，向外形成深檐。这里只取数列，不含完整望板与瓦面。',[0,4.309,0],[.37,h(6.615)+.25,6.615]);
   for(const s of D)for(const a of [-2,-1,0,1,2]){
    const x=a*.293,depths=[0,half,inner,inner*1.5,outer,edge,edge+eastFrame.overhang];
    for(let k=0;k<depths.length-1;k++){
     let q=depths[k],r=depths[k+1];
     beam(sticks,raf,[x,h(q)+.221,q*s],[x,h(r)+.221,r*s],.073,0,12)
    }
   }
  }
 })
}

;
// statues
/* 佛坛群像的程序化示意。组群次序参考张玮《对佛光寺东大殿唐代彩塑布局规律的分析》图 1–6。
   造型、纹饰、色彩、手印及间距为概括表达，不作测量及文物鉴定依据。
   坐标单位 m，原点在坛底中心，+Z 向观者。 */
function makeAltar(kind) {
  const T=THREE, east=kind==='east', PI=Math.PI, tau=2*PI, sin=Math.sin, cos=Math.cos;
  const root=new T.Group(), both=[-1,1], vec=(x,y,z)=>new T.Vector3(x,y,z);
  root.name=east?'东大殿 · 佛坛与五铺群像（示意）':'文殊殿 · 文殊七尊（示意）';
  const ink=0x29202a,hair=0x32324b, blue=0x364770, lapis=0x43618d, red=0xac4034,
    coral=0xc56849, green=0x48847a, mal=0x306059, amber=0xa55d36, gold=0xe8b866,
    brass=0xad7742, skin=0xf3d9b3, gilt=0xd59a54, pale=0xb1bd9c, ivory=0xf4e0b6,
    pearl=0xecc89b, clay=0x83472e, charcoal=0x403234;
  const painted=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,metalness:.025});
  const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:.34});
  const colors=new Map();
  let seed=east?73456:9392;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function group(p,x=0,y=0,z=0,rot=0,s=1){
    const o=new T.Group(); p.add(o); o.position.set(x,y,z);o.rotation.y=rot;o.scale.setScalar(s);return o;
  }
  function mesh(p,g,c,x=0,y=0,z=0) {
    const attr=g.attributes.position,count=attr.count,norm=g.attributes.normal;
    if(!g.index)g.setIndex(Array.from({length:count},(_,i)=>i));
    const v=new Float32Array(count*3);
    if(!colors.has(c))colors.set(c,new T.Color(c));
    const cc=colors.get(c);
    for(let i=0;i<count;i++) {
      const fade=.83+rand()*.20+.12*norm.getY(i);
      v[3*i]=cc.r*fade; v[3*i+1]=cc.g*fade; v[3*i+2]=cc.b*fade;
    }
    g.setAttribute('color',new T.BufferAttribute(v,3));
    const m=new T.Mesh(g,(c===gold||c===brass||c===gilt)?metal:painted);
    p.add(m);m.position.set(x,y,z);return m;
  }
  function oval(p,c,x,y,z,rx,ry=rx,rz=rx,n=8,k=5) {
    const m=mesh(p,new T.SphereGeometry(1,window.tourCompact?Math.max(6,Math.round(n*.8)):n,window.tourCompact?Math.max(4,Math.round(k*.8)):k),c,x,y,z);m.scale.set(rx,ry,rz);return m;
  }
  function box(p,c,x,y,z,w,h,d){return mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z)}
  function drum(p,c,x,y,z,r,h,n=16,rt=r){
    const o=mesh(p,new T.CylinderGeometry(rt,r,h,n),c,x,y,z);o.rotation.y=PI/n;return o;
  }
  function ring(p,c,x,y,z,r,b,n=24,k=5,flat=false){
    const m=mesh(p,new T.TorusGeometry(r,b,k,n),c,x,y,z);if(flat)m.rotation.x=-PI/2;return m;
  }
  function surface(p,c,n,m,get) {
    const g=new T.BufferGeometry(), pts=[],idx=[],uv=[];
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const [x,y,z]=get(i*tau/n,j);
      pts.push(x,y,z);uv.push(i/n,j/(m-1));
      const a=j*n+i,b=j*n+(i+1)%n;
      if(j>0)idx.push(a-n,b-n,a,a,b-n,b);
    }
    g.setIndex(idx);
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    return mesh(p,g,c);
  }
  // Every row gives height, half width, half depth, shifts along Z and X.
  function form(p,c,rows,n=16,fold=0){
    return surface(p,c,n,rows.length,(a,i)=>{
      const [y,x,z=x,dz=0,dx=0]=rows[i],f=1+fold*(sin(a*7+y*1.3)+.55*sin(a*5-y*1.5));
      return [dx+sin(a)*x*f,y,dz+cos(a)*z*f];
    });
  }
  // Tapered strokes, ribbons and draped sleeves using parallel-transport frames.
  function stroke(p,c,pts,r=.025,sides=5,flat=1) {
    const path=pts.map(q=>vec(q[0],q[1],q[2]));
    let u=vec(1,0,0),v,dir;
    const frames=path.map((pt,i)=>{
      dir=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(i-1,0)]).normalize();
      if(Math.abs(dir.dot(u))>.995)u=Math.abs(dir.z)<.88?vec(0,0,1):vec(0,1,0);
      v=dir.clone().cross(u).normalize();u=v.clone().cross(dir).normalize();
      const rr=pts[i][3]??r;return [u.clone().multiplyScalar(rr),v.clone().multiplyScalar(rr*flat)];
    });
    return surface(p,c,sides,path.length,(a,i)=>{
      const [u,v]=frames[i];return path[i].clone().addScaledVector(u,cos(a)).addScaledVector(v,sin(a)).toArray();
    });
  }
  function bead(p,c,x,y,z,r){return mesh(p,new T.IcosahedronGeometry(r,0),c,x,y,z)}
  function spray(p,c,x,y,z,r){return mesh(p,new T.OctahedronGeometry(r),c,x,y,z)}
  function chan(p,c,x,y,z,r,sides=12) {
    drum(p,brass,x,y+.05*r,z,r,.10*r,sides,.92*r);
    drum(p,c,x,y+.16*r,z,.92*r,.17*r,sides,r*.79);
    drum(p,mal,x,y+.30*r,z,.70*r,.19*r,sides,r*.96);
    drum(p,gold,x,y+.4*r,z,.94*r,.06*r,sides);
    const base=group(p,x,y,z,0,r);
    for(let i=0;i<sides;i++) {
      const a=tau*i/sides;
      const petal=spray(base,i%2?pale:green,.78*sin(a),.26,.78*cos(a),1);
      petal.rotation.order='YXZ';petal.rotation.y=a;petal.rotation.x=.68;
      petal.scale.set(2.7/sides,.25,.135);
    }
  }
  function head(p,type,sc=.45,bend=.12,turn=0,shade=skin) {
    const b=type==='buddha',bod=type==='bod',guard=type==='guard',off=type==='offer';
    const h=group(p,0,2.59,.13,turn,sc);h.rotation.x=bend;
    form(h,shade,[[-1.11,.03,.05,.35],[-1.06,.34,.47,.32],[-.93,.59,.72,.18],
      [-.70,.79,.88,.09],[-.45,.925,.98,.02],[-.21,.98,.99,0],[.03,.99,.966],
      [.26,.985,1.01,-.02],[.54,.95,.99,-.04],[.87,.81,.86,-.07],[1.12,.51,.55,-.1],
      [1.23,.04,.05,-.10]],b?26:18);
    for(const s of both) {
      oval(h,shade,s*.965,-.27,-.015,.185,b?.685:.52,.205,8,6).rotation.z=-s*.16;
      oval(h,b?brass:0xc18967,s*1.015,-.17,.124,.081,.295,.055,6,4).rotation.z=-s*.16;
      if(bod||off){
        ring(h,gold,s*.95,-.925,.037,.166,.033,9,4);
        spray(h,gold,s*.95,-1.14,.037,.081);
      }
      stroke(h,ink,[[.097*s,.22,.984,.009],[.24*s,.315,.96,.036],[.48*s,.366,.858,.046],[.678*s,.35,.706,.036],[.855*s,.225,.502,.004]],.03,5);
      if(guard) {
        oval(h,ivory,s*.408,-.012,.871,.24,.15,.10).rotation.y=s*.41;
        oval(h,ink,s*.385,-.01,.963,.093,.113,.033);
      }else{
        const lid=[[.146*s,-.069,.951,.008],[.274*s,-.044,.951,.052],[.446*s,-.03,.884,.083],[.60*s,.016,.772,.055],[.753*s,.076,.629,.004]];
        stroke(h,shade,lid,.036,6);
        stroke(h,ink,[[.15*s,-.099,.979,.007],[.302*s,-.103,.957,.025],[.461*s,-.072,.917,.032],[.624*s,-.001,.810,.023],[.77*s,.089,.640,.004]],.027,5);
      }
    }
    form(h,shade,[[-.442,.026,.03,1.06],[-.395,.147,.115,1.039],[-.312,.127,.171,1.068],[-.19,.095,.124,1.027],[.05,.087,.073,.969],[.245,.134,.068,.906]],9);
    for(const s of both)oval(h,shade,s*.117,-.36,1.032,.092,.067,.075,6,4);
    stroke(h,0x994b44,[[-.29,-.601,.93,.006],[-.125,-.55,.978,.064],[0,-.57,1.01,.052],[.125,-.55,.978,.064],[.29,-.601,.93,.006]],.04,5);
    stroke(h,0xb4584c,[[-.26,-.611,.95,.003],[-.14,-.661,.975,.044],[0,-.687,.993,.062],[.14,-.661,.975,.044],[.26,-.611,.95,.003]],.042,5);
    stroke(h,0x5c2e28,[[-.26,-.602,.946,.004],[0,-.625,1.034,.018],[.26,-.602,.946,.004]],.018,4);
    if(type==='monk'||type==='child')return;
    oval(h,red,0,.369,.98,.057,.077,.027,6,4);
    form(h,hair,[[.43,.97,.98,-.099],[.59,1.012,1.05,-.08],[.79,.964,1.01,-.08],[1.11,.8,.84,-.07],[1.33,.47,.53,-.05],[1.42,.02]],18);
    oval(h,hair,0,1.317,-.07,.53,.44,.56,12,6);
    if(b) {
      for(let j=0;j<5;j++){
        const r=[1,.992,.823,.588,.465][j],n=Math.floor(25*r);
        for(let i=0;i<n;i++){
          const a=tau*(i+.5*(j%2))/n;
          bead(h,(i+j)%4?hair:blue,sin(a)*r,.57+j*.248+.035*cos(3*a),cos(a)*r-.075,.163);
        }
      }
      oval(h,gold,0,1.26,.56,.113,.12,.088);
    }else{
      drum(h,guard?brass:red,0,.679,-.04,1.055,.294,12,1.073);
      ring(h,gold,0,.554,-.04,1.039,.045,14,4,true);
      for(let i=-3;i<=3;i++) {
        const a=i*.47, crown=group(h,sin(a),.65,cos(a)-.035,a);
        const spike=spray(crown,i%2?brass:gold,0,.228,0,1);spike.scale.set(.41,.8-Math.abs(i)*.091,.193);
        const gem=spray(crown,i%2?red:green,0,.253,.124,1);gem.scale.set(.228,.491-Math.abs(i)*.06,.156);
        spray(crown,gold,0,.272,.26,.087);
      }
      for(const s of both) {
        stroke(h,guard?ink:hair,[[s*1,.75,-.36,.17],[s*1.06,-.086,-.323,.17],[s*.96,-1,-.358,.18],[s*1.33,-1.87,-.177,.12],[s*1.6,-2.6,.475,.05]],.11,6);
      }
    }
  }
  function hand(p,x,y,z,up,shade,sign,plain=false){
    const h=group(p,x,y,z,sign*.28);
    h.rotation.x=up?-.034:1.52;h.rotation.z=up?-sign*.12:sign*1.14;
    oval(h,shade,0,.075,0,.113,.159,.069,8,5);
    if(!plain) {
      for(let i=-1.5;i<=1.51;i++) {
        const len=.414-Math.abs(i)*.055+(i<0?.014:0);
        stroke(h,shade,[[i*.048,.158,.009,.032],[i*.055,.251,.012,.029],[i*.058,len,.034,.019],[i*.058,len+.012,.034,.001]],.027,5);
      }
    } else {oval(h,shade,0,.235,0,.095,.147,.047,6,4)}
    stroke(h,shade,[[-sign*.056,.045,.04,.057],[-sign*.136,.128,.046,.048],[-sign*.135,.236,.055,.018]],.041,6);
  }
  function upper(p,type,robe,trim,pose,bend=0,turn=0,shade=skin) {
    const b=type==='buddha',monk=type==='monk',guard=type==='guard',offer=type==='offer',bod=type==='bod';
    const dress=guard?brass:(bod||offer)?shade:robe;
    form(p,dress,[[-.05,.66,.45],[.36,.799,.505],[.71,.699,.478],[1.02,.659,.491],[1.27,.739,.523],[1.51,.791,.543],[1.71,.809,.497],[1.88,.771,.404],[1.99,.483,.352],[2.027,.215,.236]],b?28:18,b?.021:0);
    form(p,shade,[[1.83,.438,.351,.056],[2.027,.363,.329,.057],[2.12,.348,.318,.055],[2.26,.341,.322,.052],[2.42,.395,.352,.033]],12);
    head(p,type,b?.466:guard?.447:.419,.122+bend,turn,shade);
    for(let j=0;j<2;j++) {
      ring(p,shade,0,2.037+.073*j,.053,.358-.015*j,.016,16,4,true).scale.y=.931;
    }
    if(guard||bod||offer) {
      stroke(p,gold,[[-.43,1.99,.17],[-.434,1.866,.35],[-.275,1.766,.454],[0,1.716,.512],[.275,1.766,.454],[.434,1.866,.35],[.43,1.99,.17]],.041,6);
      for(let j=-2;j<=2;j++){
        const pendant=spray(p,j%2?brass:gold,j*.154,1.535+.052*Math.abs(j),.574-.02*Math.abs(j),1);
        pendant.scale.set(.064,j?.119:.18,.045);
      }
    }else {
      for(let j=0;j<3;j++) {
        const t=j*.109;
        stroke(p,j===0?trim:j===1?gold:robe,[[-.667,1.94,.17],[-.501,1.748-t,.431],[-.26,1.594-t,.528],[0,1.538-t,.542],[.38,1.758-t,.44],[.555,1.973,.164]],j===1?.021:.055,5);
      }
    }
    for(const s of both) {
      let up=(s<0&&pose===1)||(s>0&&pose===2)||pose===3;
      let [x,y,z]=up?[.568,1.288,.855]:[.278,.779,.871];
      if(pose===4){x=.319;y=1.093;z=.879;}
      if(pose===5){x=.111;y=1.342;z=.771;up=true;}
      if(pose===6 && s>0){x=.852;y=.323;z=.331;}
      const sleeve=b||monk||guard;
      const elbow=s*.936;
      stroke(p,sleeve?robe:shade,[[.529*s,1.83,0,.075],[s*.748,1.69,.01,sleeve?.332:.255],[s*.865,1.428,.05,sleeve?.31:.211],[elbow,1.109,.189,sleeve?.299:.178],[elbow,.953,.282,sleeve?.291:.166],[s*.866,.925,.409,.144]],.184,10);
      stroke(p,sleeve?robe:shade,[[elbow,1.088,.21,.177],[elbow,.931,.319,sleeve?.244:.182],[(.946+x)/2*s,(.881+y)/2,(.376+z)*.5,sleeve?.201:.141],[x*s,y,z,.093]],.124,9);
      hand(p,x*s,y,z,up,shade,s,!b&&!bod);
      if(sleeve){
        stroke(p,trim,[[s*.61,1.95,.155,.086],[s*.62,1.75,.377,.079],[s*.686,1.235,.365,.095],[s*.724,.907,.482,.097],[s*.865,.53,.302,.126],[s*.923,.194,.242,.101],[s*.958,.042,.248,.001]],.099,7);
        for(let j=0;j<2;j++)stroke(p,j===0?brass:trim,[[s*.932,1.416-.167*j,.388,.012],[s*1.104,1.453-.148*j,.293,.034],[s*1.19,1.582-.127*j,.089,.01]],.024,5);
      }else {
        stroke(p,robe,[[s*.422,1.948,-.616,.136],[s*.793,1.833,-.141,.185],[s*.742,1.729,.237,.18],[s*.632,1.454,.385,.147],[s*.553,.948,.421,.123],[s*.382,.784,.52,.11],[s*(-.067),.569,.557,.146],[s*(-.639),.281,.311,.134],[s*(-.826),.03,-.113,.062]],.113,7,.69);
        stroke(p,gold,[[s*.741,1.856,.223],[s*.535,1.438,.466],[s*.465,.954,.467],[s*.248,.768,.58],[s*(-.092),.602,.614],[s*(-.611),.322,.392]],.022,5);
        stroke(p,robe,[[s*.951,1.007,-.049,.06],[s*1.065,.809,.31,.151],[s*1.202,.657,.373,.157],[s*1.153,.379,.136,.138],[s*1.106,.015,.042,.129],[s*.973,-.64,.066,.125],[s*.844,-1.125,.352,.098],[s*.953,-1.387,.596,.005]],.11,6,.5);
      }
    }
    if(pose===4){
      drum(p,gold,0,1.22,1.009,.301,.09,13,.479);
      for(const s of [-1,0,1])oval(p,s?coral:gold,.229*s,1.359,1.042,.148,.116,.131,7,4);
    }
    if(pose===1&&bod){
      stroke(p,gold,[[-.561,1.445,.869],[-.81,2.021,.803],[-1.084,2.446,.757],[-1.37,2.622,.668]],.054,7);
      for(let i=-1;i<=1;i++)oval(p,gold,-1.391+.084*i,2.715-.068*Math.abs(i),.674,.116,.095,.062);
    }
    if(guard){
      for(const s of both){
        oval(p,mal,.72*s,1.673,.134,.493,.392,.436,9,6);
        ring(p,gold,.769*s,1.657,.534,.158,.032,10,4);
      }
      for(let i=0;i<4;i++) {
        const y=.433+.137*i;
        stroke(p,i%2?gold:brass,[[-.748,y+.059,.109],[-.536,y,.368],[0,y-.056,.548],[.536,y,.368],[.748,y+.059,.109]],.058,5);
      }
    }
  }
  function aureole(p,y,r,body=false){
    const g=group(p,0,y,body?-1.035:-.676,0,r);
    const disc=drum(g,body?mal:lapis,0,0,0,1,.073,36);disc.rotation.x=PI*.5;
    for(const [size,col,w] of [[.99,brass,.036],[.92,red,.032],[.868,gold,.014],[.712,green,.083],[.578,brass,.021],[.529,red,.034]])ring(g,col,0,0,.05,size,w,36);
    for(let i=0;i<32;i++){
      const a=i*tau/32;
      const lozenge=spray(g,i%2?gold:ivory,sin(a)*.715,cos(a)*.715,.129,1);
      lozenge.scale.set(.045,.079,.029);lozenge.rotation.z=-a;
      if(!body){
        const ray=spray(g,i%2?brass:gold,sin(a)*1.02,cos(a)*1.02,.012,1);
        ray.scale.set(.108,i%2?.166:.24,.032);ray.rotation.z=-a;
      }
    }
  }
  function legs(p,cloth,dangling=false) {
    if(dangling)for(const s of both){
      form(group(p,s*.468,-.016,.687),cloth,[[-1.239,.217,.205,.537],[-1.076,.297,.25,.534],[-.442,.314,.35,.528],[.144,.383,.405,.469],[.396,.401,.496,.295],[.542,.27,.408,.212],[.577,.067,.025]],18,.045);
      oval(p,gilt,s*.468,-1.273,1.343,.192,.135,.385);
      chan(p,lapis,s*.468,-1.609,1.231,.571);
    }
    form(p,cloth,[[0,.697,.49,.127],[.033,1.139,.776,.235],[.13,1.378,.898,.306],[.302,1.43,.948,.38],[.479,1.389,.927,.38],[.674,1.077,.769,.258],[.786,.69,.566,.023]],28,.024);
    if(!dangling) {
      oval(p,cloth,-.256,.536,.968,.846,.209,.287,16,8).rotation.z=-.148;
      oval(p,cloth,.32,.464,.994,.884,.177,.273,16,8).rotation.z=.176;
      oval(p,gilt,-.464,.692,.929,.375,.108,.158,10,5).rotation.z=.225;
    }
    for(let j=0;j<3;j++) {
      const z=.977+j*.182,y=.392-j*.139;
      stroke(p,j===1?gold:green,[[-1.292,y+.154,.534],[-.939,y+.057,z],[-.493,y,z+.176],[.006,y-.102,z+.209],[.464,y,z+.174],[.953,y+.082,z],[1.326,y+.162,.612]],j===1?.032:.074,7);
    }
    const cape=form(p,red,[[-.297,.327,.049,1.373],[-.256,.744,.127,1.365],[-.097,.926,.154,1.275],[.233,1.064,.234,1.097],[.431,1.085,.23,.968],[.53,.768,.17,.916]],24,.047);
    for(let i=-3;i<=3;i++){
      const x=i*.234;
      const jewel=spray(p,i%2?brass:gold,x,-.09+.179*Math.abs(x),1.535-.233*Math.abs(x),1);
      jewel.scale.set(.099,.128,.033);
    }
  }
  function throne(p,s) {
    const tier=(c,y,h,w,d)=>{
      if(!s)box(p,c,0,y,0,w,h,d);
      else drum(p,c,0,y,0,w*.545,h,s<0?6:22).scale.z=d/w;
    };
    tier(charcoal,.085,.17,2.98,2.23);
    tier(amber,.206,.094,2.92,2.17);
    tier(green,.335,.178,2.77,2.08);
    tier(gold,.451,.072,2.60,1.946);
    tier(lapis,.788,.626,2.449,1.862);
    tier(gold,1.093,.09,2.677,2.026);
    tier(mal,1.209,.16,2.813,2.117);
    tier(blue,1.339,.103,2.987,2.151);
    tier(amber,1.451,.12,3.142,2.32);
    tier(gold,1.526,.069,3.15,2.36);
    for(let i=-4;i<=4;i++){
      const diamond=spray(p,i%2?red:brass,i*.258,.788,1.038,1);
      diamond.scale.set(.156,.33,.108);
      const dot=spray(p,i%2?gold:pale,i*.258,.788,1.135,1);dot.scale.set(.069,.146,.056);
    }
    chan(p,lapis,0,1.539,0,1.411,24);
  }
  function buddha(g,i){
    const p=group(g,4.38*i,0,-1.916);
    throne(p,i);
    const u=group(p,0,2.097,0,0,i?.937:.959);
    aureole(u,1.258,1.826,true);aureole(u,2.627,.942);
    legs(u,i===1?lapis:red,i>0);
    upper(u,'buddha',i===-1?green:i?lapis:green,i?red:coral,i===-1?0:i===1?2:1,0,0,gilt);
    for(const s of both) {
      standing(g,i*4.38+s*1.553,-.303,-s*.446,.785,!i?'monk':'bod',s<0?green:red,!i?5:s>0?0:2);
      standing(g,i*4.38+s*1.588,1.383,-s*.964,.718,'bod',s<0?red:green,s<0?2:5);
      const q=group(g,i*4.38+s*1.293,0,3.43,-s*1.072);
      chan(q,lapis,0,0,0,.559);
      const kneel=group(q,0,.292,0,0,.539);
      legs(kneel,lapis);
      upper(kneel,'offer',s<0?green:red,gold,4,.029,-s*.178);
    }
  }
  function standing(p,x,z,rot,size,type,robe,pose,shade=skin) {
    const q=group(p,x,0,z,rot,size);
    const guard=type==='guard',monk=type==='monk';
    chan(q,lapis,0,0,0,.856);
    for(const s of both)oval(q,shade,s*.292,.443,.236,.165,.105,.369,8,4);
    const wrap=monk?robe:(robe===green?red:guard?blue:lapis);
    form(q,wrap,[[.452,.628,.455],[.492,.851,.616],[.645,.815,.537],[1.056,.749,.503,.021,.025],[1.514,.672,.421,-.028,.119],[1.832,.659,.486,-.028,.04],[2.169,.711,.493],[2.348,.753,.515],[2.565,.63,.387]],24,.066);
    for(let i=0;i<3;i++) {
      const y=1.046+.289*i;
      stroke(q,i===2?gold:monk?brass:green,[[-.692,y+.113,.174],[-.429,y-.127,.447],[0,y-.267,.54],[.343,y-.219,.446],[.673,y+.157,.183]],.044,5);
    }
    for(const s of both){
      stroke(q,guard?brass:robe,[[s*.481,2.583,.378,.113],[s*.526,2.004,.396,.153],[s*.586,1.67,.358,.147],[s*.662,1.069,.324,.143],[s*.759,.68,.316,.116],[s*.884,.456,.325,.017]],.11,7,.58);
    }
    const u=group(q,0,2.146,0);
    u.rotation.z=guard?0:.084*sin(x*3.2+z);
    upper(u,type,robe,guard?gold:coral,pose,.068*cos(x*3+z),.085*sin(x+z),shade);
    if(guard||monk)ring(q,guard?gold:amber,0,2.376,0,.748,.057,16,5,true).scale.y=.707;
  }
  function animal(p,lion) {
    const fur=lion?lapis:ivory;
    for(const s of both)for(const t of both) {
      const x=s*.374,z=t*.734+.063*s;
      chan(p,green,x,0,z,.314,9);
      stroke(p,fur,[[x,.157,z,.192],[x,.256,z,.201],[x,.46,z-.039,.159],[x,.792,z-.114,.178],[x*1.094,1.035,z,.233],[x*.839,1.326,z,.29]],.21,10);
      oval(p,fur,x,.209,z+.052,.219,.141,.237);
      for(let i=-1;i<=1;i++)oval(p,lion?gold:pearl,x+.113*i,.192,z+.231-.027*Math.abs(i),.057,.067,.079,6,3);
    }
    oval(p,fur,0,1.154,0,.676,.612,1.339,16,9);
    oval(p,red,0,1.494,0,.697,.332,.855,12,7);
    for(const s of both){
      box(p,red,.666*s,1.201,0,.087,.774,1.062);
      box(p,gold,.666*s,.817,0,.112,.074,1.135);
      for(let i=-2;i<=2;i++)spray(p,brass,.673*s,.637,.206*i,.094).scale.y=1.95;
    }
    const h=group(p,0,1.444,1.231,.091);
    oval(h,fur,0,0,0,.626,.604,.503,14,7);
    for(const s of both){
      oval(h,fur,s*.489,.081,-.077,.357,lion?.311:.483,.217,9,6).rotation.z=s*.343;
      oval(h,ivory,s*.285,.102,.417,.136,.11,.087);
      oval(h,ink,s*.292,.104,.487,.069,.081,.036);
      stroke(h,lion?green:brass,[[s*.036,.168,.493,.018],[s*.263,.25,.451,.082],[s*.475,.269,.296,.056],[s*.568,.373,.141,.004]],.041,6);
    }
    if(lion) {
      for(let i=0;i<22;i++){
        const a=tau*i/22;oval(h,i%2?green:mal,.62*sin(a),.58*cos(a),.072,.183,.184,.183,7,4);
      }
      oval(h,red,0,-.227,.379,.399,.288,.25);
      oval(h,ink,0,-.208,.508,.355,.196,.169);
      oval(h,coral,0,-.29,.609,.21,.115,.132);
      for(const s of both){
        oval(h,lapis,s*.142,-.073,.518,.247,.154,.191,10,5);
        stroke(h,ivory,[[s*.237,-.109,.643,.06],[s*.202,-.267,.692,.005]],.053,8);
      }
      oval(h,mal,0,.013,.655,.197,.118,.132);
    }else{
      stroke(h,ivory,[[0,.11,.248,.246],[0,-.131,.462,.183],[0,-.43,.555,.154],[0,-.79,.601,.136],[.02,-.96,.783,.133],[.119,-1.076,.959,.1],[.362,-.975,1.014,.072],[.448,-.756,.984,.078]],.117,11);
      for(const s of both)stroke(h,pearl,[[s*.24,-.214,.347,.09],[s*.332,-.431,.631,.069],[s*.421,-.48,.893,.04],[s*.475,-.371,1.103,.005]],.059,8);
    }
    stroke(p,fur,[[0,1.332,-1.066,.103],[-.171,1.14,-1.345,.092],[-.19,.53,-1.364,.073],[.058,.326,-1.411,.117],[.219,.345,-1.446,.016]],.113,7);
  }
  function rider(p,lion,w=1) {
    const q=group(p,0,0,0,0,w);
    animal(q,lion);
    chan(q,blue,0,1.67,0,1.097,16);
    const u=group(q,0,2.105,0,0,.847);
    aureole(u,2.513,.809);
    legs(u,lion?red:lapis);
    upper(u,'bod',lion?green:red,gold,lion?1:5,.044,0,east?skin:gilt);
  }
  const base=east?.74:.592,W=east?21.5:12,D=east?9:5.2;
  box(root,charcoal,0,base*.481,0,W-.106,base*.962,D-.099);
  box(root,clay,0,.074,0,W,.148,D);
  box(root,amber,0,base-.111,0,W,.114,D);
  box(root,0x5c4842,0,base-.029,0,W,.058,D);
  const nn=east?29:17;
  for(let i=0;i<nn;i++) {
    const x=(i+.5-nn/2)*W/nn;
    box(root,red,x,base*.482,D/2-.042,W/nn-.091,base*.408,.025);
    for(const s of both)box(root,brass,x,base*(.482+.189*s),D/2-.026,W/nn-.103,.018,.014);
  }
  const g=group(root,0,base,0);
  const wall=east?6.446:4.771;
  box(g,0x8d634a,0,wall/2,-D*.5+.107,W,wall,.214);
  box(g,clay,0,wall-.153,-D*.5+.139,W,.263,.269);
  if(east){
    for(const s of both)box(g,0x8d634a,s*(W/2-.114),wall/2,-D*.325,.223,wall,D*.342);
    for(let i=-1;i<=1;i++)buddha(g,i);
    for(const s of both){
      rider(group(g,s*8.442,0,-1.545,-s*.142),s<0);
      for(const t of both)standing(g,s*8.469+t*1.344,-.348,-t*.583,.709,'bod',s===t?green:red,t===s?0:2);
      standing(g,s*7.456,1.548,-s*.513,.408,'child',green,5);
      standing(g,s*8.237,2.445,-s*1.052,.531,s>0?'guard':'monk',lapis,5,pearl);
      standing(g,s*9.735,3.066,-s*1.221,.876,'guard',red,1,s<0?amber:coral);
      const donor=group(g,s*9.978,0,1.434,-s*1.474,.36);
      legs(donor,red);
      upper(donor,s>0?'offer':'monk',s>0?red:amber,green,5);
    }
  }else{
    rider(group(g,0,0,-.627),true,.936);
    for(const s of both) {
      standing(g,s*2.331,-.663,-s*.436,.694,'bod',s>0?green:red,s>0?2:5);
      standing(g,s*3.766,1.031,-s*.938,.536,'monk',s>0?red:green,5,pearl);
      standing(g,s*1.529,1.324,-s*1.136,s>0?.442:.519,s>0?'child':'monk',s>0?green:amber,5,s>0?skin:clay);
    }
  }
  return root;
}

;
// arhat
'use strict';
// Apparent arrangement only. The count is documentary, the distribution,
// modelling, palette and gestures of individual clay figures are indicative.
function arhatRow(g){
 const p=layer(g,'altar','两山与后檐 · 三级砖台与罗汉群像示意');
 const saved=seed;
 seed=296123;
 const tones=[0x325779,0x9e4336,0x6d8775,0xd6b183,0x978879,0x405376,0x42756d,0xaf8563,0xb85539,0x897478,0x524547,0x567987].map(v=>mat(v));
 const clay=[0xd7a887,0xdbb398,0xdcc9a8,0xaa6044,0xc3896a,0xd8c9b7,0x85513d,0xe2c6af,0x998d75].map(v=>mat(v));
 const select=arr=>arr[Math.floor(rand()*arr.length)];
 const strokeColor=mat(0x44332e),edge=mat(0xd7b47d),lip=mat(0x8c4333);
 const robes=(q,key,cloth,P,n=12,pleats=0)=>{
  const b=geom('fig'+key,()=>{
   const pts=[],idx=[],uv=[];
   for(let j=0;j<P.length;j++)for(let i=0;i<n;i++){
    let [y,rx,rz,z=0,x=0]=P[j],a=i*TAU/n,f=1+Math.sin(6*a+j*.38)*pleats;
    pts.push(x+f*rx*Math.sin(a),y,z+f*rz*Math.cos(a));uv.push(i/n,j/(P.length-1));
    if(j){let u=j*n+i,v=j*n+(i+1)%n;idx.push(u-n,v-n,u,u,v-n,v)}
   }
   let b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(pts,3));b.setAttribute('uv',new T.Float32BufferAttribute(uv,2));b.setIndex(idx);b.computeVertexNormals();return b
  });
  return node(q,b,cloth)
 };
 function sash(q,c,pts,r=.017){
  for(let i=1;i<pts.length;i++)beam(q,c,pts[i-1],pts[i],r,0,5)
 }
 function figure(q,tier){
  const cloth=select(tones),mantle=select(tones),trim=rand()<.42?edge:select(tones),skin=select(clay);
  const pose=Math.floor(rand()*6);
  const seated=tier===0?rand()<.23:rand()<.68;
  q.scale.set(.88+rand()*.123,.85+.14*rand(),.885);
  // Flared hems, lap and crossed lower legs.
  if(seated){
   robes(q,'s',cloth,[[.005,.281,.205,.031],[.044,.303,.217,.042],[.117,.28,.194,.081],[.182,.25,.157,.035],[.234,.15,.106,0]],16,.036);
   orb(q,mantle,-.009,.139,.179,.266,.096,.126,7).rotation.z=.112;
   orb(q,trim,.022,.123,.258,.181,.052,.065,6).rotation.z=-.321;
   orb(q,clay[2],-.173,.097,.199,.072,.043,.062,6)
  }else{
   robes(q,'d',cloth,[[.022,.289,.23,.137],[.061,.292,.23,.127],[.083,.262,.221,.1],[.307,.231,.203,.089],[.389,.224,.22,.112],[.459,.204,.172,.059],[.49,.161,.117,.007]],16,.116);
   robes(q,'h',trim,[[.044,.294,.235,.14],[.067,.294,.234,.137]],16,.09);
   for(let s of D)orb(q,mantle,s*.146,.043,.292,.085,.047,.127,6);
   sash(q,edge,[[-.188,.386,.247],[-.107,.268,.295],[.006,.163,.345],[.121,.11,.321]],.01)
  }
  const body=group(q,0,seated?.196:.432,0,rand()*.26-.13);
  body.rotation.z=(rand()-.5)*.148;body.rotation.x=.039+rand()*.126;
  robes(body,'coat',mantle,[[-.061,.214,.164],[.033,.2,.16],[.12,.179,.149],[.297,.187,.131],[.379,.186,.115],[.433,.151,.102],[.457,.088,.083],[.46,.055,.071]],12,.054);
  rod(body,skin,0,.474,.018,.065,.127,8,.92);
  // Overlapping lapels and tucked sleeves.
  sash(body,cloth,[[.126,.427,.048],[.071,.348,.115],[-.035,.221,.144],[-.137,.079,.129]],.044);
  sash(body,trim,[[.133,.425,.07],[.086,.35,.149],[-.02,.222,.173],[-.111,.079,.15]],.013);
  sash(body,trim,[[-.097,.435,.082],[-.076,.351,.129],[.004,.287,.149]],.022);
  for(let s of D){
   const high=pose===0||pose===1&&s===1||pose===3&&s<0;
   const px=s*(pose===0?.033:high?.108:pose===2?.18:.064),py=high?.279:pose===4?.067:.103;
   const rz=high?.241:.258;
   let arm=orb(body,mantle,.192*s,.283,.036,.091,.177,.084,7);arm.rotation.z=s*.275;arm.rotation.x=-.333;
   let a=vec(s*.205,.172,.077),b=vec(px,py,rz),d=a.clone().lerp(b,.45);
   const sleeve=orb(body,cloth,d.x,d.y-.008,d.z,.096,.091,.154,7);sleeve.quaternion.setFromUnitVectors(vec(0,0,1),b.clone().sub(a).normalize());
   orb(body,trim,px*1.08,py-.018,rz-.043,.081,.082,.043,6).rotation.y=-s*.455;
   orb(body,skin,px,py+.026,rz+.015,.044,high?.081:.038,high?.039:.078,6).rotation.z=s*.218;
   if(pose===2||pose===4)sash(body,trim,[[.246*s,.315,.079],[.261*s,.224,.107],[.226*s,.118,.176],[px,py-.060,rz-.052]],.009);
  }
  const head=group(body,0,.582,.027,rand()*.916-.458);head.rotation.x=rand()*.36-.16;
  head.rotation.z=(rand()-.5)*.191;
  head.scale.set(.83+.152*rand(),.93+rand()*.15,.931);
  robes(head,'face',skin,[[-.136,.03,.04,.037],[-.105,.072,.085,.027],[-.039,.104,.104,.016],[.031,.115,.119,.003],[.099,.095,.091,-.004],[.125,.061,.056,-.002],[.141,.003,.003]],12);
  for(let s of D){
   orb(head,skin,.111*s,-.017,.011,.029,.051,.023,5);
   orb(head,strokeColor,.044*s,.002,.114,.025,.0055,.0054,5).rotation.y=s*.42;
   orb(head,strokeColor,.044*s,.026,.114,.035,.007,.007,5).rotation.set(0,s*.37,s*(rand()-.41)*.64)
  }
  orb(head,skin,0,-.022,.122,.018,.037,.027,6);
  orb(head,lip,0,-.066,.117,.027,.006,.006,5);
  if(rand()<.336){
   let c=rand()<.38?clay[5]:strokeColor;
   orb(head,c,0,-.132,.081,.058,.057+.04*rand(),.038,6);
   for(let s of D)orb(head,c,.025*s,-.056,.119,.027,.008,.011,5).rotation.z=-s*.32
  }
 }
 function row(x,z,a,length,counts){
  const r=identify(group(p,x,0,z,a),x>0?'arhat':x<0?'northaisle':'rearaisle','罗汉群像 · 示意');
  for(let t=0;t<3;t++){
   const y=.674+t*.431,z0=.51-.51*t;
   box(r,brick,0,y/2,z0,length,y,.513);
   box(r,stone,0,y,z0,length+.017,.063,.542);
   box(r,slate,0,y-.07,z0+.249,length,.061,.034);
   let count=counts[t];
   for(let i=0;i<count;i++){
    let jitter=(rand()-.5)*.027;
    const q=group(r,((i+.5)/count-.5)*length+jitter,y+.032,z0-.085,rand()*.414-.207);
    figure(q,t)
   }
  }
 }
 for(const s of D)row(15.942*s,.846,-pi/2*s,15.435,[24,24,24]);
 row(0,-7.674,0,33.261,[50,51,51]);
 bake(p);seed=saved;
}

;
// principal
'use strict';
function stoneBase(g,w,d,h,stepWidth,stairs=5){
 let p=layer(g,'site','台基与踏步');
 box(p,rock,0,-h/2,0,w-.21,h,d-.21);
 box(p,stone,0,-.142,0,w,.254,d);
 box(p,pave,0,-.042,0,w,.084,d);
 terrace(g,0,0,w,d,0);
 let dep=.355;
 for(let i=1;i<=stairs;i++){
  let H=i*h/(stairs+1),a=d/2+(stairs-i+.5)*dep;
  box(p,stone,0,-h+H/2,a,stepWidth,H,dep+.006);
  terrace(g,0,a,stepWidth,dep+.005,H-h)
 }
 for(let s of D)strut(p,stone,-h+.058,d/2+stairs*dep,h,-dep*stairs,.323,.184,s*(stepWidth/2+.128));
 bake(p);shadeBase(g,w,d,h)
}
function shadeBase(g,w,d,h){
 let p=layer(g,'site','台基阴影');shade(p,0,-h,0,w*1.46,d*1.49);bake(p,false)
}
function ritualBand(g){
 let band=layer(g,'wall','栱眼壁画位置');
 for(let k=-2;k<=2;k++){
  let x=k*5.04;box(band,old,x,5.45,4.41,4.574,.824,.243);
  // A continuous plaster panel with two shaped shoulders on the inner face.
  box(band,lime,x,5.4,4.278,4.502,.596,.03);
  for(const sign of D){
   const q=group(band,x+sign*2.25,5.699,4.216,sign===1?0:pi);
   outline(q,wood,[[0,0],[-.57,0],[-.534,-.092],[-.462,-.177],[-.32,-.254],[-.155,-.312],[0,-.327]],.138,0,0,0,0,.004)
  }
  // Restrained motifs on the outward face show the general division only.
  for(let i of [-1,1]){
   let p=group(band,x+i*1.221,5.4,4.41);
   box(p,lime,0,0,0,1.981,.595,.264);
   for(let a of [1]){
    for(let j=-1;j<=1;j++){
     if(Math.abs(k)<2){
      ring(p,green,j*.589,0,a*.133,.254,.009);
      rod(p,green,j*.589,.018,a*.144,.116,.013,16).rotation.x=pi/2;
      orb(p,ochre,j*.589,.02,a*.154,.079,.097,.011,10);
      orb(p,old,j*.589,-.129,a*.143,.141,.077,.022,10)
     }else{
      for(let n=0;n<2;n++){
       let b=j*.589+n*.31-.156;ring(p,green,b,n?.089:-.089,a*.143,.105,.021);
       orb(p,green,b+.075,n?-.066:.066,a*.142,.112,.052,.021).rotation.z=.59
      }
     }
    }
   }
  }
 }
 bake(band)
}
function bigHall(){
 let g=group(sceneRoot,...EAST,0,'东大殿');
 stoneBase(g,40.42,23.998,.9,4.42);
 const span=eastFrame.reach+eastFrame.overhang,w=X[7]+span,d=Z[4]+span;
 const H=roofSystem(g,w,d,0,0,'east');
 truss(g,true,H,X,d,w);
 frameEast(g);ritualBand(g);arhatRow(g);ironBell(g);
 let p=layer(g,'altar','东大殿五铺彩塑');
 let artwork=makeAltar('east');p.add(artwork);artwork.position.set(0,.01,-1.108);artwork.scale.set(1.098,1,.796);
 shade(p,0,0,-1.1,31,11);
 block(g,0,-1.108,23.626,7.188,()=>p.visible);
 for(let s of D)block(g,s*15.942,.846,1.57,15.49,()=>p.visible);
 block(g,0,-7.674,33.26,1.58,()=>p.visible);
 bake(p);return g
}
function manjushri(){
 let g=group(sceneRoot,...WEN,pi/2,'文殊殿');
 stoneBase(g,33.51,19.79,.85,3.883);
 let wall=layer(g,'wall','文殊殿墙与门窗'),p=layer(g,'structure','文殊殿柱网'),xs=[-15.7,-11.7,-7.2,-2.4,2.4,7.2,11.7,15.7];
 let H=roofSystem(g,17.5,11.637,6.38,5.134,'wen');truss(g,false,H,xs,11.637,17.5);
 for(let s of D){
  for(let i=0;i<8;i++){
   let x=xs[i],z=s*8.85;
   pillar(p,x,z,4.706,.266,true);
   brackets(p,x,4.706,z,s===1?0:pi,'wen');
   if(i<7)midTie(p,(x+xs[i+1])/2,z,s===1?0:pi,xs[i+1]-x,4.706,4.706,s===1&&i>=2&&i<=4?2:1)
  }
  purlin(p,wood,6.5,s*9.83,34.5);
  for(let z of [-4.425,0,4.425])pillar(p,s*15.7,z,4.73,.273);
  let side=group(wall,15.79*s,0,0,s*pi/2);
  box(side,brick,0,3.39,0,18.07,6.78,.64);
  box(side,lime,0,2.944,-.33,17.3,4.23,.028);
  outline(side,brick,[[-9,6.45],[9,6.45],[9,6.98],[4.425,8.176],[0,10.608],[-4.425,8.176],[-9,6.98]],.629);
  block(g,s*15.7,0,.68,17.81);
  pillar(p,7.06*s,4.425,5.523,.33,true,old);
  pillar(p,6.697*s,-4.425,5.523,.33,false,old);
  for(let z of [-4.425,4.425])brackets(p,(z>0?7.06:6.697)*s,5.52,z,z>0?pi:0,'wen');
  box(wall,brick,13.702*s,2.71,8.85,3.967,5.426,.58);
  box(wall,lime,13.702*s,2.743,9.142,3.45,3.217,.027);
  latticeWindow(wall,s*9.45,8.85,4.49,1.474,3.88,17,brick);
  block(g,s*9.89,8.85,11.935,.421);
 }
 for(let s of D){
  box(wall,brick,s*9.156,3.186,-8.916,13.506,6.372,.601);
  box(wall,lime,s*9.114,2.974,-8.586,13.403,4.21,.053);
 }
 box(wall,brick,0,5.352,-8.916,4.801,2.043,.601);
 block(g,0,-8.916,31.82,.612);
 bake(wall);bake(p);
 let doors=layer(g,'wall','文殊殿板门');
 const back=group(doors,0,0,-8.85,pi,'后檐当心间板门');
 panels(back,0,0,4.8,3.805,6,'wen');
 for(let i=-1;i<=1;i++){
  panels(doors,i*4.8,8.85,4.8,3.806,i,'wen');
  if(i)block(g,i*4.8,8.85,4.8,.23);
 }
 block(g,0,8.85,3.6,.2,()=>!doorOpen);
 let altar=layer(g,'altar','文殊殿七尊群像'),a=makeAltar('wen');a.position.z=-1.26;altar.add(a);
 shade(altar,0,0,-1.28,17,9);block(g,0,-1.26,12.1,5.26,()=>altar.visible);
 bake(altar);wenDetails(g);return g
}


;
// secondary
'use strict';
// Ancillary architecture. Dimensions below are illustrative where the elevations have not been surveyed.
const paperLattice=mat(0xbebaa6),patina=mat(0x486d76),faded=mat(0x42576b);
function screenPanel(p,x,y,z,w,h,plain=false,m=dark) {
 let q=group(p,x,y,z);
 box(q,paperLattice,0,0,0,w-.04,h-.04,.027);
 for(let d of D){
  box(q,m,d*(w/2-.033),0,0,.066,h,.106);
  box(q,m,0,d*(h/2-.033),0,w,.066,.106)
 }
 let cols=Math.max(1,Math.floor(w/.33)),rows=Math.max(1,Math.floor(h/.334));
 for(let i=1;i<cols;i++)box(q,m,w*(i/cols-.5),0,0,.032,h,.069);
 for(let j=1;j<rows;j++)box(q,m,0,h*(j/rows-.5),0,w,.031,.067);
 if(plain)return;
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
  let u=w/cols,v=h/rows,cx=(i+.5)*u-w/2,cy=(j+.5)*v-h/2;
  for(let d of D){
   box(q,m,cx+d*u*.216,cy,0,.019,v*.438,.052);
   box(q,m,cx,cy+d*v*.219,0,u*.459,.021,.057)
  }
 }
}
function woonBay(p,x,z,w,h,open=false){
 const f=group(p,x,0,z);
 for(let n=0;n<4;n++){
  const a=group(f,(n-1.5)*w/4),b=w/4;
  if(open&&n>0&&n<3)continue;
  box(a,wood,0,.483,0,b-.023,.98,.084);
  box(a,red,0,.488,.052,b-.164,.766,.072);
  screenPanel(a,0,(h+.998)/2,0,b-.023,h-.968,false,wood)
 }
 for(let a of [.12,.88,h-.022])box(f,dark,0,a,.003,w,.139,.113)
}
function towerLoft(spec) {
 let [title,x,y,z,a,w,d,n,h]=spec,b=.567,g=group(sceneRoot,x,y+b,z,a,title);
 let brickwork=layer(g,'wall','下层拱券及上层隔扇'),timber=layer(g,'structure','上层木廊与梁架');
 stoneBase(g,w+.873,d+.855,b,3.224,3);
 let delta=w/n,Y=3.644,R=1.246,Y0=1.732,front=d/2;
 for(let i=0;i<n;i++){
  let x=(i-(n-1)/2)*delta,main=i===(n-1)/2;
  let f=group(brickwork,x,0,front);
  arch(f,rock,0,0,-.27,R,Y0,.565,Y);
  for(let s of D){
   let u=(delta-2*R)/2,c=s*(R+.5*u);
   box(f,rock,c,Y/2,-.27,u,Y,.565);block(f,c,-.27,u,.571);
   if(!main)box(f,rock,0,.533,-.28,2*R,1.067,.582);
   if(main){
    box(f,dark,s*.824,1.156,-.152,.145,2.312,.181);
    box(f,wood,s*1.053,1.116,-.182,.33,2.214,.11);
    box(f,doorWood,s*.796,1.051,-.714,.074,2.105,1.18);
    block(f,s*1.061,-.211,.611,.577)
   }
  }
  for(let j=0;j<12;j++){
   let u=(j+.5)*2*R/12-R;
   let y=Y0+Math.sqrt(R*R-u*u);
   let t=main?Math.min(2.182,y):1.085;
   box(f,wood,u,(t+y)/2,-.17,2*R/12+.018,Math.max(.024,y-t),.135)
  }
  if(!main){
   screenPanel(f,0,1.703,-.078,1.91,1.303,false,red);
   box(f,stone,0,1.05,-.018,2.47,.123,.172);
   block(f,0,-.258,R*2,.55)
  }else screenPanel(f,0,2.452,-.079,1.287,.49,false,red);
  let above=group(brickwork,x,Y,front-1.312);
  woonBay(above,0,0,delta,2.913);
  box(above,wood,0,3.012,0,delta,.539,.155);
  for(let n=0;n<3;n++)box(above,wood,0,.134+n*.263,1.228,delta,.062,.089);
  for(let n=-3;n<=3;n++)box(above,wood,n*delta/7,.341,1.228,.048,.632,.053)
 }
 for(let s of D){
  box(brickwork,brick,w/2*s,h/2,0,.385,h,d);
  let q=group(brickwork,s*w/2,0,0,s*pi/2);
  outline(q,brick,[[-d/2-.1,h-.065],[d/2+.1,h-.065],[0,h+d*.335]],.397);
  block(g,s*w/2,0,.391,d);
  for(let j=0;j<=n;j++){
   let x=j*delta-w/2;
   rod(timber,wood,x,(h+Y)*.5,s*front,.151,h-Y,16);
   rod(timber,stone,x,Y+.031,s*front,.232,.101,16,.9);
   dou(timber,x,h-.084,s*front,.396,.229,old);
   gong(timber,x,h+.207,s*front,1.04,.212,.149);
   if(s===1){
    box(timber,wood,x,h+.25,0,.236,.275,d+1.341);
    for(let k of D)strut(timber,old,h+.353,k*front,d*.319,-k*front,.144,.216,x);
    box(timber,dark,x,h+d*.144,0,.225,d*.294,.23)
   }
  }
  box(timber,wood,0,h-.153,s*front,w,.348,.194)
 }
 box(brickwork,rock,0,Y-.119,0,w,.238,d);box(brickwork,pave,0,Y+.017,0,w,.052,d);
 box(brickwork,brick,0,h/2,-front,w,h,.372);block(g,0,-front,w,.383);
 plaque(timber,'香风花雨楼',0,h-.393,front+.392,2.538,.624);
 box(timber,stone,0,Y,front,w+.174,.132,.265);
 roofSystem(g,w/2+.683,front+1.288,h+.318,d*.341);
 bake(brickwork);bake(timber);return g
}
function wenDetails(g) {
 const stele=layer(g,'site','文殊殿前碑刻位置');
 for(let s of [8.041,9.574,10.971]){
  const p=group(stele,s,0,9.452);
  box(p,gray,0,.098,0,.814,.196,.352);
  box(p,gray,0,.212,0,.748,.086,.272);
  let H=s===9.574?1.932:1.601;
  outline(p,gray,[[-.318,.24],[.318,.24],[.318,H-.088],[.219,H],[.071,H+.052],[-.191,H+.039],[-.318,H-.09]],.178);
  block(g,s,9.452,.816,.354)
 }
 bake(stele);
 const frame=layer(g,'structure','文殊殿内额、由额与斜材');
 for(let s of D){
  let z=s*4.425;
  const elm=identify(group(frame),'wenlong','文殊殿 · 内额与斜材');
  box(elm,old,0,5.182,z,s>0?14.2:13.4,s>0?.75:.676,s>0?.53:.47);
  for(let j of D)box(elm,wood,(s>0?11.46:11.26)*j,5.18,z,s>0?8.87:9.177,.618,.448);
  for(let t of [-1,1]){
   let u=(s>0?7.06:6.697)*t;
   box(elm,wood,u,4.847,z,1.018,.204,.579);
   box(elm,old,u,4.688,z,.737,.181,.556)
  }
  for(let j of D){
   let a=group(elm,j*(s>0?7.06:6.697),0,z,-j*pi/2);
   if(s<0){
    strut(a,wood,5.411,.376,.824,4.246,.231,.216);
    strut(a,wood,5.407,-.235,.852,-3.868,.217,.211)
   }
  }
 }
 bake(frame);
 const art=layer(g,'wall','两山和后檐罗汉壁画范围');
 function field(x,z,angle,w){
  let q=group(art,x,.943,z,angle);
  box(q,mat(0x867e6d),0,.88,0,w,1.765,.051);
  for(let t of [0,1.736])box(q,wood,0,t,0,w,.081,.074);
  let nn=Math.max(2,Math.round(w/3.322));
  for(let j=0;j<nn;j++){
   let a=group(q,(j+.5-nn/2)*w/nn,0,.032);
   box(a,dark,-w/nn*.5,.868,0,.047,1.734,.051);
   for(let m=-2;m<=2;m++){
     const u=m*.541,v=1.004+.271*Math.cos(m*1.756);
     orb(a,ivory,u,v,.006,.136,.148,.009);
     orb(a,(j+m)%2?green:wood,u,v-.31,.003,.263,.218,.012);
     ring(a,ochre,u,v,.004,.214,.011)
   }
  }
 }
 for(let s of D){field(15.387*s,0,-s*pi/2,17.286);field(8.901*s,-8.509,0,12.624)}
 bake(art)
}

// Gate photograph shows a round-headed portal, two blind arches and two round windows.
function gateFront(q,index,width,h,dir){
 const exterior=dir>0, opening=1.594, north=Math.abs(index-2),side=exterior?1:-1;
 if(north===2){
  const r=.711, cy=2.582, g=group(q,0,cy,0);
  const half=width*.5;
  // Two solid rectangular masonry panels, with a circular opening cut through the slab.
  const shape=new T.Shape([[-half,-cy],[half,-cy],[half,h-cy],[-half,h-cy]].map(a=>new T.Vector2(...a)));
  let hole=new T.Path();hole.absarc(0,0,r,0,TAU,true);shape.holes.push(hole);
  const face=new T.ExtrudeGeometry(shape,{depth:.39,bevelEnabled:false,curveSegments:28});face.translate(0,0,-.195);node(g,face,brick);
  for(let s of D)ring(g,stone,0,0,s*.198,r+.026,.056,0,44);
  ring(g,wood,0,0,0,r-.047,.061,0,40);
  for(let k=-3;k<=3;k++){
   const t=k*.175,b=2*Math.sqrt((r-.055)**2-t*t);
   box(g,wood,t,0,0,.044,b,.073);box(g,wood,0,t,.004,b,.044,.07)
  }
 }else if(exterior){
  box(q,brick,0,h/2,0,width,h,.39);
  let r=1.026,y=2.241,pts=[[-r,0]];
  for(let j=0;j<=20;j++)pts.push([-r*Math.cos(pi*j/20),r*Math.sin(pi*j/20)]);
  pts.push([r,0]);outline(q,blush,pts,.024,0,y,.207);
  for(let j=0;j<20;j++){
   const a=(j+.5)*pi/20,b=r+.094;
   box(q,stone,b*Math.cos(a),y+b*Math.sin(a),.212,.191,pi*b/20-.008,.082).rotation.z=a
  }
  box(q,stone,0,y-.057,.214,2*r+.168,.113,.097)
 }else{
  box(q,red,0,.779,0,width,1.558,.166);
  box(q,red,0,h-.575,0,width,1.15,.195);
  for(let k=-8;k<=8;k++)box(q,red,k*(width-.28)/16,2.449,0,.085,2.086,.091);
  for(let y of [1.524,2.577,h-1.155])box(q,red,0,y,0,width,.114,.199)
 }
 if(exterior)box(q,rock,0,.26,.212,width,.524,.078);
 block(q,0,0,width,.391)
}
function tricolor(g,x,y,z,w){
 const p=group(g,x,y,z);
 box(p,patina,0,0,0,w,.21,.084);
 for(let side of D){
  box(p,ochre,0,.091*side,.046,w,.019,.024);
  box(p,faded,.37*w*side,0,.052,w*.146,.133,.016);
  for(let t of [-1,0,1])ring(p,ochre,.37*w*side+t*.117,0,.064,.033,.009,0,10)
 }
 box(p,faded,0,0,.05,w*.356,.13,.026);
 for(let t=-3;t<=3;t++)box(p,ochre,t*.172,0,.071,.077,.077,.014).rotation.z=pi/4
}
function sideSanctum(g,w,d,h,n=3){
 let p=layer(g,'structure','伽蓝殿檐下木构'),altar=layer(g,'altar','供台范围示意');
 const s=w/n;
 for(let i=0;i<n;i++){
  const x=(i-1)*s;
  tricolor(p,x,h-.202,d/2+.182,s-.247);
  for(let j=-1;j<=1;j++){
    let q=group(p,x+j*s*.304,h-.071,d*.5);
    q.scale.setScalar(.31);
    wenHeadSmall(q)
  }
 }
 bake(p);
 let a=group(altar,0,.016,-d*.306);
 box(a,brick,0,.334,0,w*.743,.661,1.436);
 box(a,old,0,.699,0,w*.762,.123,1.611);
 box(a,red,0,.379,.727,w*.716,.481,.081);
 for(let i=-4;i<=4;i++)box(a,ochre,i*.881,.372,.771,.036,.483,.041);
 block(g,0,-d*.306,w*.76,1.61,()=>altar.visible);
 bake(altar)
}
function wenHeadSmall(q){
 dou(q,0,0,0,.491,.278);
 gong(q,0,.382,.11,1.504,.218,.159,-pi/2,old);
 transverseGong(q,.69,.753,1.167);
 for(let s of D)gong(q,0,.842,0,1.896,.224,.169,s*pi/4);
 gong(q,0,1.065,.692,1.553,.182,.212,0,old)
}
function shrineTable(g,w,d){
 let p=layer(g,'altar','供台位置示意');
 const l=w*.38,z=-d*.245;
 box(p,red,0,.711,z,l,.247,1.013);
 box(p,old,0,.88,z,l+.158,.114,1.128);
 for(let s of D)for(let k of D)box(p,dark,s*.463*l,.329,z+k*.448,.166,.651,.164);
 block(g,0,z,l+.16,1.129,()=>p.visible);bake(p)
}
function additionalLattice(q,w,h){
 box(q,lime,0,.55,0,w,1.1,.218);
 box(q,red,0,1.107,0,w,.108,.242);
 box(q,red,0,(2.786+h)/2,0,w,h-2.786,.189);
 for(let s of D){
  let f=group(q,s*w*.223,1.977,0);
  screenPanel(f,0,.244,0,w*.441,1.103,false,red);
  screenPanel(f,0,-.582,0,w*.441,.538,true,red)
 }
 for(let s of D)box(q,red,s*w*.463,1.97,0,w*.076,1.792,.161);
}


// Mountain gate. The two painted fields face the visitor walking out to the west.
function gateInsert(g,p,frame,w,d,h){
 const bay=w/5,z=d*.5,open=1.347,top=3.61;
 const f=group(p,0,0,z);
 arch(f,brick,0,0,0,open,top-open,.347,h);
 box(f,red,0,3.253,-.208,2.752,.919,.126);
 box(f,wood,0,2.852,-.153,2.723,.212,.241);
 for(let x of [-.675,.675])rod(f,red,x,3.033,-.021,.062,.135,12).rotation.x=pi/2;
 box(f,red,0,.107,-.147,2.662,.214,.232);
 for(let s of D){
   let a=group(f,s*1.154,0,-.178,pi*.5*s);
   box(a,red,0,1.397,0,.218,2.795,.202);
   for(let k=0;k<5;k++)box(a,doorWood,(k+.5)*.23,1.428,.021,.225,2.592,.104);
   for(let level of [.246,.986,1.724,2.487]){
    box(a,wood,.575,level,.108,1.154,.112,.074);
    for(let j=0;j<5;j++)orb(a,iron,(j+.55)*.225,level,-.035,.026,.026,.022,8)
   }
   rod(a,iron,.992,1.423,-.052,.098,.052,14).rotation.x=pi/2;
   ring(a,iron,.993,1.343,-.095,.086,.012,0,18);
   block(g,1.144*s,z-.719,.21,1.393);
   const midX=bay*s;
   box(f,lime,midX,2.529,-.278,3.343,3.146,.143);
   for(let t of D){
    box(f,soot,midX+t*1.621,2.497,-.364,.092,3.038,.072);
    box(f,soot,midX,2.497+t*1.478,-.364,3.302,.086,.072)
   }
   box(f,brick,midX,.498,-.238,3.547,.996,.246);
   box(p,lime,bay*1.5*s,2.163,0,.195,4.343,d-.31);
   box(p,brick,bay*1.5*s,.48,0,.216,.96,d-.303);
   block(g,bay*1.5*s,0,.211,d)
 }
 // Painted wood grain, a graphic interpretation of the pattern on the rafters and ties.
 const swirls=canvasTex(1024,256,(c,W,H)=>{
   c.fillStyle='#c89760';c.fillRect(0,0,W,H);
   for(let j=-5;j<40;j++){
    c.beginPath();
    for(let x=0;x<=W;x+=2){
     const u=x*TAU/W,v=j/3;
     const y=j*7.9+6*Math.sin(3*u+.5*v)+6*Math.sin(6*u+Math.sin(v))+
         19*Math.exp(-1.7*(u-3.8)**2)*Math.sin((u-3.8)*2+v*.7);
     if(!x)c.moveTo(x,y);else c.lineTo(x,y)
    }
    c.lineWidth=2.2+.9*Math.sin(j);c.strokeStyle=j%4===1?'#e5b772':'#984930';c.stroke()
   }
   for(const [u,v] of [[.17,.71],[.62,.4],[.87,.81]]){
    for(let j=4;j>=1;j--){
     c.fillStyle=j%2?'#b46745':'#dca66d';c.beginPath();c.ellipse(u*W,v*H,11.4*j,4.65*j,-.132,0,TAU);c.fill()
    }
   }
 });
 const stain=mat(0xffffff,{map:swirls,vertexColors:true});stain.name='山门木纹彩绘示意';stain.userData={tiles:[2.657,.611],grain:true};
 const beamGroup=identify(group(frame),'gatebeam');
 for(let s of D){
  const b=box(beamGroup,stain,s*bay*.5,4.418,0,d-.114,.434,.366);b.rotation.y=pi/2;
  box(beamGroup,stain,0,4.129,(z-.265)*s,10.395,.291,.263);
  box(beamGroup,stain,0,4.498,(z-.275)*s,10.359,.406,.27);
  rod(beamGroup,stain,0,5.666,2.362*s,.139,10.488,20).rotation.z=pi*.5;
  for(let i=0;i<71;i++){
   let x=(i-35)*.145;
   beam(beamGroup,dark,[x,4.596,3.95*s],[x,6.593,0],.041,0,7)
  }
 }
 rod(beamGroup,stain,0,6.453,0,.16,10.47,20).rotation.z=pi/2;
}

;
// grounds
'use strict';
const MID=2.16,LOW=-1.8;
function arch(g,m,x,y,z,r,h,thick,top){
 let pts=[[-r,top],[-r,h]];
 for(let k=1;k<24;k++)pts.push([-r*Math.cos(pi*k/24),h+r*Math.sin(pi*k/24)]);
 pts.push([r,h],[r,top]);
 outline(g,m,pts,thick,x,y,z);
 for(let i=0;i<17;i++){
  let a=(i+.5)*pi/17;
  let q=box(g,stone,x+Math.cos(a)*(r+.074),y+h+Math.sin(a)*(r+.074),z+thick/2+.015,.171,pi*(r+.064)/17-.009,.077);
  q.rotation.z=a
 }
}
function balustrade(g,x,z,w,angle,h,low=false){
 let q=group(g,x,h,z,angle);
 box(q,brick,0,.173,0,w,.346,.431);
 box(q,stone,0,.88,0,w,.135,.505);
 let n=Math.round(w/.465);
 for(let i=0;i<n;i++){
  let x=(i+.5-n*.5)*w/n;
  box(q,brick,x,.58,0,w/n*.39,.514,.263);
  box(q,brick,x,.58,0,w/n,.177,.263)
 }
 for(let s of D)box(q,stone,s*(w/2-.146),.41,0,.29,.89,.462);
}
function grounds(){
 const g=layer(sceneRoot,'site','三重院落与阶道');
 box(g,grass,0,-4.11,18,101,4.47,168);
 box(g,earth,0,-.922,57.91,94,1.84,45.82);
 box(g,grass,0,1.036,17.52,94,2.205,35.08);
 box(g,rock,0,1.012,34.844,94,2.186,.439);
 box(g,pave,0,2.119,34.288,93.96,.077,1.598);
 box(g,earth,0,7.416,-19.79,90,11.127,39.625);
 box(g,rock,0,7.581,.017,89.96,10.841,.46);
 box(g,pave,0,12.93,-.18,89.933,.135,1.06);
 for(let s of D){
  balustrade(g,24.042*s,.175,41.37,0,13);block(g,24.042*s,.175,41.37,.5);
  balustrade(g,24.68*s,34.846,42.99,0,MID);
  box(g,brick,24.337*s,2.463,8.231,44.91,.665,5.272);
  box(g,rock,24.337*s,6.508,3.369,44.91,8.812,6.366);
 }
 for(let i=0;i<11;i++){
  const d=4.068/11,y=MID*(11-i)/11,z=35+d*(i+.5);
  box(g,stone,0,y-.13,z,5.14,.26,d+.007);terrace(g,0,z,5.136,d,y);
 }
 for(let s of D)strut(g,stone,MID-.02,35,-MID,4.068,.454,.293,s*2.75);
 const r=1.565,L=11.736,dt=L/37;
 for(let i=0;i<37;i++){
  let high=MID+(13-MID)*(37-i)/37,z=dt*(i+.5);
  box(g,stone,0,(MID+high)/2,z,3.2,high-MID,dt+.009);
  terrace(g,0,z,3.167,dt+.001,high)
 }
 for(let s of D){
  strut(g,brick,13,.11,MID-13,L,.35,.383,s*1.665);
  strut(g,old,13.707,0,MID-13,L,.095,.107,s*1.5);
  for(let i=0;i<12;i++)box(g,old,s*1.5,MID+.412+i*.91,L*(1-i/12),.068,.94,.07);
  block(g,s*1.712,5.94,.397,11.86);
 }
 // Recessed round-headed openings in the second court.
 let a=identify(group(g,0,MID,10.59),'vault');
 for(let s of D){
  for(let j=0;j<9;j++){
   let x=(j+1)*4.094*s,hh=4.679;
   let side=x-2.047*s;
   box(a,brick,side,hh/2,0,1.126,hh,.629);
   arch(a,brick,x,0,0,1.484,2.54,.626,hh);
   box(a,brick,x,hh-.218,-1.967,4.1,.413,3.99);
   box(a,brick,side,hh/2,-2.1,.314,hh,3.8);
   box(a,pave,x,.014,-1.975,4.09,.061,4.33);
   block(a,side,-1.86,.744,4.375);
   let entry=j===2||j===5||j===8;
   if(!entry){
    box(a,brick,x,.797,-.107,3.122,1.616,.341);
    box(a,stone,x,1.584,-.089,3.145,.085,.388);
    block(a,x,.024,3.01,.43)
   }else{
    for(let v of D)box(a,red,x+v*1.137,.963,-.082,.64,1.875,.146);
   }
   for(let i=-3;i<=3;i++){
    if(entry&&Math.abs(i)<2)continue;
    let v=2.54+Math.sqrt(Math.max(0,2.166-(i*.417)**2)),bt=entry?0:1.525;
    box(a,red,x+i*.417,(bt+v)/2,-.08,.073,v-bt,.114)
   }
   for(let i=0;i<6;i++){
    let y=1.884+i*.361;
    let w=2*Math.sqrt(Math.max(0,2.2-Math.max(0,y-2.54)**2));
    box(a,red,x,y,-.076,w,.065,.096);
   }
  }
  for(let n=0;n<3;n++)box(a,n===2?tile:brick,s*19.56,4.668+n*.104,-.096,39.18,.113,.785+.363*n)
 }
 for(let s of D)block(a,s*20.37,-4.12,37.2,.52);
 // Keep the uphill stair open above the arched entry.
 arch(a,brick,0,0,0,1.565,2.52,.614,4.72);
 for(let s of D)box(a,red,s*1.284,1.438,-.506,.153,2.75,1.462);
 for(let j=0;j<217;j++)rod(a,roll,(-108+j)*.354,5.017,-.06,.09,1.49,6).rotation.x=pi/2;
 // Main walks, three courts.
 box(g,pave,0,-.048,61,4.382,.103,44);
 box(g,pave,0,-.041,52,48,.104,3.299);
 box(g,pave,0,MID-.046,22.92,3.719,.09,23.55);
 box(g,pave,1.73,MID-.056,22,85,.115,3.245);
 box(g,pave,26.197,-.04,55.495,3.16,.105,37.473);
 box(g,pave,24.688,-.044,54.683,23.123,.096,2.218);
 box(g,pave,10.821,-.044,70.524,46.798,.096,1.218);
 box(g,pave,0,MID-.05,12.644,85,.093,3.676);
 box(g,pave,0,12.948,-5.362,4.552,.106,10.63);
 box(g,pave,0,12.952,-8.229,73,.096,2.562);
 for(let s of D){
  box(g,pave,20.5*s,12.95,-21.589,2.167,.093,24.86);
  if(s>0)box(g,pave,0,12.95,-34.744,43,.093,2.213);
  box(g,grass,s*9.716,-.059,44.903,13.745,.126,10.017);
  box(g,grass,s*9.627,-.053,59.995,13.655,.127,11.587);
  for(let z of [45.024,59.966])for(let k of D){
   box(g,stone,9.763*s,.047,z+5.03*k,13.77,.125,.126);
   box(g,stone,9.763*s+6.83*k,.047,z,.13,.13,10.07)
  }
 }
 // Perimeter brickwork and gate return.
 function wall(x,z,l,h,a,b,dim=.397){
  let q=group(g,x,b,z,a);
  box(q,brick,0,h/2,0,l,h,dim);box(q,tile,0,h+.07,0,l,.153,dim+.233);box(q,roll,0,h+.196,0,l,.113,dim+.056);block(q,0,0,l,dim)
 }
 for(let s of D){
  wall(46.81*s,17.3,35.72,2.156,pi/2,MID);
  wall(46.84*s,57.994,45.91,2.3,pi/2,0);
  wall(44.8*s,-19.802,39.63,1.933,pi/2,13);
  wall(27.5*s,80.412,39.119,2.812,0,0);
  wall(28.39*s,78.26,39.54,2.31,0,0);
 }
 wall(0,-39.43,89.41,2.276,0,13);
 for(let i=0;i<10;i++){
  let z=80.804+.381*(i+.5),y=-i*.18;
  terrace(g,0,z,4.251,.388,y);box(g,stone,0,y-.225,z,4.252,.449,.389);
 }
 for(let s of D)strut(g,stone,.037,80.802,-1.81,3.81,.335,.277,s*2.232);
 box(g,pave,0,LOW-.071,92.431,28,.131,18.216);
 for(let s of D){
  box(g,rock,24.001*s,-.918,80.884,42.946,1.791,.497);
  box(g,stone,24.001*s,-.063,80.927,42.943,.117,.592);
  balustrade(g,13.883*s,92.908,16.574,pi/2,LOW,true);
  box(g,brick,13.951*s,LOW-.323,92.876,.522,.684,16.511)
 }
 balustrade(g,0,100.358,27.301,0,LOW,true);
 let screen=identify(group(g,0,LOW,95.67),'screenwall');
 box(screen,brick,0,1.763,0,9.65,3.52,.697);
 box(screen,rock,0,.453,0,10.003,.917,.897);
 box(screen,blush,0,2.087,.344,8.749,1.941,.073);
 box(screen,roll,0,3.527,0,10.053,.17,.935);box(screen,tile,0,3.649,0,10.384,.121,1.055);
 labelText(screen,'佛',1.287,2.107,.391,1.172,1.271,'front','#f7efd7');
 labelText(screen,'光',0,2.107,.391,1.172,1.271,'front','#f7efd7');
 labelText(screen,'寺',-1.287,2.107,.391,1.172,1.271,'front','#f7efd7');
 block(g,0,95.67,10,.967);bake(g)
}
const annexes=[
 ['山门',0,0,76.7,0,17.59,8.19,5,4.67],
 ['伽蓝殿',19.95,0,65.56,-pi/2,11.841,6.82,3,3.986],
 ['北厢房',-17.36,MID,22,pi/2,20.97,6.53,7,3.73],
 ['南厢房',17.36,MID,22,-pi/2,20.97,6.53,7,3.73],
 ['香风花雨楼',-40.28,MID,22,pi/2,20.96,8.817,5,6.93],
 ['万善堂',-36.14,13,-16.51,pi/2,16.8,7.56,5,3.801],
 ['关帝殿',34.26,13,-16.58,-pi/2,15.88,7.18,5,3.771],
 ['森会祗园门',39.034,MID,22,-pi/2,21.19,6.635,5,3.61],
 ['前院南侧长房',35.71,0,55.498,-pi/2,34.93,6.184,9,3.544],
 ['山门北侧配房',-15.865,0,74.796,pi,10.81,4.786,3,3.184],
 ['山门南侧配房',14.711,0,74.928,pi,8.512,4.753,3,3.165],
 ['南院横房',25.181,0,41.098,0,9.974,5.456,3,3.32]
];
function annex(spec){
 if(spec[0]==='香风花雨楼')return towerLoft(spec);
 let [title,x,y,z,angle,w,d,n,h]=spec,gate=title==='山门',galan=title==='伽蓝殿',two=h>6,b=gate?.014:galan?.866:title==='关帝殿'?.52:.312;
 let g=group(sceneRoot,x,y+b,z,angle,title),root=layer(g,'structure',title+' · 柱梁'),p=layer(g,'wall','围护');
 const through=['北厢房','南厢房','森会祗园门'].includes(title);
 let step=w/n;
 if(!gate)stoneBase(g,w+1.011,d+1.05,b,2.717,galan?5:title==='关帝殿'?3:1);
 roofSystem(g,w/2+.846,d/2+1.301,h+.372,d*.341);
 if(two){
  let o=group(g);roofSystem(o,w/2+1.321,d/2+1.58,3.46,1.577);
  box(root,wood,0,3.449,0,w,.156,d);
 }
 const lower=two?3.141:h;
 for(let s of D){
  let q=group(p,w/2*s,0,0,s*pi/2);
  box(q,brick,0,h/2,0,d+.394,h,.392);
  outline(q,brick,[[-d/2-.1,h-.06],[d/2+.1,h-.06],[0,h+d*.323]],.387);
  block(g,w/2*s,0,.397,d);
  for(let i=0;i<=n;i++){
   let x=-w/2+step*i;
   rod(root,red,x,h*.5,d/2*s,gate?.255:.182,h,12,.948);
   box(root,stone,x,.084,d/2*s,.541,.168,.542);block(g,x,d/2*s,.35,.35);
   dou(root,x,h-.11,d/2*s,.445,.327);
   gong(root,x,h+.31,d/2*s,1.04,.244,.161);
   if(s<0)box(root,wood,x,h+.308,0,.23,.297,d+1.173);
   if(s<0){
    box(root,old,x,h+1.028,0,.22,1.136,.199);
    for(let dir of D)strut(root,wood,h+.267,d/2*dir,d*.322,-dir*d/2,.17,.21,x)
   }
  }
  box(root,red,0,h-.225,s*d/2,w,.448,.259);
  box(root,old,0,h+.353,s*(d/2+.536),w+.683,.216,.222)
 }
 for(let i=0;i<n;i++){
  let local=(i-(n-1)/2)*step,mid=i===(n-1)/2;
  for(let s of D){
   if(s===-1&&!gate)continue;
   let q=group(p,local,0,s*d/2);
   if(mid){
    let gap=gate?2.694:galan?1.827:1.94;
    if(!gate||s<0)box(q,red,0,lower-.547,0,step,1.081,.312);
    for(let v of D){
     box(q,gate&&s===1?brick:red,v*(step+gap)/4,lower*.5,0,(step-gap)/2,lower,.303);
     if(!gate)box(q,doorWood,v*(gap/2-.06),(lower-1.056)/2,-.446,.124,lower-1.087,.91);
     block(q,v*(step+gap)/4,0,(step-gap)/2,.329)
    }
   }else{
    block(q,0,0,step,.327);
    if(gate)gateFront(q,i,step,h,s);
    else if(galan){
     latticeWindow(q,0,0,step,1.338,3.129,15,red);
     box(q,red,0,3.691,0,step,.61,.219)
    }else if(title==='南厢房'||title==='北厢房'||title==='关帝殿'||title==='万善堂')additionalLattice(q,step,lower);
    else{
     box(q,lime,0,.52,0,step,1.04,.21);box(q,red,0,1.026,0,step,.109,.238);
     box(q,ivory,0,1.863,0,step-.48,1.68,.035);
     for(let j=0;j<12;j++)box(q,wood,(j-5.5)*(step-.359)/11,1.941,0,.053,1.827,.104);
     for(let j of [1.296,1.673,2.277,2.621,2.835])box(q,red,0,j,0,step,.071,.093);
     box(q,red,0,(2.83+lower)/2,0,step,lower-2.83,.123)
    }
   }
  }
 }
 if(!gate){
  if(through){
   const gap=1.995;
   for(const side of D){
    const span=(w-gap)/2,xx=side*(span+gap)/2;
    box(p,brick,xx,h*.5,-d/2,span,h,.347);
    box(p,lime,xx,h*.43,-d/2+.189,span-.08,h*.749,.059);
    block(g,xx,-d/2,span,.387);
    box(p,red,gap*.501*side,1.387,-d/2,.118,2.775,.443)
   }
   box(p,red,0,(h+2.615)/2,-d/2,gap,h-2.615,.391);
   box(p,dark,0,2.701,-d/2,gap+.49,.144,.462);
   box(p,wood,0,.04,-d/2,gap,.08,.483);
   box(p,pave,0,-.209,-d/2-.698,2.686,.21,.384);
   terrace(g,0,-d/2-.698,2.686,.384,-.113)
  }else{
   box(p,brick,0,h*.5,-d/2,w,h,.347);
   box(p,lime,0,h*.39,-d/2+.189,w-.2,h*.679,.058);
   block(g,0,-d/2,w,.387)
  }
 }else {
  box(p,pave,0,-.018,0,w,.059,d);
  gateInsert(g,p,root,w,d,h);
  plaque(root,'大佛光寺',0,4.116,d*.5+.276,2.56,.832,true);
  let back=group(root,0,0,-d/2,pi);
  plaque(back,'佛光寺',0,4.017,.251,2.498,.701);
  for(let i=-2;i<=2;i++)tricolor(back,i*step,h-.105,.182,step-.264)
 }
 if(two)for(let i=0;i<n;i++){
  let q=group(p,step*(i-(n-1)/2),3.42,d/2);
  latticeWindow(q,0,0,step,.715,2.677,13,lime)
 }
 if(!gate){
  for(let s of D){
   box(root,wood,0,h+.089,s*d*.463,w+.234,.257,.26);
   rod(root,old,0,h+d*.149,s*d*.27,.093,w+.438,10).rotation.z=pi/2;
   box(p,stone,s*(w*.5-.212),.102,0,.097,.206,d-.31);
   box(p,lime,s*(w*.5-.206),h*.421,0,.043,h*.736,d-.416)
  }
  rod(root,dark,0,h+d*.28,0,.112,w+.414,10).rotation.z=pi/2
 }
 if(galan)sideSanctum(g,w,d,h,n);
 if(['关帝殿','万善堂'].includes(title))shrineTable(g,w,d);
 bake(root);bake(p);return g
}


;
// stone
'use strict';
const gray=surface('青砂石',0xb8b1a1,'plaster',.67,.88,.058),yellowStone=surface('塔砖',0xd1be9d,'brick',1.67,1.16,.053);
function plinth(g,m,y,h,r,n=8,top=1){
 let o=rod(g,m,0,y+h/2,0,r,h,n,top);
 if(n===6||n===8){
  o.geometry=geom('facet'+n+'_'+top,()=>{
   const q=new T.CylinderGeometry(top,1,1,n).toNonIndexed();
   q.computeVertexNormals();q.type='CylinderGeometry';return q
  })
 }
 o.rotation.y=pi/n;return o
}
function lotus(g,m,y,r,n,size){
 for(let i=0;i<n;i++){
  let a=group(g,0,y,0,i*TAU/n);
  orb(a,m,0,0,r,.11*size,.067*size,.06*size,10).rotation.x=-.46;
  for(let s of D)orb(a,stone,.036*size*s,.012*size,r+.017*size,.024*size,.061*size,.039*size,7).rotation.x=-.36
 }
}
// Visible contours on site126–133 and the full-height photograph site26.
// Dimensions of the relief and disposition of the faces are approximate.
// No procedural letterforms, putative dates or copied lines of text here.
function upperStone(g,p,b,Y,k){
 const face=Math.cos(pi/8);
 function trim(y,h,r,top=1,n=8){return plinth(p,gray,y,h,r,n,top)}
 function strand(a,pts,r=.003,sections=10,sides=5){
  const curve=new T.CatmullRomCurve3(pts.map(q=>vec(...q)));
  return node(a,new T.TubeGeometry(curve,sections,r,sides,false),gray)
 }
 function pellet(a,x,y,z,s,t=s,l=s){
  return orb(a,gray,x,y,z,s,t,l,7)
 }
 // The two rows of overlapping upturned petals have an individual midrib.
 function petal(a,y,r,w,h,rise,tilt){
  const shell=(s,t)=>{
   let t0=(s-.5)*2,leaf=Math.max(.01,Math.sin(pi*(.041+t*.945)))**.675;
   return [t0*w*leaf,y+h*t,r+rise*t+tilt*leaf*(1-.77*t0*t0)]
  };
  grid(a,gray,7,8,shell);
  strand(a,[shell(.5,.14),shell(.5,.52),shell(.5,.96)],.0024,7);
  for(let j of [.032,.968])strand(a,[shell(j,.035),shell(j,.27),shell(j,.55),shell(j,.835),shell(j,.98)],.0038,9)
 }
 trim(.004,.076,.488,1);
 trim(.079,.044,.479,.976);
 trim(.122,.177,.436);
 trim(.298,.026,.463);
 trim(.324,.034,.458,.933);
 trim(.357,.022,.429,.893);
 trim(.378,.021,.387,.883);
 trim(.398,.048,.316,1,12);
 trim(.444,.159,.282,1,8);
 trim(.603,.046,.313,1.077,16);
 trim(.648,.054,.334,1.069,16);
 trim(.701,.088,.358,1.047,22);
 trim(.789,.043,.374,1,22);
 trim(.831,.031,.377,.944,22);
 for(let i=0;i<8;i++){
  let a=group(p,0,.123,0,i*pi/4);
  // A shallow, scalloped frame to the stone base.
  const d=.436*face;
  for(let sign of D){
   box(a,gray,sign*.156,.089,d+.005,.047,.178,.037);
   box(a,gray,sign*.069,.008,d+.004,.146,.016,.031);
   strand(a,[[.139*sign,.013,d+.023],[.15*sign,.069,d+.025],[.131*sign,.115,d+.025],[.107*sign,.117,d+.024],[.088*sign,.143,d+.025],[.047*sign,.147,d+.024],[.031*sign,.16,d+.023],[0,.166,d+.023]],.0098,15);
   let animal=group(a,sign*.059,.057,d+.002,sign*.13);
   pellet(animal,0,.003,.006,.052,.029,.015);
   pellet(animal,-sign*.033,.035,.011,.02,.022,.015);
   pellet(animal,-sign*.049,.029,.018,.013,.01,.009);
   for(let t of D)pellet(animal,.023*t,-.019,.007,.008,.019,.008).rotation.z=t*.31;
   strand(animal,[[.035*sign,.008,0],[.057*sign,.039,0],[.049*sign,.058,0],[.041*sign,.056,.004]],.005,6)
  }
  for(let j=-2;j<=2;j++)pellet(a,j*.064,.217,d+.015,.032,.015,.011).rotation.z=.36;
  // Seated supporting animals, modelled as stone volumes only.
  let lion=group(p,0,.447,0,(i+.5)*pi/4);
  pellet(lion,0,.064,.26,.086,.082,.071);
  pellet(lion,0,.077,.305,.062,.064,.052);
  pellet(lion,0,.118,.311,.063,.064,.046);
  pellet(lion,0,.111,.348,.042,.024,.021);
  pellet(lion,0,.117,.365,.014,.012,.009);
  for(let s of D){
   pellet(lion,s*.049,.145,.323,.017,.017,.021);
   pellet(lion,s*.023,.129,.354,.011,.009,.007);
   pellet(lion,s*.057,.043,.322,.02,.052,.018).rotation.x=-.59;
   pellet(lion,s*.058,.013,.352,.022,.014,.023);
   for(let j=-1;j<=1;j++)pellet(lion,s*.058+j*.009,.01,.369,.005,.006,.007)
  }
 }
 for(let j=0;j<16;j++){
  petal(group(p,0,0,0,(j+.5)*TAU/16),.628,.314,.076,.208,.058,.041);
  petal(group(p,0,0,0,j*TAU/16),.641,.318,.073,.163,.072,.051)
 }
 // A flat-faced shaft carries the canopy. The hanging chains follow
 // each octagonal face and retain dimensional relief when side-lit.
 trim(Y,k-Y,b);trim(k-.015,.041,b+.033,1.115);trim(k+.025,.029,.335,1.086);
 trim(k+.053,.214,.364,.926);trim(k+.267,.026,.338,.94);
 trim(k+.292,.035,.318,.786);
 for(let i=0;i<8;i++){
   const a=group(p,0,k,0,i*pi/4);
   function swag(t,w,top,drop,offset=.006){
    const x=(t-.5)*w*2,y=top-drop*(1-Math.pow(t*2-1,2));
    return [x,y,(.364-.027*(y-.053)/.214)*face+offset]
   }
   for(const [w,top,h,r] of [[.121,.261,.081,.0059],[.126,.25,.092,.0043],[.121,.216,.093,.0038],[.124,.198,.111,.0036],[.117,.157,.096,.0031]]){
    strand(a,Array.from({length:9},(_,j)=>swag(j/8,w,top,h)),r,15)
   }
   for(let j=0;j<15;j++)pellet(a,...swag((j+.5)/15,.122,.255,.097,.011),.0076,.0085,.0059);
   for(let j=-4;j<=4;j++){
    const x=j*.026,y=.221+.034*(j/4)**2;
    pellet(a,x,y,.325,.012,.023,.008).rotation.z=-.07*j
   }
   const corner=group(p,0,k,0,(i+.5)*pi/4);
   pellet(corner,0,.224,.348,.023,.022,.017);
   for(let j=-1;j<=1;j++)strand(corner,[[.003*j,.223,.354],[.01*j,.156,.357],[.015*j,.085,.367],[.017*j,.046,.365]],j?.0048:.0061,7)
 }
 // Octagonal upper block with small framed niches. The top is flat.
 const y=k+.318,r=.181;
 trim(y,.419,r,.978);
 for(let i=0;i<8;i++){
  let a=group(p,0,y,0,i*pi/4),d=r*face;
  let edge=[[-.064,.144],[-.064,.302],[0,.339],[.064,.302],[.064,.144]];
  strand(a,edge.map(([x,h])=>[x,h,d+.003]),.0043,13);
  box(a,gray,0,.144,d+.005,.135,.016,.014);
  box(a,gray,0,.162,d+.007,.098,.012,.014);
  pellet(a,0,.191,d+.007,.047,.019,.014);
  pellet(a,0,.218,d+.007,.029,.036,.015);
  pellet(a,0,.266,d+.008,.018,.022,.015);
  pellet(a,0,.289,d+.005,.011,.009,.01)
 }
}

function pillarStone(early){
 let x=early?0:2,z=early?-4.376:53.8;
 let g=group(sceneRoot,x,early?13:0,z,0,early?'大中十一年经幢':'乾符四年经幢'),p=group(g);layers.site.push(g);
 const b=early?.252:.313,Y=early?.861:1.057,k=early?2.273:2.957;
 if(early)upperStone(g,p,b,Y,k);
 else{
 for(const [v,h,r,n] of [[.08,.09,.448,8],[.17,.182,.421,8],[.35,.065,.43,8],[.415,.054,.353,8],[.469,.144,.307,early?6:8],[.613,.07,.348,8],[.683,.164,.316,20],[.814,.046,.409,20]]){
  plinth(p,gray,v,h,r,n,v===.683?1.25:1)
 }
 for(let i=0;i<8;i++){
  let a=group(p,0,.212,0,i*pi/4);
  for(let s=-1;s<2;s++)orb(a,gray,s*.055,.036,.392,.048,.061,.019,7)
 }
 lotus(p,gray,.765,.339,13,.966);
 if(!early){plinth(p,gray,.856,.143,.325,16);plinth(p,gray,.993,.065,.358,16);lotus(p,gray,.918,.319,11,.93)}
 plinth(p,gray,Y,k-Y,b);
 plinth(p,gray,k,.071,b+.106,8);plinth(p,gray,k+.07,.196,b+.113,8,.925);
 for(let i=0;i<8;i++){
  let a=group(p,0,k+.24,0,i*pi/4);
  let ds=(b+.112)*.929;
  for(let r of [.113,.076])for(let j=0;j<8;j++){
   const pt=t=>[r*Math.cos(t*pi/8),-r*Math.sin(t*pi/8),ds];
   beam(a,gray,pt(j),pt(j+1),.009,0,6)
  }
  orb(a,gray,0,-.063,ds,.028,.041,.019);
  rod(a,gray,(b+.112)*.357,-.121,ds-.019,.017,.209,8);
 }
 plinth(p,gray,k+.266,.051,b+.116,8);
 plinth(p,gray,k+.309,.343,b*.675);
 for(let i=0;i<8;i++){
  let a=group(p,0,k+.466,0,i*pi/4);
  orb(a,gray,0,0,b*.623,.057,.099,.009);
  orb(a,stone,0,-.025,b*.625,.039,.048,.024);orb(a,stone,0,.028,b*.631,.023,.026,.023)
 }
 plinth(p,gray,k+.65,.084,b*.783,16,1.17);
 lotus(p,gray,k+.717,b*.671,9,.53);
 if(!early){
  plinth(p,gray,3.708,.132,.416,8,.54);
  plinth(p,gray,3.838,.403,.167,8,.862);
  plinth(p,gray,4.234,.16,.098,14,1.88);
  lotus(p,gray,4.382,.165,10,.531);
  plinth(p,gray,4.408,.074,.142,14,.805);
  orb(p,gray,0,4.619,0,.148,.177,.148,16);
  plinth(p,gray,4.699,.2,.123,14,.085)
 }
 }
 let ink=layer(g,'inscriptions','幢文摘读 · 示意位置');
 let a=group(ink,0,0,0,0);
 if(early&&tourLight.loaded){
  ink.userData.reading='site129x';
  let tile=identify(layer(g,'inscriptions','经幢 · 实拍局部近似配准'),'columnink');
  tile.userData.print='site129x';
  const material=mat(0xfff9e9,{map:tourLight.scans.epigraph,roughness:.92});
  material.name='实拍局部 · 大中经幢';
  const q=grid(tile,material,6,8,(s,t)=>[(s-.5)*.1885,1.659+(t-.5)*.668,b*Math.cos(pi/8)+.001],
    (s,t)=>[.233+s*(.396-.014*t),.009+.981*t]);
  q.receiveShadow=true;
 }
 if(early)labelText(a,['大中十一年','女弟子寧公遇'],0,1.733,b*Math.cos(pi/8)+.0015,.112,.355,'front','#483c30');
 else labelText(a,'乾符四年',0,1.91,b*Math.cos(pi/8)+.0015,.055,.251,'front','#483c30');
 shade(p,0,0,0,2.225,2.225);block(g,0,0,.755,.756);bake(p);bake(ink,false)
}
function pagoda(){
 let g=group(sceneRoot,31.72,13,-29.87,0,'祖师塔');layers.site.push(g);
 for(let i=0;i<6;i++)plinth(g,stone,i*.065,.066,1.657-.039*i,6);
 plinth(g,yellowStone,.39,.235,1.36,6);
 plinth(g,stone,.626,.065,1.455,6);
 const R=1.272,b=R*.866;
 for(let i=0;i<6;i++){
  let q=group(g,0,0,0,i*pi/3);
  if(i!==0)box(q,lime,0,1.467,b-.083,R,1.59,.214);
  else {
   for(let s of D)box(q,lime,.506*s,1.466,b-.111,.273,1.56,.221);
   arch(q,lime,0,.67,b-.111,.37,.793,.22,1.586);
   for(let j=-4;j<=4;j++)rod(q,iron,j*.08,1.02,b-.16,.008,1.166,6);
   for(let s of D){
    let p=group(q,s*.188,.71,.438);
    orb(p,old,0,.081,.05,.149,.097,.136);
    rod(p,old,0,.205,.012,.135,.213,8,.727);
    orb(p,old,0,.377,.017,.072,.096,.086);
    orb(p,wood,0,.445,-.001,.078,.055,.063)
   }
   for(let s of D)for(let j=0;j<8;j++){
    let pt=t=>[s*.461*(1-(t/8)**1.87),1.398+.765*t/8,b+.011];
    beam(q,stone,pt(j),pt(j+1),.026)
   }
  }
  for(let j=0;j<9;j++){
   box(q,stone,(j-4)*.14,2.244,b,.089,.111,.238)
  }
  box(q,stone,0,3.683,.535,.718,1.131,.37);
  rod(q,stone,.344,3.745,.578,.071,1.204,10);
  for(let y of [3.294,3.489,3.904,4.131])rod(q,stone,.344,y,.578,.092,.07,8,.86);
  if(i===0){
   for(let s of D)box(q,gray,s*.143,3.83,.731,.018,.424,.027);
   for(let j=0;j<10;j++){
    let p=t=>[.143*Math.sin(t*pi/10),4.032+.165*Math.cos(t*pi/10),.733];
    beam(q,gray,p(j-5),p(j-4),.012)
   }
  }else for(let j=-2;j<=2;j++)box(q,gray,j*.056,3.862,.731,.034,.35,.033)
 }
 function cap(base,r,step){
  for(let j=0;j<5;j++){
   let R=r+step*j;
   plinth(g,j===1?yellowStone:stone,base+j*.063,.068,R,6,1.028);
   for(let i=0;i<6;i++){
    let q=group(g,0,base+.025+j*.062,0,i*pi/3);
    let n=Math.ceil(R/.135);
    for(let k=0;k<n;k++){
     box(q,stone,((k+.5)/n-.5)*R,0,R*.87,.073,.058,.093)
    }
   }
  }
  plinth(g,stone,base+.318,.08,r+step*5.6,6,.99)
 }
 cap(2.289,1.34,.046);plinth(g,yellowStone,2.68,.31,.989,6,.936);
 cap(2.974,.952,.031);
 cap(4.216,.816,.03);
 plinth(g,stone,4.61,.187,.371,8,1.24);lotus(g,stone,4.772,.433,16,1.171);
 plinth(g,stone,4.802,.134,.467,14,.855);
 orb(g,stone,0,5.073,0,.315,.281,.315,16);
 plinth(g,stone,5.282,.076,.22,14,.742);
 plinth(g,gray,5.359,.182,.19,8,.369);orb(g,gray,0,5.538,0,.042,.062,.042);
 shade(g,0,0,0,5.617,5.617);block(g,0,0,2.766,2.56);bake(g)
}


function mingPillar(){
 const g=group(sceneRoot,35.181,13,-29.816,0,'明正统经幢 · 示意');layers.site.push(g);
 const p=group(g,0,.558,0);
 box(g,rock,.662,.263,-.36,3.034,.569,2.633);box(g,stone,.586,.516,-.34,3.206,.084,2.728);
 block(g,.662,-.36,3.097,2.691);
 for(let [y,h,r,top] of [
 [0,.112,.583,1],[.111,.078,.537,.922],[.189,.102,.476,1],[.29,.187,.41,.982],[.476,.126,.455,1],
 [.601,.117,.389,.947],[.716,.149,.344,.879],[.861,.967,.225,.984],[1.826,.087,.266,1.133],
 [1.913,.094,.303,1.291],[2.001,.153,.412,.919],[2.15,.305,.218,.879],[2.454,.08,.277,1.17],
 [2.53,.117,.329,.943],[2.645,.3,.181,.96],[2.919,.108,.206,1.342],[3.022,.099,.274,.654]
 ])plinth(p,gray,y,h,r,8,top);
 plinth(p,gray,3.118,.205,.108,14,1.314);
 orb(p,gray,0,3.366,0,.148,.151,.148,14);
 plinth(p,gray,3.498,.148,.089,10,.091);
 bake(g)
}

// The iron bell hangs below a timber frame by the south end of the front bays.
// The relief banding is indicative. There is no conjectural epigraph.
function ironBell(parent){
 let q=identify(layer(parent,'site','明代铁钟与悬架 · 示意'),'bell'),p=group(q,16.126,0,10.608);
 const oxidized=surface('铸铁',0x97745a,'plaster',1.64,1.16,.078),band=mat(0x775844,{metalness:.32,roughness:.77});
 const archHeight=2.392;
 for(const s of D){
  const a=group(p,s*.827,0,0);
  box(a,stone,0,.094,0,.236,.188,1.663);
  box(a,wood,0,.208,0,.19,.174,1.619);
  box(a,dark,0,1.324,0,.145,2.144,.163);
  box(a,wood,0,2.238,0,.189,.076,.446);
  for(let dir of D){
   strut(a,wood,.251,dir*.707,1.728,-dir*.696,.099,.115);
   rod(a,iron,0,.306,dir*.662,.034,.132,8)
  }
 }
 box(p,dark,0,archHeight,0,2.324,.203,.208);
 for(let j of D)box(p,wood,0,archHeight+.129,j*.092,2.436,.063,.181).rotation.x=j*.156;
 box(p,iron,0,2.429,0,.102,.275,.242);
 ring(p,band,0,2.192,0,.115,.031,pi/2,18).rotation.x=0;
 for(let s of D)ring(p,band,0,2.004,.078*s,.14,.04,0,20).rotation.y=pi/2;
 const profile=[[.682,.592],[.707,.593],[.738,.566],[.811,.542],[.892,.518],[1.161,.493],[1.46,.468],[1.735,.407],[1.833,.357],[1.899,.244],[1.937,.142],[1.934,.011]];
 for(let i=1;i<profile.length;i++){
  let [y1,r1]=profile[i-1],[y2,r2]=profile[i];
  grid(p,oxidized,96,1,(s,t)=>{
    let r=r1+(r2-r1)*t,mid=y1+(y2-y1)*t;
    return [Math.sin(TAU*s)*r,mid+.081*clamp((.96-mid)/.275,0,1)*Math.cos(8*TAU*s),Math.cos(TAU*s)*r]
  },(s,t)=>[3*s,y1+t*(y2-y1)])
 }
 const lining=mat(0x4b3728);lining.side=T.DoubleSide;
 grid(p,lining,80,6,(s,t)=>{let y=.706+1.041*t,r=.55-.214*Math.sqrt(t);
  return [Math.sin(TAU*s)*r,y+.082*(1-t)**3*Math.cos(8*TAU*s),Math.cos(TAU*s)*r]
 });
 for(let [y,r] of [[.867,.529],[.904,.519],[1.073,.502],[1.112,.501],[1.419,.474],[1.477,.464],[1.731,.406],[1.838,.353]]){
  ring(p,band,0,y,0,r,.012,pi/2,48)
 }
 for(let i=0;i<16;i++){
  let u=group(p,0,0,0,TAU*i/16);
  for(let s of D)beam(u,band,[0,.85,.532],[s*.098,.975,.503],.009,0,5);
  beam(u,band,[0,1.125,.496],[0,1.409,.475],.007,0,5);
  if(i%2===0){
   ring(u,band,0,1.286,.492,.089,.011);
   orb(u,oxidized,0,1.286,.493,.063,.064,.027)
  }
 }
 shade(p,0,0,0,2.723,2.208);block(parent,16.126,10.608,1.962,1.661,()=>q.visible);bake(q)
}

;
// nature
'use strict';
let sky;
function outdoor(){
 if(tourLight.loaded)return wildGarden();
 scene.background=col(0xc3dbe1); scene.fog=new T.FogExp2(0xc5d6d9,.00304);
 sky=tourLight.loaded?blueDome():node(scene,new T.SphereGeometry(464,40,28),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:[
 'varying vec3 dir;',
 'void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}'
 ].join('\n'),fragmentShader:[
 'varying vec3 dir;',
 'float h(vec2 p){return fract(sin(dot(p,vec2(9.123,87.67)))*8533.89);}',
 'float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}',
 'void main(){vec3 d=normalize(dir);float v=clamp(d.y*1.55,0.,1.);',
 'vec3 color=mix(vec3(.86,.81,.683),vec3(.16,.363,.564),pow(v,.68));',
 'float sun=clamp(dot(d,normalize(vec3(.58,.64,.623))),0.,1.);color+=vec3(1.,.69,.38)*(.35*pow(sun,6.)+pow(sun,220.));',
 'vec2 p=d.xz/(d.y+.21)*3.5;float f=0.;float a=.6;for(int i=0;i<5;i++){f+=a*noise(p);p=p*2.19;a*=.5;}',
 'color=mix(color,vec3(.96,.91,.82),.53*smoothstep(.632,.92,f)*smoothstep(.04,.23,d.y));gl_FragColor=vec4(color,1.);',
 '#include <colorspace_fragment>','}'
 ].join('\n')}));
 sky.name='天空';
 let space=layer(sceneRoot,'nature','山体与植被背景示意');
 // Mountain belts, broken rock faces and near slopes.
 let floor=group(space);
 let noise=(a,b)=>Math.sin(a*.31+Math.cos(b*.19))*Math.cos(b*.29+a*.14)+.53*Math.sin(1.152*a+b*.82)+.15*Math.cos(2.4*b+a*3.423);
 function landscape(x,z){
  let dx=Math.max(0,Math.abs(x)-46.35),dz=Math.max(0,-z-38.2),close=Math.hypot(dx,dz);
  let base=(z<0?12.7:z<35?1.723:z<81?-.32:-2.2);
  let level=base+Math.min(close/15,1)*(10.3+7.91*Math.cos(x*.052+z*.041)+4*noise(x*.255,z*.35)+noise(x,z)*1.5)
      +Math.min(close,53)*(.346+.156*Math.sin(z*.085+x*.092))-.102*clamp(z-4,0,110);
  return level-1
 }
 const hillside=mat(0xffffff,{vertexColors:true,flatShading:true,side:T.DoubleSide});
 function vary(a,calc){
   let ps=a.geometry.attributes.position,c=[];
   for(let i=0;i<ps.count;i++){const color=calc(ps.getX(i),ps.getY(i),ps.getZ(i));c.push(color.r,color.g,color.b)}
   a.geometry.setAttribute('color',new T.Float32BufferAttribute(c,3))
 }
 let slopes=grid(floor,hillside,195,177,(s,t)=>{
  let x=(s-.5)*308,z=t*262-148;
  return [x,landscape(x,z),z]
 });
 vary(slopes,(x,y,z)=>{
   let r=noise(x*.32,z*.32),a=Math.max(0,-z-37);
   let c=col((a>0&&a<14&&r<.35)?0x8c7760:0x4b5834);
   return c.lerp(col(0x949872),clamp(r*.33+.26,0,.88)).multiplyScalar(.63+rand()*.377)
 });
 for(let n=0;n<3;n++){
  let a=grid(floor,hillside,242,12,(u,t)=>{
   let angle=u*TAU,dist=144+n*67+82*t,high=24+n*13+8*noise(u*89,n*74)+12*Math.cos(angle*3+n);
   return [Math.cos(angle)*dist,-10+high*(Math.sin(pi*t)**.83),Math.sin(angle)*dist]
  });
  vary(a,(x,y,z)=>col([0x4b5b60,0x637585,0x7993aa][n]).multiplyScalar(.7+noise(x*.12,z*.1)*.1))
 }
 bake(floor,false);
 // Softly clustered deciduous crowns. Individual twig masses use shared low-polygon geometry.
 let trunks=group(space),leafClusters=[];
 const clouds=[],sil=new T.IcosahedronGeometry(1,0),leafM=new T.MeshStandardMaterial({color:0xffffff,flatShading:true,roughness:1});
 const boulders=[];
 function treeTop(list,x,y,z,rx,ry,rz,c){
  list.push([x,y,z,rx,ry,rz,c,rand()*6,rand()*.59-.25])
 }
 function forestTree(x,y,z,h,fine=false,autumn=false,pine=false){
  const mast=group(trunks,x,y,z);
  let lean=(rand()-.5)*.128,mainColor=col(autumn?0xb59738:pine?0x31432c:0x596f43);
  let base=h*(fine?.032:.021);
  rod(mast,dark,h*lean*.285,h*(fine?.33:.177),0,base,(fine?.691:1.073)*h,fine?11:5,.41).rotation.z=-lean;
  if(fine){
    for(let j=0;j<8;j++){
     let a=group(mast,0,0,0,j*.785);
     beam(a,dark,[0,base*1.81,0],[0,0,base*2.647],base*.343);
    }shade(mast,0,0,0,h*.85,h*.85)
  }
  let N=fine?20:5;
  for(let j=0;j<N;j++){
   let k=j/N,theta=j*2.345,alt=h*(.356+.558*k),span=h*(.152+rand()*.167)*Math.pow(1-k,.55)*(pine?.78:1),dx=span*Math.cos(theta),dz=span*Math.sin(theta);
   let lift=alt+h*.106;
   if(fine){
    let joint=[dx*.609+h*lean*.47,alt+h*.037,dz*.609];
    beam(mast,dark,[lean*alt*.665,alt*.737,0],joint,base*(.4-.19*k));
    beam(mast,wood,joint,[dx+lean*alt,lift,dz],base*.212);
    for(let b=0;b<4;b++)beam(mast,dark,joint,[dx+lean*alt+h*.131*(rand()-.5),lift+h*.13*(rand()-.5),dz+h*.162*(rand()-.5)],base*.056)
   }
   const tone=mainColor.clone().lerp(col(autumn?0xf4d467:0x91a156),rand()*.367+k*.199).multiplyScalar(.73+rand()*.27);
   let size=h*(fine?(pine?.15:.174):.257)*(1-.324*k);
   treeTop(fine?leafClusters:clouds,x+dx+lean*alt,y+lift,z+dz,size,size*(pine?.486:1),size,tone);
   if(fine)for(let t=0;t<53;t++){
    let a=rand()*TAU,b=rand()*2-1,r=size*(.83+rand()*.425),l=r*Math.sqrt(1-b*b),o=Math.sin(a)*l,p=Math.cos(a)*l;
    let v=tone.clone().multiplyScalar(.899+rand()*.413+.367*b);
    treeTop(leafClusters,x+dx+lean*alt+o,y+lift+b*r*(pine?.521:.967),z+dz+p,r*.34,r*(pine?.164:.331),r*.371,v);
    if(t<35){
     treeTop(leafClusters,x+dx+lean*alt+o*1.21,y+lift+b*r*(pine?.63:1.222),z+dz+p*1.21,r*.18,r*.164,r*.205,v);
    }
   }
  }
 }
 function instance(list,geo=sil,shadow=false){
  const mesh=new T.InstancedMesh(geo,leafM,list.length),z=new T.Object3D();
  list.forEach(([x,y,d,a,b,c,h,f,r],i)=>{z.position.set(x,y,d);z.rotation.set(r,f,r);z.scale.set(a,b,c);z.updateMatrix();mesh.setMatrixAt(i,z.matrix);mesh.setColorAt(i,h)});
  mesh.receiveShadow=true;mesh.castShadow=shadow;space.add(mesh);return mesh
 }
 for(let n=0;n<2800;n++){
  let x=rand()*258-129,z=rand()*242-119;
  if(Math.abs(x)<50&&z>-44&&z<104)continue;
  let y=landscape(x,z),h=rand()*5+4;
  if(y>-8&&y<52)forestTree(x,y-1.898,z,h,false,rand()<.051,rand()<.44)
 }
 for(let n=0;n<231;n++){
  let x=rand()*112-56,z=-47-rand()*7;
  let r=1+rand()*3;
  treeTop(boulders,x,landscape(x,z)-2,z,r,r*1.071,r,col(0x877662).multiplyScalar(.7+rand()*.4))
 }
 for(let [x,y,z,h,a,p] of [[-23.78,13,-11.76,13,0,1],[-28.486,13,-23.19,8,1,0],[26.46,13,-25.61,10,0,1],[22.88,13,-3.31,8.22,0,1],[-12.14,0,42.628,10,0,0],[13.32,0,57,10,0,1],[-7.62,MID,24.51,12.87,0,1],[9.325,MID,15.622,8.6,0,0],[-39,0,70,12,0,1],[18.21,0,45.165,8.95,1,0],[-15.33,0,69.63,9.83,0,1],[3.24,MID,14,10,0,1]]){
  forestTree(x,y,z,h,true,a,p);block(sceneRoot,x,z,h*.047,h*.047)
 }
 for(let [x,y,z] of [[-8,MID,22],[7,MID,26],[11,0,44],[-7,0,46],[-7,0,58],[8,0,61],[-13,0,63],[13,0,61]]){
  for(let k=0;k<48;k++){
   let a=rand()*TAU,l=rand()*1.627;
   treeTop(leafClusters,x+l*Math.sin(a),y+.876-.427*l,z+l*Math.cos(a),.531,.439,.516,col(0x68803f).multiplyScalar(.526+rand()*.565))
  }
  shade(trunks,x,y+.037,z,6,6)
 }
 for(const sign of D){
  forestTree(11.54*sign,LOW,89.237,11.24,true,false,true);
  block(sceneRoot,11.54*sign,89.237,.633,.633);
  for(let i=0;i<31;i++){
   const x=sign*(16.548+rand()*23),z=86+rand()*22;
   forestTree(x,LOW-.4,z,6.82+rand()*7.52,false,rand()<.11,true)
  }
 }
 for(let i=0;i<53;i++)forestTree(rand()*76-38,LOW-2.1,103+rand()*9,7.47+rand()*9.2,false,i%10===2,true);
 bake(trunks);
 instance(boulders,new T.DodecahedronGeometry(1),true);instance(clouds);instance(leafClusters,sil,true);
 // The front pair is independently hideable for a clear reading of the seven bays.
 const cane=layer(sceneRoot,'pines','殿前两株油松 · 位置概括');
 trunks=group(cane);leafClusters=[];
 for(let i of D){
  let x=i*6.273,z=-4.463;forestTree(x,13,z,i===1?13.521:14.862,true,false,true);
  let fence=group(trunks,x,13,z);
  for(let j=0;j<4;j++){
   let a=group(fence,0,0,0,j*pi/2);
   for(let t of [.191,.692])box(a,wood,0,t,1.003,2.051,.057,.06);
   for(let m=-6;m<6;m++)box(a,dark,m/6,.417,1.002,.042,.854,.043)
  }
  block(sceneRoot,x,z,2.051,2.051,()=>cane.visible)
 }
 bake(trunks);cane.add(instance(leafClusters,sil,true));
}


;
// forest
'use strict';
// No flattened photograph of the temple is used for the landscape. Distant
// canopies are crossed stands. Trees within the courts have forked branches,
// loose needle sprays, leaf clusters and separate, shadow-casting trunks.
function wildGarden(){
 const start=seed;seed=520508;
 scene.background=col(0xc1d4df);scene.fog=new T.FogExp2(0xc9d9df,.0032);
 sky=blueDome();
 const space=layer(sceneRoot,'nature','山坡与院内植被 · 环境示意');
 const cane=layer(sceneRoot,'pines','殿前两株油松 · 位置概括');
 const maps=tourLight.scans;
 const bark=mat(0x665046,{vertexColors:true});bark.userData={tiles:[1.45,2.678],vary:true};bark.name='松皮';
 const pale=mat(0x6e5743,{vertexColors:true});pale.userData={tiles:[1.17,1.684],vary:true};pale.name='树皮';
 const smooth=(a,b,x)=>{let f=clamp((x-a)/(b-a),0,1);return f*f*(3-2*f)};
 const noise=(x,y)=>Math.sin(x*.297+Math.cos(y*.39))*Math.cos(y*.316+x*.14)+.53*Math.sin(1.073*x+y*.413)+.143*Math.cos(1.89*y+x*2.618);
 const land=(x,z)=>{
  const dx=Math.max(0,Math.abs(x)-46.7),dz=Math.max(0,-z-39.65),q=Math.hypot(dx,dz);
  const nearEast=smooth(1,23,q),rise=smooth(1,43,q);
  let h=12.7-10.917*smooth(-1,2.8,z)-2.26*smooth(32,39,z)-1.994*smooth(75,85,z)-1.22;
  h+=nearEast*(10.62+5.69*Math.cos(x*.046+z*.082)+1.65*noise(x*.33,z*.5)+.736*noise(x*1.7,z*1.38));
  h+=rise*(.284+.156*Math.sin(z*.085+x*.086))*Math.min(q,63);
  h-=smooth(9,97,z)*(7.996*rise);
  return h
 };
 const hillColor=mat(0xffffff,{map:maps.hills,vertexColors:true,roughness:1});
 hillColor.userData.natural=true;
 const hill=group(space);
 hillColor.onBeforeCompile=shader=>{
  shader.uniforms.atTrunk={value:canopyShade};shader.uniforms.snow=seasonWorld.snow;shader.uniforms.foliageFloor={value:maps.ground};shader.uniforms.outcrop={value:maps.crag};
  shader.vertexShader='varying vec3 terrain;varying vec3 facing;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n terrain=position;facing=normal;');
  shader.fragmentShader='uniform sampler2D atTrunk;uniform float snow;uniform sampler2D foliageFloor;uniform sampler2D outcrop;varying vec3 terrain;varying vec3 facing;\n'+shader.fragmentShader.replace('#include <map_fragment>',[
   'vec3 N=normalize(facing);vec2 u=terrain.xz;vec3 a=texture2D(foliageFloor,u*.074+terrain.y*.017).rgb;',
   'vec3 b=texture2D(outcrop,vec2(terrain.x+terrain.z*.58,terrain.y)*.147).rgb;',
   'vec3 c=texture2D(map,vec2(terrain.x+terrain.z*.48,terrain.y*.88+terrain.z*.82)*.069).rgb;',
   'float steep=smoothstep(.24,.865,abs(N.y));vec3 mountain=mix(mix(b,c,.52)*vec3(.72,.79,.71),',
   'a*vec3(.546,.735,.521),steep);diffuseColor.rgb*=mountain;',
   'float drift=smoothstep(.33,1.,steep*.61+snow*.73+.19*smoothstep(.03,.24,c.g));',
   'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.836,.962)*(.70+.23*smoothstep(.02,.16,a.g)),drift*min(1.,snow*1.36));',
   'vec2 coords=vec2(terrain.x/308.+.5,1.-(terrain.z+148.)/266.);',
   'if(all(greaterThan(coords,vec2(.005)))&&all(lessThan(coords,vec2(.995))))diffuseColor.rgb*=mix(.168,1.,texture2D(atTrunk,coords).r);'
  ].join('\n'));
 };
 function tint(o,fn){
  let a=o.geometry.attributes.position,tints=new Float32Array(a.count*3);
  for(let i=0;i<a.count;i++)fn(a.getX(i),a.getY(i),a.getZ(i)).toArray(tints,i*3);
  o.geometry.setAttribute('color',new T.BufferAttribute(tints,3))
 }
 const slopes=grid(hill,hillColor,window.tourCompact?166:276,window.tourCompact?148:240,(s,t)=>{let x=(s-.5)*308,z=t*266-148;return [x,land(x,z),z]},undefined,true);
 tint(slopes,(x,y,z)=>col(0xede9c2).multiplyScalar(.72+noise(x*.53,z*.49)*.106+rand()*.113));
 for(let j=0;j<3;j++){
  let belt=grid(hill,hillColor,window.tourCompact?162:304,window.tourCompact?14:24,(s,t)=>{
   let theta=s*TAU,i=162+j*56+94*t,h=44+19*j+7*noise(58*s,j*7)+6*noise(166*s,j*14)+10*Math.cos(theta*3.0+j);
   return [Math.sin(theta)*i,-7.5+h*Math.sin(pi*t)**.85,Math.cos(theta)*i]
  },undefined,true);
  tint(belt,(x,y,z)=>col([0x9abbba,0x90aaba,0xb4c8cb][j]).multiplyScalar(.793+noise(x*.29,z*.255)*.08))
 }
 const far=grid(hill,hillColor,64,64,(s,t)=>{
   const x=(s-.5)*610,z=t*610-305;return [x,-23-3*Math.cos(x*.18+z*.2),z]
 },undefined,true);
 tint(far,()=>col(0x737b50));bake(hill,false);
 // The mountain trees use individual boughs in three dimensions. Tree crowns
 // have no camera-facing axis. Their leaf clusters switch to bare twigs in winter.
 const shadeMarks=[];
 const canopyShade=canvasTex(1024,1024,(c,W,H)=>{c.fillStyle='white';c.fillRect(0,0,W,H)},false);
 function boughTexture(empty){
  const saved=seed;seed=25181;
  const tex=canvasTex(768,768,(ctx)=>{
   for(let k=0;k<4;k++){
    ctx.save();ctx.translate(k%2*384,(k>>1)*384);
    ctx.beginPath();ctx.rect(4,4,376,376);ctx.clip();
    ctx.lineCap='round';ctx.lineJoin='round';
    function line(x,y,u,v,width,hue){
     ctx.strokeStyle=hue;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
    }
    const cones=k===0||k===3,tips=[];
    let drift=(rand()-.5)*39;
    line(193,381,193+drift*.5,249,empty?7:4,'#7e6a56');
    line(193+drift*.5,249,193+drift,44,empty?4:2,'#b9a996');
    for(let j=0;j<28;j++){
      const f=(j+.5)/28,u=184+drift*f+(rand()-.5)*28,v=338-f*212;
      let reach=(cones?.89-f*.743:Math.sin((f*.76+.12)*pi))*143;
      const x=u+(j%2===0?1:-1)*(.21+.85*rand())*reach,y=v-(cones?.23:.71)*Math.abs(x-u)-rand()*51;
      line(u,v+45,x,y,empty?3.75:1.8,'#a29880');
      for(let i=0;i<5;i++){
       const progress=i*.185+.23,xx=u+(x-u)*progress,yy=v+(y-v)*progress;
       const c=xx+(rand()-.5)*49,d=yy-rand()*37;
       line(xx,yy+17,c,d,1.8,'#bfb7a5');
       tips.push([c,d,(cones?18:24)+rand()*19,j])
      }
    }
    if(!empty)for(let [x,y,w,j] of tips){
     for(let t=0;t<63;t++){
      let a=rand()*TAU,r=Math.sqrt(rand()),dx=w*r*Math.cos(a),dy=w*r*Math.sin(a)*(cones?.486:.93);
      const b=clamp(.618+j*.012+rand()*.36-dy/w*.194,.41,1.05),g=Math.min(255,Math.round(b*240));
      let sz=1.35+rand()*4.6;
      ctx.fillStyle='rgb('+[g,g,Math.round(g*.95)]+')';ctx.beginPath();ctx.ellipse(x+dx,y+dy,sz*(cones?.57:.921),sz*(cones?1.94:1.23),rand()*2-1,0,TAU);ctx.fill()
     }
    }
    ctx.restore()
   }
  },false);
  seed=saved;tex.anisotropy=2;return tex
 }
 const canopy=boughTexture(false),bareTwigs=boughTexture(true);
 function distantShape(i){
  const P=[],UV=[],N=[],I=[],C=[],B=[],needle=i===0||i===3;
  function addPt(p,n,u,v,w,b){
   P.push(...p);UV.push(u,v);N.push(...n);C.push(w,w,w);B.push(b)
  }
  function segment(a,b,r,q){
   const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1;
   let j=P.length/3;
   const cx=dx||dz?-dz/l:1,cz=dx||dz?dx/l:0;
   for(let [p,s] of [[a,r],[b,q]])for(let h of [-1,1])
    addPt([p[0]+h*cx*s,p[1],p[2]+h*cz*s],[h*cx,.378,h*cz],.2,.2,1,1);
   I.push(j,j+1,j+3,j,j+3,j+2);
   if(!dx&&!dz){
    j=P.length/3;
    for(let [p,s] of [[a,r],[b,q]])for(let h of [-1,1])
     addPt([p[0],p[1],p[2]+s*h],[0,.176,h],.2,.2,1,1);
    I.push(j,j+1,j+3,j,j+3,j+2)
   }
  }
  segment([0,0,0],[0,.917,0],.027,.006);
  const n=needle?35:32;
  for(let j=0;j<n;j++){
   const a=(j+.24)*2.39996+rand()*.36,f=(j+.43)/n,x=Math.cos(a),z=Math.sin(a);
   const h=(needle?.218:.285)+f*(needle?.669:.545);
   const R=(needle?Math.pow(1-f,.86):Math.pow(Math.sin((f*.72+.254)*pi),.71))*(.318+rand()*.101);
   const dx=x*R,dz=z*R,y=h+(rand()-.5)*.196;
   const stem=[0,h-(needle?.024:.104),0],base=[dx*.728,y,dz*.728];
   segment(stem,base,.012,.005);
   // Two differently pitched clusters at the end of each bough. Their
   // upward normals keep the lower tiers more shaded than the exposed top.
   const groupSize=(needle?.704+.296*(1-f):1)*(.682+rand()*.468);
   for(let q=0;q<2;q++){
    const phi=a+q*1.281+rand()*2.5-1.17,offset=rand()*.11;
    const w=(needle?.282:.308)*groupSize,height=(needle?.142:.201)*groupSize*(.86+offset*3.54);
    const radial=(needle?.268:.171)*groupSize;
    let ix=P.length/3;
    for(let [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
     let s=(u-.5)*w,t=radial*v,l=(j+q*5)%4;
     let light=(.554+f*.223+.208*v+rand()*.154);
     let p=[base[0]+s*Math.sin(phi)+x*t+offset*z,base[1]+height*(v-.184)-s*Math.cos(phi*1.54)*.53,base[2]-s*Math.cos(phi)+z*t-offset*x];
     let no=[x*.53+s*1.13,.446+.55*f+.39*v,z*.529-s*1.25];
     let k=needle?(l<2?0:3):(l<2?1:2);
     addPt(p,no,(k%2+.012+.976*u)*.5,1-((k>>1)+.012+(1-v)*.976)*.5,light,0)
    }
    I.push(ix,ix+1,ix+2,ix,ix+2,ix+3)
   }
  }
  const g=new T.BufferGeometry();
  for(let [attr,data,len] of [['position',P,3],['normal',N,3],['uv',UV,2],['color',C,3],['bark',B,1]])g.setAttribute(attr,new T.Float32BufferAttribute(data,len));
  g.setIndex(I);return g
 }
 function mountainMaterial(needle){
  const m=new T.MeshLambertMaterial({map:canopy,alphaTest:.27,side:T.DoubleSide,vertexColors:true});
  m.userData.natural=true;
  m.customProgramCacheKey=()=>'distant-limbs-'+needle;
  m.onBeforeCompile=sh=>{
   sh.uniforms.bareTree={value:bareTwigs};
   sh.uniforms.seasonIndex=seasonWorld.uniform;
   sh.uniforms.frost=seasonWorld.snow;
   sh.vertexShader='attribute float bark;varying float barkType;varying float skySide;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n barkType=bark;skySide=position.y;');
   sh.fragmentShader='uniform sampler2D bareTree;uniform float seasonIndex;uniform float frost;varying float barkType;varying float skySide;\n'+sh.fragmentShader.replace('#include <map_fragment>',[
    'bool isBranch=barkType>.5;',
    'if(!isBranch){',
    needle?'diffuseColor*=texture2D(map,vMapUv);':'diffuseColor*=seasonIndex>2.5?texture2D(bareTree,vMapUv):texture2D(map,vMapUv);',
    '}'
   ].join('\n')).replace('#include <color_fragment>',[
    '#include <color_fragment>',
    'if(isBranch)diffuseColor=vec4(.084,.063,.047,1.);',
    'else if(frost>.001){float sunlit=smoothstep(.05,.92,skySide)*smoothstep(.55,.992,vMapUv.y*2.-floor(vMapUv.y*2.));',
    'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.515,.65),frost*sunlit*.767);}'
   ].join('\n')).replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal*=faceDirection;');
  };return m
 }

 let stands=[[],[],[],[]];
 function stand(x,y,z,h){
  let i=Math.floor(rand()*4),needle=i===0||i===3;
  let tone=col(needle?0x59704b:0x75813f);
  tone.lerp(col(0x38523a),clamp(.314+.371*noise(x*.21,z*.356)+rand()*.24,0,1));
  if(rand()<.046)tone.lerp(col(0xba8d32),rand()*.66);
  tone.multiplyScalar(.732+rand()*.547);
  shadeMarks.push([(x+154)*1024/308,(z+148)*1024/266,h*(needle?1.53:1.83)]);
  stands[i].push([x,y,z,h*(needle?.54:.811)*(.8+rand()*.65),h,tone,rand()*TAU])
 }
 for(let j=0;j<(window.tourCompact?2780:4880);j++){
  let x=rand()*298-149,z=rand()*256-138;
  if(Math.abs(x)<48.7&&z>-42.43&&z<103)continue;
  let h=land(x,z);
  if(h> -10&&(noise(x*.166,z*.203)>-.34||rand()<.54))stand(x,h-1.24,z,4.2+rand()*7.53)
 }
 for(let j=0;j<171;j++){
  let x=rand()*94-47,z=-42-rand()*14;
  stand(x,land(x,z)-.97,z,5.6+rand()*6.342)
 }
 for(let j=0;j<92;j++){
  let x=(rand()>.5?-1:1)*(16.2+rand()*31.632),z=86+rand()*20;
  stand(x,LOW-1.2,z,5.34+rand()*6.384)
 }
 for(let j=0;j<45;j++)stand(rand()*85-43,LOW-1.72,105+rand()*6,6.2+rand()*10.32);
 const context=canopyShade.image.getContext('2d');
 for(const [x,z,r] of shadeMarks){
   const gradient=context.createRadialGradient(x,z,0,x,z,r);
   gradient.addColorStop(0,'#171719e7');gradient.addColorStop(.48,'#1717159d');gradient.addColorStop(1,'#17171500');
   context.fillStyle=gradient;context.fillRect(x-r,z-r,2*r,2*r)
 }
 canopyShade.needsUpdate=true;
 const branchSeed=seed;
 const trs=new T.Object3D();
 const lightingForest=seasonWorld;
 lightingForest.hill=hillColor;
 // Bin the mountain forest so the renderer can reject unseen quadrants.
 for(let i=0;i<4;i++){
  const evergreen=i===0||i===3,shape=distantShape(i),material=mountainMaterial(evergreen);
  const patches=new Map();
  stands[i].forEach((row,j)=>{
   const code=Math.floor((row[0]+156)/52)+8*Math.floor((row[2]+148)/48);
   if(!patches.has(code))patches.set(code,[]);
   patches.get(code).push([j,row])
  });
  for(const set of patches.values()){
   const mesh=new T.InstancedMesh(shape,material,set.length),order=[];
   set.forEach(([j,[x,y,z,w,h,c,rot]],k)=>{
    trs.position.set(x,y,z);trs.rotation.set(0,rot,0);trs.scale.set(w,h,w);trs.updateMatrix();
    mesh.setMatrixAt(k,trs.matrix);mesh.setColorAt(k,c);order.push(j)
   });
   mesh.receiveShadow=false;mesh.castShadow=false;mesh.raycast=()=>{};space.add(mesh);
   lightingForest.distant.push({mesh,evergreen,id:i,base:mesh.instanceColor.array.slice(),order})
  }
 }
 seed=branchSeed;
 function cardAtlas(pine,k){
  const rc=pine?[[.303,.407,.659,.777],[.185,.023,.439,.318],[.634,.023,.948,.378],[.604,.426,.961,.84]][k]:[[.58,.016,.84,.756],[.03,.02,.247,.535],[.274,.52,.556,.986],[.32,.02,.512,.422]][k];
  const g=new T.PlaneGeometry(1,1,1,2),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++){
   const u=uv.getX(i),v=uv.getY(i);uv.setXY(i,rc[0]+u*(rc[2]-rc[0]),1-rc[3]+v*(rc[3]-rc[1]));
   g.attributes.position.setY(i,v);
   g.attributes.position.setZ(i,(v-.28)**2*.49);
  }
  g.computeVertexNormals();return g
 }
 const cards=Array.from({length:8},(_,i)=>cardAtlas(i<4,i%4));
 const leafMat=Array.from({length:8},(_,i)=>{
   const pine=i<4;
   const m=new T.MeshLambertMaterial({color:0xffffff,map:pine?maps.pine:maps.leaf,alphaMap:pine?maps.pineA:maps.leafA,alphaTest:pine?.195:.24,side:T.DoubleSide});
   m.userData.natural=true;
   m.onBeforeCompile=sh=>{
    sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(normal*.43+(mat3(viewMatrix)*vec3(.10,.88,.065)));');
    sh.uniforms.needleSnow=seasonWorld.snow;
    sh.uniforms.seasonId=seasonWorld.uniform;
    sh.fragmentShader='uniform float needleSnow;uniform float seasonId;\nvarying float leafUp;\n'+sh.fragmentShader.replace('#include <color_fragment>',[
     '#include <color_fragment>',
     'float y=dot(diffuseColor.rgb,vec3(.26,.65,.09));',
     pine?'float w=smoothstep(.118,.319,leafUp*.247+y*2.73);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.736,.819,.89),w*needleSnow);':'if(abs(seasonId-2.)<.4){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(y*1.53,y*.87,y*.43),.28);}'
    ].join('\n'));
    sh.vertexShader='varying float leafUp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n leafUp=position.y;')
   };
   m.customProgramCacheKey=()=>'garden-card-'+pine;
   return m
 });
 let out=group(space),sprays=Array.from({length:8},()=>[]),blooms=[],leafFall=[];
 let up=vec(0,1,0),zaxis=vec(0,0,1);
 function spray(p,d,size,pine,tint,phase){
  let k=(pine?0:4)+Math.floor(rand()*4);
  let s=.75+.42*rand();
  let v=tint.clone().multiplyScalar(s);
  let L=size*(pine?.863+rand()*.481:.75+rand()*.394);
  let wide=L*(pine?.71+rand()*.37:.51+rand()*.38);
  let a=d.clone().normalize();
  trs.position.copy(p);trs.quaternion.setFromUnitVectors(up,a);trs.rotateY(phase);
  trs.scale.set(wide,L,L*.79);trs.updateMatrix();
  sprays[k].push([trs.matrix.clone(),v]);
  if(!pine&&rand()<.05){
   blooms.push([p.clone().addScaledVector(a,L*.762),.044+rand()*.061]);
  }
 }
 function send(parent){
  sprays.forEach((rows,i)=>{
   const mesh=new T.InstancedMesh(cards[i],leafMat[i],rows.length);
   rows.forEach(([m,c],j)=>{mesh.setMatrixAt(j,m);mesh.setColorAt(j,c)});
   mesh.castShadow=true;mesh.receiveShadow=true;mesh.raycast=()=>{};
   if(rows.length){lightingForest.sprays.push({mesh,evergreen:i<4,id:i});parent.add(mesh)}
  });
  sprays=Array.from({length:8},()=>[]);
  bake(out);out.traverse(o=>{if(o.isMesh)o.raycast=()=>{}})
 }
 function limb(g,m,start,end,r,t=.61,n=6){
   let dir=end.clone().sub(start),h=dir.length();
   if(h<.004)return;
   let q=rod(g,m,(start.x+end.x)*.5,(start.y+end.y)*.5,(start.z+end.z)*.5,r,h+.009,n,t);
   q.quaternion.setFromUnitVectors(up,dir.normalize())
 }
 function gardenTree(x,y,z,H,pine=true,detail=1,shadeTree=false){
  const a=vec(x,y-.08,z),barkM=pine?bark:pale,r=.022*H*(detail===2?1.295:1);
  let lean=vec((rand()-.5)*.098,0,(rand()-.5)*.082);
  const crown=H*(pine?.928:.814);
  const trunkPos=u=>a.clone().add(vec(.213*Math.sin(u*8.32)*u,crown*u,.159*Math.cos(u*11.2)*u)).addScaledVector(lean,crown*u);
  for(let j=0;j<11;j++){
   let f=j/11,g=(j+1)/11,v=r*(1.03-.834*f*f**.51),w=r*(1.03-.834*g*g**.51);
   limb(out,barkM,trunkPos(f),trunkPos(g),v,w/v,detail===2?18:12)
  }
  for(let j=0;j<9;j++){
   let t=j*.698,r1=r*(1.97+rand());
   limb(out,barkM,trunkPos(.08*rand()),a.clone().add(vec(Math.cos(t)*r1,.08,Math.sin(t)*r1)),r*.474,.06,8)
  }
  shade(out,x,y+.043,z,6.81*r,7.6*r);
  const branches=detail===2?27:pine?19:18;
  const tint=col(pine?0x9fb998:0xc8db96).multiplyScalar(pine?.824:1.23);
  for(let j=0;j<branches;j++){
   const f=(j+.51)/branches,az=j*2.36+(rand()-.5)*.62;
   const guide=vec(Math.sin(az),0,Math.cos(az)),start=trunkPos((pine?.342:.284)+f*(pine?.643:.65));
   const side=vec(guide.z,0,-guide.x);
   const span=H*(pine?.287:.326)*(.672+rand()*.501)*Math.pow(1.05-f,pine?.39:.29);
   let stem=start.clone().addScaledVector(guide,span*.432).addScaledVector(up,H*(pine?.041:.12));
   const branch=stem.clone().addScaledVector(guide,span*.381).addScaledVector(side,(rand()-.5)*span*.21).addScaledVector(up,H*(pine?.016:.056));
   const R=r*(.35-f*.167);
   limb(out,barkM,start,stem,R,.71,8);limb(out,barkM,stem,branch,R*.71,.31,7);
   const count=detail===2?9:7;
   for(let l=0;l<count;l++){
    let m=l%2?1:-1,phase=l/count,v=stem.clone().lerp(branch,phase);
    let u=v.clone().addScaledVector(guide,span*(.136+rand()*.178)).addScaledVector(side,m*span*(.12+rand()*.26)).addScaledVector(up,H*(rand()*(pine?.051:.121)+.008));
    limb(out,barkM,v,u,R*.343,.236,5);
    const length=H*(pine?.083:.091)*(.91+rand()*.355);
    const color=tint.clone().lerp(col(0xa9bb65),rand()*.276).multiplyScalar(.624+f*.47);
    for(let b=0;b<(detail===2?10:7);b++){
     let azimuth=b*2.393;
     let d=vec(Math.sin(azimuth),rand()*.828-.149,Math.cos(azimuth)).multiplyScalar(.76).addScaledVector(guide,.452).normalize();
     let k=u.clone().lerp(v,.61*rand());
     let tip=k.clone().addScaledVector(d,length*.641);
     if(b%2)limb(out,barkM,k,tip,R*.113,.18,4);
     spray(k,d,length*(.87+.62*rand()),pine,color,rand()*TAU);
     d.y+=.529;d.normalize();
     spray(k.clone().lerp(tip,.645),d,length*(.644+rand()*.322),pine,color,azimuth+1.217);
    }
   }
  }
  if(!pine&&!shadeTree)for(let i=0;i<118;i++){
   const az=i*2.4,l=H*.41*Math.sqrt(rand()),xx=x+Math.sin(az)*l,zz=z+Math.cos(az)*l;
   let level=floorAt(xx,zz);
   if(Math.abs(level-y)<.27)leafFall.push([vec(xx,level+.021+rand()*.012,zz),rand()])
  }
 }
 for(let [x,y,z,h,p] of [[-23.78,13,-11.76,13,1],[-28.486,13,-23.19,8,0],[26.46,13,-25.61,10,1],[22.88,13,-3.31,8.22,1],[-12.14,0,42.628,10,0],[13.32,0,57,10,1],[-7.62,MID,24.51,12.87,1],[9.325,MID,15.622,8.6,0],[-39,0,70,12,1],[18.21,0,45.165,8.95,0],[-15.33,0,69.63,9.83,0],[3.24,MID,14,10,1],[-11.54,LOW,89.237,11.24,1],[11.54,LOW,89.237,11.24,1]]){
  gardenTree(x,y,z,h,!!p);block(sceneRoot,x,z,h*.047,h*.047)
 }
 for(const [x,y,z] of [[-8,MID,22],[7,MID,26],[11,0,44],[-7,0,46],[-7,0,58],[8,0,61],[-13,0,63],[13,0,61]]){
  for(let k=0;k<217;k++){
   let a=k*2.393,l=1.69*Math.sqrt(rand());
   let o=vec(x+l*Math.sin(a),y+.56-.17*l,z+l*Math.cos(a));
   let v=vec(.58*Math.sin(a),.844,.58*Math.cos(a));
   spray(o,v,.55+rand()*.538,false,col(0xbac885),a);
   if(k%6===0)blooms.push([o.clone().addScaledVector(v,.643),.043+rand()*.065])
  }
  shade(out,x,y+.047,z,4.733,4.733)
 }
 send(space);
 out=group(cane);
 for(let sign of D){
  let x=6.273*sign,z=-4.463;
  gardenTree(x,13,z,sign===1?13.521:14.862,true,2);
  let fence=group(out,x,13,z);
  for(let j=0;j<4;j++){
   let a=group(fence,0,0,0,j*pi/2);
   for(let t of [.191,.692])box(a,wood,0,t,1.003,2.051,.057,.06);
   for(let m=-6;m<6;m++)box(a,dark,m/6,.417,1.002,.042,.854,.043)
  }
  block(sceneRoot,x,z,2.051,2.051,()=>cane.visible)
 }
 send(cane);
 function accent(items,flower){
   const m=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide});
   const geom=flower?new T.IcosahedronGeometry(1,0):new T.CircleGeometry(.061,5);
   const mesh=new T.InstancedMesh(geom,m,items.length);
   items.forEach(([p,r],i)=>{
    trs.position.copy(p);trs.rotation.set(flower?rand()*4:-pi/2+(rand()-.5)*.226,0,rand()*TAU);
    if(flower)trs.scale.set(r,.87*r,.68*r);else trs.scale.set(.562+r,.326+rand()*.468,.638);
    trs.updateMatrix();mesh.setMatrixAt(i,trs.matrix);mesh.setColorAt(i,flower?col(0xffdce0).lerp(col(0xe68797),rand()):col(0xa23c13).lerp(col(0xe6b342),rand()))
   });
   mesh.receiveShadow=true;mesh.raycast=()=>{};space.add(mesh);return mesh
 }
 courtyardPlanting(space,leafFall);
 lightingForest.bloom=accent(blooms,true);lightingForest.fallen=accent(leafFall,false);
 seed=start
}



// Low, non-colliding undergrowth keeps the paved path and flight of steps
// clear. The bounds follow the modeled garden beds and the terrace edges.
function courtyardPlanting(space,dropped){
 const rng=seed;seed=4739;
 const grass=[],stems=[],flowers=[];
 const colorChoices=[0xedb7be,0xb45067,0xc99f66,0xe5dfc4,0xd77d72,0xb9add3].map(col);
 function tuft(x,y,z,h,width=1){
  const c=col(0x8d9945).lerp(col(0x35502c),rand()).multiplyScalar(.61+rand()*.67);
  grass.push([x,y-.006,z,h,width,c]);
 }
 for(const sign of D){
  for(const center of [45.024,59.966]){
   for(let i=0;i<700;i++){
    const x=3.05+rand()*13.39,z=center-4.815+rand()*9.63;
    if((x>10.52&&center>55&&z<56.22)||Math.sin(x*1.15+z)*Math.sin(z*1.61)>.49)continue;
    tuft(sign*x,.007,z,.04+rand()*.113)
   }
   for(let i=0;i<31;i++){
    const x=3.238+rand()*1.72,z=center+(rand()-.5)*8.72;
    const h=.211+rand()*.51;
    const shade=colorChoices[Math.floor(rand()*colorChoices.length)];
    const c=col(0x4a6929).lerp(col(0x637d33),rand());
    for(let j=0;j<28;j++){
     const r=.392*Math.sqrt(rand()),a=j*2.4+rand()*1.54;
     const dx=x+Math.sin(a)*r,dz=z+Math.cos(a)*r;
     const y=h*(1.13-.59*r+rand()*.3);
     tuft(sign*dx,.01,dz,y*.51,.454);
     if(j<10){
      stems.push([sign*dx,.01,dz,y,.321,c]);
      if(j%2===0&&rand()<.67)flowers.push([sign*dx,.01+y*.98,dz,.042+rand()*.064,1,shade])
     }
    }
   }
  }
  for(let i=0;i<(window.tourCompact?648:1485);i++){
   let x=2.637+rand()*16.22,z=-(.827+rand()*5.926);
   let w=Math.sin(x*1.8-z*.965)+Math.sin(z*2.87+x*1.361)*.42;
   if(w<.774&&rand()<.82)continue;
   tuft(sign*x,12.981,z,.036+.081*rand(),.87);
   if(rand()<.132)dropped.push([vec(sign*x,12.989+rand()*.005,z),rand()])
  }
  for(let i=0;i<627;i++){
   const x=2.2+rand()*11.217,z=15.07+rand()*15.37;
   if(Math.abs(z-22)<1.86)continue;
   tuft(sign*x,MID-.003,z,.055+.146*rand())
  }
 }
 function shape(style){
  const p=[],rgb=[];
  function v(x,y,z,s){p.push(x,y,z);rgb.push(s,s,s)}
  if(style===2){
   for(let i=0;i<7;i++){
    const a=i*TAU/7,c=Math.cos(a),s=Math.sin(a);
    v(0,0,0,.926);
    v(.32*c+.205*s,.124,.32*s-.205*c,1);
    v(.49*c,.173,.49*s,1.054);
    v(.49*c,.173,.49*s,1.054);
    v(.32*c-.205*s,.124,.32*s+.205*c,1);
    v(0,0,0,.926)
   }
  }else{
   const blades=style===0?8:6;
   for(let i=0;i<blades;i++){
    const a=i*2.399,c=Math.cos(a),s=Math.sin(a);
    const y=style===0?0:.135*i,z=style===0?.42+.296*rand():.512;
    const w=style===0?.069:.149;
    const bx=c*z*.653,bz=s*z*.653,h=style===0?.455-.22*rand():y+.051;
    const tx=c*z,tz=s*z,ty=style===0?.49+rand()*.405:y+.145;
    v(0,y,0,.386);v(bx+w*s,h,bz-w*c,.776);v(bx-w*s,h,bz+w*c,.733);
    v(bx-w*s,h,bz+w*c,.733);v(bx+w*s,h,bz-w*c,.776);v(tx,ty,tz,1.24)
   }
   if(style===1){
    v(-.014,0,0,.41);v(.016,0,0,.56);v(0,1,0,.935);
    v(0,0,-.016,.44);v(0,0,.014,.51);v(0,1,0,.967)
   }
  }
  let g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.computeVertexNormals();return g
 }
 const sprigs=new T.Object3D();
 function plant(list,style){
  const m=new T.MeshLambertMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide});
  m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(normal*.35+mat3(viewMatrix)*vec3(0.,.87,0.));')};
  m.userData.natural=true;
  const mesh=new T.InstancedMesh(shape(style),m,list.length);
  list.forEach(([x,y,z,h,w,c],i)=>{
   sprigs.position.set(x,y,z);sprigs.rotation.set(0,rand()*TAU,style===2?(rand()-.5)*1.5:0);
   sprigs.scale.set(h*w,h,h*w);sprigs.updateMatrix();mesh.setMatrixAt(i,sprigs.matrix);mesh.setColorAt(i,c)
  });
  mesh.receiveShadow=true;mesh.raycast=()=>{};space.add(mesh);return mesh
 }
 seasonWorld.herbs=[plant(grass,0),plant(stems,1),plant(flowers,2)];
 seed=rng
}

;
// render
function reduceWebScene(){
 if(!window.tourCompact || !renderer.capabilities.isWebGL2)return;
 const touched=new Set(),half=T.DataUtils.toHalfFloat;
 sceneRoot.traverse(o=>{
   const g=o.geometry;
   if(!g||touched.has(g)||g.attributes.position.count<80)return;
   touched.add(g);
   const {normal,uv,color}=g.attributes;
   if(normal?.array instanceof Float32Array&&normal.itemSize===3){
     const b=normal.array,n=new Int16Array(b.length);
     for(let i=0;i<n.length;i++)n[i]=Math.round(Math.max(-1,Math.min(1,b[i]))*32767);
     g.setAttribute('normal',new T.BufferAttribute(n,3,true));
   }
   for(let a of [uv,color]){
     if(!a||!(a.array instanceof Float32Array)||a.isInterleavedBufferAttribute||a.normalized)continue;
     const buf=new Uint16Array(a.array.length);for(let j=0;j<buf.length;j++)buf[j]=half(a.array[j]);
     g.setAttribute(a===uv?'uv':'color',new T.Float16BufferAttribute(buf,a.itemSize));
   }
 });
}

'use strict';
// A small depth-only ambient occlusion pass for the junctions under the eaves.
// The look-up radius stays in metres, so detail remains consistent under magnification.
const passScene=new T.Scene(),passCamera=new T.OrthographicCamera(-1,1,1,-1,0,1);
let target,quickTarget,highQuality=renderer.capabilities.isWebGL2&&!window.tourCompact,drawScale=1;
let refineAt=0,refinementPending=false;
function interactiveDraw(){
 if(!highQuality||!quickTarget)return;
 refineAt=performance.now()+132;refinementPending=true
}
function refineFrame(){
 if(refinementPending&&performance.now()>=refineAt){refinementPending=false;dirty=true}
}
const finalPass=new T.ShaderMaterial({
 depthTest:false,depthWrite:false,uniforms:{
 colorTex:{value:null},depthTex:{value:null},invSize:{value:new T.Vector2()},center:{value:new T.Vector2()},proj:{value:new T.Vector2()},clip:{value:new T.Vector2(camera.near,camera.far)},AO:{value:1}
 },
 vertexShader:`varying vec2 vUv;
 void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 vUv;
 uniform vec2 invSize,proj,clip,center;
 uniform sampler2D colorTex,depthTex;
 uniform float AO;
 float depth(vec2 uv) {
  float z=texture2D(depthTex,uv).x;
  return clip.x*clip.y/(clip.y-(clip.y-clip.x)*z);
 }
 vec3 pos(vec2 uv) {return vec3((uv*2.-1.+center)/proj,-1.)*depth(uv);}
 float hash(vec2 p) {return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 void main(){
  vec3 rgb=texture2D(colorTex,vUv).rgb;vec3 p=pos(vUv);
  vec2 dx=vec2(invSize.x,0.),dy=vec2(0.,invSize.y);
  vec3 r=pos(vUv+dx)-p, l=p-pos(vUv-dx), t=pos(vUv+dy)-p, b=p-pos(vUv-dy);
  vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
  if(AO>.001&&p.z> -90.&&p.z<-.05) {
   float radius=clamp(-p.z*.113,.113,1.193);
   vec2 sz=proj*(-.5/p.z)*radius;
   float occ=0.;
   float angle=hash(gl_FragCoord.xy)*6.283;
   vec2 unit=vec2(cos(angle),sin(angle));
   for(int i=0;i<24;i++){
    float f=(float(i)+.8)/24.;
    unit=mat2(-.73737,.67549,-.67549,-.73737)*unit;
    vec2 u=vUv+unit*(sz*f*f+invSize*1.6);
    vec3 delta=pos(u)-p;
    float dist=length(delta);
    float dotn=dot(n,delta)/max(.0001,dist)-.084;
    occ+=max(0.,dotn)*(1.-smoothstep(radius*.22,radius,dist));
   }
   rgb*=exp(-occ*.205*AO*(1.-smoothstep(56.,90.,-p.z)));
  }
  vec2 v=vUv-.5;rgb*=1.016-dot(v,v)*.266;
  float L=dot(rgb,vec3(.213,.715,.072));
  rgb=mix(vec3(L),rgb,.955);
  rgb=pow(max(rgb,vec3(0.)),vec3(1.016));
  gl_FragColor=vec4(rgb,1.);
  #include <colorspace_fragment>
 }`
});
passScene.add(new T.Mesh(new T.PlaneGeometry(2,2),finalPass));
function resizeCanvas(){
 const w=innerWidth,h=innerHeight;
 drawScale=highQuality?Math.min(1.65,window.devicePixelRatio,Math.sqrt(2220000/(w*h))):Math.min(1.55,window.devicePixelRatio,Math.sqrt(760000/(w*h)));
 renderer.setPixelRatio(drawScale);renderer.setSize(w,h,false);
 camera.aspect=w/h;camera.updateProjectionMatrix();
 if(target){target.dispose();target=null}
 if(quickTarget){quickTarget.dispose();quickTarget=null}
 refinementPending=false;
 if(highQuality){
  let a=renderer.getDrawingBufferSize(new T.Vector2());
  target=new T.WebGLRenderTarget(a.x,a.y,{depthTexture:new T.DepthTexture(a.x,a.y),samples:renderer.capabilities.maxSamples>=4&&!window.tourCompact?2:0,colorSpace:T.SRGBColorSpace});
  const q=Math.min(1,Math.sqrt(850000/(a.x*a.y))),rw=Math.max(1,Math.floor(a.x*q)),rh=Math.max(1,Math.floor(a.y*q));
  quickTarget=new T.WebGLRenderTarget(rw,rh,{depthTexture:new T.DepthTexture(rw,rh),samples:0,colorSpace:T.SRGBColorSpace});
 }
 relight()
}
function paint(){
 groundLight();
 if(sky)sky.position.copy(camera.position);
 if(scene.fog)scene.fog.density=exhibit?0:(tourLight.haze||.0038)*(.308+.692*clamp((66-camera.position.y)/46,0,1));
 torch.position.copy(camera.position);
 if(highQuality&&target){
  const buf=refinementPending&&quickTarget?quickTarget:target;
  renderer.setRenderTarget(buf);renderer.render(scene,camera);
  const u=finalPass.uniforms;u.colorTex.value=buf.texture;u.depthTex.value=buf.depthTexture;
  u.invSize.value.set(1/buf.width,1/buf.height);u.AO.value=buf===target?1:0;
  u.proj.value.set(camera.projectionMatrix.elements[0],camera.projectionMatrix.elements[5]);
  u.center.value.set(camera.projectionMatrix.elements[8],camera.projectionMatrix.elements[9]);
  renderer.setRenderTarget(null);renderer.render(passScene,passCamera)
 }else renderer.render(scene,camera)
}
async function assemble(){
 const pause=async n=>{tourProgress(n);await new Promise(r=>setTimeout(r,18))};
 prepareSurfaces();
 bigHall();await pause(72);manjushri();await pause(77);annexes.forEach(annex);grounds();await pause(81);pillarStone(true);pillarStone(false);pagoda();mingPillar();await pause(84);outdoor();await pause(89);
 if(tourLight.loaded){applyQuality();refreshFoliage();applyDaylight()}
 reduceWebScene();setDoorGeometry(true);resizeCanvas();relight();
}


;
// figures
const figures={"east100x":{"title":"板门区的外檐与门钉","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Wutai_Foguang_Si_2013.08.28_11-31-30.jpg","author":"Zhangzhugang","li":"CC BY-SA 3.0","w":1440,"h":960,"src":"pic-east100x.webp","preview":"pic-east100x-s.webp"},"east103":{"title":"第二进券洞","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Wutai_Foguang_Si_2013.08.28_11-37-58.jpg","author":"Zhangzhugang","li":"CC BY-SA 3.0","w":960,"h":640,"src":"pic-east103.webp","preview":"pic-east103-s.webp"},"east105":{"title":"前院经幢与中轴","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Wutai_Foguang_Si_2013.08.28_11-38-24.jpg","author":"Zhangzhugang","li":"CC BY-SA 3.0","w":960,"h":640,"src":"pic-east105.webp","preview":"pic-east105-s.webp"},"east108":{"title":"从下院看经幢、踏步与东大殿","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Wutai_Foguang_Si_2013.08.28_11-42-10.jpg","author":"Zhangzhugang","li":"CC BY-SA 3.0","w":960,"h":640,"src":"pic-east108.webp","preview":"pic-east108-s.webp"},"east127":{"title":"第二进石阶与券洞","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA-2.jpg","author":"Fymking","li":"CC BY-SA 4.0","w":960,"h":638,"src":"pic-east127.webp","preview":"pic-east127-s.webp"},"east129":{"title":"经幢后方的前檐木匾","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA-5.jpg","author":"Fymking","li":"CC BY-SA 4.0","w":960,"h":638,"src":"pic-east129.webp","preview":"pic-east129-s.webp"},"east130x":{"title":"东大殿佛光真容禅寺匾额","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E4%BD%9B%E5%85%89%E7%9C%9F%E5%AE%B9%E7%A6%85%E5%AF%BA%E5%8C%BE%E9%A2%9D.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1687,"h":2250,"src":"pic-east130x.webp","preview":"pic-east130x-s.webp"},"east131":{"title":"东大殿佛坛右侧天王特写","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E4%BD%9B%E5%9D%9B%E5%8F%B3%E4%BE%A7%E5%A4%A9%E7%8E%8B%E7%89%B9%E5%86%99.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-east131.webp","preview":"pic-east131-s.webp"},"east132":{"title":"东大殿佛坛左侧天王特写","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E4%BD%9B%E5%9D%9B%E5%B7%A6%E4%BE%A7%E5%A4%A9%E7%8E%8B%E7%89%B9%E5%86%99.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-east132.webp","preview":"pic-east132-s.webp"},"east133":{"title":"东大殿佛坛造像右侧面视角","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E4%BD%9B%E5%9D%9B%E9%80%A0%E5%83%8F%E5%8F%B3%E4%BE%A7%E9%9D%A2%E8%A7%86%E8%A7%92.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":960,"h":720,"src":"pic-east133.webp","preview":"pic-east133-s.webp"},"east134":{"title":"东大殿佛坛造像左侧面视角","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E4%BD%9B%E5%9D%9B%E9%80%A0%E5%83%8F%E5%B7%A6%E4%BE%A7%E9%9D%A2%E8%A7%86%E8%A7%92.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":960,"h":720,"src":"pic-east134.webp","preview":"pic-east134-s.webp"},"east135":{"title":"东大殿内部","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E5%86%85%E9%83%A8.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1080,"h":1440,"src":"pic-east135.webp","preview":"pic-east135-s.webp"},"east136":{"title":"东大殿右侧本随禅师塑像","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E5%8F%B3%E4%BE%A7%E6%9C%AC%E9%9A%8F%E7%A6%85%E5%B8%88%E5%A1%91%E5%83%8F.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-east136.webp","preview":"pic-east136-s.webp"},"east137x":{"title":"东大殿右侧罗汉塑像","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E5%8F%B3%E4%BE%A7%E7%BD%97%E6%B1%89%E5%A1%91%E5%83%8F.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1440,"h":1080,"src":"pic-east137x.webp","preview":"pic-east137x-s.webp"},"east139x":{"title":"东大殿右面","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E5%8F%B3%E9%9D%A2.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1440,"h":1080,"src":"pic-east139x.webp","preview":"pic-east139x-s.webp"},"east140":{"title":"东大殿唐代彩塑供养菩萨造像","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E5%94%90%E4%BB%A3%E5%BD%A9%E5%A1%91%E4%BE%9B%E5%85%BB%E8%8F%A9%E8%90%A8%E9%80%A0%E5%83%8F.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-east140.webp","preview":"pic-east140-s.webp"},"east141":{"title":"东大殿唐代彩塑獠蛮造像","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E5%94%90%E4%BB%A3%E5%BD%A9%E5%A1%91%E7%8D%A0%E8%9B%AE%E9%80%A0%E5%83%8F.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-east141.webp","preview":"pic-east141-s.webp"},"east142x":{"title":"东大殿唐代覆盆莲花柱础","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E5%94%90%E4%BB%A3%E8%A6%86%E7%9B%86%E8%8E%B2%E8%8A%B1%E6%9F%B1%E7%A1%80.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1178,"h":1400,"src":"pic-east142x.webp","preview":"pic-east142x-s.webp"},"east143":{"title":"东大殿唐代覆盆莲花柱础二","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E5%94%90%E4%BB%A3%E8%A6%86%E7%9B%86%E8%8E%B2%E8%8A%B1%E6%9F%B1%E7%A1%80%E4%BA%8C.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":960,"h":720,"src":"pic-east143.webp","preview":"pic-east143-s.webp"},"east144":{"title":"东大殿左侧塑像","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E5%B7%A6%E4%BE%A7%E5%A1%91%E5%83%8F.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":960,"h":720,"src":"pic-east144.webp","preview":"pic-east144-s.webp"},"east145":{"title":"东大殿左侧罗汉塑像","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E5%B7%A6%E4%BE%A7%E7%BD%97%E6%B1%89%E5%A1%91%E5%83%8F.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":960,"h":720,"src":"pic-east145.webp","preview":"pic-east145-s.webp"},"east146":{"title":"东大殿左侧罗汉塑像二","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E5%B7%A6%E4%BE%A7%E7%BD%97%E6%B1%89%E5%A1%91%E5%83%8F%E4%BA%8C.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":960,"h":720,"src":"pic-east146.webp","preview":"pic-east146-s.webp"},"east147x":{"title":"东大殿左侧面","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E5%B7%A6%E4%BE%A7%E9%9D%A2.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1440,"h":1080,"src":"pic-east147x.webp","preview":"pic-east147x-s.webp"},"east148x":{"title":"东大殿平闇","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E5%B9%B3%E9%97%87.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1440,"h":1080,"src":"pic-east148x.webp","preview":"pic-east148x-s.webp"},"east149":{"title":"东大殿平闇二","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E5%B9%B3%E9%97%87%E4%BA%8C.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1440,"h":1080,"src":"pic-east149.webp","preview":"pic-east149-s.webp"},"east150":{"title":"东大殿文殊菩萨特写","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E6%96%87%E6%AE%8A%E8%8F%A9%E8%90%A8%E7%89%B9%E5%86%99.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-east150.webp","preview":"pic-east150-s.webp"},"east151":{"title":"东大殿普贤菩萨特写","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E6%99%AE%E8%B4%A4%E8%8F%A9%E8%90%A8%E7%89%B9%E5%86%99.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-east151.webp"},"east152":{"title":"东大殿柱头铺作侧面视角","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E6%9F%B1%E5%A4%B4%E9%93%BA%E4%BD%9C%E4%BE%A7%E9%9D%A2%E8%A7%86%E8%A7%92.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1080,"h":1440,"src":"pic-east152.webp","preview":"pic-east152-s.webp"},"east153":{"title":"东大殿柱头铺作正面视角","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E6%9F%B1%E5%A4%B4%E9%93%BA%E4%BD%9C%E6%AD%A3%E9%9D%A2%E8%A7%86%E8%A7%92.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1080,"h":1440,"src":"pic-east153.webp","preview":"pic-east153-s.webp"},"east154":{"title":"东大殿补间铺作正面视角","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E8%A1%A5%E9%97%B4%E9%93%BA%E4%BD%9C%E6%AD%A3%E9%9D%A2%E8%A7%86%E8%A7%92.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1080,"h":1440,"src":"pic-east154.webp","preview":"pic-east154-s.webp"},"east155":{"title":"东大殿转角铺作","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E8%BD%AC%E8%A7%92%E9%93%BA%E4%BD%9C.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1080,"h":1440,"src":"pic-east155.webp","preview":"pic-east155-s.webp"},"east156":{"title":"东大殿转角铺作二","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E8%BD%AC%E8%A7%92%E9%93%BA%E4%BD%9C%E4%BA%8C.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-east156.webp","preview":"pic-east156-s.webp"},"east157x":{"title":"东大殿转角铺作侧面视角","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E8%BD%AC%E8%A7%92%E9%93%BA%E4%BD%9C%E4%BE%A7%E9%9D%A2%E8%A7%86%E8%A7%92.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1440,"h":1080,"src":"pic-east157x.webp","preview":"pic-east157x-s.webp"},"east158x":{"title":"东大殿铺作层侧面视角","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E9%93%BA%E4%BD%9C%E5%B1%82%E4%BE%A7%E9%9D%A2%E8%A7%86%E8%A7%92.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1440,"h":1080,"src":"pic-east158x.webp","preview":"pic-east158x-s.webp"},"east159":{"title":"东大殿铺作层侧面视角二","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%B8%9C%E5%A4%A7%E6%AE%BF%E9%93%BA%E4%BD%9C%E5%B1%82%E4%BE%A7%E9%9D%A2%E8%A7%86%E8%A7%92%E4%BA%8C.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":960,"h":720,"src":"pic-east159.webp","preview":"pic-east159-s.webp"},"east162":{"title":"五尊主像之一-弥勒佛","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%BA%94%E5%B0%8A%E4%B8%BB%E5%83%8F%E4%B9%8B%E4%B8%80-%E5%BC%A5%E5%8B%92%E4%BD%9B.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-east162.webp","preview":"pic-east162-s.webp"},"east163":{"title":"佛坛正中 · 释迦牟尼佛","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%BA%94%E5%B0%8A%E4%B8%BB%E5%83%8F%E4%B9%8B%E4%B8%80-%E9%87%8A%E8%BF%A6%E6%91%A9%E5%B0%BC%E4%BD%9B.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-east163.webp","preview":"pic-east163-s.webp"},"east164":{"title":"五尊主像之一-阿弥陀佛","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%BA%94%E5%B0%8A%E4%B8%BB%E5%83%8F%E4%B9%8B%E4%B8%80-%E9%98%BF%E5%BC%A5%E9%99%80%E4%BD%9B.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-east164.webp","preview":"pic-east164-s.webp"},"east165":{"title":"五尊主像最右端-普贤菩萨","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%BA%94%E5%B0%8A%E4%B8%BB%E5%83%8F%E6%9C%80%E5%8F%B3%E7%AB%AF-%E6%99%AE%E8%B4%A4%E8%8F%A9%E8%90%A8.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":960,"h":720,"src":"pic-east165.webp","preview":"pic-east165-s.webp"},"east166":{"title":"五尊主像最左端-文殊菩萨","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%BA%94%E5%B0%8A%E4%B8%BB%E5%83%8F%E6%9C%80%E5%B7%A6%E7%AB%AF-%E6%96%87%E6%AE%8A%E8%8F%A9%E8%90%A8.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":960,"h":720,"src":"pic-east166.webp","preview":"pic-east166-s.webp"},"east167":{"title":"代州都督供军使题记","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E4%BB%A3%E5%B7%9E%E9%83%BD%E7%9D%A3%E4%BE%9B%E5%86%9B%E4%BD%BF%E9%A2%98%E8%AE%B0.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1688,"h":2250,"src":"pic-east167.webp","preview":"pic-east167-s.webp"},"east168x":{"title":"内柱列南梢间壁画","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E5%86%85%E6%9F%B1%E5%88%97%E5%8D%97%E7%A8%8D%E9%97%B4%E5%A3%81%E7%94%BB.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1440,"h":804,"src":"pic-east168x.webp","preview":"pic-east168x-s.webp"},"east170x":{"title":"内槽西侧北梢间栱眼壁画","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E5%86%85%E6%A7%BD%E8%A5%BF%E4%BE%A7%E5%8C%97%E6%A2%A2%E9%97%B4%E6%A0%B1%E7%9C%BC%E5%A3%81%E7%94%BB.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1440,"h":744,"src":"pic-east170x.webp","preview":"pic-east170x-s.webp"},"east173":{"title":"内槽西侧北梢间栱眼壁画特写三","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E5%86%85%E6%A7%BD%E8%A5%BF%E4%BE%A7%E5%8C%97%E6%A2%A2%E9%97%B4%E6%A0%B1%E7%9C%BC%E5%A3%81%E7%94%BB%E7%89%B9%E5%86%99%E4%B8%89.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":960,"h":720,"src":"pic-east173.webp","preview":"pic-east173-s.webp"},"east175x":{"title":"内槽西侧南次间宋代壁画","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E5%86%85%E6%A7%BD%E8%A5%BF%E4%BE%A7%E5%8D%97%E6%AC%A1%E9%97%B4%E5%AE%8B%E4%BB%A3%E5%A3%81%E7%94%BB.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1440,"h":826,"src":"pic-east175x.webp","preview":"pic-east175x-s.webp"},"east176x":{"title":"内槽西侧明间宋代壁画","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E5%86%85%E6%A7%BD%E8%A5%BF%E4%BE%A7%E6%98%8E%E9%97%B4%E5%AE%8B%E4%BB%A3%E5%A3%81%E7%94%BB.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1440,"h":763,"src":"pic-east176x.webp","preview":"pic-east176x-s.webp"},"east178x":{"title":"内槽西侧明间宋代壁画特写二","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E5%86%85%E6%A7%BD%E8%A5%BF%E4%BE%A7%E6%98%8E%E9%97%B4%E5%AE%8B%E4%BB%A3%E5%A3%81%E7%94%BB%E7%89%B9%E5%86%99%E4%BA%8C.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1440,"h":1080,"src":"pic-east178x.webp","preview":"pic-east178x-s.webp"},"east179":{"title":"功德主故右军中尉王题记","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E5%8A%9F%E5%BE%B7%E4%B8%BB%E6%95%85%E5%8F%B3%E5%86%9B%E4%B8%AD%E5%B0%89%E7%8E%8B%E9%A2%98%E8%AE%B0.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1688,"h":2250,"src":"pic-east179.webp","preview":"pic-east179-s.webp"},"east180x":{"title":"北次间栱眼壁画","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E5%8C%97%E6%AC%A1%E9%97%B4%E6%A0%B1%E7%9C%BC%E5%A3%81%E7%94%BB.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1440,"h":758,"src":"pic-east180x.webp","preview":"pic-east180x-s.webp"},"east182":{"title":"北次间栱眼壁画特写","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E5%8C%97%E6%AC%A1%E9%97%B4%E6%A0%B1%E7%9C%BC%E5%A3%81%E7%94%BB%E7%89%B9%E5%86%99.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":960,"h":720,"src":"pic-east182.webp","preview":"pic-east182-s.webp"},"east183":{"title":"奉为国敬造佛殿柒间题记","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E5%A5%89%E4%B8%BA%E5%9B%BD%E6%95%AC%E9%80%A0%E4%BD%9B%E6%AE%BF%E6%9F%92%E9%97%B4%E9%A2%98%E8%AE%B0.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1688,"h":2250,"src":"pic-east183.webp","preview":"pic-east183-s.webp"},"east184":{"title":"敕河东节度观察处置等使题记","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E6%95%95%E6%B2%B3%E4%B8%9C%E8%8A%82%E5%BA%A6%E8%A7%82%E5%AF%9F%E5%A4%84%E7%BD%AE%E7%AD%89%E4%BD%BF%E9%A2%98%E8%AE%B0.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1688,"h":2250,"src":"pic-east184.webp","preview":"pic-east184-s.webp"},"east185":{"title":"文殊菩萨组群","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E6%96%87%E6%AE%8A%E8%8F%A9%E8%90%A8%E7%BB%84%E7%BE%A4.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-east185.webp","preview":"pic-east185-s.webp"},"east186":{"title":"普贤菩萨组群","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E6%99%AE%E8%B4%A4%E8%8F%A9%E8%90%A8%E7%BB%84%E7%BE%A4.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-east186.webp","preview":"pic-east186-s.webp"},"east187":{"title":"普贤菩萨组群白象特写","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E6%99%AE%E8%B4%A4%E8%8F%A9%E8%90%A8%E7%BB%84%E7%BE%A4%E7%99%BD%E8%B1%A1%E7%89%B9%E5%86%99.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-east187.webp"},"east188x":{"title":"东大殿南端与铁钟","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E6%9D%B1%E5%A4%A7%E6%AE%BF.jpg","author":"超脫飘逸","li":"CC BY-SA 4.0","w":720,"h":540,"src":"pic-east188x.webp"},"east39":{"title":"佛光真容禅寺匾额侧视","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Wutai_Foguang_Si_2013.08.28_11-01-30.jpg","author":"Zhangzhugang","li":"CC BY-SA 3.0","w":960,"h":640,"src":"pic-east39.webp","preview":"pic-east39-s.webp"},"east7":{"title":"东大殿外檐","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:DSF9140-3_(44229116381).jpg","author":"marroyo12","li":"CC BY 2.0","w":960,"h":762,"src":"pic-east7.webp","preview":"pic-east7-s.webp"},"east88":{"title":"梁底墨迹与平闇","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Wutai_Foguang_Si_2013.08.28_11-23-31.jpg","author":"Zhangzhugang","li":"CC BY-SA 3.0","w":960,"h":640,"src":"pic-east88.webp","preview":"pic-east88-s.webp"},"east90x":{"title":"前檐与当心间板门","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Wutai_Foguang_Si_2013.08.28_11-24-21.jpg","author":"Zhangzhugang","li":"CC BY-SA 3.0","w":1440,"h":960,"src":"pic-east90x.webp","preview":"pic-east90x-s.webp"},"east92x":{"title":"门槛和门颊","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Wutai_Foguang_Si_2013.08.28_11-28-16.jpg","author":"Zhangzhugang","li":"CC BY-SA 3.0","w":1440,"h":960,"src":"pic-east92x.webp","preview":"pic-east92x-s.webp"},"east96x":{"title":"檐下铺作","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Wutai_Foguang_Si_2013.08.28_11-29-30.jpg","author":"Zhangzhugang","li":"CC BY-SA 3.0","w":1440,"h":960,"src":"pic-east96x.webp","preview":"pic-east96x-s.webp"},"east99":{"title":"翼角仰视","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Wutai_Foguang_Si_2013.08.28_11-30-04.jpg","author":"Zhangzhugang","li":"CC BY-SA 3.0","w":960,"h":640,"src":"pic-east99.webp","preview":"pic-east99-s.webp"},"ink":{"title":"图十九 · 槽内明栿下题字","kind":"调查图","url":"https://m.thepaper.cn/baijiahao_13478440","author":"梁思成《记五台山佛光寺建筑》","li":"","w":1033,"h":1401,"src":"pic-ink.svg"},"liang288":{"title":"图一 · 寺院平面略图","kind":"调查图","url":"https://m.thepaper.cn/baijiahao_13478440","author":"梁思成《记五台山佛光寺建筑》","li":"","w":578,"h":781,"src":"pic-liang288.svg"},"liang296":{"title":"图二十 · 大中经幢","kind":"调查图","url":"https://m.thepaper.cn/baijiahao_13478440","author":"梁思成《记五台山佛光寺建筑》","li":"","w":578,"h":1667,"src":"pic-liang296.svg"},"liang315":{"title":"图二 · 立面与纵剖面","kind":"调查图","url":"https://m.thepaper.cn/baijiahao_13478440","author":"梁思成《记五台山佛光寺建筑》","li":"","w":578,"h":395,"src":"pic-liang315.svg"},"liang320":{"title":"图三 · 南侧立面","kind":"调查图","url":"https://m.thepaper.cn/baijiahao_13478440","author":"梁思成《记五台山佛光寺建筑》","li":"","w":497,"h":345,"src":"pic-liang320.svg"},"liang323":{"title":"图四 · 平面与仰视平面","kind":"调查图","url":"https://m.thepaper.cn/baijiahao_13478440","author":"梁思成《记五台山佛光寺建筑》","li":"","w":1080,"h":665,"src":"pic-liang323.svg"},"liang325":{"title":"图五 · 横剖面","kind":"调查图","url":"https://m.thepaper.cn/baijiahao_13478440","author":"梁思成《记五台山佛光寺建筑》","li":"","w":569,"h":401,"src":"pic-liang325.svg"},"liang331":{"title":"图六 · 草架与叉手","kind":"调查图","url":"https://m.thepaper.cn/baijiahao_13478440","author":"梁思成《记五台山佛光寺建筑》","li":"","w":553,"h":343,"src":"pic-liang331.svg"},"liang332":{"title":"图十一 · 外槽明栿","kind":"调查图","url":"https://m.thepaper.cn/baijiahao_13478440","author":"梁思成《记五台山佛光寺建筑》","li":"","w":535,"h":370,"src":"pic-liang332.svg"},"liang337":{"title":"图十二 · 内槽明栿","kind":"调查图","url":"https://m.thepaper.cn/baijiahao_13478440","author":"梁思成《记五台山佛光寺建筑》","li":"","w":535,"h":383,"src":"pic-liang337.svg"},"liang349":{"title":"图八 · 莲花柱础","kind":"调查图","url":"https://m.thepaper.cn/baijiahao_13478440","author":"梁思成《记五台山佛光寺建筑》","li":"","w":395,"h":505,"src":"pic-liang349.svg"},"liang362":{"title":"图九 · 鸱吻","kind":"调查图","url":"https://m.thepaper.cn/baijiahao_13478440","author":"梁思成《记五台山佛光寺建筑》","li":"","w":551,"h":716,"src":"pic-liang362.svg"},"liang393":{"title":"图十 · 转角铺作","kind":"调查图","url":"https://m.thepaper.cn/baijiahao_13478440","author":"梁思成《记五台山佛光寺建筑》","li":"","w":950,"h":608,"src":"pic-liang393.svg"},"liang417":{"title":"外檐柱头铺作","kind":"调查图","url":"https://m.thepaper.cn/baijiahao_13478440","author":"梁思成《记五台山佛光寺建筑》","li":"","w":904,"h":664,"src":"pic-liang417.svg"},"liang439":{"title":"外檐补间铺作","kind":"调查图","url":"https://m.thepaper.cn/baijiahao_13478440","author":"梁思成《记五台山佛光寺建筑》","li":"","w":657,"h":550,"src":"pic-liang439.svg"},"liang450":{"title":"内槽柱头铺作","kind":"调查图","url":"https://m.thepaper.cn/baijiahao_13478440","author":"梁思成《记五台山佛光寺建筑》","li":"","w":748,"h":620,"src":"pic-liang450.svg"},"paper2":{"title":"图二 · 五代题记","kind":"文献图版","url":"https://www.sohu.com/a/683414712_121124715","author":"罗哲文《文物》1965 年第 4 期","li":"","w":405,"h":456,"src":"pic-paper2.svg"},"paper3":{"title":"图三 · 乾符五年（图注公元年有误）","kind":"文献图版","url":"https://www.sohu.com/a/683414712_121124715","author":"罗哲文《文物》1965 年第 4 期","li":"","w":318,"h":667,"src":"pic-paper3.svg"},"paper4":{"title":"图四 · 咸通七年（图注公元年有误）","kind":"文献图版","url":"https://www.sohu.com/a/683414712_121124715","author":"罗哲文《文物》1965 年第 4 期","li":"","w":323,"h":288,"src":"pic-paper4.svg"},"paper6":{"title":"图五 · 咸通八年（图注公元年有误）","kind":"文献图版","url":"https://www.sohu.com/a/683414712_121124715","author":"罗哲文《文物》1965 年第 4 期","li":"","w":287,"h":474,"src":"pic-paper6.svg"},"site121":{"title":"祖师塔与关帝殿","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA-4.jpg","author":"Fymking","li":"CC BY-SA 4.0","w":960,"h":638,"src":"pic-site121.webp","preview":"pic-site121-s.webp"},"site126x":{"title":"唐大中十一年经幢奉为国及法界众生特写","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E5%94%90%E5%A4%A7%E4%B8%AD%E5%8D%81%E4%B8%80%E5%B9%B4%E7%BB%8F%E5%B9%A2%E5%A5%89%E4%B8%BA%E5%9B%BD%E5%8F%8A%E6%B3%95%E7%95%8C%E4%BC%97%E7%94%9F%E7%89%B9%E5%86%99.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1080,"h":1440,"src":"pic-site126x.webp","preview":"pic-site126x-s.webp"},"site127":{"title":"唐大中十一年经幢底部侧面特写","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E5%94%90%E5%A4%A7%E4%B8%AD%E5%8D%81%E4%B8%80%E5%B9%B4%E7%BB%8F%E5%B9%A2%E5%BA%95%E9%83%A8%E4%BE%A7%E9%9D%A2%E7%89%B9%E5%86%99.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":960,"h":1022,"src":"pic-site127.webp","preview":"pic-site127-s.webp"},"site128":{"title":"唐大中十一年经幢底部右面","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E5%94%90%E5%A4%A7%E4%B8%AD%E5%8D%81%E4%B8%80%E5%B9%B4%E7%BB%8F%E5%B9%A2%E5%BA%95%E9%83%A8%E5%8F%B3%E9%9D%A2.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":660,"src":"pic-site128.webp","preview":"pic-site128-s.webp"},"site129x":{"title":"唐大中十一年经幢特写","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E5%94%90%E5%A4%A7%E4%B8%AD%E5%8D%81%E4%B8%80%E5%B9%B4%E7%BB%8F%E5%B9%A2%E7%89%B9%E5%86%99.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1687,"h":2250,"src":"pic-site129x.webp","preview":"pic-site129x-s.webp"},"site130":{"title":"唐大中十一年经幢顶部东面","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E5%94%90%E5%A4%A7%E4%B8%AD%E5%8D%81%E4%B8%80%E5%B9%B4%E7%BB%8F%E5%B9%A2%E9%A1%B6%E9%83%A8%E4%B8%9C%E9%9D%A2.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-site130.webp","preview":"pic-site130-s.webp"},"site132":{"title":"唐大中十一年经幢顶部特写","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E5%94%90%E5%A4%A7%E4%B8%AD%E5%8D%81%E4%B8%80%E5%B9%B4%E7%BB%8F%E5%B9%A2%E9%A1%B6%E9%83%A8%E7%89%B9%E5%86%99.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-site132.webp","preview":"pic-site132-s.webp"},"site133":{"title":"唐大中十一年经幢顶部西面","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E5%94%90%E5%A4%A7%E4%B8%AD%E5%8D%81%E4%B8%80%E5%B9%B4%E7%BB%8F%E5%B9%A2%E9%A1%B6%E9%83%A8%E8%A5%BF%E9%9D%A2.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-site133.webp","preview":"pic-site133-s.webp"},"site134":{"title":"山门","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E5%B1%B1%E9%97%A8.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":960,"h":720,"src":"pic-site134.webp","preview":"pic-site134-s.webp"},"site135":{"title":"左侧面厢房","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E5%B7%A6%E4%BE%A7%E9%9D%A2%E5%8E%A2%E6%88%BF.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":960,"h":720,"src":"pic-site135.webp","preview":"pic-site135-s.webp"},"site138":{"title":"第二层平台右面","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E7%AC%AC%E4%BA%8C%E5%B1%82%E5%B9%B3%E5%8F%B0%E5%8F%B3%E9%9D%A2.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":960,"h":720,"src":"pic-site138.webp","preview":"pic-site138-s.webp"},"site139":{"title":"第二层平台左面","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E7%AC%AC%E4%BA%8C%E5%B1%82%E5%B9%B3%E5%8F%B0%E5%B7%A6%E9%9D%A2.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":960,"h":720,"src":"pic-site139.webp","preview":"pic-site139-s.webp"},"site140":{"title":"窑洞与券门","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E5%83%A7%E6%88%BF-%E6%B5%81%E6%B5%AA%E7%9A%84%E7%8B%97%E7%8B%97_-_panoramio_-_aisccd.jpg","author":"aisccd","li":"CC BY 3.0","w":960,"h":539,"src":"pic-site140.webp","preview":"pic-site140-s.webp"},"site141":{"title":"第二进东侧窑洞","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E5%83%A7%E6%88%BF-%E6%B5%81%E6%B5%AA%E7%9A%84%E7%8B%97%E7%8B%97_-_panoramio.jpg","author":"aisccd","li":"CC BY 3.0","w":960,"h":540,"src":"pic-site141.webp","preview":"pic-site141-s.webp"},"site15":{"title":"山门内侧的佛光寺匾","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Wutai_Foguang_Si_2013.08.28_10-46-16.jpg","author":"Zhangzhugang","li":"CC BY-SA 3.0","w":960,"h":640,"src":"pic-site15.webp","preview":"pic-site15-s.webp"},"site16":{"title":"山门内侧彩绘","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Wutai_Foguang_Si_2013.08.28_10-46-32.jpg","author":"Zhangzhugang","li":"CC BY-SA 3.0","w":960,"h":640,"src":"pic-site16.webp","preview":"pic-site16-s.webp"},"site17x":{"title":"第一进 · 乾符经幢","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Wutai_Foguang_Si_2013.08.28_10-47-12.jpg","author":"Zhangzhugang","li":"CC BY-SA 3.0","w":960,"h":1440,"src":"pic-site17x.webp","preview":"pic-site17x-s.webp"},"site19":{"title":"乾符经幢底部","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Wutai_Foguang_Si_2013.08.28_10-47-31.jpg","author":"Zhangzhugang","li":"CC BY-SA 3.0","w":960,"h":640,"src":"pic-site19.webp","preview":"pic-site19-s.webp"},"site22":{"title":"乾符经幢及幢刹","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Wutai_Foguang_Si_2013.08.28_10-53-51.jpg","author":"Zhangzhugang","li":"CC BY-SA 3.0","w":500,"h":750,"src":"pic-site22.webp","preview":"pic-site22-s.webp"},"site26":{"title":"大中经幢与正匾","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Wutai_Foguang_Si_2013.08.28_10-57-45.jpg","author":"Zhangzhugang","li":"CC BY-SA 3.0","w":500,"h":750,"src":"pic-site26.webp"},"site48":{"title":"山门与影壁侧面","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Wutai_Foguang_Si_2013.08.28_11-43-50.jpg","author":"Zhangzhugang","li":"CC BY-SA 3.0","w":960,"h":640,"src":"pic-site48.webp","preview":"pic-site48-s.webp"},"site49":{"title":"影壁与台阶","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Wutai_Foguang_Si_2013.08.28_11-44-36.jpg","author":"Zhangzhugang","li":"CC BY-SA 3.0","w":960,"h":640,"src":"pic-site49.webp","preview":"pic-site49-s.webp"},"site5":{"title":"门洞与院落","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Foguang_Temple_Living_Area_(27765504189).jpg","author":"marroyo12","li":"CC BY 2.0","w":500,"h":750,"src":"pic-site5.webp","preview":"pic-site5-s.webp"},"site51":{"title":"山门 · 正面","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Wutai_Foguang_Si_2013.08.28_11-59-17.jpg","author":"Zhangzhugang","li":"CC BY-SA 3.0","w":960,"h":640,"src":"pic-site51.webp","preview":"pic-site51-s.webp"},"site52x":{"title":"山门 · 屋架","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Wutai_Foguang_Si_2013.08.28_12-07-02.jpg","author":"Zhangzhugang","li":"CC BY-SA 3.0","w":1440,"h":960,"src":"pic-site52x.webp","preview":"pic-site52x-s.webp"},"site53x":{"title":"山门内壁与梁上彩绘","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Wutai_Foguang_Si_2013.08.28_12-07-08.jpg","author":"Zhangzhugang","li":"CC BY-SA 3.0","w":1440,"h":960,"src":"pic-site53x.webp","preview":"pic-site53x-s.webp"},"site55":{"title":"伽蓝殿 · 正面","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:Wutai_Foguang_Si_2013.08.28_12-10-41.jpg","author":"Zhangzhugang","li":"CC BY-SA 3.0","w":960,"h":640,"src":"pic-site55.webp","preview":"pic-site55-s.webp"},"ta19":{"title":"祖师塔侧面","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E7%A5%96%E5%B8%88%E5%A1%94%E4%BE%A7%E9%9D%A2.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-ta19.webp","preview":"pic-ta19-s.webp"},"ta20":{"title":"祖师塔内部塑像","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E7%A5%96%E5%B8%88%E5%A1%94%E5%86%85%E9%83%A8%E5%A1%91%E5%83%8F.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":960,"h":720,"src":"pic-ta20.webp","preview":"pic-ta20-s.webp"},"ta21x":{"title":"祖师塔右侧经幢","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E7%A5%96%E5%B8%88%E5%A1%94%E5%8F%B3%E4%BE%A7%E7%BB%8F%E5%B9%A2.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1080,"h":1440,"src":"pic-ta21x.webp","preview":"pic-ta21x-s.webp"},"ta22":{"title":"祖师塔正面","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E7%A5%96%E5%B8%88%E5%A1%94%E6%AD%A3%E9%9D%A2.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-ta22.webp","preview":"pic-ta22-s.webp"},"ta23":{"title":"祖师塔顶部","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E7%A5%96%E5%B8%88%E5%A1%94%E9%A1%B6%E9%83%A8.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-ta23.webp","preview":"pic-ta23-s.webp"},"wen40x":{"title":"文殊殿","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E6%96%87%E6%AE%8A%E6%AE%BF.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1440,"h":1080,"src":"pic-wen40x.webp","preview":"pic-wen40x-s.webp"},"wen41x":{"title":"文殊殿内部","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E6%96%87%E6%AE%8A%E6%AE%BF%E5%86%85%E9%83%A8.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1440,"h":1080,"src":"pic-wen41x.webp","preview":"pic-wen41x-s.webp"},"wen42x":{"title":"文殊殿叉手","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E6%96%87%E6%AE%8A%E6%AE%BF%E5%8F%89%E6%89%8B.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1440,"h":1080,"src":"pic-wen42x.webp","preview":"pic-wen42x-s.webp"},"wen44x":{"title":"文殊殿文殊菩萨造像特写","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E6%96%87%E6%AE%8A%E6%AE%BF%E6%96%87%E6%AE%8A%E8%8F%A9%E8%90%A8%E9%80%A0%E5%83%8F%E7%89%B9%E5%86%99.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1080,"h":1440,"src":"pic-wen44x.webp","preview":"pic-wen44x-s.webp"},"wen45x":{"title":"文殊殿柱头和补间铺作","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E6%96%87%E6%AE%8A%E6%AE%BF%E6%9F%B1%E5%A4%B4%E5%92%8C%E8%A1%A5%E9%97%B4%E9%93%BA%E4%BD%9C.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1440,"h":1080,"src":"pic-wen45x.webp","preview":"pic-wen45x-s.webp"},"wen46x":{"title":"文殊殿柱础","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E6%96%87%E6%AE%8A%E6%AE%BF%E6%9F%B1%E7%A1%80.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1440,"h":1080,"src":"pic-wen46x.webp","preview":"pic-wen46x-s.webp"},"wen47x":{"title":"文殊殿梁架","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E6%96%87%E6%AE%8A%E6%AE%BF%E6%A2%81%E6%9E%B6.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1440,"h":1080,"src":"pic-wen47x.webp","preview":"pic-wen47x-s.webp"},"wen48":{"title":"文殊殿牵狮于阗王","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E6%96%87%E6%AE%8A%E6%AE%BF%E7%89%B5%E7%8B%AE%E4%BA%8E%E9%98%97%E7%8E%8B.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-wen48.webp","preview":"pic-wen48-s.webp"},"wen49":{"title":"文殊殿胁侍菩萨特写","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E6%96%87%E6%AE%8A%E6%AE%BF%E8%83%81%E4%BE%8D%E8%8F%A9%E8%90%A8%E7%89%B9%E5%86%99.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-wen49.webp"},"wen50":{"title":"文殊殿胁侍菩萨特写二","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E6%96%87%E6%AE%8A%E6%AE%BF%E8%83%81%E4%BE%8D%E8%8F%A9%E8%90%A8%E7%89%B9%E5%86%99%E4%BA%8C.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":500,"h":667,"src":"pic-wen50.webp"},"wen51x":{"title":"文殊殿里转铺作","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E6%96%87%E6%AE%8A%E6%AE%BF%E9%87%8C%E8%BD%AC%E9%93%BA%E4%BD%9C.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":1440,"h":1080,"src":"pic-wen51x.webp","preview":"pic-wen51x-s.webp"},"wen52":{"title":"文殊殿金代文殊造像群","kind":"现场照片","url":"https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%85%89%E5%AF%BA%E6%96%87%E6%AE%8A%E6%AE%BF%E9%87%91%E4%BB%A3%E6%96%87%E6%AE%8A%E9%80%A0%E5%83%8F%E7%BE%A4.jpg","author":"Patrick20242023","li":"CC BY-SA 4.0","w":960,"h":720,"src":"pic-wen52.webp","preview":"pic-wen52-s.webp"}};
;
// catalog
'use strict';
const refs={
 qianYear:['名古屋大学 · 《资治通鉴》卷二百五十三纪年','https://toyoshi.lit.nagoya-u.ac.jp/maruha/siryo/tongjian5.html'],
 bracketScale:['东大殿研讨会图版 · 铺作与材分，第 27–28 页','https://www.kaah.or.kr/download/mailing/kaah_seminar_presentation1_1.pdf#page=27'],
 recordB:['东大殿研讨会图版 · 柱生起推测表，第 32 页','https://www.kaah.or.kr/download/mailing/kaah_seminar_presentation1_1.pdf#page=32'],
 frameSheet:['东大殿研讨会图版 · 剖面标高，第 33–34 页','https://www.kaah.or.kr/download/mailing/kaah_seminar_presentation1_1.pdf#page=34'],
 avgDpm:['故宫博物院 · 柱头测量均值与屋架分析，第 10 页','https://www.dpm.org.cn/Uploads/File/pdf/9e/dc/5d/9edc5d81a97c78e43173912d114a38dc.pdf'],
 wang:['Xiaolu Wang · 佛光寺航拍与平面，第 5–8 页','https://etheses.whiterose.ac.uk/id/eprint/34302/1/Reinterpreting%20Foguang%20Monastery%2C%20A%20Revered%20Tang%20Legacy%20in%20China%20%28Xiaolu%20Wang%29.pdf#page=36'],
 wangPillar:['Xiaolu Wang · 三座经幢图，第 230–233 页','https://etheses.whiterose.ac.uk/id/eprint/34302/1/Reinterpreting%20Foguang%20Monastery%2C%20A%20Revered%20Tang%20Legacy%20in%20China%20%28Xiaolu%20Wang%29.pdf#page=261'],
 plaque1:['东大殿建置沿革研究 · 正匾与重修','https://www.sohu.com/a/245734528_170361'],
 plaque2:['佛光真容禅寺匾与本随题名','https://m.sohu.com/a/1027135451_121124392/'],
 liang:['梁思成《记五台山佛光寺建筑》','https://m.thepaper.cn/baijiahao_13478440'],
 luo:['罗哲文《文物》1965 年第 4 期','https://www.sohu.com/a/683414712_121124715'],
 rule:['东大殿建筑、像设营造制度与空间关系研究','https://www.sohu.com/a/500196618_121124387'],
 bell:['《故宫学刊》2020 · 铁钟钟裙的比较','https://www.dpm.org.cn/Uploads/File/2021/04/19/u607d477a40cc3.pdf#page=10'],
 ratio:['东大殿台基与开间比例研究 · 第 5.1 节','https://www.weibo.com/ttarticle/p/show?id=2309404780361082340118'],
 old:['《故宫博物院院刊》实测数据解读','https://www.dpm.org.cn/Uploads/pdf/5075/T00028_00.pdf'],
 change:['人民网 · 东大殿门位研究','https://culture.people.com.cn/n1/2020/0801/c1013-31806330.html'],
 build:['东大殿建置沿革研究','https://www.sohu.com/a/245954832_170361'],
 site:['五台文旅 · 佛光寺图录','https://wtwly.chaoxing.com/show/live/detail?id=8274&nodeId='],
 wen:['清华校报 · 文殊殿减柱结构','https://qhbk.tsinghua.edu.cn/xqh/2025-03/07/content_99184025.html'],
 survey:['清华大学团队 · 数字化勘察图版','https://www.kaah.or.kr/download/mailing/kaah_seminar_presentation1_1.pdf#page=16'],
 xz:['《忻州日报》版门题记位置','https://szb.xzrbw.com/app_whlyzk/2025-04/20/content_992337.html'],
 dou:['山西大学 · 古建考察记录','https://archaeology.sxu.edu.cn/rcpy/yxsx/d82f2824206146b59e2c1c6e58d79674.htm'],
 nail:['故宫博物院 · 数门钉','https://img.dpm.org.cn/Uploads/File/2020/04/22/u5e9ffedd0ae61.pdf'],
 art:['东大殿彩塑布局分析','https://ygx.sxu.edu.cn/db/%E6%9C%9F%E5%88%8A/lxs/lxs2022/2209pdf/220924.pdf'],
 scan:['东大殿数字测绘与展示项目','https://isprs-archives.copernicus.org/articles/XLVI-M-1-2021/395/2021/index.html'],
 ground:['佛光寺建筑实录与航拍','https://ny.zdline.cn/app/articleDetail.do?appVer=5.0.0&artId=157859&reqtime=1682599326143&uid=2264380&vcode=216a2a77cd7001c67d1f1f4cbd652b0b'],
 vr:['如视 · 五台县佛光寺实景','https://realsee.cn/dGqqJdgq']
};
const places={},series={};
function place(id,cat,title,era,view,summary,more,img='',links='liang',related='',options={}){
 places[id]={id,cat,title,era,view,summary,more,img:img?img.split(' '):[],links:links.split(' '),related:related?related.split(' '):[],...options};
 (series[cat]??=[]).push(id)
}
const court='三重院落',east='东大殿',writing='梁底与经幢',gates='板门与门颊',frame='木构细读',west='文殊殿',aux='配殿与厢房';
place('all',court,'三重院落','五台县 · 豆村镇',[24,102,126,0,4,24,54],
 '从山门向东，三层台地依山升高。','平面依据营造学社旧图及公开研究重绘。右侧为南，左侧为北。主轴上由西向东可辨认山门、乾符经幢、券洞和东大殿。侧院、地势与建筑间距为近似值。','liang288 east105 east103 east127 site139','site liang wang rule','gate wen front',{map:[0,27]});
place('gate',court,'山门','西侧入口 · 天王殿',[0,-.15,90.76,0,2.13,76,67],
 '穿过门洞，文殊殿在左，伽蓝殿在右。','山门与影壁在寺院西侧。正中拱券内设板门，左右两侧有封闭的半圆券面和圆窗。五间门殿按照片概括，未复刻门内陈设。可沿中轴直行进入第一进。','site51 site134 site15 site16 site52x liang288','site ground wang','gatemural gatebeam screenwall lower wen',{map:[0,76.7],mode:'walk'});
place('screenwall',court,'山门与影壁','寺外 · 回望山门',[10.854,.631,98.628,-1.568,1.314,88.66,78],
 '绕过题有“佛光寺”的影壁，沿台阶进入山门。','影壁与山门隔院相对，图中可比较两面的方位和尺度。题字用排印简体示意，影壁边框、瓦饰和周围地坪为近似造型。','site48 site49 site51','liang ground wang','gate gatebeam',{mode:'walk'});
place('gatemural',court,'山门内壁','由内向西 · 门洞两侧',[0,1.724,73.762,0,2.407,80.374,63],
 '从寺内回望山门，看门洞两边的壁画，再抬头看木纹彩绘。','两侧人物以同一现场照片的不同区域分别近似投映。模型保留拱券内的过梁、门枕和两扇板门。门内设色与题材以原图为准。','site53x site52x site15 site16','site ground','gatebeam screenwall gate',{autoPlate:true,mode:'walk'});
place('gatebeam',court,'山门梁上彩绘','山门 · 抬头看梁',[.126,1.891,76.682,0,5.465,76.652,81],
 '找纵横梁木上的赭黄木纹，再和山门内檐的蓝色彩画对看。','以两种不同的装饰做法作对照。模型以纹路方向和位置提示范围，未按纹样逐线临摹。图版可放大检查彩绘的叠压与剥落。','site52x site53x site16 site15','site ground','gatemural gate enter');
place('lower',court,'乾符经幢','唐 · 乾符四年　877',[.65,1.69,58.9,2,2.42,53.8,61],
 '这座经幢比东大殿前的经幢晚二十年。','位于下院中轴略南，北面正对文殊殿。八角形幢身上有宝盖、短柱和宝珠。此处表现整体轮廓，年代文字为提示。判定东大殿年代时需看上院的大中经幢。','site17x site19 site22 east108 east105 liang288 east127','site wangPillar','column ming court',{map:[2,53.8],mode:'walk'});
place('court',court,'第二进院落','北厢房 · 南厢房',[.3,3.81,31.932,0,5.1,12.3,69],
 '穿过前方券洞，沿石阶登上东大殿前的平台。','北、南厢房隔中庭相对，券洞排布在上层台地的挡土墙前。现场照片可对照窗格、墙面、庭中树木和路径。此处的踏步与券洞尺寸为参照照片的近似值。','site139 site138 east127 site140 site141','site ground','stair north south crossway',{map:[0,22],mode:'walk'});
place('stair',court,'石阶与券洞','第二进至上院',[.06,3.81,17,0,5.32,9.9,62],
 '向前穿过券洞，抬头能看见上院的屋檐。','陡阶与挡土墙共同形成空间转换。模型以三十余级踏步表达这段高差，阶高、栏杆和窑洞细部均作了简化。','east127 site138 site140 site141','liang site','upper column front',{map:[0,9],mode:'walk'});
place('tower',court,'祖师塔','东南隅 · 六角砖塔',[27.81,14.702,-24.09,31.72,15.7,-29.87,55],
 '看六角塔身、叠涩挑檐和上层假门。','祖师塔的下层西面有券门，上层有转角倚柱，重叠砖层向外挑出。塔的具体年代有不同判断，模型只作体量和立面示意。券内塑像可看实拍。','ta19 ta22 ta23 ta20 site121 liang288','site liang wangPillar','archcell ming side',{map:[31.72,-29.87]});
place('front',east,'东大殿','唐 · 大中十一年　857',[19,21,13,0,18.76,-17.5,56],
 '七间面阔，五组板门，单檐庑殿顶。','柱心间距采用 5.04 米与 4.41 米的研究取值，合计约 34.02 × 17.64 米。台基宽按研究所记平均值 40.42 米示意。不同测绘研究的设计值略有出入。柱网取理想轴线，柱身变形、榫卯和历代修补未逐件复原。按 G 选“标高”，可以把前檐八柱的记录值与理想生起比较。','east90x east188x east100x liang315 liang323','rule old ratio dou','inside door dougong postplain painting upper bell',{map:[0,-21.42]});
place('upper',east,'双松与经幢','上院 · 面向东大殿',[-.916,14.661,-.722,-.083,18.529,-13.681,84],
 '从两株油松之间望向大殿，绕开经幢便可继续前行。','上院两株油松、经幢与高台形成大殿前景。松树和围栏定位参考公开影像，只作示意。东大殿初始视角隐藏这对松树，便于查看开间，可从构造分层显示。','east188x east7 site26 east108','site ground wang','enter column bell front',{mode:'walk'});
place('bell',east,'明代铁钟','前檐南端 · 宣德五年　1430',[18.416,15.319,-9.249,16.125,15.29,-10.854,57],
 '在南端直棂窗前看悬钟，留意钟裙下沿的起伏。','宣德五年铁钟可以为明代寺院活动提供纪年。钟裙形状可与《故宫学刊》的例证对照。模型按照片概括钟架、钟身和凸线，不补铸未取得清晰照片的铭文。','east188x east7 east139x','bell plaque2','plaque upper side');
place('enter',east,'东大殿前檐','上院 · 殿前平台',[.46,14.66,-6.627,0,17.47,-14.7,71],
 '沿台阶进入当心间，抬头看木匾和出檐。','殿前台基约高 0.90 米。大字匾、门窗和台阶可以帮助判断空间尺度，不宜把这些构件全部视为唐代遗物。','east130x east39 east129 east100x','site rule','inside plaque bracket door threshold',{mode:'walk'});
place('inside',east,'殿内佛坛','东大殿 · 内槽',[.16,15.63,-13.681,0,17.383,-22.72,71],
 '从前排内柱之间看五组主像与头顶的明栿。','彩塑依组群关系概括塑形，颜色、比例、手印和表情为示意。实拍中可观察主像、胁侍、供养像与佛坛的层次。向左右绕行可走到后槽。','east133 east134 east163 east140 east135','art site liang','beam ceiling saints northsaints southsaints arhat',{mode:'walk'});
place('aisle',east,'前部外槽','东大殿 · 檐柱与内柱之间',[10.891,15.58,-14.77,-4.65,17.56,-14.77,68],
 '回头看门背，再抬头辨认短跨的乳栿。','内外两圈木柱之间是外槽。正面门板以内有一条横向通道，主梁与外圈短梁的衔接可从这里观察。','east135 liang332 liang323','liang build','jamb origin',{mode:'walk'});
place('arhat',east,'南侧外槽','东大殿 · 后世增塑',[13.974,15.543,-18.2,16.306,15.08,-24.674,64],
 '沿山墙排列的罗汉与佛坛主像属于不同阶段。','两山与后墙下有三级砖台。模型按文献所记的二百九十六尊作群体示意。逐层分配、每尊的位置、姿态和设色均属推拟，请用实拍核对原物。','east137x east145 east146 east136','site liang','side inside',{mode:'walk'});
place('side',east,'南山墙','东大殿 · 侧立面',[28.11,15.648,-13.73,17.12,17.552,-19.19,69],
 '看后部高窗、墙脚和檐下的五个柱位。','立面中，红色墙面与下方浅色墙脚分区。两山后部有高直棂窗，可与营造学社侧立面图比对。','east139x east7 liang320','liang','corner tower bell',{mode:'walk'});
place('ridge',east,'屋脊与鸱吻','东大殿 · 屋面',[13.351,29.716,-14.42,7.11,27.504,-21.347,51],
 '沿正脊看两端鸱吻，再沿斜脊望向翼角。','屋面瓦垄、脊线与鸱吻为几何概括。屋面及脊饰有维修历史，仅靠现在的脊饰不能判定下面木构的纪年。','liang362 liang315 east155','site liang','crown truss corner',{mode:'orbit'});
place('crown',frame,'脊中琉璃刹','东大殿 · 正脊中央',[2.591,28.132,-18.457,0,27.896,-21.42,49],
 '从正脊两端的鸱吻移向正中，留意另一个小型刹饰。','东大殿与文殊殿都可见脊中琉璃刹。研究者讨论过两殿脊刹形制和历次修缮的关系。本模型概括分层和位置，颜色及花纹未逐件复刻。','liang315 east7 liang362 wen40x','rule site','ridge wencrown');
place('beam',writing,'梁底 · 宁公遇','北次间北缝 · 明栿',[-7.56,19.177,-22.91,-7.56,20.66,-22.913,65],
 '梁底有“女弟子宁公遇”，到殿前经幢上核对人名和年份。','面对佛坛，由北向南第一道题字梁。梁思成第十九图将“功德主故右军中尉王”与宁公遇记于同梁。人名与大中经幢相合，是推断殿成于 857 年的重要依据。三维字为节录排印，可沿梁滑动查看。','east179 ink east149','liang change rule','column beams beamback',{focus:[-7.56,20.66,-23.018],slide:'beam',pin:[-7.56,20.64,-21.711]});
place('column',writing,'大中经幢','唐 · 大中十一年　857',[1.646,14.72,-1.587,0,14.697,-4.376,59],
 '经幢有纪年，梁底有同一位施主的名字。','经幢离上院阶口约 4.38 米，距殿台西缘约 5.05 米。模型依照片概括八角幢身、莲瓣、石狮、垂饰与小龛。刻文局部取自实拍，位置和朝向近似。点“放大幢面”核对题名与纪年。','site129x site126x site26 site130 site127 site128 site133 site132 liang296','liang rule wangPillar','columnink beam lower ming',{map:[0,-4.376]});
place('columnink',writing,'经幢题名与纪年','大中经幢 · 局部刻文',[.037,14.768,-3.162,0,14.661,-4.141,47],
 '上部读“女弟子佛殿主寧公遇”，右下方读“大中十一年”。','两行文字来自同一张正射角度以外的现场照片。模拟投映把可辨部分集中到一个幢面，朝向、高度、面积和字距有偏差。点幢上题名或大中十一年可分别核对原片的相应区域。','site129x site126x site130 liang296','liang rule wangPillar','column beam lower',{autoPlate:true});
place('beams',writing,'四梁并读','内槽 · 从北向南',[0,15.78,-16.57,0,21.1,-21.44,84],
 '从左到右依次找宁公遇、河东官名、造殿愿文与代州官名。','四处均在四椽明栿下方。请结合营造学社第十九图辨认残字与方位，模型只截取识别度较高的词段，不补写模糊字。','ink east179 east184 east183 east167 east88','liang','beam zheng wish lu');
place('beamback',writing,'梁上 · 宁公遇','北次间北缝 · 已隐藏平闇和屋面',[-5.878,22.667,-19.484,-7.56,21.443,-21.18,57],
 '从上面看梁背与斗、栱。翻到下方，找同一根梁的题字。','这根四椽明栿在平闇下面，上方另见承托构件。这里只能看到梁背轮廓、垫木和斗栱的示意关系。接触面和暗榫没有实测资料，旧测图供比对。','liang337 liang331 liang325 east149','liang old rule','beam ceiling split truss',{strip:true});
place('zheng',writing,'梁底 · 河东官名','当心间北缝 · 明栿',[-2.52,18.918,-20.113,-2.52,20.66,-20.116,63],
 '由北向南第二梁，记录河东节度等职衔。','官职、姓氏与题字的相对位置可用来考察营建背景。人物全名需要另核史籍。','east184 ink','liang','beam wish',{slide:'beam'});
place('wish',writing,'梁底 · 造殿愿文','当心间南缝 · 明栿',[2.52,18.89,-20.194,2.52,20.66,-20.197,68],
 '题字提到造佛殿七间，可与现存面阔相对读。','由北向南第三梁。愿文记录建殿动机，不含可以直接套作建筑年代的数字纪年。不同释文有异读，实拍与旧图均列在下方。','east183 ink','liang','zheng lu',{slide:'beam'});
place('lu',writing,'梁底 · 代州官名','南次间南缝 · 明栿',[7.56,18.64,-20.54,7.56,20.66,-20.543,69],
 '由北向南第四梁，墨书有代州官员职衔。','在这根梁的不同位置记录了参与营建的地方官员等。模型按空间顺序标示，字形、墨色与残损请看实拍。','east167 ink','liang','beams',{slide:'beam'});
place('door',gates,'五道板门','东大殿 · 前檐',[8.32,15.632,-8.575,9.925,15.994,-12.61,62],
 '门扇外有五排门钉，每排十一枚。','每扇五十五枚门钉，门内对应五道横木。门钉和铺首只说明做法，门的使用年代还需要门背题记佐证。中央一对门扇可开合。','east100x east92x east129 east135','liang nail','nails handle threshold doorlab doorrear doorleft jamb year8 origin');
place('doorlab',gates,'拆看板门','前檐 · 单扇构造示意',[6.51,3.29,4.741,0,2.047,-.08,43],
 '点木件或序号，转到背面核对五排门钉与五道横木。','取一扇板门分解，观察门颊、门槛、门轴、横木、门板、门钉与铺首。分开距离仅为辨认构件而设，拼板数量、轴窝及榫卯不作实测复原。两处咸通题记所在的具体门位不同，请返回殿内查看。','east100x east92x east135 paper4 paper6','luo nail liang','door jamb year8 handle nails',{study:'door'});
place('doorrear',gates,'右二次间门背','从殿内看 · 南端板门',[10.053,15.994,-16.699,10.184,15.945,-12.724,68],
 '转身面对门背。原先从殿外看的右门颊，现在位于左手。','站在前槽往西看，咸通七年题字在靠南的门颊上，与门背五道横木分开。点门颊的标注看哪四个字，回到全扇可以核对原来的方位。','east135 paper4 east92x','luo xz liang','jamb doorleft doorlab');
place('doorleft',gates,'左二次间门背','从殿内看 · 北端板门',[-10.052,15.994,-16.699,-10.184,15.945,-12.724,68],
 '到殿内再看北端一对板门，咸通八年题字位于右手边门扇。','调查文章的左右按面对大殿的方向记述。转向门背时左右会对调。门扇和门颊分别有题字，不能把两处日期当作同一构件的纪年。','east135 paper6 paper3','luo xz','year8 qianfu middleback doorrear late');
place('jamb',gates,'门颊 · 咸通七年','右二次间 · 866 年',[12.163,15.47,-13.318,12.163,15.47,-12.743,31],
 '四字在门框立木背面，与人眼同高，全行约十二厘米。','罗哲文记载，右二次间右侧门颊背面有这行字。它表明该处木材至迟在题写时已存在，不能证明门一直在这个位置。图四图注把七年写成 867 年，本页依正文及年号换算取 866 年。','paper4 east135','luo xz build','doorrear year8 late origin',{pin:[12.163,15.47,-12.744]});
place('year8',gates,'门背 · 咸通八年','左二次间 · 867 年',[-11.45,15.48,-13.51,-11.45,15.48,-12.704,36],
 '在左扇背面找日期，注意它与门颊题记相差一年。','据调查原文，三行题字约高十九厘米。模型只排印日期部分。旧图图注的公元年份与纪年不一致，采用正文的 867 年。','paper6 paper3 east135','luo','doorleft jamb qianfu late',{pin:[-11.45,15.48,-12.705]});
place('qianfu',gates,'门颊 · 乾符五年','左二次间 · 878 年',[-12.163,15.901,-13.631,-12.163,15.9,-12.746,38],
 '左门颊距地约两米。图三印作 875 年，乾符五年应为 878 年。','罗哲文记载这段墨迹分三行，述及唐代武官途中到五台参礼。此处据调查保留年号与所在门颊，纪年按《资治通鉴》卷二百五十三校为 878 年。照片中的字距和题记总高未实测，投映只提示位置。下院的乾符四年经幢是另一件文物。','paper3 east135 paper6','luo qianYear','doorleft year8 late lower',{pin:[-12.163,15.90,-12.746],autoPlate:true});
place('middleback',gates,'左次间门背','从殿内看 · 明间北侧',[-5.048,15.87,-16.741,-5.04,15.878,-12.746,66],
 '面向门背时，左手是调查文献中的右门颊和右扇。','到门颊找五代纪年，到它旁边的板门找金代题记。门颊固定在框上，门扇随门轴转动。观察位置参考调查文字，金代字迹这里只排印纪年。','east135 paper2 east100x','luo xz','late goldink doorleft doorlab');
place('late',gates,'门颊 · 五代题记','左次间 · 921、925 年',[-2.958,15.402,-13.348,-2.958,15.4,-12.746,34],
 '天祐十八年两处，同光三年一处。旧图把三段墨书收在一起。','三段文字位于前檐左次间右门颊背面。文献将天祐十八年换算为 921 年，同光三年为 925 年。模型用排印的年号节录和旧图标明大致位置。比较旁边门扇上的两则金代题记时，应分清各自的载体。','paper2 east135','luo','middleback goldink qianfu year8 origin',{pin:[-2.958,15.40,-12.746],autoPlate:true});
place('goldink',gates,'门扇 · 金代题记','左次间 · 1153、1204 年',[-3.832,15.588,-13.763,-3.84,15.575,-12.709,44],
 '在门扇上找天德五年与泰和四年。这里只显示日期节录。','罗哲文在左次间右门背面记录了两则金代墨书。两则文字分别对应 1153 年与 1204 年。具体字形、笔法和字距需用原迹核验。配图中的五代题记在相邻门颊上，不能用作本处字迹的照片。','east135 paper2','luo','middleback late jamb origin');
place('threshold',gates,'门槛与门颊','明间 · 槛前木踏步',[1.736,14.98,-10.759,.555,14.119,-12.464,53],
 '低头看门槛和木踏步，向右看门颊与柱脚的交接。','槛前的小踏步依据 2013 年照片表示。它与台基外的大石阶不同，台阶的宽高为近似值。实拍可放大查木料表面的磨损和开裂。原有木件与后来加设的通行设施应分别观察。','east92x east142x east90x','liang change','enter door base doorlab');
place('handle',gates,'铺首与门环','南次间 · 从殿外看',[5.346,15.748,-11.527,5.052,15.674,-12.557,42],
 '对照两扇的合缝和成对门环。向上、向下可找到门钉。','实拍取自殿前斜视照片。模型概括门环、底盘和连接处，磨损、锈蚀与具体纹饰请看原图。现存五金的年代不能直接套在门板上。','east100x east90x','liang nail','nails door doorlab');
place('nails',gates,'门钉与板缝','右二次间 · 从殿外看',[8.618,16.064,-11.991,8.766,16.03,-12.572,42],
 '顺横向找门钉，顺竖向找板缝。到门背对照横木。','模型以每扇五横排、每排十一枚示意。单枚的直径、钉头起伏和布局细微差异没有逐个量测。正面的门钉和背后横木可在拆解视图里对看。','east100x east135 east92x','nail liang','doorrear handle doorlab threshold');
place('origin',gates,'门位推测','前内柱列 · 假说对照',[9.183,15.653,-9.877,1.418,16.301,-15.729,70],
 '切换门的位置，比较檐柱与门之间能否形成前廊。','研究者依据内柱卯口、封堵木样和乳栿遗迹推测，板门较早时可能在前内柱列，后来外移。此处仅将门窗退后一间，未复原各期柱网、装饰和宗教空间。','liang323 east135 east100x','change build rule','jamb aisle',{shift:true});
place('dougong',frame,'柱头铺作','外檐 · 七铺作',[-4.94,18.487,-8.673,-2.52,20.194,-11.401,54],
 '从柱头向外看两跳华栱，再找两层斜出的下昂。','大栌斗坐在柱头，栱、斗与昂逐层托起深檐。双杪双下昂、用材尺度、华栱与昂的关系可以用于类型比较。断到具体年份仍需题记、经幢等证据。','east152 east153 east96x liang417 east158x','liang dou rule','gonglab bracket corner wenbr',{pin:[-2.52,20.382,-10.45]});
place('gonglab',frame,'拆看柱头铺作','外檐 · 双杪双下昂示意',[-9.463,4.394,5.247,0,1.69,.073,43],
 '先找两跳华栱，再沿两层下昂向内看。点编号可单看一组。','图十和图十一中，第二跳华栱向内连作明乳栿，下昂后尾上方是草乳栿。模型按十一组拆看，通长枋材及两道乳栿只保留部分长度。合拢后按 C，可与调查图叠看。第一跳和前两跳累计在模型中分别取 546、987 毫米，四跳总出取 1974 毫米。研讨会第 27 页表列的外一跳与外二跳平均值分别为 543.4、449.0 毫米。未表示内部榫眼、搭接槽或真实装配次序。','liang417 liang332 east152 east153 east158x','bracketScale liang rule dou','dougong bracket wenbr',{study:'gong'});
place('bracket',frame,'补间铺作','外檐 · 两柱之间',[-5.04,18.783,-8.835,-5.04,20.642,-12.094,46],
 '看两跳华栱下方，阑额上没有与柱头相同的大栌斗。','与邻近的柱头铺作比较。补间铺作从柱头枋间出挑，体量、层数和起点都不同。下方的空隙是辨认它的重要线索。','east154 liang439 east153','liang','dougong corner',{pin:[-5.04,20.47,-11.45]});
place('corner',frame,'转角铺作','东大殿 · 西南角',[21.991,18.532,-7.482,17.572,20.74,-11.755,49],
 '沿角柱向上看，正侧两向构件与四十五度角线相交。','角梁下的铺作同时处理两面出檐。模型表达三个方向和层次，细部交接、斜置榫卯及昂尾以测绘图和照片为准。','east155 east159 east156 east157x east99 liang393','liang','dougong side');
place('base',frame,'覆盆莲花柱础','东大殿 · 前檐柱脚',[-2.024,14.515,-11.557,-2.525,14.083,-12.512,45],
 '在柱脚与方形础石间找一圈凸起的莲瓣。','前檐覆盆上饰有莲瓣。纹样可以辅助比较风格，不能单凭柱础给整座殿定年。模型概括瓣形，原物风化、起脊和雕刻请看照片。','east142x east143 liang349 wen46x','liang','dougong wenbr');
place('postplain',frame,'后檐柱头 · 无卷杀','后檐当心间北缝 · 隐去墙面',[-2.067,18.686,-31.394,-2.52,18.831,-30.24,43],
 '看栌斗下面的一小段圆柱。此处直到柱顶仍接近等径。','后檐当心间北缝、北次间北缝、北梢间北缝三根柱头缺少卷杀。研究者结合木样碳十四分析，提出这三根柱子可能在元代更换。木料年代与具体施工时间需要分开判断。这里仅示意收分差异。旧测图供查方位，三根柱子的判断请查营造制度研究。','liang323 liang325 liang417','rule old liang','postround back origin',{post:true});
place('postround',frame,'后檐柱头 · 卷杀','后檐当心间南缝 · 隐去墙面',[2.973,18.686,-31.394,2.52,18.831,-30.24,43],
 '在同一高度比较相邻柱头，留意栌斗下方的弧线。','卷杀指柱头外轮廓逐渐收小。这里用相邻柱作形态比较，曲线由模型概括。仅凭有无卷杀不能给单根柱子定年，还须结合取样、修缮记录和做法差异。','liang417 liang325 liang323','rule old liang','postplain dougong base',{post:true});
place('ceiling',frame,'平闇与月梁','内槽 · 小方格天花',[-4.867,18.133,-18.017,-4.81,21.929,-21.6,71],
 '格眼上盖板，格眼下是明栿，草栿藏在上方。','平闇由方格和素板构成，局部合成八角小井。打开分层控制，去掉瓦面、椽望和平闇，便能分辨不同高度的承重体系。','east149 east148x liang337 liang450','liang survey','truss beams');
place('truss',frame,'平梁与叉手','草架 · 已揭瓦与平闇',[1.147,24.86,-19.94,-2.52,25.159,-21.476,58],
 '找托住脊槫的一对斜木，再看平梁中央有无直立短柱。','平梁上两根叉手相交托脊，中间不另立侏儒柱。它在早期木构比较中很重要。叉手本身也可见于金代文殊殿，需比较组合方式。','liang331 liang325 wen42x','liang survey','trusslab split wentr',{strip:true});
place('trusslab',frame,'拆看明间梁架','东大殿 · 沿进深看一缝',[37.6,10.17,5.02,0,7.395,1.87,34],
 '从左侧前檐看起，找出平闇上下的两层梁。按序号，再选单看此件。','对照营造学社图五至图七，沿明间的柱缝截取一段梁架。平闇以下看明乳栿、四椽明栿，向上看草栿、平梁、叉手与脊槫。这里省去墙体、瓦面和相邻构架，保留柱的上段、槫的局部与几根椽子。切到殿内可看梁底题记的实际照片。拆开间距和排列顺序只用于辨认。','liang325 liang331 liang332 liang417 east149','liang frameSheet bracketScale','split truss beamback beam gonglab wentr',{study:'bent'});
place('split',frame,'明栿与草栿','东大殿 · 剖视',[22.21,21.002,-20.286,-2.52,20.593,-21.42,48],
 '从侧面辨认上下两层梁架，在构造分层里拖动剖切线。','平闇以下的明栿可从殿内仰望，在平闇之上另有草架承托屋面。剖面为实时裁切，不显示榫卯内部或切面材质。','liang325 liang331 liang332','liang survey','trusslab truss ceiling',{section:0});
place('painting',frame,'栱眼壁画','前内柱列 · 多期遗存',[0,19.377,-20.316,0,19.245,-17.17,53],
 '从殿内向西看，北在右。选开间，近看卷草与说法图。','五间栱眼壁的现场照片逐间近似投映，左右两端是卷草。先看北次间中心的主像，再与明间的圆形画面比较。关闭投映可看壁面与柱枋的关系。木架、抹灰地仗和表层绘画可能属于不同年代，不能用其中一层替代另一层的年代。','east176x east178x east180x east182 east175x east170x east173 east168x','build rule','ceiling beams',{autoPlate:true});
place('wen',west,'文殊殿','金 · 天会十五年　1137',[-4.438,4.874,50.121,-29,4.679,52,60],
 '看悬山顶、正面三间板门和两侧直棂窗。','文殊殿在第一进北侧，面南。此模型以面阔七间、进深四间和减柱体系为主，省略了后期补柱、壁画与陈设细节。','wen40x wen45x wen41x','wen site','weninside wenbr wenlab wencrown front',{map:[-29,52]});
place('weninside',west,'文殊殿内','减柱造 · 四内柱',[-21.971,2.515,52,-29.703,3.764,52,71],
 '看佛坛前的长跨和少量内柱，比较东大殿内槽。','清华测绘记录指出原有四根内柱。减少内柱后，梁枋跨越较大的空间。七尊彩塑在模型中仅以群组位置与基本轮廓示意。','wen41x wen47x wen52 wen44x wen48 wen49 wen50','wen site','wenlong wentr wenrear wenaltar wenpaint inside',{mode:'walk'});
place('wenbr',west,'文殊殿铺作','金代形制对读',[-16.283,4.52,55.834,-19.321,6.332,54.4,55],
 '柱头单杪单下昂，留意当心间和两次间补间的斜栱。','文殊殿柱头五铺作的耍头形似昂嘴，容易误认作另一道下昂。与东大殿对比时，要追踪木料本身的走向。正面中间三间的补间另可见斜栱。具体搭接以实拍为准。','wen45x wen51x wen46x east152','wen site ground','wenlab gonglab dougong wentr');
place('wencrown',west,'文殊殿脊刹','元代修缮线索 · 研究记录',[-25.371,13.306,53.986,-29,13.085,52,51],
 '文殊殿的创建时间与屋脊补配时间相隔两百余年。','据研究记录，文殊殿脊刹曾发现元至正十一年（1351）的文字。此处只表示刹饰形体与位置，未看到题字原件的清晰照片，故不在模型上补写。该纪年不能直接移用于东大殿脊刹。','wen40x liang315 east7','rule site wen','crown wenbr wenlong');
place('wenlab',west,'拆看文殊殿铺作','文殊殿 · 柱头五铺作示意',[-5.29,2.511,4.097,0,.891,.172,43],
 '把真正的斜昂与上方形似昂嘴的耍头分开，再与东大殿比较。','柱头的单杪单下昂可和东大殿的双杪双下昂对读。这个视角只讨论外檐柱头，另有补间斜栱。构件比例和交接采用概括造型，没有复原内部榫眼。','wen45x wen51x east152 liang417','site ground wen','wenbr gonglab wenlong',{study:'wen'});
place('wenlong',west,'文殊殿长跨梁','减柱 · 前后两道内额',[-23.578,4.204,53.387,-24.598,6.123,48.583,76],
 '沿前内柱列的大木看向两端，再回看后排斜材。','据清华校报介绍，主跨梁长约 14.2 米，高 0.75 米、宽 0.53 米，次跨梁长约 13.4 米。模型据此安排前后两处大额，支点、斜材和实际接合仍作示意。实拍包含梁架各向细部，用于对读，不能直接从透视照片量长。','wen47x wen41x wen42x wen51x','wen ground site','weninside wentr wenbr',{mode:'orbit'});
place('wenpaint',west,'文殊殿壁画','两山与后檐 · 罗汉图位置',[-24.5,2.55,39.712,-31.18,2.69,36.68,75],
 '沿山墙看罗汉壁画所在的高度，和东大殿墙下的彩塑比较。','文殊殿两山与后檐的罗汉图在模型里只用色块提示所在区域。第一幅实拍下沿可以看到壁画和后加支柱，照片用于说明这种装饰，并未逐墙对应。','wen47x wen41x east145','site ground wen','weninside wenlong arhat',{mode:'walk'});
place('wentr',west,'文殊殿梁架','明露屋架 · 构造比较',[-25.316,6.328,51.965,-29,9.941,54.4,67],
 '向上可见椽、梁与叉手。','对比东大殿的平闇，文殊殿屋架可在殿内直接仰看。用原物照片核对平梁、斜撑与脊部支承。','wen42x wen47x wen41x liang331','wen liang','truss weninside');
for(const i of [1,2,3,4,5,6,7]){
 let [name,x,y,z,angle,w,d,n,h]=annexes[i],a=angle>0?1:-1;
 let id=['','galan','north','south','loft','wan','guan','extra'][i];
 let message=['','前檐三间，正中开门，两旁是直棂窗。','位于中庭北侧。看窗格与台基，再从中央开口进入。','位于中庭南侧，与对面的北厢房形成围合。','砖石券洞上方是木廊，透过柱列可看见上层隔扇。','在东大殿北侧，正面朝向上院。','在东大殿南侧，祖师塔位于它的后侧一带。','南北副轴最南端的旁门。两侧房屋与门洞按院落关系概括。'][i];
 place(id,aux,name,'院落位置 · 简化示意',[x+a*(d/2+(i===3?7.56:9)),y+2.221,z+(i===3?4.796:i===6?-6.08:-2.34),x,y+h*.53,z,68],message,'参照历史总平面和公开资料表现位置、外轮廓及可进入的空间。开间划分、梁架与内设未做逐间测绘。此处不作构件断代。',['','site55 liang288','site139 site135 liang288','site138 liang288','liang288','liang288','site121 ta22 liang288','liang288'][i],'site ground wang liang',i===1?'galanin all':i===4?'loftin all':'all',{map:[x,z]})
}


place('plaque',gates,'佛光真容禅寺','前檐正匾 · 明代题记',[.16,19.836,-7.82,.001,19.487,-11.419,52],
 '匾上的万历四十二年，记的是 1614 年重修。','匾上的大字为两行，边缘小字有叠压。关于早期挂匾年代，有正统三年和正统五年两种释读。因此这里保留分歧，只将万历四十二年列为重修线索。可切换匾面实拍投映与排印释文，残损及细字请看原片。','east130x east39 east129 east136','plaque1 plaque2 liang','door jamb enter',{autoPlate:true});
place('northface',east,'北山墙','东大殿 · 北侧',[-26.744,15.657,-17.394,-17.109,17.534,-22.946,66],
 '向后找高窗，回身看北侧的万善堂。','高窗与墙脚参照调查立面复原。两侧和后檐的墙面颜色随维修有所变化，影像与示意不能直接换算成修缮年代。','east147x east7 liang320','liang wang','back wan side',{mode:'walk'});
place('back',east,'后檐','东大殿 · 东侧',[-13.559,15.742,-37.002,5.48,18.442,-30.91,68],
 '沿后墙侧看，檐口与檐下铺作在柱头处连续展开。','现场后檐受山体限制，视域狭窄。此处以示意步道表达可绕行关系。后墙、局部遗迹及崖壁线没有逐处实测。可切到飞行，横穿墙体后观察后槽和明栿。','liang323 liang325 east147x','liang wang','postplain postround northface side rearaisle',{mode:'walk'});
place('rearaisle',east,'佛坛后槽','东大殿 · 内柱列以东',[11.543,15.553,-27.849,-11,16.601,-27.75,77],
 '穿过佛坛背后的狭长通道，从后排内柱辨认内外槽。','后槽是绕佛坛一周的另一段通路。模型省略了壁面重层、悬塑与后世陈设，现场图用于辨认罗汉和梁架的层次。','liang323 east145 east146 liang332','liang plaque1','arhat aisle ceiling',{mode:'walk'});
place('saints',east,'佛坛正中','东大殿 · 中央三组',[.1,16.9,-16.005,0,17.309,-23.981,63],
 '先看中间三尊主像，再往两端找狮和象。','三维彩塑用简化形体表达空间关系，不据此判读尊名、修补层或手印。实物对照列出三尊主像的正面照片、供养像和佛坛侧视。照片题名沿用底图作者标注。','east163 east162 east164 east140 east134 east133','art rule site','northsaints southsaints beam');
place('northsaints',east,'狮背上的文殊','东大殿 · 佛坛北端',[-8.556,16.681,-14.149,-9.415,17.429,-23.313,57],
 '正对佛坛的左端，看文殊、狮子与旁侧的侍立像。','照片保留了衣饰、面部和坐骑的细部。现场彩绘、头光和附属构件多有历代重修，几何示意不用于判断原色。','east166 east150 east185 east132 east141 east134','art site plaque1','saints southsaints wenaltar');
place('southsaints',east,'象背上的普贤','东大殿 · 佛坛南端',[8.525,16.642,-14.179,9.477,17.429,-23.313,57],
 '正对佛坛的右端，看白象和普贤像的组合。','此处用现场正面、侧面和局部照片对照象背与人物的关系。头光、佩饰及壁面细节以实拍为准。','east165 east151 east186 east187 east131 east133','art site plaque1','saints northsaints arhat');
place('wenrear',west,'后檐当心间','文殊殿 · 北侧',[-44.846,3.161,55.676,-37.921,3.143,52.287,67],
 '后檐中间还有一对板门，和正面三间辟门不同。','文殊殿前檐与后檐的开口数量见五台文旅建筑记录。模型后门保持关闭。图版用于对照正面开口和悬山屋架，未收录正对后门的实测照片。','wen40x wen42x liang288','site ground','wen weninside wentr');
place('wenaltar',west,'文殊与胁侍','文殊殿 · 坛前',[-24.546,2.634,52.02,-30.702,3.469,52,58],
 '看文殊像下方的狮子与牵狮人，再与东大殿北端对照。','模型用简化群像标示文殊和胁侍的相对位置，细看原作时请点开照片。两山和后檐墙上仅提示罗汉壁画的分布范围。','wen52 wen44x wen48 wen49 wen50 wen47x','wen site ground','weninside northsaints wenbr');
place('archcell',court,'祖师塔券门','下层 · 西面',[31.757,14.354,-27.739,31.724,14.331,-28.746,68],
 '透过券门看塔室里的两尊小像。','六角形塔身西面下层辟门，券面用线条提示火焰形轮廓。塔室深度、栏杆和内部塑像均为概括造型。','ta20 ta22 ta23','site liang','tower ming');
place('ming',court,'正统经幢','明 · 正统九年　1444',[32.521,15.642,-25.759,35.181,15.363,-29.816,59],
 '在祖师塔旁找第三座经幢，留意它和两座唐幢的位置差别。','根据 Xiaolu Wang 论文的三幢位置图与东南角照片，上院东南隅还有一座明代经幢。这里概括台座、分层幢盖和宝珠。首图可核对幢盖、幢刹与砖墙的相对位置，空间关系另见下方论文第 230–233 页。','ta21x site121 ta22','wangPillar site','tower column lower');
place('galanin',aux,'伽蓝殿内','第一进 · 简化内景',[17.568,2.474,65.593,21.85,2.483,64.37,89],
 '从正中门洞看供台和向上收起的梁架。','内景只表示供台范围和结构方向。缺少殿内实测，未补塑十八伽蓝神。外景照片可核对面阔三间与门窗关系。','site55 liang288','wang site','galan lower wen');
place('loftin',aux,'花雨楼上廊','北院 · 楼上示意',[-35.947,8.015,13.537,-35.922,8.023,30.937,76],
 '沿木廊看隔扇和栏杆，飞行可下降至砖券层。','上层外廊依据正面照片作示意，楼板高度、通道进深、木作尺度均未经实测。楼梯的位置尚未核准，此点采用飞行进入。','liang288','ground wang','loft court',{mode:'fly'});


place('vault',court,'窑洞与砖券','第二进 · 上院挡墙',[-9.843,3.921,15.548,-9.528,4.572,10.684,77],
 '看石墙内的半圆拱券。中央券洞通往上院，左右是门和窗。','砖石券洞沿中庭东缘排开。这里按照现场影像概括轮廓及券内空间，开间数量、深度和门窗构件均为示意。','site140 site141 site5 east103 site139','site ground','stair court loft',{mode:'walk'});
place('northaisle',east,'北侧外槽','东大殿 · 北山墙',[ -14.045,15.546,-24.127,-16.047,15.885,-16.857,73],
 '沿北侧山墙看罗汉，再绕到前槽。','北山墙与后墙、南山墙共同构成绕佛坛的通路。分层隐藏佛坛与彩塑后，可观察内柱与檐柱的相对位置。','east145 east146 east144 liang323','site liang','rearaisle northsaints aisle',{mode:'walk'});


// The additional modest rooms are positioned by the sketch plan and aerial view.
// No attribution is made for the devotional or residential use of individual rooms.
const annexGuide=['gate','galan','north','south','loft','wan','guan','extra','southrow','gateN','gateS','yardbar'];
const roomGuide=['gatemural','galanin','northin','southin','loftbase','wanin','guanin','extrain','southrowin','gateNin','gateSin','yardbarin'];
place('crossway',court,'南北副轴','中庭 · 向北横穿诸院',[42.916,3.817,21.984,-37,4.028,22.023,75],
 '从南侧旁门朝北，横穿南北两厢，远处是香风花雨楼。','第二层台地沿南北还有一条副轴。旧平面和近年资料对两厢称呼有差别，模型用相对位置命名。中轴穿过的门洞、两侧小院边界为推测。切换到飞行也能从屋顶上方看这一线。','liang288 site138 site139','ground liang wang','extra south north loft',{mode:'walk'});
for(let i=1;i<annexes.length;i++){
 const [name,x,y,z,a,w,d,n,h]=annexes[i],id=annexGuide[i],inside=roomGuide[i];
 const V=(u,v,l)=>[x+Math.cos(a)*u+Math.sin(a)*l,y+v,z-Math.sin(a)*u+Math.cos(a)*l];
 if(i>=8){
  let camera=V(i===8?-5.02:.291,1.994,d/2+(i===8?5.48:i===10?2.041:4.05));
  place(id,aux,name,'前院 · 航拍位置示意',[...camera,...V(0,h*.564,d/2-.491),79],
   ['沿前院南侧的长条建筑，看门窗重复的节奏。','山门北边的一排低屋，侧前方可望见文殊殿。','山门南侧的房舍位于伽蓝殿以西。','这段横向房屋把前院南侧分成若干小空间。'][i-8],
   '参照航拍与营造学社旧图表示这一组建筑的大致占地。名称只说明位置。现代修建、开间数、进深、门洞和梁架均未经实测，原图请看下列论文第六页。','liang288','wang ground liang',inside+' lower gate',{map:[x,z]})
 }
 if(i!==1){
  let pa=V(.163,i===4?2.212:1.973,d*.177),ta=V(w*(i===6?-.234:.223),h*.578,-d*.235);
  const through=[2,3,7].includes(i);
  const title=({2:'北厢房内',3:'南厢房内',4:'花雨楼券内',5:'万善堂内',6:'关帝殿内',7:'旁门通道',8:'南侧长房内',9:'山门北房内',10:'山门南房内',11:'横房内'})[i];
  const copy=through?'沿中央开口横穿，回头看门、槛和窗格。':i===4?'走进下层砖券，向上可切换至楼上木廊。':[5,6].includes(i)?'从中门看室内柱梁、简化供台与屋架。':'从中央门洞进入，抬头看梁和两侧的支承。';
  place(inside,aux,title,'空间示意 · 内设未测',[...pa,...ta,80],copy,
   '仅以通用木构表示内部空间。墙体厚度、隔断、木作和地面标高为近似值。现有图像不足以逐件确认室内陈设。对照图只用于判断外形和方位。',places[id].img.join(' '),'wang ground liang',id+' '+(i===4?'loftin':through?'crossway':i>=8?'lower':'front'),{mode:'walk'});
 }
 places[id].related=[...new Set([inside,...places[id].related, ...(i===7?['crossway']:[])])]
}
// Each tie has its own upper and lower inspection point. Their X coordinates
// coincide with the model grid, the letters on the underside are separate sources.
const tieIDs=['beam','zheng','wish','lu'];
const tieTops=['beamback','zhengback','wishback','luback'];
const tieNames=['宁公遇','河东官名','造殿愿文','代州官名'];
for(let i=0;i<4;i++){
 const underside=places[tieIDs[i]],x=underside.view[0],name=tieNames[i];
 const top=tieTops[i];
 if(i){
  const base=places.beamback;
  place(top,writing,'梁上 · '+name,underside.era.split(' · ')[0]+' · 已揭去平闇和屋面',
   [x+1.682,22.667,-19.484,x,21.443,-21.18,57],
   '这是“'+name+'”题记所在的明栿。沿梁背看上方的垫木、斗与栱，题字在下面。',
   '从北向南第'+['一','二','三','四'][i]+'道题字梁。用与相邻梁相同的角度看承托关系。'+base.more,
   base.img.join(' '),base.links.join(' '),tieIDs[i]+' ceiling split truss',{strip:true});
  underside.related.push(top)
 }
 places[top].under=tieIDs[i];
 underside.top=top;
 underside.autoPlate=true
}
places.beams.autoPlate=true;
series[writing]=['beams',...tieIDs,...tieTops,'column','columnink',...series[writing].filter(id=>!['column','columnink','beams',...tieIDs,...tieTops].includes(id))];


// The published B-row elevations are for comparison only. Model posts keep the
// reconstruction profile, mirrored from the north. A fixed datum avoids mixing
// surveyed levels, clear timber lengths, and a theoretical schedule.
for(let i=0;i<8;i++){
 const id=viewB(i),label=codeB(i),x=eastFrame.x[i],h=eastFrame.heights[i],v=offsetB(i);
 const near=i===0?1:i===7?-1:Math.sign(x),pitch=13.9+h;
 const xs=[i>0?viewB(i-1):null,i<7?viewB(i+1):null,'dougong','gonglab','back'].filter(Boolean);
 const comment=i===7?'此处离理想线较远。高差记录本身无法说明何时、因何产生差异。':i===3?'以此点作为前檐比较的零点。标高是相对参考面的读数，包含柱础等因素。':'在同一基准下比较相对高度，避免把绝对标高直接看作柱长。';
 place(id,'前檐八柱',label+' · '+eastFrame.names[i],'前檐 · 柱头标高对读',
  [x+.836*near,pitch-.39,-10.237,x,pitch+.166,-12.594,52],
  '相对 B5　记录 '+signedMM(v)+' 毫米　·　模型 '+signedMM(eastFrame.rise[i]*1000)+' 毫米',
  '本柱在研讨会第 32 页表列标高为 '+eastFrame.sampled[i].toFixed(1)+' 毫米。'+comment+'相机指向模型柱头。模型的生起按北侧理想增量作左右对称处理。下列测图与照片用于核对柱网和构件类型，照片并非逐柱对应的记录。',
  (i===0||i===7)?'liang315 east155 east157x liang393':'liang315 east153 east152 liang417',
  'recordB rule avgDpm',xs.join(' '),{bLine:i})
}
places.front.related.push('postB5');
places.dougong.related.push('postB4');
places.split.links.unshift('frameSheet');
places.truss.links.unshift('frameSheet');


;
// navigation
'use strict';
// This map tracks the visitor. It never teleports the camera or changes the layers.
const zoneOrigin=vec();
let autoPoint=false,usedCamera=false,lastTravelTime=0,movingNow=false;
let jumpHashFrame=0;
function syncJumpHash(){
 if(document.documentElement.hasAttribute('data-presenting'))return;
 // Group rapid movements in a single history update. No updates while rotating.
 if(jumpHashFrame)return;
 jumpHashFrame=requestAnimationFrame(()=>{
  jumpHashFrame=0;
  if(location.hash!=='#'+current){
   try{history.replaceState(null,'','#'+current)}catch(e){/* Some file viewers lock their URLs. */}
  }
 })
}
window.addEventListener('hashchange',()=>{
 const id=location.hash.slice(1);
 if(!Object.hasOwn(places,id)||id===current)return;
 for(const d of document.querySelectorAll('dialog[open]'))d.close();
 go(id)
});
function resetTracker(){
 zoneOrigin.copy(camera.position);
 autoPoint=false;usedCamera=false;movingNow=false;lastTravelTime=0
}
function navigationZone(pos){
 const {x,y,z}=pos;
 if(y>42||Math.abs(x)>51||z>101||z< -41)return 'all';
 for(let i=1;i<annexes.length;i++){
  const [,cx,cy,cz,a,w,d]=annexes[i],u=(x-cx)*Math.cos(a)-(z-cz)*Math.sin(a),v=(x-cx)*Math.sin(a)+(z-cz)*Math.cos(a);
  if(Math.abs(u)<w*.5&&Math.abs(v)<d*.5&&y<cy+(i===4?7.88:5.41))return i===4&&y>6.43?'loftin':roomGuide[i]
 }
 if(z>=34.93){
  if(x>30&&z>36&&z<73)return 'southrow';
  if(x>19&&x<30&&z>38&&z<46)return 'yardbar';
  if(z>72&&z<80.634&&Math.abs(x)>=10&&Math.abs(x)<21.4)return x<0?'gateN':'gateS';
  if(z>92.151&&Math.abs(x)<14)return 'screenwall';
  if(z>71&&Math.abs(x)<12)return 'gate';
  if(Math.abs(z-52)<17.6&&x< -16.85)return x< -20.23&&x> -37.82?'weninside':x< -37.82?'wenrear':'wen';
  if(x>13.5&&z>58&&z<73)return x>=16.61&&x<=23.35?'galanin':'galan';
  return 'lower'
 }
 if(z>0){
  if(z<=12.4&&Math.abs(x)<3.4&&y<15.5)return 'stair';
  if(y>15.5)return y>21?'all':'front';
  if(z<12)return 'vault';
  if(Math.abs(x)>11&&z<33.95){
   if(x< -28)return y>6.45?'loftin':'loft';
   if(x>28)return 'extra';
   return x>0?'south':'north'
  }
  return 'court'
 }
 if(x>=25.51&&z< -24.5)return x>33.71?'ming':'tower';
 if(Math.abs(x)>28.87&&z< -6.55)return x>0?'guan':'wan';
 if(x>14.172&&x<18.917&&z> -12.24&&z< -9.167)return 'bell';
 if(z> -1.48&&Math.abs(x)<8.036)return 'upper';
 if(z> -9.39&&Math.hypot(x,z+4.376)<3.12)return 'column';
 if(Math.abs(x)<20.84&&z> -34.2&&y>=24.021)return 'ridge';
 if(z> -12.31)return Math.abs(x)<18?'enter':'front';
 if(z< -30.641)return 'back';
 if(Math.abs(x)>17.415)return x<0?'northface':'side';
 if(z< -26.075)return 'rearaisle';
 if(Math.abs(x)>12.01)return x>0?'arhat':'northaisle';
 if(z> -17.044&&Math.abs(x)>2.097)return 'aisle';
 return 'inside'
}
function moving(){
 movingNow=true;lastTravelTime=performance.now();usedCamera=true
}
function trackVisitor(){
 if(!usedCamera||exhibit||mode==='orbit'||sheet==='details'||$('book').open||$('viewer').open)return;
 let pos=camera.position;
 if(zoneOrigin.distanceToSquared(pos)<(autoPoint?.43:2.451))return;
 zoneOrigin.copy(pos);
 const id=navigationZone(pos);
 if(!places[id]||id===current)return;
 autoPoint=true;current=id;
 reflect();syncJumpHash();
 if(sheet==='guide')openPane('guide',true)
}
function onVisitorFrame(){
 if(!movingNow)return;
 if(performance.now()-lastTravelTime>=440){
  movingNow=false;dirty=true;trackVisitor()
 }
}


;
// travel
'use strict';
let current='front',mode='orbit',yaw=0,pitch=0,radius=10,point=vec(),dirty=true,lit=false,marked=true;
let sheet='',inMotion=false;
let last=0,lastMove=0,lastDraw=0,eye=1.64,joy=[0,0],pinch=0;
const held=new Set(),touches=new Map(),world=$('world'),stage=$('stage');
const layerState=Object.fromEntries(Object.keys(layers).map(k=>[k,true]));
let section=21,sectionPlane=new T.Plane(vec(-1,0,0),section);
function setSection(val){
 invalidateTape();
 section=Number(val);sectionPlane.constant=section;
 renderer.clippingPlanes=section<21?[sectionPlane]:[];dirty=true;relight()
}
function stageHeight(x,z){
 if(z>80.82)return LOW;
 if(z>35)return 0;
 if(z>.012)return MID;
 return 13
}
function floorAt(x,z){
 let y=stageHeight(x,z);
 for(let i=0;i<levels.length;i++){
  let b=levels[i];if(Math.abs(b.x-x)<=b.w+.001&&Math.abs(b.z-z)<=b.d+.001)y=Math.max(y,b.h)
 }
 const d=z+(doorShift?17.01:12.6);
 if(layerState.wall&&Math.abs(x)<.85&&Math.abs(d)<.71&&d>-.175)
  y=Math.max(y,13.9+(d<.18?.233:d<.44?.178:.096));
 return y
}
function legal(x,z,oldY=null){
 if(z< -39.25||z>99||Math.abs(x)>(z<0?44.55:z>80.8?13.625:46.63))return false;
 if(z>80.82&&z<84.45&&Math.abs(x)>2.07)return false;
 if(z>0&&z<10.74&&Math.abs(x)>39.12)return false;
 const y=floorAt(x,z);
 if(oldY!==null&&Math.abs(y-oldY)>.391)return false;
 for(const b of obstacles){
  if(Math.abs(x-b.x)>b.w+.187||Math.abs(z-b.z)>b.d+.187)continue;
  if(!b.condition||b.condition())return false
 }
 return true
}
function walkTo(x,z){
 let pos=camera.position;
 if(!legal(x,z)){
  find:for(let t=.3;t<10;t+=.33)for(let n=0;n<18;n++){
   let u=x+t*Math.cos(TAU*n/18),v=z+t*Math.sin(TAU*n/18);
   if(legal(u,v)){x=u;z=v;break find}
  }
 }
 if(!legal(x,z)){x=0;z=88;yaw=pitch=0}
 pos.set(x,floorAt(x,z)+eye,z)
}
function forward(){return vec(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch))}
function toAngles(dir){
 yaw=Math.atan2(-dir.x,-dir.z);
 pitch=clamp(Math.asin(clamp(dir.y,-1,1)),-1.5695,1.5695)
}
function setCamera(){
 clearPick();
 camera.rotation.set(pitch,yaw,0,'YXZ');
 if(mode==='orbit')camera.position.copy(point).addScaledVector(forward(),-radius);
 camera.updateMatrixWorld();
 $('needle').style.transform='rotate('+((yaw*180/pi)-90)+'deg)';
 dirty=true
}
function setMode(value,manual=true){
 if(exhibit&&value!=='orbit'){notify('拆解时可环绕、平移和放大，回到现场后可步行');return}
 let previous=mode;
 mode=value;
 document.body.className=mode;
 document.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.mode===value));
 if(manual&&previous!==mode){
  if(mode==='walk'){
   if(previous==='orbit'&&current==='front'&&!inMotion){go('enter',false);return}
   if(previous==='orbit'&&current==='all'&&!inMotion){go('gate',false);return}
   walkTo(camera.position.x,camera.position.z);pitch=clamp(pitch,-.87,.87);camera.fov=66
  }else if(mode==='orbit'){
   let ray=new T.Raycaster(camera.position.clone(),forward(),.142,85);
   let hits=ray.intersectObjects(sceneRoot.children,true).filter(h=>{let o=h.object;while(o){if(!o.visible)return false;o=o.parent}return !h.object.material.transparent&&(section===21||h.point.x<=section)});
   radius=hits[0]?.distance||8;
   point.copy(camera.position).addScaledVector(forward(),radius)
  }
  notify(mode==='walk'?'' + (matchMedia('(pointer:coarse)').matches?'左手摇杆移动，右手拖动画面转头':'沿地面行走 · W A S D 或方向键') + '':mode==='fly'?'自由穿行 · Q 下降  E 上升':'拖动环绕 · 右键平移 · 滚轮推近');
 }
 $('hint').innerHTML=mode==='orbit'?'<kbd>拖动</kbd> 环绕   <kbd>右键</kbd> 平移   <kbd>滚轮</kbd> 推近':mode==='walk'?'<kbd>W A S D</kbd> 行走   <kbd>拖动</kbd> 转头   <kbd>Shift</kbd> 加速':'<kbd>W A S D</kbd> 移动   <kbd>Q E</kbd> 升降   <kbd>拖动</kbd> 转头';
 camera.updateProjectionMatrix();setCamera();if(manual&&previous!==mode)resetTracker()
}
function layersApply(){
 invalidateTape();
 for(let key of Object.keys(layers))layers[key].forEach(o=>{o.visible=layerState[key]});
 updatePlateVisibility();
 relight();dirty=true
}
function setLit(v){
 lit=v;torch.intensity=lit?4.69:0;
 $('lightBtn').classList.toggle('on',lit);$('lightBtn').setAttribute('aria-pressed',lit);dirty=true
}
function go(id,keep=false){
 let entry=places[id];if(!entry)return;
 refinementPending=false;
 clearPick();if(measuring)setMeasure(false);
 setupStudy(entry.study);
 const beamFamily=id=>tieIDs.includes(id)||id==='beams';
 const sameBeamMode=beamFamily(current)&&beamFamily(id);
 const retainProjection=projected&&photoModes.includes(current)&&photoModes.includes(id);
 current=id;held.clear();inMotion=false;
 if(current==='painting')muralIndex=2;
 if(!keep)closePane();
 Object.keys(layerState).forEach(k=>layerState[k]=true);
 if(plateGroup&&projected)projected=false;
 if(id==='front'||entry.bLine!==undefined)layerState.pines=false;
 if(entry.post){layerState.wall=layerState.altar=false}
 if(entry.strip){layerState.roof=layerState.rafter=layerState.ceiling=false}
 setSection(entry.section??21);
 doorShift=!!entry.shift;doorOpen=true;setDoorGeometry(true);
 layersApply();setLit(false);
 const [x,y,z,tx,ty,tz,f]=entry.view;
 camera.position.set(x,y,z);point.set(tx,ty,tz);
 radius=point.distanceTo(camera.position);
 toAngles(point.clone().sub(camera.position).normalize());
 camera.fov=f;
 const ar=innerWidth/innerHeight;
 if(ar<1.36)camera.fov=clamp(f+(entry.slide?12.5:22)*(1.36-ar),f,95);
 if(ar<.83){
  const pull=clamp((.83-ar)/.356,0,1);
  if(id==='front')radius*=1+.45*pull;
  if(id==='all')radius*=1+.394*pull;
  if(entry.study){point.y-=.443*pull;radius*=1+pull*(entry.study==='bent'?.97:entry.study==='gong'?.368:.24)}
  if(entry.study==='bent')point.z-=2.86*pull;
  if(entry.slide)point.z-=.075*pull
 }
 setMode(entry.mode||'orbit',false);
 if(mode==='walk'){walkTo(x,z);setCamera()}
 resetTracker();
 if(retainProjection||entry.autoPlate&&!sameBeamMode&&textureAvailable())useProjection(true);
 reflect();
 if(keep&&sheet)openPane(sheet,true);
 syncJumpHash();
}
function moveCamera(right,fwd,up,speed){
 interactiveDraw();
 if(exhibit){yaw+=right*speed*.277;pitch=clamp(pitch+fwd*speed*.262,-1.568,1.568);radius=clamp(radius-up*speed,.44,19);setCamera();return}
 if(mode==='orbit')setMode('fly');
 let heading=mode==='walk'?vec(-Math.sin(yaw),0,-Math.cos(yaw)):forward();
 let v=vec(Math.cos(yaw),0,-Math.sin(yaw)).multiplyScalar(right).addScaledVector(heading,fwd);
 v.y+=up;if(v.length()>1)v.normalize();v.multiplyScalar(speed);
 const pos=camera.position;
 if(mode==='walk'){
  let parts=Math.max(1,Math.ceil(v.length()/.085));
  for(let i=0;i<parts;i++){
   let nx=pos.x+v.x/parts,nz=pos.z+v.z/parts,old=floorAt(pos.x,pos.z);
   if(legal(nx,nz,old)){pos.x=nx;pos.z=nz}
   else if(legal(nx,pos.z,old))pos.x=nx;
   else if(legal(pos.x,nz,old))pos.z=nz
  }
  if(up)eye=clamp(eye+up*speed*.483,.42,2.1);
 }else{
  pos.add(v);pos.x=clamp(pos.x,-106,106);pos.z=clamp(pos.z,-96,139);pos.y=clamp(pos.y,-1.59,142)
 }
 inMotion=true;moving();trackVisitor();setCamera()
}
function moveFrame(dt){
 let key=(...codes)=>codes.some(c=>held.has(c))?1:0;
 let front=key('KeyW','ArrowUp')-key('KeyS','ArrowDown')+joy[1],right=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')+joy[0],up=key('KeyE')-key('KeyQ');
 if(front||right||up){
  let rate=mode==='walk'?3.21:5.591;
  if(key('ShiftLeft','ShiftRight'))rate*=2.504;
  if(key('AltLeft','AltRight'))rate*=.132;
  moveCamera(right,front,up,dt*rate)
 }
 if(mode==='walk'){
  let y=floorAt(camera.position.x,camera.position.z)+eye;
  let diff=y-camera.position.y;
  if(Math.abs(diff)>.001){camera.position.y+=diff*(1-Math.exp(-dt*24));dirty=true}
 }

}
function zoom(k){
 interactiveDraw();
 if(mode==='orbit')radius=clamp(radius*Math.exp(k),.099,213);
 else {camera.fov=clamp(camera.fov*Math.exp(k*.595),14,94);camera.updateProjectionMatrix()}
 inMotion=true;setCamera()
}
function shift(dx,dy){
 let h=(mode==='orbit'?radius:2.24)*2*Math.tan(camera.fov*pi/360)/innerHeight;
 let right=vec(1,0,0).applyQuaternion(camera.quaternion),up=vec(0,1,0).applyQuaternion(camera.quaternion);
 if(mode==='orbit')point.addScaledVector(right,-dx*h).addScaledVector(up,dy*h);
 else if(mode==='fly'){camera.position.addScaledVector(right,-dx*h).addScaledVector(up,dy*h);moving();trackVisitor()}
 else moveCamera(-dx*.023,-dy*.023,0,.32)
 inMotion=true;setCamera()
}
world.addEventListener('pointerdown',e=>{
 if(document.activeElement instanceof HTMLInputElement)document.activeElement.blur();
 if(e.button>2)return;
 world.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY,e.button]);pinch=0
});
world.addEventListener('pointermove',e=>{
 if(!touches.has(e.pointerId))return;
 interactiveDraw();
 let [x,y,b]=touches.get(e.pointerId),dx=e.clientX-x,dy=e.clientY-y;
 touches.set(e.pointerId,[e.clientX,e.clientY,b]);
 if(touches.size>=2){
  let [a,b]=[...touches.values()],len=Math.hypot(a[0]-b[0],a[1]-b[1]);
  if(pinch&&len)zoom(Math.log(pinch/len));pinch=len;
  shift(dx/2,dy/2)
 }else if(b!==0||e.shiftKey)shift(dx,dy);
 else{
  let e=mode==='orbit'?-1:1;
  yaw+=dx*e*.00383*camera.fov/55;
  pitch=clamp(pitch+dy*e*.00383*camera.fov/55,-1.5695,1.5695);inMotion=true;setCamera()
 }
});
for(let e of ['pointerup','lostpointercapture','pointercancel'])world.addEventListener(e,m=>touches.delete(m.pointerId));
world.oncontextmenu=e=>e.preventDefault();
world.addEventListener('wheel',e=>{e.preventDefault();zoom(clamp(e.deltaY*.00164,-.44,.44))},{passive:false});
world.ondblclick=e=>{
 if(measuring||mode!=='orbit')return;
 let ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);
 let hit=ray.intersectObject(exhibit?exhibit.parent:sceneRoot,true).find(h=>{
  let o=h.object;while(o){if(!o.visible)return false;o=o.parent}
  return !h.object.material.transparent&&(section===21||h.point.x<=section)
 });
 if(hit){point.copy(hit.point);radius=clamp(hit.distance*.55,.19,90);inMotion=true;setCamera()}
};
window.addEventListener('keydown',e=>{
 if($('viewer').open){
  if(e.code==='ArrowLeft')showPhoto(photoIndex-1);
  if(e.code==='ArrowRight')showPhoto(photoIndex+1);
  if(e.code==='Equal')imgScale(1.27);if(e.code==='Minus')imgScale(.787);return
 }
 if($('axisBook').open||$('alignBook').open)return;
 if($('book').open){
  if(e.code==='ArrowLeft')openEvidence(bookIndex-1);
  if(e.code==='ArrowRight')openEvidence(bookIndex+1);
  return
 }
 if(e.target.tagName==='INPUT'&&e.target.type==='search'){
   if(e.code==='Escape'&&!e.target.value)closePane();
   return
 }
 if(e.target.tagName==='INPUT'&&e.code.startsWith('Arrow'))return;
 if(e.ctrlKey||e.metaKey||e.target.tagName==='SELECT'||e.target.tagName==='TEXTAREA')return;
 if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','KeyE','KeyQ','ShiftLeft','ShiftRight','AltLeft','AltRight'].includes(e.code)){
  e.preventDefault();held.add(e.code);return
 }
 if(e.repeat)return;
 if(e.code==='Escape'&&!$('skyPanel').hidden){closeSkyPanel(true);return}
 if(e.code==='Escape'&&sunMotion){stopSkyPlayback();return}
 if(e.code==='Escape'&&measuring){setMeasure(false);return}
 if(e.code==='Escape'&&!$('pickBubble').hidden){clearPick();return}
 if(e.code==='Escape'){if($('hud').hidden)uiHide(false);else if(sheet)closePane();else if(!$('refCard').hidden)removeReference();else if(exhibit)exitStudy()}
 if(e.code==='KeyT')setMeasure(!measuring);
 if(e.code==='KeyH')uiHide(!$('hud').hidden);
 if(e.code==='KeyR')go(current);
 if(e.code==='KeyP')setMarks(!marked);
 if(e.code==='KeyV')toggleSkyPanel();
 if(e.code==='KeyL')setLit(!lit);
 if(e.code==='KeyM')togglePane('guide');
 if(e.code==='KeyG')openAxes(places[current].bLine!==undefined?'record':places[current].post?'rise':'plan');
 if(e.code==='KeyC')openAlignment();
 if(e.code==='KeyB')$('evidenceBtn').click();
 if(e.code==='KeyI')togglePane('details');
 if(e.code==='Digit1')setMode('orbit');
 if(e.code==='Digit2')setMode('walk');
 if(e.code==='Digit3')setMode('fly');
 if(e.code==='Equal')zoom(-.242);
 if(e.code==='Minus')zoom(.242)
});
window.addEventListener('keyup',e=>held.delete(e.code));
window.addEventListener('blur',()=>{held.clear();touches.clear();joy=[0,0]});
let stick=$('stick');
function steer(e){
 let a=stick.getBoundingClientRect(),x=e.clientX-(a.x+a.width/2),y=e.clientY-(a.y+a.height/2),r=Math.max(25,Math.hypot(x,y));
 joy=[x/r,-y/r];stick.firstElementChild.style.transform='translate('+joy[0]*26+'px,'+-joy[1]*26+'px)'
}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);steer(e)};
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))steer(e)};
stick.onlostpointercapture=()=>{joy=[0,0];stick.firstElementChild.style.transform=''};
for(let [el,k] of [['upFly','KeyE'],['downFly','KeyQ']]){
 $(el).onpointerdown=e=>{$(el).setPointerCapture(e.pointerId);held.add(k)};
 $(el).onlostpointercapture=()=>held.delete(k)
}
function loop(t){
 tickSky(t);
 let dt=clamp((t-last)/1000,0,.081);last=t;
 if(!$('viewer').open&&!$('book').open&&!$('axisBook').open&&!$('alignBook').open)moveFrame(dt);
 for(let h of doorHinges){
  let diff=h.target-h.o.rotation.y;
  if(Math.abs(diff)>.0001){
   h.o.rotation.y+=diff*(1-Math.exp(-dt*9.93));dirty=true;
   if(Math.abs(diff)<.002){h.o.rotation.y=h.target;relight()}
  }
 }
 onVisitorFrame();refineFrame();
 if(dirty){paint();updatePins();updateMap();if(measuring)paintTape();dirty=false;lastDraw=t}
 requestAnimationFrame(loop)
}
window.addEventListener('resize',()=>{
 resizeCanvas();setCamera();if($('viewer').open)photoFit()
});


;
// plates
'use strict';
// Approximate local image registration. No image-based estimate of the member dimensions.
const imprints=new Map(), plateGroup=group(scene,0,0,0,0,'实拍与调查图投映 · 位置近似');
const photoModes=['gatemural','beam','zheng','wish','lu','painting','jamb','year8','qianfu','late','beams','plaque','columnink'];
let projected=false,activePlates=new Set();
const beamRails=[
 ['east179',-7.56,[[.0,319,420,60],[.34,310,411,363],[.55,308,403,576],[.889,304,390,812],[1,305,384,895]]],
 ['east184',-2.52,[[0,316,369,16],[.14,298,380,120],[.43,292,379,399],[.69,290,365,678],[1,295,338,935]]],
 ['east183',2.52,[[0,267,335,40],[.17,253,340,194],[.44,245,325,439],[.71,236,308,708],[.94,230,286,920],[1,231,280,966]]],
 ['east167',7.56,[[0,306,362,30],[.15,296,376,142],[.48,295,368,453],[.82,291,354,778],[1,294,339,951]]]
];
// Listed in the order seen looking toward the west, with north on the right.
// Each record stores a rectification quadrilateral as fractions of the existing photo.
const murals=[
 ['east168x','南梢间',10.08,536,39,842,353,375,434,450],
 ['east175x','南次间',5.04,551,20,852,374,381,451,457],
 ['east176x','明间',0,509,32,877,345,351,422,425],
 ['east180x','北次间',-5.04,505,63,844,338,350,410,424],
 ['east170x','北梢间',-10.08,496,55,859,341,358,413,436]
];
let muralIndex=2;
function muralControls(){
 const idx=places.painting.img.indexOf(murals[muralIndex][0]);
 return '<div class="mwall" role="group" aria-label="栱眼壁开间">'+murals.map(([,title],i)=>'<button data-mural="'+i+'" aria-pressed="'+(muralIndex===i)+'">'+title+'</button>').join('')+'</div><button data-photo="'+idx+'" data-focus="0">看原图</button>';
}
function selectMural(i){
 if(i<0||i>=murals.length)return;
 muralIndex=i;
 const x=murals[i][2],[,y,z,,ty,tz,f]=places.painting.view;
 camera.position.set(x,y,Math.abs(x)>8?-19.298:z);point.set(x,ty,tz);
 radius=point.distanceTo(camera.position);
 toAngles(point.clone().sub(camera.position).normalize());
 camera.fov=Math.min(95,(Math.abs(x)>8?72:f)+Math.max(0,(1.36-innerWidth/innerHeight)*30));
 setMode('orbit',false);resetTracker();actionButtons();dirty=true
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-mural]');if(b)selectMural(+b.dataset.mural)});
function textureAvailable(){return !['jamb','year8','qianfu','late'].includes(current)}
const stagedTextures=new Map();
function registerPlate(id,encoded){
 let src=atob(encoded),out=new Uint8Array(src.length);
 for(let i=0;i<src.length;i++)out[i]=src.charCodeAt(i);
 const u=URL.createObjectURL(new Blob([out],{type:'image/jpeg'}));
 stagedTextures.get(id)?.(u);stagedTextures.delete(id)
}
function plateURL(id,fn,onerror){fn(figures[id].src)}
function plateMap(id){
 const tex=new T.Texture();
 function fail(){
  stagedTextures.delete(id);
  notify('当前环境无法加载投映，可从实物对照中查看原图');
  if(projected)useProjection(false);
  const obj=imprints.get(id);if(obj){plateGroup.remove(obj);imprints.delete(id)}
 }
 plateURL(id,src=>new T.ImageLoader().load(src,img=>{
  // Upload only texels visible through this piece's UVs. The viewer always
  // uses the full original. Leave a border to avoid seams in the mipmaps.
  let W=img.naturalWidth,H=img.naturalHeight,x=W,y=H,r=0,b=0;
  imprints.get(id)?.traverse(o=>{
    const uv=o.geometry?.attributes.uv;if(!uv)return;
    for(let i=0;i<uv.count;i++){
      const a=uv.getX(i)*W,c=(1-uv.getY(i))*H;
      x=Math.min(x,a);y=Math.min(y,c);r=Math.max(r,a);b=Math.max(b,c)
    }
  });
  x=clamp(Math.floor(x)-4,0,W-1);y=clamp(Math.floor(y)-4,0,H-1);
  const w=clamp(Math.ceil(r)+4-x,1,W-x),h=clamp(Math.ceil(b)+4-y,1,H-y);
  const limit=Math.min(innerWidth<681?3072:4096,renderer.capabilities.maxTextureSize);
  let cv=document.createElement('canvas'),a=Math.min(1,limit/Math.max(w,h));
  cv.width=Math.max(1,Math.round(w*a));cv.height=Math.max(1,Math.round(h*a));
  let ctx=cv.getContext('2d');ctx.imageSmoothingQuality='high';
  ctx.drawImage(img,x,y,w,h,0,0,cv.width,cv.height);
  tex.repeat.set(W/w,H/h);tex.offset.set(-x/w,(y+h-H)/h);
  tex.image=cv;tex.needsUpdate=true;dirty=true;
  if(!window.foguangPack&&src.startsWith('blob:'))URL.revokeObjectURL(src)
 },undefined,fail),fail);
 tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());tex.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 mat.name='实拍局部投映 · '+figures[id].title;return mat
}
function loadPlate(id){
 if(imprints.has(id))return;
 let object;
 for(let [source,x,anchors] of beamRails)if(id===source){
   let m=plateMap(source);
   let calc=(s,t)=>{
    let n=0;while(n<anchors.length-2&&anchors[n+1][0]<t)n++;
    let a=anchors[n],b=anchors[n+1],v=(t-a[0])/(b[0]-a[0]),f=i=>a[i]+(b[i]-a[i])*v;
    return [(f(1)*(1-s)+f(2)*s)/742,1-f(3)/990]
   };
   object=grid(plateGroup,m,2,64,(s,t)=>[x+(s-.5)*.318,20.659,-19.3-4.24*t],calc);
 }
 const panel=murals.find(m=>m[0]===id);
 if(panel){
   const [,,x,h,x0,x1,y0,y1,y2,y3]=panel;
   object=grid(plateGroup,plateMap(id),26,4,(s,t)=>[x+2.246-4.492*s,19.003+.594*t,-17.166],
    (s,t)=>[(x0+(x1-x0)*s+(1-2*s)*17*t)/960,1-((y0*(1-s)+y1*s)*t+(y2*(1-s)+y3*s)*(1-t))/h])
 }
 if(id==='site53x'){
   object=group(plateGroup,0,0,0,0,'山门内壁 · 人物画局部');
   const m=plateMap(id);
   const rects=[[117,333,331,332,76,535,309,537],[622,332,826,331,637,536,873,531]];
   for(const [i,s] of [[0,1],[1,-1]]){
    let r=rects[i],uv=(u,v)=>[0,1].map(a=>((r[a]*(1-u)+r[2+a]*u)*v+(r[4+a]*(1-u)+r[6+a]*u)*(1-v)));
    grid(object,m,8,8,(u,v)=>[s*3.518+(0.5-u)*3.179,1.06+2.892*v,80.438],(u,v)=>{let [x,y]=uv(u,v);return [x/960,1-y/640]})
   }
 }
 if(id==='east130x'){
  object=grid(plateGroup,plateMap(id),2,3,(s,t)=>{
   let dy=(t-.5)*2.186;
   return [(s-.5)*1.234,19.46+dy*Math.cos(-.12)+.011,-11.48+dy*Math.sin(-.12)+.091]
  },(s,t)=>[(175+141*s+t*(6-s*12))/500,1-(471-184*t)/667])
 }
 if(id==='site129x'){
  object=grid(plateGroup,plateMap(id),2,6,(s,t)=>[(s-.5)*.1895,14.659+(t-.5)*.668,-4.1399],
   (s,t)=>[.233+s*(.396-.014*t),.009+.981*t])
 }
 if(id==='paper4'||id==='paper6'){
  let a=id==='paper4',z=a?-12.746:-12.708;
  let w=a?.152:.126,h=a?.12:.194;
  object=grid(plateGroup,plateMap(id),2,2,(s,t)=>[(a?12.163:-11.45)+w*(.5-s),(a?15.47:15.48)+(t-.5)*h,z],(s,t)=>[s,.14+.86*t])
 }
 if(id==='paper3'||id==='paper2'){
  const q=id==='paper3',w=q?.222:.197,h=q?.443:.195;
  object=grid(plateGroup,plateMap(id),2,2,(s,t)=>[(q?-12.163:-2.958)+w*(.5-s),(q?15.90:15.40)+(t-.5)*h,-12.746],
   (s,t)=>[s,q?.062+.938*t:.126+.874*t])
 }
 if(object)imprints.set(id,object)
}
function updatePlateVisibility(){
 for(let [key,obj] of imprints){
  let cover=key==='site53x'||murals.some(m=>m[0]===key),door=key.startsWith('paper');
  if(door)obj.position.z=(doorShift?-4.41:0);
  obj.visible=projected&&activePlates.has(key)&&layerState.inscriptions&&(key==='site129x'?layerState.site:(door||cover)?layerState.wall:layerState.structure);
 }
 for(let g of layers.inscriptions){
  if(g.name.includes('四椽明栿'))g.visible=layerState.inscriptions&&layerState.structure&&!(projected&&activePlates.has('east179'));
  if(g.name.includes('幢文摘读'))g.visible=layerState.inscriptions&&layerState.site;
  if(g.userData.reading||g.userData.print){
   const id=g.userData.reading||g.userData.print,pillar=id==='site129x';
   const showText=current===(pillar?'columnink':'plaque');
   g.visible=layerState.inscriptions&&(pillar?layerState.site:layerState.structure)&&!(projected&&activePlates.has(id))&&showText===!!g.userData.reading
  }
 }
 dirty=true
}
function useProjection(on,full=false){
 projected=on;activePlates.clear();
 if(projected){
  layerState.inscriptions=true;
  const groups={gatemural:['site53x'],beam:['east179','east184','east183','east167'],jamb:[],plaque:['east130x'],columnink:['site129x'],painting:[2,3,1,4,0].map(i=>murals[i][0])};
  let kind=['beam','zheng','wish','lu','beams'].includes(current)?'beam':['year8','qianfu','late'].includes(current)?'jamb':current;
  const keys=full||!groups[kind]?Object.values(groups).flat():groups[kind];
  if(!keys.length){projected=false;notify('门背题记请参阅实物对照中的来源。')}
  for(let key of keys){activePlates.add(key);loadPlate(key)}
 }
 layersApply();updatePlateVisibility();actionButtons();
 if(sheet==='layers')openPane(sheet,true)
}


;
// reader
'use strict';
// Fractions of the upright image rectangle. The dashed frame is only a viewer overlay.
const crops={
 east100x:[['门钉与板缝',.81,.252,.177,.65],['铺首与门环',.567,.851,.049,.078],['门框上角',.692,.119,.158,.32]],
 east92x:[['门槛与踏步',.078,.32,.416,.337],['门颊下端',.71,.188,.192,.39],['柱脚与础石',.529,.519,.193,.253]],
 east90x:[['门额和檐柱',.202,.491,.179,.26],['出檐与椽',.155,.01,.409,.225]],
 east135:[['门背横木',.737,.306,.261,.416],['上槛一带',.714,.135,.285,.266],['外槽梁底',.281,.011,.44,.326]],
 paper3:[['三行题记',.234,.033,.561,.892]],
 paper2:[['天祐十八年',.604,.033,.363,.835],['同光三年',.322,.045,.269,.809],['另一处天祐题记',.034,.05,.264,.749]],
 liang417:[['栌斗与华栱',.334,.46,.293,.369],['下昂',.127,.167,.65,.528],['明乳栿',.468,.484,.393,.217],['昂尾与草乳栿',.471,.117,.417,.232]],
 liang325:[['外槽',.189,.391,.239,.22],['内槽',.36,.335,.278,.246],['脊下',.361,.251,.271,.174]],
 liang331:[['平梁与叉手',.139,.067,.763,.674]],
 east188x:[['铁钟与木架',.453,.566,.196,.334],['钟裙',.514,.686,.096,.082]],
 wen47x:[['斜材与横木',.104,.412,.752,.279],['罗汉壁画',.126,.805,.752,.187]],
 site53x:[['左侧壁画',.113,.514,.214,.321],['右侧壁画',.666,.513,.211,.32]],
 site129x:[['幢上题名',.338,.148,.067,.206],['大中十一年',.535,.537,.065,.179]],
 east179:[['梁底题名',.398,.673,.152,.241],['功德主',.419,.057,.149,.32]],
 east183:[['愿文上段',.328,.047,.141,.351],['愿文下段',.302,.586,.137,.365]],
 east184:[['北缝前段',.387,.016,.137,.346],['北缝后段',.38,.615,.131,.345]],
 east167:[['代州官名',.393,.019,.132,.347],['墨迹下段',.395,.594,.129,.367]],
 paper4:[['咸通七年',.42,.032,.322,.839]],
 paper6:[['咸通八年',.212,.113,.253,.572]],
 east130x:[['竖匾题字',.282,.382,.445,.39]],
 east168x:[['南梢间',.03,.652,.854,.194],['卷草',.385,.696,.203,.122]],
 east175x:[['南次间',.02,.682,.874,.153],['中部',.338,.684,.229,.151]],
 east176x:[['明间',.032,.676,.88,.167],['中部',.393,.687,.178,.142]],
 east180x:[['北次间',.061,.666,.823,.177],['主像',.397,.678,.136,.148]],
 east170x:[['北梢间',.054,.689,.852,.198],['卷草',.389,.703,.231,.14]],
 east178x:[['栱眼壁画',.051,.446,.741,.304]],
 east152:[['昂嘴与斗',.169,.248,.583,.539]]
};
let imageKey='',cropIndex=-1;
function changeCrop(idx){
 let box=(crops[imageKey]||[])[idx];
 cropIndex=idx;
 if(!box){photoFit();return}
 let [,x,y,w,h]=box,W=pic.naturalWidth,H=pic.naturalHeight;
 if(!W||!H)return;
 imageZoom=clamp(Math.min(stage.clientWidth*.74/(w*W),stage.clientHeight*.823/(h*H)),fitZoom,Math.max(5,5*fitZoom));
 imageOffset=[(.5-x-w*.5)*W*imageZoom,(.5-y-h*.5)*H*imageZoom];
 setTransform()
}
function setupFocus(key,index){
 imageKey=key;let options=crops[key];cropIndex=-1;
 $('cropBar').hidden=!options;
 $('cropBar').innerHTML=options?[...options.map(([label],i)=>'<button data-crop="'+i+'">'+label+'</button>'),'<button data-crop="-1">全图</button>'].join(''):'';
 $('roi').hidden=true;
 $('cropBar').onclick=e=>{
  let b=e.target.closest('[data-crop]');if(b)changeCrop(+b.dataset.crop)
 }
}
function moveFrameMarker(){
 let box=(crops[imageKey]||[])[cropIndex];
 $('roi').hidden=!box;
 for(let b of $('cropBar').querySelectorAll('button'))b.setAttribute('aria-pressed',+b.dataset.crop===cropIndex);
 if(!box)return;
 let [,x,y,w,h]=box,iw=pic.naturalWidth*imageZoom,ih=pic.naturalHeight*imageZoom;
 let a=stage.clientWidth*.5+imageOffset[0]+(x-.5)*iw,b=stage.clientHeight*.5+imageOffset[1]+(y-.5)*ih;
 Object.assign($('roi').style,{left:a+'px',top:b+'px',width:iw*w+'px',height:ih*h+'px'})
}
function focusActions(photo=0,extra=true){
 let key=places[current].img[photo],options=crops[key]||[];
 return options.map(([label],i)=>'<button data-photo="'+photo+'" data-focus="'+i+'">'+label+'</button>').join('')
}


for(const id of Object.keys(crops))if(!figures[id]?.li)delete crops[id];
;
// inspect
'use strict';
// Isolated assemblies for inspection at their nominal scale.
const studyRoot=group(scene,0,0,0,0,'构件分解 · 研究示意');
studyRoot.visible=false;
let setOfParts={},exhibit=null,selectedPart=-1,soloPart=false,spread=.68,studioBg=null,studioBowl=null;
function buildExhibit(){
 const gp=group(studyRoot,0,0,0,0,'东大殿外檐 · 柱头铺作');
 const leaf=group(studyRoot,0,0,0,0,'东大殿 · 单扇板门');
 const wc=group(studyRoot,0,0,0,0,'文殊殿 · 柱头铺作');
 setOfParts.wen=wenHead(wc,false,true);window.isolatedWen=wc;
 // Match the in-situ envelope in both the exploded view and the exported file.
 for(const item of setOfParts.wen.parts){
   item.p.scale.copy(wenRatio);item.anchor.multiply(wenRatio);item.offset.multiply(wenRatio)
 }
 const bent=group(studyRoot,0,0,0,0,'东大殿 · 明间梁架');
 setOfParts.bent=eastBent(bent,true);window.isolatedBent=bent;
 setOfParts.gong=eastHead(gp,true);
 setOfParts.door=panelSet(leaf);
 window.isolatedGong=gp;window.isolatedDoor=leaf;
 for(let set of Object.values(setOfParts))for(let part of set.parts){
  bake(part.p);
  part.p.traverse(o=>{if(!o.isMesh)return;
   o.userData.part=part;
   o.userData.basic=o.material;
   const hi=o.material.clone();hi.emissive.setHex(0x8c4917);hi.emissiveIntensity=.63;
   hi.color.lerp(col(0xe1a559),.32);
   copyFinish(o.material,hi);o.userData.highlight=hi;
   const dim=o.material.clone();dim.color.multiplyScalar(.415);copyFinish(o.material,dim);o.userData.dim=dim
  })
 }
 studioBowl=node(studyRoot,new T.SphereGeometry(266,32,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 D;void main(){D=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 D;void main(){vec3 c=mix(vec3(.038,.057,.05),vec3(.129,.151,.142),(1.-smoothstep(-.56,.86,normalize(D).y)));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'
 }));
}
function setupStudy(key){
 if(!key&&!exhibit)return;
 if(key){closeSkyPanel();stopSkyPlayback()}
 if(!setOfParts.gong)buildExhibit();
 studyCamera=null;exhibit=key?setOfParts[key]:null;soloPart=false;selectedPart=-1;
 let enable=!!exhibit;
 studyRoot.visible=enable;sceneRoot.visible=!enable;plateGroup.visible=!enable;sky.visible=!enable;
 document.body.toggleAttribute('data-study',enable);
 $('parts').hidden=!enable;
 $('layersBtn').title=enable?'返回建筑现场':'构造分层';
 $('layersBtn').querySelector('span').textContent=enable?'回到现场':'构造分层';
 $('layersBtn').querySelector('i').innerHTML=svg(enable?'prev':'layers');
 if(exhibit){
  for(const s of Object.values(setOfParts))s.parent.visible=s===exhibit;
  $('parts').innerHTML='<div class="glass partList"><strong>选取木件</strong>'+
   exhibit.parts.map(({name},i)=>'<button data-part="'+i+'"><em>'+String(i+1).padStart(2,'0')+'</em>'+name+'</button>').join('')+
   '<button data-part="-1" class="allParts">显示全部</button></div>';
  spread=key==='gong'?.59:key==='bent'?.46:key==='wen'?.73:.82;
  setSpread(spread);updateParts()
 }
 const full=key==='bent';
 let a=full?18:enable?5.75:55,b=full?18:enable?5.75:60;
 sun.shadow.normalBias=enable?.004:.017;
 sun.target.position.set(0,full?8.54:enable?1.51:6,enable?0:13);
 sun.position.copy(sun.target.position).add(full?vec(23,31,12):enable?vec(6,9.6,6.8):vec(60,96,68));
 Object.assign(sun.shadow.camera,{left:-a,right:a,bottom:-b,top:b,near:enable?.5:5,far:full?70:enable?24:228});
 sun.shadow.camera.updateProjectionMatrix();applyDaylight();relight();dirty=true
}
function setSpread(v){
 const delta=+v-spread;spread=+v;
 if(!exhibit)return;
 invalidateTape();
 for(let part of exhibit.parts)part.p.position.copy(part.offset).multiplyScalar(spread);
 if(soloPart&&selectedPart>=0){point.addScaledVector(exhibit.parts[selectedPart].offset,delta);setCamera()}
 if($('spread'))$('spread').value=Math.round(100*spread);
 if($('spreadV'))$('spreadV').textContent=Math.round(100*spread)+'%';
 relight();dirty=true
}

// Keep the user's camera while the isolated part fills the available space.
// The fit is computed along the current view so a back view remains a back view.
let studyCamera=null;
function centerSolo(){
 if(!exhibit)return;
 if(!soloPart||selectedPart<0){
  if(studyCamera){
   const s=studyCamera;point.copy(s.point);yaw=s.yaw;pitch=s.pitch;radius=s.radius;camera.fov=s.fov;
   camera.updateProjectionMatrix();setCamera()
  }
  studyCamera=null;return
 }
 const part=exhibit.parts[selectedPart];
 if(!part)return;
 if(!studyCamera)studyCamera={point:point.clone(),yaw,pitch,radius,fov:camera.fov};
 part.p.updateWorldMatrix(true,true);
 const bounds=new T.Box3().setFromObject(part.p,true),center=bounds.getCenter(vec()),inv=camera.quaternion.clone().invert();
 const tan=Math.tan(camera.fov*pi/360),wide=innerWidth/innerHeight;
 let dist=.19;
 for(const a of D)for(const b of D)for(const c of D){
  const p=vec(a>0?bounds.max.x:bounds.min.x,b>0?bounds.max.y:bounds.min.y,c>0?bounds.max.z:bounds.min.z).sub(center).applyQuaternion(inv);
  dist=Math.max(dist,p.z+Math.max(Math.abs(p.x)/wide/.668,Math.abs(p.y)/(wide<.9?.523:.596))/tan)
 }
 radius=dist;point.copy(center).add(vec((wide<.9?.06:-.087)*wide,-.103,0).multiplyScalar(tan*dist).applyQuaternion(camera.quaternion));setCamera()
}

function updateParts(){
 if(!exhibit)return;
 invalidateTape();
 exhibit.parts.forEach((part,i)=>{
  part.p.visible=selectedPart<0||!soloPart||i===selectedPart;
  part.p.traverse(o=>{
   if(o.isMesh)o.material=selectedPart<0||soloPart?o.userData.basic:i===selectedPart?o.userData.highlight:o.userData.dim
  })
 });
 centerSolo();
 for(const el of document.querySelectorAll('[data-part]'))el.setAttribute('aria-pressed',+el.dataset.part===selectedPart);
 relight();dirty=true
}
function selectPart(i){
 if(!exhibit)return;
 selectedPart=i;if(i<0)soloPart=false;updateParts();reflect();
 if(i>=0)$('parts').querySelector('[data-part="'+i+'"]')?.scrollIntoView({block:'nearest',inline:'nearest'})
}
function assemblyReference(type,index){
 const pairs={
  door:[[1,1],[2,1],[2,0],[0,0],[0,0],[0,1]],
  gong:[[0,0],[0,0],[0,2],[0,1],[0,1],[0,-1],[0,-1],[0,-1],[1,-1],[0,-1],[0,3]],
  bent:[[0,0],[2,-1],[0,1],[4,-1],[0,0],[0,0],[0,1],[1,0],[1,0],[0,2],[0,-1],[0,-1]]
 };
 const [photo,crop]=pairs[type]?.[index]||[0,-1];
 return '<button data-photo="'+photo+'" data-focus="'+crop+'">'+(type==='door'?'核对实拍':crop<0?'看原图':'核对局部')+'</button>'
}
function assemblyActions(p){
 const part=exhibit.parts[selectedPart];
 $('summary').textContent=part?part.description:p.summary;
 $('heading').textContent=part?part.name:p.title;
 return '<button data-control="assemble">合拢</button><input id="spread" type="range" min="0" max="100" aria-label="分解程度" value="'+Math.round(spread*100)+'"><button data-control="spread">展开</button>'+
  (part?'<button data-control="solo">'+(soloPart?'看组合':'单看此件')+'</button>':'')+
  assemblyReference(p.study,selectedPart)+
  (p.study==='bent'?'<button data-go="'+(selectedPart===2?'beam':'split')+'">'+(selectedPart===2?'到梁底':'回看剖面')+'</button>':p.study==='door'?'':'<button data-go="'+(p.study==='wen'?'gonglab':'wenlab')+'">对比'+(p.study==='wen'?'东大殿':'文殊殿')+'</button>')
}
function studyClick(name){
 if(!exhibit)return;
 if(name==='assemble')setSpread(0);
 else if(name==='spread')setSpread(1);
 else if(name==='solo'){soloPart=!soloPart;updateParts();reflect()}
}
function exitStudy(){if(exhibit)go(current==='trusslab'?'split':current==='gonglab'?'dougong':current==='wenlab'?'wenbr':'door')}
function studyPins(){
 if(!exhibit)return;
 let used=[];
 for(const [el,tag,i] of pins){
  const p=exhibit.parts[i];
  if(!p){el.hidden=true;continue}
  let q=p.anchor.clone().add(p.p.position).project(camera),x=(q.x+1)*.5*innerWidth,y=(1-q.y)*.5*innerHeight;
  el.hidden=(!p.p.visible||q.z<0||q.z>1||x<(innerWidth<701?18:245)||x>innerWidth-(sheet?434:83)||y<(innerWidth<680?127:74)||y>innerHeight-(innerWidth<680?244:122)||used.some(a=>Math.hypot(a[0]-x,a[1]-y)<27)||sheet==='guide');
  if(!el.hidden){el.style.left=x+'px';el.style.top=y+'px';used.push([x,y])}
  el.classList.toggle('selected',i===selectedPart)
 }
}
function studyMarks(){
 pins=exhibit.parts.map((part,i)=>{
  let el=document.createElement('button');el.className='studyMark';el.dataset.part=i;
  el.textContent=i+1;el.title=part.name;el.setAttribute('aria-label',part.name);
  $('marks').appendChild(el);return [el,part,i]
 });
}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-part]');if(!a||!exhibit)return;
 const i=+a.dataset.part;selectPart(i===selectedPart?-1:i)
});
let firstPointer;
world.addEventListener('pointerdown',e=>firstPointer=[e.clientX,e.clientY]);
world.addEventListener('click',e=>{
 if(measuring||!exhibit||!firstPointer||Math.hypot(e.clientX-firstPointer[0],e.clientY-firstPointer[1])>4||e.detail!==1)return;
 let ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);
 const hit=ray.intersectObject(exhibit.parent,true).find(h=>h.object.userData.part?.p.visible);
 if(hit)selectPart(exhibit.parts.indexOf(hit.object.userData.part));
 else selectPart(-1)
});


;
// ui
'use strict';
const pict={
 ruler:'<path d="M3 15L15 3l6 6L9 21zM6 12l2 2m1-5 3 3m0-6 2 2"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9l4 .4M5 13l4 .5M15 9.4L19 9M15 13.5l4-.5"/>',
 orbit:'<circle cx="12" cy="12" r="4"/><path d="M9 6.7C4 7.2 1 9.4 1 12s4.5 5.5 11 5.5 11-2.6 11-5.5c0-2.4-2.5-4.4-6.9-5.2M17 4l-3 2.5 2.4 3"/>',
 walk:'<circle cx="14" cy="4" r="1.9"/><path d="M6 13l2-4 4-1.5 3 4 4 1.5M12 8l-2 6 4.2 3.1 1.7 5M10 14l-1.4 5L5 22"/>',
 fly:'<path d="M21.8 2L2 10l8.8 2.9L14 22zM11 13L21.7 2"/>',
 layers:'<path d="M12 2L1.5 7.6 12 13l10.5-5.4zM2 12l10 5.4L22 12M2 16.6L12 22l10-5.4"/>',
 map:'<path d="M2 5l6.5-2.5 7 3L22 3v16l-6.5 2.5-7-3L2 21zM8.5 2.5v16m7-13v16"/>',
 help:'<circle cx="12" cy="12" r="9.4"/><path d="M9.4 9a2.7 2.7 0 1 1 4.2 2.3c-1.3.8-1.7 1.3-1.7 2.5m0 3h.1"/>',
 full:'<path d="M8 3H3v5m13-5h5v5M8 21H3v-5m13 5h5v-5"/>',
 pin:'<path d="M19.5 10c0 5.1-7.5 12-7.5 12s-7.5-6.9-7.5-12a7.5 7.5 0 1 1 15 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 light:'<path d="M8 5v2l2 3v10h4V10l2-3V5zM8 2h8M10 12h4"/>',
 reset:'<path d="M4 10a8.5 8.5 0 1 1 .6 6M4 4.5v6h6"/>',
 image:'<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><circle cx="8.4" cy="9.6" r="1.4"/><path d="M5.2 19l7.5-7.5 4.5 4.5 2-2 2.3 2.3"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
 next:'<path d="M9 5l7 7-7 7"/>',prev:'<path d="M15 5l-7 7 7 7"/>',more:'<path d="M5 15l7-7 7 7"/>',
 close:'<path d="M5 5l14 14M19 5L5 19"/>',
 eye:'<path d="M1 12s4-7.2 11-7.2 11 7.2 11 7.2-4 7.2-11 7.2S1 12 1 12Z"/><circle cx="12" cy="12" r="3.2"/>'
};
const svg=i=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+pict[i]+'</svg>';
const icon=i=>'<i>'+svg(i)+'</i>';
document.querySelectorAll('i[data-icon]').forEach(b=>b.innerHTML=svg(b.dataset.icon));
const shortcut={all:'总览',front:'东大殿',inside:'殿内',beam:'梁底题记',jamb:'门背题记',dougong:'斗栱',truss:'屋架',wen:'文殊殿'};
$('quick').innerHTML=Object.entries(shortcut).map(([k,t])=>'<button data-go="'+k+'">'+t+'</button>').join('');
let toast,guideY=0;
function notify(t){
 $('notice').textContent=t;$('notice').classList.add('visible');
 clearTimeout(toast);toast=setTimeout(()=>$('notice').classList.remove('visible'),2200)
}
const jumps=(ids)=>'<div class="jump">'+ids.map(id=>'<button data-go="'+id+'" class="'+(id===current?'active':'')+'">'+places[id].title+'</button>').join('')+'</div>';
const external=(ks)=>ks.map(k=>'<a class="link" target="_blank" rel="noopener noreferrer" href="'+refs[k][1]+'">'+refs[k][0]+'</a>').join('');
const activeKeys=()=>new Set(Object.keys(layerState).filter(k=>!layerState[k]));
const layerNames={structure:'柱、梁架与铺作',roof:'瓦面与屋脊',rafter:'椽、望板与角梁',ceiling:'东大殿平闇',wall:'门窗与墙面',altar:'佛坛与彩塑',inscriptions:'题记与影像',site:'院落、台基与塔幢',nature:'山体与树木',pines:'殿前两株油松 · 位置示意'};
function control(id,name,on){return '<button class="control" data-control="'+id+'" aria-pressed="'+on+'">'+name+'</button>'}
function actionButtons(){
 let p=places[current];
 let b='';
 if(p.study)b=assemblyActions(p);
 else if(p.slide){
  b='<span>沿梁查看</span><input type="range" min="-2.06" max="2.06" step=".01" value="'+clamp(point.z+21.42,-2.06,2.06)+'" id="slide" aria-label="沿梁查看"><button data-photo="0" data-focus="0">看原迹 '+icon('next')+'</button>'
 }else if(p.cat===gates||current==='enter'){
  b='<button data-control="doors">'+(doorOpen?'合上中门':'打开中门')+'</button><button data-control="shift">'+(doorShift?'恢复现门位':'看前廊推测')+'</button>'
 }else if(p.section!==undefined||p.strip){
  b='<button data-control="roofset">'+(layerState.roof?'揭去屋面':'复原屋面')+'</button><button data-go="'+(current==='split'?'truss':'split')+'">'+(current==='split'?'近看叉手':'查看剖面')+'</button>'
 }else if(current==='column'){
  b=focusActions()+'<button data-go="columnink">放大幢面</button><button data-go="beam">回梁底</button>'
 }
 if(current==='dougong'||current==='bracket')b+='<button data-go="gonglab">拆看柱头铺作 '+icon('next')+'</button>';
 if(current==='dougong')b+='<button data-control="elevations">前檐八柱</button>';
 if(p.post)b='<button data-go="'+(current==='postplain'?'postround':'postplain')+'">'+(current==='postplain'?'对照有卷杀':'对照无卷杀')+'</button><button data-control="axes">看柱位</button><button data-go="back">看完整后檐</button>';
 if(p.bLine!==undefined){
  let i=p.bLine;b=(i>0?'<button data-go="'+viewB(i-1)+'">向北 '+codeB(i-1)+'</button>':'')+'<button data-control="elevations">八柱标高</button>'+(i<7?'<button data-go="'+viewB(i+1)+'">向南 '+codeB(i+1)+'</button>':'')+'<button data-go="'+([0,7].includes(i)?'corner':'gonglab')+'">看铺作</button>'
 }
 if(['truss','split'].includes(current))b+='<button data-go="trusslab">拆看梁架</button><button data-control="profile">剖面尺度</button>';
 if(current==='back')b='<button data-go="postplain">近看柱头</button><button data-control="axes">看柱网</button>';
 if(p.under)b='<button data-go="'+p.under+'">翻到梁底</button><button data-go="'+tieTops[(tieTops.indexOf(current)+1)%4]+'">换一根梁</button><button data-go="split">看梁架剖面</button><button data-go="ceiling">看平闇</button>';
 if(current==='beams')b=tieIDs.map((k,i)=>'<button data-go="'+k+'">'+tieNames[i]+'</button>').join('');
 if(current==='doorrear'||current==='doorleft'){
  b=current==='doorrear'?'<button data-go="jamb">门颊题记</button><button data-go="doorleft">另一侧门背</button>':'<button data-go="year8">门扇题记</button><button data-go="doorrear">另一侧门背</button>';
  b+='<button data-go="doorlab">拆看板门</button>'
 }
 if(current==='columnink')b=focusActions();
 if(current==='wenpaint')b='<button data-photo="0" data-focus="1">放大画面</button><button data-go="arhat">对照东大殿罗汉</button>';
 if(current==='wenlong')b='<button data-photo="0" data-focus="0">看斜材实拍</button><button data-go="wentr">看叉手</button>';
 if(current==='wenbr')b='<button data-go="wenlab">拆看文殊殿铺作</button><button data-go="dougong">对照东大殿</button>';
 if(current==='wen')b='<button data-go="weninside">进殿</button><button data-go="wenbr">看斜栱</button><button data-go="wencrown">脊刹纪年</button>';
 if(current==='weninside')b='<button data-go="wenlong">近看长跨梁</button><button data-go="wentr">仰看叉手</button><button data-go="wenpaint">壁画位置</button>';
 if(current==='ridge')b='<button data-go="crown">移至脊中</button><button data-go="truss">揭瓦看草架</button>';
 if(current==='crown'||current==='wencrown')b='<button data-go="'+(current==='crown'?'wencrown':'crown')+'">对照'+(current==='crown'?'文殊殿':'东大殿')+'脊刹</button>';
 if(current==='all')b='<button data-go="gate">从山门开始步行 '+icon('next')+'</button>';
 if(current==='gate')b='<button data-go="gatemural">看山门内壁</button><button data-go="gatebeam">仰看彩梁</button><button data-go="screenwall">看影壁</button>';
 if(current==='gatemural')b=focusActions()+'<button data-go="gatebeam">仰看彩梁</button>';
 if(current==='gatebeam')b='<button data-photo="0">核对梁上彩绘</button><button data-go="gatemural">回望山门</button>';
 if(current==='upper')b='<button data-go="enter">进到檐下</button><button data-go="column">看大中经幢</button><button data-go="bell">看铁钟</button>';
 if(current==='bell')b='<button data-photo="0" data-focus="0">照片中的铁钟</button><button data-go="plaque">再看匾额</button>';
 if(current==='inside')b='<button data-go="beams">仰看四梁</button><button data-go="saints">近看佛坛</button><button data-go="rearaisle">走到后槽</button>';
 if(current==='aisle')b='<button data-go="jamb">找门颊题字</button><button data-go="year8">看门扇背面</button>';
 if(current==='front')b='<button data-go="enter">走到檐下</button><button data-go="split">看剖面</button><button data-control="axes">柱网尺度</button><button data-align="front">线稿叠合</button><button data-control="dating">断代对读 '+icon('next')+'</button>';
 if(current==='painting')b=muralControls();
 if(current==='plaque')b='<button data-photo="0" data-focus="0">读匾额</button><button data-go="door">看板门</button>';
 if(p.top)b+='<button data-go="'+p.top+'">翻到梁上</button><button title="由北向南依次查看四梁" data-go="'+tieIDs[(tieIDs.indexOf(current)+1)%4]+'">换一根梁</button>';
 if(current==='beam')b+='<button data-go="column">核对经幢</button>';
 if(['jamb','year8'].includes(current))b='';
 if(current==='door')b+='<button data-go="doorrear">绕到门背</button><button data-go="doorlab">拆看板门 '+icon('next')+'</button>';
 if(p.cat===aux){
  const i=annexGuide.indexOf(current),j=roomGuide.indexOf(current);
  if(i>0)b='<button data-go="'+roomGuide[i]+'">进入室内</button>'+(i===4?'<button data-go="loftin">到楼上</button>':'');
  if(j>0)b='<button data-go="'+annexGuide[j]+'">看外观</button>'+(j===4?'<button data-go="loftin">到楼上</button>':'')+([2,3,7].includes(j)?'<button data-go="crossway">看南北副轴</button>':'')
 }
 if(current==='court')b='<button data-go="crossway">看南北副轴</button><button data-go="vault">看券洞</button><button data-go="stair">到台阶前</button>';
 if(current==='doorleft')b+='<button data-go="qianfu">乾符五年</button><button data-go="middleback">看相邻门</button>';
 if(current==='enter')b+='<button data-go="threshold">低头看门槛</button>';
 if(current==='door')b+='<button data-go="nails">门钉</button><button data-go="handle">门环</button>';
 if(current==='threshold')b='<button data-photo="0" data-focus="0">踏步实拍</button><button data-photo="0" data-focus="1">门颊下端</button><button data-go="base">看柱础</button><button data-go="enter">回到门前</button>';
 if(current==='nails')b='<button data-photo="0" data-focus="0">门钉原图</button><button data-photo="1" data-focus="0">门背横木</button><button data-go="handle">门环</button><button data-go="doorlab">拆看板门</button>';
 if(current==='handle')b='<button data-photo="0" data-focus="1">放大实拍</button><button data-go="nails">近看门钉</button><button data-go="doorlab">拆看板门</button>';
 if(current==='middleback'||current==='goldink')b=(current==='middleback'?'<button data-go="goldink">金代门扇题记</button>':'<button data-go="middleback">看整扇</button>')+'<button data-go="late">五代门颊题记</button><button data-go="doorleft">相邻门背</button>';
 if(photoModes.includes(p.id)){
   let tag=projected?(['painting','gatemural'].includes(p.id)?'隐藏投映':'返回释文'):['painting','gatemural'].includes(p.id)?'投映壁画':['jamb','year8','qianfu','late'].includes(p.id)?'投映图版':'投映实拍';
   if(['jamb','year8'].includes(current))b='<button data-photo="0">看调查图</button><button data-go="'+(current==='jamb'?'doorrear':'doorleft')+'">看整扇</button><button data-go="'+(current==='jamb'?'year8':'jamb')+'">'+(current==='jamb'?'去看八年':'去看七年')+'</button>';
   if(current==='year8')b+='<button data-go="qianfu">同间门颊</button>';
   if(current==='qianfu')b='<button data-photo="0">看图三</button><button data-go="doorleft">看整扇</button><button data-go="year8">同间门扇</button><button data-go="late">到五代题记</button>';
   if(current==='late')b='<button data-photo="0">看图二</button><button data-go="middleback">看整扇</button><button data-go="goldink">到金代题记</button><button data-go="qianfu">回看乾符</button>';
   b+='<button data-control="project">'+tag+'</button>'
 }
 if(['truss','split','side','trusslab','gonglab','dougong','origin','beamback'].includes(current))b+='<button data-align="">线稿叠合</button>';
 $('action').innerHTML=b;
 $('era').textContent=p.era+(p.id==='column'&&tourLight.loaded?'  ·  实拍局部示意':(photoModes.includes(p.id)||p.id==='goldink'||p.id==='column')?(projected?'  ·  影像近似投映':['painting','gatemural'].includes(p.id)?'  ·  分区示意':'  ·  排印释文'):'');
 if($('spread'))$('spread').oninput=e=>setSpread(Number(e.target.value)/100);
 if($('slide'))$('slide').oninput=e=>{
  const z=Number(e.target.value)-21.42;
  if(mode!=='orbit'||Math.abs(point.x-p.view[0])>.02||Math.abs(pitch-1.5695)>.01){
   point.set(p.view[0],20.66,z);radius=1.17;yaw=0;pitch=1.5695;setMode('orbit',false)
  }
  point.z=z;interactiveDraw();setCamera()
 }
}
function reflect(){
 peerPanel();
 let p=places[current];$('heading').textContent=p.title;
 $('era').textContent=p.era;$('summary').textContent=p.summary;
 document.querySelectorAll('#quick button').forEach(b=>{
  const sel=b.dataset.go===current;b.classList.toggle('active',sel);
  if(sel){let n=$('quick');n.scrollLeft=b.offsetLeft-n.clientWidth/2+b.offsetWidth/2}
 });
 actionButtons();makePins();dirty=true
}
function setMarks(on){
 marked=on;$('marks').hidden=!on;$('markBtn').setAttribute('aria-pressed',on);$('markBtn').classList.toggle('on',on);
 dirty=true
}
const markSites={
 doorrear:[['jamb',[12.163,15.47,-12.746],'咸通七年'],['doorlab',[9.77,16.014,-12.851],'门背横木']],
 middleback:[['late',[-2.958,15.4,-12.746],'五代 · 门颊'],['goldink',[-4.02,15.68,-12.71],'金代 · 门扇']],
 doorleft:[['qianfu',[-12.163,15.90,-12.746],'乾符五年'],['year8',[-11.45,15.48,-12.71],'咸通八年'],['doorlab',[-9.024,16.823,-12.851],'门扇构造']],
 beamback:[['beam',[-7.56,21.317,-22.567],'翻到梁底']],
 front:[['inside',[0,16.15,-12.2],'入殿'],['dougong',[-7.56,20.36,-10.71],'柱头铺作'],['door',[10.1,15.96,-12.41],'板门'],['ridge',[7.93,27.28,-21.42],'鸱吻']],
 enter:[['plaque',[0,19.649,-11.38],'明代匾额'],['inside',[0,15.96,-12.745],'入殿'],['dougong',[-2.52,20.13,-10.8],'柱头铺作']],
 inside:[['beam',[-7.56,20.648,-20.32],'宁公遇'],['zheng',[-2.52,20.648,-20.19],'梁底题记'],['ceiling',[4.751,21.98,-21.717],'平闇'],['arhat',[12.6,16,-18.758],'看罗汉']],
 tower:[['archcell',[31.72,14.557,-28.743],'看塔室'],['ming',[35.18,15.731,-29.816],'正统幢']],
 galan:[['galanin',[16.536,2.471,65.56],'入殿']],loft:[['loftin',[-35.91,7.912,22],'看楼上']],
 door:[['nails',[8.766,16.03,-12.566],'门钉'],['jamb',[12.163,15.47,-12.38],'转到门背'],['base',[7.56,14.143,-12.16],'柱础']],
 dougong:[['bracket',[-5.04,20.621,-11.43],'补间'],['door',[-2,17.6,-12.45],'看板门']],
 beams:[['beam',[-7.56,20.65,-22.844],'宁公遇'],['zheng',[-2.52,20.65,-21.53],'河东官名'],['wish',[2.52,20.65,-20.481],'造殿愿文'],['lu',[7.56,20.65,-22.52],'代州官名']],
 wen:[['weninside',[-19.44,3.28,52],'入殿'],['wenbr',[-18.681,6.216,59.2],'铺作']],
 lower:[['wen',[-18,4.111,52],'文殊殿'],['court',[0,3.33,30],'登阶']],
 gate:[['lower',[0,1.751,72.74],'穿过山门']],court:[['stair',[0,4.296,10.82],'上东大殿'],['vault',[-8.192,4.955,10.918],'看窑洞'],['north',[-13,4,22],'北厢房'],['south',[13,4,22],'南厢房']],
 stair:[['enter',[0,5.16,10.721],'到达上院']],
 all:[['front',[0,26.2,-21.5],'东大殿'],['tower',[31.7,18.13,-29.83],'祖师塔'],['wen',[-29,11.38,52],'文殊殿'],['gate',[0,6.8,76.7],'山门'],['court',[0,4,22],'中庭'],['galan',[19.95,6.3,65.56],'伽蓝殿']]
};
tieTops.forEach((id,i)=>markSites[id]=[[tieIDs[i],[places[tieIDs[i]].view[0],21.317,-22.567],'翻到梁底']]);
let pins=[];
function makePins(){
 $('marks').innerHTML='';
 if(exhibit){studyMarks();return}
 pins=(markSites[current]||[]).map(([id,where,name])=>{
  let el=document.createElement('button');el.className='hot';el.dataset.go=id;el.innerHTML='<b></b><span>'+name+'</span>';
  $('marks').appendChild(el);return [el,vec(...where),id]
 });
}
function updatePins(){
 if(!marked)return;
 if(exhibit){studyPins();return}
 let used=[];
 for(let [el,location,id] of pins){
  let v=location.clone().project(camera),x=(v.x+1)*.5*innerWidth,y=(1-v.y)*.5*innerHeight;
  el.hidden=v.z<0||v.z>1||x<20||x>innerWidth-(sheet&&sheet!=='guide'?500:115)||y<(innerWidth<621?111:85)||y>innerHeight-(x<510?224:128)||movingNow&&mode!=='orbit'||!layerState.structure&&!layerState.wall||used.some(p=>Math.abs(x-p[0])<115&&Math.abs(y-p[1])<45)||section!==21||!layerState.roof&&id==='ridge'||sheet==='guide'&&x<460;
  if(!el.hidden){el.style.left=x+'px';el.style.top=y+'px';used.push([x,y])}
 }
}
let mapCone;
function plan(){
 let map='<svg id="plan" role="img" aria-label="东朝上、北向左的院落简图，点建筑名称切换视角" viewBox="0 0 344 309">';
 map+='<path d="M47 14H297V267H47Z" fill="#b7a6780c" stroke="#c0ae7480"/><path d="M172 28V269M47 93H297M47 164H297" stroke="#f3ebce60" fill="none" stroke-dasharray="4 4"/>';
 map+='<g fill="#5a604f" stroke="#e9d094" stroke-width=".6">';
 for(let [x,z,w,d] of [[0,-21.42,40,24],[-29,52,23,34],[0,76.7,16,8],[19.95,65.56,8,11],[-17.36,22,7,21],[17.36,22,7,21],[-40.28,22,10,21],[-36.14,-16.51,8,17],[34.26,-16.58,8,16],[39.034,22,7,21],[35.71,55.5,6.184,34.93],[-15.8,74.796,10.81,4.786],[14.711,74.928,8.512,4.753],[25.181,41.098,9.974,5.456],[0,7,75,5]]){
  map+='<rect x="'+(172+2.61*(x-w/2))+'" y="'+(93+(z-d/2)*2.06)+'" width="'+w*2.61+'" height="'+d*2.06+'" rx="1"/>'
 }
 map+='</g><path d="M29 33H8l8-4m-8 4 8 4" stroke="#e1be7d" fill="none"/><text x="12" y="23">北</text><text x="166" y="12">东</text>';
 for(let [id,x,y,t] of [['front',172,48,'东大殿'],['wen',97,202,'文殊殿'],['gate',172,250,'山门'],['galan',235,229,'伽蓝殿'],['wan',78,58,'万善堂'],['guan',260,58,'关帝殿'],['tower',254,29,'祖师塔'],['court',171,142,'中庭'],['loft',60,142,'花雨楼'],['extra',273,142,'旁门'],['southrow',265,193,'南长房'],['lower',181,195,'乾符幢'],['column',172,84,'大中幢']]){
  let c=id===current;
  map+='<g data-go="'+id+'"><rect x="'+(x-25)+'" y="'+(y-11)+'" width="50" height="22" fill="'+(c?'#924431':'#1a201cd4')+'" rx="4"/><text text-anchor="middle" x="'+x+'" y="'+(y+4)+'">'+t+'</text></g>'
 }
 map+='<g id="mapCone" pointer-events="none"><path d="M0 0l-10-16H10Z" fill="#edc27477"/><circle r="4.5" fill="#ffce75" stroke="#22271e"/></g><text x="172" y="291" text-anchor="middle" opacity=".7">西侧入口 · 示意图</text></svg>';
 return map
}
function updateMap(){
 if(mapCone){
  const p=camera.position;mapCone.setAttribute('transform','translate('+clamp(172+2.61*p.x,13,331)+' '+clamp(93+2.06*p.z,8,274)+') rotate('+(-yaw*180/pi)+')')
 }
}
function detailsHTML(p){
 return '<p>'+p.more+'</p><h3>实拍与文献索引</h3><div class="pictures">'+p.img.map((id,i)=>{
  let t=figures[id];return '<button data-photo="'+i+'" title="'+t.title+'"><img loading="lazy" src="'+(t.preview||t.src)+'" alt="'+t.title+'"><span>'+t.kind+'　'+String(i+1).padStart(2,'0')+icon('full')+'</span></button>'
 }).join('')+'</div><p class="note">三维文字为排印节录。局部投映仅近似对齐，字形、色泽和损伤请核对原图。滚轮放大，拖动平移。</p>'+(!window.foguangPack?'<a class="link" href="gallery.html#'+p.id+'" target="_blank" rel="noopener">查阅相关图录</a>':'')+'<h3>关联点位</h3>'+jumps(p.related)+'<h3>考证资料</h3>'+external(p.links)
}
function searchTerms(text){
 return text.toLowerCase().replaceAll('寧','宁').replaceAll('間','间').replaceAll('頰','颊').replaceAll('門','门').replaceAll('樑','梁').replaceAll('殿內','殿内').replaceAll('祇','祗').replaceAll('栱','拱').replaceAll('鋪','铺').replaceAll('鬥','斗').replaceAll('庑殿顶','屋顶').replaceAll('斗拱','铺作').replaceAll('斗栱','铺作').replaceAll('断代','纪年').replaceAll('题字','题记').replaceAll('门板','板门').replaceAll('梁背','梁上').replaceAll('平暗','平闇').replaceAll('天花板','天花').replaceAll('明袱','明栿');
}
function setupGuide(){
 const input=$('seekPlace'),b=$('guideList'),a=$('searchResults');
 if(!input)return;
 const cards=Object.values(places);
 input.oninput=()=>{
  const words=searchTerms(input.value).trim().split(/\s+/).filter(Boolean);
  a.hidden=!words.length;b.hidden=!!words.length;
  if(!words.length){a.innerHTML='';return}
  let hits=cards.map(p=>{
   const corpus=[p.title,p.era,p.summary,p.cat,p.more,...p.img.map(id=>figures[id].title)].map(searchTerms);
   const ranks=words.map(w=>corpus.findIndex(c=>c.includes(w)));
   return [p,ranks.includes(-1)?-1:ranks.reduce((a,b)=>a+b,0)]
  }).filter(o=>o[1]>=0).sort((a,b)=>a[1]-b[1]);
  a.innerHTML=hits.length?'<h3>找到 '+hits.length+' 个观察点</h3>'+hits.map(([p])=>'<button data-go="'+p.id+'"><strong>'+p.title+'</strong><small>'+p.era+'</small></button>').join(''):'<p class="note">未找到匹配点位。可以试试“梁底”“门背”“铺作”或“857”。</p>';
  $('pane').scrollTop=0
 };
 input.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')a.querySelector('button')?.click()};
}
function openPane(id,retain=false){
 closeSkyPanel();
 clearPick();
 let scroll0=$('pane').scrollTop;
 if(sheet==='guide')guideY=scroll0;
 sheet=id;mapCone=null;
 let p=places[current],body='';
 $('dTitle').textContent=({guide:'全寺导览',details:p.title,layers:'构造分层',help:'操作与资料'})[id];
 if(id==='guide'){
  body='<input id="seekPlace" type="search" placeholder="查点位、构件、题记或年代" aria-label="搜索全寺观察点"><div id="searchResults" hidden></div><div id="guideList">'+plan()+'<div class="jump"><button data-go="all">三重院落</button><button data-go="gate">山门</button><button data-control="axes">东大殿柱网</button></div>'+Object.entries(series).map(([name,ids])=>'<h3>'+name+'</h3>'+jumps(ids.filter(k=>k!=='all'&&k!=='gate'))).join('')+'</div>';
 }else if(id==='details')body=detailsHTML(p);
 else if(id==='layers'){
  body='<h3>构件拆解</h3><div class="jump peerJump"><button data-go="trusslab">拆看梁架</button><button data-go="doorlab">拆看板门</button><button data-go="gonglab">东大殿斗栱</button><button data-go="wenlab">文殊殿斗栱</button></div><h3>分层与尺度</h3><div class="jump"><button data-control="resetLayers">全部显示</button><button data-control="timber">只看木构</button><button data-go="split">东大殿剖面</button><button data-control="axes">柱网尺度</button><button data-go="postplain">比较后檐柱头</button><button data-control="elevations">前檐八柱标高</button><button data-control="profile">剖面尺度</button><button data-align="">线稿叠合</button></div><h3>可见构件</h3>'+
  Object.entries(layerNames).map(([k,v])=>control(k,v,layerState[k])).join('')+
  control('project','题记与壁画投映'+(projected?' · '+activePlates.size+' 处':''),projected)+'<h3>沿南北方向移动剖切面</h3><input id="cut" type="range" min="-19" max="21" step=".05" aria-label="剖切位置" value="'+section+'"><p id="sliceLabel" class="note"></p><h3>空间对比</h3>'+control('doors','打开两殿中门',doorOpen)+control('shift','前壁退至内柱列 · 推测',doorShift)+'<p class="note">前廊推测只更改东大殿门窗位置。原有门板可以移装，不能用题写时间代替安装时间。分层显示不改变步行碰撞范围，穿越构件请用飞行。</p>'
 }else body='<h3>引导模式</h3><p>点「演示导览」或按 J 开始。用左右方向键或翻页笔切换，Esc 退出。手动演示时，随时可以拖动三维场景。</p><h3>自由探索</h3><p>环绕时拖动旋转，右键拖动平移。双击模型可选取新的观察中心。滚轮推近或拉远。</p><p>步行或飞行时，用 W A S D 或方向键移动，拖动转头。Q 与 E 降低、抬高视点。Shift 加速，Alt 慢行。触屏可用左侧摇杆与双指缩放。</p><p>单击建筑、门、梁、斗栱等构件，可以就近查阅照片或跳到相应观察点。按 T 可在模型表面取两点量距，仅供比较模型比例。</p><p>看原图时可以按“固定对照”。这样，转到梁背、门背或拆看铺作时，实物照片仍在画面一侧。拖动标题移动图框，滚轮推近照片，点图框下方的位置名可回到取景处。</p><p>按 1、2、3 切换视角，R 复位，P 标注，L 补光，I 实物对照，B 断代对读，M 导览，G 柱网尺度，C 线稿叠合，H 隐藏界面，Esc 关闭面板。</p>'+
  '<h3>季节与光照</h3><p>点上方“四季光影”或按 V。选季节后，拖动时间条可观察阴影移动，也可以播放一整天。关掉面板后仍会播放，按 Esc 可暂停。光色可随时间变化、设定色温或自选颜色。冬季可调积雪，夜间可以开关暖光。按 L 给近处补光。点时间数字可直接输入四位数，点“留影”可下载当前视角的无界面 PNG 图片。若浏览器允许，设置会保存在本机。</p><p>采用北京时间，四季各取一个代表日。按<a href="https://www.wikidata.org/wiki/Q44615" target="_blank" rel="noopener">佛光寺位置</a>和 <a href="https://gml.noaa.gov/grad/solcalc/solareqns.PDF" target="_blank" rel="noopener">NOAA 近似公式</a>估算太阳方向与日出日落时间，不含当地山体对地平线的遮挡。天空、气象、月色、灯光和木石纹理都是示意。构件分解沿用固定照明，资料原图保持原色。</p>'+
  control('quality','精细阴影与环境遮蔽',highQuality)+
  '<h3>精度说明</h3><p>东大殿按公开研究的规则尺寸和营造学社图重建。柱网间距、板门构造和题字梁次序有文献依据。其余构件多为近似造型。文殊殿、塔幢为结构和体量示意，配殿只表现建筑轮廓和简化内部。</p><p>本模型没有接入原始点云。塑像、壁画、地形、题记字形及表面痕迹不能用于测量或鉴定。寺外墓塔群及未核实的附属空间未建模。</p><p>天空、植被与通用材质来自 <a href="https://polyhaven.com/license" target="_blank" rel="noopener">Poly Haven · CC0</a>。照片沿用原作者的署名及许可，图版附原始出处。</p><h3>资料与实景</h3>'+(!window.foguangPack?'<a class="link" href="gallery.html" target="_blank" rel="noopener">在线图录 · 照片和调查图</a>':'')+external(['vr','liang','luo','rule','old','build','ground','survey','scan','wen','site','art','wang','wangPillar','plaque1','plaque2'])+'<p class="note"><a href="credits.html" target="_blank" rel="noopener">查看材质与影像署名</a></p><p class="note">照片与图版来源列于每幅图下。文献图版请到来源页查阅。网页版照片已压缩，投映与裁切图沿用原许可。三维渲染使用 Three.js r160，MIT 许可。</p>';
 $('pane').innerHTML=body;$('drawer').hidden=false;$('drawer').classList.toggle('left',id==='guide');
 $('hud').classList.toggle('openLeft',id==='guide');$('rtools').hidden=id!=='guide';
 $('pane').scrollTop=retain&&id!=='details'?scroll0:id==='guide'?guideY:0;
 mapCone=$('mapCone');
 if(id==='guide')setupGuide();
 if(id==='layers'){
  let fn=()=>{$('sliceLabel').textContent=section>=21?'完整显示':'全景裁切 · 中轴向'+(section<0?'北':'南')+' '+Math.abs(section).toFixed(2)+' 米，保留北侧'};
  $('cut').oninput=e=>{interactiveDraw();setSection(e.target.value);fn()};fn()
 }
 dirty=true
}
function closePane(){
 if(sheet==='guide')guideY=$('seekPlace')?.value?0:$('pane').scrollTop;sheet='';mapCone=null;
 $('drawer').hidden=true;$('hud').classList.remove('openLeft');$('rtools').hidden=false;dirty=true
}
function togglePane(id){if(sheet===id)closePane();else openPane(id)}
function uiHide(off){if(off)closeSkyPanel();$('hud').hidden=off;$('show').hidden=!off}
function controlAction(name){
 let rebuild=true;
 if(name==='elevations'){openAxes('record');return}
 if(name==='profile'){openAxes('frame');return}
 if(name==='axes'){openAxes(places[current].post?'rise':'plan');return}
 if(name==='dating'){openEvidence(0);return}
 if(['assemble','spread','solo'].includes(name)){studyClick(name);return}
 if(name==='project'){useProjection(!projected,sheet==='layers');if(projected)notify('局部影像 · 位置近似，点实物对照核验原图');return}
 if(name==='doors'){doorOpen=!doorOpen;setDoorGeometry();notify(doorOpen?'两座大殿的中门已打开':'两座大殿的中门已合上')}
 else if(name==='shift'){
  if(current==='jamb'||current==='year8'||current==='qianfu'||current==='late'){go('origin');return}
  doorShift=!doorShift;setDoorGeometry(true);
  notify(doorShift?'推测状态 · 门窗向殿内退一间':'恢复现状门位')
 }else if(name==='resetLayers'||name==='timber'){
  for(let k of Object.keys(layers))layerState[k]=name==='resetLayers'||k==='structure';
  projected=false;
  setSection(21);doorShift=false;setDoorGeometry(true)
 }else if(name==='quality'){
  if(!renderer.capabilities.isWebGL2){notify('当前设备仅支持基础画质');return}
  highQuality=!highQuality;resizeCanvas()
 }else if(name==='roofset'){
  layerState.roof=layerState.rafter=layerState.ceiling=!layerState.roof;
  notify(layerState.roof?'瓦面、椽望和平闇已显示':'已隐藏瓦面、椽望和平闇')
 }else if(name in layerState)layerState[name]=!layerState[name];
 layersApply();actionButtons();
 if(mode==='walk'&&!legal(camera.position.x,camera.position.z)){
  walkTo(camera.position.x,camera.position.z);setCamera()
 }
 if(sheet&&rebuild)openPane(sheet,true)
}
document.addEventListener('click',e=>{
 let a=e.target.closest('[data-go],[data-control],[data-mode],[data-photo]');if(!a)return;
 if(a.dataset.go)go(a.dataset.go,sheet==='details'&&$('pane').contains(a)&&innerWidth>760);
 if(a.dataset.control)controlAction(a.dataset.control);
 if(a.dataset.mode)setMode(a.dataset.mode);
 if(a.dataset.photo!==undefined)showPhoto(+a.dataset.photo,+(a.dataset.focus??-1))
});
$('dClose').onclick=closePane;
$('home').onclick=()=>go('front');
$('indexBtn').onclick=()=>togglePane('guide');
$('layersBtn').onclick=()=>exhibit?exitStudy():togglePane('layers');
$('proof').onclick=()=>togglePane('details');
$('helpBtn').onclick=()=>togglePane('help');
$('markBtn').onclick=()=>setMarks(!marked);
$('lightBtn').onclick=()=>{setLit(!lit);notify(lit?'近处补光已打开':'已关闭补光')};
$('zoomIn').onclick=()=>zoom(-.262);$('zoomOut').onclick=()=>zoom(.262);
$('reset').onclick=()=>go(current);
$('hide').onclick=()=>uiHide(true);$('show').onclick=()=>uiHide(false);
$('fullBtn').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{notify('当前浏览器不支持全屏，可按 H 隐藏界面')}
};

let photoContext='',photoIndex=0,imageZoom=1,fitZoom=1,imageOffset=[0,0],photoDrag=new Map(),photoPinch=0;
let pic=$('original');
function setTransform(){
 let a=Math.max(0,(pic.naturalWidth*imageZoom-stage.clientWidth)/2),b=Math.max(0,(pic.naturalHeight*imageZoom-stage.clientHeight)/2);
 imageOffset=[clamp(imageOffset[0],-a,a),clamp(imageOffset[1],-b,b)];
 pic.style.transform='translate(-50%,-50%) translate('+imageOffset[0]+'px,'+imageOffset[1]+'px) scale('+imageZoom+')';
 $('zFit').textContent=Math.round(imageZoom*100)+'%';moveFrameMarker();
}
function photoFit(){
 if(!pic.naturalWidth)return;
 cropIndex=-1;imageOffset=[0,0];imageZoom=fitZoom=Math.min(stage.clientWidth/pic.naturalWidth,stage.clientHeight/pic.naturalHeight,1.66)*.988;
 setTransform()
}
function imgScale(r,x=0,y=0){
 let prev=imageZoom;
 imageZoom=clamp(r*prev,Math.min(1,fitZoom),Math.max(5,5*fitZoom));
 imageOffset=[x+(imageOffset[0]-x)*imageZoom/prev,y+(imageOffset[1]-y)*imageZoom/prev];setTransform()
}
function showPhoto(number,focus=-1,context=null){ 
 if(context||!$('viewer').open)photoContext=context||current;
 held.clear();let ids=places[photoContext||current].img;photoIndex=(number+ids.length)%ids.length;
 let entry=figures[ids[photoIndex]];
 if(!entry.li)focus=-1;setupFocus(ids[photoIndex],focus);
 $('type').textContent=entry.kind;
 $('imTitle').textContent=entry.title;
 $('pageNo').textContent=(photoIndex+1)+' / '+ids.length;
 $('varrows').hidden=ids.length<2;
 const license=entry.li?'<a href="https://creativecommons.org/licenses/'+entry.li.slice(3).toLowerCase().replace(' ','/')+'/" target="_blank" rel="noopener noreferrer">'+entry.li+'</a>　':'';
 $('credit').innerHTML=entry.author+'　'+license+'<a href="'+entry.url+'" target="_blank" rel="noopener noreferrer">来源 ↗</a>';
 if(!$('viewer').open)$('viewer').showModal();
 $('pinPicture').disabled=true;pic.style.visibility='hidden';
 pic.onload=()=>{
  photoFit();if(focus>=0)changeCrop(focus);$('pinPicture').disabled=false;pic.style.visibility='visible';$('pageNo').title=pic.naturalWidth+' × '+pic.naturalHeight
 };
 pic.src=entry.src;pic.alt=entry.title;
 if(pic.complete&&pic.naturalWidth)pic.onload()
}
stage.addEventListener('wheel',e=>{
 e.preventDefault();let r=stage.getBoundingClientRect();
 imgScale(Math.exp(clamp(-e.deltaY*.0017,-.42,.42)),e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)
},{passive:false});
stage.ondblclick=e=>{
 if(imageZoom>fitZoom*1.21)photoFit();
 else {let r=stage.getBoundingClientRect();imgScale(2.75,e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)}
};
stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);photoDrag.set(e.pointerId,[e.clientX,e.clientY]);photoPinch=0};
stage.onpointermove=e=>{
 if(!photoDrag.has(e.pointerId))return;
 let [x,y]=photoDrag.get(e.pointerId);
 photoDrag.set(e.pointerId,[e.clientX,e.clientY]);
 if(photoDrag.size>1){
  let [a,b]=[...photoDrag.values()],len=Math.hypot(a[0]-b[0],a[1]-b[1]);if(photoPinch&&len)imgScale(len/photoPinch);photoPinch=len
 }else {imageOffset[0]+=e.clientX-x;imageOffset[1]+=e.clientY-y;setTransform()}
};
stage.onlostpointercapture=e=>photoDrag.delete(e.pointerId);
$('closeImage').onclick=()=>$('viewer').close();
$('zMinus').onclick=()=>imgScale(.735);$('zPlus').onclick=()=>imgScale(1.36);
$('zFit').onclick=photoFit;$('zReal').onclick=()=>imgScale(1/imageZoom);
$('nextImg').onclick=()=>showPhoto(photoIndex+1);$('prevImg').onclick=()=>showPhoto(photoIndex-1);
$('skyBtn').onclick=()=>toggleSkyPanel();
async function boot(){
 $('loader').querySelector('span').textContent='正在载入石材、木纹与天光';
 await dayStart;
 if(tourLight.loadFailed){startupInfo('材质下载中断，请检查网络或试试轻量模式。');return}
 $('loader').querySelector('span').textContent='正在构建三重院落与木构细部';
 await new Promise(resolve=>requestAnimationFrame(resolve));
 await assemble();tourProgress(94);
 $('loader').querySelector('span').textContent='正在计算树影、屋瓦与天光';
 await new Promise(resolve=>requestAnimationFrame(resolve));
 $('skyBtn').hidden=!tourLight.loaded;
 if(tourLight.loaded)syncSkyUI();
 const id=location.hash.slice(1);
 setMarks(true);go(Object.hasOwn(places,id)?id:'front');
 paint();updatePins();tourProgress(100);window.tourReady=true;
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 $('loader').hidden=true;window.dispatchEvent(new Event('tour-ready'));
 requestAnimationFrame(loop)
}
window.addEventListener('DOMContentLoaded',()=>requestAnimationFrame(()=>boot().catch(err=>{
 console.error('启动未完成',err);
 startupInfo('模型未能完全载入。请使用轻量模式，或在支持硬件加速的浏览器中打开。')
})),{once:true});


;
// weather-ui
'use strict';
// Changing the light never moves the visitor, changes cutaways or resets doors.
const seasonButtons=Array.from(document.querySelectorAll('[data-season]'));
const hourButtons=Array.from(document.querySelectorAll('[data-hour]'));
const sunButtons=Array.from(document.querySelectorAll('[data-sun]'));
const tintButtons=Array.from(document.querySelectorAll('[data-tint]'));
const windowOfDay=75000;
function lightTimes(){
 const {noon,rise,set}=riseSet[climate.season];
 return [Math.round(rise+41),Math.round(noon),Math.round(set-38),1260]
}
function syncSkyUI(){
 const el=$('skyBtn'),o=climate,k=o.season,when=displayTime(o.minutes),season=seasons[k],rs=riseSet[k];
 const {key,autoK,night,s:solar}=seasonLightState(),paint='#'+key.getHexString(),ch=lightTimes();
 const dark=night>.58;
 const info=season.name+' · '+when;
 $('skyReadout').textContent=info;
 el.dataset.night=dark?'1':'0';
 el.setAttribute('aria-label','季节与光照，'+season.name+'季 '+when);
 el.setAttribute('title','季节与光照（V） · '+info);
 el.dataset.playing=sunMotion?'1':'0';
 $('skyTag').textContent=sunMotion&&innerWidth<1400?when:'四季光影';
 $('sampleDate').textContent=season.date;
 const direction=(Math.atan2(-solar.v.z,-solar.v.x)*180/pi+360)%360;
 const sector=['北','东北','东','东南','南','西南','西','西北'][Math.round(direction/45)%8];
 $('sunDirection').textContent=solar.degrees>0?'太阳在'+sector+'方  ·  高度 '+solar.degrees.toFixed(1)+'°':night>.9?'夜景  ·  月色与照明示意':o.minutes<rs.noon?'晨曦  ·  日出前':'暮光  ·  日落后';
 $('sampleDate').title='当地的理论太阳中天时间约 '+displayTime(rs.noon);
 for(const [i,b] of seasonButtons.entries())b.setAttribute('aria-pressed',k===i);
 $('nowTime').textContent=when;$('dayTime').value=o.minutes;
 $('dayTime').setAttribute('aria-valuetext',when+' 北京时间');
 const play=$('playSky');
 play.setAttribute('aria-pressed',sunMotion);
 play.setAttribute('aria-label',sunMotion?'暂停昼夜变化':'播放昼夜变化');
 play.title=sunMotion?'暂停在当前时间':'约 75 秒演示一个昼夜';
 play.querySelector('span').textContent=sunMotion?'暂停播放':'播放一天';
 play.querySelector('path').setAttribute('d',sunMotion?'M5 4H9V16H5ZM12 4H16V16H12Z':'M5 3L16 10L5 17Z');
 const r=rs.rise/14.39+'%',s=rs.set/14.39+'%';
 $('timeStrip').style.setProperty('--rise',r);$('timeStrip').style.setProperty('--set',s);
 $('sunrise').textContent='日出 '+displayTime(rs.rise);$('sunset').textContent='日落 '+displayTime(rs.set);
 for(const [i,b] of hourButtons.entries()){
  b.title=displayTime(ch[i]);b.setAttribute('aria-pressed',ch[i]===o.minutes)
 }
 $('lightSample').style.backgroundColor=paint;
 $('keyLabel').textContent=o.colorMode==='tint'?o.color.toUpperCase():o.colorMode==='temp'?o.temperature+' K':night>.93?'月色':('约 '+Math.round(autoK/50)*50+' K');
 for(const b of sunButtons)b.setAttribute('aria-pressed',b.dataset.sun===o.colorMode);
 $('kelvinRow').hidden=o.colorMode!=='temp';$('tintRow').hidden=o.colorMode!=='tint';
 $('kelvin').value=o.temperature;$('kelvin').setAttribute('aria-valuetext',o.temperature+' K');
 $('customTint').value=o.color;
 for(const b of tintButtons)b.setAttribute('aria-pressed',b.dataset.tint===o.color);
 $('skyEV').value=Math.round(o.exposure*10);
 $('evText').textContent=(o.exposure>0?'+':'')+o.exposure.toFixed(1)+' EV';
 $('cloudSlider').value=Math.round(o.cloud*100);$('cloudText').textContent=$('cloudSlider').value+'%';
 $('snowRow').hidden=k!==3;
 $('snowSlider').value=Math.round(o.snow*100);$('snowText').textContent=$('snowSlider').value+'%';
 for(const [id,out] of [['skyEV','evText'],['cloudSlider','cloudText'],['snowSlider','snowText']])$(id).setAttribute('aria-valuetext',$(out).textContent);
 $('warmLamp').setAttribute('aria-checked',o.lamps)
}
function closeSkyPanel(focus=false){
 if($('skyPanel').hidden)return;
 $('skyPanel').hidden=true;$('hud').classList.remove('weatherOpen');
 $('skyBtn').setAttribute('aria-expanded','false');
 finishClock(false);layoutWeather();
 if(focus)$('skyBtn').focus({preventScroll:true})
}
function toggleSkyPanel(){
 if(exhibit||!tourLight.loaded)return;
 if(!$('skyPanel').hidden){closeSkyPanel(true);return}
 if($('hud').hidden)uiHide(false);
 if(sheet)closePane();clearPick();held.clear();
 if(measuring)setMeasure(false);
 $('skyPanel').hidden=false;$('hud').classList.add('weatherOpen');
 $('skyBtn').setAttribute('aria-expanded','true');
 $('skyPanel').querySelector('.weatherBody').scrollTop=0;
 syncSkyUI();layoutWeather()
}
function stopSkyPlayback(){
 if(!sunMotion)return;
 sunMotion=false;syncSkyUI();storeSky();dirty=true
}
function updateSky(changes,drag=false){
 const clock=('minutes' in changes),seasonChange=('season' in changes);
 if(clock){sunMotion=false;finishClock(false)}
 Object.assign(climate,changes);
 if(seasonChange||'snow' in changes)refreshFoliage();
 if(drag)interactiveDraw();
 applyDaylight(clock||seasonChange);
 syncSkyUI();saveSkySoon()
}
// Elapsed wall time keeps the simulated clock independent of frame rate.
// Pause in dialogs, on hidden tabs and when entering the fixed-light lab.
function tickSky(t){
 if(!sunMotion)return;
 if(document.hidden||exhibit||$('viewer').open||$('axisBook').open||$('alignBook').open||$('book').open){
  stopSkyPlayback();return
 }
 if(t-sunTick<96)return;
 sunTick=t;
 const dt=clamp((t-playStart)/windowOfDay,0,1);
 const m=(playBase+Math.round(1440*dt))%1440;
 if(m!==climate.minutes){
  climate.minutes=m;
  if(dt<1)interactiveDraw();
  applyDaylight();syncSkyUI()
 }
 if(dt>=1)stopSkyPlayback()
}
$('closeSky').onclick=()=>closeSkyPanel(true);
$('playSky').onclick=()=>{
 if(sunMotion){stopSkyPlayback();return}
 sunMotion=true;playBase=climate.minutes;playStart=sunTick=performance.now();syncSkyUI()
};
for(const [i,b] of seasonButtons.entries())b.onclick=()=>updateSky({season:i});
for(const [i,b] of hourButtons.entries())b.onclick=()=>updateSky({minutes:lightTimes()[i]});
for(const b of sunButtons)b.onclick=()=>updateSky({colorMode:b.dataset.sun});
for(const b of tintButtons){
 b.style.backgroundColor=b.dataset.tint;
 b.onclick=()=>updateSky({color:b.dataset.tint,colorMode:'tint'})
}
for(const [id,k,scale] of [['dayTime','minutes',1],['kelvin','temperature',1],['skyEV','exposure',10],['cloudSlider','cloud',100],['snowSlider','snow',100]]){
 const el=$(id);el.oninput=()=>updateSky({[k]:+el.value/scale},true);
 el.onchange=()=>{dirty=true;storeSky()}
}
$('customTint').oninput=e=>updateSky({color:e.target.value,colorMode:'tint'},true);
$('customTint').onchange=e=>updateSky({color:e.target.value,colorMode:'tint'});
$('warmLamp').onclick=()=>updateSky({lamps:!climate.lamps});
$('skyReset').onclick=()=>{updateSky(skyDefaults);storeSky()};
window.addEventListener('pagehide',()=>{if(tourLight.loaded)storeSky()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSkyPlayback()});

function finishClock(commit){
 const field=$('exactTime');
 if(field.hidden)return;
 if(commit){
  const m=field.value.trim().replace('：',':').match(/^([01]?\d|2[0-3]):?([0-5]\d)$/);
  if(m){
   field.hidden=true;$('enterTime').hidden=false;$('timeError').hidden=true;
   updateSky({minutes:(+m[1])*60+Number(m[2])});
   return
  }
  if(document.activeElement===field){
   $('timeError').hidden=false;field.setAttribute('aria-invalid','true');field.select();return
  }
 }
 field.hidden=true;$('enterTime').hidden=false;$('timeError').hidden=true
}
$('enterTime').onclick=()=>{
 stopSkyPlayback();
 const f=$('exactTime');$('enterTime').hidden=true;
 f.hidden=false;f.value=displayTime(climate.minutes);f.removeAttribute('aria-invalid');f.focus();f.select()
};
$('exactTime').onblur=()=>finishClock(true);
$('exactTime').onkeydown=e=>{
 e.stopPropagation();
 if(e.key==='Enter'||e.key==='Escape'){
  e.preventDefault();finishClock(e.key==='Enter');
  if($('exactTime').hidden)$('enterTime').focus({preventScroll:true})
 }
};
$('exactTime').oninput=e=>{
 $('timeError').hidden=true;e.target.removeAttribute('aria-invalid');
 if(/^\d{4}$/.test(e.target.value))e.target.value=e.target.value.slice(0,2)+':'+e.target.value.slice(2)
};
// A lens shift keeps a detail in the uncovered portion of a narrow display,
// without moving the visitor or changing the orbit target, heading or scale.
function layoutWeather(){
 if(!$('skyPanel').hidden&&innerWidth<=1050&&!$('hud').hidden){
  const r=$('skyPanel').getBoundingClientRect(),phone=r.width>.75*innerWidth;
  const x=phone?0:Math.round((innerWidth-r.left)*.44*clamp((1100-innerWidth)/340,.34,1));
  const y=phone?Math.round((innerHeight-r.top-58)*.51):0;
  camera.setViewOffset(innerWidth,innerHeight,x,y,innerWidth,innerHeight);
 }else if(camera.view?.enabled)camera.clearViewOffset();
 dirty=true
}
window.addEventListener('resize',layoutWeather);
if(typeof ResizeObserver!=='undefined'){
 const panelSizeWatcher=new ResizeObserver(()=>{if(!$('skyPanel').hidden)layoutWeather()});
 panelSizeWatcher.observe($('skyPanel'))
}

// Export exactly the full unobstructed camera frame. Preserve the on-screen
// lens shift, the selected setting, and the instant of the day/night animation.
$('saveView').onclick=()=>{
 const button=$('saveView'),label=button.querySelector('span');
 if(!tourLight.loaded||button.disabled||exhibit)return;
 const when=displayTime(climate.minutes).replace(':','');
 const title=places[current].title.replace(/[\\/:*?"<>|]/g,'');
 const style=climate.colorMode==='auto'?'自然光':climate.colorMode==='temp'?climate.temperature+'K':climate.color.slice(1);
 const filename='佛光寺·'+title+'·'+seasons[climate.season].name+'·'+when+'·'+style+'.png';
 const pending=refinementPending,shift=camera.view?.enabled;
 const done=msg=>{
  button.disabled=false;label.textContent=msg;
  window.setTimeout(()=>{if(!button.disabled)label.textContent='留影'},1600)
 };
 button.disabled=true;label.textContent='准备中';
 try{
  if(shift)camera.clearViewOffset();
  refinementPending=false;paint();
  renderer.domElement.toBlob(blob=>{
   if(!blob){done('重试');return}
   const url=URL.createObjectURL(blob),a=document.createElement('a');
   a.download=filename;a.href=url;document.body.appendChild(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(url),45000);done('已生成')
  },'image/png')
 }catch(e){done('重试');console.warn('画面未能导出',e)}
 finally{refinementPending=pending;if(shift)layoutWeather();dirty=true}
};

;
// evidence
'use strict';
const comparisons=[
 {
  tab:'梁与经幢',title:'东大殿的 857 年从哪里来？',
  point:'先在殿内找到宁公遇，再到殿前核对人名和纪年。857 年直接刻在经幢上，东大殿的重建年代由多项证据共同支持。',
  refs:['liang','rule','wangPillar'],
  cards:[
   ['beam','east179',0,'梁底墨书','女弟子寧公遇','四道题字梁中最北的一道。在明栿底面读出施主姓名。'],
   ['columnink','site129x',0,'经幢题名','女弟子佛殿主寧公遇','题名多了“佛殿主”三字，可以和梁底的名字联系起来。'],
   ['columnink','site129x',1,'同幢纪年','大中十一年','经幢上另有纪年，对应公元 857 年。下院的另一座唐幢立于 877 年。']
  ]
 },{
  tab:'门与门颊',title:'三处唐代题记，分别写在哪里？',
  point:'先分清门颊、门扇与整座殿。墨迹说明这块木材在题写时已经存在，木料可以移装，门的位置还要核对卯口等遗迹。',
  refs:['luo','qianYear','xz','change'],
  cards:[
   ['jamb','paper4',0,'右二次间 · 门颊','咸通七年　866','门框竖木背面，约十二厘米高。旧图注换算的公元年与正文不一致，此处取正文。'],
   ['year8','paper6',-1,'左二次间 · 门扇','咸通八年　867','三行墨书在左扇背面，约十九厘米高。旧图注年份同样晚了一年。'],
   ['qianfu','paper3',0,'左二次间 · 门颊','乾符五年　878','与咸通八年同间，位置更高。旧文及图三写作 875 年，依《资治通鉴》纪年校正为 878 年。']
  ]
 },{
  tab:'铺作比较',title:'从檐下辨认华栱和下昂',
  point:'看木料从哪里起、沿什么方向伸出，再比较每跳的支承。数露出的端头可能误把耍头当成下昂，类型比较也不能代替纪年。',
  refs:['liang','ground','site'],
  cards:[
   ['gonglab','liang417',-1,'东大殿 · 调查详图','双杪双下昂','沿剖面从栌斗往上追踪两跳华栱和两道斜木。点下方按钮，可以拆看示意模型。'],
   ['dougong','east152',-1,'东大殿 · 柱头','七铺作','先找柱顶和大栌斗。端部之间的交叠关系，请点左侧文献的来源查看原测图。'],
   ['wenbr','wen45x',-1,'文殊殿 · 金代','单杪单下昂','五铺作的耍头与昂嘴相近。留意前檐中间三间的补间斜栱。']
  ]
 },{
  tab:'梁架比较',title:'有叉手，就能断为唐构吗？',
  point:'两殿的屋架都能找到叉手。还要比较平梁、柱网、平闇与明栿的组合，结合题记、测绘和维修记录判断。',
  refs:['liang','wen','ground'],
  cards:[
   ['truss','liang331',-1,'东大殿 · 草架','平梁上方','脊下有一对斜木，平梁中央不另立短柱。可以在剖视里追踪草架与明栿的关系。'],
   ['ceiling','east149',-1,'东大殿 · 殿内仰视','平闇下的明栿','站在佛坛前抬头，先看天花和明栿。平闇上方还有另一层承托瓦面的草架。'],
   ['wentr','wen42x',-1,'文殊殿 · 殿内仰视','彻上露明造','殿内直接露出屋架，脊下也有叉手。文殊殿据题记定为金天会十五年。']
  ]
 },{
  tab:'后世修缮',title:'同一座殿，留下了不同年代的痕迹',
  point:'把主体木构、装饰、题名和维修分开读。有确切纪年的维修记录，首先说明那一次施工。它不能直接说明全部构件的制作时间。',
  refs:['plaque1','plaque2','liang'],
  cards:[
   ['plaque','east130x',0,'前檐 · 正匾','明代重修','匾上有万历四十二年重修题记。现有资料对正统年间初挂匾额的具体年份存在不同释读。'],
   ['painting','east176x',0,'内柱列 · 栱眼壁','绘画与木架','绘画地仗和下面的木架可以形成于不同时期。相邻画面也未必同时完成。'],
   ['arhat','east137x',-1,'外槽 · 罗汉','后世增塑','墙边罗汉与佛坛中央的唐代主像，要分开理解。对照实拍观察绘饰和群像位置。']
  ]
 }
];
let bookIndex=0;
function openEvidence(n=0){
 held.clear();joy=[0,0];touches.clear();bookIndex=clamp(n,0,comparisons.length-1);
 const data=comparisons[bookIndex];
 $('bookNav').innerHTML=comparisons.map((v,i)=>'<button data-book="'+i+'" aria-pressed="'+(i===bookIndex)+'">'+v.tab+'</button>').join('');
 $('bookTitle').textContent=data.title;
 $('bookCopy').textContent=data.point;
 $('bookCards').innerHTML=data.cards.map(([place,key,idx,site,quote,note],i)=>{
  const photo=figures[key];
  return '<article><button data-evidence-image="'+i+'" class="bookImage" aria-label="放大'+site+'"><img src="'+photo.src+'" alt="'+photo.title+'"><span>'+icon('full')+'</span></button>'+
   '<div class="bookNote"><small>0'+(i+1)+'　'+site+'</small><h3>'+quote+'</h3><p>'+note+'</p><button data-evidence-go="'+place+'">去看'+(place==='gonglab'?'拆解':'模型')+icon('next')+'</button></div></article>'
 }).join('');
 $('bookLinks').innerHTML='<span>查阅依据</span>'+external(data.refs);
 if(!$('book').open)$('book').showModal();
 $('bookBody').scrollTop=0;
 const active=$('bookNav').querySelector('[aria-pressed=true]');
 if(active)active.scrollIntoView({block:'nearest',inline:'center'});
 const imgs=Array.from($('bookCards').querySelectorAll('img'));
 imgs.forEach(img=>{img.onload=positionEvidence});positionEvidence()
}
function positionEvidence(){
 if(!$('book').open)return;
 const cards=comparisons[bookIndex].cards;
 const imgs=Array.from($('bookCards').querySelectorAll('img'));
 imgs.forEach((img,i)=>{
  let [,key,idx]=cards[i],b=img.parentElement,w=b.clientWidth,h=b.clientHeight,iw=img.naturalWidth,ih=img.naturalHeight;
  if(!iw||!ih)return;
  let a=(crops[key]||[])[idx],z=Math.max(w/iw,h/ih),cx=.5,cy=.5;
  if(a){
   cx=a[1]+a[3]/2;cy=a[2]+a[4]/2;
   z=Math.max(z,Math.min(w*.824/(a[3]*iw),h*.906/(a[4]*ih)));
   if(key==='paper4')z=Math.min((h*.89)/(a[4]*ih),w/iw);
  }else if(!figures[key].li)z=Math.min(w/iw,h/ih);
  let W=iw*z,H=ih*z;
  let coord=(len,span,center)=>len<span?(span-len)/2:clamp(span*.5-len*center,span-len,0);
  Object.assign(img.style,{width:W+'px',height:H+'px',left:coord(W,w,cx)+'px',top:coord(H,h,cy)+'px'})
 })
}
$('book').addEventListener('click',e=>{
 let a=e.target.closest('button');if(!a)return;
 if(a.dataset.book!==undefined){openEvidence(+a.dataset.book);return}
 if(a.dataset.evidenceImage!==undefined){
  let [id,key,idx]=comparisons[bookIndex].cards[+a.dataset.evidenceImage];
  showPhoto(places[id].img.indexOf(key),idx,id)
 }
 if(a.dataset.evidenceGo){$('book').close();go(a.dataset.evidenceGo)}
});
$('evidenceBtn').onclick=()=>openEvidence(['jamb','year8','late','qianfu','goldink','middleback','threshold','nails','handle','doorlab','door','doorrear','doorleft','origin'].includes(current)?1:['dougong','bracket','gonglab','wenbr','wenlab','corner'].includes(current)?2:['truss','trusslab','split','ceiling','wentr','wenlong',...tieTops].includes(current)?3:['plaque','painting','arhat'].includes(current)?4:0);
$('bookClose').onclick=()=>$('book').close();
window.addEventListener('resize',positionEvidence);


;
// survey
'use strict';
// All grid lines are derived from the model in metres. The view is an explanatory
// diagram. Only the 'record' chart contains published B-row elevations.
let fenUnits=false,axisTab='plan';
const svgTag=(name,attrs,body='')=>'<'+name+' '+attrs+'>'+body+'</'+name+'>';
function axisFigure(tab){
 const ink=tab==='ink',rise=tab==='rise',a=tab==='plan';
 const xs=X.map(x=>400+18*x),ys=Z.map(z=>260+18*z),yt=ys[0],yb=ys[4];
 const gold='#f0ce8d',muted='#c3cfc0',blue='#84c9b8',red='#e5865f',line='#7e8e7c',grid='#8fa48a50',paper='#1e2823';
 let body='';
 function path(d,color,width=1,props=''){return '<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'" fill="none" '+props+'/>'}
 function bar(x,y,u,v,w=1,c=line,d=''){return path('M'+x+' '+y+'L'+u+' '+v,c,w,d)}
 function label(x,y,t,size=16,c=muted,w=400,angle=0){return svgTag('text','x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-size="'+size+'" font-weight="'+w+'" transform="rotate('+angle+' '+x+' '+y+')"',t)}
 function rect(x,y,w,h,c,attrs=''){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3" fill="'+c+'" '+attrs+'/>'}
 function circ(x,y,r,c,attrs=''){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" '+attrs+'/>'}
 function jump(id,inner){return svgTag('g','tabindex="0" role="button" aria-label="前往'+places[id].title+'" data-axis-jump="'+id+'"',inner)}
 function call(id,x,y,title,color=gold,w=108){
  return jump(id,rect(x-w/2,y-18,w,36,paper,'stroke="'+color+'" stroke-width="1.2"')+label(x,y+6,title,17,color,600))
 }
 const dim=n=>fenUnits?Math.round(n/.021):n.toFixed(2);
 const eastArrow=label(375,28,'东　·　后檐',16)+label(43,259,'北',18)+path('M66 272H22l8 -5m-8 5 8 5',muted,1.7)+label(771,259,'南',18);
 if(tab==='record'){
  const col=eastFrame.sampled,rel=col.map((_,i)=>offsetB(i)),ideal=eaveRise.map(y=>1000*y),scale=v=>260-.77*v;
  const px=i=>140+i*86;
  body+=label(400,33,'前檐  ·  由北向南　　与明间北缝 B5 的高差（毫米）',20,gold,600);
  for(let d of [200,150,100,50,0,-50]){
   const y=scale(d);body+=bar(89,y,773,y,d===0?1.7:1,d===0?line:grid,'stroke-dasharray="5 4"')+label(51,y+5,(d>0?'+':'')+d,15,muted)
  }
  body+=bar(252,63,291,63,2.5,gold,'stroke-dasharray="7 4"')+label(343,69,'理想线',16,gold)+bar(423,63,462,63,3,blue)+label(516,69,'表列记录',16,blue);
  body+=path(ideal.map((v,i)=>(i?'L':'M')+px(i)+' '+scale(v)).join(' '),gold,2.8,'stroke-dasharray="7 4"');
  body+=path(rel.map((v,i)=>(i?'L':'M')+px(i)+' '+scale(v)).join(' '),blue,3);
  body+=rect(10,369,780,38,'#7cc0af0e')+rect(10,449,780,38,'#7cc0af0e');
  body+=label(56,394,'标高',16,muted)+label(56,435,'记录差',16,blue)+label(56,474,'模型差',16,gold);
  for(let i=0;i<8;i++){
   const x=px(i),a=scale(rel[i]),b=scale(ideal[i]),name=codeB(i);
   const pin=bar(x,81,x,313,1,grid)+bar(x,a,x,b,1.5,red)+circ(x,b,8,paper,'stroke="'+gold+'" stroke-width="2"')+circ(x,a,4.9,blue)+rect(x-34,321,68,34,paper,'stroke="'+gold+'"')+label(x,344,name,18,gold,600)+label(x,394,col[i].toFixed(1),16.4,muted,500)+label(x,435,signedMM(rel[i]),17,blue,600)+label(x,474,signedMM(ideal[i]),17,gold,600);
   body+=jump(viewB(i),pin+rect(x-40,83,80,397,'transparent','class="target"'))
  }
  body+=label(400,520,'点任一柱号看对应柱头　·　标高和两行高差均以毫米计',16,muted);
  return svgTag('svg','viewBox="0 0 800 548" role="group" aria-label="前檐八个柱头的表列标高和相对升降"',body)
 }
 if(tab==='frame'){
  const dz=23,sc=z=>400+z*dz,ey=y=>374-y*dz;
  const dd=(v)=>Math.round(1000*v),m=eastFrame;
  body+=label(400,29,'明间剖面　·　柱心与槫心控制尺寸',20,gold,600);
  const level=(z,y,t,end)=>{
   let x=sc(z),h=ey(y),xx=end?729:67;
   body+=bar(x,h,xx,h,1.15,grid,'stroke-dasharray="4 4"')+label(xx,h-8,t,16,blue,600)
  };
  body+=bar(55,ey(0),745,ey(0),2,muted);
  for(let s of [-1,1]){
    for(let [z,h] of [[8.82,m.center],[4.41,m.center]]){
      let x=sc(z*s),w=z===8.82?12:13;
      body+=rect(x-w/2,ey(h),w,h*dz,'#97533e')+rect(x-13,ey(.17),26,5,muted);
      body+=bar(x,ey(h)+5,x,ey(h+2.379),1.5,line,'stroke-dasharray="3 2"');
      for(let j=0;j<5;j++){
        let y=ey(h+.162+.442*j),len=7.3+j*8.58,direction=z===8.82?s:-s;
        body+=rect(Math.min(x-direction*5,x+direction*len),y,len+5,6,'#bf8051')
      }
    }
    for(const [a,b,h] of [[4.41,8.82,5.961],[4.12,8.832,8.159]])body+=bar(sc(a*s),ey(h),sc(b*s),ey(h),6,'#9d6143');
    for(const [a,b,h,H] of [[4.41,4.41,7.1,9.69],[6.615,6.615,8.15,8.92],[2.205,2.205,9.18,10.6],[8.82,8.82,6.94,8.08],[4.51,7.975,9.42,8.244]])body+=bar(sc(a*s),ey(h),sc(b*s),ey(H),5,'#aa7150');
    const ordinates=[0,2.205,4.41,6.615,8.82,10.794,12.558];
    body+=path(ordinates.map((v,i)=>(i?'L':'M')+sc(v*s)+' '+ey(eastPurlinLevel(v)+.32)).join(' '),muted,4);
    for(const z of ordinates.slice(0,-1))body+=z===8.82?rect(sc(z*s)-3.5,ey(eastPurlinLevel(z))-4,7,8,'#b88352'):circ(sc(z*s),ey(eastPurlinLevel(z)),4.6,'#b88352','stroke="'+gold+'" stroke-width="1.2"');
    body+=bar(sc(s*2.205),ey(10.29),sc(0),ey(12.01),5,'#b67b4d');
    for(const [depth,y] of [[4.48,6.976],[4.49,9.16],[2.29,10.282]])body+=bar(sc(-depth),ey(y),sc(depth),ey(y),7,'#bb8351');
    body+=bar(sc(0),ey(m.ridge),sc(10.794*s),ey(m.center+m.head),1.5,blue,'stroke-dasharray="6 4"')
  }
  body+=bar(sc(-10.794),ey(m.center+m.head),sc(10.794),ey(m.center+m.head),1.3,blue,'stroke-dasharray="7 4"');
  level(0,m.ridge,'12274.5');level(-4.41,m.centerPurlin,'9817.5');level(-10.794,m.center+m.head,'7444.5');level(-8.82,m.center,'4987.5');
  body+=bar(sc(-3.3),ey(8.175),sc(3.3),ey(8.175),2.2,'#99866f','stroke-dasharray="7 4"');
  body+=label(400,250,'明栿',17,gold,600)+bar(400,232,400,ey(6.74),1.2,gold);
  body+=label(400,182,'草栿',16,gold,500);
  body+=label(184,238,'乳栿',15,muted)+bar(206,234,241,ey(5.961),1,line);
  body+=label(400,351,'殿内地面　±0',15,muted);
  body+=label(714,81,'脊槫',16,muted)+bar(414,ey(m.ridge),678,ey(m.ridge),1,line);
  body+=label(685,ey(9.82)-5,'中平槫',16,muted)+bar(sc(4.41)+8,ey(9.82),643,ey(9.82),1,line);
  body+=label(713,ey(7.44)-5,'檐槫',16,muted)+bar(sc(10.794)+7,ey(7.44),684,ey(7.44),1,line);
  const depth=[-10.794,-8.82,-4.41,0,4.41,8.82,10.794];
  body+=bar(sc(depth[0]),393,sc(depth[6]),393);
  for(let i=0;i<depth.length;i++){
   const x=sc(depth[i]);body+=bar(x,383,x,401);
   if(i>0)body+=label((x+sc(depth[i-1]))/2,416,dd(depth[i]-depth[i-1]),15,muted)
  }
  body+=label(400,453,'檐槫之间 21588　·　檐槫至脊槫高差 4830　·　单位 毫米',16,gold);
  body+=call('split',159,504,'看三维剖面',gold,151)+call('truss',404,504,'看平梁与叉手',blue,171)+call('gonglab',646,504,'看铺作',gold,142);
  return svgTag('svg','viewBox="0 0 800 548" role="group" aria-label="东大殿明间剖面标高与进深"',body)
 }
 if(!rise){
  body+=eastArrow;
  for(let x of xs)body+=bar(x,62,x,ink?yb:488,1.4,grid,'stroke-dasharray="7 5"');
  for(let y of ys)body+=bar(xs[0],y,746,y,1.3,grid,'stroke-dasharray="7 5"');
  body+=rect(xs[0],yt,xs[7]-xs[0],yb-yt,'#ffffff04','stroke="'+line+'" stroke-width="2"');
  body+=rect(xs[1],ys[1],xs[6]-xs[1],ys[3]-ys[1],'#50987a0f','stroke="'+blue+'" stroke-width="1.5" stroke-dasharray="6 4"');
  for(let i=0;i<7;i++){
   const x=xs[i],u=xs[i+1];
   body+=bar(x,68,u,68,1)+bar(x-4,74,x+4,62,1.5);
   body+=label((x+u)/2,58,dim(X[i+1]-X[i]),17,gold,500);
   if(a)body+=label((x+u)/2,yb+34,['北尽间','北梢间','北次间','明间','南次间','南梢间','南尽间'][i],15);
  }
  body+=bar(xs[7]-4,74,xs[7]+4,62,1.5);
  for(let j=0;j<4;j++){
   body+=bar(734,ys[j],734,ys[j+1])+bar(729,ys[j]+5,739,ys[j]-5,1.5);
   body+=label(726,(ys[j]+ys[j+1])/2+4.7,dim(Z[j+1]-Z[j]),16,gold,500,-90)
  }
  body+=bar(729,yb+5,739,yb-5,1.5);
  if(a){
   body+=bar(xs[0],481,351,481)+bar(449,481,xs[7],481)+bar(xs[0]-4,487,xs[0]+4,475,1.5)+bar(xs[7]-4,487,xs[7]+4,475,1.5);
   body+=label(400,488,dim(X[7]-X[0]),22,gold,600)+label(400,525,'西　·　前檐',16);
   body+=label(400,152,'外　槽',18)+label(400,258,'内　槽',22,blue,600);
   body+=label(400,290,'佛坛位置',15,muted)+rect(211,202,378,116,'none','stroke="#a0b9ae4f"');
   for(let i=1;i<6;i++){
    let x=xs[i]+8,u=xs[i+1]-8;
    body+=bar(x,yb,u,yb,6,'#b87556')+bar(x,ys[3],u,ys[3],3,'#c18968','stroke-dasharray="7 4"')
   }
   body+=call('origin',400,381,'看门位推测',gold,126);
   body+=call('rearaisle',580,145,'走到后槽',blue,117);
   body+=call('base',134,377,'看柱础',gold,92);
  }else{
   const ids=['beam','zheng','wish','lu'],names=['宁公遇','河东官名','造殿愿文','代州官名'];
   for(let i=0;i<4;i++){
    let x=xs[i+2];
    body+=jump(ids[i],rect(x-29,ys[1]+14,58,131,'#44382a','stroke="'+gold+'" stroke-width="1.6"')+label(x,ys[1]+42,'0'+(i+1),16,gold,600)+[...names[i]].map((c,j)=>label(x,ys[1]+64+j*19,c,17,'#fcf1d8')).join(''))
   }
   body+=label(400,147,'四道明栿底面的题记',18);
   for(const [id,x,name,tx] of [['qianfu',-12.163,'乾符五年',98],['year8',-11.45,'咸通八年',232],['goldink',-3.83,'金代门扇',366],['late',-2.958,'五代门颊',500],['jamb',12.163,'咸通七年',652]]){
    let pos=400+18*x;
    body+=bar(pos,yb-2,tx,461,1.8,red)+circ(pos,yb-2,6,red)+call(id,tx,469,name,red,name.length>5?164:118)
   }
   body+=call('columnink',446,507,'向西核对大中经幢 ↓',gold,204);
   body+=call('painting',400,383,'看五间栱眼壁',blue,156)
  }
  for(let i=0;i<xs.length;i++)for(let j=0;j<ys.length;j++){
   const outer=i===0||i===7||!j||j===4,inner=(j===1||j===3)&&i>=1&&i<=6||j===2&&(i===1||i===6);
   if(!outer&&!inner)continue;
   const change=outer&&j===0&&plainPosts.includes(i);
   const c=outer?gold:blue,x=xs[i],y=ys[j];
   let dots=circ(x,y,8,paper,'stroke="'+c+'" stroke-width="2.5"')+circ(x,y,3.3,c);
   if(change&&a)dots=jump('postplain',circ(x,y,15,'none','stroke="'+red+'" stroke-width="2"')+dots);
   body+=dots;
  }
 }else{
  body+=label(398,35,'前檐柱列　·　相对明间的柱头生起',19,gold,600);
  body+=bar(xs[0]-38,225,xs[7]+38,225,1.5,line);
  body+=bar(xs[0]-36,121,xs[7]+36,121,1,line,'stroke-dasharray="8 6"');
  for(let i=0;i<8;i++){
   const x=xs[i],y=121-eaveRise[i]*156,v=eaveRise[i]*(fenUnits?1/.021:1000);
   body+=rect(x-12,y,24,225-y,'#874e3c','stroke="#d88f64"')+rect(x-19,225,38,7,'#738577');
   body+=label(x,y-17,v===0?'0':'+'+Number(v.toFixed(1)),17,gold,600);
   if(i<7)body+=bar(x,y,xs[i+1],121-eaveRise[i+1]*156,4,gold);
  }
  body+=label(400,260,'示意剖面将高度差放大。标注单位为'+(fenUnits?'分°':'毫米')+'。',16);
  body+=bar(46,287,754,287,1,grid);
  body+=label(398,321,'后檐柱列　·　从殿内朝东看',19,gold,600);
  for(let i=0;i<8;i++){
   const x=xs[i],v=plainPosts.includes(i),c=v?red:blue,y=366;
   let shoulder=v?'v-71h48v71':'v-32q0 -27 9 -39h30q9 12 9 39v32';
   body+=jump(v?'postplain':'postround','<path d="M'+(x-24)+' '+(y+71)+shoulder+'" fill="'+c+'22" stroke="'+c+'" stroke-width="2.2"/>'+path('M'+(x-24)+' '+y+'l-7 -17h62l-7 17Z',c,2)+label(x,467,v?'直上':'卷杀',15,c));
  }
  body+=label(139,516,'← 北',16)+label(661,516,'南 →',16)+label(400,516,'点击柱头，比较后檐当心间两柱',16);
 }
 return svgTag('svg','viewBox="0 0 800 548" role="group" aria-label="东大殿'+(rise?'柱头对比':ink?'题记方位图':'理想柱网图')+'"',body)
}
function openAxes(tab='plan'){
 axisTab=tab;
 held.clear();joy=[0,0];touches.clear();
 const data={
  record:['研讨会图版第 32 页 · 前檐 B 列','同一根柱，两个数怎么看？','图中以明间北缝 B5 为零点。青线来自表列柱头标高，金线是模型采用的对称生起。以南端 B9 为例，表列值相对 B5 低 25.3 毫米，模型相对 B5 高 220.5 毫米。','标高含基准面与柱础等因素，不能直接当作木柱长度。差异也不能单独证明柱子更换的年代。三维中保留理想轴线，未把表列高差强行套到整座屋架上。','postB2 postB5 postB9','标高一行照录原表。两行高差分别以各自的 B5 为基准。折线只连接八处离散值，竖向已放大。'],
  frame:['柱列与屋架 · 设计推算','从柱顶看到脊槫','模型采用研讨会第 34 页剖面标注的标高。平柱头 4987.5 毫米，檐槫、脊槫分别取 7444.5 与 12274.5 毫米。据此算得举高 4830 毫米。','另见故宫图文的测量归纳。屋架通进深 21642 毫米，总举高 4808 毫米。柱头中五间均值约 5040 毫米，两端与各进深间约 4400 毫米。模型保留 5040 和 4410 的规则柱距。','split truss trusslab dougong','东大殿进深方向，左为前檐。示意基准为地面。图中主要控制标高取自研究剖面，节点轮廓和中间位置为简化表达。'],
  plan:['外檐 22 柱  ·  内槽 14 柱','七间四进，内外两圈柱','明间与左右各两间等宽，两端尽间稍窄。柱心间的通面阔为 34.02 米，通进深为 17.64 米。','红褐实线是现状门列，虚线向内退一间，表示一种前廊推测。圈出的后檐三柱可与相邻柱头比较。','origin postplain split base','金色为檐柱，青色为内柱。尺寸取理想柱心线，不含出檐。'],
  ink:['朝东入殿  ·  北在左','四道梁，五个题记位置','四道明栿按平面位置由北至南编号。先读梁底的施主姓名，再到殿外核对大中经幢上的题名与纪年。','前檐三间门上，罗哲文记录了八段有纪年的题记。朱点区分门颊与门扇。乾符五年与咸通八年在同一间，写在两件木料上。位置为近似值。','beam columnink jamb year8 qianfu late goldink','点梁名或门题记可进入相应细部。经幢位于此图下方的殿外。'],
  rise:['生起与卷杀  ·  两种现象','先看高度，再看轮廓','前檐从当心间向外逐柱升高。参照研究的理想值，三次增量依次为 52.5、73.5、94.5 毫米，合计 220.5 毫米。','后檐北侧三根柱头未见常见的卷杀。研究者结合木样碳十四分析提出元代更换的可能。形态和检测结果要分开读。','postplain postround dougong back','上图夸大高差。下图只比较柱头收分，轮廓未经逐柱复测。']
 }[tab];
 $('axisFigure').innerHTML=axisFigure(tab);
 $('axisLegend').textContent=data[5];
 $('axisKicker').textContent=data[0];$('axisTitle').textContent=data[1];
 $('axisNotes').innerHTML='<p>'+data[2]+'</p><p>'+data[3]+'</p><button id="axisUnit">当前单位为'+(fenUnits?'分°':tab==='rise'?'毫米':'米')+'　·　切换为'+(fenUnits?(tab==='rise'?'毫米':'米'):'分°')+'</button><small>按研究推定，一分°取 21 毫米。图中为设计推算值。</small>';
 $('axisUnit').onclick=()=>{fenUnits=!fenUnits;openAxes(tab)};
 if(tab==='frame'||tab==='record')$('axisNotes').innerHTML='<p>'+data[2]+'</p><p>'+data[3]+'</p>';
 $('axisLinks').innerHTML=data[4].split(' ').map(id=>'<button data-axis-jump="'+id+'">'+places[id].title+'</button>').join('');
 $('axisLinks').innerHTML+='<button data-align="'+(tab==='frame'?'cut':tab==='rise'?'head':tab==='record'?'front':'plan')+'">线稿叠合</button>';
 $('axisCites').innerHTML=external(tab==='record'?['recordB','rule','avgDpm']:tab==='frame'?['frameSheet','avgDpm','old']:['rule','old','liang']);
 $('axisBook').querySelector('.axisPage').scrollTop=0;$('axisFigure').scrollLeft=0;
 for(const el of document.querySelectorAll('[data-axis]'))el.setAttribute('aria-pressed',el.dataset.axis===tab);
 if(!$('axisBook').open)$('axisBook').showModal()
}
$('axisBook').addEventListener('click',e=>{
 let item=e.target.closest('[data-axis],[data-axis-jump]');if(!item)return;
 if(item.dataset.axis)openAxes(item.dataset.axis);
 else{$('axisBook').close();go(item.dataset.axisJump)}
});
$('axisBook').addEventListener('keydown',e=>{
 let item=e.target.closest('g[data-axis-jump]');
 if(item&&['Space','Enter'].includes(e.code)){e.preventDefault();$('axisBook').close();go(item.dataset.axisJump)}
 if(['ArrowRight','ArrowLeft'].includes(e.code)){
  const tabs=['plan','ink','rise','record','frame'];openAxes(tabs[(tabs.indexOf(axisTab)+(e.code==='ArrowRight'?1:tabs.length-1))%tabs.length])
 }
});
$('axisClose').onclick=()=>$('axisBook').close();

;
// probe
'use strict';
// Selection works on the same visible triangles that are drawn. Reference tags
// survive geometry merging and the hinges remain separately movable.
let measuring=false,tapeEnds=[],selection=null,hadMarks=true;
function pickSurface(sx,sy,studio=!!exhibit){
 const ray=new T.Raycaster();
 ray.setFromCamera(new T.Vector2(sx/innerWidth*2-1,1-sy/innerHeight*2),camera);
 ray.near=camera.near;ray.far=camera.far;
 const candidates=[];
 (studio?exhibit.parent:sceneRoot).traverseVisible(o=>{
   if(!o.isMesh||o.material.transparent||o.isInstancedMesh)return;
   if([...layers.nature,...layers.pines].some(b=>o.parent===b||o.parent?.parent===b))return;
   candidates.push(o)
 });
 const hits=ray.intersectObjects(candidates,false);
 return hits.find(h=>section>=21||h.point.x<=section+.0001)
}
function sourceItem(hit){
 let o=hit.object,tag=null;
 if(o.userData.tagRuns){
  const marks=o.userData.tagRuns;
  let a=0,b=marks.length;
  while(a<b){let i=(a+b)>>>1;if(marks[i][0]<=hit.faceIndex)a=i+1;else b=i}
  if(a)tag=marks[a-1][1]
 }
 let chain=[],parent=o;
 while(parent&&parent!==sceneRoot){
  if(parent.name)chain.push(parent.name);
  if(!tag&&parent.userData.catalogTag)tag=parent.userData.catalogTag;
  parent=parent.parent
 }
 const {x,y,z}=hit.point,root=chain.at(-1),names=chain.join(' / ');
 let answer=(id,n='',photo=0)=>places[id]?{id,name:n||places[id].title,photo}:null;
 if(tag&&tieIDs.includes(tag[0])&&y>=21.12&&camera.position.y>y){
   const i=tieIDs.indexOf(tag[0]);return answer(tieTops[i],'明栿上方 · '+tieNames[i])
 }
 if(tag&&tag[0]!=='door')return answer(...tag);
 if(root==='东大殿'){
  if(names.includes('板门')||names.includes('门框')||tag?.[0]==='door'){
   if(Math.abs(x)>12.753)return answer('front','尽间 · 直棂窗');
   const insideDoor=camera.position.z<(doorShift?-17.01:-12.6);
   if(Math.abs(x)<2.24&&y<14.19)return answer('threshold');
   if(!insideDoor&&Math.abs(x)<12.21&&Math.abs(x)>2.83){
    const offset=Math.abs(x-Math.round(x/5.04)*5.04);
    if(offset<.48&&Math.abs(y-15.65)<.218)return answer('handle');
    if(Math.abs(Math.round((y-14.244)/.893)*.893+14.244-y)<.054&&y>=14.18&&y<=17.87)return answer('nails')
   }
   if(insideDoor){
    if(x>7.56)return Math.abs(x-12.16)<.204?answer('jamb','咸通七年 · 门颊'):answer('doorrear','右二次间 · 门背');
    if(x< -12.002&&Math.abs(y-15.90)<.407)return answer('qianfu');
    if(x< -7.56)return Math.abs(x+11.45)<.75?answer('year8','咸通八年 · 门扇'):answer('doorleft','左二次间 · 门背');
    if(x< -2.52&&x> -7.56)return answer(x< -4.80?'middleback':x< -3.124?'goldink':'late')
   }
   return answer('door','板门 · 门钉与横木')
  }
  if(names.includes('栱眼壁画')){
    const i=clamp(2-Math.round(x/5.04),0,4),p=answer('painting','栱眼壁 · '+murals[i][1],places.painting.img.indexOf(murals[i][0]));
    p.bay=i;return p
  }
  if(names.includes('瓦面'))return answer('ridge','庑殿顶 · 屋脊与瓦面');
  if(names.includes('椽、望板'))return answer('corner','椽望与出檐');
  if(names.includes('平闇'))return answer('ceiling','平闇 · 方格天花');
  if(names.includes('草栿'))return answer('truss','草架 · 平梁与叉手');
  if(names.includes('外檐柱网')){
   if(y<14.28&&z> -13.61)return answer('base');
   if(z> -13.031&&z< -12.192&&y<19.2){
     const i=X.findIndex(a=>Math.abs(a-x)<.31);
     if(i>=0)return answer(viewB(i),codeB(i)+' · '+eastFrame.names[i])
   }
   if(z< -29.833&&y>16.59&&y<19.234){
    const i=X.findIndex(k=>Math.abs(x-k)<.296);
    if(i>=0)return answer(plainPosts.includes(i)?'postplain':'postround','后檐柱头 · 卷杀比较')
   }
   if(y>18.537)return answer('dougong','檐下木构');
   return answer('front','东大殿 · 檐柱')
  }
  if(names.includes('内槽及明栿'))return y>18.63?answer('ceiling','内槽 · 梁与铺作'):answer('inside','内槽柱');
  if(names.includes('彩塑'))return answer(x< -6.9?'northsaints':x>6.9?'southsaints':'saints');
  if(names.includes('围护'))return answer(z< -29.67?'back':x<0?'northface':'side');
  return answer('front')
 }
 if(root==='文殊殿'){
  if(names.includes('群像')||names.includes('七尊'))return answer('wenaltar');
  if(names.includes('梁架')||names.includes('斜材')||names.includes('椽、望板'))return answer('wentr');
  if(names.includes('柱网')&&y>5.31)return answer('wenbr');
  if(names.includes('罗汉壁画'))return answer('wenpaint','罗汉壁画 · 范围示意');
  if(x< -37.478&&y<7)return answer('wenrear');
  return answer('wen')
 }
 if(root==='山门')return answer(y>4.12&&z>72.48&&z<80.853?'gatebeam':camera.position.z<80.412&&z>80.22?'gatemural':'gate');
 if(root==='祖师塔')return answer(y<15.18&&z> -29.786&&Math.abs(x-31.72)<.59?'archcell':'tower');
 if(root?.includes('大中十一年经幢'))return answer('columnink','大中经幢 · 题名与纪年');
 if(root?.includes('乾符四年经幢'))return answer('lower');
 if(root?.includes('正统经幢'))return answer('ming');
 if(root==='三重院落与阶道'){
  if(z>-.7&&z<=12.67)return answer(Math.abs(x)<2.33?'stair':'vault');
  return null
 }
 const i=annexes.findIndex(spec=>spec[0]===root);
 if(i>0)return answer(annexGuide[i]);
 return null
}
function clearPick(){
 if(!selection)return;
 selection=null;
 $('pickBubble').hidden=$('pickDot').hidden=true
}
function revealPick(hit,sx,sy){
 clearPick();
 let obj=sourceItem(hit);
 if(!obj)return;
 selection=obj;
 const b=$('pickBubble'),pin=$('pickDot');
 b.innerHTML='<b>'+obj.name+'</b><button id="pickGo">近看'+icon('next')+'</button><button id="pickPhoto">对照图</button><button title="关闭" aria-label="关闭构件提示" id="pickHide">'+icon('close')+'</button>';
 b.hidden=pin.hidden=false;
 const w=b.offsetWidth,h=b.offsetHeight;
 pin.style.left=sx+'px';pin.style.top=sy+'px';
 b.style.left=clamp(sx-w/2,10,innerWidth-w-10)+'px';
 b.style.top=clamp(sy>h+115?sy-h-17:sy+18,8,innerHeight-h-12)+'px';
 $('pickHide').onclick=clearPick;
 $('pickGo').onclick=()=>{go(obj.id);if(obj.bay!==undefined)selectMural(obj.bay)};
 $('pickPhoto').onclick=()=>showPhoto(obj.photo,-1,obj.id)
}
function invalidateTape(){
 if(measuring&&tapeEnds.length){tapeEnds=[];paintTape()}
}
function setMeasure(on){
 clearPick();
 if(on){if(sheet)closePane();hadMarks=marked;setMarks(false)}
 else if(measuring)setMarks(hadMarks);
 measuring=on;tapeEnds=[];
 $('measureHud').hidden=!on;
 $('ruleBtn').setAttribute('aria-pressed',on);
 $('ruleBtn').classList.toggle('on',on);
 document.body.toggleAttribute('data-ruler',on);
 paintTape()
}
function paintTape(){
 const hud=$('tape'),n=tapeEnds.length;
 hud.style.display=measuring?'block':'none';hud.innerHTML='';
 if(!measuring)return;
 hud.removeAttribute('hidden');
 $('measureAgain').hidden=!n;
 $('measureN').textContent=n<2?'模型量距':'直线 '+tapeEnds[0].distanceTo(tapeEnds[1]).toFixed(2)+' 米';
 if(n===2){
   const d=tapeEnds[1].clone().sub(tapeEnds[0]);
   $('measureText').textContent='水平 '+Math.hypot(d.x,d.z).toFixed(2)+' 米　高差 '+Math.abs(d.y).toFixed(2)+' 米　·　仅为模型值'
 }else $('measureText').textContent=(n?'再点另一处表面':'单击模型表面选择起点')+'　·　仅限模型比例';
 if(!n)return;
 const pts=tapeEnds.map(p=>p.clone().project(camera)).map(p=>[(p.x+1)*.5*innerWidth,(1-p.y)*.5*innerHeight,p.z]);
 if(pts.some(p=>p[2]<-1||p[2]>=1))return;
 let d='';
 if(n===2){
   const attr=' x1="'+pts[0][0]+'" y1="'+pts[0][1]+'" x2="'+pts[1][0]+'" y2="'+pts[1][1]+'"';
   d+='<line'+attr+' stroke="#302217b3" stroke-width="5"/><line'+attr+' stroke="#f6d596" stroke-width="2.5" stroke-dasharray="8 3"/>'
 }
 pts.forEach(([x,y],i)=>d+='<g transform="translate('+x+' '+y+')"><circle r="6" stroke="#fff9e9" fill="#a45235" stroke-width="2.5"/><circle r="2" fill="#ffe8bd"/><rect x="-10" y="-32" width="20" height="18" rx="4" fill="#2c211ae6"/><text text-anchor="middle" y="-18" fill="#f7ddb0" font-size="13">'+(i?'B':'A')+'</text></g>');
 hud.innerHTML=d
}
$('measureAgain').onclick=()=>{tapeEnds=[];paintTape()};
$('measureEnd').onclick=()=>setMeasure(false);
$('ruleBtn').onclick=()=>setMeasure(!measuring);
world.addEventListener('click',e=>{
 if($('hud').hidden||e.button||e.detail>1||!firstPointer||Math.hypot(e.clientX-firstPointer[0],e.clientY-firstPointer[1])>5)return;
 if(sheet){closePane();return}
 if(exhibit&&!measuring)return;
 const hit=pickSurface(e.clientX,e.clientY);
 if(!hit){clearPick();if(measuring)notify('请点选可见的建筑构件表面');return}
 if(measuring){
  if(tapeEnds.length===2)tapeEnds=[];
  tapeEnds.push(hit.point.clone());paintTape()
 }else revealPick(hit,e.clientX,e.clientY)
});


;
// reference
'use strict';
// A movable companion to the model. Keep the photograph independent of the camera
// so that comparing two periods, two supports or both faces of a door is possible.
const refCard=$('refCard'),refStage=$('refStage'),refImage=$('refImage');
let refState=null,refHandle=null,refPinch=0;
const refPointers=new Map();
function refScale(){
 return Math.min(refStage.clientWidth/refImage.naturalWidth,refStage.clientHeight/refImage.naturalHeight)
}
function refLayout(){
 if(!refState||!refImage.naturalWidth||!refStage.clientWidth)return;
 const p=refState,w=refStage.clientWidth,h=refStage.clientHeight;
 p.k=clamp(p.k,refScale(),Math.max(5,refScale()*5));
 const sx=Math.max(0,(refImage.naturalWidth*p.k-w)*.5),sy=Math.max(0,(refImage.naturalHeight*p.k-h)*.5);
 p.x=clamp(p.x,-sx,sx);p.y=clamp(p.y,-sy,sy);
 refImage.style.transform='translate(-50%,-50%) translate('+p.x+'px,'+p.y+'px) scale('+p.k+')';
 const roi=$('refRegion'),a=crops[p.key]?.[p.focus];
 roi.hidden=!a;
 if(a){
   const iw=p.k*refImage.naturalWidth,ih=p.k*refImage.naturalHeight;
   const x=w*.5+p.x+(a[1]-.5)*iw,y=h*.5+p.y+(a[2]-.5)*ih;
   roi.hidden=x>=w||y>=h||x+iw*a[3]<=0||y+ih*a[4]<=0;
   Object.assign(roi.style,{left:x+'px',top:y+'px',width:a[3]*iw+'px',height:a[4]*ih+'px'})
 }
}
function refZoom(f,px=0,py=0){
 const p=refState;if(!p||!refImage.naturalWidth)return;
 const was=p.k;p.k=clamp(f*p.k,refScale(),Math.max(5,refScale()*5));
 p.x=px+(p.x-px)*p.k/was;p.y=py+(p.y-py)*p.k/was;refLayout()
}
function refMove(x,y){
 const w=refCard.offsetWidth,h=refCard.offsetHeight;
 refCard.style.left=clamp(x,7,Math.max(7,innerWidth-w-7))+'px';
 refCard.style.top=clamp(y,7,Math.max(7,innerHeight-h-7))+'px';
}
function refReset(){
 if(!refState||!refImage.naturalWidth)return;
 Object.assign(refState,{k:refScale(),x:0,y:0});refLayout()
}
function removeReference(){
 refCard.hidden=true;refPointers.clear();refState=null;refHandle=null;
 refImage.onload=null;refImage.removeAttribute('src')
}
function fixReference(){
 if(!pic.naturalWidth||!imageZoom)return;
 const ctx=photoContext||current,idx=photoIndex,key=imageKey;
 const source=figures[key],focus=cropIndex;
 const display=[stage.clientWidth,stage.clientHeight,...imageOffset,imageZoom];
 const fromBook=$('book').open;
 $('viewer').close();
 if(fromBook)$('book').close();
 closePane();clearPick();
 if(fromBook||ctx!==current)go(ctx);
 const old=refState;
 refState={ctx,idx,key,focus,x:0,y:0,k:1};refCard.hidden=false;
 $('refTitle').textContent=focus>=0&&crops[key]?.[focus]?crops[key][focus][0]:source.title;
 $('refTitle').title=source.title+' · 拖动标题可移动图片';
 $('refGo').textContent='定位　'+places[ctx].title;
 $('refCredit').innerHTML=$('credit').innerHTML;
 const firstX=innerWidth<680?12:innerWidth-refCard.offsetWidth-(innerWidth>980?106:75);
 if(!old)refMove(firstX,innerWidth<680?118:95);
 else refMove(refCard.offsetLeft,refCard.offsetTop);
 refImage.alt=source.title;
 const init=()=>{
  if(!refState||refState.key!==key||!refImage.naturalWidth)return;
  const a=Math.min(refStage.clientWidth/display[0],refStage.clientHeight/display[1]);
  Object.assign(refState,{k:display[4]*a,x:display[2]*a,y:display[3]*a});
  const rect=crops[key]?.[focus];
  if(rect){
    const W=refImage.naturalWidth,H=refImage.naturalHeight;
    const k=Math.min(refStage.clientWidth*.83/(W*rect[3]),refStage.clientHeight*.85/(H*rect[4]),5);
    Object.assign(refState,{k,x:(.5-rect[1]-.5*rect[3])*W*k,y:(.5-rect[2]-.5*rect[4])*H*k})
  }
  refLayout()
 };
 refImage.onload=init;refImage.src=source.src;
 if(refImage.complete)init();
 notify('图已固定 · 拖标题移动，点右上角展开')
}
$('pinPicture').onclick=fixReference;
$('refOpen').onclick=()=>{if(refState)showPhoto(refState.idx,refState.focus,refState.ctx)};
$('refGo').onclick=()=>{if(refState)go(refState.ctx)};
$('refClose').onclick=removeReference;
$('refFit').onclick=refReset;
$('refMore').onclick=()=>refZoom(1.38);
$('refLess').onclick=()=>refZoom(1/1.38);
$('refHandle').onpointerdown=e=>{
 if(e.target.closest('button'))return;
 refHandle=[e.pointerId,e.clientX-refCard.offsetLeft,e.clientY-refCard.offsetTop];
 e.currentTarget.setPointerCapture(e.pointerId)
};
$('refHandle').onpointermove=e=>{
 if(refHandle&&refHandle[0]===e.pointerId)refMove(e.clientX-refHandle[1],e.clientY-refHandle[2])
};
$('refHandle').onlostpointercapture=()=>refHandle=null;
refStage.addEventListener('wheel',e=>{
 e.preventDefault();const r=refStage.getBoundingClientRect();
 refZoom(Math.exp(clamp(-e.deltaY*.0017,-.42,.42)),e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)
},{passive:false});
refStage.ondblclick=()=>{if(refState.k>refScale()*1.34)refReset();else refZoom(2.87)};
refStage.onpointerdown=e=>{
 refStage.setPointerCapture(e.pointerId);refPointers.set(e.pointerId,[e.clientX,e.clientY]);refPinch=0
};
refStage.onpointermove=e=>{
 if(!refState||!refPointers.has(e.pointerId))return;
 const [x,y]=refPointers.get(e.pointerId);
 refPointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(refPointers.size>1){
  const [a,b]=[...refPointers.values()],len=Math.hypot(a[0]-b[0],a[1]-b[1]);
  if(refPinch&&len)refZoom(len/refPinch);refPinch=len
 }else{refState.x+=e.clientX-x;refState.y+=e.clientY-y;refLayout()}
};
refStage.onlostpointercapture=e=>refPointers.delete(e.pointerId);
window.addEventListener('resize',()=>{
 if(refState){refMove(refCard.offsetLeft,refCard.offsetTop);refLayout()}
});


;
// overlay
function tourPlanLines(image){
 const out=document.createElement('canvas'),w=out.width=image.width,h=out.height=image.height,ctx=out.getContext('2d');
 ctx.drawImage(image,0,0);
 const pic=ctx.getImageData(0,0,w,h),d=pic.data,lum=new Uint8Array(w*h);
 for(let j=0,i=0;j<lum.length;j++,i+=4)lum[j]=(d[i]*54+d[i+1]*183+d[i+2]*19)>>8;
 for(let j=0,i=0;j<lum.length;j++,i+=4){
   const edge=Math.abs(lum[j+1]-lum[j-1])+Math.abs(lum[j+w]-lum[j-w]);
   const a=Math.min(1,Math.max(0,edge-7)/50)*.82+.12*(1-lum[j]/255);
   d[i]=250-209*a;d[i+1]=244-196*a;d[i+2]=225-176*a;d[i+3]=255
 }
 ctx.putImageData(pic,0,0);return out
}

'use strict';
// Orthographic views share the tour's geometry and material maps. Each page
// uses one uniform pixels-per-metre factor and a translation. We never bend the
// historic linework to make a projection agree with it.
const studySheets=[
 {id:'front',title:'正立面',key:'liang315',origin:[294,301],px:14.15,split:294,
  views:[['front',2.7,-11],['front',16,-16]],crop:[0,62,578,264],
  head:'从板门看到正脊',way:'西立面与纵剖面',info:'图左剖开殿身，图右看正面。沿台基向上，先对板门和直棂窗，再对柱头与檐口。模型保留了匾额和悬钟。',
  reg:'按正中线、台基面与两端柱心对齐。图边裁到了檐口，纵剖位置取近似值。',
  detail:[['板门',401,262,2.9,'door'],['内柱与梁架',187,176,2.75,'truss'],['鸱吻',400,101,3.8,'ridge']]},
 {id:'side',title:'南立面',key:'liang320',origin:[255,288],px:18.02,
  views:[['side',26,-26]],crop:[9,0,483,310],
  head:'高窗在哪一间？',way:'南侧立面',info:'图左通向前檐，右面靠后墙。后部高窗下的实墙、五个柱位和向两端上升的檐线，可以分别核对。',
  reg:'以台基面和前后角柱位置对齐。调查图以线条表示，模型中的墙色、窗棂和瓦作有简化。',
  detail:[['高窗',371,222,2.9,'side'],['前檐转角',98,167,3.25,'corner'],['脊中',256,72,3.1,'crown']]},
 {id:'cut',title:'横剖面',key:'liang325',origin:[283.5,296],px:14.1,
  views:[['side',3.18,-3.18]],crop:[72,79,432,240],
  head:'明栿上面还有什么？',way:'当心间横剖面',info:'从左侧的前檐进入，抬头找内柱间的明栿。平闇之上还有草架，向上可见平梁与叉手。',
  reg:'按台基和前后檐柱心对齐。模型取明间及两侧木架的投影，沿视线重叠的细木与旧图剖线会有区别。',
  detail:[['明栿与平闇',284,193,2.55,'trusslab',2],['平梁与叉手',284,143,3.55,'trusslab',8],['草四椽栿',284,166,3,'trusslab',6],['檐柱',157,201,3.1,'dougong']]},
 {id:'plan',title:'平面',key:'liang323',origin:[530.5,321],px:19.56,split:531,
  views:[['plan',2.2,-.9],['up',-4.57,-8.39]],crop:[100,53,858,534],
  head:'从柱位找梁和门',way:'平面与仰视平面',info:'东在上、北在左。左半图俯看佛坛与前门，右半图从下仰望梁架。沿前排内柱向上，可以追到跨过内槽的明栿。',
  reg:'以四角柱心定中心与比例。右半将向上的视图翻转到平面方位，省略梁下陈设。门扇开合角度作示意。',
  detail:[['前檐门列',387,484,2.95,'origin'],['内槽明栿',633,324,2.55,'beams'],['转角铺作',857,489,3.25,'corner']]},
 {id:'head',title:'柱头铺作',key:'liang417',origin:[462,509],px:119,
  views:[['side',4,-4]],crop:[0,0,904,664],
  head:'辨认两跳华栱和两层下昂',way:'外檐柱头铺作详图',info:'檐外在左。沿柱头上方的栌斗向左看，先找两跳平出的华栱，再追两根向外下斜的昂。向右看，昂尾挑起，压在草乳栿之下。',
  reg:'以柱头中心为基准，比例参照图右的厘米尺。按拆解模型合拢后的形态绘制。明乳栿只保留前段，斗口和榫卯未经逐件实测。',
  detail:[['栌斗',458,461,2.75,'gonglab',0],['华栱',355,403,2.55,'gonglab',1],['下昂',313,283,2.45,'gonglab',3],['昂尾与草乳栿',652,189,2.3,'gonglab',10],['明乳栿',618,399,2.65,'gonglab',2]]}
];
// Rebuild just the transform hierarchy. This also avoids copying cyclic
// selection metadata. No changes to the visitor's clipping planes or camera.
function makeComparisonScene(spec,dir){
 const root=new T.Scene(),lab=spec.id==='head';
 if(lab&&!setOfParts.gong)buildExhibit();
 const source=lab?setOfParts.gong.parent:sceneRoot.getObjectByName('东大殿');
 root.background=col(0xf5edd9);
 const diffuse=new T.HemisphereLight(0xf7f8ff,0xe5d2b6,1.82);
 const key=new T.DirectionalLight(0xffedd7,2.37),fill=new T.DirectionalLight(0xe2efff,.72);
 key.position.set(5,11,8);fill.position.set(-5,4,-6);
 if(dir==='up'){key.position.y=-11;fill.position.y=-4}
 root.add(diffuse,key,fill);
 function copy(o,parent){
  if(o.isMesh&&(o.material.transparent||o.material.userData.noshadow))return;
  if(dir==='up'&&['东大殿五铺彩塑','两山与后檐 · 三级砖台与罗汉群像示意','栱眼壁画位置','东大殿围护','前壁与板门'].includes(o.name))return;
  const q=o.isMesh?new T.Mesh(o.geometry,o.userData.basic||o.material):new T.Group();
  q.position.copy(o.position);q.quaternion.copy(o.quaternion);q.scale.copy(o.scale);
  if(lab&&o.parent===source)q.position.setScalar(0);
  if(o.name==='前壁与板门')q.position.z=8.82;
  if(o.name==='双扇板门')q.rotation.y=dir==='plan'?-Math.sign(o.position.x)*Math.PI*.278:0;
  parent.add(q);
  for(const c of o.children)copy(c,q)
 }
 for(const ch of source.children)copy(ch,root);
 return root
}
function comparisonRendering(spec){
 const fig=figures[spec.key],scale=Math.min(3.8,Math.min(innerWidth<681?1024:1720,renderer.capabilities.maxTextureSize)/Math.max(fig.w,fig.h));
 const width=Math.round(fig.w*scale),height=Math.round(fig.h*scale),tmp=document.createElement('canvas');
 tmp.width=width;tmp.height=height;
 const ctx=tmp.getContext('2d',{alpha:false});
 const [ox,oy]=spec.origin,s=spec.px,oldPlanes=renderer.clippingPlanes,oldTarget=renderer.getRenderTarget();
 const buffer=new T.WebGLRenderTarget(width,height,{samples:renderer.capabilities.maxSamples>=4&&!window.tourCompact&&innerWidth>=681?4:0,colorSpace:T.SRGBColorSpace});
 const bytes=new Uint8Array(width*height*4),row=width*4;
 const a=new ImageData(width,height);
 try{
  tourLight.ao.on.value=0;tourLight.sceneGain.value=1;seasonWorld.coating.value=0;
  renderer.clippingPlanes=[];
  for(const [index,[direction,near,far]] of spec.views.entries()){
   const up=direction==='up',view=makeComparisonScene(spec,direction);
   const cm=new T.OrthographicCamera(-ox/s,(fig.w-ox)/s,(up?fig.h-oy:oy)/s,(up?-oy:oy-fig.h)/s,50-near,50-far);
   if(direction==='front')cm.position.set(0,0,50);
   else if(direction==='side')cm.position.set(50,0,0);
   else{cm.position.set(0,up?-50:50,0);cm.up.set(0,0,up?1:-1)}
   cm.lookAt(0,0,0);cm.updateProjectionMatrix();
   renderer.setRenderTarget(buffer);renderer.render(view,cm);renderer.readRenderTargetPixels(buffer,0,0,width,height,bytes);renderer.setRenderTarget(null);
   if(up)a.data.set(bytes);
   else for(let i=0;i<height;i++)a.data.set(bytes.subarray(row*i,row*(i+1)),(height-i-1)*row);
   const l=index?Math.round(width*spec.split/fig.w):0,r=index||!spec.split?width:Math.round(width*spec.split/fig.w);
   ctx.putImageData(a,0,0,l,0,r-l,height);
   if(spec.id==="cut"||spec.id==="plan"||spec.id==="front"&&!index)cutDrawing(ctx,view,direction,near,spec,l,r);
   view.clear();
  }
 }finally{
  renderer.setRenderTarget(oldTarget);renderer.clippingPlanes=oldPlanes;groundLight();
  buffer.dispose();dirty=true
 }
 return tmp
}

// Trace closed loops at the near plane for a cut through a solid. Open contours
// (for example a roof sheet) remain lines. This is a drawing convention, not a
// claim about concealed joints or the material inside a member.
function cutDrawing(ctx,root,direction,near,spec,left,right){
 const [cx,cy]=spec.origin,p=spec.px;
 const f=figures[spec.key],sx=ctx.canvas.width/f.w,sy=ctx.canvas.height/f.h;
 const k=direction==='front'?2:direction==='side'?0:1;
 const axis=[0,1,2];
 ctx.save();ctx.beginPath();ctx.rect(left,0,right-left,ctx.canvas.height);ctx.clip();
 ctx.setTransform(sx,0,0,sy,0,0);ctx.lineWidth=.86/sx;ctx.lineJoin='round';
 ctx.strokeStyle='rgba(55,35,24,.86)';
 const a=[0,0,0],b=[0,0,0],c=[0,0,0],shift=near+.000061;
 root.traverse(o=>{
  if(!o.isMesh)return;
  const geom=o.geometry,xyz=geom.attributes.position.array,ix=geom.index?.array,N=ix?ix.length:xyz.length/3;
  const M=o.matrixWorld.elements;
  if(!geom.boundingBox)geom.computeBoundingBox();
  const bounds=geom.boundingBox.clone().applyMatrix4(o.matrixWorld);
  if(bounds.min.getComponent(k)>shift||bounds.max.getComponent(k)<shift)return;
  const coord=(i,n)=>M[n]*xyz[i]+M[n+4]*xyz[i+1]+M[n+8]*xyz[i+2]+M[12+n];
  const runs=new Map(),edges=[];
  const point=(v,u)=>{
   const t=(shift-v[k])/(u[k]-v[k]),x=k===0?2:0,y=k===1?2:1;
   const i=cx+(k===0?-p:p)*(v[x]+(u[x]-v[x])*t);
   const j=cy+(k===1?p:-p)*(v[y]+(u[y]-v[y])*t);
   return [i,j,Math.round(i*1000)*2000000+Math.round(j*1000)]
  };
  function index(edge,pt){
   if(!runs.has(pt[2]))runs.set(pt[2],[]);
   runs.get(pt[2]).push(edge)
  }
  for(let i=0;i<N;i+=3){
   const ia=(ix?ix[i]:i)*3,ib=(ix?ix[i+1]:i+1)*3,ic=(ix?ix[i+2]:i+2)*3;
   const A=(a[k]=coord(ia,k))<shift,B=(b[k]=coord(ib,k))<shift,C=(c[k]=coord(ic,k))<shift;
   if(A===B&&A===C)continue;
   for(const n of axis)if(n!==k){a[n]=coord(ia,n);b[n]=coord(ib,n);c[n]=coord(ic,n)}
   const u=A!==B?point(a,b):point(a,c),v=B!==C?point(b,c):point(c,a);
   if(u[2]===v[2])continue;
   const edge={u,v,done:false};
   edges.push(edge);index(edge,u);index(edge,v)
  }
  ctx.fillStyle='#'+(o.material.color.getHex()===0xffffff?col(0xba8c5d):o.material.color.clone().lerp(col(0xe7cba1),.17)).getHexString();
  for(const e of edges){
   if(e.done)continue;
   e.done=true;let end=e.v;
   ctx.beginPath();ctx.moveTo(e.u[0],e.u[1]);ctx.lineTo(...end.slice(0,2));
   while(end[2]!==e.u[2]){
    const more=runs.get(end[2]).find(h=>!h.done);if(!more)break;
    more.done=true;
    end=more.u[2]===end[2]?more.v:more.u;
    ctx.lineTo(end[0],end[1])
   }
   if(end[2]===e.u[2]){ctx.closePath();ctx.fill()}
   ctx.stroke()
  }
 });
 ctx.restore()
}

const registerSheets=(()=>{
 const dialog=$('alignBook'),box=$('alignStage'),cv=$('alignCanvas'),ctx=cv.getContext('2d',{alpha:false});
 const pct=$('alignFraction'),grip=$('alignHandle'),labels=$('alignBadges'),status=$('alignWait');
 const saved=new Map(),fingers=new Map();
 let sheet,scan,model,revision=0,format='wipe',focus=0,zoom=1,x=0,y=0,fit=1,w=0,h=0,ratio=1,swipe=null,frameId=0;
 const choices=studySheets.map(item=>item.id);
 $('alignNav').innerHTML=studySheets.map(item=>'<button data-align="'+item.id+'">'+item.title+'</button>').join('');
 function paintSheet(){
  if(!cv.width||!dialog.open||!scan||!sheet)return;
  const f=figures[sheet.key],s=fit*zoom;
  const a=w/2-x*s,b=h/2-y*s,size=f.w*s,tall=f.h*s;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.fillStyle='#f2ebd9';ctx.fillRect(0,0,w+1,h+1);
  ctx.imageSmoothingQuality='high';ctx.drawImage(scan,a,b,size,tall);
  const weight=+pct.value*.01,edge=(1-weight)*w;
  if(model&&weight>0){
   ctx.save();
   if(format==='wipe'){ctx.beginPath();ctx.rect(edge,0,w-edge,h);ctx.clip()}
   else ctx.globalAlpha=weight;
   ctx.fillStyle='#f5edd9';
   if(format==='wipe')ctx.fillRect(edge,0,w-edge,h);
   ctx.drawImage(model,a,b,size,tall);ctx.restore()
  }
  grip.hidden=!model||format!=='wipe'||weight===1||weight===0;
  grip.style.left=edge+'px';
  labels.firstElementChild.hidden=weight===1;
  labels.lastElementChild.hidden=!model||weight===0;
  if(format==='mix'){
   labels.firstElementChild.textContent='线稿 '+(100-Number(pct.value))+'%';
   labels.lastElementChild.textContent='模型 '+pct.value+'%'
  }else{
   labels.firstElementChild.textContent='模型线稿';labels.lastElementChild.textContent='模型正投影';
   if(edge<123)labels.firstElementChild.hidden=true;
   if(w-edge<106)labels.lastElementChild.hidden=true
  }
  $('alignMinus').disabled=zoom<=.451;
  $('alignPlus').disabled=zoom>=9.999;
  pct.setAttribute('aria-valuetext','模型 '+pct.value+'%，线稿 '+(100-pct.value)+'%')
 }
 function draw(){
  if(frameId)return;
  frameId=requestAnimationFrame(()=>{frameId=0;paintSheet()})
 }
 function sizeBoard(){
  if(!dialog.open||!sheet)return;
  w=box.clientWidth;h=box.clientHeight;
  ratio=Math.min(2,window.devicePixelRatio||1,Math.sqrt(4500000/(w*h)));
  cv.width=Math.round(w*ratio);cv.height=Math.round(h*ratio);
  fit=Math.min(w/sheet.crop[2],h/sheet.crop[3]);
  if(focus===-1){const f=figures[sheet.key];zoom=Math.min(w/f.w,h/f.h)/fit}
  draw()
 }
 function stay(){
  const f=figures[sheet.key];
  x=clamp(x,0,f.w);y=clamp(y,0,f.h);draw()
 }
 function changeZoom(amount,cx=w*.5,cy=h*.5){
  const previous=zoom;
  zoom=clamp(zoom*amount,.45,10);
  x+=(cx-w*.5)/fit*(1/previous-1/zoom);
  y+=(cy-h*.5)/fit*(1/previous-1/zoom);
  focus=0;stay()
 }
 function detail(i){
  focus=i;
  const crop=sheet.crop,f=figures[sheet.key];
  if(i===0){x=crop[0]+crop[2]/2;y=crop[1]+crop[3]/2;zoom=1}
  else if(i===-1){x=f.w/2;y=f.h/2;zoom=Math.min(w/f.w,h/f.h)/fit}
  else{const d=sheet.detail[i-1];x=d[1];y=d[2];zoom=d[3]}
  const target=sheet.detail[i<=0?0:i-1],which=target[4];
  $('alignJump').dataset.piece=i>0&&target.length===6?target[5]:'';
  $('alignJump').dataset.place=which;
  $('alignJump').innerHTML=((which==='trusslab'||which==='gonglab')?(i>0?'拆解中定位 · '+target[0]:places[which].title):'到三维里看 · '+places[which].title)+icon('next');
  for(const btn of $('alignSpots').children)btn.setAttribute('aria-pressed',+btn.dataset.zoom===i);
  if(i!==-1&&format==='wipe')pct.value='50';
  if(i===-1)pct.value='0';
  draw()
 }
 function switchMode(mode){
  format=mode;
  for(const q of dialog.querySelectorAll('[data-align-mode]'))q.setAttribute('aria-pressed',q.dataset.alignMode===mode);
  if(pct.value==='0'||pct.value==='100')pct.value='50';
  draw()
 }
 const delayFrame=()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
 async function display(id){
  const version=++revision;
  sheet=studySheets.find(q=>q.id===id)||studySheets[0];
  held.clear();touches.clear();fingers.clear();joy=[0,0];swipe=null;
  scan=null;model=null;
  status.classList.remove('warn');status.textContent='正在生成模型投影';status.hidden=false;grip.hidden=true;labels.hidden=true;
  const f=figures[sheet.key];
  $('alignKicker').textContent=sheet.way;
  $('alignSubject').textContent=sheet.head;
  $('alignLead').textContent=sheet.info;
  $('alignMethod').textContent='拖动分界线，比较同一模型的轮廓线和立体投影。线稿由三维画面生成，原测图请见文献链接。';
  $('alignLink').href=f.url;$('alignLink').textContent='梁思成《记五台山佛光寺建筑》↗';
  $('alignSpots').innerHTML=sheet.detail.map((d,i)=>'<button data-zoom="'+(i+1)+'">'+d[0]+'</button>').join('');
  if(!dialog.open)dialog.showModal();
  for(const b of $('alignNav').children)b.setAttribute('aria-pressed',b.dataset.align===sheet.id);
  $('alignNav').querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'});
  $('alignText').scrollTop=0;
  $('alignContent').scrollTop=0;pct.value='50';focus=0;sizeBoard();detail(0);
  try{
   if(!saved.has(sheet.id)){
    await delayFrame();
    if(version!==revision||!dialog.open)return;
    if(saved.size>=2){
     const k=saved.keys().next().value;
     saved.get(k).width=0;saved.delete(k)
    }
    saved.set(sheet.id,comparisonRendering(sheet));
   }
   model=saved.get(sheet.id);scan=tourPlanLines(model);status.hidden=true;labels.hidden=false;draw()
  }catch(e){
   if(version!==revision||!dialog.open)return;
   status.textContent=scan?'模型投影未载入':'线稿未能生成，请切换视图重试';
   if(scan)status.classList.add('warn')
  }
 }
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  revision++;fingers.clear();swipe=null;scan=null;model=null;cv.width=0;
  status.classList.remove('warn');if(innerWidth<681)saved.clear();dirty=true
 });
 $('alignClose').onclick=()=>dialog.close();
 $('alignJump').onclick=()=>{dialog.close();if($('axisBook').open)$('axisBook').close();const {place,piece}=$('alignJump').dataset;go(place);
  if(exhibit&&piece!=='')selectPart(Number(piece))};
 $('alignOnlyScan').onclick=()=>{pct.value='0';draw()};
 $('alignOnlyModel').onclick=()=>{pct.value='100';draw()};
 $('alignReset').onclick=()=>{switchMode('wipe');pct.value='50';detail(0)};
 $('alignAll').onclick=()=>detail(-1);
 $('alignMinus').onclick=()=>changeZoom(1/1.35);
 $('alignPlus').onclick=()=>changeZoom(1.35);
 pct.oninput=draw;
 dialog.addEventListener('click',e=>{
  const q=e.target.closest('[data-align-mode],[data-zoom]');if(!q)return;
  if(q.dataset.alignMode)switchMode(q.dataset.alignMode);
  else if(q.dataset.zoom)detail(+q.dataset.zoom)
 });
 dialog.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.target===pct)return;
  if(e.code==='KeyC'&&!e.repeat){e.preventDefault();dialog.close();e.stopPropagation()}
  if(['ArrowRight','ArrowLeft'].includes(e.code)){
   e.preventDefault();display(choices[(choices.indexOf(sheet.id)+(e.code==='ArrowRight'?1:choices.length-1))%choices.length])
  }
  if(e.code==='Equal'||e.code==='Minus')changeZoom(e.code==='Equal'?1.28:1/1.28);
  if(e.code==='KeyR')$('alignReset').click()
 });
 const bounds=e=>{const r=box.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
 box.addEventListener('wheel',e=>{e.preventDefault();changeZoom(Math.exp(-clamp(e.deltaY*.0018,-.42,.42)),...bounds(e))},{passive:false});
 box.ondblclick=e=>{if(e.target.closest('#alignHandle'))return;if(zoom>=4)detail(0);else changeZoom(2,...bounds(e))};
 box.onpointerdown=e=>{
  if(e.button!==0||!model)return;
  const point=bounds(e);box.setPointerCapture(e.pointerId);fingers.set(e.pointerId,point);
  if(fingers.size>1)swipe=null;
  else if(format==='wipe'&&(e.target.closest('#alignHandle')||Math.abs(point[0]-w*(1-Number(pct.value)/100))<22))swipe=e.pointerId;
  box.classList.toggle('pull',swipe!==null)
 };
 const segment=()=>{const [a,b]=Array.from(fingers.values());return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(3,Math.hypot(a[0]-b[0],a[1]-b[1]))]};
 box.onpointermove=e=>{
  const old=fingers.get(e.pointerId);if(!old)return;
  let p=bounds(e),duo=fingers.size===2,previous=duo?segment():old;
  fingers.set(e.pointerId,p);
  if(e.pointerId===swipe){pct.value=String(Math.round(100*clamp(1-p[0]/w,0,1)));draw();return}
  if(duo){p=segment();changeZoom(p[2]/previous[2],previous[0],previous[1])}
  x-=(p[0]-previous[0])/(fit*zoom);y-=(p[1]-previous[1])/(fit*zoom);stay()
 };
 box.onlostpointercapture=e=>{fingers.delete(e.pointerId);if(e.pointerId===swipe)swipe=null;box.classList.remove('pull')};
 new ResizeObserver(sizeBoard).observe(box);
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-align]');if(b)openAlignment(b.dataset.align)
 });
 return display
})();
function openAlignment(id=''){
 if(!id)id=({split:'cut',truss:'cut',trusslab:'cut',beamback:'cut',zhengtop:'cut',beam:'cut',ceiling:'plan',side:'side',northface:'side',corner:'side',origin:'plan',inside:'plan',gonglab:'head',dougong:'head',bracket:'head'})[current]||'front';
 registerSheets(id)
}

;
/* Keep the four inspection scenes one step apart, even after selecting one timber. */
const tourStudies=[
 ['trusslab','梁架','拆看梁架','明间梁架','split'],
 ['doorlab','板门','拆看板门','单扇板门','door'],
 ['gonglab','东大殿斗栱','东大殿斗栱','东大殿柱头铺作','dougong'],
 ['wenlab','文殊殿斗栱','文殊殿斗栱','文殊殿柱头铺作','wenbr']
];
function studyButtons(active,guide=false) {
 return tourStudies.map(([id,short,long,hint])=>'<button type="button" '+(guide?'data-example':'data-go')+'="'+id+'" aria-label="拆看'+hint+'" title="'+hint+'" aria-pressed="'+(active===id)+'"><span>'+short+'</span></button>').join('')
}
function peerPanel(){
 const dev=$('studyNav');
 if(!dev)return;
 dev.hidden=!exhibit;
 if(!exhibit){$('layersBtn').setAttribute('aria-label','构造分层');return}
 dev.querySelectorAll('[data-go]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.go===current)));
 const item=tourStudies.find(x=>x[0]===current);
 if(!item)return;
 $('layersBtn').title='回到现场 · '+places[item[4]].title;
 $('layersBtn').setAttribute('aria-label',$('layersBtn').title);
}
const sharedStudioNav=document.createElement('nav');
sharedStudioNav.id='studyNav';sharedStudioNav.hidden=true;
sharedStudioNav.setAttribute('aria-label','切换拆解对象');sharedStudioNav.className='glass';
sharedStudioNav.innerHTML=studyButtons('');
document.querySelector('header').appendChild(sharedStudioNav);
sharedStudioNav.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.code))return;
 const buttons=[...sharedStudioNav.querySelectorAll('button')],i=buttons.indexOf(e.target);
 if(i<0)return;e.preventDefault();e.stopPropagation();
 const next=buttons[(i+(e.code==='ArrowRight'?1:3))%4];next.focus({preventScroll:true});next.click()
});
