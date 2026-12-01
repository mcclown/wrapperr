// The scenes of the achievements read from Plex's metadata: the old salt, the rare pearl and the albatross. Each is a
// scene as in mock/README.md, for its creature kind, with its card drawn from the creature (it.c) and a sample for
// mock mode. Counts only on cards, never names.

import { THREE_clamp, vs, ease, shotT, settle, seaLocal, shipLocal, mat, smooth, scaleTex, glowSprite, breach, exhale } from "./common.js";

const SCENES = [];
const registerScene = scene => SCENES.push(scene);
export default SCENES;

const titleOf = (api, c) => (c.t === null || c.t === undefined ? null : api.doc.titles[c.t]) || null;
const crews = n => `${n} other ${n === 1 ? "crew" : "crews"}`;

// ---- 1. Old salt: an ancient sea turtle, barnacled and mossy, trailing weed --------------------------------------
registerScene({
  kind: "oldsalt", id: "old-salt", title: "Old salt (ancient sea turtle)", tier: "cine",
  sample: { n: 7, of: 1980, t: 0, held: 5 },
  card: {
    kicker: "Achievement · Old salt",
    title: (it, api) => { const t = titleOf(api, it.c); return t ? t.name + (t.year ? ` (${t.year})` : "") : "An old salt"; },
    emblem: it => `${it.c.n}<small>old films</small>`,
    facts: (it, api) => `${it.c.n} films from before ${it.c.of}` + (titleOf(api, it.c)?.year ? ` · the oldest from ${titleOf(api, it.c).year}` : ""),
  },
  off: 24, part: 0.3, stirR: 12, look: -3.2,
  build(api, it) {
    const { THREE } = api, body = new THREE.Group(), t = new THREE.Group();  // body moves and pitches; t is the turtle
    // The shell: a dome of plates (scutes) in three rings (along the back, the flanks, the rim), each with a paler
    // middle, growth rings and dark seams, mottled with algae, moss and pale scars. Drawn large, and used as its own bump
    // map so the seams sink and the plates stand proud
    const shellTex = api.canvasTexture(1024, 512, (g, w, h) => {
      g.fillStyle = "#24210f"; g.fillRect(0, 0, w, h);
      [[0, 0.3, 5], [0.3, 0.64, 8], [0.64, 1, 13]].forEach(([v0, v1, n], r) => {
        for (let k = 0; k < n; k++) for (const wrap of [0, -w]) {
          const x0 = (k + r * 0.5) / n * w + wrap, x1 = x0 + w / n, y0 = v0 * h, y1 = v1 * h, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
          const l = 0.85 + Math.random() * 0.3, rr = 7, inset = 4;
          const plate = (d) => { g.beginPath(); g.roundRect(x0 + inset + d, y0 + inset + d * 0.7, x1 - x0 - 2 * (inset + d), y1 - y0 - 2 * (inset + d * 0.7), Math.max(2, rr - d * 0.3)); };
          const gr = g.createRadialGradient(cx, cy, 2, cx, cy, Math.max(x1 - x0, y1 - y0) * 0.62);
          gr.addColorStop(0, `rgb(${122 * l | 0},${112 * l | 0},${70 * l | 0})`); gr.addColorStop(1, `rgb(${70 * l | 0},${66 * l | 0},${38 * l | 0})`);
          plate(0); g.fillStyle = gr; g.fill();
          for (let d = 7; d < Math.min(x1 - x0, y1 - y0) * 0.45; d += 6 + Math.random() * 4) {  // growth rings
            plate(d); g.strokeStyle = `rgba(30,26,12,${0.25 + Math.random() * 0.15})`; g.lineWidth = 1.5; g.stroke();
          }
        }
      });
      for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${50 + Math.random() * 50},${60 + Math.random() * 50},${25 + Math.random() * 20},0.22)`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 9, 0, 7); g.fill(); }
      for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(${60 + Math.random() * 40},${100 + Math.random() * 50},40,${0.3 + Math.random() * 0.3})`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h * 0.85, 6 + Math.random() * 26, 4 + Math.random() * 12, Math.random() * 3, 0, 7); g.fill(); }
      for (let k = 0; k < 18; k++) {  // old scars: pale scratches
        const x = Math.random() * w, y = Math.random() * h; g.strokeStyle = "rgba(210,200,160,0.45)"; g.lineWidth = 1 + Math.random() * 2;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10 + Math.random() * 20, y + (Math.random() - 0.5) * 16, x + 25 + Math.random() * 30, y + (Math.random() - 0.5) * 20); g.stroke();
      }
    });
    shellTex.anisotropy = 8;
    const shellGeo = new THREE.SphereGeometry(1, 96, 32, 0, Math.PI * 2, 0, Math.PI / 2), sp = shellGeo.attributes.position;
    for (let k = 0; k < sp.count; k++) {  // a low keel down the middle of the back and the rim turned out a little
      const x = sp.getX(k), y = sp.getY(k), z = sp.getZ(k);
      sp.setY(k, y + 0.06 * Math.exp(-(x * x) / 0.02) * y + 0.04 * Math.max(0, 0.25 - y) * 4);
    }
    shellGeo.computeVertexNormals();
    const shell = new THREE.Mesh(shellGeo, new THREE.MeshStandardMaterial({ map: shellTex, bumpMap: shellTex, bumpScale: 2.5, roughness: 0.8 }));
    shell.scale.set(3.6, 2.2, 5); t.add(shell);
    const under = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 16), smooth(api, 0xc8b98a, { map: scaleTex(api, [200, 185, 138], 2, 3) })); under.scale.set(3.4, 0.45, 4.8); t.add(under);
    // Barnacles (volcano-shaped, with their dark openings) and moss clumps over the shell
    const barn = smooth(api, 0xb9b2a0, { roughness: 0.95 }), barnDark = smooth(api, 0x6d6658, { roughness: 0.95 }), hole = new THREE.MeshBasicMaterial({ color: 0x1a1710 });
    const mosses = [0x3f5a24, 0x4d6b2e, 0x5a7432].map(c => smooth(api, c, { roughness: 1 }));
    const lump = (r) => {  // a clump: a sphere pushed in and out by a few overlapping ripples
      const geo = new THREE.IcosahedronGeometry(r, 4), q = geo.attributes.position, ph = Math.random() * 9;
      for (let j = 0; j < q.count; j++) {
        const x = q.getX(j) / r, y = q.getY(j) / r, z = q.getZ(j) / r;
        const s = 1 + 0.18 * Math.sin(x * 7 + ph) * Math.sin(z * 6 - ph) + 0.08 * Math.sin(y * 17 + x * 13 + ph) + 0.05 * Math.sin(z * 23 - y * 19);
        q.setXYZ(j, q.getX(j) * s, q.getY(j) * s, q.getZ(j) * s);
      }
      geo.computeVertexNormals(); return geo;
    };
    for (let k = 0; k < (api.lite ? 40 : 90); k++) {
      const a = Math.random() * Math.PI * 2, th = 0.25 + Math.random() * 1.2;  // over the dome, thickest round the back
      const n = new THREE.Vector3(Math.cos(a) * Math.sin(th), Math.cos(th), Math.sin(a) * Math.sin(th));
      const isMoss = k % 5 === 0, r = 0.08 + Math.random() * 0.1;
      let m;
      if (isMoss) { m = new THREE.Mesh(lump(0.2 + Math.random() * 0.25), mosses[k % 3]); m.scale.y = 0.3; }
      else {  // low, wide, ridged volcanoes, often a few together
        m = new THREE.Group();
        for (let c = 0, cn = Math.random() < 0.4 ? 3 : 1; c < cn; c++) {
          const rr = r * (c ? 0.6 + Math.random() * 0.3 : 1), hh = rr * (0.5 + Math.random() * 0.3), b = new THREE.Group();
          const cone = new THREE.Mesh(new THREE.CylinderGeometry(rr * 0.45, rr, hh, 18, 1, true), Math.random() < 0.25 ? barnDark : barn); cone.position.y = hh / 2; b.add(cone);
          const top = new THREE.Mesh(new THREE.CircleGeometry(rr * 0.45, 18).rotateX(-Math.PI / 2), hole); top.position.y = hh * 0.97; b.add(top);
          if (c) b.position.set((Math.random() - 0.5) * r * 3, 0, (Math.random() - 0.5) * r * 3);
          m.add(b);
        }
      }
      m.position.set(n.x * 3.6, n.y * 2.2, n.z * 5).multiplyScalar(0.985);
      m.lookAt(m.position.clone().add(n.set(n.x / 3.6, n.y / 2.2, n.z / 5)));
      m.rotateX(Math.PI / 2);
      t.add(m);
    }
    // Head, neck and beak; old, heavy, wrinkled and scaled
    const skinTex = scaleTex(api, [125, 120, 88], 1.5, 1.5), paleTex = scaleTex(api, [180, 170, 128], 1.5, 1);
    const skin = smooth(api, 0xffffff, { map: skinTex, bumpMap: skinTex, bumpScale: 1.5, roughness: 0.75 }), skinPale = smooth(api, 0xffffff, { map: paleTex, bumpMap: paleTex, bumpScale: 1.2, roughness: 0.75 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x0d0b08, roughness: 0.15 });
    const head = new THREE.Group(); head.position.set(0, 0.25, -4.8); t.add(head);
    const neckGeo = new THREE.CylinderGeometry(0.75, 0.95, 1.6, 32, 8), np = neckGeo.attributes.position;
    for (let k = 0; k < np.count; k++) {  // folds of loose skin round the neck
      const y = np.getY(k), s = 1 + 0.05 * Math.sin(y * 9) * Math.cos(Math.atan2(np.getZ(k), np.getX(k)) * 3);
      np.setX(k, np.getX(k) * s); np.setZ(k, np.getZ(k) * s);
    }
    neckGeo.computeVertexNormals();
    const neck = new THREE.Mesh(neckGeo, skin); neck.rotation.x = Math.PI / 2; neck.position.z = -0.4; head.add(neck);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), skin); skull.scale.set(0.95, 0.85, 1.25); skull.position.set(0, 0.25, -1.5); head.add(skull);
    const jaw = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), skinPale); jaw.scale.set(0.75, 0.45, 0.9); jaw.position.set(0, -0.2, -1.85); head.add(jaw);
    const horn = smooth(api, 0x5a5238, { roughness: 0.45 });
    const beak = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), horn); beak.scale.set(0.36, 0.3, 0.42); beak.position.set(0, 0.0, -2.55); head.add(beak);
    const hookTip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 24), horn); hookTip.rotation.x = Math.PI - 0.6; hookTip.position.set(0, -0.12, -2.88); head.add(hookTip);
    [-1, 1].forEach(sd => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), dark); e.position.set(sd * 0.72, 0.45, -2.05); head.add(e);
      const lid = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 12, 0, Math.PI * 2, 0, 1.2), skinPale); lid.position.copy(e.position); lid.position.y += 0.04; head.add(lid);
      const low = new THREE.Mesh(new THREE.SphereGeometry(0.23, 24, 12, 0, Math.PI * 2, 2.2, 0.94), skinPale); low.position.copy(e.position); head.add(low); });
    // Flippers: long front ones that row, small back ones; tapered paddles edged with big scales
    const flTex = scaleTex(api, [108, 106, 78], 1.5, 0.7), fl = smooth(api, 0xffffff, { map: flTex, bumpMap: flTex, bumpScale: 1.5, roughness: 0.75 });
    it.flips = [[-1, -2.6, 3.2, 1], [1, -2.6, 3.2, 1], [-1, 3.6, 1.4, 0.6], [1, 3.6, 1.4, 0.6]].map(([sd, z, len, w], k) => {
      const p = new THREE.Group(); p.position.set(sd * 3.1, -0.15, z); t.add(p);
      const geo = new THREE.SphereGeometry(1, 48, 24), gp = geo.attributes.position;
      for (let j = 0; j < gp.count; j++) {  // thick at the root, thin and narrow at the tip, swept back
        const u = (sd * gp.getX(j) + 1) / 2;  // 0 at the root, 1 at the tip
        gp.setY(j, gp.getY(j) * (1.2 - 0.7 * u)); gp.setZ(j, gp.getZ(j) * (1.15 - 0.55 * u * u) + 0.25 * u * u);
      }
      geo.computeVertexNormals();
      const f = new THREE.Mesh(geo, fl); f.scale.set(len, 0.16, w);
      f.position.x = sd * len * 0.85; f.rotation.y = sd * (k < 2 ? -0.45 : 0.6); p.add(f);
      return { p, sd, front: k < 2 };
    });
    // Weed trailing off the back of the shell
    const weedMat = new THREE.MeshStandardMaterial({ color: 0x4f6b26, roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
    it.weed = [];
    for (let k = 0; k < (api.lite ? 5 : 9); k++) {
      const L = 3 + Math.random() * 3.5, geo = new THREE.PlaneGeometry(0.4 + Math.random() * 0.3, L, 1, 10).rotateX(-Math.PI / 2).translate(0, 0, L / 2);
      const m = new THREE.Mesh(geo, k % 3 ? weedMat : new THREE.MeshStandardMaterial({ color: 0x8a9a3a, roughness: 0.9, side: THREE.DoubleSide }));
      const a = (k / 8 - 0.5) * 2.2, y = 1.1 + Math.random() * 0.5, r = Math.sqrt(1 - (y / 2.2) ** 2);  // from the back of the dome
      m.position.set(Math.sin(a) * 3.6 * r, y, Math.cos(a) * 5 * r);
      t.add(m); it.weed.push({ m, base: Float32Array.from(geo.attributes.position.array), L, ph: Math.random() * 6 });
    }
    t.scale.setScalar(1.9);
    body.add(t); it.group.add(body);
    it.body = body; it.turtle = t; it.headG = head; it.head = body;
  },
  onShot(api, it) { it.t0 = api.time; },
  animate(api, it, dt, dd) {
    settle(api, it);
    const T = api.time, up = it.emerge ?? 1, s = shotT(api, it), b = it.body, [p] = vs(api);
    // On a tall screen it is smaller and further out, so the whole turtle (head, flippers and shell) fits the narrow view
    const tall = THREE_clamp((1.3 - api.camera.aspect) / 0.8, 0, 1);
    it.turtle.scale.setScalar(1.9 - 0.6 * tall);
    // Surfaces beside the ship, swims along with it for a while, then dives
    let y = -12 * (1 - up) - 1.3, pitch = 0, z = 0, x = 0;
    if (s >= 0) {
      shipLocal(api, it, 0, 0, 0, p);
      it.alongZ = Math.min(it.alongZ ?? 0, p.z * 0.75 - 2);  // never backs up
      z = it.alongZ; x = -it.side * 3 * ease(s / 4) + it.side * 9 * tall;
      const dive = ease((s - 5.2) / 2);
      y -= dive * 14; pitch = -0.5 * dive + 0.12 * ease((s - 1) / 1) * (1 - ease((s - 3.6) / 1));  // a breath, then nose down
      b.visible = dive < 0.999;
    }
    b.position.set(x, y + Math.sin(T * 0.9) * 0.15, z);
    b.rotation.set(pitch + Math.sin(T * 0.7) * 0.04, it.side * 0.4, Math.sin(T * 0.6) * 0.05);  // turned a little towards the ship
    it.headG.rotation.x = 0.4 * ease((s - 1) / 1) * (1 - ease((s - 3.8) / 1)) + Math.sin(T * 0.8) * 0.05;  // lifts its head to breathe
    const stroke = T * (s >= 0 ? 1.6 : 0.9);
    for (const f of it.flips) {
      if (f.front) { f.p.rotation.z = f.sd * (0.35 * Math.sin(stroke)); f.p.rotation.y = f.sd * 0.3 * Math.cos(stroke); }
      else f.p.rotation.z = f.sd * 0.2 * Math.sin(stroke + 1.5);
    }
    for (const w of it.weed) {  // streaming and waving behind
      const pos = w.m.geometry.attributes.position, a = pos.array;
      for (let k = 0; k < pos.count; k++) {
        const bz = w.base[k * 3 + 2], u = bz / w.L;
        a[k * 3] = w.base[k * 3] + Math.sin(bz * 1.2 - T * 2.2 + w.ph) * 0.45 * u;
        a[k * 3 + 1] = w.base[k * 3 + 1] - Math.min(1, u * 3) * 1.3 + Math.sin(bz * 0.9 - T * 1.7 + w.ph) * 0.15 * u;  // over the rim, then floating
      }
      pos.needsUpdate = true;
    }
  },
  water(api, it, dt) {
    const b = it.body, s = shotT(api, it), [, , p] = vs(api);
    it.group.localToWorld(p.copy(b.position));
    if (!it.popped && (it.emerge ?? 1) > 0.75) {  // the shell breaking the surface: a swell, spray and water off it
      it.popped = true; breach(api, it, b.position.x, b.position.z, 0.8, 90, 4.5, 4, 2.2);
    }
    if (s < 0 || !b.visible) return;
    if (s < 5.5) api.mound(p.x, p.z, 0.35 + 0.25 * Math.sin(api.time * 1.3), 9);  // the swell humps over the shell
    if ((it.foamT = (it.foamT ?? 0) - dt) < 0) {  // foam washing round the shell
      it.foamT = 0.35; const a = Math.random() * 6.28;
      const w = it.group.localToWorld(vs(api)[3].set(b.position.x + Math.cos(a) * 4, 0, b.position.z + Math.sin(a) * 5.5));
      api.churn(w.x, w.z, 0.55, 2.4);
    }
    if (s < 2.5 && Math.random() < dt * 12) api.drip(6, p.clone().setY(p.y + 1.6), api.seaHeight(p.x, p.z), 5);  // pouring off it as it rises
    if (!it.breathed && s > 1.8) { it.breathed = true; it.headG.getWorldPosition(vs(api)[4]); api.spray(30 * api.WET, vs(api)[4].x, vs(api)[4].z, vs(api)[4].y - 0.2, 0.6, 3.5, 0.8); }
    if (!it.dived && s > 5.6) { it.dived = true; api.ring(p.x, p.z, 0.7); api.spray(70 * api.WET, p.x, p.z, api.seaHeight(p.x, p.z), 4, 4, 2); api.churn(p.x, p.z, 1, 5); }
  },
  sfx(api, it, bus) {  // a deep exhale as it breathes, the sea lapping on the shell, a heavy wash as it dives
    const k = api.sfx; let n = 0;
    return () => {
      n++;
      if (n === 1) { k.play("splash", bus, { rate: 0.75, gain: 0.3 }); return 0.9; }
      if (n === 2) { exhale(k, bus, 0.6, 2.6); return 2.2; }
      if (n === 4) { k.play("splash", bus, { rate: 0.6, gain: 0.55 }); k.note("turtle dives"); return 3; }
      k.play("splash", bus, { rate: 0.9 + Math.random() * 0.2, gain: 0.14 }); return 1.2 + Math.random();
    };
  },
});

