import * as C from '../core.js';
const {THREE,V,RoundedBoxGeometry,clamp,prog,lerp,ease,easeOut,easeIn,back,elastic,hash,vnoise,fbm,blinkAt,std,fabric,mesh,canvasTex,newScene,keyLight,gradientSky,addStars,setCam,proj,makeMan,walkPose,makeBulge,attachBulge,rOf,makeBedroom,O,W,H,label,popLabel,vignette,grain,SWEAT,JEANS}=C;

// ================== shared props ==================
function plumObj(scene){const p=new THREE.Group();scene.add(p);mesh(new THREE.SphereGeometry(1,28,18),std(0x5e2470,{roughness:0.25}),p).scale.set(1,1.08,1);
  mesh(new THREE.CylinderGeometry(0.06,0.06,0.5,6),std(0x5a3a22),p,V(0,1.15,0));const lf=mesh(new THREE.SphereGeometry(0.35,10,6),std(0x4caf50),p,V(0.3,1.3,0));lf.scale.set(1,0.25,0.6);return p;}
function grapefruitObj(scene){const g=new THREE.Group();scene.add(g);const geo=new THREE.SphereGeometry(1,40,28);const p=geo.attributes.position;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i));const n=1+(vnoise(v.x*14,v.y*14,v.z*14)-0.5)*0.03;p.setXYZ(i,v.x*n,v.y*n,v.z*n);}geo.computeVertexNormals();
  mesh(geo,std(0xffa04a,{roughness:0.55}),g);return g;}
function melonObj(scene){const g=new THREE.Group();scene.add(g);const geo=new THREE.SphereGeometry(1,40,24);const p=geo.attributes.position;const cols=new Float32Array(p.count*3);const a=new THREE.Color('#1f6b2a'),b=new THREE.Color('#6fbf6a');
  for(let i=0;i<p.count;i++){const ang=Math.atan2(p.getZ(i),p.getX(i));const k=Math.sin(ang*9+Math.sin(p.getY(i)*4)*0.6);const c=k>0.2?a:b;cols.set([c.r,c.g,c.b],i*3);}geo.setAttribute('color',new THREE.BufferAttribute(cols,3));
  mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.35,envMapIntensity:0.6}),g).scale.set(1,1.25,1);g.rotation.z=Math.PI/2;return g;}
function particles(scene,n,color,size){const pos=new Float32Array(n*3);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));const m=new THREE.PointsMaterial({color,size,transparent:true,depthWrite:false});const pts=new THREE.Points(g,m);scene.add(pts);return {pts,pos,g,m};}
function setPants(M,hex){M.pantsM.color.setHex(hex);M.pantsM.sheenColor.set(hex).lerp(new THREE.Color('#ffffff'),0.45);}


// ---- attach a man to a big bulge: hips pressed into it, pants fabric stretching into the ball ----
const _up=V(0,1,0);let HIM=null;
function makeBridge(scene,mat){return mesh(new THREE.CylinderGeometry(1,2.8,1,32,1,false),mat,scene);}
function pressMan(M,br,c,rad,a,{groundY=0,h=0.86,sink=0.2}={}){
  const d=V(Math.cos(a),0,Math.sin(a));const dy=(groundY+h)-c.y;const k=clamp(1-(dy*dy)/(rad.y*rad.y),0,1);
  const rr=Math.hypot(d.x*rad.x,d.z*rad.z)/Math.hypot(d.x,d.z);const rho=Math.sqrt(k)*rr;
  const surf=V(c.x+d.x*rho,groundY+h,c.z+d.z*rho);const pel=surf.clone().add(d.clone().multiplyScalar(0.3-sink));
  M.root.position.set(pel.x,groundY,pel.z);M.root.rotation.set(0,Math.atan2(-d.x,-d.z),0);M.root.updateMatrixWorld(true);
  const a0=M.hips.localToWorld(V(0.03,-0.08,0.06));const b0=surf.clone().sub(d.clone().multiplyScalar(0.12));
  const L=Math.max(0.05,a0.distanceTo(b0));br.visible=true;br.position.copy(a0).add(b0).multiplyScalar(0.5);br.scale.set(0.15,L,0.15);
  br.quaternion.setFromUnitVectors(_up,a0.clone().sub(b0).normalize());return {surf,pel};
}
function pressSide(M,br,c,rad,yaw,{groundY=0,h=0.86,sink=0.06}={}){
  const left=V(Math.cos(yaw),0,-Math.sin(yaw));const d=left.clone().multiplyScalar(-1);
  const dy=(groundY+h)-c.y;const k=clamp(1-(dy*dy)/(rad.y*rad.y),0,1);const rr=Math.hypot(d.x*rad.x,d.z*rad.z);const rho=Math.sqrt(k)*rr;
  const surf=V(c.x+d.x*rho,groundY+h,c.z+d.z*rho);const pel=surf.clone().add(d.clone().multiplyScalar(0.2-sink));
  M.root.position.set(pel.x,groundY,pel.z);M.root.rotation.set(0,yaw,0);M.root.updateMatrixWorld(true);
  const a0=M.hips.localToWorld(V(0.12,-0.08,0.05));const b0=surf.clone().sub(d.clone().multiplyScalar(0.15));
  const L=Math.max(0.05,a0.distanceTo(b0));br.visible=true;br.position.copy(a0).add(b0).multiplyScalar(0.5);br.scale.set(0.13,L,0.13);
  br.quaternion.setFromUnitVectors(_up,a0.clone().sub(b0).normalize());return {surf,pel};
}
// ================== scenes ==================
// --- bedroom (shots 1-7, 10-12, 15, 23) ---
const BED=(()=>{const s=newScene(0x223);const L=keyLight(s,{pos:V(-1.6,3.8,3.2),size:3});const pl=new THREE.PointLight(0xffd9a0,1.5,6,1.5);pl.position.set(-0.4,1.6,-1.3);s.add(pl);
  const R=makeBedroom(s);const M=makeMan(s);const B=makeBulge(s,M.pantsM);
  const plum=plumObj(s),gf=grapefruitObj(s);
  const btn=mesh(new THREE.CylinderGeometry(0.014,0.014,0.01,12),std(0xd4a017,{metalness:0.8,roughness:0.3}),s);
  const poof=particles(s,120,0xffffff,0.05);
  // bathroom scales (shot 10-12)
  function scaleObj(){const g=new THREE.Group();s.add(g);mesh(new RoundedBoxGeometry(0.42,0.055,0.4,3,0.02),std(0xf2f2f2,{roughness:0.25}),g,V(0,0.028,0));
    const c=document.createElement('canvas');c.width=256;c.height=96;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
    const d=mesh(new THREE.PlaneGeometry(0.2,0.075),new THREE.MeshBasicMaterial({map:t}),g,V(0,0.0565,0.12));d.rotation.x=-Math.PI/2;
    return {g,set(txt){const x=c.getContext('2d');x.fillStyle='#10181f';x.fillRect(0,0,256,96);x.font='700 64px P';x.fillStyle='#7cf2a1';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,128,52);t.needsUpdate=true;}};}
  const sc1=scaleObj(),sc2=scaleObj();
  const conf=[];const cc=[0xffe066,0xff6b8b,0x5ec8ff,0x7cf2a1,0xc86bfa];for(let i=0;i<140;i++){const m=mesh(new THREE.BoxGeometry(0.03,0.05,0.004),new THREE.MeshBasicMaterial({color:cc[i%5]}),s);m.castShadow=false;conf.push({m,x:(hash(i,1,4)-0.5)*3,y:hash(i,2,4)*4,z:(hash(i,5,4)-0.5)*1.5+0.5,s:0.5+hash(i,3,4)*0.7,w:hash(i,4,4)*6});}
  const br=makeBridge(s,M.pantsM);br.visible=false;
  return {s,L,R,M,B,plum,gf,btn,poof,sc1,sc2,conf,br};})();
