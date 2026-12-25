/* A small 3D engine (WebGL2, no libraries).
   Everything on the page is made of one shape: a block with rounded corners and rounded edges.
   Round it a little and it is a box, more and it is a cylinder, all the way and it is a ball. */
window.Engine = (() => {
'use strict';
const { sin, cos, PI, min, max, hypot, tan, sqrt } = Math;

/* ---------- 3 x 4 matrices, row by row ---------- */
const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
function mul(a, b) {
  const o = new Array(12);
  for (let i = 0; i < 12; i += 4) {
    const x = a[i], y = a[i + 1], z = a[i + 2];
    o[i] = x * b[0] + y * b[4] + z * b[8]; o[i + 1] = x * b[1] + y * b[5] + z * b[9]; o[i + 2] = x * b[2] + y * b[6] + z * b[10]; o[i + 3] = x * b[3] + y * b[7] + z * b[11] + a[i + 3];
  }
  return o;
}
/* move, turn (y, then x, then z) and scale */
function trs(x, y, z, o = {}) {
  const { rx = 0, ry = 0, rz = 0, s = 1 } = o, cx = cos(rx), sx = sin(rx), cy = cos(ry), sy = sin(ry), cz = cos(rz), sz = sin(rz);
  return [(cy * cz + sy * sx * sz) * s, (-cy * sz + sy * sx * cz) * s, sy * cx * s, x, cx * sz * s, cx * cz * s, -sx * s, y, (-sy * cz + cy * sx * sz) * s, (sy * sz + cy * sx * cz) * s, cy * cx * s, z];
}
/* part of the way from one placement to another, without shearing */
function blend(a, b, t) {
  if (t <= 0) return a; if (t >= 1) return b;
  const o = a.map((v, i) => v + (b[i] - v) * t), len = m => hypot(m[0], m[4], m[8]), s = len(a) + (len(b) - len(a)) * t;
  let x = [o[0], o[4], o[8]], y = [o[1], o[5], o[9]]; const unit = v => { const l = hypot(...v) || 1; return v.map(q => q / l); };
  x = unit(x); const d = x[0] * y[0] + x[1] * y[1] + x[2] * y[2]; y = unit(y.map((q, i) => q - x[i] * d));
  const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  return [x[0] * s, y[0] * s, z[0] * s, o[3], x[1] * s, y[1] * s, z[1] * s, o[7], x[2] * s, y[2] * s, z[2] * s, o[11]];
}
const point = (m, x, y, z) => [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]];
const UP = [1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0];                       /* stands a flat plate on its edge, facing the viewer */

const cache = {};
const rgb = c => cache[c] || (cache[c] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255));

class Buf {
  constructor(n) { this.n = n; this.a = new Float32Array(n * 256); this.c = 0; }
  next() { const at = this.c * this.n; if (at + this.n > this.a.length) { const b = new Float32Array(this.a.length * 2); b.set(this.a); this.a = b; } this.c++; return at; }
}

