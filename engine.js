// 3D engine ported directly from Android, X-rayed (Three.js 0.170, orthographic isometric,
// toon shading with ink outlines, CSS2D labels, subtle grid floor, soft shadows).
// Scene kits for Sorting, X-rayed:
//   bars    – 3D sorting bars on a paper tray, with pointers, sorted zones, swap arcs & optional aux[] lane
//   heap    – 3D binary max-heap tree linked directly to its backing array strip
//   compare – 5 side-by-side complexity towers that morph across workload scenarios
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { C } from './colors.js';

export { C };

const FACE = Math.PI / 4;
const AZ = FACE + 0.32;
export const W = (u, v, y = 0) =>
  new THREE.Vector3(u * Math.cos(AZ) + v * Math.sin(AZ), y, -u * Math.sin(AZ) + v * Math.cos(AZ));

const ramp = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]), 3, 1);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
ramp.needsUpdate = true;
const toon = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: ramp, transparent: true, ...o });
const inkMat = () => new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide, transparent: true });

function label(html, cls = 'lbl') {
  const d = document.createElement('div');
  d.className = cls;
  d.innerHTML = html;
  const o = new CSS2DObject(d);
  o.el = d;
  return o;
}

function showL(o, on) {
  o.userData.hide = !on;
  o.visible = on && (o.userData.opv ?? true);
}

function block(w, h, d, color, { r = 0.12, outline = true } = {}) {
  const g = new THREE.Group();
  const mat = toon(color);
  const rad = Math.min(r, h / 2 - 0.001, w / 2 - 0.001, d / 2 - 0.001);
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.max(0.01, rad)), mat);
  m.position.y = h / 2;
  m.castShadow = true;
  g.add(m);
  if (outline) {
    const pad = Math.min(0.08, w * 0.18);
    const ol = new THREE.Mesh(new RoundedBoxGeometry(w + pad, h + pad, d + pad, 3, Math.max(0.01, rad)), inkMat());
    ol.position.y = h / 2;
    g.add(ol);
  }
  g.userData.mat = mat;
  g.userData.mesh = m;
  return g;
}

function flat(w, d, color, h = 0.14) {
  const b = block(w, h, d, color, { r: 0.05, outline: false });
  b.rotation.y = AZ;
  b.children[0].receiveShadow = true;
  b.children[0].castShadow = false;
  return b;
}

function applyOp(o, op) {
  o.traverse((c) => {
    if (c.isCSS2DObject) {
      c.el.style.opacity = op;
      c.userData.opv = op > 0.04;
      c.visible = c.userData.opv && !c.userData.hide;
    } else if (c.material && !c.userData.keep) {
      const m = c.material;
      if (m.userData.base == null) m.userData.base = m.opacity;
      m.opacity = m.userData.base * op;
      c.visible = op > 0.02;
    }
  });
}

function to(o, t) {
  const T = o.userData.T;
  if (t.pos) T.pos = t.pos.isVector3 ? t.pos : W(...t.pos);
  if (t.scale != null) T.scale = t.scale;
  if (t.op != null) T.op = t.op;
  if (t.color) T.color = new THREE.Color(t.color);
  if (t.h != null) T.h = t.h;
  if (t.now) {
    if (T.pos) o.position.copy(T.pos);
    if (T.scale != null) o.scale.setScalar(T.scale);
    if (T.op != null) {
      o.userData.op = T.op;
      applyOp(o, T.op);
    }
    if (T.color && o.userData.mat) o.userData.mat.color.copy(T.color);
    if (T.h != null && o.userData.setH) o.userData.setH(T.h);
  }
}