// reset bedroom state each shot
function bedReset(){const b=BED;setPants(b.M,JEANS);b.B.sync();b.M.root.position.set(0,0,0);b.M.root.rotation.set(0,0,0);b.M.root.scale.set(1,1,1);b.M.pose();b.M.face();b.M.root.visible=true;
  b.plum.visible=false;b.gf.visible=false;b.btn.visible=false;b.poof.pts.visible=false;b.sc1.g.visible=false;b.sc2.g.visible=false;b.conf.forEach(c=>c.m.visible=false);
  b.br.visible=false;b.R.bed.scale.set(1,1,1);b.R.lamp.rotation.set(0,0,0);b.R.lamp.position.set(-0.4,0,-1.6);b.M.btn.visible=true;b.B.g.visible=true;}

// --- living room (shots 8-9) ---
const LIV=(()=>{const s=newScene(0x223);keyLight(s,{pos:V(-2,4.5,4),size:4});
  const R=makeBedroom(s,{wall:0xe9dcc8,floor:0xb5835a,w:6,d:8});R.bed.visible=false;R.g.position.z=-1.5;
  const sofa=new THREE.Group();s.add(sofa);sofa.position.set(-1.6,0,-4.6);const sm=fabric(0x6b7fb3);
  mesh(new RoundedBoxGeometry(2.0,0.45,0.9,3,0.08),sm,sofa,V(0,0.3,0));mesh(new RoundedBoxGeometry(2.0,0.6,0.25,3,0.08),sm,sofa,V(0,0.7,-0.35));
  const M=makeMan(s,{pants:SWEAT});const B=makeBulge(s,M.pantsM);
  const H1=makeMan(s,{shirt:0xff7a59,pants:0x3d3d55,hair:0x8a5a2b,skin:0xd9a07a}),H2=makeMan(s,{shirt:0x9b6bfa,pants:0x5a4030,hair:0x111111,skin:0xa8724e});
  const melon=melonObj(s);
  return {s,M,B,H1,H2,melon};})();

// --- kitchen (shot 13) ---
const KIT=(()=>{const s=newScene(0x223);keyLight(s,{pos:V(-2,4.5,4),size:3.5});
  const R=makeBedroom(s,{wall:0xd8e8e0,floor:0xd9d4cc,w:5,d:5});R.bed.visible=false;R.plant.visible=false;
  const fr=new THREE.Group();s.add(fr);const fw=std(0xf5f7fa,{roughness:0.2,metalness:0.1});
  mesh(new RoundedBoxGeometry(0.78,1.82,0.72,3,0.04),fw,fr,V(0,0.91,0));mesh(new THREE.BoxGeometry(0.79,0.012,0.73),std(0x9aa3ad),fr,V(0,1.22,0));
  mesh(new RoundedBoxGeometry(0.035,0.32,0.05,2,0.012),std(0xb8c0c8,{metalness:0.7,roughness:0.3}),fr,V(-0.3,1.45,0.38));mesh(new RoundedBoxGeometry(0.035,0.5,0.05,2,0.012),std(0xb8c0c8,{metalness:0.7,roughness:0.3}),fr,V(-0.3,0.85,0.38));
  const counter=mesh(new RoundedBoxGeometry(1.6,0.9,0.6,2,0.02),std(0x6d8fa3),s,V(1.6,0.45,-2.1));mesh(new THREE.BoxGeometry(1.62,0.04,0.62),std(0xeeeeee,{roughness:0.3}),s,V(1.6,0.92,-2.1));
  const M=makeMan(s,{pants:SWEAT});const B=makeBulge(s,M.pantsM);
  return {s,M,B,fr};})();