/* ---------- the pen: models are drawn with these ---------- */
class Pen {
  constructor() { this.fine = new Buf(28); this.plain = new Buf(28); this.glow = new Buf(10); this.clear(); }
  clear() { this.fine.c = this.plain.c = this.glow.c = 0; this.m = I; this.fog = 0; this.clouds = []; this.floor = null; return this; }
  at(x, y, z, o, f) { return this.on(trs(x, y, z, o), f); }
  on(m, f) { const k = this.m; this.m = mul(k, m); f(this); this.m = k; return this; }
  put(m, hx, hy, hz, R, b, c, o) {
    b = min(b, hx, hy, hz); R = min(max(R, b), hx, hz);
    const g = (o.fine || R > .13 || b > .1) ? this.fine : this.plain, i = g.next(), a = g.a, q = rgb(c), u = o.tex;
    for (let k = 0; k < 12; k++) a[i + k] = m[k];
    a[i + 12] = hx; a[i + 13] = hy; a[i + 14] = hz; a[i + 15] = R;
    a[i + 16] = b; a[i + 17] = o.lit || 0; a[i + 18] = o.gloss === undefined ? .25 : o.gloss; a[i + 19] = u ? 1 : 0;
    a[i + 20] = q[0]; a[i + 21] = q[1]; a[i + 22] = q[2]; a[i + 23] = o.fog === undefined ? this.fog : o.fog;
    if (u) { a[i + 24] = u.x; a[i + 25] = u.y; a[i + 26] = u.w; a[i + 27] = u.h; } else { a[i + 24] = (o.taper || 1) - 1; a[i + 25] = a[i + 26] = a[i + 27] = 0; }
  }
  /* y is the underside, so things can be stood on each other */
  box(x, y, z, w, h, d, c, o = {}) { if (w > 0 && h > 0 && d > 0) this.put(mul(this.m, trs(x, y + h / 2, z, o)), w / 2, h / 2, d / 2, o.R || 0, o.b === undefined ? .035 : o.b, c, o); return this; }
  cyl(x, y, z, r, h, c, o = {}) { return this.box(x, y, z, r * 2, h, r * 2, c, Object.assign({ R: r, b: .05, fine: r > .09 }, o)); }
  ball(x, y, z, r, c, o = {}) { if (r > 0) this.put(mul(this.m, trs(x, y, z)), r, r, r, r, r, c, Object.assign({ fine: r > .055 }, o)); return this; }
  /* an upright plate facing the viewer; x, y is the middle of its lower edge */
  panel(x, y, z, w, h, d, c, o = {}) { if (w > 0 && h > 0) this.put(mul(mul(this.m, trs(x, y + h / 2, z, o)), UP), w / 2, d / 2, h / 2, o.R || .03, o.b === undefined ? min(.025, d / 2) : o.b, c, o); return this; }
  rod(a, b, r, c, o = {}) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(...d); if (l < 1e-4) return this; const y = d.map(v => v / l), k = Math.abs(y[1]) > .95 ? [1, 0, 0] : [0, 1, 0];
    let x = [y[1] * k[2] - y[2] * k[1], y[2] * k[0] - y[0] * k[2], y[0] * k[1] - y[1] * k[0]]; const q = hypot(...x); x = x.map(v => v / q); const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
    this.put(mul(this.m, [x[0], y[0], z[0], (a[0] + b[0]) / 2, x[1], y[1], z[1], (a[1] + b[1]) / 2, x[2], y[2], z[2], (a[2] + b[2]) / 2]), r, l / 2 + r, r, r, r, c, o); return this;
  }
  /* a soft light. solid 0 adds light, 1 covers what is behind it */
  spark(x, y, z, size, c, a = 1, solid = 0) {
    const p = point(this.m, x, y, z), s = hypot(this.m[0], this.m[4], this.m[8]), i = this.glow.next(), g = this.glow.a, q = rgb(c);
    g[i] = p[0]; g[i + 1] = p[1]; g[i + 2] = p[2]; g[i + 3] = size * s; g[i + 4] = q[0]; g[i + 5] = q[1]; g[i + 6] = q[2]; g[i + 7] = a * (1 - this.fog); g[i + 8] = solid; g[i + 9] = 0; return this;
  }
}