function makeBarMesh(w, d, color, onHeight = null) {
  const g = new THREE.Group();
  const mat = toon(color);
  const pad = Math.min(0.075, w * 0.18);
  const rad = Math.min(0.08, w * 0.14, d * 0.14);
  const body = new THREE.Mesh(new RoundedBoxGeometry(w, 1, d, 2, Math.max(0.015, rad)), mat);
  body.castShadow = true;
  body.receiveShadow = true;
  const ol = new THREE.Mesh(new RoundedBoxGeometry(w + pad, 1, d + pad, 2, Math.max(0.015, rad)), inkMat());
  const holder = new THREE.Group();
  holder.rotation.y = AZ;
  holder.add(body);
  holder.add(ol);
  g.add(holder);
  g.userData.mat = mat;
  g.userData.mesh = holder;
  g.userData.h = 1;
  g.userData.setH = (h) => {
    const ch = Math.max(0.25, h);
    g.userData.h = ch;
    body.scale.y = ch;
    body.position.y = ch / 2;
    ol.scale.y = ch + pad;
    ol.position.y = ch / 2;
    if (onHeight) onHeight(ch);
  };
  g.userData.setH(1);
  return g;
}

function makeArc(w) {
  const g = new THREE.Group();
  const mat = toon(C.ink);
  w.disposables.push(mat);
  let tube = null;
  let coneA = null;
  let coneB = null;
  const L = label('', 'lbl ref');
  showL(L, false);
  g.add(L);
  w.add(g);

  function clearMeshes() {
    for (const m of [tube, coneA, coneB]) {
      if (m) {
        g.remove(m);
        m.geometry.dispose();
      }
    }
    tube = coneA = coneB = null;
  }

  return {
    set(A, B, text = '', bad = false, bothEnds = false) {
      clearMeshes();
      if (!A || !B) {
        g.visible = false;
        showL(L, false);
        return;
      }
      g.visible = true;
      mat.color.set(bad ? C.red : C.ink);
      const mid = A.clone().lerp(B, 0.5);
      mid.y = Math.max(A.y, B.y) + 1.4;
      const curve = new THREE.QuadraticBezierCurve3(A, mid, B);
      tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.055, 6), mat);
      g.add(tube);
      const tanB = curve.getTangent(1);
      coneB = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 10), mat);
      coneB.position.copy(curve.getPoint(1)).addScaledVector(tanB, -0.1);
      coneB.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tanB);
      g.add(coneB);
      if (bothEnds) {
        const tanA = curve.getTangent(0).negate();
        coneA = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 10), mat);
        coneA.position.copy(curve.getPoint(0)).addScaledVector(tanA, -0.1);
        coneA.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tanA);
        g.add(coneA);
      }
      if (text) {
        L.el.textContent = text;
        L.position.copy(curve.getPoint(0.5)).add(new THREE.Vector3(0, 0.35, 0));
        showL(L, true);
      } else {
        showL(L, false);
      }
    },
  };
}

