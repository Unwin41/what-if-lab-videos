// ===== core: renderer, post, helpers, character, overlay =====
import * as THREE from 'three';
import {EffectComposer} from '/node_modules/three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from '/node_modules/three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from '/node_modules/three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {BokehPass} from '/node_modules/three/examples/jsm/postprocessing/BokehPass.js';
import {OutputPass} from '/node_modules/three/examples/jsm/postprocessing/OutputPass.js';
import {RoomEnvironment} from '/node_modules/three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from '/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
export {THREE,RoundedBoxGeometry};
export const W=1080,H=1920;
export const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
export const SS=1.5;renderer.setSize(W*SS,H*SS,false);renderer.setPixelRatio(1);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=0.85;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
export const camera=new THREE.PerspectiveCamera(40,W/H,0.05,800);
const pmrem=new THREE.PMREMGenerator(renderer);
export const envTex=pmrem.fromScene(new RoomEnvironment(),0.04).texture;

// post-processing
const composer=new EffectComposer(renderer);composer.setSize(W*SS,H*SS);
const renderPass=new RenderPass(new THREE.Scene(),camera);composer.addPass(renderPass);
const bokeh=new BokehPass(new THREE.Scene(),camera,{focus:3,aperture:0.0,maxblur:0.006});composer.addPass(bokeh);
const bloom=new UnrealBloomPass(new THREE.Vector2(W*SS/2,H*SS/2),0.06,0.3,1.0);composer.addPass(bloom);
composer.addPass(new OutputPass());
export function renderShot(scene,{focus=null,aperture=0.0012,maxblur=0.008,bloomS=0.06}={}){
  renderPass.scene=scene;bokeh.scene=scene;
  if(focus===null){bokeh.enabled=false;}else{bokeh.enabled=true;bokeh.uniforms.focus.value=focus;bokeh.uniforms.aperture.value=aperture;bokeh.uniforms.maxblur.value=maxblur;}
  bloom.strength=bloomS;
  camera.updateMatrixWorld(true);composer.render();
}

// helpers
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const prog=(t,a,b)=>clamp((t-a)/(b-a));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const ease=t=>{t=clamp(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
export const easeOut=t=>{t=clamp(t);return 1-Math.pow(1-t,3)};
export const easeIn=t=>{t=clamp(t);return t*t*t};
export const back=t=>{t=clamp(t);const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2)};
export const elastic=t=>{t=clamp(t);if(t===0||t===1)return t;return Math.pow(2,-10*t)*Math.sin((t*10-0.75)*(2*Math.PI)/3)+1;};
export function hash(x,y,z){let h=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return h-Math.floor(h);}
export function vnoise(x,y,z){const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z);const xf=x-xi,yf=y-yi,zf=z-zi;
  const s=t=>t*t*(3-2*t);const u=s(xf),v=s(yf),w=s(zf);let r=0;
  for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++){r+=hash(xi+a,yi+b,zi+c)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w);}return r;}
