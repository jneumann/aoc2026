import run from "aocrunner"

const parseInput = (rawInput: string) => rawInput

const part1 = (rawInput: string) => {
  const input = parseInput(rawInput)

  // Each instruction says: name = sum(coef * other) + (x, y)
  type Equation = { terms: [string, number][]; x: number; y: number };

  const AT = /^([A-Z]+) is at (-?\d+),(-?\d+)$/;
  const FROM = /^([A-Z]+) is ([+-]\d+),([+-]\d+) from ([A-Z]+)$/;
  const BETWEEN = /^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/;

  function parse(input: string): Map<string, Equation> {
    const defs = new Map<string, Equation>();
    for (const raw of input.split("\n")) {
      const line = raw.trim();
      let m: RegExpMatchArray | null;
      if ((m = line.match(AT))) {
        defs.set(m[1], { terms: [], x: +m[2], y: +m[3] });
      } else if ((m = line.match(FROM))) {
        defs.set(m[1], { terms: [[m[4], 1]], x: +m[2], y: +m[3] });
      } else if ((m = line.match(BETWEEN))) {
        defs.set(m[1], { terms: [[m[2], 0.5], [m[3], 0.5]], x: 0, y: 0 });
      } // anything else is an unrelated instruction
    }
  return defs;
  }

  type Row = { terms: Map<string, number>; x: number; y: number };

  function addTerm(terms: Map<string, number>, name: string, coef: number): void {
    const next = (terms.get(name) ?? 0) + coef;
    if (Math.abs(next) < 1e-12) terms.delete(name);
    else terms.set(name, next);
  }

  // target += factor * source
  function addScaled(target: Row, source: Row, factor: number): void {
    target.x += factor * source.x;
    target.y += factor * source.y;
    for (const [name, coef] of source.terms) addTerm(target.terms, name, factor * coef);
  }

  // Gaussian elimination, so circular definitions work too
  function solve(input: string, goal = "SHOVEL"): [number, number] {
    const defs = parse(input);

    // Only the locations the goal depends on matter
    const needed = new Set([goal]);
    for (const name of needed) {
      for (const [dep] of defs.get(name)?.terms ?? []) needed.add(dep);
    }

    // solved.get(v) means: v = row.(x, y) + sum(row.terms)
    const solved = new Map<string, Row>();

    for (const name of [...needed].reverse()) {
      const def = defs.get(name);
      if (!def) continue;

      // Write as: 0 = def - name
      const eq: Row = { terms: new Map(), x: def.x, y: def.y };
      for (const [dep, coef] of [...def.terms, [name, -1] as [string, number]]) {
        const known = solved.get(dep);
        if (known) addScaled(eq, known, coef);
        else addTerm(eq.terms, dep, coef);
      }

      const pivot = eq.terms.keys().next().value;
      if (pivot === undefined) continue; // redundant equation

      const k = eq.terms.get(pivot)!;
      eq.terms.delete(pivot);
      const row: Row = { terms: new Map(), x: 0, y: 0 };
      addScaled(row, eq, -1 / k);

      for (const other of solved.values()) {
        const coef = other.terms.get(pivot);
        if (coef === undefined) continue;
        other.terms.delete(pivot);
        addScaled(other, row, coef);
      }
      solved.set(pivot, row);
    }

    const result = solved.get(goal);
    if (!result || result.terms.size > 0) {
      throw new Error(`${goal} can't be determined from these instructions`);
    }
    return [result.x, result.y];
  }
  return solve(input)
}

const part2 = (rawInput: string) => {
  const input = parseInput(rawInput)

  // Each instruction says: name = sum(coef * other) + (x, y)
  type Equation = { terms: [string, number][]; x: number; y: number };

  const AT = /^([A-Z]+) is at (-?\d+),(-?\d+)$/;
  const FROM = /^([A-Z]+) is ([+-]\d+),([+-]\d+) from ([A-Z]+)$/;
  const BETWEEN = /^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/;

  function parse(input: string): [string, Equation][] {
    const defs: [string, Equation][] = [];
    for (const raw of input.split("\n")) {
      const line = raw.trim();
      let m: RegExpMatchArray | null;
      if ((m = line.match(AT))) {
        defs.push([m[1], { terms: [], x: +m[2], y: +m[3] }]);
      } else if ((m = line.match(FROM))) {
        defs.push([m[1], { terms: [[m[4], 1]], x: +m[2], y: +m[3] }]);
      } else if ((m = line.match(BETWEEN))) {
        defs.push([m[1], { terms: [[m[2], 0.5], [m[3], 0.5]], x: 0, y: 0 }]);
      }
    }
    return defs;
  }

  type Row = { terms: Map<string, number>; x: number; y: number };

  function addTerm(terms: Map<string, number>, name: string, coef: number): void {
    const next = (terms.get(name) ?? 0) + coef;
    if (Math.abs(next) < 1e-12) terms.delete(name);
    else terms.set(name, next);
  }

  // target += factor * source
  function addScaled(target: Row, source: Row, factor: number): void {
    target.x += factor * source.x;
    target.y += factor * source.y;
    for (const [name, coef] of source.terms) addTerm(target.terms, name, factor * coef);
  }

  // Gaussian elimination, so circular definitions work too
  function solve(input: string, goal = "SHOVEL"): [number, number] {
    const defs = parse(input);

    // solved.get(v) means: v = row.(x, y) + sum(row.terms)
    const solved = new Map<string, Row>();

    // Use every equation: the goal may only be pinned down "backwards",
    // e.g. from a known location that is defined in terms of it
    for (const [name, def] of defs) {

      // Write as: 0 = def - name
      const eq: Row = { terms: new Map(), x: def.x, y: def.y };
      for (const [dep, coef] of [...def.terms, [name, -1] as [string, number]]) {
        const known = solved.get(dep);
        if (known) addScaled(eq, known, coef);
        else addTerm(eq.terms, dep, coef);
      }

      if (eq.terms.size === 0) continue; // redundant equation
      // Pivot on the largest coefficient to limit rounding error
      const [pivot] = [...eq.terms].reduce((a, b) => (Math.abs(b[1]) > Math.abs(a[1]) ? b : a));

      const k = eq.terms.get(pivot)!;
      eq.terms.delete(pivot);
      const row: Row = { terms: new Map(), x: 0, y: 0 };
      addScaled(row, eq, -1 / k);

      for (const other of solved.values()) {
        const coef = other.terms.get(pivot);
        if (coef === undefined) continue;
        other.terms.delete(pivot);
        addScaled(other, row, coef);
      }
      solved.set(pivot, row);
    }

    const result = solved.get(goal);
    if (!result || result.terms.size > 0) {
      throw new Error(`${goal} can't be determined from these instructions`);
    }
    return [result.x, result.y];
  }

  console.log(input.split("\n").filter((line) => /\bX\b/.test(line)));
  return solve(input, "X")
}

run({
  part1: {
    tests: [
      {
        input: `A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B`,
        expected: [10185,13797],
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
