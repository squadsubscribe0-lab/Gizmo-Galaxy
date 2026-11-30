// Grid navigation: A* over a blocked-cell grid, with line-of-sight smoothing.
// Every NPC asks this for a route so nobody walks through walls, stands or buildings.
import * as THREE from 'three';

export class Nav {
  constructor(x0, x1, z0, z1, cell = 0.5) {
    this.x0 = x0; this.z0 = z0; this.cell = cell;
    this.w = Math.ceil((x1 - x0) / cell); this.h = Math.ceil((z1 - z0) / cell);
    const n = this.w * this.h;
    this.block = new Uint8Array(n);
    this.g = new Float32Array(n); this.parent = new Int32Array(n);
    this.stamp = new Uint32Array(n); this.closed = new Uint32Array(n); this.gen = 1;
    this.heap = new Int32Array(n); this.f = new Float32Array(n);
  }
  clear() { this.block.fill(0); }
  cx(x) { return Math.floor((x - this.x0) / this.cell); }
  cz(z) { return Math.floor((z - this.z0) / this.cell); }
  wx(c) { return this.x0 + (c + 0.5) * this.cell; }
  wz(c) { return this.z0 + (c + 0.5) * this.cell; }
  inside(cx, cz) { return cx >= 0 && cz >= 0 && cx < this.w && cz < this.h; }
  free(cx, cz) { return this.inside(cx, cz) && !this.block[cz * this.w + cx]; }
  // block every cell whose centre lies inside the rectangle grown by pad
  rect(x0, x1, z0, z1, pad = 0.3) {
    const a = Math.max(0, this.cx(x0 - pad)), b = Math.min(this.w - 1, this.cx(x1 + pad));
    const c = Math.max(0, this.cz(z0 - pad)), d = Math.min(this.h - 1, this.cz(z1 + pad));
    for (let j = c; j <= d; j++) {
      const z = this.wz(j); if (z < z0 - pad || z > z1 + pad) continue;
      for (let i = a; i <= b; i++) { const x = this.wx(i); if (x >= x0 - pad && x <= x1 + pad) this.block[j * this.w + i] = 1; }
    }
  }
  unrect(x0, x1, z0, z1) {
    for (let j = Math.max(0, this.cz(z0)); j <= Math.min(this.h - 1, this.cz(z1)); j++)
      for (let i = Math.max(0, this.cx(x0)); i <= Math.min(this.w - 1, this.cx(x1)); i++) this.block[j * this.w + i] = 0;
  }
  nearestFree(cx, cz) {
    if (this.free(cx, cz)) return [cx, cz];
    for (let r = 1; r < 14; r++)
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
        if (this.free(cx + dx, cz + dz)) return [cx + dx, cz + dz];
      }
    return [cx, cz];
  }
  los(ax, az, bx, bz) {
    const dx = bx - ax, dz = bz - az, d = Math.hypot(dx, dz), n = Math.ceil(d / (this.cell * 0.4));
    for (let i = 1; i < n; i++) { const t = i / n; if (!this.free(this.cx(ax + dx * t), this.cz(az + dz * t))) return false; }
    return true;
  }
  // returns waypoints (THREE.Vector3, y = 0) ending at the target
  find(from, to) {
    const W = this.w;
    const [sx, sz] = this.nearestFree(this.cx(from.x), this.cz(from.z));
    const [tx, tz] = this.nearestFree(this.cx(to.x), this.cz(to.z));
    const end = new THREE.Vector3(this.free(this.cx(to.x), this.cz(to.z)) ? to.x : this.wx(tx), 0, this.free(this.cx(to.x), this.cz(to.z)) ? to.z : this.wz(tz));
    if (this.los(from.x, from.z, end.x, end.z)) return [end];
    const gen = ++this.gen, start = sz * W + sx, goal = tz * W + tx;
    const g = this.g, f = this.f, par = this.parent, st = this.stamp, cl = this.closed, heap = this.heap;
    let hn = 0;
    const hcost = (i) => { const dx = Math.abs((i % W) - tx), dz = Math.abs(((i / W) | 0) - tz); return (dx + dz) + (1.4142 - 2) * Math.min(dx, dz); };
    const push = (i) => { let k = hn++; heap[k] = i; while (k > 0) { const p = (k - 1) >> 1; if (f[heap[p]] <= f[heap[k]]) break; const t = heap[p]; heap[p] = heap[k]; heap[k] = t; k = p; } };
    const popMin = () => { const top = heap[0]; heap[0] = heap[--hn]; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < hn && f[heap[l]] < f[heap[m]]) m = l; if (r < hn && f[heap[r]] < f[heap[m]]) m = r; if (m === k) break; const t = heap[m]; heap[m] = heap[k]; heap[k] = t; k = m; } return top; };
    st[start] = gen; g[start] = 0; f[start] = hcost(start); par[start] = -1; push(start);
    let found = false, iter = 0;
    const DX = [1, -1, 0, 0, 1, 1, -1, -1], DZ = [0, 0, 1, -1, 1, -1, 1, -1], DC = [1, 1, 1, 1, 1.4142, 1.4142, 1.4142, 1.4142];
    while (hn > 0 && iter++ < 30000) {
      const cur = popMin();
      if (cl[cur] === gen) continue;
      cl[cur] = gen;
      if (cur === goal) { found = true; break; }
      const cxi = cur % W, czi = (cur / W) | 0;
      for (let k = 0; k < 8; k++) {
        const nx = cxi + DX[k], nz = czi + DZ[k];
        if (!this.free(nx, nz)) continue;
        if (k >= 4 && (!this.free(cxi + DX[k], czi) || !this.free(cxi, czi + DZ[k]))) continue; // no corner cutting
        const ni = nz * W + nx;
        if (cl[ni] === gen) continue;
        const ng = g[cur] + DC[k];
        if (st[ni] !== gen || ng < g[ni]) { st[ni] = gen; g[ni] = ng; par[ni] = cur; f[ni] = ng + hcost(ni); push(ni); }
      }
    }
    if (!found) return [end];
    const cells = [];
    for (let i = goal; i !== -1; i = par[i]) cells.push(i);
    cells.reverse();
    // string-pull: keep only the corners we can't see past
    const pts = cells.map((i) => [this.wx(i % W), this.wz((i / W) | 0)]);
    pts[pts.length - 1] = [end.x, end.z];
    const out = [];
    let ax = from.x, az = from.z, i = 0;
    while (i < pts.length - 1) {
      let j = pts.length - 1;
      while (j > i + 1 && !this.los(ax, az, pts[j][0], pts[j][1])) j--;
      out.push(new THREE.Vector3(pts[j][0], 0, pts[j][1]));
      ax = pts[j][0]; az = pts[j][1]; i = j;
    }
    if (!out.length) out.push(end);
    return out;
  }
}