// ═════════════════════════════════════════════════════════════════
export class World {
  constructor() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.labels = new CSS2DRenderer();
    this.labels.domElement.className = 'labels';
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#f3ede2');
    this.camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 400);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    Object.assign(this.controls, {
      enableDamping: true,
      dampingFactor: 0.08,
      enablePan: false,
      minZoom: 0.65,
      maxZoom: 2.5,
      minPolarAngle: 0.45,
      maxPolarAngle: 1.25,
      minAzimuthAngle: AZ - 0.85,
      maxAzimuthAngle: AZ + 0.85,
    });
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xe6d9c6, 1.55));
    const sun = new THREE.DirectionalLight(0xffffff, 1.55);
    sun.position.set(-8, 22, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 70 });
    sun.shadow.bias = -0.0008;
    sun.shadow.radius = 4;
    this.scene.add(sun);
    const grid = new THREE.GridHelper(140, 140, '#ddd2c1', '#ddd2c1');
    grid.position.y = -0.01;
    this.scene.add(grid);
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.ShadowMaterial({ opacity: 0.11 }));
    sp.rotation.x = -Math.PI / 2;
    sp.receiveShadow = true;
    this.scene.add(sp);
    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.items = [];
    this.ticks = [];
    this.snaps = [];
    this.disposables = [];
    this.time = 0;
    this.clock = new THREE.Clock();
    this.view = { half: 7.4, minHalfW: 9.6, center: [0, 0], y: 2.1 };
    this.ro = new ResizeObserver(() => this.resize());
    this.renderer.setAnimationLoop(() => this.frame());
  }

  mount(host) {
    if (this.host === host) return;
    this.host = host;
    host.appendChild(this.renderer.domElement);
    host.appendChild(this.labels.domElement);
    this.ro.disconnect();
    this.ro.observe(host);
    this.resize();
  }

  setView(v) {
    this.view = { half: 7.4, minHalfW: 9.6, center: [0, 0], y: 2.1, ...v };
    this.resetView();
  }

  resetView() {
    const { center, y } = this.view;
    const c = W(center[0], center[1], y);
    this.controls.target.copy(c);
    this.camera.position.copy(c).add(new THREE.Vector3(Math.sin(AZ), 1.12, Math.cos(AZ)).normalize().multiplyScalar(60));
    this.camera.zoom = 1;
    this.resize();
  }

  resize() {
    if (!this.host) return;
    const w = this.host.clientWidth;
    const h = this.host.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    this.labels.setSize(w, h);
    this.labels.domElement.style.setProperty('--ls', Math.min(1, Math.max(0.78, Math.min(w, h) / 580)).toFixed(3));
    const a = w / h;
    const hh = Math.max(this.view.half, this.view.minHalfW / a);
    Object.assign(this.camera, { left: -hh * a, right: hh * a, top: hh, bottom: -hh });
    this.camera.updateProjectionMatrix();
  }

  clear() {
    this.root.traverse((o) => {
      if (o.isCSS2DObject) o.el.remove();
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });
    for (const d of this.disposables) d.dispose();
    this.root.clear();
    this.items = [];
    this.ticks = [];
    this.snaps = [];
    this.disposables = [];
  }

  add(o, parent = this.root) {
    parent.add(o);
    return o;
  }

  anim(o, parent = this.root) {
    o.userData.T = {};
    o.userData.op = 1;
    this.items.push(o);
    parent.add(o);
    return o;
  }

  frame() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    if (!this.host || !this.host.isConnected) return;
    this.time += dt;
    const k = 1 - Math.exp(-dt * 9);
    for (const o of this.items) {
      const T = o.userData.T;
      if (T.pos) o.position.lerp(T.pos, k);
      if (T.scale != null) o.scale.setScalar(o.scale.x + (T.scale - o.scale.x) * k);
      if (T.op != null && Math.abs(T.op - o.userData.op) > 0.002) {
        o.userData.op += (T.op - o.userData.op) * k;
        applyOp(o, o.userData.op);
      }
      if (T.color && o.userData.mat) o.userData.mat.color.lerp(T.color, k);
      if (T.h != null && o.userData.setH && Math.abs(T.h - o.userData.h) > 0.005) {
        o.userData.setH(o.userData.h + (T.h - o.userData.h) * k);
      }
    }
    for (const f of this.ticks) f(this.time, dt);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.labels.render(this.scene, this.camera);
    if (this.onFrame) this.onFrame();
  }

  screenOf(o, lift = 0) {
    if (!o || o.userData.op < 0.3) return null;
    const p = new THREE.Vector3();
    o.getWorldPosition(p);
    p.y += lift;
    p.project(this.camera);
    return { x: ((p.x + 1) / 2) * this.host.clientWidth, y: ((1 - p.y) / 2) * this.host.clientHeight };
  }

  settle() {
    for (const o of this.items) to(o, { now: true });
    for (const f of this.snaps) f();
  }
}

// ═════════════════════════════════════════════════════════════════
// KIT: bars — 3D sorting bars, pointers, sorted floor zones, swap arcs & optional aux[] lane
const BAR_COL = {
  idle: C.blue,
  compare: C.amber,
  swap: C.leak,
  bad: C.leak,
  write: C.teal,
  key: C.teal,
  pivot: C.purple,
  sorted: C.green,
  ok: C.green,
  dim: C.soft,
  aux: C.peach,
};

