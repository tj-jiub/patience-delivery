// 사람 하나. 뼈마다 "어느 쪽을 향하는가"만 정해 주면 자세가 나온다. 게임 규칙은 모른다.
import * as THREE from 'three';
import{GLTFLoader}from'three/addons/loaders/GLTFLoader.js';
import{clone}from'three/addons/utils/SkeletonUtils.js';
import{V,Q,cl,damp,ease,qx,qy,qz,lerp,DIR}from'./util.js';
import META from'./humans.json';import{glowEdge}from'./gfx.js';
const loader=new GLTFLoader(),cache={};
// 투과 유리는 화면에 들어올 때마다 장면 전체를 한 번 더 그린다. 반투명 유리로 바꾼다
const glass=g=>{g.scene.traverse(o=>{for(const m of[].concat(o.material||[]))if(m.transmission>0){m.transmission=0;m.transmissionMap=null;m.thickness=0;m.transparent=true;m.opacity=.42;m.depthWrite=false}});return g};
export const loadGLB=n=>cache[n]??=loader.loadAsync(`${DIR}models/${n}.glb`).then(glass);
const DIRS={ual:['upperarm_l','lowerarm_l'],lal:['lowerarm_l','hand_l'],uar:['upperarm_r','lowerarm_r'],lar:['lowerarm_r','hand_r'],thl:['thigh_l','calf_l'],cal:['calf_l','foot_l'],thr:['thigh_r','calf_r'],car:['calf_r','foot_r'],ftl:['foot_l','ball_l'],ftr:['foot_r','ball_r']};
const ARM=new Set(['ual','lal','uar','lar']), FING=['thumb','index','middle','ring','pinky'];
export const POSE={
 stand:()=>({pel:Q(),sp:qx(.04),y:null,ual:V(.16,-1,.02),lal:V(.1,-1,.22),uar:V(-.16,-1,.02),lar:V(-.1,-1,.22),thl:V(.06,-1,.02),cal:V(.02,-1,-.04),thr:V(-.06,-1,.02),car:V(-.02,-1,-.04),ftl:V(.15,-.35,1),ftr:V(-.15,-.35,1),curl:.45}),
 lie:()=>({pel:qx(-Math.PI/2),sp:qx(.1),y:0,ual:V(.55,-.12,.8),lal:V(.1,.1,1),uar:V(-.75,-.1,.55),lar:V(-.35,.12,.95),thl:V(.2,.03,1),cal:V(.05,-.06,1),thr:V(-.24,.1,1),car:V(-.02,-.16,1),ftl:V(.35,.85,.4),ftr:V(-.4,.85,.4),curl:.35}),
 situp:()=>({pel:qx(-.25),sp:qx(.35),y:0,ual:V(.35,-1,-.3),lal:V(.1,-1,.1),uar:V(-.35,-1,-.3),lar:V(-.1,-1,.1),thl:V(.16,.12,1),cal:V(.05,-.2,1),thr:V(-.16,.12,1),car:V(-.05,-.2,1),ftl:V(.2,.8,.5),ftr:V(-.2,.8,.5),curl:.2}),
};
export function walkPose(ph,k,hunch=0){ // k: 0 걷기, 1 뛰기
 const s=Math.sin(ph),c=Math.cos(ph),a=lerp(.42,.8,k),p=POSE.stand();
 const leg=(s,c)=>{const th=s*a+.06+k*.16,kn=Math.max(0,c)*lerp(.75,1.6,k)+.08+k*.12;return[V(0,-Math.cos(th),Math.sin(th)),V(0,-Math.cos(th-kn),Math.sin(th-kn)),V(0,-.3-Math.max(0,-s)*.3,1)]};
 const[l,lc,lf]=leg(s,c),[r,rc,rf]=leg(-s,-c);p.thl=l.add(V(.05));p.cal=lc;p.ftl=lf.add(V(.12));p.thr=r.add(V(-.05));p.car=rc;p.ftr=rf.add(V(-.12));
 const arm=(s,x)=>{const u=s*lerp(.35,.75,k)-.03,e=lerp(.25,1.45,k);return[V(x*.16,-Math.cos(u),Math.sin(u)),V(x*.02,-Math.cos(u+e),Math.sin(u+e))]};[p.ual,p.lal]=arm(-s,1);[p.uar,p.lar]=arm(s,-1);
 p.sp=qx(.05+k*.2+hunch).multiply(qy(-s*.12));p.pel=qy(s*.1).multiply(qz(c*.03));p.curl=.5+k*.5;return p}
