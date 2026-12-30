/* ══════════════════════════════════════════════════════════════
   MASTERMIND 3D — rendu : image finale (halo, contraste), qualité
   adaptée à l'appareil, vignettes d'œufs, particules, plumes.
   ══════════════════════════════════════════════════════════════ */
'use strict';
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(24, 1, 1, 400);
const hemi = new THREE.HemisphereLight(0xb9a6ff, 0x7a4a68, .95); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffdcb4, 1.9); sun.castShadow = true; scene.add(sun, sun.target);
sun.shadow.mapSize.set(2048, 2048); { const c = sun.shadow.camera; c.left = -9; c.right = 9; c.top = 10; c.bottom = -9; c.near = 5; c.far = 60; } sun.shadow.bias = -.0006; sun.shadow.normalBias = .04;
const moonLight = new THREE.DirectionalLight(0x9a86ff, .9); scene.add(moonLight, moonLight.target);

const Gfx = {
  ok: false, q: 2, auto: true, res: 1, w: 1, h: 1, W: 1, H: 1, ft: 16, slowT: 0, fr: 0, shake: 0, flash: 0, onResize: null,
  init(cv, host) {
    try { this.r = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false }); } catch (e) { return false; }
    const r = this.r; this.host = host; r.setClearColor(0, 1); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; r.toneMapping = THREE.NoToneMapping;
    const hf = r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float');
    const mk = (s, d) => new THREE.WebGLRenderTarget(2, 2, { type: hf ? THREE.HalfFloatType : THREE.UnsignedByteType, samples: s, depthBuffer: d });
    this.rt = mk(4, true); this.b = [mk(0, false), mk(0, false), mk(0, false), mk(0, false)];
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const V = 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
    const sm = (u, f) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: f, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
    this.mBright = sm({ t: { value: null }, p: { value: new THREE.Vector2() } }, `uniform sampler2D t;uniform vec2 p;varying vec2 vU;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i%2)*2.-1.,float(i/2)*2.-1.);vec3 s=min(texture2D(t,vU+o*p).rgb,vec3(9.));c+=s*smoothstep(1.05,2.2,max(s.r,max(s.g,s.b)));}gl_FragColor=vec4(c*.25,1.);}`);
    this.mBlur = sm({ t: { value: null }, d: { value: new THREE.Vector2() } }, `uniform sampler2D t;uniform vec2 d;varying vec2 vU;void main(){vec3 c=texture2D(t,vU).rgb*.227;c+=(texture2D(t,vU+d*1.385).rgb+texture2D(t,vU-d*1.385).rgb)*.316;c+=(texture2D(t,vU+d*3.231).rgb+texture2D(t,vU-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`);
    this.mOut = sm({ t: { value: null }, b0: { value: null }, b1: { value: null }, uB: { value: 1 }, uFlash: { value: 0 }, uTime: U.uTime, uAsp: { value: 1 } }, `
      uniform sampler2D t,b0,b1;uniform float uB,uFlash,uTime,uAsp;varying vec2 vU;
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){
        vec2 q=vU-.5;float r=length(q*vec2(min(uAsp,1.)*1.15,1.));vec3 c=texture2D(t,vU).rgb;
        if(uB>.5)c+=texture2D(b0,vU).rgb*.5+texture2D(b1,vU).rgb*.6;
        c=aces(min(max(c,vec3(0.)),vec3(60.))*.95);
        float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.18);
        c*=1.-smoothstep(.42,.95,r)*.34;
        c=mix(c,vec3(1.,.93,.78),uFlash);
        c=pow(max(c,vec3(0.)),vec3(1./2.2));
        c+=(fract(sin(dot(vU*913.+uTime,vec2(12.9,78.2)))*43758.5)-.5)*.012;
        gl_FragColor=vec4(c,1.);
      }`);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mOut); this.quad.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.quad);
    addEventListener('resize', () => this.resize()); addEventListener('orientationchange', () => setTimeout(() => this.resize(), 250));
    if (window.ResizeObserver) new ResizeObserver(() => this.resize()).observe(host);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
    this.ok = true; this.resize(true); return true;
  },
  resize(force) {
    const w = Math.max(2, this.host.clientWidth), h = Math.max(2, this.host.clientHeight); if (!force && w === this.w && h === this.h) return;
    const cap = [1, 1.5, 2][this.q], pr = Math.min(devicePixelRatio || 1, cap) * this.res;
    this.w = w; this.h = h; this.r.setPixelRatio(pr); this.r.setSize(w, h, false);
    const W = Math.max(2, w * pr | 0), H = Math.max(2, h * pr | 0); this.W = W; this.H = H;
    const s = this.q ? 4 : 0; if (this.rt.samples !== s) { this.rt.dispose(); this.rt.samples = s; }
    this.rt.setSize(W, H); this.b[0].setSize(W >> 2 || 1, H >> 2 || 1); this.b[1].setSize(W >> 2 || 1, H >> 2 || 1); this.b[2].setSize(W >> 4 || 1, H >> 4 || 1); this.b[3].setSize(W >> 4 || 1, H >> 4 || 1);
    sun.castShadow = this.q > 0; camera.aspect = w / h; camera.updateProjectionMatrix(); this.mOut.uniforms.uAsp.value = w / h; Parts.px.value = H; if (this.onResize) this.onResize();
  },
  // Adapte la finesse d'image à la puissance de l'appareil
  adapt(ms) {
    if (!this.auto || document.hidden || ms > 250) return;
    this.ft = lerp(this.ft, ms, .04);
    if (this.ft > 25) { this.slowT += ms; if (this.slowT > 1800) { this.slowT = 0; if (this.res > .8) this.res = .78; else if (this.q > 0) { this.q--; this.res = 1; } else if (this.res > .6) this.res = .6; else return; this.ft = 17; this.resize(true); } } else this.slowT = Math.max(0, this.slowT - ms);
  },
  pass(m, src, dst) { this.quad.material = m; if (src) m.uniforms.t.value = src.texture; this.r.setRenderTarget(dst); this.r.render(this.qs, this.cam); },
  frame(sc, cam, rt, out) {
    const r = this.r, hq = this.q > 0; r.setRenderTarget(rt); r.clear(); r.render(sc, cam);
    if (hq) {
      this.mBright.uniforms.p.value.set(1 / this.W, 1 / this.H); this.pass(this.mBright, rt, this.b[0]);
      const u = this.mBlur.uniforms.d.value, bl = (a, b, k) => { u.set(k / a.width, 0); this.pass(this.mBlur, a, b); u.set(0, k / a.height); this.pass(this.mBlur, b, a); };
      bl(this.b[0], this.b[1], 1.2); u.set(1 / this.b[0].width, 0); this.pass(this.mBlur, this.b[0], this.b[2]); bl(this.b[2], this.b[3], 1.1); bl(this.b[2], this.b[3], 2);
    }
    const o = this.mOut.uniforms; o.uB.value = hq ? 1 : 0; o.b0.value = this.b[0].texture; o.b1.value = this.b[2].texture; o.uFlash.value = this.flash;
    this.pass(this.mOut, rt, out);
  },
  render() { camera.updateMatrixWorld(); this.r.shadowMap.needsUpdate = this.q > 1 || (this.q > 0 && this.fr++ % 2 === 0); this.frame(scene, camera, this.rt, null); },
  // Vignette 3D d'un modèle : les œufs de la palette sont les mêmes que ceux du plateau
  thumb(obj, o = {}) {
    const S = 168, r = this.r, sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 200), h = new THREE.HemisphereLight(0xffffff, 0xd9b48a, 2.1), d = new THREE.DirectionalLight(0xfff2dd, 3); d.position.set(4, 7, 6);
    const keep = [obj.parent, obj.position.clone(), obj.rotation.clone(), obj.scale.clone(), obj.visible, U.uRim.value.clone()];
    if (!this.trt) { this.trt = new THREE.WebGLRenderTarget(S, S, { samples: 4 }); this.trt2 = new THREE.WebGLRenderTarget(S, S, {}); }
    sc.add(h, d, d.target, obj); obj.visible = true; obj.position.set(0, 0, 0); obj.rotation.set(0, o.ry === undefined ? -.5 : o.ry, 0); obj.scale.setScalar(1); U.uRim.value.set(.7, .7, 1); obj.updateMatrixWorld(true);
    const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; obj.traverse(m => { if (!m.isMesh || !m.visible) return; const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i += 3) { _v.set(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(m.matrixWorld); b[0] = Math.min(b[0], _v.x); b[1] = Math.min(b[1], _v.y); b[2] = Math.min(b[2], _v.z); b[3] = Math.max(b[3], _v.x); b[4] = Math.max(b[4], _v.y); b[5] = Math.max(b[5], _v.z); } });
    const c = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2], R = Math.max(b[4] - b[1], (b[3] - b[0]) * .98, (b[5] - b[2]) * .8) * .56, D = R / Math.tan(.209) * (o.k || 1); cam.position.set(c[0], c[1] + D * .32, c[2] + D * .95); cam.lookAt(c[0], c[1], c[2]);
    r.setClearColor(0, 0); r.shadowMap.needsUpdate = false; const sh = sun.castShadow; r.setRenderTarget(this.trt); r.clear(); r.render(sc, cam);
    if (!this.mThumb) this.mThumb = new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D t;varying vec2 vU;void main(){vec4 c=texture2D(t,vU);vec3 x=c.rgb/max(c.a,.001);x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);float l=dot(x,vec3(.3,.59,.11));x=mix(vec3(l),x,1.2);gl_FragColor=vec4(pow(x,vec3(.4545)),c.a);}', depthTest: false, depthWrite: false, blending: THREE.NoBlending });
    this.pass(this.mThumb, this.trt, this.trt2); const px = new Uint8Array(S * S * 4); r.readRenderTargetPixels(this.trt2, 0, 0, S, S, px); r.setRenderTarget(null); r.setClearColor(0, 1); sun.castShadow = sh;
    const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'), im = x.createImageData(S, S); for (let y = 0; y < S; y++) im.data.set(px.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4); x.putImageData(im, 0, 0);
    sc.remove(obj); if (keep[0]) keep[0].add(obj); obj.position.copy(keep[1]); obj.rotation.copy(keep[2]); obj.scale.copy(keep[3]); obj.visible = keep[4]; U.uRim.value.copy(keep[5]); h.dispose(); d.dispose();
    return cv.toDataURL('image/png');
  }
};