// ---- 2. Rare pearl: a giant clam on a reef in the shallows, opening on a glowing pearl -----------------------------
// Clams don't float: the reef is on the sea bed and in plain sight all along (hidden: false, no rise), the closed clam
// just part of it; the surprise is it opening on the pearl in the shot
registerScene({
  kind: "pearl", id: "rare-pearl", title: "Rare pearl (giant clam)", tier: "loud",
  sample: { n: 9.7, score: 9.6, of: 2, t: 0, held: 9 },
  card: {
    kicker: "Achievement · Rare pearl",
    title: (it, api) => titleOf(api, it.c)?.name || "A rare pearl",
    poster: (it, api) => { const p = titleOf(api, it.c)?.poster; return p ? api.doc.imageBase + p : ""; },
    emblem: it => `${it.c.n}<small>rating</small>`,
    facts: it => `Rated ${it.c.score} by critics and ${it.c.n} by audiences · ` + (it.c.of ? `only ${crews(it.c.of)} on YarrFlix saw it` : "nobody else on YarrFlix saw it"),
  },
  off: 22, look: -3.6, hidden: false,
  build(api, it) {
    const { THREE } = api, reef = new THREE.Group(); it.group.add(reef); it.reef = reef;
    // A low sandbar with coral and rocks, on a shelf of sand going down to the sea bed
    const r = 7, sand = api.model("patch-sand", r / 3.4) || new THREE.Mesh(new THREE.SphereGeometry(r, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.2, 1), api.mats.sand);
    sand.position.y = -0.35; reef.add(sand, api.foamRing(r * 0.95));
    const shelf = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.05, r * 1.9, 6, 20, 1, true), api.mats.sand); shelf.position.y = -3.4; reef.add(shelf);
    const coral = [0xff7f6a, 0xf2a0c8, 0xb07ad8, 0xffb347, 0x6fd6c4].map(c => mat(api, c, { roughness: 0.7 }));
    for (let k = 0; k < (api.lite ? 10 : 18); k++) {  // branching and round corals round the edge
      const a = k / 18 * Math.PI * 2 + Math.random() * 0.3, rr = r * (0.55 + Math.random() * 0.35), g = new THREE.Group(), m = coral[k % coral.length];
      if (k % 3 === 0) { const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5 + Math.random() * 0.4, 1), m); ball.scale.y = 0.7; g.add(ball); }
      else for (let j = 0; j < 4; j++) { const br = new THREE.Mesh(new THREE.ConeGeometry(0.13, 1 + Math.random() * 0.9, 5), m); br.position.y = 0.4; br.rotation.set((Math.random() - 0.5) * 1.1, 0, (Math.random() - 0.5) * 1.1); g.add(br); }
      g.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr); reef.add(g);
    }
    [[it.side * 4, 3, 0.55, 0], [-it.side * 3.5, -4, 0.45, 2], [it.side * 1.5, -5, 0.35, 4]].forEach(([x, z, k, ry]) => {  // rocks breaking the surface round it
      const rocks = api.model("rocks-sand-a", k); if (rocks) { rocks.position.set(x, -0.1, z); rocks.rotation.y = ry; reef.add(rocks); }
    });
    // The clam: two wavy valves on a hinge at the back, a blue mantle inside, the pearl
    const valveGeo = new THREE.SphereGeometry(1, 36, 10, 0, Math.PI * 2, 0, Math.PI / 2), pv = valveGeo.attributes.position, cols = [];
    for (let k = 0; k < pv.count; k++) {
      const x = pv.getX(k), y = pv.getY(k), z = pv.getZ(k), a = Math.atan2(z, x), rib = Math.cos(a * 7);
      const rim = 1 - y; pv.setXYZ(k, x * (1 + 0.06 * rib), y + rim * rim * 0.28 * rib, z * (1 + 0.06 * rib));  // ribs, and the zigzag lip that interlocks
      const c = 0.78 + 0.16 * rib * rim; cols.push(c, c * 0.97, c * 0.9);
    }
    valveGeo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); valveGeo.computeVertexNormals();
    const shellMat = new THREE.MeshStandardMaterial({ color: 0xf3ead8, vertexColors: true, roughness: 0.6, side: THREE.DoubleSide, flatShading: true });
    const clam = new THREE.Group(); clam.position.set(-it.side * 1.5, 0.5, 0); clam.rotation.y = it.side * Math.PI / 2; clam.scale.setScalar(2.1); reef.add(clam);  // its lips to the ship
    const lower = new THREE.Mesh(valveGeo, shellMat); lower.scale.set(2.4, -1.2, 1.6); clam.add(lower);
    const hinge = new THREE.Group(); hinge.position.set(0, 0, 1.6); clam.add(hinge);
    const upper = new THREE.Mesh(valveGeo, shellMat); upper.scale.set(2.4, 1.1, 1.6); upper.position.z = -1.6; hinge.add(upper);
    const mantleTex = api.canvasTexture(128, 128, (g, w, h) => {
      const grd = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); grd.addColorStop(0, "#1d3f8a"); grd.addColorStop(0.6, "#2aa7c9"); grd.addColorStop(1, "#7d4fc9");
      g.fillStyle = grd; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 90; k++) { g.fillStyle = Math.random() < 0.5 ? "rgba(140,255,240,0.8)" : "rgba(40,20,120,0.6)"; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 2.5, 0, 7); g.fill(); }
    });
    const mantleGeo = new THREE.CircleGeometry(1, 36).rotateX(-Math.PI / 2), pm = mantleGeo.attributes.position;
    for (let k = 1; k < pm.count; k++) { const a = Math.atan2(pm.getZ(k), pm.getX(k)); pm.setY(k, 0.12 * Math.cos(a * 7)); }
    const mantle = new THREE.Mesh(mantleGeo, new THREE.MeshStandardMaterial({ map: mantleTex, roughness: 0.4, emissive: 0x0c2a5a, side: THREE.DoubleSide }));
    mantle.scale.set(2.2, 1, 1.45); mantle.position.y = -0.05; clam.add(mantle);
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), new THREE.MeshStandardMaterial({ color: 0xfff6f0, emissive: 0xffe6f0, emissiveIntensity: 0.2, roughness: 0.15, metalness: 0.1 }));
    pearl.position.set(0, 0.3, 0.2); clam.add(pearl);
    const glow = glowSprite(api, 0xffe9f4, 5, 0); glow.position.copy(pearl.position); clam.add(glow);
    const halo = glowSprite(api, 0xbfe8ff, 14, 0); halo.position.set(0, 1.2, 0.2); clam.add(halo);
    // Light rays slanting down through the water onto it, and glints on the sea round about
    const rayTex = api.canvasTexture(32, 128, (g, w, h) => {
      const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, "rgba(255,250,220,0)"); grd.addColorStop(0.5, "rgba(255,250,220,0.55)"); grd.addColorStop(1, "rgba(255,250,220,0.9)");
      g.fillStyle = grd; g.fillRect(0, 0, w, h);
      const sd = g.createLinearGradient(0, 0, w, 0); sd.addColorStop(0, "rgba(0,0,0,1)"); sd.addColorStop(0.5, "rgba(0,0,0,0)"); sd.addColorStop(1, "rgba(0,0,0,1)");
      g.globalCompositeOperation = "destination-out"; g.fillStyle = sd; g.fillRect(0, 0, w, h);
    });
    it.rays = [];
    for (let k = 0; k < 6; k++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2 + Math.random(), 16), new THREE.MeshBasicMaterial({ map: rayTex, color: 0xfff1c8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      const g = new THREE.Group(); g.position.copy(clam.position).y += 0.6; g.rotation.y = k / 6 * Math.PI; m.position.set((k - 2.5) * 0.7, 8, 0); m.rotation.z = (k - 2.5) * 0.09 + 0.25;
      g.add(m); reef.add(g); it.rays.push({ m, ph: Math.random() * 6 });
    }
    const n = api.lite ? 30 : 60, gp = new Float32Array(n * 3), gc = new Float32Array(n * 3);
    const glints = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ map: api.GLOW_TEX, size: 1.1, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    glints.geometry.setAttribute("position", new THREE.BufferAttribute(gp, 3)); glints.geometry.setAttribute("color", new THREE.BufferAttribute(gc, 3));
    glints.frustumCulled = false; it.group.add(glints);
    it.glints = Array.from({ length: n }, () => ({ a: Math.random() * 6.28, r: 3 + Math.random() * 13, ph: Math.random() * 20, sp: 0.7 + Math.random() }));
    it.glintPts = glints;
    api.isle(it.group, r, 0.15);
    it.clam = clam; it.hinge = hinge; it.pearl = pearl; it.glow = glow; it.halo = halo; it.head = clam;
  },
  onShot(api, it) { it.t0 = api.time; },
  animate(api, it, dt, dd) {
    settle(api, it, 0.15);
    // With a shot it opens in the shot; sailed past (as a highlighted card) it opens over the day before the ship is by
    const T = api.time, s = it.c.tier === "cine" ? shotT(api, it) : (dd + 1.4) * 4;
    const open = s < 0 ? 0 : ease((s - 1.4) / 3), shine = s < 0 ? 0 : ease((s - 2.4) / 2.4);
    it.hinge.rotation.x = 0.95 * open + Math.sin(T * 1.3) * 0.03 * open;  // the front lip lifts
    const pulse = 0.75 + 0.25 * Math.sin(T * 2.2);
    it.pearl.material.emissiveIntensity = 0.2 + 1.6 * shine * pulse;
    it.glow.material.opacity = shine * (0.6 + 0.3 * pulse); it.glow.scale.setScalar(2.2 + 0.8 * pulse);
    it.halo.material.opacity = shine * 0.22;
    for (const r of it.rays) r.m.material.opacity = shine * (0.14 + 0.1 * Math.sin(T * 0.8 + r.ph));
    const gp = it.glintPts.geometry.attributes.position, gc = it.glintPts.geometry.attributes.color;
    it.glints.forEach((g, k) => {  // glints on the water round the reef, twinkling, brighter as it opens
      const x = Math.cos(g.a) * g.r, z = Math.sin(g.a) * g.r, tw = Math.max(0, Math.sin(T * g.sp * 2 + g.ph)) ** 8 * (0.25 + 0.75 * shine);
      gp.setXYZ(k, x, seaLocal(api, it, x, z) + 0.15, z); gc.setXYZ(k, tw, tw * 0.95, tw * 0.8);
      if (tw < 0.01 && Math.random() < dt) { g.a = Math.random() * 6.28; g.r = 3 + Math.random() * 13; }
    });
    gp.needsUpdate = gc.needsUpdate = true;
  },
  water(api, it, dt) {
    const gp = it.group.position;
    if ((it.foamT = (it.foamT ?? 0) - dt) < 0) { it.foamT = 1.4; const a = Math.random() * 6.28; api.churn(gp.x + Math.cos(a) * 7.2, gp.z + Math.sin(a) * 7.2, 0.16, 1.8); }  // the sea breaking gently on the bar
  },
  sfx(api, it, bus) {  // the sea on the sandbar, then a soft chime as it opens and the pearl shines
    const k = api.sfx, sp = k.echo(bus, 0.33, 0.35, 0.4); let n = 0;
    return () => {
      n++;
      if (n === 1) { k.play("splash", bus, { rate: 0.9, gain: 0.3 }); return 1.8; }
      if (n === 2) {
        const at = k.now();
        [1568, 1976, 2349, 3136].forEach((f, j) => k.osc("sine", f, k.env(sp, 0.05, 0.01, 2.8, at + j * 0.16), at + j * 0.16, 3));
        k.bell(sp, 0.05, 2637, at + 0.7); k.note("pearl chime"); return 3.2;
      }
      k.bell(sp, 0.025, [2093, 2637, 3136][n % 3]); k.note("pearl shimmer"); return 2 + Math.random() * 1.5;
    };
  },
});

