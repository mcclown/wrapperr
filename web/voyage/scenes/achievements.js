// The achievement sightings' scenes: the midnight watch, the narwhal and the longest sitting. Each is a scene as in
// mock/README.md, for its creature kind, with its card drawn from the creature (it.c) and a sample creature for mock
// mode (?mock=<id>). Counts only on cards, never names.

import { THREE_clamp, vs, ease, shotT, settle, seaLocal, shipLocal, mat, smooth, scaleTex, glowSprite, breach, exhale } from "./common.js";

const SCENES = [];
const registerScene = scene => SCENES.push(scene);
export default SCENES;

// For the cards: a time of day (minutes after midnight) as 4:58am, a length of time as 10 h 6 m, a creature's title
const clock = m => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, "0")}${m < 720 ? "am" : "pm"}`;
const hm = m => `${Math.floor(m / 60)} h ${Math.round(m % 60)} m`;
const titleName = (api, c) => (c.t === null || c.t === undefined ? null : api.doc.titles[c.t]?.name) || null;
// The achievements the narwhal can stand for, as its card names them
const RAREST = { whale: "Leviathan", chart: "First to chart it", winds: "Trade winds", midnight: "Midnight watch", sitting: "Longest sitting",
  oldsalt: "Old salt", pearl: "Rare pearl", treasure: "Treasure hunt", spoils: "Shared the spoils" };

// ---- 4. Midnight watch: the sea alight with plankton, sparks in the stir, then the bow wave and wake glowing -----------
const SEA_GLOW = 0x3cffd2;
registerScene({
  kind: "midnight", id: "midnight-watch", title: "Midnight watch (sea-glow)", tier: "cine",
  sample: { n: 41, clock: 298, t: 0, held: 5 },  // mock mode: 41 nights, the latest at 4:58am
  card: {
    kicker: "Achievement · Midnight watch", title: "The midnight watch",
    emblem: it => clock(it.c.clock).replace(/(am|pm)$/, "<small>$1</small>"),
    facts: (it, api) => `${it.c.n} nights finished in the small hours · the latest at ${clock(it.c.clock)}` + (titleName(api, it.c) ? `, ${titleName(api, it.c)}` : ""),
  },
  off: 9, part: 0.35, stirR: 16, look: -4, crew: [2.5, 4, 2.5],  // a sailor low at the rail amidships, looking forward along the hull
  build(api, it) {
    const { THREE } = api;
    // Always at night: the weeks round it are made late-night weeks (the sky darkens with late viewing)
    const wk = api.voyage.weeks, from = Math.max(0, Math.floor((it.day - 16) / 7)), to = Math.min(wk.length - 1, Math.ceil((it.day + 10) / 7));
    for (let i = from; i <= to; i++) wk[i][1] = 1;
    // Plankton: points of blue-green light flaring where the hull and wake disturb the water, fading behind
    const n = api.lite ? 600 : 1300, pos = new Float32Array(n * 3).fill(-1e4), col = new Float32Array(n * 3);
    const pts = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ map: api.GLOW_TEX, size: 2.3, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    pts.geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3)); pts.geometry.setAttribute("color", new THREE.BufferAttribute(col, 3));
    pts.frustumCulled = false; it.group.add(pts);
    it.plank = { pts, life: new Float32Array(n), max: new Float32Array(n).fill(1), k: new Float32Array(n), next: 0, n, c: new THREE.Color(SEA_GLOW), hot: new THREE.Color(0xc8fff0) };
    // A soft glow under the surface where the bow cuts through, along the hull on the crew's side, and fainter down the wake
    const patch = s => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: api.GLOW_TEX, color: SEA_GLOW, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); m.scale.set(s[0], 1, s[1]); it.group.add(m); return m; };
    it.bowGlow = patch([7, 9]); it.sideGlow = patch([4, 20]); it.wakeGlow = patch([9, 26]); it.q = new THREE.Quaternion();
    it.eye = new THREE.Group(); it.group.add(it.eye); it.head = it.eye;  // the crew look down along the hull towards the bow wave
  },
  onShot(api, it) { it.t0 = api.time; },
  animate(api, it, dt) {
    settle(api, it, 0);
    const T = api.time, s = shotT(api, it), p = vs(api)[5];  // not [0]: seaLocal() uses that
    shipLocal(api, it, it.side * 8.5, 0, -14, it.eye.position);
    it.eye.position.y = seaLocal(api, it, it.eye.position.x, it.eye.position.z);
    const P = it.plank, pos = P.pts.geometry.attributes.position, col = P.pts.geometry.attributes.color;
    const on = s < 0 ? 0 : ease(s / 1.6), stir = s < 0 ? it.stir ?? 0 : 1;
    const put = (x, z, life, k) => {  // a spark at x, z in the ship's frame
      const i = P.next; P.next = (P.next + 1) % P.n;
      shipLocal(api, it, x, 0, z, p);
      pos.setXYZ(i, p.x, seaLocal(api, it, p.x, p.z) + 0.25, p.z); P.max[i] = P.life[i] = life; P.k[i] = k;
    };
    // The build-up: faint sparks winking on in the water as it stirs, round the hull and out over the stirred patch
    const faint = Math.round(dt * (api.lite ? 90 : 180) * stir * (1 - on) + Math.random() * 0.5);
    for (let k = 0; k < faint; k++) {
      if (Math.random() < 0.55) { const sd = Math.random() < 0.5 ? -1 : 1; put(sd * (2 + Math.random() * 6), -12 + Math.random() * 30, 0.6 + Math.random() * 1.2, 0.6 + Math.random() * 0.4); }
      else {
        const a = Math.random() * 6.283, r = it.mock.stirR * Math.sqrt(Math.random()), i = P.next; P.next = (P.next + 1) % P.n;
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        pos.setXYZ(i, x, seaLocal(api, it, x, z) + 0.25, z); P.max[i] = P.life[i] = 0.6 + Math.random() * 1.4; P.k[i] = 0.7 + Math.random() * 0.5;
      }
    }
    // The shot: brightening and spreading along the bow wave, the waterline and the arms of the wake
    const spawn = Math.round(dt * (api.lite ? 320 : 700) * on);
    for (let k = 0; k < spawn; k++) {
      const r = Math.random(), sd = Math.random() < 0.7 ? it.side : -it.side, wide = 0.6 + 0.4 * on;
      if (r < 0.14) {  // the swirl off the stem, curling out from under the bow
        const a = Math.random() * 4, rr = 0.4 + a * 0.55;
        put(sd * Math.sin(a + T * 2) * rr * 0.7, -11.5 + Math.cos(a + T * 2) * rr * 0.6 + a * 0.6, 1.4 + Math.random() * 1.6, 1.6);
      } else if (r < 0.55) { const z = -11 + Math.random() * 7; put(sd * (0.5 + (z + 11) * 0.55 * wide + Math.random() * 1.2), z, 1 + Math.random() * 2.2, 1); }  // bow wave, flaring off the stem
      else if (r < 0.62) put(sd * (2.3 + Math.random() * 0.9), -4 + Math.random() * 14, 1 + Math.random() * 2.2, 1);  // along the waterline
      else if (r < 0.78) { const z = -8 + Math.random() * 16; put(sd * (3 + (z + 8) * 0.4 * wide + Math.random() * 1.5), z, 0.8 + Math.random() * 1.6, 0.75); }  // the bow wave spreading out from the hull
      else { const z = 10 + Math.random() * 40 * wide; put(sd * ((z - 10) * 0.34 + (Math.random() - 0.5) * 2.2), z, 1 + Math.random() * 2.2, 0.9); }  // the wake's arms
    }
    for (let i = 0; i < P.n; i++) {
      if (P.life[i] <= 0) { col.setXYZ(i, 0, 0, 0); continue; }
      P.life[i] -= dt; const u = Math.max(0, P.life[i] / P.max[i]), x = pos.getX(i), z = pos.getZ(i), K = P.k[i];
      const w = Math.min(1, (1 - u) * 8), b = w * u * u * K * (0.75 + 0.25 * Math.sin(T * 3 + x * 0.3 + z * 0.2));  // winking on, fading, gently pulsing
      const h = Math.max(0, K - 1) * u;  // the swirl's brightest sparks run whiter
      col.setXYZ(i, (P.c.r + (P.hot.r - P.c.r) * h) * b, (P.c.g + (P.hot.g - P.c.g) * h) * b, (P.c.b + (P.hot.b - P.c.b) * h) * b);
      pos.setY(i, seaLocal(api, it, x, z) + 0.25);
    }
    pos.needsUpdate = col.needsUpdate = true;
    // The glow under the bow and down the wake, swelling and pulsing as the shot goes on
    const pulse = 0.8 + 0.2 * Math.sin(T * 2.2);
    shipLocal(api, it, it.side * 1.5, 0, -9.5, it.bowGlow.position); it.bowGlow.position.y = seaLocal(api, it, it.bowGlow.position.x, it.bowGlow.position.z) + 0.15;
    shipLocal(api, it, it.side * 4.2, 0, 1, it.sideGlow.position); it.sideGlow.position.y = seaLocal(api, it, it.sideGlow.position.x, it.sideGlow.position.z) + 0.13;
    shipLocal(api, it, 0, 0, 24, it.wakeGlow.position); it.wakeGlow.position.y = seaLocal(api, it, it.wakeGlow.position.x, it.wakeGlow.position.z) + 0.12;
    api.ship.getWorldQuaternion(it.bowGlow.quaternion).premultiply(it.group.getWorldQuaternion(it.q).invert()); it.wakeGlow.quaternion.copy(it.bowGlow.quaternion); it.sideGlow.quaternion.copy(it.bowGlow.quaternion);
    it.bowGlow.material.opacity = (0.1 * stir + 0.55 * on) * pulse; it.sideGlow.material.opacity = 0.35 * on * pulse; it.wakeGlow.material.opacity = 0.25 * on * pulse;
  },
  sfx(api, it, bus) {  // a soft pulsing chord under it all, the hiss of the bow wave, and glassy notes drifting up
    const k = api.sfx, at = k.now(), pad = k.env(bus, 0.07, 2, 40, at), lp = k.filt("lowpass", 900, 0.6, pad);
    const swell = k.ac.createGain(); swell.gain.value = 0.7; swell.connect(lp); k.wobble(swell.gain, 0.42, 0.3);
    [220, 277.2, 329.6, 440].forEach(f => { const o = k.osc("sine", f, swell, at, 40); k.wobble(o.detune, 0.1 + Math.random() * 0.1, 6); });
    const wash = k.filt("bandpass", 700, 0.6, k.env(bus, 0.05, 3, 40, at)); k.wobble(wash.frequency, 0.3, 250); k.hiss(wash, at, 40);
    const sp = k.echo(bus, 0.4, 0.45, 0.5);
    return () => {
      const f = [880, 1108.7, 1318.5, 1760, 2217.5][Math.floor(Math.random() * 5)], t = k.now();
      k.osc("sine", f, k.env(sp, 0.03, 0.02, 1.8, t), t, 2); k.note("glow note");
      return 0.7 + Math.random() * 1.1;
    };
  },
});

// ---- 5. Narwhal: a small pod surfacing, the leader spyhopping, its spiral tusk to the sky with a gleam running along it
// Each body flexes along a spine (bend() below, every frame): a wave running back from mid-body to the flukes, which
// whip up and down a beat behind it, the head kept steady; a slow sideways sway and a curve into each turn; the back
// arched over the top of each surfacing and sagging through the dip below; flippers paddle and steer; a rear tips the
// head forward.
const NARWHAL_LEN = 7;
function makeNarwhal(api, tusk = true) {  // faces -z, about 7 long, centred
  const { THREE } = api, g = new THREE.Group(); g.rotation.order = "YXZ";  // heading, then pitch, then the bank
  // The body's profile, smoothed through a spline into many rings (a rounded melon at the front, a narrow tail stock)
  const knots = [[0, 0], [0.08, 0.3], [0.4, 0.55], [1, 0.8], [2.2, 1.08], [3.6, 1.2], [5, 1.08], [6.1, 0.72], [6.7, 0.4], [7, 0.12]].map(([y, r]) => new THREE.Vector2(r, y));
  const prof = new THREE.SplineCurve(knots).getPoints(api.lite ? 32 : 56);
  const geo = new THREE.LatheGeometry(prof, api.lite ? 32 : 48).rotateX(-Math.PI / 2).translate(0, 0, NARWHAL_LEN / 2), pv = geo.attributes.position, cols = [];
  const dark = new THREE.Color(0x4b525a), pale = new THREE.Color(0xdfe3e2), c = new THREE.Color();
  for (let k = 0; k < pv.count; k++) {  // dark mottled back, pale spotted belly
    const y = pv.getY(k), x = pv.getX(k), z = pv.getZ(k), r = Math.hypot(x, y) || 1;
    const n = Math.sin(x * 9.1 + z * 3.7) * Math.sin(z * 5.3 - y * 7.7) + 0.5 * Math.sin(x * 17.3 - z * 11.1) * Math.sin(z * 13.7 + y * 15.3);
    const spot = ease((n - 0.35) / 0.25) * 0.4;  // soft-edged mottles, small and large
    c.copy(pale).lerp(dark, ease((y / r + 0.4) / 1.1)).lerp(dark, spot * (1 - ease(y / r + 0.5)));
    if (spot && y > 0) c.lerp(pale, spot * 0.6);
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
  const skin = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.4 });
  const body = new THREE.Mesh(geo, skin); body.frustumCulled = false; g.add(body);
  const fin = new THREE.MeshPhysicalMaterial({ color: 0x4b525a, roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.4 });
  // The flukes: one crescent with swept-back tips and a notch in the middle of the trailing edge, thin and rounded
  const fs = new THREE.Shape();
  fs.moveTo(0, -0.15);
  fs.bezierCurveTo(0.6, -0.1, 1.4, 0.05, 2.05, 0.75);  // leading edge out to the tip
  fs.bezierCurveTo(1.6, 0.8, 1.0, 0.55, 0.45, 0.62);   // trailing edge back in
  fs.quadraticCurveTo(0.12, 0.66, 0, 0.5);             // into the notch
  fs.quadraticCurveTo(-0.12, 0.66, -0.45, 0.62);
  fs.bezierCurveTo(-1.0, 0.55, -1.6, 0.8, -2.05, 0.75);
  fs.bezierCurveTo(-1.4, 0.05, -0.6, -0.1, 0, -0.15);
  const flukeGeo = new THREE.ExtrudeGeometry(fs, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4, curveSegments: 24 })
    .translate(0, 0, -0.02).rotateX(Math.PI / 2);  // flat in the narwhal's x-z, the tips out to the sides and aft
  const fluke = new THREE.Group(); fluke.position.z = 3.4; g.add(fluke);
  const flukes = new THREE.Mesh(flukeGeo, fin); flukes.position.z = -0.05; fluke.add(flukes);
  const flippers = [-1, 1].map(sd => {
    const pivot = new THREE.Group(); pivot.position.set(sd * 0.9, -0.38, -2); g.add(pivot);  // a flipper hinged at the body
    const geo = new THREE.SphereGeometry(1, 32, 16), fp = geo.attributes.position;
    for (let j = 0; j < fp.count; j++) {  // a paddle: rounded, thinning and narrowing to the tip, swept back
      const u = (sd * fp.getX(j) + 1) / 2;
      fp.setZ(j, fp.getZ(j) * (1.1 - 0.6 * u) + 0.35 * u * u); fp.setY(j, fp.getY(j) * (1.2 - 0.6 * u));
    }
    geo.computeVertexNormals();
    const fl = new THREE.Mesh(geo, fin); fl.scale.set(0.7, 0.1, 0.3); fl.position.set(sd * 0.4, -0.08, 0); fl.rotation.y = sd * 0.4; pivot.add(fl);
    return { pivot, sd };
  });
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), new THREE.MeshPhysicalMaterial({ color: 0x111111, roughness: 0.1, clearcoat: 1 }));
  const eyes = [-1, 1].map(sd => { const e = eye.clone(); e.position.set(sd * 0.82, 0.1, -2.75); e.userData.x = sd * 0.82; g.add(e); return e; });
  let t = null, gleam = null;
  if (tusk) {
    // The tusk: a long cone with a helical groove (diagonal stripes wrapped round it), out of the left of the upper lip
    const tex = api.canvasTexture(256, 1024, (gg, w, h) => {
      const gr = gg.createLinearGradient(0, 0, w, 0);  // ivory, a shade darker in the groove's shadow side
      gr.addColorStop(0, "#f6eed8"); gr.addColorStop(0.5, "#efe4c6"); gr.addColorStop(1, "#f6eed8");
      gg.fillStyle = gr; gg.fillRect(0, 0, w, h);
      for (let y = -h; y < h * 2; y += 88) {  // the helical groove: a dark line with a pale lip beside it
        gg.strokeStyle = "rgba(150,128,88,0.9)"; gg.lineWidth = 16; gg.beginPath(); gg.moveTo(0, y); gg.lineTo(w, y + 120); gg.stroke();
        gg.strokeStyle = "rgba(255,252,240,0.7)"; gg.lineWidth = 6; gg.beginPath(); gg.moveTo(0, y + 14); gg.lineTo(w, y + 134); gg.stroke();
      }
      for (let k = 0; k < 400; k++) { gg.fillStyle = `rgba(170,150,110,${Math.random() * 0.15})`; gg.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 4 + Math.random() * 16); }
    });
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, 3); tex.anisotropy = 8;
    t = new THREE.Mesh(new THREE.ConeGeometry(0.17, 5.2, 24, 16, true).rotateX(-Math.PI / 2).translate(0, 0, -2.6), new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 1.5, roughness: 0.35, metalness: 0.15, emissive: 0xfff4d0, emissiveIntensity: 0 }));
    t.position.set(-0.22, 0.05, -3.4); g.add(t);
    gleam = glowSprite(api, 0xfff8e0, 1.8, 0); t.add(gleam);
  }
  // A streak of white water trailing it while its back is at the surface (in the pod's frame, flat on the sea)
  const wake = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5), new THREE.MeshBasicMaterial({ map: api.GLOW_TEX, color: 0xf2f8fa, transparent: true, opacity: 0, depthWrite: false }));
  wake.scale.set(2.2, 1, 10);
  return { g, body, base: Float32Array.from(pv.array), fluke, flippers, eyes, tusk: t, gleam, wake, beat: Math.random() * 6 };
}
// The spine at u (0 the snout, 1 the tail stock) in the narwhal's frame. Up and down: the swimming wave, small at the
// head and growing to the tail, a whip and not a wag; the arch (positive humps the back over the top of a surfacing,
// negative sags it as it curves down and up again under water); and the rear's curve (the front half lifted, the tail
// hanging). Sideways: a slow, small sway, and the body curved into a turn (steer).
function spineY(u, beat, amp, rear, arch) {
  const env = 0.04 + 0.96 * ease((u - 0.15) / 0.85) ** 1.4;
  return amp * env * Math.sin(beat - 2.6 * u) + rear * (1.5 * (1 - u) * (1 - u) - 0.5 * u * u) - arch * (4 * (u - 0.5) ** 2 - 1 / 3) * 1.3;
}
function spineX(u, beat, lat, steer) {
  return lat * (0.25 + 0.75 * u * u) * Math.sin(beat * 0.5 - 2.2 * u) + steer * 2.2 * ((u - 0.5) ** 2 - 1 / 12);
}
function spineAt(u, n, amp, rear, arch) {  // [height, pitch (positive is nose up), sideways, yaw slope]
  const e = 0.02, b = n.beat, y = spineY(u, b, amp, rear, arch), x = spineX(u, b, n.lat, n.steer);
  return [y, Math.atan(((spineY(u + e, b, amp, rear, arch) - spineY(u - e, b, amp, rear, arch)) / (2 * e)) / NARWHAL_LEN),
    x, Math.atan(((spineX(u + e, b, n.lat, n.steer) - spineX(u - e, b, n.lat, n.steer)) / (2 * e)) / NARWHAL_LEN)];
}
function bend(n, amp, rear, arch = 0) {  // flex the body, then hang the flukes, flippers, eyes and tusk on the spine
  const a = n.body.geometry.attributes.position, B = n.base, L = NARWHAL_LEN;
  for (let k = 0; k < a.count; k++) {
    const x = B[k * 3], y = B[k * 3 + 1], z = B[k * 3 + 2], [c, th, sx, ps] = spineAt(THREE_clamp(z / L + 0.5, 0, 1), n, amp, rear, arch);
    a.setXYZ(k, sx + x * Math.cos(ps), c + y * Math.cos(th), z + y * Math.sin(th) - x * Math.sin(ps));
  }
  a.needsUpdate = true; n.body.geometry.computeVertexNormals();
  // The flukes lag the stock by a quarter beat and bend further, so they whip through each stroke
  const [fy, ft, fx, fs] = spineAt(0.99, n, amp, rear, arch);
  n.fluke.position.set(fx, fy, 3.4); n.fluke.rotation.set(ft - amp * 2.2 * Math.cos(n.beat - 2.6 - 0.7), -fs, 0);
  const [py, pt, px] = spineAt(0.21, n, amp, rear, arch);
  for (const f of n.flippers) {  // paddling in time with the beat, tucked in on the fast strokes, the inner one dipped into a turn
    f.pivot.position.set(f.sd * 0.9 + px, py - 0.38, -2);
    f.pivot.rotation.x = pt + 0.3 * Math.sin(n.beat * 0.5 + f.sd) + n.steer * f.sd * 0.6;
    f.pivot.rotation.z = f.sd * (-0.35 + 0.25 * Math.sin(n.beat * 0.5 + 1.2 + f.sd * 0.4) - 0.15 * amp);
  }
  const [ey, , ex] = spineAt(0.11, n, amp, rear, arch); for (const e of n.eyes) e.position.set(e.userData.x + ex, ey + 0.1, -2.75);
  if (n.tusk) {  // tt is the slope (nose up is negative), so the tusk lifts with the head, and swings with its sway
    const [ty, tt, tx, ts] = spineAt(0.01, n, amp, rear, arch);
    n.tusk.position.set(-0.22 + tx, ty + 0.05, -3.4); n.tusk.rotation.set(0.04 - tt, -ts, 0);
  }
}
// Narwhal sounds, only while its shot is running
const narSfx = (api, it, f) => { if (api.sfx.live() && api.shot.it === it && api.sfx.bus) f(api.sfx, api.sfx.bus); };
registerScene({
  kind: "narwhal", id: "narwhal", title: "Narwhal (the rarest achievement)", tier: "cine",
  sample: { n: 1, what: "midnight", held: 1 },
  card: {
    kicker: "Achievement · Narwhal", title: "The narwhal",
    emblem: it => `${it.c.n}<small>${it.c.n === 1 ? "crew" : "crews"}</small>`,
    facts: it => `You hold the rarest achievement on YarrFlix this year: ${RAREST[it.c.what] || "one of a kind"}`,
  },
  off: 26, part: 0.3, stirR: 14, look: -3,
  build(api, it) {
    const { THREE } = api;
    // [out, back, cycle phase, has a tusk]; each swims its own surfacing cycle, at its own pace
    it.pod = [[0, 0, 0.12, true], [-5, 4, 0.55, true], [4.5, 6, 0.8, true], [1.5, 10, 0.3, false]].map(([x, z, ph, tusk], k) => {
      const n = makeNarwhal(api, tusk); n.g.scale.setScalar(k === 0 ? 1.1 : k === 3 ? 0.7 : 0.95); it.group.add(n.g, n.wake);
      return { ...n, x, z, ph, k, rate: 0.36 + k * 0.035, steer: 0, lat: 0, lead: k === 0 };
    });
    // Sparkles drifting off the leader's tusk
    const n = api.lite ? 24 : 48, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const sp = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ map: api.GLOW_TEX, size: 0.7, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    sp.geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3)); sp.geometry.setAttribute("color", new THREE.BufferAttribute(col, 3));
    sp.frustumCulled = false; it.group.add(sp);
    it.sparks = { sp, n, d: Array.from({ length: n }, () => ({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3() })), next: 0 };
    it.lead = it.pod[0]; it.head = it.lead.g;
  },
  onShot(api, it) { it.t0 = api.time; },
  animate(api, it, dt) {
    settle(api, it);
    const T = api.time, s = shotT(api, it), up = it.emerge ?? 1, [p, q] = vs(api), on = s < 0 ? 0 : 1;
    for (const n of it.pod) {
      // Along through the water: a steady swim in the shot, each easing ahead and dropping back on the others, weaving
      const go = Math.max(0, s) * 0.55, jz = 1.7 * Math.sin(T * 0.31 + n.ph * 9), jx = 1.3 * Math.sin(T * 0.23 + n.ph * 7);
      const vx = 1.3 * 0.23 * Math.cos(T * 0.23 + n.ph * 7), ax = -1.3 * 0.23 * 0.23 * Math.sin(T * 0.23 + n.ph * 7);
      const fwd = 1.4 * on + 0.53 * Math.cos(T * 0.31 + n.ph * 9) + 0.6;  // its speed through the water, by world second
      const yaw = -Math.atan2(vx, fwd);
      n.steer = THREE_clamp(-ax * 6, -0.5, 0.5);
      n.g.position.x = n.x + jx; n.g.position.z = n.z - go - jz;
      const sea = seaLocal(api, it, n.g.position.x, n.g.position.z);
      // Its surfacing cycle: rising nose first, the blowhole and back rolling out over the top of the arc, then the
      // back and flukes rolling under; a stretch just below, beating harder, then up again
      const c = (T * n.rate + n.ph) % 1, W = 0.48;
      // The arch follows the path's curve: humped over the top as it rolls out and back in, sagging through the dip
      // below, so the body bends along its way rather than tilting stiff as a plank
      let y, pitch, amp, arch;
      if (c < W) { const v = c / W; y = -2.7 + 2.55 * Math.sin(v * Math.PI); pitch = 0.34 * Math.cos(v * Math.PI); amp = 0.3; arch = 0.32 * Math.sin(v * Math.PI); }
      else { const v = (c - W) / (1 - W); y = -2.7 - 0.7 * Math.sin(v * Math.PI); pitch = -0.34 * Math.cos(v * Math.PI); amp = 0.55; arch = -0.14 * Math.sin(v * Math.PI); }
      let rear = 0;
      if (n.lead && s >= 0) {
        // The leader spyhops, as narwhals do: it stands up in the water nearly upright, only the head and tusk out (to
        // about the flippers) and the rest hanging below, held up by hard strokes of the flukes. It lifts a little on
        // each stroke and settles between them, sinks a touch as it tires, then slides back down after about three
        // seconds. Nothing is held up out of the water unsupported.
        const w = ease((s - 0.3) / 1.3) * (1 - ease((s - 4.6) / 1.3)), h = ease((s - 0.6) / 1.0) * (1 - ease((s - 4.4) / 1.2));
        const bob = 0.22 * Math.sin(n.beat - 0.8) * h, sink = 0.35 * ease((s - 2) / 2.4);
        y += (-4.6 + h * 3.2 - sink + bob - y) * w;
        pitch += (1.2 * ease((s - 0.3) / 1.1) + Math.sin(T * 0.9) * 0.04 - pitch) * w;
        amp += (0.45 - amp) * w; arch *= 1 - w; rear = 0.12 * h;  // the head tipped forward a touch past the upright
      }
      n.g.position.y = sea + y - 3.2 * (1 - up);
      n.g.rotation.set(pitch, yaw, n.steer * 0.5 + Math.sin(T * 0.7 + n.ph * 4) * 0.04);
      n.beat += dt * (amp > 0.4 ? 5.5 : 3.8) * (0.8 + 0.25 * fwd);  // the beat quickens as it speeds up
      n.lat = 0.18 + 0.12 * Math.sin(T * 0.4 + n.ph * 5);
      n.surf = c < W ? Math.sin(c / W * Math.PI) : 0;
      bend(n, amp, rear, arch);
      // The wake streak behind it while its back is out
      n.wake.position.set(n.g.position.x + Math.sin(yaw), sea + 0.08, n.g.position.z + Math.cos(yaw)); n.wake.rotation.y = yaw;
      n.wake.material.opacity += ((n.surf > 0.55 && up > 0.9 ? 0.5 * n.g.scale.x : 0) - n.wake.material.opacity) * Math.min(1, dt * 3);
      if (n.tusk) n.tusk.material.emissiveIntensity = n.lead && s >= 0 ? (0.15 + 0.25 * ease((s - 2) / 1.5)) * (1 - ease((s - 4.4) / 1)) : 0;
    }
    // A gleam running once along the leader's tusk, base to tip, while it is up, and sparkles thrown off its point
    const L = it.lead, gl = L.gleam, run = s < 2 || s > 4.5 ? -1 : (s - 2) * 0.4;
    gl.material.opacity = run < 0 ? 0 : Math.sin(run * Math.PI) * 0.95;
    gl.position.set(0, 0, -5.2 * run); gl.scale.setScalar(1.2 + Math.sin(run * Math.PI) * 1.4);
    const S = it.sparks, pos = S.sp.geometry.attributes.position, col = S.sp.geometry.attributes.color;
    if (s > 2.4 && s < 4.4 && Math.random() < dt * (api.lite ? 10 : 20)) {
      const d = S.d[S.next]; S.next = (S.next + 1) % S.n;
      L.tusk.localToWorld(q.set(0, 0, -5.2 * Math.random() ** 0.4)); it.group.worldToLocal(q);
      d.p.copy(q); d.v.set((Math.random() - 0.5) * 0.8, 0.4 + Math.random() * 0.8, (Math.random() - 0.5) * 0.8); d.life = 1 + Math.random();
    }
    S.d.forEach((d, k) => {
      d.life -= dt; if (d.life <= 0) { col.setXYZ(k, 0, 0, 0); return; }
      d.p.addScaledVector(d.v, dt); const b = Math.min(1, d.life) * (0.6 + 0.4 * Math.sin(T * 20 + k));
      pos.setXYZ(k, d.p.x, d.p.y, d.p.z); col.setXYZ(k, b, b * 0.95, b * 0.8);
    });
    pos.needsUpdate = col.needsUpdate = true;
  },
  water(api, it, dt) {
    const s = shotT(api, it), T = api.time, [, , p] = vs(api);
    if (!it.popped && (it.emerge ?? 1) > 0.75) { it.popped = true; const L = it.lead.g.position; breach(api, it, L.x, L.z - 2, 0.7, 80, 3, 5, 2); }
    for (const n of it.pod) {
      // The blowhole: breaking the surface (a splash and foam ring), a blow a moment later, then the flukes rolling under
      n.g.localToWorld(p.set(0, spineY(0.3, n.beat, 0.2, 0, 0) + 1.05, -1.4)); let sea = api.seaHeight(p.x, p.z);
      const out = p.y > sea - 0.05;
      if (out && !n.out && (it.emerge ?? 1) > 0.9) {
        api.churn(p.x, p.z, 0.55, 2.4); api.spray(28 * api.WET, p.x, p.z, sea, 0.9, 4.2, 1.5); n.blowAt = T + 0.12;
        narSfx(api, it, (k, bus) => k.play("splash", bus, { rate: 1.25 + Math.random() * 0.3, gain: 0.2 * n.g.scale.x }));
      }
      if (n.blowAt && T > n.blowAt) {  // a small plume of spray
        n.blowAt = 0; api.spray(36 * api.WET, p.x, p.z, sea + 0.6, 0.22, 8.5 * n.g.scale.x, 0.6, sea + 1.4);
        narSfx(api, it, (k, bus) => exhale(k, bus, 0.22 * n.g.scale.x, 0.8));
      }
      if (!out && n.out) n.diveAt = T + 0.3;  // the flukes follow the back under
      n.out = out;
      if (n.diveAt && T > n.diveAt) {
        n.diveAt = 0; n.fluke.getWorldPosition(p); sea = api.seaHeight(p.x, p.z);
        if (p.y > sea - 1.2) {
          api.churn(p.x, p.z, 0.45, 1.8); api.spray(20 * api.WET, p.x, p.z, sea, 0.7, 3.2, 1);
          narSfx(api, it, (k, bus) => k.play("plop", bus, { rate: 0.6 + Math.random() * 0.2, gain: 0.35 }));
        }
      }
      if (n.surf > 0.5 && (n.foamT = (n.foamT ?? Math.random() * 0.4) - dt) < 0) {  // foam shed along the back as it rolls over
        n.foamT = api.lite ? 0.5 : 0.32; n.g.localToWorld(p.set(0, 0.6, 0.6)); sea = api.seaHeight(p.x, p.z);
        api.churn(p.x, p.z, 0.25, 1.5); if (Math.random() < 0.6) api.spray(6 * api.WET, p.x, p.z, sea, 0.9, 1.6, 0.8);
      }
    }
    if (s > 1.2 && s < 4.6 && Math.random() < dt * 10) { it.lead.tusk.getWorldPosition(p); api.drip(6, p, api.seaHeight(p.x, p.z), 1.4); }  // water pouring off the raised head
    const head = () => it.lead.g.localToWorld(p.set(0, 0, -3));  // where its upright body comes through the surface
    if (!it.reared && s > 1.05) {  // the head breaking the surface
      it.reared = true; head(); api.ring(p.x, p.z, 0.6); api.spray(50 * api.WET, p.x, p.z, api.seaHeight(p.x, p.z), 1.6, 4, 1.4);
      narSfx(api, it, (k, bus) => k.play("splash", bus, { rate: 0.9, gain: 0.4 }));
    }
    if (s > 1.3 && s < 4.8 && (it.hopT = (it.hopT ?? 0) - dt) < 0) {  // the water heaving round it with each stroke
      it.hopT = 0.45; head(); api.churn(p.x, p.z, 0.4, 1.8); if (Math.random() < 0.4) api.ring(p.x, p.z, 0.25);
    }
    if (!it.slid && s > 5.2) {  // sliding back under
      it.slid = true; head(); api.churn(p.x, p.z, 0.6, 2.4); api.spray(24 * api.WET, p.x, p.z, api.seaHeight(p.x, p.z), 1, 2.5, 1);
      narSfx(api, it, (k, bus) => k.play("plop", bus, { rate: 0.5, gain: 0.4 }));
    }
  },
  sfx(api, it, bus) {  // clicks and whistles under water and a shimmer as the gleam runs along the tusk (splashes and blows come with the water)
    const k = api.sfx, sp = k.echo(bus, 0.36, 0.4, 0.45); let n = 0;
    return () => {
      n++; const at = k.now();
      if (n % 3 === 0) {
        [2093, 2637, 3136, 4186].forEach((f, j) => k.osc("sine", f, k.env(sp, 0.035, 0.005, 1.4, at + j * 0.09), at + j * 0.09, 1.6));
        k.note("tusk gleam"); return 1.6;
      }
      if (Math.random() < 0.5) {  // a whistle, gliding
        const g = k.env(k.filt("bandpass", 3000, 1, sp), 0.06, 0.05, 0.6, at), o = k.osc("sine", 2200 + Math.random() * 800, g, at, 0.7);
        o.frequency.exponentialRampToValueAtTime(3800 + Math.random() * 1500, at + 0.5); k.note("narwhal whistle");
      } else {
        for (let j = 0; j < 9; j++) k.hiss(k.env(k.filt("bandpass", 3500, 2, bus), 0.08, 0.001, 0.015, at + j * 0.045), at + j * 0.045, 0.03);
        k.note("narwhal clicks");
      }
      return 0.9 + Math.random() * 0.8;
    };
  },
});

// ---- 6. Longest sitting: an ocean sunfish basking on its side at the surface, a gull come to sit on it ------------
// (Other ideas: a becalmed sea with slack sails, the crew lounging and an hourglass; a sea-clock buoy; a giant octopus.)
function makeSunfish(api) {  // the body in the xy plane (head at -z after turning), about 6 long and 9 fin to fin
  const { THREE } = api, g = new THREE.Group(), skin = mat(api, 0xa9b6bf, { roughness: 0.45, metalness: 0.15, flatShading: false }), fin = mat(api, 0x6f7a82, { flatShading: false });
  const s = new THREE.Shape(); s.absellipse(0, 0, 3, 2.6, 0, Math.PI * 2);
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: true, bevelThickness: 0.45, bevelSize: 0.4, bevelSegments: 8, curveSegments: 64 }).translate(0, 0, -0.45), skin);
  g.add(body);
  // The clavus: a scalloped back edge in place of a tail
  for (let k = 0; k < 7; k++) { const a = Math.PI * (0.62 + k / 6 * 0.76), m = new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 16), fin); m.scale.set(1, 0.85, 0.45); m.position.set(Math.cos(a) * 3.1, Math.sin(a) * 2.7, 0); g.add(m); }
  // Tall dorsal and anal fins, set back; they scull and flop
  const finShape = new THREE.Shape(); finShape.moveTo(-0.9, 0); finShape.quadraticCurveTo(-0.9, 3, -0.2, 4.2); finShape.quadraticCurveTo(0.5, 4, 0.9, 0); finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.25, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 4, curveSegments: 24 }).translate(0, -0.3, -0.12);
  const dorsal = new THREE.Group(), anal = new THREE.Group(); dorsal.position.set(-1.2, 2.2, 0); anal.position.set(-1.2, -2.2, 0); anal.scale.y = -1;
  dorsal.add(new THREE.Mesh(finGeo, fin)); anal.add(new THREE.Mesh(finGeo, fin)); g.add(dorsal, anal);
  // Big round eyes, a little round mouth, pale blotches
  [-1, 1].forEach(sd => {
    const ring = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16), smooth(api, 0xdfe4e6)); ring.scale.z = 0.4; ring.position.set(1.7, 0.75, sd * 0.85); g.add(ring);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 16), new THREE.MeshStandardMaterial({ color: 0x15181a, roughness: 0.1 })); eye.scale.z = 0.5; eye.position.set(1.78, 0.78, sd * 0.98); g.add(eye);
    for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.25 + Math.random() * 0.35, 24), smooth(api, 0xc3cbcf)); b.position.set(-2 + Math.random() * 3.6, -1.6 + Math.random() * 3, sd * 0.93); if (sd < 0) b.rotation.y = Math.PI; g.add(b); }
    const pec = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 12), fin); pec.scale.set(0.6, 1, 0.2); pec.position.set(0.9, 0.1, sd * 0.85); g.add(pec);
  });
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.08, 12, 32), smooth(api, 0x6a6460)); mouth.rotation.y = Math.PI / 2; mouth.position.set(3.15, 0.3, 0); g.add(mouth);
  const out = new THREE.Group(); g.rotation.y = Math.PI / 2; out.add(g);  // head (+x) to -z
  return { g: out, dorsal, anal };
}
function makePerchedGull(api) {  // a small gull that flies in and sits; faces -z
  const { THREE } = api, g = new THREE.Group(), white = smooth(api, 0xf6f6f2), grey = smooth(api, 0x9aa3ab);
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), white); body.scale.set(0.32, 0.32, 0.55); body.position.y = 0.45; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), white); head.position.set(0, 0.8, -0.42); g.add(head);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 16), smooth(api, 0xf2c240)); beak.rotation.x = -Math.PI / 2; beak.position.set(0, 0.78, -0.7); g.add(beak);
  [-1, 1].forEach(sd => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), new THREE.MeshBasicMaterial({ color: 0x111111 })); e.position.set(sd * 0.13, 0.85, -0.55); g.add(e);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 10), smooth(api, 0xe08a3a)); leg.position.set(sd * 0.1, 0.15, 0); g.add(leg); });
  const wings = [-1, 1].map(sd => { const w = new THREE.Group(); w.position.set(sd * 0.28, 0.55, 0); const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 0.45), grey); m.position.x = sd * 0.5; w.add(m);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 0.3), smooth(api, 0x1c1c1c)); tip.position.x = sd * 1.2; w.add(tip); g.add(w); return { w, sd }; });
  return { g, wings };
}
registerScene({
  kind: "sitting", id: "longest-sitting", title: "Longest sitting (a basking sunfish)", tier: "cine",
  sample: { n: 606, t: 0, held: 7 },  // mock mode: 10 h 6 m
  card: {
    kicker: "Achievement · Longest sitting", title: "The longest sitting",
    emblem: it => `${Math.floor(it.c.n / 60)}:${String(Math.round(it.c.n % 60)).padStart(2, "0")}<small>hours</small>`,
    facts: (it, api) => `${hm(it.c.n)} in one go, on ${api.fmtDate(it.c.day)}` + (titleName(api, it.c) ? ` · mostly ${titleName(api, it.c)}` : "") + " · basking like a sunfish",
  },
  off: 22, part: 0.35, stirR: 10, look: -3.2,
  build(api, it) {
    const f = makeSunfish(api); f.g.scale.setScalar(1.35); it.group.add(f.g); it.fish = f;
    const gull = makePerchedGull(api); gull.g.scale.setScalar(1.6); it.group.add(gull.g); it.gull = gull;
    it.head = f.g;
  },
  onShot(api, it) { it.t0 = api.time; },
  animate(api, it, dt) {
    settle(api, it);
    const T = api.time, s = shotT(api, it), up = it.emerge ?? 1, f = it.fish, [p] = vs(api);
    // Upright under the stir with only the fin tip showing, then up, and slowly over onto its side to bask in the sun
    const roll = s < 0 ? 0 : ease((s - 1.5) / 3.5), rise = up;
    f.g.position.y = -5.5 * (1 - rise) - 2.4 * (1 - roll) * rise + roll * 0.3 + Math.sin(T * 0.8) * 0.1;
    f.g.rotation.set(0, 0.15, -it.side * roll * 0.95 + Math.sin(T * 0.5) * 0.04);  // the near flank tipped up to the sky and the crew  // over on its side, the flank to the sky and the crew
    // The fins scull lazily, and once over the top one flops down, slapping the water now and then
    const flop = roll > 0.9 ? Math.max(0, Math.sin(T * 0.9)) ** 6 : 0;
    f.dorsal.rotation.x = Math.sin(T * (roll > 0.5 ? 0.9 : 1.8)) * 0.35 + flop * 0.5; f.anal.rotation.x = -Math.sin(T * 1.8 + 1) * 0.3 * (1 - roll);
    it.flop = flop;
    // The gull glides in and settles on its flank
    const G = it.gull, land = s < 0 ? 0 : ease((s - 4.2) / 2.5);
    f.g.updateMatrixWorld(); f.g.localToWorld(p.set(-it.side * 1.15, 0.9, 0.4)); it.group.worldToLocal(p);  // a spot on the flank
    const from = vs(api)[1].set(p.x + it.side * 14, p.y + 9, p.z + 10);
    G.g.visible = s > 3.8;
    G.g.position.copy(from).lerp(p, land); G.g.position.y += Math.sin(land * Math.PI) * 2 + (land > 0.99 ? 0.55 : 0.55 * land);
    G.g.rotation.set(0, Math.atan2(-(p.x - from.x), -(p.z - from.z)) * (1 - land) + land * (Math.PI * 0.5 * it.side), 0);
    for (const w of G.wings) { const sat = land > 0.99; w.w.rotation.z = sat ? 0 : w.sd * (0.4 * Math.sin(T * 14) + (land > 0.75 ? 0.6 : 0)); w.w.rotation.y = sat ? -w.sd * 1.4 : 0; }  // folded once down
  },
  water(api, it, dt) {
    const s = shotT(api, it), gp = it.group.position, [, , p] = vs(api);
    if (!it.popped && (it.emerge ?? 1) > 0.75) { it.popped = true; api.ring(gp.x, gp.z, 0.6); api.spray(60 * api.WET, gp.x, gp.z, gp.y, 3, 4, 1.8); }
    if (s >= 0 && s < 6) api.mound(gp.x, gp.z, 0.4 * Math.sin(Math.min(1, s / 5.5) * Math.PI), 8);  // the sea rolling over as it turns
    if ((it.foamT = (it.foamT ?? 0) - dt) < 0) { it.foamT = 0.6; const a = Math.random() * 6.28; api.churn(gp.x + Math.cos(a) * 3.5, gp.z + Math.sin(a) * 3.5, 0.3, 2); }  // lapping round it
    // A fin flopping onto the water
    if (it.flop > 0.8 && !it.slapped) {
      it.slapped = true; it.fish.dorsal.getWorldPosition(p); p.y = api.seaHeight(p.x, p.z);
      api.ring(p.x, p.z, 0.45); api.spray(30 * api.WET, p.x, p.z, p.y, 1.2, 3, 1.4); api.churn(p.x, p.z, 0.6, 2.2);
      if (api.sfx.live() && api.shot.it === it) api.sfx.play("splash", api.sfx.bus, { rate: 1.1, gain: 0.3 });
    }
    if (it.flop < 0.1) it.slapped = false;
  },
  sfx(api, it, bus) {  // the sea washing round it, contented bubbles, and the gull's cry as it lands
    const k = api.sfx; let n = 0;
    return () => {
      n++; const at = k.now();
      if (n === 5) { k.play("gulls", bus, { rate: 1.05, gain: 0.45 }); k.note("gull lands"); return 2.5; }
      if (n === 1) { k.play("splash", bus, { rate: 0.8, gain: 0.35 }); return 1.2; }
      for (let j = 0; j < 3; j++) {  // bubbles: little rising blips
        const t = at + j * (0.12 + Math.random() * 0.1), o = k.osc("sine", 260 + Math.random() * 140, k.env(bus, 0.05, 0.01, 0.12, t), t, 0.15);
        o.frequency.exponentialRampToValueAtTime(700 + Math.random() * 300, t + 0.12);
      }
      k.note("sunfish bubbles"); return 1 + Math.random() * 0.8;
    };
  },
});