/* ─── Particules ─── */
const Parts = {
  N: 700, i: 0, px: { value: 1 },
  init() {
    const g = new THREE.BufferGeometry(), N = this.N; this.P = new Float32Array(N * 3); this.C = new Float32Array(N * 4); this.Z = new Float32Array(N * 2); this.d = Array.from({ length: N }, () => ({ l: 0 }));
    for (const [n, a, s] of [['position', this.P, 3], ['c', this.C, 4], ['z', this.Z, 2]]) { const b = new THREE.BufferAttribute(a, s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); }
    this.mesh = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: { px: this.px }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec4 c;attribute vec2 z;uniform float px;varying vec4 vC;varying float vK;void main(){vC=c;vK=z.y;vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=z.x<=0.?0.:clamp(z.x*px*1.9/-m.z,1.,300.);if(z.x<=0.)gl_Position=vec4(9.,9.,9.,1.);}',
      fragmentShader: 'varying vec4 vC;varying float vK;void main(){vec2 q=gl_PointCoord-.5;float r=length(q),a;if(vK<.5)a=smoothstep(.5,.12,r);else if(vK<1.5)a=smoothstep(.5,.44,r);else{float s=max(0.,1.-abs(q.x)*2.)*max(0.,1.-abs(q.y)*2.);a=smoothstep(.0,.03,.028/(abs(q.x*q.y)*30.+.03)-.12)*s*s;}gl_FragColor=vC*a;}'
    })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 7; scene.add(this.mesh);
  },
  /* add > 0 : lumineux · shape 0 doux, 1 disque, 2 étoile */
  emit(x, y, z, vx, vy, vz, life, size, col, add = 0, grav = 0, grow = 0, alpha = 1, shape = 0) {
    const p = this.d[this.i]; _c.set(col); p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.l = p.m = life; p.s = size; p.r = _c.r; p.g = _c.g; p.b = _c.b; p.a = add; p.G = grav; p.w = grow; p.o = alpha; p.k = shape; this.i = (this.i + 1) % this.N;
  },
  burst(x, y, z, n, o) { n = Gfx.q ? n : Math.ceil(n * .5); for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(o.v0 || 1, o.v || 6), u = rnd(-.15, 1) * (o.up || 1); this.emit(x, y, z, Math.cos(a) * v, u * v, Math.sin(a) * v, rnd(.5, 1) * (o.l || .7), rnd(.55, 1) * (o.s || .3), pick(o.c), o.add ? (o.k || 2.4) : 0, o.g === undefined ? 10 : o.g, o.w || 0, o.o || 1, o.sh || 0); } },
  spark(x, y, z, k = 1, c = ['#fff3b0', '#ffc94a']) { this.burst(x, y, z, 9 * k + 3 | 0, { c, v: 7 * k, up: 1.2, l: .5, s: .17, add: 1, k: 4, g: 14 }); },
  stars(x, y, z, n = 8, c = ['#ffe27a', '#fff6cf']) { this.burst(x, y, z, n, { c, v: 5, up: 1.3, l: .9, s: .55, add: 1, k: 2.2, g: 5, sh: 2 }); },
  confetti(x, y, z, n = 40) { this.burst(x, y, z, n, { c: ['#ff4d6d', '#ffd23f', '#36d399', '#4aa8ff', '#b47bff', '#ffffff'], v: 9, up: 1.8, l: 1.8, s: .2, g: 8, sh: 1 }); },
  update(dt) {
    const wind = U.uWind.value;
    for (let i = 0; i < this.N; i++) {
      const p = this.d[i]; if (p.l <= 0) { this.Z[i * 2] = 0; continue; }
      p.l -= dt; p.vy -= p.G * dt; const f = 1 - 1.5 * dt; p.vx = p.vx * f + wind * dt * (p.G <= 0 ? 1.4 : .3); p.vz *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const t = clamp(p.l / p.m, 0, 1), a = Math.min(1, t * 1.8) * p.o, k = p.a ? p.a * a : a; this.P[i * 3] = p.x; this.P[i * 3 + 1] = p.y; this.P[i * 3 + 2] = p.z;
      this.C[i * 4] = p.r * k; this.C[i * 4 + 1] = p.g * k; this.C[i * 4 + 2] = p.b * k; this.C[i * 4 + 3] = p.a ? 0 : a; this.Z[i * 2] = p.s * (1 + (1 - t) * p.w) * (p.a ? .4 + .6 * t : 1); this.Z[i * 2 + 1] = p.k;
    }
    const A = this.mesh.geometry.attributes; A.position.needsUpdate = A.c.needsUpdate = A.z.needsUpdate = true;
  }
};

