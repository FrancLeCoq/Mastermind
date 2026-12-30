/* ══════════════════════════════════════════════════════════════
   MASTERMIND 3D — la guinguette de Francis au crépuscule, le plateau
   incliné, les œufs, les bérets qui cachent le code, et la caméra.
   ══════════════════════════════════════════════════════════════ */
'use strict';
/* Huit teintes bien séparées ; l'ordre est celui des parties enregistrées */
const EGGS = ['#f0202c', '#ff8410', '#ffd21c', '#1fae3f', '#1c86f2', '#7a35e0', '#ff5fb0', '#fff3dc'];
const MARK = { off: '#2a2036', good: '#12e04a', near: '#ff5a08' };

/* ─── Décor ─── */
const World = {
  init() {
    sun.position.set(-7, 17, 15); sun.target.position.set(0, 5, -3); moonLight.position.set(12, 10, -16); moonLight.target.position.set(0, 4, -4);
    this.lamp = new THREE.PointLight(0xffb45e, 22, 22, 1.7); scene.add(this.lamp); const R = seeded(11);
    // Ciel : dégradé, étoiles, lune et voiles de nuages
    const sky = new THREE.Mesh(new THREE.SphereGeometry(190, 32, 20), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: { uTime: U.uTime, m: { value: new THREE.Vector3(-.074, .098, -1).normalize() } },
      vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform float uTime;uniform vec3 m;
        float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        void main(){vec3 v=normalize(d);float y=v.y;
          vec3 c=mix(vec3(1.05,.36,.16),vec3(.62,.12,.27),smoothstep(-.015,.035,y));c=mix(c,vec3(.17,.045,.32),smoothstep(.02,.085,y));c=mix(c,vec3(.035,.018,.14),smoothstep(.07,.19,y));
          vec2 q=vec2(v.x/-v.z,y)*vec2(7.,34.)+vec2(uTime*.006,0.);float cl=n(q)*.55+n(q*2.1+4.)*.3+n(q*4.3)*.15;c=mix(c,vec3(.85,.28,.36),smoothstep(.5,.78,cl)*smoothstep(.16,.04,y)*.5);
          vec2 g=vec2(v.x/-v.z,y)*170.,i=floor(g);float s=h(i),k=.5+.5*sin(uTime*(1.+s*3.)+s*40.);vec2 o=fract(g)-.5-(vec2(h(i+7.),h(i+3.))-.5)*.6;c+=vec3(1.,.93,.85)*step(.93,s)*smoothstep(.16,.02,length(o))*smoothstep(.03,.1,y)*(.5+k)*1.1;
          float a=length(v-m);c+=vec3(1.,.7,.45)*(exp(-a*26.)*.34+exp(-a*80.)*.5);float ds=smoothstep(.0262,.0250,a);vec2 t=(v.xy-m.xy)*58.;c=mix(c,vec3(1.5,1.22,.85)*(.8+.25*smoothstep(.3,.7,n(t+2.)*.65+n(t*2.3)*.35)),ds);
          gl_FragColor=vec4(c,1.);}`
    })); sky.frustumCulled = false; sky.renderOrder = -5; scene.add(sky);
    // Sol, collines, arbres, ferme
    const st = (fn, o) => { const q = mesh(fn, MAT, o); scene.add(q); return q; }, tree = (g, x, z, k, c, c2, y = 0) => { g.at(x, y, z, R() * 6, k); g.cyl(.16, .26, 1.6, '#3d2036', { p: [0, .8, 0], seg: 7 }); for (const [a, b, d, r] of [[0, 2.5, 0, 1.25], [.8, 2, .3, .85], [-.75, 2.05, -.2, .9], [.1, 3.3, 0, .8]]) g.sph(r, c, { p: [a, b, d], seg: 10, seg2: 8, top: c2, sway: .05 }); g.home(); };
    st(g => {
      g.add(new THREE.CylinderGeometry(150, 150, .4, 40), '#1f4a3e', { p: [0, -.2, 0], top: '#2c6a4c' });
      for (const [x, z, a, b, c, t] of [[-46, -96, 46, 13, '#4a2a72', '#a8558e'], [34, -104, 58, 16, '#43256c', '#9a4c8c'], [2, -78, 40, 8.5, '#30305e', '#5a5a94'], [-28, -60, 30, 7, '#1c5a4a', '#46a070'], [30, -58, 30, 7.4, '#1a5446', '#3f9668']]) g.sph(1, c, { s: [a, b, 20], p: [x, 0, z], top: t, seg: 26, seg2: 12 });
      for (const [x, z, k] of [[-11, -47, 1.5], [-15, -49, 1.9], [-7.5, -52, 1.3], [15.5, -46, 1.6], [19, -50, 2], [-24, -44, 1.8], [27, -42, 1.7], [4, -56, 1.2], [-33, -40, 2]]) tree(g, x, z, k * 1.25, '#1c3148', '#4a7f86', 4.2);
    }, { cast: false, recv: false });
    st(g => { // Grange et moulin, fenêtres allumées
      g.at(9.2, 5.6, -45, -.32, 1.15); g.box(6, 4.2, 5, '#8a2234', { p: [0, 2.1, 0], top: '#c43a42' }).gable(6.9, 2.6, 5.8, '#4a2a6a', { p: [0, 4.2, 0], dk: '#34204e' });
      for (const x of [-1.8, 1.8]) g.box(1, 1.1, .1, '#ffa53a', { p: [x, 2.6, 2.52], emit: .8 }).box(.08, 1.1, .14, '#5b1f35', { p: [x, 2.6, 2.54] }).box(1, .08, .14, '#5b1f35', { p: [x, 2.6, 2.54] }); g.box(1.5, 2.3, .12, '#4a1730', { p: [0, 1.15, 2.52] }).cyl(.45, .45, .12, '#ffa53a', { p: [0, 4.9, 2.95], r: [H2, 0, 0], emit: .8 });
      g.at(-9.6, 6, -48, .3, 1.2); g.cyl(1.1, 1.75, 6, '#cdb3dd', { p: [0, 3, 0], seg: 14, top: '#f0dcec' }).cone(1.45, 1.7, '#5a2f7e', { p: [0, 6.8, 0], seg: 14 }).box(.6, .7, .1, '#ffa53a', { p: [0, 3.6, 1.42], emit: .8 }); g.home();
    }, { cast: false });
    this.sails = mesh(g => { for (let i = 0; i < 4; i++) { const a = i * H2; g.box(.14, 3.5, .1, '#3a2050', { p: [Math.sin(a) * 1.7, Math.cos(a) * 1.7, 0], r: [0, 0, -a] }).box(.75, 2.5, .05, '#e8d3ea', { p: [Math.sin(a) * 2.1 + Math.cos(a) * .4, Math.cos(a) * 2.1 - Math.sin(a) * .4, 0], r: [0, 0, -a] }); } g.sph(.24, '#3a2050'); }, MAT, { cast: false }); put(this.sails, -9.15, 12.6, -46.3, .3); this.sails.scale.setScalar(1.2); scene.add(this.sails);
    // Cour de la guinguette, visible autour du plateau sur grand écran
    st(g => {
      for (let i = -14; i <= 14; i++) { const x = i * 1.5; g.rbox(.26, 1.9, .16, '#7a4c78', { p: [x, .9, -14 + Math.cos(i) * .1], r: [0, 0, Math.sin(i * 3) * .04], rad: .07, top: '#b980a8' }); } g.rbox(44, .16, .1, '#8d5a88', { p: [0, 1.3, -13.9], rad: .04 }).rbox(44, .16, .1, '#8d5a88', { p: [0, .65, -13.9], rad: .04 });
      const bale = (x, y, z, r, k = 1) => { g.at(x, y, z, r, k); g.rbox(2.6, 1.3, 1.5, '#d49a3c', { p: [0, .65, 0], rad: .16, top: '#ffd876' }); for (const q of [-.7, .7]) g.box(.08, 1.34, 1.54, '#8a4a2c', { p: [q, .65, 0] }); g.home(); };
      for (const [x, y, z, r, k] of [[-6.4, 0, -6, .3, 1.15], [-8.2, 0, -4.8, -.2, 1.1], [-7.2, 1.45, -5.6, .1, 1.05], [7, 0, -6.6, -.25, 1.15], [8.9, 0, -5.4, .5, 1.1], [-13, 0, -7, .7, 1.2], [13.5, 0, -8, -.5, 1.2]]) bale(x, y, z, r, k);
      const barrel = (x, z) => { g.at(x, 0, z, .4); g.lathe([[.62, 0], [.78, .5], [.82, .85], [.78, 1.2], [.62, 1.7], [.01, 1.7]], '#7a3f22', { top: '#b56a34', seg: 18 }); for (const y of [.35, 1.35]) g.tor(.76, .05, '#5a5468', { p: [0, y, 0], r: [H2, 0, 0], gloss: .8 }); g.home(); }; barrel(6.2, -2.6); barrel(-6.6, -2.4); barrel(7.9, -2.2);
      const pump = (x, z, k) => { g.at(x, 0, z, 1, k); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.sph(.42, '#e0661c', { s: [1, .95, 1], p: [Math.cos(a) * .34, .4, Math.sin(a) * .34], seg: 9, seg2: 7, top: '#ff9a3a', gloss: .3 }); } g.cyl(.06, .1, .3, '#4c6a2c', { p: [0, .86, 0], seg: 6 }).home(); }; pump(5.6, .2, 1.1); pump(-5.7, -.2, 1.25); pump(-6.9, .6, .85); pump(7, .9, .8);
      for (let i = 0; i < 150; i++) { const a = R() * TAU, r = 5.5 + R() * 15, x = Math.cos(a) * r, z = Math.sin(a) * r * .55 - 4; if (Math.abs(x) < 4.6 && z > -7) continue; g.at(x, 0, z, R() * 6, .7 + R() * .8); for (let j = 0; j < 3; j++) g.cone(.06, .55, '#3f6a56', { p: [(j - 1) * .1, .25, 0], r: [0, 0, (1 - j) * .3], seg: 4, sway: .12, top: '#8ccf8a' }); if (i % 3 === 0) g.cyl(.02, .02, .5, '#5a8a66', { p: [.2, .25, 0], seg: 4 }).sph(.12, pick(['#ff9ac8', '#ffe07a', '#c9a0ff']), { p: [.2, .55, 0], seg: 7, seg2: 5, emit: .15, sway: .1 }); } g.home();
      for (const s of [-1, 1]) g.cyl(.14, .2, 16, '#5b3260', { p: [s * 9.2, 8, -8.6], seg: 9, top: '#8b558c' }).sph(.28, '#ffd15a', { p: [s * 9.2, 16.1, -8.6], gloss: 1 });
    });
    // Guirlandes de guinguette : fils et ampoules
    this.bulbs = []; const cols = ['#ffd27a', '#ff8a5a', '#ffe9b8', '#ff7aa8', '#ffd27a', '#9ad8ff']; const line = (y, sag, z, n, o) => { const f = u => [lerp(-9.2, 9.2, u), y - (1 - Math.pow(u * 2 - 1, 2)) * sag, z]; const P = []; for (let i = 0; i <= 30; i++) P.push(f(i / 30)); st(g => { g.tube(P, .025, .025, '#2a1838', { seg: 5 }); for (let i = 1; i < n; i++) { const p = f(i / n); g.cyl(.06, .06, .12, '#2a1838', { p: [p[0], p[1] - .08, p[2]], seg: 7 }).sph(.15, cols[(i + o) % 6], { p: [p[0], p[1] - .26, p[2]], s: [1, 1.2, 1], seg: 10, seg2: 8, emit: 1.9 }); this.bulbs.push(p); } }, { cast: false }); };
    this.garland = scene.children.length; line(16, 2.6, -8.6, 15, 0); line(15.6, 4.2, -9.4, 13, 3); this.gl = scene.children.slice(this.garland);
    // Pile de paille sous Francis : elle suit sa hauteur
    this.perch = mesh(g => { for (const [x, y, r] of [[0, 0, 0], [-1.6, -1.5, .1], [1.6, -1.5, -.1], [0, -3, .05], [-2.6, -3, 0], [2.6, -3, 0], [-1.4, -4.5, 0], [1.4, -4.5, 0]]) { g.at(x, y, 0, r); g.rbox(2.9, 1.5, 2, '#c98f38', { p: [0, -.75, 0], rad: .18, top: '#f6cd6a' }); for (const q of [-.8, .8]) g.box(.09, 1.54, 2.04, '#8a4a2c', { p: [q, -.75, 0] }); } g.home(); }); scene.add(this.perch); this.flyT = 0;
  },
  /** Accroche la guirlande et la pile de paille à la hauteur de Francis */
  settle(y, z) { this.gl.forEach(q => { q.position.set(0, y + 6.2 - 13.4, z + 7.4); }); this.perch.position.set(0, y + .05, z); this.lamp.position.set(0, y + 4.6, z + 4.6); },
  update(dt, t) { this.sails.rotation.z = -t * .35; this.lamp.intensity = 22 + Math.sin(t * 9) * .8 + Math.sin(t * 23) * .6; this.flyT -= dt; if (this.flyT < 0) { this.flyT = calm ? 1.4 : .45; Parts.emit(rnd(-9, 9), rnd(1, 9), rnd(-11, -7), rnd(-.4, .4), rnd(-.1, .4), rnd(-.3, .3), rnd(2.4, 4.5), .3, '#ffe58a', 2.2, 0, 0, 1, 0); } }
};

/* ─── Œufs : une seule famille d'instances, motifs compris ─── */
const eggGeo = (seg = 24, n = 16) => { const P = []; for (let i = 0; i <= n; i++) { const a = PI - i / n * PI, c = Math.cos(a); P.push([Math.max(.0005, .39 * Math.sin(a) * (1 - .17 * c)), c * .5]); } return new Geo().lathe(P, '#ffffff', { seg, gloss: 1 }).build(); };
const eggInst = (N, seg, n) => { const g = eggGeo(seg, n), a = new THREE.InstancedBufferAttribute(new Float32Array(N * 2), 2); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aPat', a); const m = new THREE.InstancedMesh(g, mkMat({}, 'egg'), N); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.setColorAt(0, new THREE.Color(1, 1, 1)); return m; };
const eggThumb = c => { const m = eggInst(1, 40, 26); m.setMatrixAt(0, new THREE.Matrix4()); m.setColorAt(0, _c.set(EGGS[c])); m.geometry.attributes.aPat.setXY(0, c, .05); m.rotation.z = -.16; const g = grp(m), u = Gfx.thumb(g, { ry: -.35, k: .93 }); m.geometry.dispose(); m.material.dispose(); return u; };

/* ─── Plateau ───
   Repère local : x à droite, y vers le haut du plateau, z vers le joueur.
   La proposition en cours reste au plus près du joueur ; une fois jouée, elle
   remonte d'un cran vers Francis. Les rangées se resserrent quand elles s'accumulent. */
const SP = .98, YA = .92, Y0 = 1.72;
const Table = {
  n: 4, max: 12, Ls: 5.6, trays: [], sel: 0, fly: [], seq: null, open: false, secret: null, tilt: -.52,
  init() {
    const g = this.g = new THREE.Group(); g.rotation.x = this.tilt; g.position.set(0, .7, 0); scene.add(g); this.wood = new THREE.Group(); g.add(this.wood);
    this.eggs = eggInst(96); this.eggs.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.add(this.eggs);
    const lg = new Geo().sph(.14, '#ffffff', { seg: 12, seg2: 9, gloss: 1 }).build(); lg.setAttribute('aGlow', new THREE.InstancedBufferAttribute(new Float32Array(70), 1)); this.lamps = new THREE.InstancedMesh(lg, mkMat({}, 'lamp'), 70); this.lamps.frustumCulled = false; this.lamps.setColorAt(0, _c.set('#fff')); g.add(this.lamps);
    this.ring = mesh(q => q.tor(.465, .036, '#ffc21a', { emit: .42, seg: 34, s: [1, 1.12, 1] }), MAT, { cast: false }); g.add(this.ring); this.beam = mesh(q => q.tor(.47, .07, '#fff2c0', { emit: 1.7, seg: 30, s: [1, 1.12, 1] }), MAT, { cast: false }); this.beam.visible = false; g.add(this.beam);
    // Bérets : l'œuf secret est dessous
    this.bg = new Geo(); { const b = this.bg; b.lathe([[.3, -.02], [.42, 0], [.5, .1], [.485, .19], [.4, .29], [.26, .36], [.12, .39], [.01, .395]], '#2458b8', { top: '#5b98f5', seg: 26, gloss: .35 }).tor(.34, .045, '#15305f', { p: [0, 0, 0], r: [H2, 0, 0], seg: 22, seg2: 6 }).tube([[0, .38, 0], [-.03, .46, 0], [.02, .52, .02]], .035, .026, '#2458b8', { seg: 7 }); for (const [r, c, d] of [[.13, '#f6f7fc', 0], [.095, '#e0263a', .02], [.055, '#f6f7fc', .04], [.028, '#2456a8', .055]]) b.cyl(r, r, .04, c, { seg: 18, p: [0, .17 + d * .3, .47 + d], r: [H2 - .5, 0, 0], gloss: .6 }); } this.bg = this.bg.build();
    // Numéros gravés
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const x = cv.getContext('2d'); x.font = '92px Lilita,"Arial Rounded MT Bold",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; this.cv = cv; this.numT = new THREE.CanvasTexture(cv); this.numT.generateMipmaps = true; this.numT.minFilter = THREE.LinearMipmapLinearFilter; this.numM = new THREE.MeshBasicMaterial({ map: this.numT, transparent: true, depthWrite: false, color: new THREE.Color('#ffcf7a') });
    this.nums = Array.from({ length: 12 }, (_, i) => { const p = new THREE.PlaneGeometry(.52, .52), u = p.attributes.uv; for (let k = 0; k < 4; k++) u.setXY(k, (i % 6 + u.getX(k)) / 6 * .9375, (i < 6 ? .5 : 0) + u.getY(k) * .5); const m = new THREE.Mesh(p, this.numM); m.visible = false; m.renderOrder = 2; g.add(m); return m; });
    const ec = this.ec = document.createElement('canvas'); ec.width = ec.height = 512; this.embT = new THREE.CanvasTexture(ec); this.emb = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.embT, transparent: true, depthWrite: false, opacity: .3, color: new THREE.Color('#ffcf7a') })); this.emb.renderOrder = 1; g.add(this.emb);
    this.paintNums(); if (document.fonts && document.fonts.load) document.fonts.load('92px Lilita').then(() => this.paintNums()).catch(() => {});
    this.berets = []; this.build(4, 12, 5.6);
  },
  paintNums() { const x = this.cv.getContext('2d'); x.clearRect(0, 0, 512, 128); x.font = '58px Lilita,"Arial Rounded MT Bold",sans-serif'; for (let i = 0; i < 12; i++) x.fillText(i + 1, (i % 6 + .5) * 80, (i < 6 ? 33 : 97)); this.numT.needsUpdate = true; this.paintEmblem(); },
  /** Broderie au centre du velours : un œuf mystère entre deux lauriers */
  paintEmblem() {
    const x = this.ec.getContext('2d'); x.clearRect(0, 0, 512, 512); x.strokeStyle = x.fillStyle = '#fff'; x.lineCap = 'round'; x.lineWidth = 9; x.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, c = Math.cos(a), r = 108 * Math.sin(a) * (1 - .17 * c), y = 250 - c * 138; i ? x.lineTo(256 + r, y) : x.moveTo(256 + r, y); } x.stroke(); x.setLineDash([3, 17]); x.lineWidth = 5; x.beginPath(); x.ellipse(256, 254, 88, 116, 0, 0, TAU); x.stroke(); x.setLineDash([]);
    x.font = '170px Lilita,"Arial Rounded MT Bold",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 256, 262);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const a = .35 + i * .27, r = 205, px = 256 + s * Math.sin(a) * r, py = 250 + Math.cos(a) * r; x.save(); x.translate(px, py); x.rotate(s * (-a + PI / 2 + .5) * -1 * 1); x.beginPath(); x.ellipse(0, 0, 27, 10, 0, 0, TAU); x.fill(); x.restore(); }
    this.embT.needsUpdate = true;
  },
  get W() { return this.n * SP + 1.95; }, get ox() { return -.42; }, get ys() { return Y0 + this.Ls + .72; }, get L() { return this.ys + .72; }, get rows() { return Math.ceil(this.n / 2); },
  slotX(i) { return (i - (this.n - 1) / 2) * SP + this.ox; }, get fbX() { return this.slotX(this.n - 1) + SP * .5 + .56; },
  /** Construit le bois pour n cases. Refait seulement si les cotes changent. */
  build(n, max, Ls) {
    this.max = max; if (this.key === n + '/' + Ls.toFixed(2)) return; this.key = n + '/' + Ls.toFixed(2); this.n = n; this.Ls = Ls; const W = this.W, L = this.L;
    for (const c of [...this.wood.children]) { this.wood.remove(c); c.geometry.dispose(); } if (this.plank) { this.g.remove(this.plank); this.plank.geometry.dispose(); this.plank.dispose(); }
    this.wood.add(mesh(g => {
      const w = W / 2 + .3, fr = '#8b5430', ft = '#d6954f';
      g.rbox(W + .5, L + .5, .3, '#4a2418', { p: [0, L / 2 - .1, -.42], rad: .1 });
      // Velours capitonné
      const nx = Math.round(W * 2.2), ny = Math.round(L * 2.2), dx = W / nx, dy = L / ny; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = -W / 2 + i * dx, y = j * dy - .05, X = -W / 2 + (i + 1) * dx, Y = (j + 1) * dy - .05, cx = x + dx / 2, cy = y + dy / 2, k = (i + j) % 2, h = -.2; g.tri([x, y, h], [X, y, h], [cx, cy, h - .05], k ? '#4a2c96' : '#5533a6').tri([X, y, h], [X, Y, h], [cx, cy, h - .05], k ? '#40258a' : '#4a2c98').tri([X, Y, h], [x, Y, h], [cx, cy, h - .05], k ? '#331c72' : '#3d2484').tri([x, Y, h], [x, y, h], [cx, cy, h - .05], k ? '#40258a' : '#4a2c98'); }
      // Cadre mouluré, coins de laiton
      for (const s of [-1, 1]) g.rbox(.46, L + .72, .56, fr, { p: [s * w, L / 2 - .1, -.16], rad: .15, top: ft }).rbox(.1, L + .1, .1, '#ffcf5a', { p: [s * (w - .2), L / 2 - .1, .1], rad: .04, gloss: 1 });
      g.rbox(W + 1.06, .46, .58, fr, { p: [0, -.24, -.16], rad: .15, top: ft }).rbox(W + 1.06, .5, .58, fr, { p: [0, L + .04, -.16], rad: .15, top: ft }); g.rbox(W + .2, .1, .1, '#ffcf5a', { p: [0, .0, .1], rad: .04, gloss: 1 }).rbox(W + .2, .1, .1, '#ffcf5a', { p: [0, L - .2, .1], rad: .04, gloss: 1 });
      for (const s of [-1, 1]) for (const y of [-.24, L + .04]) g.rbox(.62, .62, .64, '#f2b63c', { p: [s * w, y, -.15], rad: .2, gloss: 1, top: '#ffe08a' }).sph(.1, '#fff0b8', { p: [s * w, y, .19], gloss: 1 });
      // Étagère du code secret
      g.rbox(n * SP + .5, 1.18, .22, '#6d3820', { p: [0, this.ys, -.12], rad: .1, top: '#a8602f' }).rbox(n * SP + .3, .98, .06, '#23123f', { p: [0, this.ys, .0], rad: .03 });
      for (let i = 0; i < n; i++) g.tor(.4, .05, '#f2b63c', { p: [(i - (n - 1) / 2) * SP, this.ys, .04], gloss: 1, seg: 26 }).cyl(.38, .38, .03, '#150a26', { p: [(i - (n - 1) / 2) * SP, this.ys, .03], r: [H2, 0, 0], seg: 24 });
    }));
    const pg = new Geo(); { const g = pg; g.rbox(W - .06, .98, .2, '#9a5a30', { p: [0, 0, -.1], rad: .1, top: '#d08a4c' }); for (let j = 0; j < 3; j++) g.box(W - .5, .012, .01, '#7a4222', { p: [0, -.28 + j * .27, .004] }); for (let i = 0; i < n; i++) g.cyl(.4, .4, .05, '#2a1220', { p: [this.slotX(i), 0, -.012], s: [1, 1, 1.04], r: [H2, 0, 0], seg: 26 }).tor(.41, .045, '#e6a65e', { p: [this.slotX(i), 0, .01], s: [1, 1.04, 1], seg: 28 }); const q = this.fbX, c = this.rows; g.rbox(c * .36 + .2, .84, .07, '#1b1030', { p: [q, 0, .02], rad: .03 }); }
    this.plank = new THREE.InstancedMesh(pg.build(), MAT, 13); this.plank.frustumCulled = false; this.plank.castShadow = this.plank.receiveShadow = true; this.plank.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.plank.setColorAt(0, _c.set('#fff')); this.g.add(this.plank);
    for (const b of this.berets) this.g.remove(b.m); this.berets = Array.from({ length: n }, (_, i) => { const m = new THREE.Mesh(this.bg, MAT); m.castShadow = true; m.frustumCulled = false; this.g.add(m); return { m, z: new Spring(0, 150, 11), r: new Spring(0, 150, 12), gone: 0, t: 0, vx: 0 }; });
    { const k = Math.min(W * .72, Ls * .8); this.emb.scale.setScalar(k); this.emb.position.set(0, Y0 + Ls * .53, -.17); }
    this.place();
  },
  /** Francis se tient derrière le bord supérieur */
  place() { this.g.updateMatrixWorld(true); const p = _v.set(0, this.L, 0).applyMatrix4(this.g.matrixWorld); Francis.scale = .98; Francis.home = [0, p.y - 1.72, p.z - 1.55]; World.settle(Francis.home[1], Francis.home[2]); sun.target.position.set(0, p.y * .55, p.z * .5); },
  tray(eggs) { return { eggs: eggs || new Array(this.n).fill(null), y: new Spring(YA, 150, 19), s: new Spring(1, 170, 17), z: new Spring(0, 190, 13), fb: null, lit: 0, lamps: [] }; },
  egg(c, from, dur = .42) { const k = new Spring(from ? 1 : .2, 240, 12); k.t = 1; return { c, k, from, t: 0, dur, r: new Spring(0, 120, 7), hop: 0 }; },
  /** Nouvelle partie ou reprise */
  start(G, quick) {
    this.n = G.slots; this.build(G.slots, G.maxTries, this.Ls); this.fly = []; this.seq = null; this.open = false; this.secret = null; this.trays = []; this.beam.visible = false; this.over = !!G.phase;
    for (const g of G.guesses) { const t = this.tray(g.pegs.map(c => this.egg(c))); this.score(t, g, true); this.trays.push(t); }
    if (!this.over) { const t = this.tray(G.current.map(c => c == null ? null : this.egg(c))); t.y.v = -2.4; this.trays.push(t); } this.target(true);
    this.berets.forEach((b, i) => { b.gone = 0; b.t = quick ? 0 : -.25 - i * .13; b.z.v = quick ? 0 : 5; b.z.s = 0; b.z.t = 0; b.r.v = 0; b.r.t = 0; b.landed = quick; }); this.sel = G.selIndex;
  },
  get cur() { return this.over ? null : this.trays[this.trays.length - 1]; },
  target(snap) { const past = this.trays.length - (this.over ? 0 : 1), slots = Math.max(1, this.over ? past - 1 : past), p = this.pitch = Math.min(1, this.Ls / slots); this.trays.forEach((t, i) => { const k = past - 1 - i, act = i >= past || this.over && k === 0; t.act = act; t.y.t = act ? YA : Y0 + (this.over ? k - .5 : k + .5) * p; t.s.t = act ? 1.18 : Math.min(.96, p * .97); if (snap && !(act && !this.over)) { t.y.v = t.y.t; t.s.v = t.s.t; } }); },
  score(t, g, now) { t.fb = []; for (let i = 0; i < g.black; i++) t.fb.push('good'); for (let i = 0; i < g.white; i++) t.fb.push('near'); t.lamps = t.fb.map(() => ({ k: new Spring(1, 260, 10), g: now ? .42 : 0 })); if (now) t.lit = t.fb.length; },
  /** Position d'un pixel de l'écran dans le repère du plateau */
  local(sx, sy) { return this.g.worldToLocal(fromScreen(sx, sy, Cam.D - 3)); },
  world(x, y, z) { return new THREE.Vector3(x, y, z).applyMatrix4(this.g.matrixWorld); },
  slotPos(i, up = 0) { const t = this.cur || this.trays[this.trays.length - 1]; return this.world(this.slotX(i), t ? t.y.t : YA, .35 + up); },
  put(i, c, from) { const t = this.cur; if (!t) return; if (t.eggs[i]) this.drop(i); t.eggs[i] = this.egg(c, from || null); },
  drop(i) { const t = this.cur, e = t && t.eggs[i]; if (!e) return; this.fly.push({ c: e.c, x: this.slotX(i), y: t.y.v, z: .5, vx: rnd(-1.5, 1.5), vy: rnd(1, 2), vz: rnd(5, 7), l: .7, k: t.s.v * .82, r: 0, w: rnd(-7, 7) }); t.eggs[i] = null; },
  /** La proposition monte d'un cran, une nouvelle rangée arrive, puis la vérification commence */
  submit(g, last, done) { this.flush(); const t = this.cur; g.pegs.forEach((c, i) => { const e = t.eggs[i]; if (!e || e.c !== c) t.eggs[i] = this.egg(c); else e.from = null; }); this.score(t, g); if (last) this.over = true; else { const n = this.tray(); n.y.v = -2.2; this.trays.push(n); } this.target(); this.seq = { t: 0, tr: t, done, i: -1, j: 0, last }; },
  flush() { const q = this.seq; if (!q) return; this.seq = null; this.beam.visible = false; q.tr.lit = q.tr.fb.length; q.tr.lamps.forEach(l => l.g = .42); q.done && q.done(); },
  reveal(secret, win) { this.secret = secret.map(c => ({ c, k: new Spring(.2, 200, 9), hop: 0 })); this.open = true; this.win = win; this.berets.forEach((b, i) => { b.t = -i * .16 - .1; b.gone = 1; b.vx = (i - (this.n - 1) / 2) * 2.7 + rnd(-.8, .8); b.vz = rnd(3, 6); b.vy = rnd(5, 7.5); b.x = b.y = b.zz = 0; }); },
  peek(i, k) { this.berets.forEach((b, j) => { b.r.t = j === i ? k : 0; }); },
  update(dt, t) {
    const E = this.eggs, A = E.geometry.attributes.aPat, Lm = this.lamps, Gw = Lm.geometry.attributes.aGlow, n = this.n; let c = 0, l = 0;
    const egg = (col, x, y, z, k, rx, rz, hot = 0) => { if (c >= 96) return; _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, 0, rz)), _s.setScalar(Math.max(.001, k))); E.setMatrixAt(c, _m); E.setColorAt(c, _c.set(EGGS[col])); A.setXY(c, col, hot); c++; };
    this.trays.forEach((r, ti) => {
      const y = r.y.step(dt), s = Math.max(.01, r.s.step(dt)), z = r.z.step(dt) + (r.act ? .16 : 0); _m.compose(_p.set(0, y, z), _q.identity(), _s.set(r.act ? 1.015 : 1, s, s)); this.plank.setMatrixAt(ti, _m); this.plank.setColorAt(ti, r.act ? _c.setRGB(1.22, 1.16, 1.1) : _c.setRGB(.82, .8, .9));
      const N = this.nums[ti]; if (N) { N.visible = true; N.position.set(-this.W / 2 + .34, y, z + .03); N.scale.setScalar(Math.min(1, s)); }
      r.eggs.forEach((e, i) => {
        if (!e) return; const x = this.slotX(i); let k = e.k.step(dt) * Math.max(.6, s * .82), px = x, py = y, pz = z + .2 * s, rz = e.r.step(dt), rx = .42; e.hop = Math.max(0, e.hop - dt * 3.2); pz += Math.sin(e.hop * PI) * .45;
        if (e.from) { e.t += dt / e.dur; if (e.t >= 1) { e.from = null; e.k.kick(-3.4); e.r.kick(rnd(-4, 4)); r.z.kick(-1.1); if (this.onLand) this.onLand(i); } else { const u = 1 - Math.pow(1 - e.t, 1.7), f = e.from; px = lerp(f.x, x, u); py = lerp(f.y, y, u) + Math.sin(u * PI) * .5; pz = lerp(f.z, pz, u) + Math.sin(u * PI) * 1.9; k *= lerp(1.25, 1, u); rz += (1 - u) * 5; rx += Math.sin(u * PI) * .8; } }
        egg(e.c, px, py, pz, k, rx, rz, e.hop * .5 + (r.act ? .06 : 0));
      });
      const C = this.rows; for (let i = 0; i < n; i++) { const on = r.fb && i < r.lit, q = r.lamps[i], k = q && on ? q.k.step(dt) : 1; if (q && on) q.g = damp(q.g, .42, 3, dt); _m.compose(_p.set(this.fbX + (i % C - (C - 1) / 2) * .36, y + (i < C ? .2 : -.2) * s, z + .07 * s), _q.identity(), _s.setScalar(s * k * (on ? 1.05 : .85))); Lm.setMatrixAt(l, _m); Lm.setColorAt(l, _c.set(on ? MARK[r.fb[i]] : MARK.off)); Gw.setX(l, on ? q.g : r.fizz ? r.fizz * .8 : 0); l++; } if (r.fizz) r.fizz = Math.max(0, r.fizz - dt * 1.4);
    });
    for (let i = this.trays.length; i < 12; i++) this.nums[i].visible = false; this.plank.count = this.trays.length; this.plank.instanceMatrix.needsUpdate = true; this.plank.instanceColor.needsUpdate = true;
    // Œufs jetés
    for (let i = this.fly.length - 1; i >= 0; i--) { const f = this.fly[i]; f.l -= dt; if (f.l <= 0) { this.fly.splice(i, 1); continue; } f.vy -= 24 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.r += f.w * dt; egg(f.c, f.x, f.y, f.z, f.k * smooth(0, .25, f.l), f.r, f.r * .6); }
    // Code secret et bérets
    this.berets.forEach((b, i) => {
      const x = (i - (n - 1) / 2) * SP, m = b.m; b.t += dt; m.visible = true;
      if (b.gone) { if (b.t > 0) { if (b.gone === 1) { b.gone = 2; const p = this.world(x, this.ys, .5); Parts.stars(p.x, p.y, p.z, 7); this.onPop && this.onPop(i); } b.vy -= 19 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.zz += b.vz * dt; } m.position.set(x + (b.x || 0), this.ys - .1 + (b.y || 0), .12 + (b.zz || 0)); m.rotation.set(1.16 + Math.max(0, b.t) * 3, 0, Math.max(0, b.t) * b.vx); m.scale.setScalar(Math.max(.001, .98 * smooth(1.5, 1.1, b.t))); }
      else { if (b.t > 0) { b.z.step(dt); if (!b.landed && b.z.v < .05) { b.landed = true; b.z.s = Math.abs(b.z.s) * .3; const p = this.world(x, this.ys, .3); Parts.burst(p.x, p.y, p.z, 5, { c: ['#d9c2ff', '#ffffff'], v: 2.2, l: .5, s: .3, g: 0, w: 1, o: .5 }); } } const r = clamp(b.r.step(dt), 0, 1.1); m.position.set(x, this.ys - .06 + r * .22 + Math.max(0, b.z.v) * .7, .12 + Math.max(0, b.z.v) + r * .16); m.rotation.set(1.16 + r * .6, 0, Math.sin(t * 1.7 + i) * .025); m.scale.setScalar(b.t > 0 || b.landed ? 1.04 : .001); }
      const e = this.secret && b.gone === 2 && this.secret[i]; if (e) { e.k.t = 1; const h = this.win ? Math.max(0, Math.sin(t * 5 - i * .7)) * .22 : 0; egg(e.c, x, this.ys + h, .26 + h, e.k.step(dt) * .86, .42, this.win ? Math.sin(t * 5 - i * .7) * .12 : 0, .12); }
    });
    E.count = c; E.instanceMatrix.needsUpdate = true; E.instanceColor.needsUpdate = true; A.needsUpdate = true; Lm.count = l; Lm.instanceMatrix.needsUpdate = true; Lm.instanceColor.needsUpdate = true; Gw.needsUpdate = true;
    // Anneau de la case choisie
    const q = this.cur, a = q && this.live; this.ring.visible = !!a; if (a) { const x = this.slotX(this.sel), p = this.ring.position; p.set(damp(p.x, x, 16, dt), q.y.v, q.z.v + .24); this.ring.scale.setScalar(q.s.v * (1 + Math.sin(t * 5) * .035)); }
    this.check(dt);
  },
  /** Vérification : Francis passe chaque œuf en revue, puis les lampes s'allument une à une */
  check(dt) {
    const q = this.seq; if (!q) return; q.t += dt; const r = q.tr, st = .13, T0 = .3, T1 = T0 + this.n * st + .16, dl = .2, i = Math.floor((q.t - T0) / st);
    if (i !== q.i && i >= 0 && i < this.n) { q.i = i; if (r.eggs[i]) r.eggs[i].hop = 1; const p = this.world(this.slotX(i), r.y.v, .4); Francis.lookAt(p, .5); }
    this.beam.visible = q.t > T0 && i < this.n; if (this.beam.visible) { this.beam.position.set(this.slotX(clamp(i, 0, this.n - 1)), r.y.v, r.z.v + .3); this.beam.scale.setScalar(r.s.v); }
    while (q.j < r.fb.length && q.t > T1 + q.j * dl) { const m = r.lamps[q.j]; m.k.kick(9); m.g = 2.6; r.lit = ++q.j; const C = this.rows, k = q.j - 1, p = this.world(this.fbX + (k % C - (C - 1) / 2) * .36, r.y.v + (k < C ? .2 : -.2) * r.s.v, .3); Parts.spark(p.x, p.y, p.z, .5, r.fb[k] === 'good' ? ['#7dffa5', '#1fe85a'] : ['#ffb070', '#ff6a10']); Francis.lookAt(p, .6); }
    if (!r.fb.length && q.t > T1 && !q.f) { q.f = 1; r.fizz = 1; Francis.lookAt(this.world(this.fbX, r.y.v, .3), .7); }
    if (q.t > T1 + Math.max(1, r.fb.length) * dl + .12) { this.seq = null; this.beam.visible = false; q.done && q.done(); }
  }
};

/* ─── Caméra : cadre un groupe de points dans la zone laissée libre par l'interface ─── */
const Cam = {
  D: 30, view: 'menu', rect: null, c: new THREE.Vector3(0, 6, -3), t: new THREE.Vector3(0, 6, -3), tD: 30, pitch: .075, k: 0, sway: 0,
  points() {
    const T = Table, w = T.W / 2 + .62, [, hy, hz] = Francis.home, s = Francis.scale, F = (x, y) => [x * s, hy + y * s, hz], B = (x, y) => { const p = T.world(x, y, .2); return [p.x, p.y, p.z]; };
    if (this.view === 'menu') return [F(-2.45, 6), F(2.45, 6), B(-2.1, T.L - 1.75), B(2.1, T.L - 1.75)];
    if (this.view === 'end') return [F(-2.3, 6.35), F(2.3, 6.35), B(-w, T.L - 2.6), B(w, T.L - 2.6)];
    return [F(-1.7, 5.95), F(1.7, 5.95), B(-w, -.5), B(w, -.5), B(-w, T.L + .2), B(w, T.L + .2)];
  },
  /** r : rectangle libre en pixels {l,t,r,b} */
  fit(view, r, snap) {
    this.view = view; this.rect = r; Francis.room = view === 'end' ? 1 : .55; if (!r || r.b - r.t < 40) return; const th = Math.tan(camera.fov * PI / 360), asp = Gfx.w / Gfx.h, cp = Math.cos(this.pitch), sp = Math.sin(this.pitch), P = this.points();
    const x0 = r.l / Gfx.w * 2 - 1, x1 = r.r / Gfx.w * 2 - 1, y1 = 1 - r.t / Gfx.h * 2, y0 = 1 - r.b / Gfx.h * 2; let D = 30, cx = 0, cy = P.reduce((a, p) => a + p[1], 0) / P.length, cz = P.reduce((a, p) => a + p[2], 0) / P.length;
    for (let i = 0; i < 24; i++) {
      let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of P) { const X = p[0] - cx, Y = p[1] - cy, Z = p[2] - cz, u = Y * cp - Z * sp, z = Math.max(4, D - (Y * sp + Z * cp)), nx = X / (z * th * asp), ny = u / (z * th); a = Math.min(a, nx); b = Math.max(b, nx); c = Math.min(c, ny); d = Math.max(d, ny); }
      D *= clamp(Math.max((b - a) / (x1 - x0), (d - c) / (y1 - y0)), .6, 1.7); cx += ((a + b) / 2 - (x0 + x1) / 2) * D * th * asp; const e = ((c + d) / 2 - (y0 + y1) / 2) * D * th; cy += e * cp; cz -= e * sp;
    }
    this.t.set(cx, cy, cz); this.tD = clamp(D, 8, 120); if (snap) { this.c.copy(this.t); this.D = this.tD; }
  },
  update(dt, t) {
    const k = 3.4; this.c.x = damp(this.c.x, this.t.x, k, dt); this.c.y = damp(this.c.y, this.t.y, k, dt); this.c.z = damp(this.c.z, this.t.z, k, dt); this.D = damp(this.D, this.tD, k, dt); Gfx.shake = Math.max(0, Gfx.shake - dt * 2.2);
    const a = calm ? 0 : Math.sin(t * .23) * .018, p = this.pitch + (calm ? 0 : Math.sin(t * .31) * .006), s = calm ? 0 : Gfx.shake * .25, cp = Math.cos(p), D = this.D; camera.position.set(this.c.x + Math.sin(a) * cp * D + rnd(-1, 1) * s, this.c.y + Math.sin(p) * D + rnd(-1, 1) * s, this.c.z + Math.cos(a) * cp * D); camera.lookAt(this.c.x, this.c.y, this.c.z); camera.updateMatrixWorld();
    U.uSunV.value.copy(sun.position).sub(sun.target.position).normalize().transformDirection(camera.matrixWorldInverse);
  }
};
