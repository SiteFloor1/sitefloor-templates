// Hub caps: a maker's mark moulded into the centre of a wheel can't be dropped as a node, because it is part of the
// wheel's own mesh. capHubs removes the triangles near each wheel's axis and closes the hole with a plain disc in one
// dark metal. Used by prep.js and patch.js; the profile's "hubCap" says which nodes are wheels and how big the cap is:
//   "hubCap": { "nodes": "^wheel\\.\\d+_gls_kaki", "radius": 0.075 }   (radius in metres, at the model's real size)

/** @param {any} doc a glTF-Transform Document @param {{ nodes: string, radius: number, color?: string }} cap */
export function capHubs(doc, cap) {
  const root = doc.getRoot();
  const test = new RegExp(cap.nodes, "i");
  const hex = cap.color ?? "#0b0b0c";
  const lin = [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
  const mat = root.listMaterials().find((m) => m.getName() === "Hub cap") ??
    doc.createMaterial("Hub cap").setBaseColorFactor([lin[0], lin[1], lin[2], 1]).setMetallicFactor(0.7).setRoughnessFactor(0.3).setDoubleSided(true);
  const buffer = root.listBuffers()[0];
  let capped = 0;
  for (const node of root.listNodes()) {
    const mesh = node.getMesh();
    if (!mesh || !test.test(node.getName())) continue;
    const prims = mesh.listPrimitives();
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (const p of prims) {
      const pos = p.getAttribute("POSITION");
      for (let i = 0; i < pos.getCount(); i++) { const v = pos.getElement(i, []); for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], v[k]); hi[k] = Math.max(hi[k], v[k]); } }
    }
    const size = [0, 1, 2].map((k) => hi[k] - lo[k]), c = [0, 1, 2].map((k) => (hi[k] + lo[k]) / 2);
    const ax = size.indexOf(Math.min(...size)), [a, b] = [0, 1, 2].filter((k) => k !== ax);
    // the node's scale across the wheel turns the cap's real radius into the mesh's own units
    const w = node.getWorldMatrix(), colLen = (/** @type {number} */ k) => Math.hypot(w[k * 4], w[k * 4 + 1], w[k * 4 + 2]);
    const r = cap.radius / colLen(a);
    // the outer face is the end of the axis further from the car's centre line
    const world = (/** @type {number[]} */ v) => [0, 1, 2].map((i) => w[i] * v[0] + w[4 + i] * v[1] + w[8 + i] * v[2] + w[12 + i]);
    const end = (/** @type {number} */ s) => { const v = [...c]; v[ax] += s * size[ax] / 2; return world(v); };
    const out = Math.abs(end(1)[0]) > Math.abs(end(-1)[0]) ? 1 : -1;
    let face = out > 0 ? -Infinity : Infinity;
    for (const p of prims) {
      const f = cutCentre(doc, p, { a, b, ax, c, r, out, buffer });
      if (f !== null) face = out > 0 ? Math.max(face, f) : Math.min(face, f);
    }
    if (!Number.isFinite(face)) continue;
    // the disc: a fan of 48 triangles facing out, at the outermost point of what was removed
    const n = 48, positions = [], normals = [], index = [];
    const at = (/** @type {number} */ ra, /** @type {number} */ ang) => { const v = [0, 0, 0]; v[ax] = face; v[a] = c[a] + ra * Math.cos(ang); v[b] = c[b] + ra * Math.sin(ang); return v; };
    const nrm = [0, 0, 0]; nrm[ax] = out;
    positions.push(...at(0, 0)); normals.push(...nrm);
    for (let i = 0; i < n; i++) { positions.push(...at(r * 1.02, (i / n) * Math.PI * 2)); normals.push(...nrm); }
    for (let i = 0; i < n; i++) index.push(0, 1 + i, 1 + ((i + 1) % n));
    const prim = doc.createPrimitive()
      .setAttribute("POSITION", doc.createAccessor().setType("VEC3").setArray(new Float32Array(positions)).setBuffer(buffer))
      .setAttribute("NORMAL", doc.createAccessor().setType("VEC3").setArray(new Float32Array(normals)).setBuffer(buffer))
      .setIndices(doc.createAccessor().setType("SCALAR").setArray(new Uint32Array(index)).setBuffer(buffer))
      .setMaterial(mat);
    mesh.addPrimitive(prim);
    capped++;
  }
  return capped;
}

/**
 * Removes a primitive's triangles that lie wholly within `r` of the wheel's axis; returns the outermost point of
 * what it removed along the axis (null if nothing was removed).
 * @param {any} doc @param {any} p @param {{ a: number, b: number, ax: number, c: number[], r: number, out: number, buffer: any }} o
 */
function cutCentre(doc, p, { a, b, ax, c, r, out, buffer }) {
  const pos = p.getAttribute("POSITION"), idx = p.getIndices();
  if (!idx) return null;
  const keep = [];
  let face = null;
  for (let t = 0; t < idx.getCount(); t += 3) {
    const tri = [idx.getScalar(t), idx.getScalar(t + 1), idx.getScalar(t + 2)];
    const vs = tri.map((i) => pos.getElement(i, []));
    if (!vs.every((v) => Math.hypot(v[a] - c[a], v[b] - c[b]) < r)) { keep.push(...tri); continue; }
    const far = out > 0 ? Math.max(...vs.map((v) => v[ax])) : Math.min(...vs.map((v) => v[ax]));
    face = face === null ? far : out > 0 ? Math.max(face, far) : Math.min(face, far);
  }
  if (keep.length !== idx.getCount()) p.setIndices(doc.createAccessor().setType("SCALAR").setArray(new Uint32Array(keep)).setBuffer(buffer));
  return face;
}
