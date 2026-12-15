import run from "aocrunner"

const parseInput = (rawInput: string) => rawInput

const part1 = (rawInput: string) => {
  const input = parseInput(rawInput)

  type Pt = [number, number];

  function bfs(grid: string[], start: Pt): number[][] {
    const h = grid.length;
    const w = grid[0].length;
    const dist: number[][] = Array.from({ length: h }, () => Array(w).fill(-1));
    const queue: Pt[] = [start];
    dist[start[0]][start[1]] = 0;
    const dirs: Pt[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    let head = 0;
    while (head < queue.length) {
      const [r, c] = queue[head++];
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= h || nc >= w) continue;
        if (grid[nr][nc] === "#" || dist[nr][nc] !== -1) continue;
        dist[nr][nc] = dist[r][c] + 1;
        queue.push([nr, nc]);
      }
    }
    return dist;
  }

  // Hungarian algorithm (min-cost assignment) for an n x m matrix, n <= m.
  function hungarian(cost: number[][]): number {
    const n = cost.length;
    const m = cost[0].length;
    const INF = 1e15;
    const u = Array(n + 1).fill(0);
    const v = Array(m + 1).fill(0);
    const p = Array(m + 1).fill(0);
    const way = Array(m + 1).fill(0);
    for (let i = 1; i <= n; i++) {
      p[0] = i;
      let j0 = 0;
      const minv = Array(m + 1).fill(INF);
      const used = Array(m + 1).fill(false);
      do {
        used[j0] = true;
        const i0 = p[j0];
        let delta = INF;
        let j1 = 0;
        for (let j = 1; j <= m; j++) {
          if (used[j]) continue;
          const cur = cost[i0 - 1][j - 1] - u[i0] - v[j];
          if (cur < minv[j]) {
            minv[j] = cur;
            way[j] = j0;
          }
          if (minv[j] < delta) {
            delta = minv[j];
            j1 = j;
          }
        }
        for (let j = 0; j <= m; j++) {
          if (used[j]) {
            u[p[j]] += delta;
            v[j] -= delta;
          } else {
            minv[j] -= delta;
          }
        }
        j0 = j1;
      } while (p[j0] !== 0);
      do {
        const j1 = way[j0];
        p[j0] = p[j1];
        j0 = j1;
      } while (j0 !== 0);
    }
    let total = 0;
    for (let j = 1; j <= m; j++) {
      if (p[j] !== 0) total += cost[p[j] - 1][j - 1];
    }
    return total;
  }

  function solveRegion(lines: string[]): number {
    const robots: Pt[] = [];
    const shelters: Pt[] = [];
    lines.forEach((line, r) => {
      for (let c = 0; c < line.length; c++) {
        if (line[c] === "@") robots.push([r, c]);
        else if (line[c] === "S") shelters.push([r, c]);
      }
    });

    const BIG = 1e9; // unreachable pairing penalty
    const cost = robots.map((rb) => {
      const dist = bfs(lines, rb);
      return shelters.map(([sr, sc]) => (dist[sr][sc] === -1 ? BIG : dist[sr][sc]));
    });

    return hungarian(cost);
  }

    const regions = input.split(/\n\s*\n/).map((b) => b.split("\n"));
  let product = 1n;
  for (const region of regions) {
    const best = solveRegion(region);
    console.log("region:", best);
    product *= BigInt(best);
  }

  return product.toString()
}