// --- x-ray heart (shot 14) ---
const XR=(()=>{const s=newScene(0x050b1e);s.environment=null;
  const M=makeMan(s);const xm=new THREE.MeshBasicMaterial({color:0x2f8cff,transparent:true,opacity:0.12,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
  M.root.traverse(o=>{if(o.isMesh){o.material=xm;o.castShadow=false;}});
  const B=new THREE.Mesh(new THREE.SphereGeometry(1,48,32),xm);s.add(B);
  const heart=new THREE.Group();s.add(heart);const hm=new THREE.MeshStandardMaterial({color:0xff2d4a,emissive:0xff1030,emissiveIntensity:1.6,roughness:0.4});
  mesh(new THREE.SphereGeometry(0.045,20,14),hm,heart,V(-0.032,0.02,0));mesh(new THREE.SphereGeometry(0.045,20,14),hm,heart,V(0.032,0.02,0));const cone=mesh(new THREE.ConeGeometry(0.068,0.11,20),hm,heart,V(0,-0.04,0));cone.rotation.z=Math.PI;
  s.add(new THREE.AmbientLight(0xffffff,0.6));
  const flow=particles(s,90,0xff3355,0.022);
  const curve=new THREE.CatmullRomCurve3([V(0.03,1.38,0.03),V(0.06,1.15,0.1),V(0.09,0.95,0.14),V(0.25,0.75,0.45),V(0.45,0.6,0.7)]);
  const vessel=new THREE.Mesh(new THREE.TubeGeometry(curve,40,0.008,6,false),new THREE.MeshBasicMaterial({color:0xff3355,transparent:true,opacity:0.6}));s.add(vessel);
  addStars(s,400,0.6,150).opacity=0.25;
  return {s,M,B,heart,flow,curve};})();

// --- house exterior (shot 16) ---
const HOUSE=(()=>{const s=newScene();gradientSky(s,[[0,'#3f86d8'],[0.6,'#a8d8f5'],[1,'#e8f5ff']]);keyLight(s,{pos:V(-8,12,10),size:10,target:V(0,1.5,0)});
  const gr=mesh(new THREE.PlaneGeometry(200,200),std(0x6fb35d,{roughness:1}),s);gr.rotation.x=-Math.PI/2;
  const house=new THREE.Group();s.add(house);
  mesh(new THREE.BoxGeometry(7,3,5),std(0xf3e3c6,{roughness:0.9}),house,V(0,1.5,0));
  const roof=mesh(new THREE.ConeGeometry(5.2,2.2,4),std(0xb5483a,{roughness:0.8}),house,V(0,4.1,0));roof.rotation.y=Math.PI/4;roof.scale.set(1.0,1,0.75);
  mesh(new THREE.BoxGeometry(1,1.9,0.05),std(0x7a4a2a),house,V(-2.2,0.95,2.51));
  const bulges=[];
  for(const [x,y] of[[0.2,1.6],[2.3,1.6]]){mesh(new THREE.BoxGeometry(1.3,1.1,0.06),std(0xffffff),house,V(x,y,2.5));
    const b=mesh(new THREE.SphereGeometry(1,40,28),fabric(SWEAT),house,V(x,y,2.5));bulges.push(b);}
  const db=mesh(new THREE.SphereGeometry(1,40,28),fabric(SWEAT),house,V(-2.2,0.95,2.5));bulges.push(db);
  const glass=particles(s,160,0xcfeeff,0.09);
  for(let i=0;i<8;i++){const t=new THREE.Group();s.add(t);t.position.set(-9+i*2.6,0,-6-hash(i,1,1)*4);mesh(new THREE.CylinderGeometry(0.15,0.2,1.2,8),std(0x6b4a2a),t,V(0,0.6,0));mesh(new THREE.IcosahedronGeometry(1.1,1),std(0x3f8f45,{flatShading:true}),t,V(0,1.9,0));}
  return {s,house,bulges,glass};})();

// --- pool (shot 17) ---
const POOL=(()=>{const s=newScene();gradientSky(s,[[0,'#4aa3ff'],[0.6,'#a9dcff'],[1,'#e8f6ff']],600);keyLight(s,{pos:V(-30,60,40),size:40,target:V(0,0,0),i:2.6});
  const g=mesh(new THREE.PlaneGeometry(400,400),std(0xd9d4c7,{roughness:1}),s);g.rotation.x=-Math.PI/2;
  const wg=new THREE.PlaneGeometry(50,25,100,50);wg.rotateX(-Math.PI/2);const base=wg.attributes.position.array.slice();
  const water=mesh(wg,std(0x2fa8e8,{roughness:0.08,metalness:0.1,transparent:true,opacity:0.9}),s,V(0,0.1,0));
  for(let i=1;i<10;i++){const l=mesh(new THREE.BoxGeometry(50,0.12,0.12),std(i%2?0xff4d4d:0xffffff),s,V(0,0.22,-12.5+i*2.5));}
  const r=rOf(27);const B=makeBulge(s,fabric(SWEAT));B.g.scale.setScalar(r);
  const M=makeMan(s,{pants:SWEAT});
  const spray=particles(s,700,0xeefaff,0.35);
  const br=makeBridge(s,B.b.material);
  return {s,wg,base,B,M,spray,r,br};})();

// --- pyramid (shot 18) ---
const PYR=(()=>{const s=newScene();gradientSky(s,[[0,'#3d7fd6'],[0.55,'#9fd0f5'],[1,'#f7d9a8']],6000);s.fog=new THREE.Fog(0xf2d3a0,900,4500);
  keyLight(s,{pos:V(-400,500,300),size:400,target:V(0,0,0),i:2.8});
  const dg=new THREE.PlaneGeometry(9000,9000,80,80);dg.rotateX(-Math.PI/2);const dp=dg.attributes.position;for(let i=0;i<dp.count;i++)dp.setY(i,(fbm(dp.getX(i)*0.003,0,dp.getZ(i)*0.003)-0.5)*50);dg.computeVertexNormals();
  mesh(dg,std(0xe6c27a,{roughness:1}),s,V(0,-5,0));
  const pyr=mesh(new THREE.ConeGeometry(163,139,4),std(0xd8b46a,{roughness:1,flatShading:true}),s,V(-120,64,-40));pyr.rotation.y=Math.PI/4;
  const B=makeBulge(s,fabric(SWEAT));const M=makeMan(s,{pants:SWEAT});const br=makeBridge(s,B.b.material);
  return {s,B,M,br};})();

// --- space / earth (shots 19-20) ---
const SPACE=(()=>{const s=newScene(0x02030a);s.environment=null;gradientSky(s,[[0,'#120c38'],[0.5,'#050820'],[1,'#02030a']]);addStars(s,2500,1.0);
  const sun=new THREE.DirectionalLight(0xffffff,3.0);sun.position.set(-6,3,5);s.add(sun);s.add(new THREE.AmbientLight(0x404a70,0.6));
  const eg=new THREE.IcosahedronGeometry(2.2,30);const p=eg.attributes.position;const cols=new Float32Array(p.count*3);const v=new THREE.Vector3();
  const oc=new THREE.Color('#1f6fd1'),ld=new THREE.Color('#3fae5a'),ice=new THREE.Color('#f2f7ff'),sd=new THREE.Color('#d9c48a');
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const n=fbm(v.x*1.6+5,v.y*1.6+1,v.z*1.6+3);const c=Math.abs(v.y)>0.88?ice:n>0.56?ld:n>0.535?sd:oc;cols.set([c.r,c.g,c.b],i*3);}
  eg.setAttribute('color',new THREE.BufferAttribute(cols,3));
  const earth=new THREE.Mesh(eg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.7}));s.add(earth);
  const atm=new THREE.Mesh(new THREE.SphereGeometry(2.42,48,32),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,
    vertexShader:'varying vec3 n;varying vec3 vp;void main(){n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vp=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'varying vec3 n;varying vec3 vp;void main(){float i=pow(clamp(1.0-abs(dot(n,vp))*1.05,0.,1.),2.2);gl_FragColor=vec4(vec3(.35,.65,1.)*i*1.6,i);}'}));s.add(atm);
  const B=makeBulge(s,fabric(SWEAT,{envMapIntensity:0}));
  return {s,earth,atm,B};})();

// --- doubling stage (shots 21-22) ---
const STAGE=(()=>{const s=newScene(0x0d0a22);s.environmentIntensity=0.2;
  const spot=new THREE.SpotLight(0xfff2dd,30,30,0.5,0.6,1.2);spot.position.set(0,6,3);spot.castShadow=true;spot.shadow.mapSize.set(1024,1024);s.add(spot);s.add(spot.target);
  s.add(new THREE.HemisphereLight(0x8090ff,0x101020,0.3));
  const fl=mesh(new THREE.PlaneGeometry(60,60),std(0x1c1640,{roughness:0.6}),s);fl.rotation.x=-Math.PI/2;
  const mat=fabric(SWEAT);const balls=[];let x=-3.25;
  for(let i=0;i<7;i++){const r=0.18*Math.cbrt(Math.pow(2,i));const B=makeBulge(s,mat);x+=r;B.g.position.set(x,r,0);B.r=r;B.x=x;x+=r+0.12;balls.push(B);}
  const tiny=makeBulge(s,mat);
  return {s,balls,tiny,spot};})();

// ================== timeline ==================
const SH=[];function shot(t0,fn){SH.push({t0,fn});}
let CUR={min:null,changed:0};let this_d=null;
// 1. face hook
shot(0.0,(u,T)=>{bedReset();const b=BED;b.M.root.rotation.y=-0.1;
  b.M.pose({headX:0.35,spineX:0.08});b.M.face({look:0.1,lookY:-1,mood:-0.4,brow:-1,blink:blinkAt(u,[1.2])});attachBulge(b.M,b.B,rOf(0));
  setCam(V(0.1,1.76-u*0.02,lerp(1.0,0.75,easeOut(u/1.75))),V(0,1.72,0),{fov:35});return {sc:b.s,focus:0.75,aperture:0.003};});
// 2. pants teaser ×2 ×2
shot(1.75,(u,T)=>{bedReset();const b=BED;b.M.root.rotation.y=-0.12;b.M.pose({lShZ:0.1,rShZ:0.1});
  const step=u<0.75?0:u<1.85?2:4;const sp=u<0.75?0:u<1.85?prog(u,0.75,0.95):prog(u,1.85,2.05);const r=lerp(rOf(step==2?0:step==4?2:0),rOf(step),elastic(sp));
  attachBulge(b.M,b.B,r);
  setCam(V(0.42-u*0.06,0.78,lerp(1.25,1.05,u/2.85)),V(0.06,0.84,0),{fov:38,shake:(u>0.75&&u<0.95)||(u>1.85&&u<2.05)?0.012:0,t:T});return {sc:b.s,focus:1.1,aperture:0.002};},);
