// The year's plunder: what the streaming subscriptions covering everything watched would have cost, as a chest of
// gold on a sandbar near the end of the voyage. A scene as in mock/README.md, for the "plunder" creature kind. Its
// card says the figure and the services, from the creature (it.c.plunder); every value goes in as text, and the
// emblem (HTML) carries the number only.

import { settle, seaLocal, mat, glowSprite } from "./common.js";

const SCENES = [];
const registerScene = scene => SCENES.push(scene);
export default SCENES;

const months = n => `${n} ${n === 1 ? "month" : "months"}`;
// "Netflix for 7 months, Disney+ for 3, Stan for 1 and 2 more"
export function plunderServices(p) {
  const list = (p?.services || []).filter(s => s && s.name && s.months > 0);
  if (!list.length) return "";
  const shown = list.slice(0, 4).map((s, i) => `${s.name} for ${i === 0 ? months(s.months) : s.months}`);
  const more = list.length - shown.length;
  return shown.join(", ") + (more > 0 ? ` and ${more} more` : "");
}
// "about $1,234"
export function plunderTotal(p) {
  const total = Math.max(0, Math.round(Number(p?.total) || 0));
  return `about ${String(p?.currency ?? "").slice(0, 5)}${total.toLocaleString("en-AU")}`;
}
export function plunderNote(p) {
  const n = Math.max(0, Math.round(Number(p?.uncovered) || 0));
  return (n ? `${n.toLocaleString("en-AU")} ${n === 1 ? "title wasn't" : "titles weren't"} on any service · ` : "") +
    "today's cheapest ad-free plans, where titles stream now";
}

registerScene({
  kind: "plunder", id: "plunder", title: "Your plunder this year (subscriptions)", tier: "loud",
  sample: { n: 412, plunder: { currency: "$", total: 412, uncovered: 9, services: [{ name: "Netflix", months: 7 }, { name: "Disney+", months: 3 }, { name: "Stan", months: 2 }] } },
  card: {
    kicker: "Your plunder this year",
    title: it => `${plunderTotal(it.c.plunder).replace(/^a/, "A")} in subscriptions`,
    emblem: it => `${Math.max(0, Math.round(Number(it.c.n) || 0)).toLocaleString("en-AU")}<small>plunder</small>`,
    facts: it => {
      const services = plunderServices(it.c.plunder);
      return (services ? `What it would have cost: ${services} · ` : "") + plunderNote(it.c.plunder);
    },
  },
  off: 20, hidden: false, range: 20,
  build(api, it) {
    const { THREE } = api, isle = new THREE.Group(); it.group.add(isle);
    const r = 6, sand = api.model("patch-sand", r / 3.4) || new THREE.Mesh(new THREE.SphereGeometry(r, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.2, 1), api.mats.sand);
    sand.position.y = -0.35; isle.add(sand, api.foamRing(r * 0.95));
    const shelf = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.05, r * 1.8, 6, 20, 1, true), api.mats.sand); shelf.position.y = -3.4; isle.add(shelf);
    // The chest, turned to the course, with a heap of gold spilling out in front of it
    const chest = api.model("chest", 2.6);
    if (chest) { chest.position.set(0, 0.3, 0.4); chest.rotation.y = -it.side * 1.1; isle.add(chest); }
    const gold = mat(api, 0xe8b33c, { roughness: 0.3, metalness: 0.8, emissive: 0x6a4300, emissiveIntensity: 0.45 });
    const coin = new THREE.CylinderGeometry(0.22, 0.22, 0.05, 10);
    const heap = new THREE.InstancedMesh(coin, gold, api.lite ? 60 : 140), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let k = 0; k < heap.count; k++) {
      const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * 1.9, h = Math.max(0, 0.7 - d * 0.35) * Math.random();
      e.set((Math.random() - 0.5) * 1.2, Math.random() * 3, (Math.random() - 0.5) * 1.2); q.setFromEuler(e);
      m.compose(new THREE.Vector3(-it.side * 1.2 + Math.cos(a) * d, 0.32 + h, 1.4 + Math.sin(a) * d * 0.7), q, new THREE.Vector3(1, 1, 1));
      heap.setMatrixAt(k, m);
    }
    isle.add(heap);
    const gems = [0xd0213b, 0x2e9e5b, 0x2f6fd0].map(c => mat(api, c, { roughness: 0.2, metalness: 0.3, emissive: c, emissiveIntensity: 0.25 }));
    for (let k = 0; k < 5; k++) {
      const g = new THREE.Mesh(new THREE.OctahedronGeometry(0.22), gems[k % 3]);
      g.position.set(-it.side * 1.2 + (Math.random() - 0.5) * 2.4, 0.55 + Math.random() * 0.3, 1.2 + (Math.random() - 0.5) * 1.4); isle.add(g);
    }
    const flag = api.model("flag-pirate-high-pennant", 3.2); if (flag) { flag.position.set(it.side * 2.6, 0, -1.6); isle.add(flag); }
    const palm = api.model("palm-detailed-bend", 5.5); if (palm) { palm.position.set(it.side * 3.4, 0, 1.8); palm.rotation.y = it.side * 2.2; isle.add(palm); }
    it.glow = glowSprite(api, 0xffd77a, 7, 0.5); it.glow.position.set(-it.side * 0.6, 1.4, 1); isle.add(it.glow);
    // Glints on the gold and the water round it
    const n = api.lite ? 24 : 48, gp = new Float32Array(n * 3), gc = new Float32Array(n * 3);
    const glints = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ map: api.GLOW_TEX, size: 0.9, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    glints.geometry.setAttribute("position", new THREE.BufferAttribute(gp, 3)); glints.geometry.setAttribute("color", new THREE.BufferAttribute(gc, 3));
    glints.frustumCulled = false; it.group.add(glints);
    it.glints = Array.from({ length: n }, (_, k) => ({ near: k % 2 === 0, a: Math.random() * 6.28, r: k % 2 === 0 ? Math.random() * 1.9 : 6 + Math.random() * 9, ph: Math.random() * 20, sp: 0.6 + Math.random() }));
    it.glintPts = glints;
    api.isle(it.group, r, 0.15);
    it.head = isle;
  },
  animate(api, it) {
    settle(api, it, 0.15);
    const T = api.time, pulse = 0.75 + 0.25 * Math.sin(T * 2.1);
    it.glow.material.opacity = 0.35 + 0.25 * pulse; it.glow.scale.setScalar(6 + 1.5 * pulse);
    const gp = it.glintPts.geometry.attributes.position, gc = it.glintPts.geometry.attributes.color;
    it.glints.forEach((g, k) => {
      const x = (g.near ? -it.side * 1.2 : 0) + Math.cos(g.a) * g.r, z = (g.near ? 1.4 : 0) + Math.sin(g.a) * g.r;
      const y = g.near ? 0.9 : seaLocal(api, it, x, z) + 0.15, tw = Math.max(0, Math.sin(T * g.sp * 2 + g.ph)) ** 8;
      gp.setXYZ(k, x, y, z); gc.setXYZ(k, tw, tw * 0.85, tw * 0.5);
    });
    gp.needsUpdate = gc.needsUpdate = true;
  },
});
