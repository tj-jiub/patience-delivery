// 그림의 질감과 후처리. 그늘(AO), 젖은 바닥 반사, 빛 번짐, 색 보정, 안개
import * as T from 'three';
export const WET = { value: 0 };
// 얼룩 무늬 한 장. 벽과 바닥이 똑같이 반복돼 보이지 않게 한다
export const NOISE = (() => { const N = 256, out = new Uint8Array(N * N * 4), oct = (n, seed) => { let r = seed; const g = Array.from({ length: n * n }, () => (r = r * 16807 % 2147483647) / 2147483647); return (x, y) => { const u = x / N * n, v = y / N * n, i = u | 0, j = v | 0, s = t => t * t * (3 - 2 * t), a = s(u - i), b = s(v - j), q = (p, o) => g[(o % n) * n + p % n]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b } }; for (let c = 0; c < 4; c++) { const L = [4, 9, 19, 41, 83].map((n, i) => [oct(n, 91 + c * 977 + i * 131), .5 ** i]); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0, w = 0; for (const [f, k] of L) { s += f(x, y) * k; w += k } out[(y * N + x) * 4 + c] = Math.max(0, Math.min(255, ((s / w - .5) * 1.9 + .5) * 255)) } } const t = new T.DataTexture(out, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t })();
// 벽은 빗물 자국과 밑동 때, 바닥은 얼룩과 물웅덩이
export function grit(m, kind) {
  m.defines = { ...m.defines, ['G_' + kind]: 1 };
  m.onBeforeCompile = s => { s.uniforms.tN = { value: NOISE }; s.uniforms.uWet = WET;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGw,vGn;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvGw=(modelMatrix*vec4(transformed,1.)).xyz;vGn=mat3(modelMatrix)*objectNormal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGw,vGn;uniform sampler2D tN;uniform float uWet;').replace('#include <map_fragment>', `#include <map_fragment>
      vec3 gA=abs(vGn);vec2 gU=gA.y>.6?vGw.xz:gA.x>gA.z?vGw.zy:vGw.xy;vec4 g1=texture2D(tN,gU*.019),g2=texture2D(tN,gU*.16);float gM=g1.r*.6+g2.g*.4,gL=dot(diffuseColor.rgb,vec3(.3,.59,.11)),gP=0.;
      diffuseColor.rgb*=mix(.72,1.2,gM);
      #ifdef G_WALL
      diffuseColor.rgb*=mix(.8,1.04,texture2D(tN,vec2(gU.x*.33,gU.y*.02)).b)*mix(.78,1.,smoothstep(0.,1.1,vGw.y+g2.r*.6));
      #endif
      #ifdef G_GROUND
      gP=uWet*smoothstep(.47,.6,g1.g*.75+g2.b*.25)*step(.6,gA.y);diffuseColor.rgb*=mix(1.,.5,gP)*mix(1.,.82,smoothstep(.55,.8,g2.a));
      #endif`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*mix(1.12,.82,gL)+(gM-.5)*.22,.05,1.);roughnessFactor=mix(roughnessFactor,.05,gP);').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nonPerturbedNormal,gP));') }; return m }
// 창문 안쪽에 방이 있는 것처럼 보이게 한다. 유리 뒤에 상자 모양 방을 계산해 그리므로 보는 각도에 따라 안쪽이 움직인다. PC만
export function glassRoom(m, night, lit) {
  if (matchMedia('(pointer:coarse)').matches) return m; m.defines = { ...m.defines, R_ON: lit ? '1.' : '(step(.86,rh(floor(vRw*.3)))*.6)' }; m.onBeforeCompile = s => { s.uniforms.uNi = { value: night };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRw,vRn;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvRw=(modelMatrix*vec4(transformed,1.)).xyz;vRn=mat3(modelMatrix)*objectNormal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
    varying vec3 vRw,vRn;uniform float uNi;
    float rh(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
    vec3 inRoom(vec3 w,vec3 N,float on){vec3 e=normalize(w-cameraPosition),T=vec3(-N.z,0.,N.x);vec3 sz=vec3(3.1,2.8,3.4),d=vec3(dot(e,T),e.y,max(-dot(e,N),.02));vec2 U=vec2(dot(w,T)+.4,w.y-.05),c=floor(U/sz.xy);vec3 p=vec3(U-c*sz.xy,0.),id=vec3(c,floor(dot(w,N)*.5)+T.x*7.);
      float r1=rh(id+1.7),r2=rh(id+9.2),r3=rh(id+23.),r4=rh(id+41.);d+=step(abs(d),vec3(1e-4))*1e-4;vec3 t=(step(0.,d)*sz-p)/d;float tm=min(t.x,min(t.y,t.z));vec3 h=p+d*tm;
      vec3 wl=mix(vec3(.62,.56,.46),mix(vec3(.42,.5,.52),vec3(.6,.44,.38),step(.7,r2)),step(.45,r1)),col=wl;
      if(tm==t.y)col=d.y<0.?vec3(.3,.2,.12)*(.85+.15*step(.5,fract(h.x*2.5))):vec3(.7);
      else if(tm==t.z){float f=step(h.y,.75+r3*.35)*step(abs(h.x-sz.x*(.3+.4*r4)),.75);col=mix(col,mix(vec3(.2,.13,.08),vec3(.16,.2,.26),step(.5,r3)),f);float q=step(abs(h.x-sz.x*(.7-.4*r4)),.36)*step(abs(h.y-1.65),.26);col=mix(col,vec3(.12+.3*r2,.2,.24+.2*r1),q);}
      else{float f=step(h.y,1.9)*step(abs(h.z-2.3),.55);col=mix(col,vec3(.25,.17,.1),f*step(.4,r4));}
      float bulb=exp(-distance(h,vec3(sz.x*.5,2.5,1.7))*.55),day=exp(-h.z*.75)*.5+.05;vec3 L=vec3(day)*(1.-uNi)*.75+on*mix(vec3(1.,.72,.42),vec3(.86,.93,1.),step(.72,r2))*bulb*(uNi*3.2+.5);vec3 o=col*L;
      float cw=r3<.62?.16+.5*r1:0.,cx=r4<.5?p.x:sz.x-p.x,cv=smoothstep(cw*sz.x+.02,cw*sz.x,cx);float fold=.72+.28*sin(p.x*34.+sin(p.x*9.)*2.);vec3 cc=mix(vec3(.74,.7,.62),mix(vec3(.45,.52,.6),vec3(.62,.42,.4),step(.8,r1)),step(.6,r2));
      o=mix(o,cc*fold*(.24*(1.-uNi)+on*uNi*.62*vec3(1.,.78,.52)+.02),cv);
      if(r3>.86){float b=fract(p.y*17.);o=mix(o,vec3(.62,.62,.58)*(.45+.55*b)*(.3*(1.-uNi)+on*uNi*.6+.02),step(.6+r1,p.y));}
      return o;}`).replace('#include <emissivemap_fragment>', `if(abs(vRn.y)<.5){diffuseColor.rgb=vec3(.012);totalEmissiveRadiance=inRoom(vRw,normalize(vec3(vRn.x,0.,vRn.z)),R_ON);}`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(abs(vRn.y)<.5){vec3 pq=floor(vec3(vRw.x+vRw.z,vRw.y,0.)*vec3(.95,.8,1.));normal=normalize(normal+(vec3(rh(pq+3.),rh(pq+5.),rh(pq+8.))-.5)*.05+.012*sin(vRw.yzx*2.3+vRw.zxy*1.7));}') }; return m }
// 차의 문 틈, 손잡이, 밑동 먼지. 차 앞이 +z 인 좌표에서 계산한다
export const CARFX = `float carFx(vec3 p,vec3 n,inout vec3 c){float sd=smoothstep(.55,.8,abs(n.x)),k=1.,wx=.007+fwidth(p.z)*.7,wy=.006+fwidth(p.y)*.7;
  k=min(k,1.-(1.-smoothstep(wy*.6,wy*1.6,abs(p.y-.37)))*.55*sd*step(abs(p.z),1.05));
  k=min(k,1.-(1.-smoothstep(wx*.6,wx*1.6,abs(abs(p.x)-.7)))*.5*smoothstep(.6,.9,n.y)*step(1.02,p.z)*step(p.y,1.02));
  k*=1.-.22*sd*smoothstep(.03,0.,abs(p.y-.66));c=mix(c,vec3(.2,.18,.15),smoothstep(.6,.22,p.y)*.4);if(p.y<.31)c*=.25;return k;}`;
// 부딪힌 자국. aD 는 점마다 얼마나 다쳤는지(0~1). 칠은 긁혀 속이 드러나고, 유리는 금이 가고, 등은 꺼진다
export const HURT = `float dH(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
  float dN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(dH(i),dH(i+vec2(1,0)),f.x),mix(dH(i+vec2(0,1)),dH(i+1.),f.x),f.y);}
  float dC(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),q=o+vec2(dH(i+o),dH(i+o+7.3))-f;float d=dot(q,q);if(d<a){b=a;a=d;}else b=min(b,d);}return sqrt(b)-sqrt(a);}
  vec2 dU(vec3 p,vec3 n){n=abs(n);return n.x>.6?p.zy:n.y>.7?p.xz:p.xy;}
  void hurtP(vec3 p,vec3 n,float d,inout vec3 c){if(d<.02)return;vec2 u=dU(p,n);float g=dN(u*vec2(2.3,64.)+3.)*.62+dN(u*vec2(7.,150.))*.2+dN(u*6.)*.3,k=smoothstep(1.06-d*.62,1.12-d*.56,g),e=smoothstep(.98-d*.62,1.06-d*.6,g);c=mix(c,vec3(.13,.12,.11),e*.75);c=mix(c,vec3(.5,.51,.52),k*.9);c*=1.-.3*d*dN(u*4.+9.);}
  float hurtG(vec3 p,vec3 n,float d,inout vec3 c){if(d<.05)return 0.;vec2 u=dU(p,n);float w=mix(.03,.075,d),a=1.-smoothstep(w*.4,w,dC(u*6.+dN(u*3.)*.8)),b=(1.-smoothstep(w*.6,w*1.7,dC(u*21.)))*smoothstep(.35,.75,d),k=clamp(max(a*smoothstep(.05,.2,d),b),0.,1.);c=mix(c,vec3(.8,.86,.88),k*.85);c=mix(c,vec3(.6,.66,.68),smoothstep(.3,.9,d)*.3);return max(k,smoothstep(.4,.9,d)*.5);}`;
export function bruise(m, kind, fx) { m.customProgramCacheKey = () => 'hurt' + kind + (fx ? 1 : 0); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aD;varying float vD;varying vec3 vCp,vCn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvD=aD;vCp=position;vCn=normal;'); let f = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vD;varying vec3 vCp,vCn;' + HURT + (fx ? CARFX : ''));
  f = f.replace('#include <map_fragment>', '#include <map_fragment>\n' + (fx ? 'float cK=carFx(vCp,normalize(vCn),diffuseColor.rgb);diffuseColor.rgb*=cK;' : '') + (kind == 'paint' ? 'hurtP(vCp,normalize(vCn),vD,diffuseColor.rgb);' : kind == 'glass' ? 'float gK=hurtG(vCp,normalize(vCn),vD,diffuseColor.rgb);' : 'float gK=hurtG(vCp*2.,normalize(vCn),vD,diffuseColor.rgb);diffuseColor.rgb*=1.-.6*smoothstep(.3,.6,vD);')); f = kind == 'paint' ? f.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat*=1.-smoothstep(.1,.7,vD);') : f.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.75,gK);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-gK;'); if (kind == 'lamp') f = f.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=1.-smoothstep(.25,.5,vD);'); s.fragmentShader = f }; return m }
// 찌그러뜨린다. 맞은 곳 둘레만 잘게 쪼개고 안으로 밀어 넣는다. M 은 이 덩어리를 차 좌표로 옮기는 행렬, h = { p 맞은 곳, d 미는 쪽, r 너비, a 깊이 }, wz 는 바퀴 자리
const wob = (x, y, z, s) => Math.sin(x * 11.3 + s) * Math.sin(y * 13.7 + s * 2.1) + .6 * Math.sin(z * 12.1 + s * 1.3) * Math.sin((x + y) * 7.9 + s);
export function crumple(geo, M, h, wz = []) { const { p, d, r, a } = h, ry = Math.min(r, .5), R = r * 1.75, src = geo.index ? geo.toNonIndexed() : geo, nm = Object.keys(src.attributes).filter(k => !src.attributes[k].isInstancedBufferAttribute), v = new T.Vector3, n3 = new T.Matrix3().getNormalMatrix(M), Mi = M.clone().invert(), n3i = new T.Matrix3().getNormalMatrix(Mi); if (!nm.includes('aD')) { src.setAttribute('aD', new T.BufferAttribute(new Float32Array(src.attributes.position.count), 1)); nm.push('aD') } nm.sort((x, y) => (y == 'position') - (x == 'position') || (y == 'normal') - (x == 'normal') || (y == 'aD') - (x == 'aD')); const at = nm.map(k => src.attributes[k]), S = at.reduce((s, q) => s + q.itemSize, 0), N = at[0].count, PA = at[0], e = M.elements, C3 = new Float32Array(N * 3), keep = [], V0 = [], R2 = R + .02;
  for (let i = 0; i < N; i++) { const x = PA.getX(i), y = PA.getY(i), z = PA.getZ(i); C3[i * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; C3[i * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; C3[i * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14] }
  const vert = i => { const q = new Float32Array(S + 1); let o = 0; for (const A of at) for (let j = 0; j < A.itemSize; j++) q[o++] = A.getComponent(i, j); q[0] = C3[i * 3]; q[1] = C3[i * 3 + 1]; q[2] = C3[i * 3 + 2]; v.set(q[3], q[4], q[5]).applyMatrix3(n3).normalize(); q[3] = v.x; q[4] = v.y; q[5] = v.z; return q };
  // 멀리 있는 세모는 그대로 옮긴다
  for (let i = 0; i < N; i += 3) { let out = false; for (let k = 0; k < 3 && !out; k++) { const c = p.getComponent(k), a = C3[i * 3 + k], b = C3[i * 3 + 3 + k], g = C3[i * 3 + 6 + k]; out = Math.min(a, b, g) > c + R2 || Math.max(a, b, g) < c - R2 } out ? keep.push(i) : V0.push([vert(i), vert(i + 1), vert(i + 2)]) } if (!V0.length) return null;
  const far = (A, B) => { const x = B[0] - A[0], y = B[1] - A[1], z = B[2] - A[2], l = x * x + y * y + z * z, t = l ? Math.min(1, Math.max(0, ((p.x - A[0]) * x + (p.y - A[1]) * y + (p.z - A[2]) * z) / l)) : 0; return Math.hypot(A[0] + x * t - p.x, A[1] + y * t - p.y, A[2] + z * t - p.z) }, len = (A, B) => Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]), mx = Math.max(.075, r * .24), out = [], st = V0;
  while (st.length) { const t = st.pop(); let b = -1, bl = mx; if (out.length + st.length < 14000) for (let i = 0; i < 3; i++) { const A = t[i], B = t[(i + 1) % 3], l = len(A, B); if (l > bl && far(A, B) < R) { bl = l; b = i } } if (b < 0) { out.push(t); continue } const A = t[b], B = t[(b + 1) % 3], C = t[(b + 2) % 3], m = A.map((x, i) => (x + B[i]) / 2); st.push([A, m, C], [m, B, C]) }
  const seed = p.x * 5 + p.z * 3, u = (x, y, z, o) => { const dx = x - p.x, dy = y - p.y, dz = z - p.z; let w = Math.exp(-(dx * dx + dz * dz) / (r * r * .5) - dy * dy / (ry * ry * .55)); for (const q of wz) { const l = Math.hypot(y - .3, z - q); w *= Math.min(1, Math.max(0, (l - .36) / .22)) } const k = a * w, n = wob(x, y, z, seed); o[0] = d.x * k * (1 + .4 * n) + k * .2 * wob(z, x, y, seed + 2); o[1] = d.y * k + k * .24 * wob(y, z, x, seed + 4); o[2] = d.z * k * (1 + .4 * n) + k * .2 * wob(x, z, y, seed + 6); return w }, o0 = [], o1 = [], E = .012;
  const kn = keep.length * 3, cnt = out.length * 3 + kn, F = at.map(A => new Float32Array(cnt * A.itemSize)); let i = kn, any = 0; for (const t of out) for (const q of t) { if (!q[S]) { q[S] = 1; let x = q[0], y = q[1], z = q[2], nx = q[3], ny = q[4], nz = q[5], D = q[6]; const w = u(x, y, z, o0); if (w > .004) { any = 1; const J = []; for (let c = 0; c < 3; c++) { u(x + (c == 0) * E, y + (c == 1) * E, z + (c == 2) * E, o1); for (let k = 0; k < 3; k++) J.push((o1[k] - o0[k]) / E + (k == c ? 1 : 0)) } const [a0, a1, a2, b0, b1, b2, c0, c1, c2] = J, X = [b1 * c2 - b2 * c1, b2 * c0 - b0 * c2, b0 * c1 - b1 * c0], Y = [c1 * a2 - c2 * a1, c2 * a0 - c0 * a2, c0 * a1 - c1 * a0], Z = [a1 * b2 - a2 * b1, a2 * b0 - a0 * b2, a0 * b1 - a1 * b0], mx0 = X[0] * nx + Y[0] * ny + Z[0] * nz, my = X[1] * nx + Y[1] * ny + Z[1] * nz, mz = X[2] * nx + Y[2] * ny + Z[2] * nz, l = Math.hypot(mx0, my, mz) || 1, s = 1 - .75 * D; nx = mx0 / l; ny = my / l; nz = mz / l; x += o0[0] * s; y = Math.max(.05, y + o0[1] * s); z += o0[2] * s; D = Math.min(1, D + w * Math.min(1, .25 + a * 5)) }
    v.set(x, y, z).applyMatrix4(Mi); q[0] = v.x; q[1] = v.y; q[2] = v.z; v.set(nx, ny, nz).applyMatrix3(n3i).normalize(); q[3] = v.x; q[4] = v.y; q[5] = v.z; q[6] = D } const w = i * 3; F[0][w] = q[0]; F[0][w + 1] = q[1]; F[0][w + 2] = q[2]; F[1][w] = q[3]; F[1][w + 1] = q[4]; F[1][w + 2] = q[5]; F[2][i] = q[6]; let o = 7; for (let k = 3; k < at.length; k++) for (let j = 0; j < at[k].itemSize; j++) F[k][i * at[k].itemSize + j] = q[o++]; i++ }
  if (!any) return null; at.forEach((A, k) => { const z = A.itemSize, w = z * 3, B = F[k]; if (A.array && !A.isInterleavedBufferAttribute) keep.forEach((s, j) => { for (let q = 0; q < w; q++) B[j * w + q] = A.array[s * z + q] }); else keep.forEach((s, j) => { for (let c = 0; c < 3; c++) for (let q = 0; q < z; q++) B[j * w + c * z + q] = A.getComponent(s + c, q) }) }); const g = new T.BufferGeometry; nm.forEach((k, j) => g.setAttribute(k, new T.BufferAttribute(F[j], at[j].itemSize))); return g }
// 덩어리 여럿을 한꺼번에. 돌아가는 바퀴처럼 빼야 하는 것은 skip 에 넣는다
export function crush(root, h, wz, skip = []) { root.updateWorldMatrix(true, true); const inv = root.matrixWorld.clone().invert(); (function go(o) { if (skip.includes(o)) return; if (o.isMesh && !o.isInstancedMesh) { const g = crumple(o.geometry, inv.clone().multiply(o.matrixWorld), h, wz); if (g) { if (o.userData.bent) o.geometry.dispose(); o.userData.bent = 1; o.geometry = g } } for (const c of o.children) go(c) })(root) }
// 밤 불빛 지도. 가로등과 가게 불빛이 바닥과 벽 아래쪽에 번진 모습을 위에서 내려다본 그림 한 장
const LM = Object.assign(document.createElement('canvas'), { width: 896, height: 992 }), LB = [-90, -175, 280, 310], LT = new T.CanvasTexture(LM); LT.generateMipmaps = false; LT.minFilter = T.LinearFilter;
export function glow(lamps, shops) { const g = LM.getContext('2d'), k = LM.width / LB[2]; g.fillStyle = '#000'; g.fillRect(0, 0, LM.width, LM.height); g.globalCompositeOperation = 'lighter'; const blob = (x, z, r, c, a) => { const X = (x - LB[0]) * k, Z = (z - LB[1]) * k, q = g.createRadialGradient(X, Z, 0, X, Z, r * k); for (const [s, v] of [[0, 1], [.25, .72], [.5, .32], [.75, .09], [1, 0]]) q.addColorStop(s, `rgba(${c},${v * a})`); g.fillStyle = q; g.fillRect(X - r * k, Z - r * k, r * k * 2, r * k * 2) }; for (const l of lamps) blob(l.x, l.z, 12, '255,186,112', .62); for (const [x, z, c] of shops) blob(x, z, 7.5, c, .55); LT.flipY = false; LT.needsUpdate = true }
// 안개. 해 쪽은 밝고, 높은 곳은 옅다
export function haze(sun, col, k, night = 0) { const v = a => `vec3(${a.map(x => x.toFixed(4)).join()})`, C = T.ShaderChunk; if (night) { T.ShaderLib.physical.uniforms.tLit = { value: LT }; C.emissivemap_pars_fragment += '\n#ifdef USE_FOG\nuniform sampler2D tLit;\n#endif'; C.lights_fragment_end += `\n#ifdef USE_FOG\n{vec3 lp=cameraPosition+vFogW;reflectedLight.indirectDiffuse+=diffuseColor.rgb*texture2D(tLit,(lp.xz-vec2(${LB[0]}.,${LB[1]}.))/vec2(${LB[2]}.,${LB[3]}.)).rgb*${night.toFixed(2)}*mix(1.,.12,smoothstep(1.5,8.,lp.y));}\n#endif` }
  C.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vFogW;\n#endif'; C.fog_vertex = '#ifdef USE_FOG\nvFogW=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;\n#endif'; C.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor;uniform float fogNear;uniform float fogFar;varying vec3 vFogW;\n#endif';
  C.fog_fragment = `#ifdef USE_FOG\nfloat fogD=length(vFogW);vec3 fogW=vFogW/max(fogD,.001);float fogS=pow(max(dot(fogW,${v(sun)}),0.),5.);float fogF=1.-exp(-pow(max(fogD-fogNear*.3,0.)/fogFar*1.5,1.35));fogF*=mix(1.,.45,smoothstep(12.,75.,cameraPosition.y+vFogW.y));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor+${v(col)}*fogS*${k.toFixed(3)},fogF);\n#endif` }

// 살과 잎은 빛이 조금 비쳐 나오고, 사람은 해를 등지면 가장자리가 빛난다. 빛마다 계산하므로 그늘에서는 저절로 꺼진다
// 전후 비교: __g.st.look.value.set(투과, 가장자리, 빛줄기). 0이면 꺼진다
// 휴대폰에서는 재질 준비가 늦어지지 않게 아예 넣지 않는다
const LITE = matchMedia('(pointer:coarse)').matches; export const LOOK = { value: new T.Vector3(...(LITE ? [0, 0, 0] : [1, 1, 1])) };
export function glowEdge(m, kind) { if (LITE) return m;
  const old = m.onBeforeCompile; m.defines = { ...m.defines, ['L_' + kind]: 1 };
  m.onBeforeCompile = (s, r) => { old?.call(m, s, r); s.uniforms.uL = LOOK; s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
    uniform vec3 uL;
    void RE_Direct_Look(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){
      RE_Direct_Physical(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
      float nl=dot(geometryNormal,directLight.direction),nv=saturate(dot(geometryNormal,geometryViewDir)),bk=saturate(-dot(geometryViewDir,directLight.direction));vec3 c=directLight.color*RECIPROCAL_PI;
      #ifdef L_SKIN
      reflectedLight.directDiffuse+=uL.x*c*material.diffuseContribution*vec3(.2,.075,.05)*smoothstep(-.4,.1,nl)*(1.-smoothstep(.05,.6,nl));
      #endif
      #ifdef L_LEAF
      reflectedLight.directDiffuse+=uL.x*c*material.diffuseContribution*vec3(1.15,1.2,.4)*(max(-nl,0.)*.7+pow(bk,4.)*1.5);
      #else
      reflectedLight.directSpecular+=uL.y*c*pow(1.-nv,3.5)*(.12+bk*bk)*smoothstep(-.35,.25,nl)*.9;
      #endif
    }
    #undef RE_Direct
    #define RE_Direct RE_Direct_Look`) }; return m }

// ---------- 후처리
const VS = 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,1.,1.);}', tri = () => { const g = new T.BufferGeometry; g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); return g };
const pass = (fs, uniforms, o = {}) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false, toneMapped: false, fog: false, ...o });
export function post(ren, sc, cam, { samples = 4, grade = [1, 1, 1], sun = null, ray = 0 } = {}) {
  const HF = { type: T.HalfFloatType, depthBuffer: false, generateMipmaps: false }, A = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples }); A.depthTexture = new T.DepthTexture(4, 4, T.FloatType); const G = new T.WebGLRenderTarget(4, 4, HF), B = Array.from({ length: 5 }, () => new T.WebGLRenderTarget(4, 4, HF)), S = new T.Scene, C = new T.Camera, Q = new T.Mesh(tri(), null); Q.frustumCulled = false; S.add(Q); S.matrixWorldAutoUpdate = false;
  const U = { q: 2, ssr: 0 }, run = (m, to, clear) => { Q.material = m; ren.setRenderTarget(to); if (clear) ren.clear(); ren.render(S, C) };
  const uG = { tD: { value: A.depthTexture }, tC: { value: A.texture }, tN: { value: NOISE }, px: { value: new T.Vector2 }, tn: { value: new T.Vector2 }, nf: { value: new T.Vector2 }, iv: { value: new T.Matrix4 }, vm: { value: new T.Matrix4 }, cp: { value: new T.Vector3 }, wet: { value: 0 }, ssr: { value: 0 } };
  // 구석의 그늘과 젖은 바닥 반사. 절반 크기로 계산한다
  const mG = pass(`varying vec2 u;uniform sampler2D tD,tC,tN;uniform vec2 px,tn,nf;uniform mat4 iv,vm;uniform vec3 cp;uniform float wet,ssr;
    float zAt(vec2 p){float d=textureLod(tD,p,0.).r;return nf.x*nf.y/(nf.y-(nf.y-nf.x)*d);}
    vec3 vp(vec2 p){float z=zAt(p);return vec3((p*2.-1.)*tn*z,-z);}
    void main(){vec3 P=vp(u);if(-P.z>nf.y*.98){gl_FragColor=vec4(0,0,0,1);return;}
      vec3 a=vp(u+vec2(px.x,0.))-P,b=P-vp(u-vec2(px.x,0.)),c=vp(u+vec2(0.,px.y))-P,d=P-vp(u-vec2(0.,px.y));vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
      vec2 fc=floor(gl_FragCoord.xy);float n=fract(52.9829189*fract(dot(mod(fc,4.),vec2(.06711056,.00583715)*17.)));
      float r=clamp(.75/-P.z,.004,.12),ao=0.;
      for(int i=0;i<9;i++){float k=(float(i)+n+.3)/9.3,t=k*11.+n*6.283;vec2 o=vec2(cos(t)*tn.y/tn.x,sin(t))*r*k;vec3 v=vp(u+o)-P;float l=dot(v,v);ao+=max(0.,dot(v,N)-.02-.003*-P.z)/(l+.05)*step(l,2.6);}
      ao=max(1.-ao*.2,.38);ao=mix(ao,1.,smoothstep(45.,90.,-P.z));vec3 R=vec3(0.);
      if(ssr>0.){vec3 W=(iv*vec4(P,1.)).xyz,wn=mat3(iv)*N;if(wn.y>.85&&W.y<.3&&W.y>-.3){vec4 g1=texture2D(tN,W.xz*.019),g2=texture2D(tN,W.xz*.16);float pd=smoothstep(.47,.6,g1.g*.75+g2.b*.25);vec3 V=normalize(W-cp);float fr=.04+.96*pow(1.-max(-V.y,0.),4.),st=ssr*mix(.35,1.,pd)*fr;
        vec3 rd=normalize(vec3(V.x,-V.y+(g2.r-.5)*.03*(1.-pd),V.z)),vd=(vm*vec4(rd,0.)).xyz;float t=.15+n*.25,hit=0.;vec2 q=u;for(int i=0;i<26;i++){vec3 s=P+vd*t;if(s.z>-.1)break;q=s.xy/(-s.z*tn)*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)break;float z=zAt(q),e=-s.z-z;if(e>0.&&e<.35+t*.22){hit=1.;break;}t+=.12+t*.17;}
        if(hit>0.){vec2 ed=smoothstep(vec2(0.),vec2(.12),q)*smoothstep(vec2(0.),vec2(.12),1.-q);R=min(textureLod(tC,q,0.).rgb,vec3(6.))*st*ed.x*ed.y*exp(-t*.02);}}}
      gl_FragColor=vec4(R,ao);}`, uG);
  // 그늘과 반사를 원래 그림에 얹는다. 팔과 손에 든 물건보다 먼저 그려진다
  const lay = new T.Mesh(tri(), pass('varying vec2 u;uniform sampler2D tG;uniform vec2 px;void main(){vec4 a=vec4(0.);for(int i=0;i<9;i++)a+=texture2D(tG,u+(vec2(i%3,i/3)-1.)*px*1.33);gl_FragColor=a/9.;}', { tG: { value: G.texture }, px: { value: new T.Vector2 } }, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.SrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor })); lay.renderOrder = -999; lay.frustumCulled = false; lay.layers.set(1); lay.matrixAutoUpdate = false; sc.add(lay);
  // 빛줄기. 해 둘레의 밝은 하늘을 해 쪽으로 길게 문지른다. 건물과 나무에 가린 곳은 줄기가 끊긴다. 4분의 1 크기로 두 번 나눠 계산한다
  const X = [0, 1].map(() => new T.WebGLRenderTarget(4, 4, HF)), sp = { value: new T.Vector2 }, asp = { value: 1 }, sv = new T.Vector3, sd = new T.Vector3;
  const mX = pass(`varying vec2 u;uniform sampler2D tD,tC;uniform vec2 sp;uniform float asp;
    void main(){float n=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));vec2 d=(sp-u)*.85/16.;vec3 a=vec3(0.);float w=0.,k=1.;for(int i=0;i<16;i++){vec2 p=u+d*(float(i)+n);if(p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.&&textureLod(tD,p,0.).r>.99999){vec2 q=(p-sp)*vec2(asp,1.);a+=min(textureLod(tC,p,0.).rgb,vec3(6.))*exp(-dot(q,q)*9.)*k;}w+=k;k*=.95;}gl_FragColor=vec4(a/w,1.);}`, { tD: { value: A.depthTexture }, tC: { value: A.texture }, sp, asp });
  const mY = pass('varying vec2 u;uniform sampler2D t;uniform vec2 sp;void main(){vec2 d=(sp-u)*.85/16./6.;vec3 a=vec3(0.);for(int i=0;i<7;i++)a+=texture2D(t,u+d*(float(i)-3.)*1.6).rgb;gl_FragColor=vec4(a/7.,1.);}', { t: { value: X[0].texture }, sp });
  const mD = pass('varying vec2 u;uniform sampler2D t;uniform vec2 px;uniform float f;void main(){vec3 a=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec3 c=texture2D(t,u+(vec2(i&1,i>>1)*2.-1.)*px).rgb;float l=max(c.r,max(c.g,c.b)),k=f>0.?1./(1.+l):1.;c=min(c,vec3(24.));if(f>0.)c*=max(0.,l-f)/max(l,.001);a+=c*k;w+=k;}gl_FragColor=vec4(a/w,1.);}', { t: { value: null }, px: { value: new T.Vector2 }, f: { value: 0 } });
  const mU = pass('varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec3 a=texture2D(t,u).rgb*2.;for(int i=0;i<4;i++)a+=texture2D(t,u+(vec2(i&1,i>>1)*2.-1.)*px).rgb+texture2D(t,u+vec2(i<2?float(i*2-1):0.,i<2?0.:float(i*2-5))*px*1.4).rgb*.5;gl_FragColor=vec4(a/8.,1.);}', { t: { value: null }, px: { value: new T.Vector2 } }, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor });
  const mF = pass(`varying vec2 u;uniform sampler2D t,b,x;uniform vec2 px;uniform float bk,sh,tm,xk;uniform vec3 gr;
    #include <tonemapping_pars_fragment>
    void main(){vec3 c=texture2D(t,u).rgb,n=texture2D(t,u+vec2(0.,px.y)).rgb,s=texture2D(t,u-vec2(0.,px.y)).rgb,e=texture2D(t,u+vec2(px.x,0.)).rgb,w=texture2D(t,u-vec2(px.x,0.)).rgb;
      vec3 lo=min(c,min(min(n,s),min(e,w))),hi=max(c,max(max(n,s),max(e,w)));c=clamp(c+(c*4.-n-s-e-w)*sh,lo*.9,hi*1.1);
      c+=texture2D(b,u).rgb*bk;if(xk>0.)c+=texture2D(x,u).rgb*xk;c=ACESFilmicToneMapping(c);
      float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.06);c*=mix(vec3(.99,1.,1.02),gr,smoothstep(.05,.65,l));c=c*(1.+.09*(c-.5)*(1.-c)*4.);
      vec2 q=u-.5;c*=1.-dot(q,q)*.42;c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy+tm,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;gl_FragColor=vec4(c,1.);}`, { t: { value: A.texture }, b: { value: B[0].texture }, x: { value: X[1].texture }, xk: { value: 0 }, px: { value: new T.Vector2 }, bk: { value: .1 }, sh: { value: .09 }, tm: { value: 0 }, gr: { value: new T.Vector3(...grade) }, toneMappingExposure: { value: 1 } });
  const v2 = new T.Vector2; let sz = '', n = 0;
  return Object.assign(U, { A, grade: mF.uniforms,
    size() { ren.getDrawingBufferSize(v2); const k = v2.x + 'x' + v2.y; if (k == sz) return; sz = k; const [w, h] = [v2.x, v2.y], half = (a, i) => Math.max(1, a >> i); A.setSize(w, h); G.setSize(half(w, 1), half(h, 1)); for (const t of X) t.setSize(half(w, 2), half(h, 2)); B.forEach((t, i) => t.setSize(half(w, i + 1), half(h, i + 1))); uG.px.value.set(2 / w, 2 / h); lay.material.uniforms.px.value.set(2 / w, 2 / h); mF.uniforms.px.value.set(1 / w, 1 / h) },
    // 세상 → 그늘과 반사 → 팔 → 빛 번짐 → 색
    draw(world, arms) { this.size(); A.resolveDepthBuffer = U.q > 1; ren.setRenderTarget(A); ren.clear(); world(); const on = U.q > 1; lay.visible = on; if (on) { cam.projectionMatrix; uG.tn.value.set(1 / cam.projectionMatrix.elements[0], 1 / cam.projectionMatrix.elements[5]); uG.nf.value.set(cam.near, cam.far); uG.iv.value.copy(cam.matrixWorld); uG.vm.value.copy(cam.matrixWorldInverse); uG.cp.value.setFromMatrixPosition(cam.matrixWorld); uG.ssr.value = U.ssr; run(mG, G) }
      let xk = 0; if (on && ray && sun && LOOK.value.z) { const f = -sd.copy(sun).transformDirection(cam.matrixWorldInverse).z; if (f > .05) { sv.copy(sun).multiplyScalar(100).add(uG.cp.value).project(cam); sp.value.set(sv.x * .5 + .5, sv.y * .5 + .5); asp.value = cam.aspect; const o = Math.max(Math.abs(sv.x), Math.abs(sv.y)); xk = ray * LOOK.value.z * Math.max(0, Math.min(1, (1.7 - o) / .7)) } } if (xk > 0) { run(mX, X[0]); run(mY, X[1]) } mF.uniforms.xk.value = xk; A.resolveDepthBuffer = false; ren.setRenderTarget(A); ren.clearDepth(); arms();
      if (U.q > 0) { let src = A; B.forEach((t, i) => { mD.uniforms.t.value = src.texture; mD.uniforms.px.value.set(.5 / t.width, .5 / t.height); mD.uniforms.f.value = i ? 0 : .9; run(mD, t); src = t }); for (let i = 4; i > 0; i--) { mU.uniforms.t.value = B[i].texture; mU.uniforms.px.value.set(1 / B[i].width, 1 / B[i].height); run(mU, B[i - 1]) } } mF.uniforms.bk.value = U.q > 0 ? .1 : 0; mF.uniforms.tm.value = n++ % 97; mF.uniforms.toneMappingExposure.value = ren.toneMappingExposure; run(mF, null) } }) }
