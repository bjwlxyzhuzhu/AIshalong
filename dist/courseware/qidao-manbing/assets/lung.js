/* 3D 肺部示意：程序化生成肺叶、支气管树、肺泡与气流粒子。示意用途，非解剖比例。 */
window.Lung3D = (function () {
  const T = window.THREE;
  let renderer, scene, cam, root, host, chartCv, chartCx;
  let lungMats = [], airMat, alvMesh, alvBase = [], heart, pts, ptsPos, parts = [], leafPaths = [];
  let running = false, mode = 'normal', rate = 0.24, phase = 0, last = 0, hist = [];
  let rotY = 0.35, rotX = 0.08, drag = null, auto = true, ready = false;
  const M = {
    normal: { lung: [0.45, 0.78, 1.0], air: [0.72, 0.9, 1.0], pc: [0.6, 0.95, 1.0], con: 0.0, amp: 0.085, trap: 0.0, block: 0.0, obs: 0.0, spasm: 0 },
    asthma: { lung: [1.0, 0.5, 0.48], air: [1.0, 0.42, 0.34], pc: [1.0, 0.7, 0.55], con: 0.62, amp: 0.055, trap: 0.12, block: 0.7, obs: 0.6, spasm: 1 },
    copd:   { lung: [0.78, 0.68, 0.55], air: [0.85, 0.7, 0.52], pc: [0.85, 0.82, 0.7], con: 0.32, amp: 0.035, trap: 0.42, block: 0.3, obs: 1.0, spasm: 0 }
  };
  const cur = JSON.parse(JSON.stringify(M.normal));
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const V = (x, y, z) => new T.Vector3(x, y, z);

  const fresVS = `varying vec3 vN; varying vec3 vV;
    void main(){ vec4 p = vec4(position,1.0);
      #ifdef USE_INSTANCING
        p = instanceMatrix * p; vN = normalize(normalMatrix * mat3(instanceMatrix) * normal);
      #else
        vN = normalize(normalMatrix * normal);
      #endif
      vec4 mv = modelViewMatrix * p; vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
  const fresFS = `uniform vec3 col; uniform float op; varying vec3 vN; varying vec3 vV;
    void main(){ float f = pow(1.0 - abs(dot(normalize(vN), vV)), 2.0);
      gl_FragColor = vec4(col * (0.25 + f * 1.25), op * (0.08 + f * 0.92)); }`;
  const fres = (c, op) => new T.ShaderMaterial({
    uniforms: { col: { value: new T.Color(...c) }, op: { value: op } },
    vertexShader: fresVS, fragmentShader: fresFS, transparent: true, depthWrite: false,
    side: T.DoubleSide, blending: T.AdditiveBlending
  });

  function lungGeo(s) {
    const g = new T.SphereGeometry(1, 72, 56), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const med = x * s < 0; // 靠近纵隔的一侧
      if (y > 0) { const k = 1 - 0.5 * y * y; x *= k; z *= k; }
      if (y < -0.2) { y += 0.42 * Math.max(0, 1 - (x * x + z * z) * 1.6) * (-y); }
      if (med) x *= 0.45;
      if (s > 0 && med && y < 0.15 && y > -0.95 && z > -0.1) x *= 0.55; // 左肺心切迹
      p.setXYZ(i, x * 0.82 + s * 0.92, y * 1.28 + 0.02, z * 0.66);
    }
    g.computeVertexNormals();
    return g;
  }
  const inLung = (q, s) => {
    const dx = (q.x - s * 0.98) / 0.66, dy = (q.y + 0.05) / 1.12, dz = q.z / 0.52;
    return dx * dx + dy * dy + dz * dz < 1;
  };

  function buildTree() {
    const segs = [];
    const add = (pts, r, gen) => segs.push({ curve: new T.CatmullRomCurve3(pts), r, gen });
    const top = V(0, 1.95, 0), car = V(0, 0.95, 0.02);
    add([top, V(0, 1.45, 0.03), car], 0.075, 0);
    const grow = (p0, dir, len, r, gen, s, path) => {
      let end = p0.clone().add(dir.clone().multiplyScalar(len));
      const c = V(s * 0.98, -0.05, 0);
      for (let k = 0; k < 8 && !inLung(end, s); k++) end.lerp(c, 0.25);
      const mid = p0.clone().lerp(end, 0.5).add(V((rnd() - .5) * len * .15, (rnd() - .5) * len * .15, (rnd() - .5) * len * .15));
      add([p0, mid, end], r, gen);
      const np = path.concat([mid, end]);
      if (gen >= 7) { leafPaths.push(np); return; }
      const d = end.clone().sub(p0).normalize();
      const toC = c.clone().sub(end).normalize();
      let perp = V(rnd() - .5, rnd() - .5, rnd() - .5).cross(d).normalize();
      for (const sg of [1, -1]) {
        const a = (gen < 3 ? 0.75 + rnd() * 0.3 : 0.42 + rnd() * 0.25) * sg;
        const nd = d.clone().applyAxisAngle(perp, a).lerp(toC, gen < 3 ? 0.05 : 0.18 + gen * 0.02).normalize();
        grow(end, nd, len * (0.74 + rnd() * 0.08), r * 0.7, gen + 1, s, np);
      }
    };
    grow(car, V(-0.85, -0.45, 0.05).normalize(), 0.55, 0.055, 1, -1, [top, car]);
    grow(car, V(0.88, -0.38, 0.0).normalize(), 0.6, 0.05, 1, 1, [top, car]);
    // 合并为单一几何体，附带中心线与代数属性，用于气道收窄
    const P = [], N = [], C = [], G = [], I = [];
    let off = 0;
    for (const sg of segs) {
      const ts = 10, rs = 10, g = new T.TubeGeometry(sg.curve, ts, sg.r, rs, false);
      const pa = g.attributes.position, na = g.attributes.normal;
      for (let i = 0; i <= ts; i++) {
        const c = sg.curve.getPointAt(i / ts);
        for (let j = 0; j <= rs; j++) {
          const v = i * (rs + 1) + j;
          P.push(pa.getX(v), pa.getY(v), pa.getZ(v)); N.push(na.getX(v), na.getY(v), na.getZ(v));
          C.push(c.x, c.y, c.z); G.push(sg.gen);
        }
      }
      const ix = g.index.array; for (let k = 0; k < ix.length; k++) I.push(ix[k] + off);
      off += pa.count; g.dispose();
    }
    const bg = new T.BufferGeometry();
    bg.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    bg.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    bg.setAttribute('center', new T.Float32BufferAttribute(C, 3));
    bg.setAttribute('gen', new T.Float32BufferAttribute(G, 1));
    bg.setIndex(I);
    airMat = new T.ShaderMaterial({
      uniforms: { col: { value: new T.Color(...M.normal.air) }, con: { value: 0 }, sp: { value: 0 } },
      vertexShader: `attribute vec3 center; attribute float gen; uniform float con; uniform float sp;
        varying vec3 vN; varying vec3 vV; varying float vg;
        void main(){ float k = con * smoothstep(0.5, 5.0, gen) * (0.85 + 0.15 * sp);
          vec3 p = center + (position - center) * (1.0 - k);
          vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(p,1.0);
          vV = normalize(-mv.xyz); vg = gen; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 col; varying vec3 vN; varying vec3 vV; varying float vg;
        void main(){ vec3 n = normalize(vN); float l = 0.45 + 0.55 * max(dot(n, normalize(vec3(0.4,0.7,0.8))), 0.0);
          float f = pow(1.0 - abs(dot(n, vV)), 2.0);
          gl_FragColor = vec4(col * l * (0.7 + 0.3 * (1.0 - vg / 8.0)) + f * 0.35 * col, 1.0); }`
    });
    root.add(new T.Mesh(bg, airMat));
  }

  function buildAlv() {
    const g = new T.SphereGeometry(1, 12, 10);
    const n = leafPaths.length * 5;
    alvMesh = new T.InstancedMesh(g, fres([1, 0.75, 0.75], 0.9), n);
    let k = 0;
    for (const lp of leafPaths) {
      const e = lp[lp.length - 1];
      for (let j = 0; j < 5; j++) {
        const p = e.clone().add(V((rnd() - .5) * .09, (rnd() - .5) * .09, (rnd() - .5) * .09));
        alvBase.push({ p, big: j === 0 });
        k++;
      }
    }
    setAlv('normal');
    root.add(alvMesh);
  }
  function setAlv(m) {
    const o = new T.Object3D();
    alvBase.forEach((a, i) => {
      let s = 0.026;
      if (m === 'copd') s = a.big ? 0.07 : 0.0001; // 肺泡壁破坏，融合成大泡
      if (m === 'asthma') s = 0.022;
      o.position.copy(a.p); o.scale.setScalar(s); o.updateMatrix(); alvMesh.setMatrixAt(i, o.matrix);
    });
    alvMesh.instanceMatrix.needsUpdate = true;
  }

  function buildParts() {
    const n = 900;
    ptsPos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) parts.push({ leaf: Math.floor(rnd() * leafPaths.length), o: rnd(), b: rnd(), j: V((rnd() - .5) * .03, (rnd() - .5) * .03, (rnd() - .5) * .03) });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(ptsPos, 3));
    pts = new T.Points(g, new T.PointsMaterial({ size: 0.035, color: new T.Color(...M.normal.pc), transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false }));
    root.add(pts);
  }
  function along(path, t, out) {
    const f = t * (path.length - 1), i = Math.min(path.length - 2, Math.floor(f)), u = f - i;
    out.copy(path[i]).lerp(path[i + 1], u); return out;
  }

  function vol(ph) {
    const ins = 0.38;
    let vn, vo;
    if (ph < ins) { const e = ph / ins; vn = 0.5 - 0.5 * Math.cos(Math.PI * e); vo = vn; }
    else { const e = (ph - ins) / (1 - ins); vn = 0.5 + 0.5 * Math.cos(Math.PI * e); vo = Math.pow(1 - e, 2.4) * 0.55 + (1 - e) * 0.45 * (1 - e * 0.3); }
    const v = vn + (vo - vn) * cur.obs;
    return cur.trap + (1 - cur.trap) * v;
  }

  function init(el, chart) {
    host = el; chartCv = chart; chartCx = chart.getContext('2d');
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    } catch (e) { el.innerHTML = '<p class="nogl">此设备不支持 WebGL，3D 演示无法显示。</p>'; return false; }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    el.appendChild(renderer.domElement);
    scene = new T.Scene();
    cam = new T.PerspectiveCamera(32, 1, 0.1, 50); cam.position.set(0, 0.05, 7.2);
    root = new T.Group(); scene.add(root);
    lungMats = [fres(M.normal.lung, 0.75), fres(M.normal.lung, 0.75)];
    root.add(new T.Mesh(lungGeo(-1), lungMats[0]), new T.Mesh(lungGeo(1), lungMats[1]));
    heart = new T.Mesh(new T.SphereGeometry(0.27, 32, 24), fres([1, 0.3, 0.35], 0.35));
    heart.position.set(0.14, -0.5, 0.2); heart.scale.set(1, 1.15, 0.9); root.add(heart);
    buildTree(); buildAlv(); buildParts();
    const cv = renderer.domElement;
    cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, ry: rotY, rx: rotX }; auto = false; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (!drag) return; rotY = drag.ry + (e.clientX - drag.x) * 0.008; rotX = Math.max(-0.6, Math.min(0.6, drag.rx + (e.clientY - drag.y) * 0.006)); });
    cv.addEventListener('pointerup', () => { drag = null; });
    cv.addEventListener('dblclick', () => { auto = true; });
    new ResizeObserver(size).observe(el); size();
    ready = true; return true;
  }
  function size() {
    if (!renderer) return;
    const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false);
    renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px';
    cam.aspect = w / h; cam.updateProjectionMatrix();
    chartCv.width = chartCv.clientWidth * 2; chartCv.height = chartCv.clientHeight * 2;
  }

  const tmp = new T.Vector3();
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    const tg = M[mode], a = 1 - Math.pow(0.02, dt);
    for (const k of ['con', 'amp', 'trap', 'block', 'obs', 'spasm']) cur[k] += (tg[k] - cur[k]) * a;
    for (const k of ['lung', 'air', 'pc']) for (let i = 0; i < 3; i++) cur[k][i] += (tg[k][i] - cur[k][i]) * a;
    phase = (phase + dt * rate * (mode === 'asthma' ? 1.35 : 1)) % 1;
    const v = vol(phase);
    const sc = 1 + cur.amp * (v - 0.5) * 2 + cur.trap * 0.09;
    root.scale.set(sc * 1.0, sc * 1.04, sc);
    if (auto) rotY += dt * 0.18;
    root.rotation.set(rotX, rotY, 0);
    lungMats.forEach(m => m.uniforms.col.value.setRGB(...cur.lung));
    airMat.uniforms.col.value.setRGB(...cur.air);
    airMat.uniforms.con.value = cur.con;
    airMat.uniforms.sp.value = cur.spasm * (0.5 + 0.5 * Math.sin(now / 160));
    pts.material.color.setRGB(...cur.pc);
    const hb = 1 + 0.06 * Math.max(0, Math.sin(now / 130)) * (Math.sin(now / 520) > 0 ? 1 : 0.3);
    heart.scale.set(hb, hb * 1.15, hb * 0.9);
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      let t = Math.max(0, Math.min(1, v * 1.25 - p.o * 0.4));
      if (p.b < cur.block) t = Math.min(t, 0.28 + 0.22 * p.o);
      along(leafPaths[p.leaf], t, tmp).add(p.j);
      ptsPos[i * 3] = tmp.x; ptsPos[i * 3 + 1] = tmp.y; ptsPos[i * 3 + 2] = tmp.z;
    }
    pts.geometry.attributes.position.needsUpdate = true;
    renderer.render(scene, cam);
    hist.push(v); if (hist.length > 360) hist.shift();
    drawChart();
  }
  function drawChart() {
    const c = chartCx, W = chartCv.width, H = chartCv.height; if (!W) return;
    c.clearRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; c.setLineDash([8, 8]);
    c.beginPath(); c.moveTo(0, H - 14); c.lineTo(W, H - 14); c.stroke(); c.setLineDash([]);
    const col = cur.pc.map(x => Math.round(x * 255));
    c.strokeStyle = `rgb(${col})`; c.lineWidth = 4; c.beginPath();
    hist.forEach((v, i) => { const x = W - (hist.length - 1 - i) * (W / 359), y = H - 14 - v * (H - 34); i ? c.lineTo(x, y) : c.moveTo(x, y); });
    c.stroke();
  }
  return {
    init, ready: () => ready,
    start() { if (!ready || running) return; running = true; last = 0; requestAnimationFrame(frame); },
    stop() { running = false; },
    setMode(m) { mode = m; setAlv(m); },
    setRate(r) { rate = r; },
    reset() { auto = true; rotX = 0.08; }
  };
})();