const part2 = (rawInput: string) => {
  const input = parseInput(rawInput)

  function solveRegion(lines: string[]): number {
    const H = lines.length;
    const W = Math.max(...lines.map((l) => l.length));
    const N = H * W;
    if (N > 65535) throw new Error("grid too large for Uint16 cell ids");

    const wall = new Uint8Array(N).fill(1);
    const shelter = new Uint8Array(N);
    const startList: number[] = [];
    for (let r = 0; r < H; r++) {
      for (let c = 0; c < lines[r].length; c++) {
        const ch = lines[r][c];
        const i = r * W + c;
        if (ch !== "#") wall[i] = 0;
        if (ch === "S") shelter[i] = 1;
        if (ch === "@") startList.push(i);
      }
    }
    const n = startList.length;

    // d: 0 right, 1 left, 2 down, 3 up. nbr[d][cell] = target cell or -1.
    const DR = [0, 0, 1, -1];
    const DC = [1, -1, 0, 0];
    const DESC = [true, false, true, false]; // iterate front-first in direction of travel
    const nbr = DR.map((_, d) => {
      const a = new Int32Array(N).fill(-1);
      for (let r = 0; r < H; r++) {
        for (let c = 0; c < W; c++) {
          const i = r * W + c;
          if (wall[i]) continue;
          const nr = r + DR[d];
          const nc = c + DC[d];
          if (nr < 0 || nc < 0 || nr >= H || nc >= W) continue;
          const t = nr * W + nc;
          if (!wall[t]) a[i] = t;
        }
      }
      return a;
    });

    // Heuristic table: distance from each cell to its nearest shelter.
    const INF = 1 << 28;
    const distS = new Int32Array(N).fill(INF);
    const q: number[] = [];
    for (let i = 0; i < N; i++) if (shelter[i]) { distS[i] = 0; q.push(i); }
    for (let qi = 0; qi < q.length; qi++) {
      const c = q[qi];
      for (let d = 0; d < 4; d++) {
        const t = nbr[d][c];
        if (t >= 0 && distS[t] === INF) { distS[t] = distS[c] + 1; q.push(t); }
      }
    }

    // ---- state storage: packed rows + open-addressing hash table ----
    let cap = 1 << 20;
    let pool = new Uint16Array(cap * n);
    let gArr = new Int32Array(cap);
    let count = 0;
    let tsize = 1 << 21;
    let table = new Int32Array(tsize); // stores id + 1, 0 = empty
    const tmp = new Uint16Array(n);

    const hashOf = (buf: Uint16Array, off: number): number => {
      let h = 0x811c9dc5 | 0;
      for (let i = 0; i < n; i++) {
        h ^= buf[off + i];
        h = Math.imul(h, 0x01000193);
      }
      h ^= h >>> 15;
      h = Math.imul(h, 0x2c1b3c6d);
      h ^= h >>> 12;
      return h >>> 0;
    };

    const findSlot = (): number => {
      const mask = tsize - 1;
      let s = hashOf(tmp, 0) & mask;
      for (;;) {
        const e = table[s];
        if (e === 0) return s;
        const off = (e - 1) * n;
        let eq = true;
        for (let i = 0; i < n; i++) {
          if (pool[off + i] !== tmp[i]) { eq = false; break; }
        }
        if (eq) return s;
        s = (s + 1) & mask;
      }
    };

    const rehash = () => {
      tsize *= 2;
      table = new Int32Array(tsize);
      const mask = tsize - 1;
      for (let id = 0; id < count; id++) {
        let s = hashOf(pool, id * n) & mask;
        while (table[s] !== 0) s = (s + 1) & mask;
        table[s] = id + 1;
      }
    };

    const insertAt = (slot: number, g: number): number => {
      if (count === cap) {
        cap *= 2;
        const np = new Uint16Array(cap * n);
        np.set(pool);
        pool = np;
        const ng = new Int32Array(cap);
        ng.set(gArr);
        gArr = ng;
      }
      const id = count++;
      pool.set(tmp, id * n);
      gArr[id] = g;
      table[slot] = id + 1;
      if (count * 2 > tsize) rehash();
      return id;
    };

    const hOfTmp = (): number => {
      let m = 0;
      for (let i = 0; i < n; i++) {
        const d = distS[tmp[i]];
        if (d > m) m = d;
      }
      return m;
    };

    const buckets: number[][] = [];
    const push = (f: number, id: number) => {
      while (buckets.length <= f) buckets.push([]);
      buckets[f].push(id);
    };

    // ---- seed ----
    startList.sort((a, b) => a - b);
    tmp.set(startList);
    const h0 = hOfTmp();
    if (h0 >= INF) throw new Error("a robot cannot reach any shelter");
    insertAt(findSlot(), 0);
    push(h0, 0);

    const occ = new Uint8Array(N);

    for (let f = 0; f < buckets.length; f++) {
      const b = buckets[f];
      if (!b) continue;
      for (let bi = 0; bi < b.length; bi++) {
        const id = b[bi];
        const g = gArr[id];
        const off = id * n;

        let hv = 0;
        for (let i = 0; i < n; i++) {
          const d = distS[pool[off + i]];
          if (d > hv) hv = d;
        }
        if (g + hv !== f) continue; // stale entry (g was improved later)
        if (hv === 0) return g;     // every robot is on a shelter

        for (let d = 0; d < 4; d++) {
          for (let i = 0; i < n; i++) occ[pool[off + i]] = 1;
          const nb = nbr[d];
          if (DESC[d]) {
            for (let i = n - 1; i >= 0; i--) {
              const p = pool[off + i];
              const t = nb[p];
              if (t >= 0 && !occ[t]) { occ[p] = 0; occ[t] = 1; tmp[i] = t; }
              else tmp[i] = p;
            }
          } else {
            for (let i = 0; i < n; i++) {
              const p = pool[off + i];
              const t = nb[p];
              if (t >= 0 && !occ[t]) { occ[p] = 0; occ[t] = 1; tmp[i] = t; }
              else tmp[i] = p;
            }
          }
          for (let i = 0; i < n; i++) occ[tmp[i]] = 0;
          tmp.sort(); // typed-array sort is numeric

          const nh = hOfTmp();
          if (nh >= INF) continue;
          const ng = g + 1;
          const slot = findSlot();
          if (table[slot] === 0) {
            const nid = insertAt(slot, ng);
            push(ng + nh, nid);
          } else {
            const eid = table[slot] - 1;
            if (gArr[eid] > ng) {
              gArr[eid] = ng;
              push(ng + nh, eid);
            }
          }
        }
      }
      buckets[f] = []; // free memory for finished levels
    }
  throw new Error("No solution for region");
  }

  const regions = input.split(/\n\s*\n/).map((b) => b.split("\n"));
  let product = 1n;
  for (const region of regions) {
    const best = solveRegion(region);
    console.log("region:", best);
    product *= BigInt(best);
  }

  return product.toString()
}

run({
  part1: {
    tests: [
      // {
      //   input: ``,
      //   expected: "",
      // },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      // {
      //   input: ``,
      //   expected: "",
      // },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
})