// 3. minute zero wide
shot(4.6,(u,T)=>{bedReset();const b=BED;b.M.root.rotation.y=-0.15+u*0.03;
  const sh=easeOut(prog(u,1.35,1.7))*(1-prog(u,2.2,2.4));b.M.pose({lShZ:0.1+sh*0.9,rShZ:0.1+sh*0.9,lEl:0.2+sh*1.2,rEl:0.2+sh*1.2,headZ:sh*0.12,spineY:0});
  b.M.face({look:0,mood:1,brow:sh*0.8,blink:blinkAt(u,[0.6,2.1])});attachBulge(b.M,b.B,rOf(0));
  const a=-0.3+u*0.08;setCam(V(Math.sin(a)*3.7,1.35,Math.cos(a)*3.7),V(0,1.05,0),{fov:40});return {sc:b.s};});
// 4. plum comparison
shot(7.0,(u,T)=>{bedReset();const b=BED;b.M.root.rotation.y=-0.2;
  const k=easeOut(prog(u,0.1,0.6));b.M.pose({rShX:-0.55*k,rShZ:0.1+0.25*k,rEl:1.25*k,lShZ:0.1,headX:0.3*k});b.M.face({look:0.4,lookY:-0.8,mood:0.6,blink:blinkAt(u,[1.6])});
  attachBulge(b.M,b.B,rOf(0));b.M.root.updateMatrixWorld(true);
  const hp=b.B.g.position.clone().add(V(0.06,0.0,0.01));b.plum.visible=true;b.plum.position.copy(hp);b.plum.scale.setScalar(rOf(0)*1.05*back(prog(u,0.6,0.9))+1e-4);b.plum.rotation.y=u;
  const bp=b.B.g.position;setCam(V(bp.x+0.12,bp.y+0.1,bp.z+0.5-u*0.04),V(bp.x+0.035,bp.y+0.05,bp.z),{fov:36});return {sc:b.s,focus:0.55,aperture:0.004};});
// 5. minute five inflate
shot(9.1,(u,T)=>{bedReset();const b=BED;b.M.root.rotation.y=-0.15;b.M.pose({headX:0.25});b.M.face({lookY:-1,mood:-0.3,brow:1,open:u>0.5?0.7:0});
  const g=elastic(prog(u,0.1,0.75));attachBulge(b.M,b.B,lerp(rOf(0),rOf(5),g));
  setCam(V(0.35,0.95,lerp(1.6,1.15,easeOut(u/1.2))),V(0.05,0.9,0),{fov:38,shake:u>0.1&&u<0.5?0.01:0,t:T});return {sc:b.s,focus:1.2,aperture:0.0015};});
// 6. grapefruit
shot(10.3,(u,T)=>{bedReset();const b=BED;b.M.root.rotation.y=-0.25;
  b.M.pose({rShX:-0.55,rShZ:0.35,rEl:1.25,lShZ:0.1,headX:0.2});b.M.face({look:0.5,lookY:-0.7,mood:-0.2,brow:-0.6});attachBulge(b.M,b.B,rOf(5));b.M.root.updateMatrixWorld(true);
  const hp=b.B.g.position.clone().add(V(0.15,0.0,0.02));b.gf.visible=true;b.gf.position.copy(hp);b.gf.scale.setScalar(rOf(5)*1.02*back(prog(u,0.05,0.35))+1e-4);b.gf.rotation.y=u*0.6;
  const bp=b.B.g.position;setCam(V(bp.x+0.3-u*0.05,bp.y+0.16,bp.z+0.85),V(bp.x+0.07,bp.y+0.07,bp.z),{fov:36});return {sc:b.s,focus:0.95,aperture:0.003};});
// 7. jeans burst
shot(11.55,(u,T)=>{bedReset();const b=BED;b.M.root.rotation.y=-0.12;
  const swap=u>1.05;setPants(b.M,swap?SWEAT:JEANS);b.B.sync();b.M.btn.visible=u<0.25;
  b.M.pose({headX:0.35,lShZ:0.1+(u>0.3?0.5:0),rShZ:0.1+(u>0.3?0.5:0),lEl:u>0.3?0.9:0.2,rEl:u>0.3?0.9:0.2});b.M.face({lookY:-1,mood:-0.6,brow:1,open:u>0.3?1:0});
  attachBulge(b.M,b.B,rOf(5)*(1+0.12*Math.max(0,Math.sin(u*30))*(1-prog(u,0,0.3))));
  b.M.root.updateMatrixWorld(true);const b0=b.M.hips.localToWorld(V(0,0.06,0.16));
  const bu=u-0.25;b.btn.visible=bu>0&&bu<0.55;
  const camP=V(0.1,1.0,1.35);
  if(bu>0){const k=easeIn(prog(bu,0,0.5));b.btn.position.copy(b0).lerp(camP.clone().add(V(0.03,-0.02,-0.3)),k);b.btn.rotation.set(bu*30,bu*20,0);}
  const pk=prog(u,1.0,1.7);b.poof.pts.visible=pk>0&&pk<1;if(pk>0){for(let i=0;i<120;i++){const d=V(hash(i,1,3)-0.5,hash(i,2,3)-0.3,hash(i,3,3)-0.2).normalize();const c=b.M.hips.localToWorld(V(0,-0.3,0.1));b.poof.pos.set([c.x+d.x*(0.1+pk*0.6),c.y+d.y*(0.1+pk*0.6),c.z+d.z*(0.1+pk*0.5)],i*3);}b.poof.g.attributes.position.needsUpdate=true;b.poof.m.opacity=1-pk;b.poof.m.size=0.06+pk*0.08;}
  setCam(camP,V(0.04,0.88,0),{fov:40,shake:u>0.75&&u<1.05?0.03:0,t:T});return {sc:b.s,focus:1.3,aperture:0.0015};});
// 8. minute eight melon walk
shot(14.1,(u,T)=>{const L=LIV;L.H1.root.visible=false;L.H2.root.visible=false;
  const z=-2.6+u*0.55;L.M.root.position.set(0,0,z);L.M.root.rotation.set(0,0,0);
  const wp=walkPose(u,{amp:0.32,speed:6,waddle:0.09});wp.lShX=-0.5;wp.lEl=1.4;wp.rShX=-0.5;wp.rEl=1.4;wp.lShZ=0.2;wp.rShZ=0.2;L.M.pose(wp);L.M.face({look:0,lookY:-0.3,mood:-0.4,brow:-0.6,blink:blinkAt(u,[1.0])});
  attachBulge(L.M,L.B,rOf(8));L.M.root.updateMatrixWorld(true);
  const mp=L.M.spine.localToWorld(V(0,0.08,0.3));L.melon.position.copy(mp);L.melon.scale.setScalar(rOf(8)*0.95);L.melon.visible=true;
  setCam(V(0.6,1.2,z+3.3-u*0.1),V(0,1.05,z),{fov:40});return {sc:L.s,focus:3.3,aperture:0.0012};});
