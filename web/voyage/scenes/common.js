// Shared pieces for the voyage's scenes (scenes/*.js) and the mock scenes (mock/*.js): the sea, the ship's frame,
// materials, textures and sounds. A scene gets the page's api (see mock/README.md); these work through it.

export const THREE_clamp = (x, a, b) => Math.max(a, Math.min(b, x));
let V;  // scratch vectors, made on first use (THREE comes with the api)
export const vs = api => (V ??= Array.from({ length: 6 }, () => new api.THREE.Vector3()));
export const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
// Seconds into its crew's-eye shot, as watched: the world runs at 0.4 through the shot, which lasts about 7.5 of these
export const shotT = (api, it) => it.t0 === undefined ? -1 : (api.time - it.t0) / 0.4;
export function settle(api, it, k = 1) {  // the group rides the swell at its centre (k of it)
  const gp = it.group.position; gp.y = api.seaHeight(gp.x, gp.z) * k; it.group.updateMatrixWorld();
}
export function seaLocal(api, it, x, z) {  // the sea's height at x, z in the group's frame
  const w = it.group.localToWorld(vs(api)[0].set(x, 0, z));
  return api.seaHeight(w.x, w.z) - it.group.position.y;
}
export function shipLocal(api, it, x, y, z, out) {  // a point in the ship's frame ([out to starboard, up, aft]) in the group's frame
  api.ship.updateMatrixWorld();
  return it.group.worldToLocal(api.ship.localToWorld(out.set(x, y, z)));
}
export const mat = (api, color, o = {}) => new api.THREE.MeshStandardMaterial({ color, roughness: 0.8, flatShading: true, ...o });
export const smooth = (api, color, o = {}) => mat(api, color, { flatShading: false, ...o });
// Reptile skin: rows of rounded scales, each a little different, with dark creases between (used as its own bump map)
export function scaleTex(api, base, rx, ry) {
  const tex = api.canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = "#1c1a10"; g.fillRect(0, 0, w, h);
    const n = 8, cw = w / n, ch = h / n;
    for (let j = 0; j <= n; j++) for (let i = -1; i <= n; i++) {
      const x = (i + (j % 2) * 0.5 + 0.5 + (Math.random() - 0.5) * 0.15) * cw, y = (j + 0.5 + (Math.random() - 0.5) * 0.15) * ch, l = 0.8 + Math.random() * 0.4;
      const gr = g.createRadialGradient(x - cw * 0.12, y - ch * 0.15, 1, x, y, cw * 0.55);
      gr.addColorStop(0, `rgb(${base[0] * l * 1.2 | 0},${base[1] * l * 1.2 | 0},${base[2] * l * 1.15 | 0})`);
      gr.addColorStop(1, `rgb(${base[0] * l * 0.7 | 0},${base[1] * l * 0.7 | 0},${base[2] * l * 0.7 | 0})`);
      g.fillStyle = gr; g.beginPath();
      g.ellipse(x, y, cw * (0.44 + Math.random() * 0.06), ch * (0.4 + Math.random() * 0.06), (Math.random() - 0.5) * 0.4, 0, 7); g.fill();
    }
    for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(20,18,8,${0.08 + Math.random() * 0.12})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 3 + Math.random() * 14, 0, 7); g.fill(); }
  });
  tex.wrapS = tex.wrapT = api.THREE.RepeatWrapping; tex.repeat.set(rx, ry); tex.anisotropy = 8;
  return tex;
}
export function glowSprite(api, color, size, opacity = 1) {
  const { THREE } = api, s = new THREE.Sprite(new THREE.SpriteMaterial({ map: api.GLOW_TEX, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.setScalar(size); return s;
}
// Splash on first breaking the surface
export function breach(api, it, x, z, s, n, r, up, out) {
  const w = it.group.localToWorld(vs(api)[1].set(x, 0, z));
  api.ring(w.x, w.z, s); api.spray(n * api.WET, w.x, w.z, api.seaHeight(w.x, w.z), r, up, out);
  return w;
}
// A deep exhale: a breath of noise through a closing band, with a low thrum under it
export function exhale(k, bus, v = 0.5, len = 2) {
  const at = k.now(), g = k.env(bus, v, 0.25, len, at), f = k.filt("bandpass", 900, 0.7, g);
  f.frequency.setValueAtTime(1100, at); f.frequency.exponentialRampToValueAtTime(240, at + len);
  k.hiss(f, at, len + 0.4);
  k.osc("sine", 52, k.env(bus, v * 0.5, 0.3, len * 0.8, at), at, len + 0.3);
  k.note("exhale");
}
