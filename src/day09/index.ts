import run from "aocrunner"

const parseInput = (rawInput: string) => rawInput

const part1 = (rawInput: string) => {
  const input = parseInput(rawInput)
  const U = 1, D = 2, L = 4, R = 8;

  const SHAPES: Record<string, number> = {
    "|": U | D,
    "-": L | R,
    F: D | R,
    "7": D | L,
    L: U | R,
    J: U | L,
  };

  const BASE: Record<number, number> = {
    [U | D]: 2,
    [L | R]: 3,
    [D | R]: 5,
    [D | L]: 7,
    [U | R]: 11,
    [U | L]: 13,
  };

  // direction bit, row delta, col delta, opposite bit
  const DIRS: [number, number, number, number][] = [
    [U, -1, 0, D],
    [D, 1, 0, U],
    [L, 0, -1, R],
    [R, 0, 1, L],
  ];

  function solve(input: string): number {
    const grid = input.trim().split("\n").map((l) => l.trim());
    const H = grid.length;
    const W = grid[0].length;

    // Candidate connection masks for each cell. 0 = no connections (obstruction).
    const cands: number[][][] = grid.map((row) =>
                                         [...row].map((ch) => {
      if (ch === "#") return [0];
      if (ch === ".") return Object.values(SHAPES);
      return [SHAPES[ch]];
    })
                                        );

                                        // Arc consistency: a candidate survives only if, in every direction, some
                                        // neighbor candidate agrees about whether the edge between them exists.
                                        // Edges of the board behave like an obstruction (mask 0).
                                        let changed = true;
                                        while (changed) {
                                          changed = false;
                                          for (let r = 0; r < H; r++) {
                                            for (let c = 0; c < W; c++) {
                                              const cur = cands[r][c];
                                              if (cur.length <= 1) continue;
                                              const next = cur.filter((m) =>
                                                                      DIRS.every(([d, dr, dc, opp]) => {
                                                const nr = r + dr, nc = c + dc;
                                                const nCands =
                                                  nr < 0 || nr >= H || nc < 0 || nc >= W ? [0] : cands[nr][nc];
                                                const wants = (m & d) !== 0;
                                                return nCands.some((nm) => ((nm & opp) !== 0) === wants);
                                              })
                                                                     );
                                                                     if (next.length !== cur.length) {
                                                                       cands[r][c] = next;
                                                                       changed = true;
                                                                     }
                                            }
                                          }
                                        }

                                        let total = 0;
                                        for (let r = 0; r < H; r++) {
                                          for (let c = 0; c < W; c++) {
                                            const cs = cands[r][c];
                                            if (cs.length === 1 && cs[0] !== 0) {
                                              total += BASE[cs[0]] * (1 + r + 1000 * c);
                                            }
                                          }
                                        }
                                        return total;
  }

  // Tests from the puzzle text
  console.assert(solve("...#..\n......\nF...F.\nL..7..\n......\n...#..") === 290521);
  console.assert(solve("F-7\n|#|\nL-J") === 50104);
  console.assert(
    solve(`..........
          .|.F..|...
          ..|....-..
          ...L.F-..J
    L...#...-.
      .....-...|
      ..7#L..|..
      |.........
      ..||..-.-.
      ..........`) === 1853455
  );

  return solve(input)
}