// 9. team sport
shot(16.45,(u,T)=>{const L=LIV;const z=-2.2+u*0.5;L.melon.visible=false;
  L.M.root.position.set(0,0,z);const wp=walkPose(u,{amp:0.3,speed:6,waddle:0.1});wp.lShZ=0.9;wp.rShZ=0.9;wp.lEl=0.3;wp.rEl=0.3;L.M.pose(wp);L.M.face({mood:-0.2,brow:-0.5,look:0.3});attachBulge(L.M,L.B,rOf(8));
  const h=easeOut(prog(u,0.0,0.45));
  for(const [Hp,s] of[[L.H1,-1],[L.H2,1]]){Hp.root.visible=true;Hp.root.position.set(s*lerp(2.2,0.52,h),0,z-0.06);Hp.root.rotation.y=-s*0.15;const p=walkPose(u+0.3,{amp:0.3,speed:6});p[(s<0?'r':'l')+'ShZ']=1.0;p[(s<0?'r':'l')+'El']=0.3;Hp.pose(p);Hp.face({look:-s*0.6,mood:1,brow:0.3});}
  setCam(V(lerp(0.3,-0.3,u/2.45),1.4,z+3.6),V(0,1.0,z),{fov:42});return {sc:L.s};});
// 10. minute 12 thud on scale
shot(18.9,(u,T)=>{bedReset();const b=BED;setPants(b.M,SWEAT);b.B.sync();b.M.btn.visible=false;b.M.root.rotation.y=-0.3;b.M.root.position.set(-0.1,0,0);
  const r=rOf(12);const drop=easeIn(prog(u,0.0,0.3));b.M.pose({lShZ:0.15,rShZ:0.15,headX:0.3,spineX:0.1});b.M.face({lookY:-1,mood:-0.5,brow:1,open:u>0.3?0.6:0});
  b.M.root.updateMatrixWorld(true);const hp=b.M.hips.localToWorld(V(0.1,-0.1,0.2));
  b.sc1.g.visible=true;b.sc1.g.position.set(hp.x+0.06,0,hp.z+r*0.95);b.sc1.set(u<0.3?'0.0':Math.min(82,Math.round(easeOut(prog(u,0.3,1.2))*82))+'');
  b.B.g.position.set(hp.x+0.06,lerp(0.06+r*1.6,0.055+r*0.93,drop),hp.z+r*0.95);b.B.g.scale.set(r,r*(u>0.3&&u<0.45?0.85:0.93),r);b.B.g.quaternion.identity();
  setCam(V(hp.x+0.9,0.55,hp.z+1.6),V(hp.x+0.05,0.35,hp.z+0.25),{fov:40,shake:u>0.3&&u<0.6?0.04:0,t:T});return {sc:b.s,focus:1.7,aperture:0.0015};});
// 11. scale display close-up
shot(20.2,(u,T)=>{bedReset();const b=BED;setPants(b.M,SWEAT);b.B.sync();b.M.btn.visible=false;b.M.root.rotation.y=-0.3;b.M.root.position.set(-0.1,0,0);
  const r=rOf(12);b.M.pose({lShZ:0.15,rShZ:0.15,headX:0.3,spineX:0.1});b.M.face({lookY:-1,mood:-0.5,brow:1});
  b.M.root.updateMatrixWorld(true);const hp=b.M.hips.localToWorld(V(0.1,-0.1,0.2));
  b.sc1.g.visible=true;b.sc1.g.position.set(hp.x+0.06,0,hp.z+r*0.95+0.12);b.sc1.set('82 kg');
  b.B.g.position.set(hp.x+0.06,0.055+r*0.93,hp.z+r*0.95);b.B.g.scale.set(r,r*0.93,r);b.B.g.quaternion.identity();
  const d=b.sc1.g.position.clone().add(V(0,0.056,0.12));
  setCam(d.clone().add(V(0.05,0.32-u*0.04,0.42-u*0.05)),d.clone().add(V(0,0.04,0)),{fov:38});this_d=d;return {sc:b.s,focus:0.5,aperture:0.004};});
// 12. not going anywhere
shot(21.8,(u,T)=>{bedReset();const b=BED;setPants(b.M,SWEAT);b.B.sync();b.M.btn.visible=false;const r=rOf(12);
  b.M.root.rotation.y=-0.5;const sit=easeIn(prog(u,0.6,1.0));b.M.root.position.set(-0.2,lerp(0,-0.45,sit),0);
  const pull=Math.sin(u*14)*0.08*(1-sit);
  b.M.pose({spineX:-0.25+pull,lHipX:-sit*1.5,rHipX:-sit*1.5,lKnee:sit*0.2,rKnee:sit*0.2,lShZ:0.4+sit*0.4,rShZ:0.4+sit*0.4,lShX:-0.6,rShX:-0.6});b.M.face({mood:-0.8,brow:-1,squint:u<0.6?1:0,open:sit>0.5?0.5:0,look:-0.5});
  b.M.root.updateMatrixWorld(true);const hp=b.M.hips.localToWorld(V(0.1,0,0.15));b.B.g.position.set(hp.x+0.05,0.06+r*0.93,hp.z+r*0.7);b.B.g.scale.set(r,r*0.93,r);b.B.g.quaternion.identity();
  b.sc1.g.visible=true;b.sc1.g.position.set(hp.x+0.05,0,hp.z+r*0.7);b.sc1.set('82 kg');
  setCam(V(1.6,1.0,2.6),V(-0.1,0.55,0.2),{fov:40,shake:u>1.0&&u<1.3?0.03:0,t:T});return {sc:b.s};});
// 13. fridge
shot(24.0,(u,T)=>{const K=KIT;const r=rOf(15);K.M.root.position.set(-0.55,0,0.2);K.M.root.rotation.y=0.35;
  K.M.pose({lShZ:0.15,rShZ:0.6,rEl:0.6,spineZ:0.05,headY:-0.2});K.M.face({look:0.7,lookY:-0.2,mood:-0.6,brow:-0.8,blink:blinkAt(u,[1.5])});
  K.M.root.updateMatrixWorld(true);const hp=K.M.hips.localToWorld(V(0.1,0,0.1));K.B.g.position.set(hp.x+r*0.75,r,hp.z+r*0.55);K.B.g.scale.setScalar(r);K.B.g.quaternion.identity();
  const fa=back(prog(u,1.0,1.4));K.fr.position.set(hp.x+r*1.6+0.6,lerp(3,0,fa),hp.z-0.1);
  setCam(V(0.9+u*0.08,1.45,5.4-u*0.12),V(0.45,0.95,0),{fov:42,shake:u>1.25&&u<1.5?0.03:0,t:T});return {sc:K.s,focus:5.2,aperture:0.0008};});
// 14. x-ray heart
shot(26.55,(u,T)=>{const X=XR;X.M.root.rotation.y=-0.25;X.M.pose({lShZ:0.15,rShZ:0.15});X.M.root.updateMatrixWorld(true);
  const r=rOf(15);const hp=X.M.hips.localToWorld(V(0.1,0,0.1));X.B.position.set(hp.x+r*0.75,r,hp.z+r*0.55);X.B.scale.setScalar(r);
  const hpos=X.M.spine.localToWorld(V(0.04,0.4,0.06));X.heart.position.copy(hpos);
  const beat=Math.pow(Math.max(0,Math.sin(u*Math.PI*2*3.2)),6);X.heart.scale.setScalar(1+beat*0.35);
  X.curve.points[0].copy(hpos);X.curve.points[4].copy(X.B.position.clone().add(V(-r*0.3,r*0.2,r*0.5)));
  for(let i=0;i<90;i++){const t=((u*0.45+i/90)%1);const pp=X.curve.getPoint(t);X.flow.pos.set([pp.x,pp.y,pp.z],i*3);}X.flow.g.attributes.position.needsUpdate=true;
  const k=ease(prog(u,0,3.8));setCam(V(lerp(0.5,0.9,k),lerp(1.45,1.05,k),lerp(0.9,2.9,k)),V(lerp(0.05,0.3,k),lerp(1.35,0.95,k),0),{fov:40});return {sc:X.s,bloomS:0.9};});