function barsKit(w, cfg = {}) {
  const hasAuxLane = !!cfg.auxLane;
  // In isometric projection, +y rises toward -v, so floor labels sit on the +v (front) side.
  // When auxLane is active, keep generous separation so aux bar tops never touch main indices.
  const MAIN_V = hasAuxLane ? -2.4 : -0.4;
  const AUX_V = 3.8;
  const stageGroup = new THREE.Group();
  w.add(stageGroup);

  const zoneGroup = new THREE.Group();
  w.add(zoneGroup);
  const arc = makeArc(w);

  let builtN = 0;
  let bars = [];
  let auxBars = [];
  let mainTray = null;
  let auxTray = null;
  let mainTitle = null;
  let auxTitle = null;
  let slotU = [];
  let curBarD = 1;
  let lastZoneKey = '';

  function clearGroup(grp) {
    grp.traverse((o) => {
      if (o.isCSS2DObject) o.el.remove();
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });
    grp.clear();
  }

  function rebuild(n) {
    const oldSet = new Set([...bars.map((b) => b.g), ...auxBars.map((b) => b.g)]);
    w.items = w.items.filter((it) => !oldSet.has(it));
    clearGroup(stageGroup);
    clearGroup(zoneGroup);
    lastZoneKey = '';
    bars = [];
    auxBars = [];
    builtN = n;

    const span = Math.min(13.2, Math.max(7.2, n * 1.55));
    const step = span / n;
    const barW = Math.min(1.18, Math.max(0.22, step * 0.72));
    const barD = Math.min(1.18, Math.max(0.42, barW));
    curBarD = barD;
    const u0 = -span / 2 + step / 2;
    slotU = Array.from({ length: n }, (_, i) => u0 + i * step);

    mainTray = flat(span + 1.4, barD + 1.4, '#ebe1cf', 0.16);
    mainTray.position.copy(W(0, MAIN_V));
    stageGroup.add(mainTray);

    // Place tray badge cleanly in front of the tray so bars and SVG wires never collide with it
    mainTitle = label(cfg.trayLabel || 'array a[]', 'lbl zone');
    mainTitle.center.set(0, 0.5);
    mainTitle.position.copy(W(-span / 2 - 0.5, MAIN_V + barD / 2 + (hasAuxLane ? 2.15 : 2.75), 0.18));
    stageGroup.add(mainTitle);

    if (hasAuxLane) {
      auxTray = flat(span + 1.4, barD + 1.2, '#e6dac6', 0.14);
      auxTray.position.copy(W(0, AUX_V));
      stageGroup.add(auxTray);
      auxTitle = label('aux[] buffer', 'lbl zone');
      auxTitle.center.set(0, 0.5);
      auxTitle.position.copy(W(-span / 2 - 0.5, AUX_V + barD / 2 + 1.15, 0.18));
      stageGroup.add(auxTitle);
    }

    for (let i = 0; i < n; i++) {
      const valL = label('', 'lbl msg');
      const g = makeBarMesh(barW, barD, C.blue, (h) => { valL.position.y = h + 0.5; });
      g.position.copy(W(slotU[i], MAIN_V, 0.16));
      w.anim(g, stageGroup);
      valL.position.set(0, g.userData.h + 0.5, 0);
      g.add(valL);

      const idxL = label(`${i}`, 'lbl plain');
      idxL.position.copy(W(slotU[i], MAIN_V + barD / 2 + 0.55, 0.18));
      stageGroup.add(idxL);

      const ptrL = label('', 'tag');
      ptrL.position.copy(W(slotU[i], MAIN_V + barD / 2 + 1.25, 0.28));
      showL(ptrL, false);
      stageGroup.add(ptrL);

      bars.push({ g, valL, idxL, ptrL });

      if (hasAuxLane) {
        const aVal = label('', 'lbl msg');
        const ag = makeBarMesh(barW * 0.9, barD * 0.9, C.peach, (h) => { aVal.position.y = h + 0.44; });
        ag.position.copy(W(slotU[i], AUX_V, 0.14));
        w.anim(ag, stageGroup);
        to(ag, { op: 0, now: true });
        aVal.position.set(0, ag.userData.h + 0.44, 0);
        ag.add(aVal);
        auxBars.push({ g: ag, valL: aVal });
      }
    }
  }

  w.ticks.push((t) => {
    for (let i = 0; i < bars.length; i++) {
      const B = bars[i];
      const st = B.st || 'idle';
      const isHot = st === 'swap' || st === 'bad' || st === 'pivot';
      B.g.userData.mat.emissive.set(st === 'pivot' ? '#6a3fc0' : st === 'swap' || st === 'bad' ? C.red : '#000');
      B.g.userData.mat.emissiveIntensity = isHot ? 0.14 + 0.12 * Math.sin(t * 7) : 0;
    }
  });

  function renderZones(zones, hasPtrs) {
    const key = JSON.stringify({ zones, hasPtrs, builtN });
    if (key === lastZoneKey) return;
    lastZoneKey = key;
    clearGroup(zoneGroup);
    if (!zones || !zones.length || !slotU.length) return;
    const step = slotU.length > 1 ? slotU[1] - slotU[0] : 1.4;
    for (const z of zones) {
      const a = Math.max(0, Math.min(slotU.length - 1, z.from));
      const b = Math.max(a, Math.min(slotU.length - 1, z.to));
      const wd = (b - a + 1) * step;
      const cu = (slotU[a] + slotU[b]) / 2;
      const plate = flat(wd, curBarD + 0.9, z.color || C.green, 0.06);
      plate.position.copy(W(cu, MAIN_V, 0.17));
      zoneGroup.add(plate);
      if (z.label) {
        // Place zone caption cleanly in front of the tray so bars never overlap it
        const L = label(z.label, 'lbl ref');
        L.position.copy(W(cu, MAIN_V + curBarD / 2 + (hasPtrs ? 2.0 : 1.35), 0.22));
        zoneGroup.add(L);
      }
    }
  }

  return {
    find(id) {
      if (!id) return null;
      if (id.startsWith('b:')) {
        const idx = +id.slice(2);
        const B = bars[idx];
        return B ? [B.g, B.g.userData.h + 0.4, B.valL.el.offsetParent ? B.valL.el : null] : null;
      }
      if (id.startsWith('aux:')) {
        const idx = +id.slice(4);
        const B = auxBars[idx];
        return B ? [B.g, B.g.userData.h + 0.4, B.valL.el.offsetParent ? B.valL.el : null] : null;
      }
      return null;
    },
    update(s = {}) {
      const vals = s.values || [];
      if (!vals.length) return;
      const firstBuild = vals.length !== builtN;
      if (firstBuild) rebuild(vals.length);

      const maxVal = Math.max(10, ...vals.map((v) => Math.abs(v)), ...(s.aux || []).filter((v) => v != null).map(Math.abs));
      const hOf = (v) => 0.48 + (Math.max(1, v) / maxVal) * 4.35;
      const n = vals.length;
      const dense = n > 12;
      const showIdx = n <= 12;

      const sortedSet = new Set(s.sorted || []);
      const activeSet = new Set(s.active || []);
      const states = s.states || {};
      const ptrs = s.ptrs || {};
      const hasPtrs = Object.keys(ptrs).length > 0;
      const [rLo, rHi] = s.range || [0, n - 1];

      for (let i = 0; i < n; i++) {
        const B = bars[i];
        let st = states[i];
        if (!st) {
          if (s.pivot === i) st = 'pivot';
          else if (activeSet.has(i)) st = s.type === 'swap' ? 'swap' : s.type === 'write' ? 'write' : 'compare';
          else if (sortedSet.has(i)) st = 'sorted';
          else if (s.range && (i < rLo || i > rHi)) st = 'dim';
          else st = 'idle';
        }
        B.st = st;
        const h = hOf(vals[i]);
        const lift = st === 'swap' || st === 'bad' ? 0.44 : st === 'compare' || st === 'pivot' || st === 'write' || st === 'key' ? 0.22 : 0;
        const op = st === 'dim' ? 0.42 : 1;
        to(B.g, {
          pos: W(slotU[i], MAIN_V, 0.16 + lift),
          h,
          color: BAR_COL[st] || C.blue,
          op,
          now: firstBuild,
        });

        const showVal = !dense || activeSet.has(i) || s.pivot === i || !!ptrs[i];
        B.valL.el.textContent = `${vals[i]}`;
        showL(B.valL, showVal);
        showL(B.idxL, showIdx);

        const p = ptrs[i];
        if (p) {
          const [txt, cls] = Array.isArray(p) ? p : [p, 'ink'];
          B.ptrL.el.textContent = txt;
          B.ptrL.el.className = `tag ${cls === 'bad' ? '' : cls}`;
          showL(B.ptrL, true);
        } else {
          showL(B.ptrL, false);
        }
      }

      if (hasAuxLane) {
        const aux = s.aux || [];
        const hasAnyAux = aux.some((v) => v != null);
        const hasZoneLabels = !!(s.zones && s.zones.some((z) => z.label));
        const auxAct = new Set(s.auxActive || []);
        auxTray.visible = hasAnyAux;
        showL(auxTitle, hasAnyAux);
        // Hide mainTitle while aux lane or zone captions occupy the mid strip
        showL(mainTitle, !hasAnyAux && !hasZoneLabels);
        for (let i = 0; i < n; i++) {
          const AB = auxBars[i];
          const v = aux[i];
          if (v == null) {
            to(AB.g, { op: 0, now: firstBuild });
            showL(AB.valL, false);
          } else {
            const h = hOf(v) * 0.48;
            const hot = auxAct.has(i);
            to(AB.g, {
              pos: W(slotU[i], AUX_V, 0.14 + (hot ? 0.24 : 0)),
              h,
              color: hot ? C.amber : C.peach,
              op: 1,
              now: firstBuild,
            });
            AB.valL.el.textContent = `${v}`;
            showL(AB.valL, !dense || hot);
          }
        }
      }

      if (s.zones) {
        renderZones(s.zones, hasPtrs);
      } else if (s.range && (rLo > 0 || rHi < n - 1)) {
        renderZones([{ from: rLo, to: rHi, color: C.soft2 }], hasPtrs);
      } else {
        renderZones([], hasPtrs);
      }

      if (s.arc && bars[s.arc[0]] && bars[s.arc[1]]) {
        const [aIdx, bIdx, txt, bad] = s.arc;
        const hA = hOf(vals[aIdx]) + 0.85;
        const hB = hOf(vals[bIdx]) + 0.85;
        arc.set(W(slotU[aIdx], MAIN_V, hA), W(slotU[bIdx], MAIN_V, hB), txt || '', !!bad, s.type === 'swap');
      } else {
        arc.set(null, null);
      }
    },
    view: {
      half: hasAuxLane ? 8.6 : 7.2,
      minHalfW: 9.4,
      center: [0, hasAuxLane ? 0.7 : 0.4],
      y: 2.1,
      ...cfg.view,
    },
  };
}

