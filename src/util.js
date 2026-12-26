import * as THREE from 'three';
// 화면 크기와 손가락 자리. 세로로 든 휴대폰은 화면을 눕혀 그리므로(style.css) 가로세로를 바꿔 읽는다
const up=matchMedia('(orientation:portrait) and (pointer:coarse)');
export const SC={get w(){return up.matches?innerHeight:innerWidth},get h(){return up.matches?innerWidth:innerHeight},x:e=>up.matches?e.clientY:e.clientX,y:e=>up.matches?innerWidth-e.clientX:e.clientY,low:el=>{const r=el.getBoundingClientRect();return up.matches?innerWidth-r.left:r.bottom}};
// 휴대폰은 작게 줄인 그림을 쓴다. scripts/lite.py 가 만든다
export const DIR=matchMedia('(pointer:coarse)').matches?'./lite/':'./';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), Q=()=>new THREE.Quaternion();
export const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t, ease=t=>{t=cl(t);return t*t*(3-2*t)};
export const damp=(a,b,r,dt)=>lerp(a,b,1-Math.exp(-r*dt));
export const angTo=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export const pick=a=>a[Math.random()*a.length|0], rand=(a,b)=>a+Math.random()*(b-a);
export const qx=a=>Q().setFromAxisAngle(V(1,0,0),a), qy=a=>Q().setFromAxisAngle(V(0,1,0),a), qz=a=>Q().setFromAxisAngle(V(0,0,1),a);
// 선분과 상자. 벽 너머를 못 보게 할 때 쓴다.
export function segBox(a,b,box){let t0=0,t1=1;for(const k of['x','y','z']){const d=b[k]-a[k];if(Math.abs(d)<1e-6){if(a[k]<box.min[k]||a[k]>box.max[k])return false}else{let u=(box.min[k]-a[k])/d,v=(box.max[k]-a[k])/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return false}}return true}