// 15. bedroom fills (man pinned against the wall, still attached)
shot(30.4,(u,T)=>{bedReset();const b=BED;setPants(b.M,SWEAT);b.B.sync();b.M.btn.visible=false;const g=ease(prog(u,0.1,1.6));const R=lerp(rOf(15),rOf(20),g);
  const sx=Math.min(R,1.75),sy=Math.min(R,1.29),sz=Math.min(R,1.85);const c=V(0.22,sy+0.01,0);b.B.g.position.copy(c);b.B.g.scale.set(sx,sy,sz);b.B.g.quaternion.identity();
  b.M.root.scale.set(1,1,1);b.M.pose({lShZ:0.5+g*1.0,rShZ:0.5+g*1.0,lEl:0.4,rEl:0.4,headY:-0.6,spineX:-0.15,lHipX:-0.15,rHipX:0.1});b.M.face({mood:-0.8,brow:1,open:1,look:0.9});
  pressSide(b.M,b.br,c,V(sx,sy,sz),0.35);
  b.R.bed.scale.set(1,lerp(1,0.3,g),1);b.R.lamp.rotation.z=g*1.3;b.R.lamp.position.x=-0.4-g*0.6;
  if(u<1.0)setCam(V(0.0,1.4,lerp(6.4,6.7,u)),V(-0.25,1.15,0),{fov:50,near:0.05,shake:g>0.2?0.02:0,t:T});
  else{b.M.root.updateMatrixWorld(true);const hp=b.M.hips.localToWorld(V(0,0,0));setCam(V(hp.x+0.7,1.4,hp.z+3.7-(u-1)*0.25),V(hp.x+0.55,1.0,hp.z),{fov:40,near:0.05,shake:g<0.95?0.015:0,t:T});}
  return {sc:b.s,focus:u<1?null:3.6,aperture:0.001};});
// 16. house exterior
shot(32.55,(u,T)=>{const Hh=HOUSE;const g=easeOut(prog(u,0.1,0.9));
  Hh.bulges.forEach((b,i)=>{const s=lerp(0.2,i==2?0.75:0.85,g);b.scale.set(s*0.95,s*0.85,s*0.9);b.position.z=2.5+s*0.15;});
  Hh.house.scale.set(1+0.03*g+0.01*Math.sin(u*20)*g,1,1+0.03*g);
  const gk=prog(u,0.15,1.3);Hh.glass.pts.visible=gk>0&&gk<1;for(let i=0;i<160;i++){const w=i%2?[2.3,1.6]:[0.2,1.6];const d=V(hash(i,1,1)-0.5,hash(i,2,1),1);const t=gk*1.6;Hh.glass.pos.set([w[0]+d.x*t*3,Math.max(0.05,w[1]+d.y*t*3-4.9*t*t*0.6),2.6+d.z*t*3.5],i*3);}Hh.glass.g.attributes.position.needsUpdate=true;
  setCam(V(-3+u*0.6,2.2,14-u*0.8),V(0,2.0,0),{fov:40,shake:u>0.15&&u<0.6?0.08:0,t:T});return {sc:Hh.s};});
// 17. pool splash (man still attached at the base)
shot(34.3,(u,T)=>{const P=POOL;const r=P.r;const fall=easeIn(prog(u,0.2,1.55));const y=lerp(70,r*0.78,fall);const c=V(0,y,0);P.B.g.position.copy(c);
  P.M.root.scale.setScalar(1);P.M.pose({lShZ:2.4,rShZ:2.4,lEl:0.2,rEl:0.2,lHipX:-0.5,rHipX:0.3,headY:-0.8});P.M.face({mood:-1,open:1,brow:1});
  pressSide(P.M,P.br,c,V(r,r,r),Math.atan2(-0.43,0.9),{groundY:0.15+(y-r*0.78)});
  P.M.root.updateMatrixWorld(true);HIM=P.M.headG.localToWorld(V(0,0.35,0));
  const hit=u-1.55;const pos=P.wg.attributes.position;
  for(let i=0;i<pos.count;i++){const x=P.base[i*3],z=P.base[i*3+2];const d=Math.hypot(x,z*1.6);const w=hit>0?Math.sin(d*0.6-hit*9)*Math.exp(-hit*0.6)*Math.exp(-Math.abs(d-hit*14)*0.12)*1.2:0;pos.setY(i,w);}pos.needsUpdate=true;P.wg.computeVertexNormals();
  P.spray.pts.visible=hit>0&&hit<2;if(hit>0){for(let i=0;i<700;i++){const a=hash(i,1,1)*6.28,v=10+hash(i,2,2)*16,up=14+hash(i,3,3)*18;const t=hit;P.spray.pos.set([Math.cos(a)*(r*0.9+v*t),Math.max(0.2,up*t-9.8*t*t),Math.sin(a)*(r*0.9+v*t)*0.6],i*3);}P.spray.g.attributes.position.needsUpdate=true;P.spray.m.opacity=1-prog(hit,0.8,2);}
  setCam(V(-30+u*2,34-u*1.2,62-u*2),V(0,8,0),{fov:42,far:3000,shake:hit>0&&hit<0.6?0.6:0,t:T});return {sc:P.s};});
// 18. pyramid low angle
shot(37.85,(u,T)=>{const P=PYR;const r=rOf(37);const g=ease(prog(u,0.2,2.2));const R=r*lerp(0.15,1,g);P.B.g.scale.setScalar(R);P.B.g.position.set(120,R-6,40);
  P.M.pose({lShZ:2.4,rShZ:2.4,headY:-0.8});P.M.face({mood:-1,open:1});pressSide(P.M,P.br,V(120,R-6,40),V(R,R,R),Math.atan2(-0.17,0.98),{groundY:-6});P.M.root.updateMatrixWorld(true);HIM=P.M.headG.localToWorld(V(0,0.3,0));
  const k=ease(prog(u,0,4.3));setCam(V(lerp(-80,-20,k),lerp(10,60,k),lerp(650,820,k)),V(20,lerp(80,130,k),0),{fov:44,far:12000,shake:g>0.05&&g<0.9?1.2:0,t:T});return {sc:P.s};});
// 19-20. space: fast-forward then bigger than earth
shot(42.2,(u,T)=>{const S=SPACE;S.earth.rotation.y=T*0.15;
  const g=ease(prog(u,2.1,4.2));const R=lerp(0.05,2.9,g);S.B.g.scale.setScalar(R);S.B.g.position.set(lerp(2.4,3.6,g),lerp(1.6,1.2,g),0.6);S.B.g.rotation.y=T*0.2;S.B.g.visible=u>1.9;if(u>3.0){HIM=S.B.g.position.clone().add(V(-0.82,-0.57,0).multiplyScalar(R));}
  const k=ease(prog(u,0,4.55));setCam(V(lerp(-1.5,1.2,k),lerp(0.5,0.6,k),lerp(9,21,k)),V(lerp(0,1.4,k),lerp(0,0.6,k),0),{fov:40,far:800});return {sc:S.s,bloomS:0.3};});