export async function preload(names){await Promise.all(names.map(loadGLB))}
const t1=V(),t2=V(),q1=Q();
// 검은 머리 그림을 흰머리로 바꾼다. 투명한 곳은 그대로 둔다
const gm=new Map;function gray(t){if(!t?.image)return t;if(gm.has(t))return gm.get(t);const c=document.createElement('canvas'),w=c.width=t.image.width,h=c.height=t.image.height,x=c.getContext('2d');x.drawImage(t.image,0,0);const d=x.getImageData(0,0,w,h),a=d.data;for(let i=0;i<a.length;i+=4){const v=Math.min(235,120+(a[i]+a[i+1]+a[i+2])*.55);a[i]=v;a[i+1]=v*.985;a[i+2]=v*.96}x.putImageData(d,0,0);const n=t.clone();n.source=new THREE.Source(c);n.needsUpdate=true;gm.set(t,n);return n}
// 머리카락과 눈썹 끝을 톱니 없이 옅어지게 한다. 투명 그리기 대신 계단 현상 줄이기의 점 수로 나눠서 그리는 순서에 영향을 받지 않는다
const soft=m=>{m.alphaToCoverage=true;m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>','diffuseColor.a=smoothstep(.08,.72,diffuseColor.a);if(diffuseColor.a<.1)discard;')}};
export class Human{
 constructor(gltf,key){this.key=key;this.meta=META[key];this.root=new THREE.Group();this.root.updateMatrixWorld=function(f){if(this.visible||f)THREE.Object3D.prototype.updateMatrixWorld.call(this,f)};this.fig=clone(gltf.scene);this.root.add(this.fig);this.b={};this.mats=[];
  this.fig.traverse(o=>{if(o.isBone)this.b[o.name]=o;if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;const m=o.material=o.material.clone();this.mats.push(m);if(m.transparent||m.alphaTest){m.transparent=false;m.alphaTest=.42;soft(m);m.side=2;m.depthWrite=true}
    if(/skin/.test(m.name))m.roughness=.5;glowEdge(m,/skin/.test(m.name)?'SKIN':'CLOTH');if(/hair|brow/.test(m.name)&&key=='granny')m.map=gray(m.map);if(o.morphTargetDictionary?.blink!==undefined)this.face=o}});
  this.root.updateMatrixWorld(true);this.bones=[];this.fig.traverse(o=>{if(o.isBone){o.userData.r={q:o.getWorldQuaternion(Q()),l:o.quaternion.clone(),w:Q()};this.bones.push(o)}});
  const wp=n=>this.b[n].getWorldPosition(V());this.rest={};for(const[k,[a,b]]of Object.entries(DIRS))if(this.b[b])this.rest[k]=wp(b).sub(wp(a)).normalize();this.dirOf=Object.fromEntries(Object.entries(DIRS).map(([k,v])=>[v[0],k]));
  this.pelRest=wp('pelvis');this.footRest=Math.min(wp('foot_l').y,wp('foot_r').y);this.len={u:wp('upperarm_r').distanceTo(wp('lowerarm_r')),l:wp('lowerarm_r').distanceTo(wp('hand_r'))};
  this.fing=[];for(const s of['l','r'])for(const f of FING)for(let i=1;i<4;i++){const o=this.b[`${f}_0${i}_${s}`],c=this.b[`${f}_0${i+1}_${s}`]||null;if(!o)continue;const d=c?wp(c.name).sub(wp(o.name)).normalize():this.fing.at(-1).d;this.fing.push({o,d,ax:d.clone().cross(f=='thumb'?V(s=='l'?-.6:.6,-.4,0):V(0,-1,0)).normalize(),k:f=='thumb'?.4:1});}
  // 손바닥 쪽으로 굽게 축을 다시 잡는다
  for(const s of['l','r']){const p=n=>wp(`${n}_${s}`),ac=p('pinky_01').sub(p('index_01')).normalize(),dir=p('middle_01').sub(p('hand')).normalize(),n=dir.clone().cross(ac).normalize();if(n.dot(p('thumb_03').sub(p('index_01')))<0)n.negate();(this.palm??={})[s]={d:dir.clone(),n:n.clone()};for(const f of this.fing)if(f.o.name.endsWith('_'+s)){const th=/thumb/.test(f.o.name);f.ax=f.d.clone().cross(th?n.clone().multiplyScalar(.5).add(ac):n).normalize();f.k=th?(/01/.test(f.o.name)?.25:.6):1}}
  this.fm=new Map(this.fing.map(f=>[f.o,f]));
  const inv=new THREE.Matrix4();this.zones=this.meta.zones.map(z=>{const o=this.b[z.bone];inv.copy(o.matrixWorld).invert();return{...z,o,lp:V(...z.p).applyMatrix4(inv),ln:V(...z.n).transformDirection(inv),pos:V(),nor:V(),bites:0}});
  this.caps=[];const seg=(a,b,r)=>this.b[a]&&this.b[b]&&this.caps.push({a:this.b[a],b:this.b[b],r,A:V(),B:V()});const R=this.meta.rad;for(const s of['l','r']){seg('upperarm_'+s,'lowerarm_'+s,R['upperarm_'+s]||.05);seg('lowerarm_'+s,'hand_'+s,(R['lowerarm_'+s]||.045)*.9);seg('thigh_'+s,'calf_'+s,.085);seg('calf_'+s,'foot_'+s,.055)}seg('pelvis','spine_02',.15);seg('spine_02','spine_03',.15);
  this.pose=POSE.stand();this.pose.y=this.pelRest.y;this.look=null;this.headQ=Q();this.expr={blink:0,wide:0,open:0,angry:0};this.ex={...this.expr};this.t=Math.random()*9;this.reach=0;this.hand=V();this.offs=V();this.update(0)}
 // 목표 자세로 부드럽게. rate가 클수록 빠르다
 to(p,rate,dt){const k=1-Math.exp(-rate*dt),o=this.pose;o.pel.slerp(p.pel,k);o.sp.slerp(p.sp,k);o.curl=lerp(o.curl,p.curl,k);for(const d in DIRS)o[d].lerp(p[d],k);o.ground=p.y===null?damp(o.ground??1,1,rate,dt):damp(o.ground??0,0,rate,dt);o.y=p.y===null?o.y:damp(o.y,p.y,rate,dt)}
 update(dt){this.t+=dt;const P=this.pose,W=new Map,pelW=P.pel,tor=q1.copy(P.pel).multiply(P.sp).clone(),yaw=this.root.quaternion,iy=yaw.clone().invert();
  for(const k in this.expr)this.ex[k]=damp(this.ex[k],this.expr[k],k=='blink'?16:10,dt||1);
  if(this.face){const d=this.face.morphTargetDictionary,m=this.face.morphTargetInfluences;for(const k in this.ex)m[d[k]]=cl(this.ex[k])}
  // 고개: 목표를 보되 목이 돌아가는 만큼만
  let hq=Q();if(this.look){const h=this.b.head.getWorldPosition(t1),d=t2.copy(this.look).sub(h).normalize().applyQuaternion(iy).applyQuaternion(tor.clone().invert());hq=qy(cl(Math.atan2(d.x,d.z),-1.25,1.25)).multiply(qx(cl(-Math.asin(cl(d.y,-1,1)),-.8,.8)))}this.headQ.slerp(hq,1-Math.exp(-7*dt));
  if(this.reach>.01){const S=this.b.upperarm_r.getWorldPosition(V()),d=this.hand.clone().sub(S),L=cl(d.length(),.12,(this.len.u+this.len.l)*.995);d.normalize();const u=this.len.u,l=this.len.l,ca=cl((u*u+L*L-l*l)/(2*u*L),-1,1),pole=V(-.7,-.75,-.3).applyQuaternion(yaw);pole.addScaledVector(d,-pole.dot(d)).normalize();
   const e=d.clone().multiplyScalar(ca).addScaledVector(pole,Math.sqrt(1-ca*ca)),f=d.clone().multiplyScalar(L).addScaledVector(e,-u).normalize();this._u=e.applyQuaternion(iy);this._l=f.applyQuaternion(iy)}
  for(const o of this.bones){const r=o.userData.r,n=o.name,pw=W.get(o.parent);let w=null;const key=this.dirOf[n];
   if(n=='pelvis')w=pelW.clone();else if(n=='spine_01')w=P.pel.clone().multiply(Q().slerp(P.sp,.4));else if(n=='spine_02')w=P.pel.clone().multiply(Q().slerp(P.sp,.75));else if(n=='spine_03'){w=tor.clone();w.multiply(qx(-Math.sin(this.t*1.7)*.018))}
   else if(n=='neck_01')w=tor.clone().multiply(Q().slerp(this.headQ,.45));else if(n=='head')w=tor.clone().multiply(this.headQ);
   else if(key&&this.rest[key]){const base=ARM.has(key)?tor:pelW;let d=t1.copy(P[key]).normalize();if(this.reach>.01&&(key=='uar'||key=='lar'))d=d.clone().lerp(key=='uar'?this._u:this._l,this.reach).normalize();const cur=t2.copy(this.rest[key]).applyQuaternion(base);w=Q().setFromUnitVectors(cur,d).multiply(base)}
   else if(this.handQ&&(n=='hand_l'||n=='hand_r')&&this.handQ[n[5]])w=W.has(o.parent)?o.parent.userData.w0.clone().slerp(this.handQ[n[5]],this.handK?.[n[5]]??1):null;
   else if(this.fm.has(o)){const f=this.fm.get(o),par=o.parent.userData.w0;w=par.clone().multiply(Q().setFromAxisAngle(f.ax,cl(P.curl+(this.grip&&/_r$/.test(n)?.9:0),0,1.35)*f.k*.9))}
   if(w){o.userData.w0=w;const wq=w.clone().multiply(r.q);W.set(o,wq);o.quaternion.copy(pw?pw.clone().invert().multiply(wq):o.parent.isBone?Q():(this._pq??=o.parent.getWorldQuaternion(Q()).premultiply(iy)).clone().invert().multiply(wq))}
   else{o.quaternion.copy(r.l);const wq=pw?pw.clone().multiply(r.l):r.q.clone();W.set(o,wq);o.userData.w0=wq.clone().multiply(r.q.clone().invert())}}
  this.fig.position.set(this.offs.x,0,this.offs.z);if(P.ground>.001||!P.y){this.root.updateMatrixWorld(true);const f=Math.min(this.b.foot_l.getWorldPosition(t1).y,this.b.foot_r.getWorldPosition(t2).y)-this.root.position.y;this.gy=this.footRest-f}
  this.fig.position.y=lerp(P.y-this.pelRest.y,this.gy||0,P.ground??1);this.root.updateMatrixWorld(true);
  for(const z of this.zones){z.pos.copy(z.lp).applyMatrix4(z.o.matrixWorld);z.nor.copy(z.ln).transformDirection(z.o.matrixWorld)}for(const c of this.caps){c.a.getWorldPosition(c.A);c.b.getWorldPosition(c.B)}this.b.head.getWorldPosition(this.headPos??=V());this.eye=(this.eye??=V()).copy(this.zones[1].pos)}
 // 손을 원하는 쪽으로. d 는 손목에서 손가락 뿌리 쪽, n 은 손바닥이 보는 쪽(둘 다 몸 기준)
 handTo(s,d,n){const m=(d,n)=>{const x=d.clone().normalize(),y=n.clone().addScaledVector(x,-n.dot(x)).normalize();return new THREE.Matrix4().makeBasis(x,y,x.clone().cross(y))},p=this.palm[s];return Q().setFromRotationMatrix(m(d,n).multiply(m(p.d,p.n).transpose()))}
 // 점을 몸 밖으로. 머리는 공 하나로 본다
 push(p,r){const hit=(c,R)=>{const d=t1.copy(p).sub(c),l=d.length();if(l<R+r&&l>1e-5)p.copy(c).addScaledVector(d,(R+r)/l)};for(const c of this.caps){const ab=t2.copy(c.B).sub(c.A),t=cl(t1.copy(p).sub(c.A).dot(ab)/ab.lengthSq());hit(ab.multiplyScalar(t).add(c.A).clone(),c.r)}hit(this.headC(),.098)}
 headC(){return V(0,.075,.02).applyQuaternion(this.b.head.userData.w0).applyQuaternion(this.root.quaternion).add(this.headPos)}
 fwd(){return V(0,0,1).applyQuaternion(this.root.quaternion)}
}