/* ---------- shaders ---------- */
const SHAPE = `
layout(location=0) in vec3 aS; layout(location=1) in vec4 aD;
layout(location=2) in vec4 i0; layout(location=3) in vec4 i1; layout(location=4) in vec4 i2;
layout(location=5) in vec4 iH; layout(location=6) in vec4 iM; layout(location=7) in vec4 iC; layout(location=8) in vec4 iU;
void shape(out vec3 p, out vec3 n, out vec3 l){
  float R=iH.w, b=iM.x, r=R-b+b*aD.z;
  if(aS.x==0.){ l=vec3(0.,aS.y*iH.y,0.); n=vec3(0.,aS.y,0.); }
  else { l=vec3(aS.x*(iH.x-R)+aD.x*r, aS.y*(iH.y-b+b*aD.w), aS.z*(iH.z-R)+aD.y*r); n=vec3(aD.x*aD.z, aS.y*aD.w, aD.y*aD.z); }
  if(iM.w<.5&&iU.x!=0.){ l.xz*=1.+iU.x*(l.y/iH.y*.5+.5); n.y-=iU.x*iH.x/(2.*iH.y)*aD.z; }
  vec4 q=vec4(l,1.); p=vec3(dot(i0,q),dot(i1,q),dot(i2,q)); n=normalize(vec3(dot(i0.xyz,n),dot(i1.xyz,n),dot(i2.xyz,n)));
}`;
const VS = `#version 300 es
precision highp float;${SHAPE}
uniform mat4 uVP,uSM; out vec3 vP,vN,vS; flat out vec4 vC,vM; out vec2 vU; flat out vec4 vR; out float vF;
void main(){ vec3 l; shape(vP,vN,l); gl_Position=uVP*vec4(vP,1.); vec4 s=uSM*vec4(vP+vN*.035,1.); vS=s.xyz*.5+.5; vC=iC; vM=iM; vF=l.y/iH.y; vU=l.xz/iH.xz*.5+.5; vR=iU; }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vP,vN,vS; flat in vec4 vC,vM; in vec2 vU; flat in vec4 vR; in float vF; out vec4 o;
uniform vec3 uEye,uL,uFog; uniform float uBlur,uRim; uniform sampler2DShadow uShadow; uniform sampler2D uText;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float shade(){
  if(vS.x<0.||vS.y<0.||vS.x>1.||vS.y>1.||vS.z>1.) return 1.;
  float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,s=0.;
  for(int i=6;i<10;i++){ float r=sqrt((float(i)+.5)/10.)*uBlur,t=float(i)*2.4+a; s+=textureLod(uShadow,vec3(vS.xy+r*vec2(cos(t),sin(t)),vS.z-.0012),0.); }
  s+=textureLod(uShadow,vec3(vS.xy,vS.z-.0012),0.); if(s<.01||s>4.99) return s*.2;
  for(int i=1;i<6;i++){ float r=sqrt((float(i)+.5)/10.)*uBlur,t=float(i)*2.4+a; s+=textureLod(uShadow,vec3(vS.xy+r*vec2(cos(t),sin(t)),vS.z-.0012),0.); }
  return s*.1; }
vec3 room(vec3 r){                                             /* two studio lights and a sky, for the shiny parts */
  vec3 c=mix(vec3(.03,.05,.10),vec3(.50,.62,.92),smoothstep(-.3,1.,r.y));
  c+=vec3(2.2)*smoothstep(.88,.95,dot(r,normalize(vec3(-.55,.62,.56)))); c+=vec3(.7,.8,1.)*smoothstep(.90,.96,dot(r,normalize(vec3(.86,.10,.5)))); return c; }
void main(){
  vec3 N=normalize(vN),V=normalize(uEye-vP),b=lin(vC.rgb);
  if(vM.w>.5&&vF>.98){ float t=texture(uText,vR.xy+vU*vR.zw).r; b=mix(b,dot(vC.rgb,vec3(.3,.6,.1))>.52?lin(vec3(.078,.129,.239)):vec3(.96),t); }
  float d=max(dot(N,uL),0.),s=d>0.?shade():0.,f=pow(1.-max(dot(N,V),0.),4.),g=vM.z;
  vec3 c=b*(mix(vec3(.24,.26,.36),vec3(.42,.46,.56),N.y*.5+.5)+vec3(.76,.73,.68)*d*s+vec3(.10,.12,.18)*max(dot(N,vec3(.8,-.1,.58)),0.));
  c+=room(reflect(-V,N))*(.035+.7*f)*g+vec3(1.)*pow(max(dot(N,normalize(uL+V)),0.),60.)*s*g*.55+vec3(.45,.6,1.)*f*uRim;
  c=mix(c,b*1.15+.03,vM.y); c=mix(c,uFog,vC.a); o=vec4(pow(clamp(c,0.,1.),vec3(.4545)),1.); }`;
const SHADE16 = `
float shade(float blur){
  if(vS.x<0.||vS.y<0.||vS.x>1.||vS.y>1.||vS.z>1.) return 1.;
  float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,s=0.;
  for(int i=13;i<18;i++){ float r=sqrt((float(i)+.5)/18.)*blur,t=float(i)*2.4+a; s+=textureLod(uShadow,vec3(vS.xy+r*vec2(cos(t),sin(t)),vS.z-.0008),0.); }
  if(s>4.99) return 1.;
  for(int i=0;i<13;i++){ float r=sqrt((float(i)+.5)/18.)*blur,t=float(i)*2.4+a; s+=textureLod(uShadow,vec3(vS.xy+r*vec2(cos(t),sin(t)),vS.z-.0008),0.); }
  return s/18.; }`;