// ---- 3. Albatross: a big white albatross flying round the ship: beating up into the wind, gliding down banked ---------
function makeAlbatross(api) {  // faces +z (like the gulls), about 11 across the wings
  const { THREE } = api, g = new THREE.Group();
  const white = mat(api, 0xf4f2ec, { roughness: 0.7 }), dark = mat(api, 0x2c2a2a), grey = mat(api, 0xbab6ae);
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), white); body.scale.set(0.5, 0.45, 1.5); g.add(body);
  const head = new THREE.Group(); head.position.set(0, 0.1, 1.15); g.add(head);  // turns on the neck
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 8), white); skull.position.set(0, 0.1, 0.3); head.add(skull);
  const brow = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 4), dark); brow.scale.set(1.6, 0.6, 1); [-1, 1].forEach(sd => { const b = brow.clone(); b.position.set(sd * 0.3, 0.2, 0.45); head.add(b); });
  const bill = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.95, 6), mat(api, 0xf0c3a0)); bill.rotation.x = Math.PI / 2; bill.position.set(0, 0.02, 0.95); head.add(bill);
  const hook = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 4), mat(api, 0xe0a070)); hook.position.set(0, 0, 1.4); head.add(hook);
  const tail = new THREE.Group(); tail.position.set(0, 0.05, -1.2); g.add(tail);  // trims from its root
  const fan = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1, 4), grey); fan.rotation.x = -Math.PI / 2; fan.scale.set(1, 1, 0.25); fan.position.z = -0.5; tail.add(fan);
  // A long narrow wing: a flat tapering blade along +x, leading edge forward (+z)
  const blade = (len, c0, c1, sweep) => {
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(len, sweep); s.lineTo(len, sweep - c1); s.lineTo(0, -c0); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, 0.035, 0);
  };
  const wings = [-1, 1].map(sd => {
    const shoulder = new THREE.Group(), elbow = new THREE.Group(), wrist = new THREE.Group();
    shoulder.position.set(sd * 0.35, 0.15, 0.25); shoulder.scale.x = sd;
    elbow.position.set(2.2, 0, -0.05); wrist.position.set(2.0, 0, -0.25);
    shoulder.add(new THREE.Mesh(blade(2.25, 0.85, 0.7, 0), white), elbow);
    const edge = new THREE.Mesh(blade(2.2, 0.16, 0.14, -0.55), dark); edge.position.y = -0.005; shoulder.add(edge);  // dark trailing edge
    elbow.add(new THREE.Mesh(blade(2.05, 0.7, 0.55, -0.15), white), wrist);
    const e2 = new THREE.Mesh(blade(2, 0.16, 0.14, -0.7), dark); e2.position.y = -0.005; elbow.add(e2);
    wrist.add(new THREE.Mesh(blade(1.6, 0.55, 0.12, -0.35), dark));
    const tip = new THREE.Object3D(); tip.position.set(1.6, 0, -0.4); wrist.add(tip);
    g.add(shoulder);
    return { sd, shoulder, elbow, wrist, tip };
  });
  const feet = [-1, 1].map(sd => {  // tucked back under the tail; let down to brake and steer
    const p = new THREE.Group(); p.position.set(sd * 0.25, -0.35, -1.05); g.add(p);
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.5), mat(api, 0xd8b8b0)); f.position.z = -0.25; p.add(f);
    return p;
  });
  // Corners of every part, to keep the lowest of them clear of the sea
  const low = [];
  g.traverse(o => {
    if (!o.isMesh) return;
    o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox;
    for (let k = 0; k < 8; k++) low.push([o, new THREE.Vector3(k & 1 ? b.max.x : b.min.x, k & 2 ? b.max.y : b.min.y, k & 4 ? b.max.z : b.min.z)]);
  });
  return { g, wings, head, tail, feet, low };
}
// Its flight, in watched seconds (the shot's slow motion taken out). Heights are over the sea under it.
const ALB = { G: 10, SPAN: 6.4, FLAP: 2.9, BEAT: 1.1, TOP: 6, BOTTOM: 10, LO: 0, HI: 10.5 };
// A point on its loop round the ship ([out, aft] in the ship's frame, kept level as the ship rolls) in the group's frame
function albLoop(api, it, th, out) {
  const L = it.loop, x = it.side * (L.x - L.rx * Math.sin(th)), z = L.z + L.rz * Math.cos(th);
  return out.copy(it.shipO).addScaledVector(it.shipR, x).addScaledVector(it.shipA, z);
}
const albH = th => ALB.LO + (ALB.HI - ALB.LO) * (0.5 + 0.5 * Math.cos(th));  // high at the aft turn, low at the forward one
registerScene({
  kind: "albatross", id: "albatross", title: "Albatross (soaring round the mast)", tier: "cine",
  sample: { n: 24, of: 31, held: 3 },
  card: {
    kicker: "Achievement · Albatross", title: "The albatross",
    emblem: it => `${it.c.n}<small>genres</small>`,
    facts: it => `${it.c.n} genres of the ${it.c.of} watched on YarrFlix · among the widest ranges on the server`,
  },
  off: 30, part: 0.4, stirR: 7, look: -4, ahead: 4,
  build(api, it) {
    const { THREE } = api, a = makeAlbatross(api), V3 = () => new THREE.Vector3();
    a.g.scale.setScalar(1.15); it.group.add(a.g); it.bird = a;
    it.eye = new THREE.Group(); it.group.add(it.eye); it.head = it.eye;  // where the crew look: following the bird, kept on their side
    Object.assign(it, { p: V3(), v: V3(), acc: V3(), T: V3(), Tp: V3(), vT: V3(), shipO: V3(), shipR: V3(), shipA: V3(), tmp: V3(), tmp2: V3(),
      m4: new THREE.Matrix4(), slow: 1, aU: 0, aT: 0, bank: 0.3, A: 0, ph: 0, nextFlap: 3, look: [0, 0], mode: "", gap: 9 });
  },
  onShot(api, it) { it.t0 = api.time; it.aU = 0; it.gone = false; it.loop = null; },
  animate(api, it, dt) {
    settle(api, it, 0);
    const { THREE } = api, b = it.bird, g = b.g, crew = api.shot.name === "crew" && api.shot.it === it;
    // Watched time: the world runs slow (towards 0.4) through its shot
    it.slow += ((crew ? 0.4 : 1) - it.slow) * (1 - Math.pow(0.02, dt / it.slow));
    const du = Math.min(dt / it.slow, 0.1); if (du <= 0) return;
    it.aU += du; it.aT += du;
    // The ship's place and heading in the group's frame, level
    shipLocal(api, it, 0, 0, 0, it.shipO);
    shipLocal(api, it, 0, 0, 1, it.shipA).sub(it.shipO).setY(0).normalize();
    shipLocal(api, it, 1, 0, 0, it.shipR).sub(it.shipO).setY(0).normalize(); it.shipO.y = 0;  // and out to starboard
    // Clearance it needs under its body: the lower wingtip when banked, the downstroke when beating, and a little more
    const need = 0.9 + ALB.SPAN * Math.abs(Math.sin(it.bank)) + ALB.FLAP * it.A;
    const T = it.T, mode = it.t0 === undefined ? "skim" : it.gone ? "away" : "loop";
    if (mode === "loop" && !crew && it.aU > 1.5) { it.gone = true; it.goneAt = it.aU; }  // the shot is over: it leaves
    const fresh = it.mode !== mode || api.jumped || !it.started;  // a new leg, a cut or a seek
    if (mode === "skim") {
      // Before: far out over the stirred water, circling low, a wingtip almost in the sea
      const a = it.aT * 0.6;
      T.set(Math.cos(a) * 9, 0, Math.sin(a) * 9);
      T.y = seaLocal(api, it, T.x, T.z) + need + 0.3;
      it.vT.set(-Math.sin(a) * 5.4, 0, Math.cos(a) * 5.4);
    } else if (mode === "loop") {
      if (!it.loop) {  // sized to the screen: further out on a tall one, so the whole bird fits
        const tall = THREE_clamp((1.3 - api.camera.aspect) / 0.8, 0, 1), k = 1 + 0.5 * tall;
        it.loop = { x: 1.6 + 19 * k + 9 * k, z: 9.4 - 10 * k, rx: 9 * k, rz: 12 * k };  // its near leg 19 out from the crew
        let best = it.started ? 1e9 : -1; it.th = 1.9;  // join it at the nearest point (cut straight into the shot: starting up the near leg)
        for (let j = 0; j < 48 && best > 0; j++) { const th = j / 48 * Math.PI * 2, d = albLoop(api, it, th, it.tmp).setY(it.p.y).distanceToSquared(it.p); if (d < best) { best = d; it.th = th; } }
      }
      // Dynamic soaring, round the loop the other way: beating up the near leg into the wind (aft, slowing), turning at
      // the top, gliding down the far leg (forward with the ship, faster and faster), a wingtip over the sea at the bottom
      const L = it.loop, th = it.th, sp = Math.sqrt(ALB.TOP ** 2 + (ALB.BOTTOM ** 2 - ALB.TOP ** 2) * (ALB.HI - albH(th)) / (ALB.HI - ALB.LO));
      const dl = Math.hypot(L.rx * Math.cos(th), L.rz * Math.sin(th), (ALB.HI - ALB.LO) * 0.5 * Math.sin(th));
      it.th -= du * sp / dl;
      albLoop(api, it, it.th, T);
      T.y = seaLocal(api, it, T.x, T.z) + Math.max(albH(it.th), need + 0.45);
      if (fresh) it.vT.subVectors(albLoop(api, it, it.th - 0.05, it.tmp), T).setY(0).multiplyScalar(sp / dl / 0.05);  // along the loop (cut straight into the shot: already flying)
    }
    if (mode !== "away") {
      // Chasing its mark on the path, as a spring: smooth through every change of course
      if (!fresh && mode === "loop") it.vT.subVectors(T, it.Tp).divideScalar(du);
      it.Tp.copy(T);
      if (!it.started || (api.jumped && it.p.distanceTo(T) > 30)) { it.p.copy(T); it.v.copy(it.vT); it.started = true; }  // placed after a seek
      const w = 2.1;
      it.acc.subVectors(T, it.p).multiplyScalar(w * w).addScaledVector(it.tmp.subVectors(it.vT, it.v), 2 * w);
      if (it.acc.length() > 9) it.acc.setLength(9);
    } else {
      // Away: turning out and forward and climbing, leaving the ship behind
      const sp = Math.hypot(it.v.x, it.v.z), want = Math.atan2(it.side * 0.8, -0.6), yaw = Math.atan2(it.v.x, it.v.z);
      const turn = THREE_clamp(Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw)), -0.6, 0.6) * du * THREE_clamp(it.gap / 3, 0.15, 1), ns = sp + (7.5 - sp) * du * 0.6;
      it.tmp.set(Math.sin(yaw + turn) * ns, it.v.y + ((it.aU - it.goneAt < 3 || it.gap < 2.5 ? 1.5 : 0.1) - it.v.y) * du, Math.cos(yaw + turn) * ns);
      it.acc.subVectors(it.tmp, it.v).divideScalar(du);
    }
    it.mode = mode;
    it.v.addScaledVector(it.acc, du); it.p.addScaledVector(it.v, du);
    // Heading along its flight (pitched with it), banked into the turn by its sideways pull
    const f = it.tmp.copy(it.v).normalize(), up = it.tmp2.set(0, 1, 0), left = vs(api)[2].crossVectors(up, f).normalize(), right = -it.acc.dot(left);
    it.bank += (THREE_clamp(Math.atan(right / ALB.G), -1.05, 1.05) - it.bank) * (1 - Math.pow(0.03, du));
    it.m4.makeBasis(left, up.crossVectors(f, left), f); g.quaternion.setFromRotationMatrix(it.m4); g.rotateZ(it.bank);
    // Beating its wings taking off, climbing and slow; otherwise gliding, with a pair of beats now and then
    const speed = it.v.length(), slow = THREE_clamp((7 - speed) / 3, 0, 1);
    let flap = mode === "skim" ? 0 : mode === "loop" ? (it.aU < 2.6 || it.v.y > 0.7 || slow > 0.6 ? 1 : 0) : it.v.y > 0.4 ? 1 : 0;
    if (mode === "skim" && (it.nextFlap -= du) < 0) { if (it.nextFlap < -1.8) it.nextFlap = 6 + Math.random() * 3; else flap = 0.7; }
    const room = (it.p.y - seaLocal(api, it, it.p.x, it.p.z) - 0.6 - 7.1 * Math.abs(Math.sin(it.bank)) - 0.4) / 3.3;
    flap = Math.min(flap, THREE_clamp(room, 0, 1));  // shallower beats low over the sea, or a glide
    if (api.reduced) flap = 0;
    it.A += (flap - it.A) * (1 - Math.pow(0.04, du));
    if (it.A < 0.01) it.ph = 0;
    const ph0 = it.ph; it.ph += du * ALB.BEAT * (it.A > 0.01 ? 1 : 0);
    const c = Math.PI * 2 * it.ph, lift = Math.sin(c), upS = Math.max(0, Math.cos(c)), dnS = Math.max(0, -Math.cos(c)), A = it.A;
    // Glide trim: small movements, the wing flexing up under load in the turns
    const load = Math.min(1, Math.abs(right) / ALB.G), T2 = it.aT;
    b.wings.forEach((wg, j) => {
      const trim = Math.sin(T2 * 1.7 + j * 2) * 0.025 + Math.sin(T2 * 0.63) * 0.02 * wg.sd;
      wg.shoulder.rotation.z = wg.sd * (0.06 + 0.05 * load + trim + A * 0.55 * lift);  // deep, full beats
      wg.shoulder.rotation.y = wg.sd * A * (0.1 * upS - 0.14 * dnS);  // forward on the downstroke
      wg.elbow.rotation.z = -0.05 + 0.04 * load + Math.sin(T2 * 2.3 + j) * 0.015 + A * (0.12 * upS + 0.06 * dnS);
      wg.elbow.rotation.y = A * 0.38 * upS;  // folding at the elbow and wrist on the upstroke
      wg.wrist.rotation.z = 0.06 + 0.1 * load + Math.sin(T2 * 2.9 + j) * 0.02 + A * (0.22 * dnS - 0.4 * upS);
      wg.wrist.rotation.y = A * 0.75 * upS;
    });
    // The body bobs against the beat; the tail and feet trim
    const bob = -0.12 * A * lift;
    b.tail.rotation.x = -0.3 * slow - 0.15 * A + Math.sin(T2 * 1.3) * 0.05 + THREE_clamp(it.v.y * -0.04, -0.15, 0.15);
    b.tail.rotation.z = it.bank * 0.3; b.tail.scale.x = 1 + 0.5 * Math.max(slow, A * 0.6);
    const brake = Math.max(mode === "loop" ? 1 - THREE_clamp(it.aU / 1.6, 0, 1) : 0, slow * 0.7);
    b.feet.forEach((ft, j) => { ft.rotation.x = -(0.08 + 1.1 * brake + Math.sin(T2 * 1.1 + j) * 0.04); ft.rotation.y = it.bank * 0.25 * (j ? 1 : -1); });
    // The head turns a little to look at the ship (at the crew)
    g.position.copy(it.p); g.position.y += bob; g.updateMatrixWorld(true);
    const lp = g.worldToLocal(it.tmp.copy(api.camera.position)), ly = Math.atan2(lp.x, lp.z), lx = Math.atan2(lp.y, Math.hypot(lp.x, lp.z));
    const lk = Math.abs(ly) < 1.9 ? 1 : 0;
    it.look[0] += (THREE_clamp(ly, -0.7, 0.7) * lk - it.look[0]) * (1 - Math.pow(0.1, du)); it.look[1] += (THREE_clamp(lx, -0.4, 0.4) * lk - it.look[1]) * (1 - Math.pow(0.1, du));
    b.head.rotation.set(-it.look[1] * 0.7, it.look[0] * 0.8, 0);
    // Never into the sea: lift it clear if any part of it (a wingtip, the beating wings) would dip below the surface
    g.updateMatrixWorld(true);
    let gap = 1e9;
    for (const [o, c0] of b.low) { const q = vs(api)[3].copy(c0).applyMatrix4(o.matrixWorld); gap = Math.min(gap, q.y - api.seaHeight(q.x, q.z)); }
    if (gap < 0.8) it.v.y = Math.max(it.v.y, (0.8 - gap) * 5);  // eased up as it nears the water, so it climbs rather than jumps
    if (gap < 0.15) { g.position.y += 0.15 - gap; it.p.y += 0.15 - gap; it.v.y = Math.max(it.v.y, 0); g.updateMatrixWorld(true); gap = 0.15; }
    it.gap = gap;
    // A soft whoosh with each downstroke, heard through its shot
    if (it.bus && A > 0.4 && crew && Math.floor(ph0 - 0.25) < Math.floor(it.ph - 0.25) && api.sfx.live()) {
      const k = api.sfx, at = k.now(), d = g.getWorldPosition(it.tmp).distanceTo(api.camera.position), v = 0.16 * A * THREE_clamp(16 / d, 0.25, 1);
      const fl = k.filt("bandpass", 300, 0.8, k.env(it.bus, v, 0.08, 0.35, at)); fl.frequency.setValueAtTime(420, at); fl.frequency.exponentialRampToValueAtTime(200, at + 0.4);
      k.hiss(fl, at, 0.5); k.note("albatross wingbeat");
    }
    // The crew's gaze follows it, a little ahead, and never across the deck
    const e = it.eye.position, sh = shipLocal(api, it, it.side * 4, 0, 0, vs(api)[4]);
    const tgt = vs(api)[5].copy(it.p).addScaledVector(it.v, 0.3); if ((tgt.x - sh.x) * -it.side > 0) tgt.x = sh.x;  // keep to the crew's side of the ship
    if (it.eyeSet && e.distanceTo(tgt) < 30) e.lerp(tgt, 1 - Math.pow(0.02, du)); else { e.copy(tgt); it.eyeSet = true; }
  },
  water(api, it, dt) {  // a wingtip slicing the water as it banks low over it
    if (it.gap > 0.8 || (it.skimT = (it.skimT ?? 0) - dt) > 0) return;
    it.skimT = 0.1;
    const tip = it.bird.wings[it.bank > 0 ? 0 : 1].tip.getWorldPosition(vs(api)[4]), sea = api.seaHeight(tip.x, tip.z);
    if (tip.y - sea < 0.9) { api.churn(tip.x, tip.z, 0.3, 1.2); api.spray(5 * api.WET, tip.x, tip.z, sea, 0.35, 1.6, 0.9); }
  },
  sfx(api, it, bus) {  // a braying call, bill clacks, wind over the wings and (from animate) a whoosh with each wingbeat
    const k = api.sfx, sp = k.echo(bus, 0.28, 0.3, 0.35);
    it.bus = bus;
    const wind = k.env(bus, 0.12, 1.5, 30); k.hiss(k.filt("bandpass", 600, 0.5, wind), k.now(), 30);
    let n = 0;
    return () => {
      n++;
      const at = k.now();
      if (n % 2) {  // "aah-aah-aaaah": a nasal brayed call, rising, the last held
        [[0, 0.22, 420, 520], [0.32, 0.22, 450, 560], [0.66, 0.6, 480, 360]].forEach(([d, len, f0, f1]) => {
          const g = k.env(k.filt("bandpass", 1200, 2.5, sp), 0.16, 0.04, len, at + d), o = k.osc("sawtooth", f0, g, at + d, len + 0.1);
          o.frequency.linearRampToValueAtTime(f1, at + d + len);
        });
        k.note("albatross call"); return 2.4 + Math.random();
      }
      for (let j = 0; j < 7; j++) k.hiss(k.env(k.filt("highpass", 2400, 0.8, bus), 0.12, 0.002, 0.03, at + j * 0.07), at + j * 0.07, 0.06);  // bill clacking
      k.note("albatross clack"); return 1.8 + Math.random();
    };
  },
});