// ═════════════════════════════════════════════════════════════════
// KIT: heap — 3D binary tree synchronized with its flat array representation
function heapKit(w, cfg = {}) {
  const N = Math.max(1, cfg.size || 7);
  const TREE_POS = [
    [0, -4.4, 3.0],
    [-3.2, -1.8, 1.85],
    [3.2, -1.8, 1.85],
    [-4.8, 0.8, 0.65],
    [-1.6, 0.8, 0.65],
    [1.6, 0.8, 0.65],
    [4.8, 0.8, 0.65],
  ];

  const treeFloor = flat(12.6, 7.2, '#ebe1cf', 0.14);
  treeFloor.position.copy(W(0, -1.8));
  w.add(treeFloor);
  // Placed neatly at front-left edge of tree floor, clear of all 7 nodes
  const treeZone = label('max-heap tree', 'lbl zone');
  treeZone.center.set(0, 0.5);
  treeZone.position.copy(W(-6.0, 2.25, 0.2));
  w.add(treeZone);

  const arrFloor = flat(12.6, 2.2, '#e6dac6', 0.14);
  arrFloor.position.copy(W(0, 5.1));
  w.add(arrFloor);
  // Placed cleanly below the backing array index labels
  const arrZone = label('array a[] in memory', 'lbl zone');
  arrZone.position.copy(W(0, 7.05, 0.2));
  w.add(arrZone);

  const arrU = Array.from({ length: N }, (_, i) => (N === 1 ? 0 : -4.8 + (i * 9.6) / (N - 1)));
  const nodes = [];
  const cells = [];
  const edges = [];

  for (let i = 0; i < N; i++) {
    const [tu, tv, ty] = TREE_POS[i];
    const b = block(1.5, 0.88, 1.3, C.blue);
    b.position.copy(W(tu, tv, ty));
    b.rotation.y = FACE;
    w.anim(b);
    const L = label('', 'lbl');
    L.position.set(0, 1.4, 0);
    b.add(L);
    nodes.push({ b, L, home: W(tu, tv, ty) });

    const cL = label('', 'lbl msg');
    const cell = makeBarMesh(1.1, 1.0, C.blue, (h) => { cL.position.y = h + 0.42; });
    cell.position.copy(W(arrU[i], 5.1, 0.15));
    w.anim(cell);
    cL.position.set(0, cell.userData.h + 0.42, 0);
    cell.add(cL);
    const idxL = label(`[${i}]`, 'lbl plain');
    idxL.position.copy(W(arrU[i], 6.05, 0.2));
    w.add(idxL);
    cells.push({ g: cell, L: cL });
  }

  for (let i = 0; i < N; i++) {
    for (const cIdx of [2 * i + 1, 2 * i + 2]) {
      if (cIdx >= N) continue;
      const A = nodes[i].home.clone().add(new THREE.Vector3(0, 0.44, 0));
      const B = nodes[cIdx].home.clone().add(new THREE.Vector3(0, 0.44, 0));
      const curve = new THREE.LineCurve3(A, B);
      const mat = toon(C.ink);
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.055, 6), mat);
      w.anim(mesh);
      mesh.userData.mat = mat;
      edges.push({ p: i, c: cIdx, mesh });
    }
  }

  let cur = {};
  w.ticks.push((t) => {
    for (let i = 0; i < N; i++) {
      const st = (cur.states || {})[i] || 'idle';
      const hot = st === 'swap' || st === 'bad' || st === 'pivot';
      nodes[i].b.userData.mat.emissive.set(st === 'pivot' ? '#6a3fc0' : st === 'swap' || st === 'bad' ? C.red : '#000');
      nodes[i].b.userData.mat.emissiveIntensity = hot ? 0.16 + 0.14 * Math.sin(t * 7) : 0;
    }
  });

  return {
    find(id) {
      if (!id) return null;
      if (id.startsWith('t:')) {
        const i = +id.slice(2);
        return nodes[i] && [nodes[i].b, 1.1, nodes[i].L.el];
      }
      if (id.startsWith('b:')) {
        const i = +id.slice(2);
        return cells[i] && [cells[i].g, cells[i].g.userData.h + 0.3, cells[i].L.el];
      }
      return null;
    },
    update(s = {}) {
      const vals = s.values || [];
      if (!vals.length) return;
      cur = s;
      const heapEnd = s.heapEnd ?? vals.length - 1;
      const states = s.states || {};
      const sorted = new Set(s.sorted || []);
      const tags = s.tags || {};
      const maxV = Math.max(10, ...vals);

      for (let i = 0; i < N; i++) {
        const v = vals[i];
        const inHeap = i <= heapEnd;
        const st = states[i] || (sorted.has(i) ? 'sorted' : 'idle');
        const col = BAR_COL[st] || C.blue;
        const lift = st === 'swap' || st === 'bad' ? 0.32 : st === 'compare' || st === 'pivot' ? 0.18 : 0;

        to(nodes[i].b, {
          pos: nodes[i].home.clone().add(new THREE.Vector3(0, lift, 0)),
          color: col,
          op: inHeap ? 1 : 0.18,
          scale: inHeap ? 1 : 0.82,
        });
        const tg = tags[i];
        const [tTxt, tCls] = Array.isArray(tg) ? tg : [tg, 'ink'];
        nodes[i].L.el.innerHTML = `${v}<small>[${i}]</small>${tTxt ? `<span class="tag ${tCls === 'bad' ? '' : tCls}">${tTxt}</span>` : ''}`;

        const h = 0.45 + (v / maxV) * 2.0;
        to(cells[i].g, {
          pos: W(arrU[i], 5.1, 0.15 + lift * 0.6),
          h,
          color: col,
          op: 1,
        });
        cells[i].L.el.textContent = `${v}`;
      }

      for (const E of edges) {
        const on = E.c <= heapEnd && E.p <= heapEnd;
        const bad = (s.badEdges || []).includes(`${E.p}>${E.c}`);
        const hi = (s.hiEdges || []).includes(`${E.p}>${E.c}`);
        to(E.mesh, { op: on ? 1 : 0.12, color: bad ? C.red : hi ? C.greenD : C.ink });
      }
    },
    view: { half: 9.8, minHalfW: 10.2, center: [0, 0.8], y: 1.95, ...cfg.view },
  };
}