const LVS = `#version 300 es
precision highp float; layout(location=0) in vec2 aQ; uniform mat4 uVP,uSM; uniform vec4 uM0,uM1,uM2; uniform vec2 uHalf; out vec3 vS; out vec2 vQ;
void main(){ vQ=aQ; vec4 q=vec4(aQ.x*uHalf.x,0.,aQ.y*uHalf.y,1.); vec4 p=vec4(dot(uM0,q),dot(uM1,q),dot(uM2,q),1.); gl_Position=uVP*p; vec4 s=uSM*p; vS=s.xyz*.5+.5; }`;
const LFS = `#version 300 es
precision highp float; precision highp sampler2DShadow; in vec3 vS; in vec2 vQ; uniform sampler2DShadow uShadow; uniform vec3 uTint; uniform float uDark,uBlur; out vec4 o;${SHADE16}
void main(){ vec2 e=1.-smoothstep(vec2(.8),vec2(1.),abs(vQ)); float a=(1.-shade(uBlur))*uDark*e.x*e.y; if(a<.004) discard; o=vec4(uTint*a,a); }`;
const SVS = `#version 300 es
precision highp float;${SHAPE}
uniform mat4 uSM; void main(){ vec3 p,n,l; shape(p,n,l); gl_Position=uSM*vec4(p,1.); }`;
const SFS = `#version 300 es
precision mediump float; void main(){}`;
const GVS = `#version 300 es
precision highp float; layout(location=0) in vec2 aQ; layout(location=1) in vec4 iP; layout(location=2) in vec4 iK; layout(location=3) in vec2 iX;
uniform mat4 uVP; uniform vec3 uX,uY; out vec2 vQ; out vec4 vK; out float vX; void main(){ vQ=aQ; vK=iK; vX=iX.x; gl_Position=uVP*vec4(iP.xyz+(uX*aQ.x+uY*aQ.y)*iP.w,1.); }`;
const GFS = `#version 300 es
precision highp float; in vec2 vQ; in vec4 vK; in float vX; out vec4 o; void main(){ float r=dot(vQ,vQ); if(r>1.) discard; float a=exp(-r*4.5)*(1.-r)*vK.a; o=vec4(vK.rgb*a,a*vX); }`;
/* a cloud of points; a bright line runs over it */
const PVS = `#version 300 es
precision highp float; layout(location=0) in vec4 aP; layout(location=1) in vec3 aN; uniform mat4 uVP; uniform vec4 uM0,uM1,uM2; uniform float uSize,uScan,uIn; out float vB; out float vA; out float vL;
void main(){ vec3 q=aP.xyz; float k=clamp(uIn*1.6-aP.w*.6,0.,1.); k=k*k*(3.-2.*k); q+=(1.-k)*vec3(sin(aP.w*91.),cos(aP.w*57.),sin(aP.w*33.))*2.6; float near=exp(-pow((aP.y-uScan)*9.,2.)); vec4 w=vec4(q,1.);
  vec3 p=vec3(dot(uM0,w),dot(uM1,w),dot(uM2,w)); gl_Position=uVP*vec4(p,1.); gl_PointSize=uSize*(1.+near*.9)/gl_Position.w; float face=dot(uM2.xyz,aN)/length(uM2.xyz); vB=near; vL=dot(vec3(dot(uM0.xyz,aN),dot(uM1.xyz,aN),face*length(uM2.xyz))/length(uM2.xyz),normalize(vec3(-.62,.5,.6))); vA=(.25+.75*k)*smoothstep(-.12,.3,face); }`;
const PFS = `#version 300 es
precision highp float; in float vB,vA,vL; uniform vec3 uA,uB,uW,uC; out vec4 o; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.) discard; float a=smoothstep(1.,.5,r)*vA; float l=clamp(vL*.62+.38,0.,1.); vec3 c=l<.5?mix(uA,uB,l*2.):mix(uB,uW,l*2.-1.); c=mix(c,uC,vB); o=vec4(c*a,a); }`;