// 21. tiny thing
shot(46.75,(u,T)=>{const S=STAGE;S.balls.forEach(b=>b.g.visible=false);S.tiny.g.visible=true;const r=rOf(0);S.tiny.g.position.set(0,r,0);S.tiny.g.scale.setScalar(r);S.tiny.g.rotation.y=u*0.4;
  S.spot.position.set(0,2,1);S.spot.target.position.set(0,0,0);
  setCam(V(0,lerp(0.4,0.035,easeOut(u/2.6)),lerp(1.6,0.12,easeOut(u/2.6))),V(0,r,0),{fov:38,near:0.005});return {sc:S.s,focus:lerp(1.6,0.12,easeOut(u/2.6)),aperture:0.01};});
// 22. doubling row
shot(49.4,(u,T)=>{const S=STAGE;S.tiny.g.visible=false;S.spot.position.set(0,6,3);
  S.balls.forEach((b,i)=>{const a=back(prog(u,0.05+i*0.2,0.25+i*0.2));b.g.visible=a>0.01;b.g.scale.setScalar(b.r*Math.max(a,0.001));b.g.rotation.y=u*0.4+i;});
  setCam(V(0,1.9,lerp(17,19,ease(u/1.7))),V(0,1.2,0),{fov:40});return {sc:S.s};});
// 23. end card
shot(51.1,(u,T)=>{bedReset();const b=BED;b.M.root.rotation.y=-0.1+Math.sin(u)*0.05;setPants(b.M,SWEAT);b.B.sync();b.M.btn.visible=false;
  b.M.root.position.y=Math.abs(Math.sin(u*5))*0.04;b.M.pose({rShZ:2.5,rEl:0.4+Math.sin(u*10)*0.35,lShZ:0.15,headZ:Math.sin(u*5)*0.06});b.M.face({mood:1,brow:0.6,blink:blinkAt(u,[1.6])});
  attachBulge(b.M,b.B,rOf(6));
  b.conf.forEach(c=>{c.m.visible=true;c.m.position.set(c.x+Math.sin(u*2+c.w)*0.15,2.5-((u*c.s+c.y)%3),c.z);c.m.rotation.set(u*4+c.w,u*3,c.w);});
  const a=0.25-u*0.12;setCam(V(Math.sin(a)*2.9,1.3,Math.cos(a)*2.9),V(0,1.05,0),{fov:40});return {sc:b.s,focus:2.9,aperture:0.0012};});

// ================== overlay / HUD ==================
const MIN=[[4.7,0,'20 mL'],[9.2,5,'640 mL'],[14.2,8,'5 L'],[19.1,12,'82 L'],[24.1,15,'655 L'],[30.5,20,'21 m³'],[34.4,27,'2,700 m³'],[38.0,37,'2.7 million m³'],[42.3,37,''],[46.75,null,'']];
function hud(T){
  let cur=null;for(const m of MIN)if(T>=m[0])cur=m;if(!cur||cur[1]===null)return;
  let n=cur[1],sub=cur[2];if(T>=42.3&&T<46.75){n=Math.round(lerp(37,86,easeOut(prog(T,42.4,44.3))));sub=T>44.3?'1.5 trillion km³':'';}
  const pop=back(prog(T,cur[0],cur[0]+0.3));const t=`MINUTE ${n}`;
  O.save();O.translate(540,300);O.scale(0.85+0.15*pop,0.85+0.15*pop);O.font='700 74px P';const w=O.measureText(t).width+80;
  O.shadowColor='rgba(0,0,0,0.35)';O.shadowBlur=20;O.fillStyle='#ffe066';O.beginPath();O.roundRect(-w/2,-56,w,112,56);O.fill();O.shadowBlur=0;
  O.fillStyle='#1a1030';O.textAlign='center';O.textBaseline='middle';O.fillText(t,0,4);O.restore();
  if(sub)label(sub,540,410,50,'#ffffff',easeOut(prog(T,cur[0]+0.2,cur[0]+0.5)));
  {const f=clamp(Math.log2(1+n)/Math.log2(87));const x0=190,x1=890,y=1610;O.save();O.globalAlpha=0.95;
   O.fillStyle='rgba(0,0,0,0.45)';O.beginPath();O.roundRect(x0-6,y-17,x1-x0+12,34,17);O.fill();
   const gr=O.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,'#7cf2a1');gr.addColorStop(0.5,'#ffe066');gr.addColorStop(1,'#ff4d4d');
   O.fillStyle=gr;O.beginPath();O.roundRect(x0,y-11,Math.max(22,(x1-x0)*f),22,11);O.fill();
   O.fillStyle='#fff';O.beginPath();O.arc(x0+Math.max(11,(x1-x0)*f-11),y,15,0,7);O.fill();O.restore();
   label('PLUM',x0+10,y+44,30,'#ffffff',0.9);label('EARTH',x1-12,y+44,30,'#ffffff',0.9);}
}
function fastClock(T){const a=prog(T,42.25,44.3)*(1-prog(T,44.3,44.6));if(a<=0)return;
  O.save();O.globalAlpha=a;O.translate(540,820);O.fillStyle='rgba(255,255,255,0.92)';O.beginPath();O.arc(0,0,190,0,7);O.fill();O.lineWidth=14;O.strokeStyle='#1a1030';O.stroke();
  for(let i=0;i<12;i++){const an=i/12*6.283;O.beginPath();O.moveTo(Math.sin(an)*150,-Math.cos(an)*150);O.lineTo(Math.sin(an)*172,-Math.cos(an)*172);O.lineWidth=8;O.stroke();}
  const sp=(T-42.25)*40;O.lineCap='round';O.lineWidth=16;O.beginPath();O.moveTo(0,0);O.lineTo(Math.sin(sp/12)*90,-Math.cos(sp/12)*90);O.stroke();O.lineWidth=9;O.strokeStyle='#ff4d6d';O.beginPath();O.moveTo(0,0);O.lineTo(Math.sin(sp)*140,-Math.cos(sp)*140);O.stroke();
  O.fillStyle='#1a1030';O.beginPath();O.arc(0,0,14,0,7);O.fill();O.restore();
  label('FAST FORWARD ▶▶',540,1080,52,'#ffffff',a);}