/* ─── Plumes qui tombent en se balançant ─── */
class Feathers {
  constructor(N) { const g = new Geo(); g.plume(.8, .1, .3, '#8a3a1c', '#ffb04a', { n: 5 }); this.N = N; this.L = []; this.m = new THREE.InstancedMesh(g.build(), MAT2, N); this.m.frustumCulled = false; this.m.count = 0; this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(this.m); }
  add(x, y, z, vx, vy, vz, l = 3, k = 1) { if (this.L.length >= this.N) this.L.shift(); this.L.push({ x, y, z, vx, vy, vz, l, k, a: 0, p: rnd(TAU), rx: rnd(TAU), rz: rnd(TAU) }); }
  burst(p, n = 8, v = 4) { for (let i = 0; i < n; i++) this.add(p.x + rnd(-1, 1), p.y + rnd(-.6, .6), p.z + rnd(.2, .8), rnd(-v, v), rnd(1, v * 1.2), rnd(0, v * .5), rnd(1.8, 3), rnd(.55, 1)); }
  update(dt) {
    let n = 0; for (let i = this.L.length - 1; i >= 0; i--) { const b = this.L[i]; b.l -= dt; b.a += dt; if (b.l <= 0) { this.L.splice(i, 1); continue; } b.vy -= 5 * dt; const f = Math.exp(-2.2 * dt); b.vx *= f; b.vy *= f; b.vz *= f; b.x += (b.vx + Math.sin(b.a * 4 + b.p) * .9) * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.rz += Math.cos(b.a * 4 + b.p) * dt * 2.4; b.rx += dt * .9; }
    for (const b of this.L) { _m.compose(_p.set(b.x, b.y, b.z), _q.setFromEuler(_e.set(b.rx, 0, b.rz)), _s.setScalar(Math.max(.001, b.k * smooth(0, .1, b.a) * smooth(0, .4, b.l)))); this.m.setMatrixAt(n++, _m); }
    this.m.count = n; this.m.instanceMatrix.needsUpdate = true;
  }
}

/* ─── Projection à l'écran ─── */
function toScreen(x, y, z) { _v.set(x, y, z).project(camera); return [(_v.x * .5 + .5) * Gfx.w, (-_v.y * .5 + .5) * Gfx.h, _v.z]; }
/** Point du monde sous un pixel, à la distance d de la caméra */
function fromScreen(sx, sy, d) { _v.set(sx / Gfx.w * 2 - 1, 1 - sy / Gfx.h * 2, .5).unproject(camera).sub(camera.position).normalize(); return _v.multiplyScalar(d).add(camera.position).clone(); }