/* ---------- the block, as rings from the underside to the top ---------- */
function block(n, m) {
  const v = [], ix = [], around = 4 * (n + 1), sg = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  for (let k = 0; k < 2 * (m + 1); k++) {
    const low = k <= m, f = (low ? (m - k) / m : (k - m - 1) / m) * PI / 2, sy = low ? -1 : 1;
    for (let c = 0; c < 4; c++) for (let i = 0; i <= n; i++) { const a = (c + i / n) * PI / 2; v.push(sg[c][0], sy, sg[c][1], cos(a), sin(a), cos(f), sin(f)); }
  }
  const rings = 2 * (m + 1), lo = rings * around, hi = lo + 1; v.push(0, -1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1);
  for (let k = 0; k < rings - 1; k++) for (let i = 0; i < around; i++) { const a = k * around + i, b = k * around + (i + 1) % around, c = a + around, d = b + around; ix.push(a, c, b, b, c, d); }
  for (let i = 0; i < around; i++) { const j = (i + 1) % around, t = (rings - 1) * around; ix.push(lo, i, j, hi, t + j, t + i); }
  return { v: new Float32Array(v), ix: new Uint16Array(ix) };
}

function create(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const small = min(screen.width, screen.height) < 600, SM = small ? 1024 : 2048;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const program = (a, b) => {
    const p = gl.createProgram(), x = sh(gl.VERTEX_SHADER, a), y = sh(gl.FRAGMENT_SHADER, b); gl.attachShader(p, x); gl.attachShader(p, y); gl.linkProgram(p); return { p, x, y, u: {} };
  };
  const main = program(VS, FS), dark = program(SVS, SFS), glow = program(GVS, GFS), dots = program(PVS, PFS), land = program(LVS, LFS);
  /* the browser prepares the programs on other cores; asking too early would freeze the page */
  const TURNS = 12; let turn = 0;
  const aside = gl.getExtension('KHR_parallel_shader_compile'); let set = false;
  function ready() {
    const all = [main, dark, glow, dots, land]; if (set) return true; if (aside && !all.every(q => gl.getProgramParameter(q.p, aside.COMPLETION_STATUS_KHR))) return false;
    for (const { p, x, y, u } of all) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getShaderInfoLog(x) || gl.getShaderInfoLog(y) || gl.getProgramInfoLog(p)); for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } }
    return set = true;
  }
  const mesh = (n, m) => {
    /* several copies used in turn: writing into one the graphics chip is still reading would make it wait */
    const g = block(n, m), sets = [], vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, g.v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.ix, gl.STATIC_DRAW);
    for (let k = 0; k < TURNS; k++) {
      const vao = gl.createVertexArray(), inst = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bindBuffer(gl.ARRAY_BUFFER, inst); for (let i = 0; i < 7; i++) { gl.enableVertexAttribArray(2 + i); gl.vertexAttribPointer(2 + i, 4, gl.FLOAT, false, 112, i * 16); gl.vertexAttribDivisor(2 + i, 1); } sets.push({ vao, inst, n: g.ix.length });
    }
    return sets;
  };
  const fine = mesh(8, 5), plain = mesh(3, 2);
  const corners = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, corners); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const quads = Array.from({ length: TURNS }, () => {
    const vao = gl.createVertexArray(), inst = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, corners); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, inst); [[1, 4, 0], [2, 4, 16], [3, 2, 32]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 40, o); gl.vertexAttribDivisor(l, 1); }); return { vao, inst };
  });
  const plate = gl.createVertexArray(); gl.bindVertexArray(plate); gl.bindBuffer(gl.ARRAY_BUFFER, corners); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  const depth = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, depth); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SM, SM, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  /* smooth edges are worked out in here, and only the part that was used is copied out */
  const soft = gl.createFramebuffer(), colour = gl.createRenderbuffer(), far = gl.createRenderbuffer(), many = min(4, gl.getParameter(gl.MAX_SAMPLES)); let sw = 0, sh2 = 0;
  function room(w, h) {
    if (w <= sw && h <= sh2) return; sw = max(w, sw); sh2 = max(h, sh2);
    gl.bindRenderbuffer(gl.RENDERBUFFER, colour); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, many, gl.RGBA8, sw, sh2); gl.bindRenderbuffer(gl.RENDERBUFFER, far); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, many, gl.DEPTH_COMPONENT24, sw, sh2);
    gl.bindFramebuffer(gl.FRAMEBUFFER, soft); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, colour); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, far);
  }

  /* a smoothed picture may only be copied to the same spot, so pictures that go elsewhere stop here on the way */
  const stopover = gl.createFramebuffer(), sheet1 = gl.createRenderbuffer(); let mw = 0, mh = 0, via = false, unsure = true;
  function halt(w, h) {
    if (w <= mw && h <= mh) return; mw = max(w, mw); mh = max(h, mh);
    gl.bindRenderbuffer(gl.RENDERBUFFER, sheet1); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, mw, mh); gl.bindFramebuffer(gl.FRAMEBUFFER, stopover); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, sheet1);
  }

  /* words painted on the models live on one sheet */
  const sheet = document.createElement('canvas'); sheet.width = sheet.height = 1024; const pen2 = sheet.getContext('2d'), words = {}, text = gl.createTexture(); let sx = 4, sy = 4, row = 0, stale = true;
  function label(t, size = 64, w = 0) {
    const key = t + '|' + size + '|' + w; if (words[key]) return words[key];
    pen2.font = `800 ${size}px "Bricolage Grotesque", system-ui, sans-serif`; const tw = Math.ceil(pen2.measureText(t).width) + 12, W = max(tw, w), H = Math.ceil(size * 1.3);
    if (sx + W > 1020) { sx = 4; sy += row + 6; row = 0; } pen2.fillStyle = '#fff'; pen2.textBaseline = 'middle'; pen2.fillText(t, sx + (w ? (W - tw) / 2 : 0) + 6, sy + H / 2);
    const r = words[key] = { x: sx / 1024, y: sy / 1024, w: W / 1024, h: H / 1024, ratio: W / H }; sx += W + 6; row = max(row, H); stale = true; return r;
  }
  function refresh() { for (const k in words) delete words[k]; pen2.clearRect(0, 0, 1024, 1024); sx = sy = 4; row = 0; stale = true; }

  let L; const lamp = v => { const l = hypot(...v); L = v.map(x => x / l); };
  /* looking straight on from far away: `tall` units fill the height at z = 0, so things can be placed by the pixel */
  function flat(v) { const D = v.dist || 2.4 * v.tall, hy = v.tall / 2, hx = hy * v.w / v.h, x = v.ox || 0, y = v.oy || 0, n = D * .2, f = D * 2.2, A = (f + n) / (n - f); return { eye: [0, 0, D], vp: new Float32Array([D / hx, 0, 0, 0, 0, D / hy, 0, 0, x / hx, y / hy, A, -1, -x * D / hx, -y * D / hy, 2 * f * n / (n - f) - A * D, D]) }; }
  function sun(c, r) {                                        /* the light's own view of the scene, for shadows */
    let x = [L[2], 0, -L[0]]; const q = hypot(...x); x = x.map(v => v / q); const y = [L[1] * x[2] - L[2] * x[1], L[2] * x[0] - L[0] * x[2], L[0] * x[1] - L[1] * x[0]], d = v => v[0] * c[0] + v[1] * c[1] + v[2] * c[2], k = 1 / r, z = 1 / (r * 2);
    return new Float32Array([x[0] * k, y[0] * k, -L[0] * z, 0, x[1] * k, y[1] * k, -L[1] * z, 0, x[2] * k, y[2] * k, -L[2] * z, 0, -d(x) * k, -d(y) * k, d(L) * z, 1]);
  }
  const clouds = new Map();
  function cloud(key, pts) { if (!clouds.has(key)) { const data = pts(), vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16); gl.bindVertexArray(null); clouds.set(key, { vao, n: data.length / 7 }); } return clouds.get(key); }

  /* v: { w, h (device pixels), tall, centre, reach, fog, rim, soft } */
  function draw(pen, v) {
    if (stale) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, text); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, sheet); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); stale = false; }
    lamp(v.light || [-.46, .80, .58]); const cam = flat(v), sm = sun(v.centre || [0, 0, 0], v.reach || v.tall), sets = [[fine[turn], pen.fine], [plain[turn], pen.plain]], quad = quads[turn]; turn = (turn + 1) % TURNS;
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(true); gl.colorMask(true, true, true, true); gl.disable(gl.SCISSOR_TEST);
    for (const [g, b] of sets) if (b.c) { gl.bindBuffer(gl.ARRAY_BUFFER, g.inst); gl.bufferData(gl.ARRAY_BUFFER, b.a.subarray(0, b.c * 28), gl.DYNAMIC_DRAW); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(dark.p); gl.uniformMatrix4fv(dark.u.uSM, false, sm); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
    for (const [g, b] of sets) if (b.c) { gl.bindVertexArray(g.vao); gl.drawElementsInstanced(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0, b.c); }
    gl.disable(gl.POLYGON_OFFSET_FILL); room(v.w, v.h); gl.bindFramebuffer(gl.FRAMEBUFFER, soft); gl.viewport(0, 0, v.w, v.h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, v.w, v.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(main.p); const u = main.u, fog = rgb(v.fog || '#14213d').map(c => Math.pow(c, 2.2));
    gl.uniformMatrix4fv(u.uVP, false, cam.vp); gl.uniformMatrix4fv(u.uSM, false, sm); gl.uniform3fv(u.uEye, cam.eye); gl.uniform3fv(u.uL, L); gl.uniform3fv(u.uFog, fog); gl.uniform1f(u.uBlur, (v.soft || .07) / (2 * (v.reach || v.tall))); gl.uniform1f(u.uRim, v.rim || 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, depth); gl.uniform1i(u.uShadow, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, text); gl.uniform1i(u.uText, 1);
    for (const [g, b] of sets) if (b.c) { gl.bindVertexArray(g.vao); gl.drawElementsInstanced(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0, b.c); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    if (pen.floor) {
      const f = pen.floor, q = land.u; gl.useProgram(land.p); gl.disable(gl.CULL_FACE); gl.uniformMatrix4fv(q.uVP, false, cam.vp); gl.uniformMatrix4fv(q.uSM, false, sm); [0, 1, 2].forEach(i => gl.uniform4f(q['uM' + i], f.m[i * 4], f.m[i * 4 + 1], f.m[i * 4 + 2], f.m[i * 4 + 3]));
      gl.uniform2f(q.uHalf, f.w / 2, f.d / 2); gl.uniform3fv(q.uTint, rgb(f.tint || '#14213d')); gl.uniform1f(q.uDark, f.dark === undefined ? .3 : f.dark); gl.uniform1f(q.uBlur, (f.soft || .18) / (2 * (v.reach || v.tall))); gl.uniform1i(q.uShadow, 0); gl.bindVertexArray(plate); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.CULL_FACE);
    }
    for (const c of pen.clouds) {
      const g = cloud(c.key, c.points); gl.useProgram(dots.p); const q = dots.u; gl.uniformMatrix4fv(q.uVP, false, cam.vp); [0, 1, 2].forEach(i => gl.uniform4f(q['uM' + i], c.m[i * 4], c.m[i * 4 + 1], c.m[i * 4 + 2], c.m[i * 4 + 3]));
      gl.uniform1f(q.uSize, c.size * v.h / v.tall * cam.eye[2]); gl.uniform1f(q.uScan, c.scan); gl.uniform1f(q.uIn, c.in); gl.uniform3fv(q.uA, rgb(c.a)); gl.uniform3fv(q.uB, rgb(c.b)); gl.uniform3fv(q.uW, rgb(c.w)); gl.uniform3fv(q.uC, rgb(c.c)); gl.bindVertexArray(g.vao); gl.drawArrays(gl.POINTS, 0, g.n);
    }
    if (pen.glow.c) { gl.useProgram(glow.p); gl.uniformMatrix4fv(glow.u.uVP, false, cam.vp); gl.uniform3f(glow.u.uX, 1, 0, 0); gl.uniform3f(glow.u.uY, 0, 1, 0); gl.bindBuffer(gl.ARRAY_BUFFER, quad.inst); gl.bufferData(gl.ARRAY_BUFFER, pen.glow.a.subarray(0, pen.glow.c * 10), gl.DYNAMIC_DRAW); gl.bindVertexArray(quad.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, pen.glow.c); }
    gl.bindVertexArray(null); gl.depthMask(true); gl.disable(gl.SCISSOR_TEST);
    const x = v.x || 0, y = v.y || 0, w = v.w, h = v.h, used = [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT], copy = (a, b) => gl.blitFramebuffer(0, 0, w, h, a, b, a + w, b + h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    if (x || y || via) { halt(w, h); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, soft); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, stopover); copy(0, 0); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, used); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, stopover); used.pop(); } else gl.bindFramebuffer(gl.READ_FRAMEBUFFER, soft);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null); copy(x, y); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, used);
    /* checked once, on the first picture: a browser that refuses the short way gets the long one, or the page without 3D */
    if (unsure) { if (!gl.getError()) unsure = false; else if (via) throw Error('this browser cannot copy the 3D pictures'); else via = true; }
  }
  return { gl, canvas, draw, label, refresh, cloud, ready };
}
return { create, Pen, mul, trs, blend, point, I };
})();
