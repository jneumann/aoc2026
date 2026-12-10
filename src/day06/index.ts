import run from "aocrunner"

const parseInput = (rawInput: string) => rawInput

const part1 = (rawInput: string) => {
  const input = parseInput(rawInput).split(/\r?\n/)

  const graph = new Map<string, Set<string>>();

  function connect(a: string, b: string): void {
    if (!graph.has(a)) graph.set(a, new Set());
    graph.get(a)!.add(b);
  }

  for (const line of input) {
    const [a, rest] = line.trim().split("-");
    for (const b of rest.split(",")) {
      connect(a, b);
      connect(b, a);
    }
  }

  function distances(start: string): Map<string, number> {
    const dist = new Map<string, number>([[start, 0]]);
    const queue = [start];
    for (const node of queue) { // the array grows as we search
      for (const next of graph.get(node)!) {
        if (!dist.has(next)) {
          dist.set(next, dist.get(node)! + 1);
          queue.push(next);
        }
      }
    }
    return dist;
  }

  const corners = [...graph.keys()]
    .filter((id) => graph.get(id)!.size === 2)
    .map(distances);

  const eccentricity = (id: string): number =>
    Math.max(...corners.map((d) => d.get(id)!));

  const middle = [...graph.keys()].reduce((best, id) =>
    eccentricity(id) < eccentricity(best) ? id : best
  );

  return middle
}

const part2 = (rawInput: string) => {
  const input = parseInput(rawInput).split(/\r?\n/)

  const graph = new Map<string, Set<string>>();
  const link = (a: string, b: string) => {
    if (!graph.has(a)) graph.set(a, new Set());
    graph.get(a)!.add(b);
  };

  for (const line of input) {
    const [a, rest] = line.trim().split("-");
    for (const b of rest.split(",")) {
      link(a, b);
      link(b, a);
    }
  }

  function distances(start: string): Map<string, number> {
    const dist = new Map<string, number>([[start, 0]]);
    const queue = [start];
    for (const node of queue) {
      for (const next of graph.get(node)!) {
        if (!dist.has(next)) {
          dist.set(next, dist.get(node)! + 1);
          queue.push(next);
        }
      }
    }
    return dist;
  }

  // Corners have exactly two connections.
  const corners = [...graph.keys()].filter((id) => graph.get(id)!.size === 2);
  const a = corners[0];
  const dA = distances(a);

  // Of the other corners, the nearest one to `a` is adjacent along an edge.
  const b = corners
    .slice(1)
    .reduce((best, c) => (dA.get(c)! < dA.get(best)! ? c : best));
  const dB = distances(b);
  const side = dA.get(b)!; // = N - 1

  // Canonical layout: a at (0,0), b at (N-1,0).
  // dA = x + y and dB = (N-1-x) + y, so solve for x then y.
  const canon = new Map<string, [number, number]>();
  for (const id of graph.keys()) {
    const x = (dA.get(id)! - dB.get(id)! + side) / 2;
    const y = dA.get(id)! - x;
    canon.set(id, [x, y]);
  }

  // The 8 rotations/reflections of the grid.
  const transforms: ((p: [number, number]) => [number, number])[] = [
    ([x, y]) => [x, y],
    ([x, y]) => [-y, x],
    ([x, y]) => [-x, -y],
    ([x, y]) => [y, -x],
    ([x, y]) => [-x, y],
    ([x, y]) => [x, -y],
    ([x, y]) => [y, x],
    ([x, y]) => [-y, -x],
  ];

  const anchors: Record<string, [number, number]> = {
    "1": [47, 30],
    "2": [29, 59],
    "3": [56, 35],
  };

  function place(id: string, t: (p: [number, number]) => [number, number]) {
    return t(canon.get(id)!);
  }

  let result: Map<string, [number, number]> | undefined;
  for (const t of transforms) {
    const p1 = place("1", t);
    const dx = anchors["1"][0] - p1[0];
    const dy = anchors["1"][1] - p1[1];
    const ok = ["2", "3"].every((id) => {
      const p = place(id, t);
      return p[0] + dx === anchors[id][0] && p[1] + dy === anchors[id][1];
    });
    if (ok) {
      result = new Map();
      for (const id of graph.keys()) {
        const p = place(id, t);
        result.set(id, [p[0] + dx, p[1] + dy]);
      }
      break;
    }
  }

  if (!result) throw new Error("No orientation matches lights 1, 2 and 3");

  const [x, y] = result.get("2026")!;
  return `${x},${y}`
}

run({
  part1: {
    tests: [
      {
        input: `7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3`,
        expected: '6',
      },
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