const part2 = (rawInput: string) => {
  const input = parseInput(rawInput)
  const U = 1, D = 2, L = 4, R = 8;

const SHAPES: Record<string, number> = {
  "|": U | D, "-": L | R, F: D | R, "7": D | L, L: U | R, J: U | L,
};
const BASE: Record<number, number> = {
  [U | D]: 2, [L | R]: 3, [D | R]: 5, [D | L]: 7, [U | R]: 11, [U | L]: 13,
};

function solve(input: string): number {
  const grid = input.trim().split("\n").map((l) => l.trim());
  const H = grid.length, W = grid[0].length;
  const open = (r: number, c: number) =>
    r >= 0 && r < H && c >= 0 && c < W && grid[r][c] !== "#";
  const cellsList: number[] = [];
  for (let r = 0; r < H; r++)
    for (let c = 0; c < W; c++) if (grid[r][c] !== "#") cellsList.push(r * W + c);
  const N = cellsList.length;

  // Edge array: index 2*cell = edge to the right, 2*cell+1 = edge downward.
  // 0 = unknown, 1 = present, -1 = absent.
  const edgeOf = (r: number, c: number): number[] => {
    // order: U, D, L, R (edge index or -1 if the edge cannot exist)
    return [
      open(r - 1, c) ? 2 * ((r - 1) * W + c) + 1 : -1,
      open(r + 1, c) ? 2 * (r * W + c) + 1 : -1,
      open(r, c - 1) ? 2 * (r * W + c - 1) : -1,
      open(r, c + 1) ? 2 * (r * W + c) : -1,
    ];
  };
  const adj: number[][] = new Array(H * W);
  for (const id of cellsList) adj[id] = edgeOf(Math.floor(id / W), id % W);

  // Other endpoint of edge index e (from cell id).
  const endpoints = (e: number): [number, number] => {
    const id = e >> 1;
    return e & 1 ? [id, id + W] : [id, id + 1];
  };

  const init = new Int8Array(2 * H * W);
  for (const id of cellsList) {
    const r = Math.floor(id / W), c = id % W;
    if (adj[id][1] < 0) init[2 * id + 1] = -1;
    if (adj[id][3] < 0) init[2 * id] = -1;
    // Edges that don't exist at all are marked absent
  }
  // Mark absent edges that touch obstructions/borders (unused indices are harmless).
  for (let id = 0; id < H * W; id++) {
    const r = Math.floor(id / W), c = id % W;
    if (!open(r, c)) { init[2 * id] = -1; init[2 * id + 1] = -1; }
    if (!open(r, c + 1)) init[2 * id] = -1;
    if (!open(r + 1, c)) init[2 * id + 1] = -1;
  }
  // Fixed shapes.
  const dirBits = [U, D, L, R];
  for (const id of cellsList) {
    const ch = grid[Math.floor(id / W)][id % W];
    if (ch === ".") continue;
    const m = SHAPES[ch];
    for (let k = 0; k < 4; k++) {
      const e = adj[id][k];
      const want = (m & dirBits[k]) !== 0;
      if (e < 0) { if (want) return NaN; continue; }
      const v = want ? 1 : -1;
      if (init[e] !== 0 && init[e] !== v) return NaN;
      init[e] = v;
    }
  }

  const parent = new Int32Array(H * W);
  const size = new Int32Array(H * W);
  const find = (x: number): number => {
    while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
  };

  // Returns false on contradiction.
  function propagate(e: Int8Array): boolean {
    let changed = true;
    while (changed) {
      changed = false;
      for (const id of cellsList) {
        let inn = 0, unk = 0;
        for (const ei of adj[id]) {
          if (ei < 0) continue;
          if (e[ei] === 1) inn++;
          else if (e[ei] === 0) unk++;
        }
        if (inn > 2 || inn + unk < 2) return false;
        if (unk > 0 && (inn === 2 || inn + unk === 2)) {
          const v = inn === 2 ? -1 : 1;
          for (const ei of adj[id]) if (ei >= 0 && e[ei] === 0) e[ei] = v;
          changed = true;
        }
      }
      // Cycle handling with union-find over chosen edges.
      for (const id of cellsList) { parent[id] = id; size[id] = 1; }
      const cyc: number[] = [];
      for (const id of cellsList) {
        for (const k of [0, 1]) {
          const ei = 2 * id + k;
          if (e[ei] !== 1) continue;
          const [a, b] = endpoints(ei);
          const ra = find(a), rb = find(b);
          if (ra === rb) cyc.push(ra);
          else { parent[ra] = rb; size[rb] += size[ra]; }
        }
      }
      for (const root of cyc) if (size[find(root)] !== N) return false;
      for (const id of cellsList) {
        for (const k of [0, 1]) {
          const ei = 2 * id + k;
          if (e[ei] !== 0) continue;
          const [a, b] = endpoints(ei);
          if (find(a) === find(b)) { e[ei] = -1; changed = true; }
        }
      }
    }
    return true;
  }

  function search(e: Int8Array): Int8Array | null {
    if (!propagate(e)) return null;
    // Choose an unknown edge, preferring one next to a cell with a single chosen edge.
    let pick = -1;
    for (const id of cellsList) {
      let inn = 0, cand = -1;
      for (const ei of adj[id]) {
        if (ei < 0) continue;
        if (e[ei] === 1) inn++;
        else if (e[ei] === 0 && cand < 0) cand = ei;
      }
      if (cand >= 0) {
        if (inn === 1) { pick = cand; break; }
        if (pick < 0) pick = cand;
      }
    }
    if (pick < 0) return e; // fully decided and consistent
    for (const v of [1, -1]) {
      const copy = e.slice();
      copy[pick] = v;
      const res = search(copy);
      if (res) return res;
    }
    return null;
  }

  const sol = search(init.slice());
  if (!sol) return NaN;

  let total = 0;
  for (const id of cellsList) {
    let m = 0;
    for (let k = 0; k < 4; k++) {
      const ei = adj[id][k];
      if (ei >= 0 && sol[ei] === 1) m |= dirBits[k];
    }
    const r = Math.floor(id / W), c = id % W;
    total += BASE[m] * (1 + r + 1000 * c);
  }
  return total;
}

// Tests from the puzzle text
console.assert(solve("F-7#F7\nL.....\nF..JF.\nL..7..\nF.....\nL-J#LJ") === 662985);
console.assert(
  solve(`..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........`) === 2663193
);

  return solve(input)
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