export function fbm(x,y,z){return vnoise(x,y,z)*0.55+vnoise(x*2.1,y*2.1,z*2.1)*0.3+vnoise(x*4.3,y*4.3,z*4.3)*0.15;}
export function blinkAt(t,times){for(const b of times){const d=Math.abs(t-b);if(d<0.1)return 1-d/0.1;}return 0;}
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const std=(color,o={})=>new THREE.MeshStandardMaterial(Object.assign({color,roughness:0.7,envMapIntensity:0.7},o));
export const fabric=(color,o={})=>new THREE.MeshPhysicalMaterial(Object.assign({color,roughness:0.92,sheen:1,sheenRoughness:0.55,sheenColor:new THREE.Color(color).lerp(new THREE.Color('#ffffff'),0.45),envMapIntensity:0.6},o));
export function mesh(geo,mat,parent,pos,scale){const m=new THREE.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;if(pos)m.position.copy(pos);if(scale!==undefined){if(typeof scale==='number')m.scale.setScalar(scale);else m.scale.copy(scale);}if(parent)parent.add(m);return m;}
export function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
export function newScene(bg){const s=new THREE.Scene();s.environment=envTex;s.environmentIntensity=0.3;if(bg)s.background=new THREE.Color(bg);return s;}
export function keyLight(scene,{color=0xfff1e0,i=2.3,pos=V(-2.5,4.5,3.5),target=V(0,0.8,0),size=3,amb=0.35,sky=0xdfe9ff,ground=0x5a4a40}={}){
  const d=new THREE.DirectionalLight(color,i);d.position.copy(pos);d.target.position.copy(target);scene.add(d);scene.add(d.target);
  d.castShadow=true;d.shadow.mapSize.set(2048,2048);const c=d.shadow.camera;c.left=-size;c.right=size;c.top=size;c.bottom=-size;c.near=0.1;c.far=pos.distanceTo(target)*3;d.shadow.bias=-0.0004;d.shadow.normalBias=0.02;d.shadow.radius=4;
  const h=new THREE.HemisphereLight(sky,ground,amb);scene.add(h);
  const rim=new THREE.DirectionalLight(0xcfe0ff,1.2);rim.position.set(3,2.5,-3);scene.add(rim);
  return {d,h,rim};
}
export function gradientSky(scene,stops,radius=300){
  const tex=canvasTex(16,256,(x)=>{const gr=x.createLinearGradient(0,0,0,256);stops.forEach(([p,col])=>gr.addColorStop(p,col));x.fillStyle=gr;x.fillRect(0,0,16,256);});
  const m=new THREE.Mesh(new THREE.SphereGeometry(radius,32,16),new THREE.MeshBasicMaterial({map:tex,side:THREE.BackSide,fog:false,depthWrite:false}));m.renderOrder=-1;scene.add(m);return m;
}
export function addStars(scene,n=1800,size=1.1,rmin=150){
  const pos=new Float32Array(n*3),col=new Float32Array(n*3);
  for(let i=0;i<n;i++){const u=hash(i,1,2)*2-1,th=hash(i,3,4)*6.283,r=rmin+hash(i,5,6)*60,s=Math.sqrt(1-u*u);
    pos.set([Math.cos(th)*s*r,u*r,Math.sin(th)*s*r],i*3);const b=0.6+hash(i,7,8)*0.4;col.set([b,b,b],i*3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const mat=new THREE.PointsMaterial({size:size*(rmin/120),vertexColors:true,sizeAttenuation:true,transparent:true,opacity:0.95,fog:false});
  scene.add(new THREE.Points(g,mat));return mat;
}
export function setCam(pos,look,{fov=40,near=0.02,far=800,roll=0,shake=0,t=0}={}){
  camera.fov=fov;camera.near=near;camera.far=far;camera.updateProjectionMatrix();
  const sx=shake*(vnoise(t*18,1,2)-0.5),sy=shake*(vnoise(t*18,7,3)-0.5);
  camera.position.copy(pos);camera.lookAt(look);
  if(shake){camera.position.x+=sx;camera.position.y+=sy;}
  if(roll)camera.rotateZ(roll);
}
export function proj(v){camera.updateMatrixWorld(true);const p=v.clone().project(camera);return [(p.x+1)/2*W,(1-p.y)/2*H];}

// ===== the man =====
export const SKIN=0xf0bd98,JEANS=0x2d5a96,SWEAT=0x9ba1ab,SHIRT=0x2fb5a5,HAIR=0x3a2618;
const black=std(0x16161f,{roughness:0.3});
const white=std(0xffffff,{roughness:0.25});
export function makeMan(scene,{shirt=SHIRT,pants=JEANS,hair=HAIR,skin=SKIN,shoe=0xf4f4f4}={}){
  const skinM=new THREE.MeshPhysicalMaterial({color:skin,roughness:0.5,sheen:0.4,sheenColor:new THREE.Color('#ff9f8a'),envMapIntensity:0.5});
  const shirtM=fabric(shirt),pantsM=fabric(pants),hairM=std(hair,{roughness:0.6}),shoeM=std(shoe,{roughness:0.45}),soleM=std(0x333333);
  const root=new THREE.Group();scene.add(root);
  const hips=new THREE.Group();hips.position.y=0.95;root.add(hips);
  // pelvis / pants top
  const pel=mesh(new THREE.SphereGeometry(0.19,28,18),pantsM,hips,V(0,-0.02,0));pel.scale.set(1.0,0.7,0.78);
  mesh(new THREE.CylinderGeometry(0.188,0.19,0.1,28),pantsM,hips,V(0,0.05,0)).scale.z=0.8;
  const belt=mesh(new THREE.TorusGeometry(0.19,0.012,6,32),std(0x3a2a20),hips,V(0,0.095,0));belt.rotation.x=Math.PI/2;belt.scale.y=0.8;
  const btn=mesh(new THREE.CylinderGeometry(0.014,0.014,0.01,12),std(0xd4a017,{metalness:0.8,roughness:0.3}),hips,V(0,0.06,0.155));btn.rotation.x=Math.PI/2;
  // legs
  const legs=[];
  for(const s of[-1,1]){
    const hip=new THREE.Group();hip.position.set(s*0.095,-0.02,0);hips.add(hip);
    mesh(new THREE.CapsuleGeometry(0.088,0.38,6,16),pantsM,hip,V(0,-0.24,0));
    const knee=new THREE.Group();knee.position.y=-0.44;hip.add(knee);
    mesh(new THREE.CapsuleGeometry(0.072,0.34,6,14),pantsM,knee,V(0,-0.2,0));
    const foot=new THREE.Group();foot.position.y=-0.43;knee.add(foot);
    mesh(new RoundedBoxGeometry(0.115,0.085,0.27,3,0.035),shoeM,foot,V(0,-0.035,0.045));
    mesh(new RoundedBoxGeometry(0.12,0.025,0.28,2,0.01),soleM,foot,V(0,-0.075,0.045));
    legs.push({hip,knee,foot});
  }
  // torso
  const spine=new THREE.Group();spine.position.y=0.07;hips.add(spine);
  const prof=[[0.0,0.0],[0.185,0.0],[0.19,0.12],[0.205,0.3],[0.215,0.44],[0.17,0.52],[0.07,0.56],[0.0,0.56]].map(p=>new THREE.Vector2(p[0],p[1]));
  const torso=mesh(new THREE.LatheGeometry(prof,32),shirtM,spine);torso.scale.z=0.74;
  // neck + head
  mesh(new THREE.CylinderGeometry(0.052,0.058,0.12,16),skinM,spine,V(0,0.6,0));
  const headG=new THREE.Group();headG.position.set(0,0.74,0);spine.add(headG);
  const skull=mesh(new THREE.SphereGeometry(0.125,36,24),skinM,headG);skull.scale.set(0.88,1.08,0.98);
  mesh(new THREE.SphereGeometry(0.075,20,14),skinM,headG,V(0,-0.06,0.015)).scale.set(1.05,0.75,0.95);
  const nose=mesh(new THREE.SphereGeometry(0.017,14,10),skinM,headG,V(0,-0.012,0.125));nose.scale.set(0.9,1.1,1.2);
  for(const s of[-1,1]){const e=mesh(new THREE.SphereGeometry(0.028,12,10),skinM,headG,V(s*0.118,0,0));e.scale.set(0.5,1,0.8);}
  // hair
  const cap=mesh(new THREE.SphereGeometry(0.131,30,16,0,Math.PI*2,0,Math.PI*0.5),hairM,headG,V(0,0.03,-0.012));cap.scale.set(0.92,1.06,1.02);cap.rotation.x=-0.42;
  for(let i=0;i<9;i++){const a=i/9*Math.PI*2;const c=mesh(new THREE.IcosahedronGeometry(0.045,1),hairM,headG,V(Math.cos(a)*0.06,0.115+hash(i,1,1)*0.02,Math.sin(a)*0.06-0.01));c.scale.set(1,0.6,1);}
  mesh(new THREE.IcosahedronGeometry(0.05,1),hairM,headG,V(0.02,0.125,0.06)).scale.set(1.4,0.55,0.7);
  // face
  const eyes=[];for(const s of[-1,1]){const g=new THREE.Group();g.position.set(s*0.04,0.022,0.108);headG.add(g);
    const ew=mesh(new THREE.SphereGeometry(0.021,20,14),white,g);ew.scale.z=0.5;const p=mesh(new THREE.SphereGeometry(0.0115,14,10),black,g,V(0,0,0.0075));p.scale.z=0.5;
    const hl=mesh(new THREE.SphereGeometry(0.0032,8,6),new THREE.MeshBasicMaterial({color:0xffffff}),g,V(0.004,0.004,0.014));
    const lid=mesh(new THREE.SphereGeometry(0.023,18,10,0,Math.PI*2,0,Math.PI/2),skinM,g,V(0,0,0.001));lid.scale.z=0.55;
    const brow=mesh(new THREE.CapsuleGeometry(0.0055,0.03,3,6),hairM,headG,V(s*0.041,0.055,0.113));brow.rotation.z=Math.PI/2;
    eyes.push({g,ew,p,hl,lid,brow,s});}
  const mouthM=std(0x5a1f22,{roughness:0.5});const mouthLine=mesh(new THREE.BufferGeometry(),mouthM,headG);
  const mouthO=mesh(new THREE.SphereGeometry(0.015,16,10),mouthM,headG,V(0,-0.06,0.118));mouthO.scale.z=0.35;
  // arms
  const arms=[];
  for(const s of[-1,1]){
    const sh=new THREE.Group();sh.position.set(s*0.225,0.48,0);spine.add(sh);
    mesh(new THREE.SphereGeometry(0.07,16,12),shirtM,sh);
    mesh(new THREE.CylinderGeometry(0.068,0.062,0.15,16),shirtM,sh,V(0,-0.08,0));
    mesh(new THREE.CapsuleGeometry(0.05,0.2,6,12),skinM,sh,V(0,-0.17,0));
    const el=new THREE.Group();el.position.y=-0.29;sh.add(el);
    mesh(new THREE.CapsuleGeometry(0.044,0.2,6,12),skinM,el,V(0,-0.13,0));
    const hand=new THREE.Group();hand.position.y=-0.27;el.add(hand);
    mesh(new THREE.SphereGeometry(0.048,16,12),skinM,hand,V(0,-0.025,0)).scale.set(0.75,1.05,0.5);
    const th=mesh(new THREE.CapsuleGeometry(0.014,0.03,3,6),skinM,hand,V(-s*0.03,-0.01,0.02));th.rotation.z=s*0.6;
    arms.push({sh,el,hand});
  }
  const M={root,hips,spine,headG,legs,arms,eyes,mouthLine,mouthO,pantsM,shirtM,btn,_mood:null};
  M.pose=(p={})=>{
    const g=(k,d=0)=>p[k]??d;
    legs.forEach((L,i)=>{const s=i?'r':'l';L.hip.rotation.set(g(s+'HipX'),0,g(s+'HipZ',0));L.knee.rotation.x=g(s+'Knee');L.foot.rotation.x=g(s+'Foot');});
    arms.forEach((A,i)=>{const s=i?'r':'l';const side=i?1:-1;A.sh.rotation.set(g(s+'ShX'),g(s+'ShY'),side*g(s+'ShZ',0.08));A.el.rotation.set(-g(s+'El',0.15),0,0);});
    spine.rotation.set(g('spineX'),g('spineY'),g('spineZ'));headG.rotation.set(g('headX'),g('headY'),g('headZ'));
    hips.position.y=0.95+g('hipY');hips.rotation.set(g('hipsX'),g('hipsY'),g('hipsZ'));
  };
  M.face=({look=0,lookY=0,mood=1,blink=0,brow=0,open=0,squint=0}={})=>{
    for(const e of eyes){e.p.position.x=look*0.008;e.p.position.y=lookY*0.007;e.hl.position.x=0.005+look*0.008;e.hl.position.y=0.005+lookY*0.007;
      const lidA=clamp(Math.max(blink,squint*0.45));e.lid.visible=lidA>0.02;e.lid.rotation.x=lerp(-1.45,1.35,lidA);
      e.brow.position.y=0.055+Math.max(brow,0)*0.014;e.brow.rotation.z=Math.PI/2+e.s*(brow<0?brow*0.45:0)+e.s*(mood<-0.2&&brow>=0?-0.3:0);}
    const m=Math.round(mood*10)/10;mouthO.visible=open>0.3;mouthO.scale.set(1,lerp(0.6,1.4,open),0.35);mouthLine.visible=open<=0.3;
    if(M._mood!==m){M._mood=m;const pts=[];for(let i=0;i<=12;i++){const t=i/12*2-1;pts.push(V(t*0.035,-0.058+m*0.014*(t*t)-m*0.008,0.12-Math.abs(t)*0.012));}
      mouthLine.geometry.dispose();mouthLine.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),20,0.0045,6,false);}
  };
  M.pose();M.face();
  return M;
}
// procedural walk
export function walkPose(t,{amp=0.45,speed=7,waddle=0}={}){
  const a=Math.sin(t*speed),b=Math.sin(t*speed+Math.PI);
  return {lHipX:a*amp,rHipX:b*amp,lKnee:Math.max(0,-Math.cos(t*speed))*amp*1.3,rKnee:Math.max(0,Math.cos(t*speed))*amp*1.3,
    lShX:b*amp*0.8,rShX:a*amp*0.8,lEl:0.35,rEl:0.35,hipY:-Math.abs(Math.cos(t*speed))*0.02,hipsZ:Math.sin(t*speed)*waddle,spineZ:-Math.sin(t*speed)*waddle*0.6,lHipZ:-waddle*1.5,rHipZ:waddle*0.2};
}
// ===== the bulge (fabric ball) =====
export function makeBulge(scene,mat){
  const g=new THREE.Group();scene.add(g);
  const b=mesh(new THREE.SphereGeometry(1,64,40),mat,g);
  const seamM=std(0x000000,{roughness:1});seamM.color.copy(mat.color).multiplyScalar(0.7);
  const s1=mesh(new THREE.TorusGeometry(1.0,0.008,6,96),seamM,g);s1.rotation.y=Math.PI/2+0.2;
  return {g,b,seamM,sync(){seamM.color.copy(mat.color).multiplyScalar(0.7);}};
}
// attach bulge to man's left front (man's local +x)
export function attachBulge(M,B,r,{squash=1}={}){
  M.root.updateMatrixWorld(true);
  const p=M.hips.localToWorld(V(0.06+r*0.12,-0.07-r*0.28,0.11+r*0.78));
  B.g.position.copy(p);B.g.scale.set(r,r*squash,r);B.g.quaternion.copy(M.root.quaternion);
}
export const rOf=m=>Math.cbrt(3*20e-6*Math.pow(2,m)/(4*Math.PI));