const KEYW=new Set(['PLUM','GRAPEFRUIT','JEANS','YOU','FRIDGE','HEART','BEDROOM','OLYMPIC','POOL','PYRAMID','EARTH']);let CH=[];fetch('/example_lefty/chunks_v4.json').then(r=>r.json()).then(j=>CH=j);
function capText(txt,x,y,size,fill){O.font=`700 ${size}px P`;O.lineJoin='round';O.lineWidth=size*0.17;O.strokeStyle='#000';O.strokeText(txt,x,y);O.fillStyle=fill;O.fillText(txt,x,y);}
function captions(T){
  let ci=-1;for(let i=0;i<CH.length;i++){const st=CH[i][0][1];const en=i+1<CH.length?Math.min(CH[i+1][0][1],CH[i][CH[i].length-1][2]+0.8):CH[i][CH[i].length-1][2]+1.0;if(T>=st-0.05&&T<en){ci=i;break;}}
  if(ci<0)return;const ch=CH[ci];const words=ch.map(w=>w[0].toUpperCase());
  let size=100;O.font=`700 ${size}px P`;let sp=O.measureText(' ').width;
  const KS=w=>KEYW.has(w.replace(/[^A-Z0-9]/g,''))?1.15:1;
  let tot=words.reduce((a,w)=>a+O.measureText(w).width*KS(w),0)+sp*(words.length-1);
  if(tot>960){size=Math.floor(size*960/tot);O.font=`700 ${size}px P`;sp=O.measureText(' ').width;tot=words.reduce((a,w)=>a+O.measureText(w).width*KS(w),0)+sp*(words.length-1);}
  const k=Math.min(1,(T-ch[0][1]+0.05)/0.12);const sc=0.8+0.2*back(Math.max(0,k));
  O.save();O.translate(540,1470);O.scale(sc,sc);O.textAlign='left';O.textBaseline='middle';let x=-tot/2;
  words.forEach((w,j)=>{const active=T>=ch[j][1]-0.03&&(j==words.length-1||T<ch[j+1][1]-0.03);const key=KEYW.has(w.replace(/[^A-Z0-9]/g,''));
    const ww=O.measureText(w).width;
    if(key){const kp=back(prog(T,ch[j][1]-0.03,ch[j][1]+0.2));O.save();O.translate(x+ww*1.15/2,0);O.rotate(-0.04);O.scale(0.6+0.55*kp,0.6+0.55*kp);capText(w,-ww/2,0,size,'#ff4d4d');O.restore();O.font=`700 ${size}px P`;x+=ww*1.15+sp;}
    else{capText(w,x,0,size,active?'#ffe066':'#ffffff');O.font=`700 ${size}px P`;x+=ww+sp;}});
  O.restore();
}
function hook(T){const a=1-prog(T,4.3,4.6);if(a<=0)return;O.save();O.globalAlpha=a;O.textAlign='center';O.textBaseline='middle';O.lineJoin='round';
  O.font='700 50px P';O.lineWidth=10;O.strokeStyle='rgba(0,0,0,0.75)';O.strokeText('WHAT IF YOUR LEFT TESTICLE',540,250);O.fillStyle='#ffffff';O.fillText('WHAT IF YOUR LEFT TESTICLE',540,250);
  O.font='700 84px P';O.lineWidth=14;O.strokeText('DOUBLED EVERY MINUTE?',540,335);O.fillStyle='#ffe066';O.fillText('DOUBLED EVERY MINUTE?',540,335);O.restore();}

function overlays(T,Tn){
  if(HIM&&T>=34.6){const p=proj(HIM);const a=1;const bob=Math.sin(T*8)*10;O.save();O.globalAlpha=a;O.translate(p[0],p[1]-60+bob);O.fillStyle='#ff6b8b';O.beginPath();O.moveTo(-26,-40);O.lineTo(26,-40);O.lineTo(0,0);O.fill();O.restore();label('HIM',p[0],p[1]-140+bob,64,'#ff6b8b',a);}
  // shot-specific overlays
  if(T>=1.75&&T<4.6){popLabel('×2',760,880,120,'#ffe066',2.5,T,0.8);popLabel('×2',780,880,140,'#ffe066',3.6,T,0.7);}
  if(T>=11.55&&T<14.1){const u7=T-11.55;if(u7>0.75&&u7<1.25){O.save();O.globalAlpha=1-prog(u7,1.05,1.25);O.strokeStyle='rgba(255,255,255,0.9)';O.lineWidth=5;O.translate(560,900);for(let k=0;k<9;k++){O.beginPath();O.moveTo(0,0);let x=0,y=0;const an=k/9*6.283;for(let s=0;s<5;s++){x+=Math.cos(an+hash(k,s,1)-0.5)*70;y+=Math.sin(an+hash(k,s,2)-0.5)*70;O.lineTo(x,y);}O.stroke();}O.restore();}
    popLabel('JEANS ✕',540,700,90,'#ff5a5a',12.7,T,1.2);}
  if(T>=20.2&&T<21.8){popLabel('≈ YOUR WEIGHT',540,700,76,'#ffffff',20.5,T,9);}
  if(T>=26.55&&T<30.4)label('♥ '+Math.round(lerp(72,190,prog(T,26.6,29))) +' BPM',540,700,58,'#ff5a6e',easeOut(prog(T,26.8,27.1)));
  fastClock(T);
  if(T>=49.4&&T<51.1){for(let k=1;k<7;k++){const b=STAGE.balls[k];const p=proj(V(b.x,b.r*2+0.25,0));popLabel('×2',p[0],p[1],44,'#ffe066',49.45+k*0.2,T,9);}popLabel('DOUBLING',540,640,120,'#ffe066',49.6,T,9);}
  if(T>=51.1){const a=easeOut(prog(T,51.3,51.7));if(a>0){O.save();O.globalAlpha=a;O.font='700 64px P';const t='NAME HIM ↓';const w=O.measureText(t).width+70;O.fillStyle='#ff6b8b';O.beginPath();O.roundRect(540-w/2,1150,w,104,52);O.fill();O.fillStyle='#fff';O.textAlign='center';O.textBaseline='middle';O.fillText(t,540,1204);O.restore();}}
}
const SEGS=[[0.0, 4.2, 0.0], [4.62, 5.62, 4.2], [7.02, 8.32, 5.2], [9.1, 13.5, 6.5], [18.98, 21.7, 10.9], [24.0, 29.92, 13.62], [30.4, 33.88, 19.54], [34.3, 37.46, 23.02], [37.9, 41.76, 26.18], [42.2, 46.3, 30.04]];const DUR=34.74;
function Minv(T){for(let i=SEGS.length-1;i>=0;i--){const [a,b,n]=SEGS[i];if(T>=n)return Math.min(a+(T-n),i==SEGS.length-1?46.7:b);}return T;}
const SPACE_FN=SH.find(x=>x.t0===42.2).fn; // space shot (index of 42.2 shot)
function chunkIndex(T){for(let i=CH.length-1;i>=0;i--)if(T>=CH[i][0][1]-0.05)return i;return -1;}
let lastShot=-1,lastChunk=-1,punch=1;
window.drawFrame=function(T){
  let r,u,i,Told;HIM=null;
  if(T<0.9){u=4.45+T*0.12;Told=42.2+u;r=SPACE_FN(u,Told);i=-1;}
  else{Told=Minv(T);i=0;while(i<SH.length-1&&Told>=SH[i+1].t0)i++;u=Told-SH[i].t0;r=SH[i].fn(u,Told);}
  // punch-in: alternate framing on every caption change inside a shot
  const ci=chunkIndex(T);if(i!==lastShot){punch=1;lastShot=i;lastChunk=ci;}else if(ci!==lastChunk){punch=punch===1?0.88:1;lastChunk=ci;}
  C.camera.fov*=punch;C.camera.updateProjectionMatrix();
  if(!(T>=0.9&&T<1.75))r.focus=null;else r.aperture=Math.min(r.aperture||0.002,0.0015);
  if(r.bloomS)r.bloomS=Math.min(r.bloomS,0.5);
  C.renderShot(r.sc,r);
  O.globalAlpha=1;O.imageSmoothingEnabled=true;O.imageSmoothingQuality='high';O.drawImage(C.renderer.domElement,0,0,W,H);
  const cutAge=T<0.9?T:(i>=0?Told-SH[i].t0:9);
  if(cutAge<0.067){O.fillStyle=`rgba(255,255,255,${0.2*(1-cutAge/0.067)})`;O.fillRect(0,0,W,H);}
  vignette(0.5);
  overlays(Told,T);
  hook(T<0.9?0:Told);if(T>=0.9)hud(Told);captions(T);
};
window.SHOT_TIMES=SH.map(s=>s.t0);
window.ready=document.fonts.load('700 50px P').then(()=>document.fonts.load('400 50px P')).then(()=>new Promise(r=>setTimeout(r,300)));