// ═════════════════════════════════════════════════════════════════
// KIT: compare — 5 complexity towers comparing all 5 algorithms side by side
function compareKit(w, cfg = {}) {
  const cols = cfg.cols || [
    { id: 'bubble', label: 'Bubble', color: C.pink },
    { id: 'insertion', label: 'Insertion', color: C.teal },
    { id: 'merge', label: 'Merge', color: C.blue },
    { id: 'quick', label: 'Quick', color: C.purple },
    { id: 'heap', label: 'Heap', color: C.amber },
  ];
  const floor = flat(15.2, 4.4, '#ebe1cf', 0.16);
  floor.position.copy(W(0, 0));
  w.add(floor);
  const zoneL = label('algorithm comparison', 'lbl zone');
  zoneL.position.copy(W(0, 2.85, 0.2));
  w.add(zoneL);

  const items = {};
  const u0 = -6.0;
  const step = 12.0 / (cols.length - 1);
  cols.forEach((c, i) => {
    const topL = label('', 'lbl');
    const g = makeBarMesh(1.45, 1.45, c.color, (h) => { topL.position.y = h + 0.62; });
    g.position.copy(W(u0 + i * step, 0, 0.16));
    w.anim(g);
    topL.position.set(0, g.userData.h + 0.62, 0);
    g.add(topL);
    const botL = label(c.label, 'lbl');
    botL.position.copy(W(u0 + i * step, 1.55, 0.2));
    w.add(botL);
    items[c.id] = { g, topL, botL, defColor: c.color };
  });

  return {
    find: (id) => items[id] && [items[id].g, items[id].g.userData.h + 0.5, items[id].topL.el],
    update(s = {}) {
      if (!s.bars) return;
      zoneL.el.textContent = s.title || 'algorithm comparison';
      const vals = s.bars;
      const maxH = Math.max(1, ...Object.values(vals).map((b) => b.h || 0.5));
      for (const id in items) {
        const it = items[id];
        const d = vals[id] || { h: 1, text: '–' };
        const h = 0.55 + (d.h / maxH) * 4.55;
        const col = d.st ? BAR_COL[d.st] || it.defColor : it.defColor;
        to(it.g, { h, color: col, op: d.st === 'dim' ? 0.4 : 1 });
        const tg = d.tag;
        const [tTxt, tCls] = Array.isArray(tg) ? tg : [tg, 'ink'];
        it.topL.el.innerHTML = `${d.text}${tTxt ? `<span class="tag ${tCls === 'bad' ? '' : tCls}">${tTxt}</span>` : ''}`;
      }
    },
    view: { half: 7.9, minHalfW: 10.6, center: [0, 0.5], y: 2.25, ...cfg.view },
  };
}

export const KITS = { bars: barsKit, heap: heapKit, compare: compareKit };