// ===== room =====
export function makeBedroom(scene,{wall=0xcfdcea,floor=0xc48f5c,w=4,d=4,h=2.6,open=true}={}){
  const g=new THREE.Group();scene.add(g);
  const fl=mesh(new THREE.PlaneGeometry(w,d),std(floor,{roughness:0.75}),g);fl.rotation.x=-Math.PI/2;
  for(let i=0;i<16;i++){const b=mesh(new THREE.PlaneGeometry(w,0.006),std(0x8a5f3a),g,V(0,0.001,-d/2+i*d/16));b.rotation.x=-Math.PI/2;b.castShadow=false;}
  const wm=std(wall,{roughness:0.95});
  mesh(new THREE.PlaneGeometry(w,h),wm,g,V(0,h/2,-d/2));
  const lw=mesh(new THREE.PlaneGeometry(d,h),wm,g,V(-w/2,h/2,0));lw.rotation.y=Math.PI/2;
  const rw=mesh(new THREE.PlaneGeometry(d,h),wm,g,V(w/2,h/2,0));rw.rotation.y=-Math.PI/2;
  mesh(new THREE.BoxGeometry(w,0.08,0.02),std(0xffffff),g,V(0,0.04,-d/2+0.01));
  const ceil=mesh(new THREE.PlaneGeometry(w,d),std(0xf4f4f4),g,V(0,h,0));ceil.rotation.x=Math.PI/2;ceil.castShadow=false;
  // window
  const win=new THREE.Group();g.add(win);win.position.set(0.7,1.5,-d/2+0.02);
  mesh(new THREE.PlaneGeometry(0.9,0.8),new THREE.MeshBasicMaterial({color:0xbfe6ff}),win);
  mesh(new THREE.BoxGeometry(0.98,0.05,0.04),std(0xffffff),win,V(0,0.42,0));mesh(new THREE.BoxGeometry(0.98,0.05,0.04),std(0xffffff),win,V(0,-0.42,0));
  mesh(new THREE.BoxGeometry(0.05,0.88,0.04),std(0xffffff),win,V(-0.47,0,0));mesh(new THREE.BoxGeometry(0.05,0.88,0.04),std(0xffffff),win,V(0.47,0,0));mesh(new THREE.BoxGeometry(0.03,0.8,0.03),std(0xffffff),win);
  // poster
  const pt=canvasTex(256,360,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#ff7a59');gr.addColorStop(1,'#7a2e8e');x.fillStyle=gr;x.fillRect(0,0,w,h);x.fillStyle='#ffe066';x.beginPath();x.arc(w/2,h*0.42,70,0,7);x.fill();x.fillStyle='#1a1030';x.fillRect(0,h*0.62,w,h*0.38);});
  mesh(new THREE.PlaneGeometry(0.5,0.7),new THREE.MeshStandardMaterial({map:pt,roughness:0.8}),g,V(-1.0,1.55,-d/2+0.02));
  // bed
  const bed=new THREE.Group();g.add(bed);bed.position.set(-1.25,0,-0.9);
  mesh(new RoundedBoxGeometry(1.2,0.3,2.0,2,0.03),std(0x8a6240),bed,V(0,0.15,0));
  mesh(new RoundedBoxGeometry(1.15,0.18,1.95,3,0.06),fabric(0xf4f1ea),bed,V(0,0.39,0));
  mesh(new RoundedBoxGeometry(1.16,0.2,1.2,3,0.08),fabric(0x5b8def),bed,V(0,0.42,0.35));
  mesh(new RoundedBoxGeometry(0.7,0.14,0.35,3,0.06),fabric(0xffffff),bed,V(0,0.54,-0.75));
  mesh(new RoundedBoxGeometry(1.3,0.7,0.08,2,0.03),std(0x8a6240),bed,V(0,0.45,-1.0));
  // plant + rug + lamp
  const plant=new THREE.Group();g.add(plant);plant.position.set(1.6,0,-1.5);
  mesh(new THREE.CylinderGeometry(0.15,0.12,0.3,16),std(0xd9744a),plant,V(0,0.15,0));
  for(let i=0;i<7;i++){const l=mesh(new THREE.SphereGeometry(0.12,10,8),std(0x3f9b58),plant,V(Math.cos(i)*0.12,0.42+hash(i,2,2)*0.25,Math.sin(i)*0.12));l.scale.set(0.6,1.4,0.6);l.rotation.z=Math.cos(i)*0.5;}
  const rug=mesh(new THREE.CircleGeometry(1.0,40),fabric(0xe3b7c6),g,V(0.3,0.004,0.4));rug.rotation.x=-Math.PI/2;
  const lamp=new THREE.Group();g.add(lamp);lamp.position.set(-0.4,0,-1.6);
  mesh(new THREE.CylinderGeometry(0.15,0.15,0.03,16),std(0x333333),lamp,V(0,0.015,0));mesh(new THREE.CylinderGeometry(0.015,0.015,1.4,8),std(0x333333),lamp,V(0,0.7,0));
  mesh(new THREE.CylinderGeometry(0.12,0.2,0.25,20,1,true),std(0xfff0c8,{side:THREE.DoubleSide,emissive:0xffd99a,emissiveIntensity:0.6}),lamp,V(0,1.45,0));
  return {g,bed,lamp,plant};
}

// ===== overlay (2D) =====
export const out=document.getElementById('out');export const O=out.getContext('2d');
export function label(txt,x,y,size,col,a=1,weight=700,stroke=0.18){if(a<=0)return;O.save();O.globalAlpha*=a;O.font=`${weight} ${size}px P`;O.textAlign='center';O.textBaseline='middle';O.lineJoin='round';O.lineWidth=size*stroke;O.strokeStyle='rgba(0,0,0,0.8)';O.strokeText(txt,x,y);O.fillStyle=col;O.fillText(txt,x,y);O.restore();}
export function popLabel(txt,x,y,size,col,t0,t,dur=99){const a=prog(t,t0,t0+0.12)*(1-prog(t,t0+dur,t0+dur+0.2));if(a<=0)return;const s=back(prog(t,t0,t0+0.3));O.save();O.translate(x,y);O.scale(s,s);label(txt,0,0,size,col,a);O.restore();}
export function vignette(k=0.55){const g=O.createRadialGradient(W/2,H/2,H*0.25,W/2,H/2,H*0.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${k})`);O.fillStyle=g;O.fillRect(0,0,W,H);}
const grainC=document.createElement('canvas');grainC.width=270;grainC.height=480;const GC=grainC.getContext('2d');
export function grain(t,a=0.06){const id=GC.createImageData(270,480);const d=id.data;let s=Math.floor(t*30)*9973+1;for(let i=0;i<d.length;i+=4){s=(s*16807)%2147483647;const v=(s&255);d[i]=d[i+1]=d[i+2]=v;d[i+3]=255;}GC.putImageData(id,0,0);
  O.save();O.globalAlpha=a;O.globalCompositeOperation='overlay';O.imageSmoothingEnabled=false;O.drawImage(grainC,0,0,W,H);O.restore();}
