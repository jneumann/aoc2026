import run from "aocrunner"

const parseInput = (rawInput: string) => rawInput

const part1 = (rawInput: string) => {
  const input = parseInput(rawInput)

  function run(program: string, start: number): number {
    let acc = start;

    // Matches e.g. "acc = acc + 48 if acc < 460" or "acc = 1538 - acc"
    const addRe = /^acc = acc \+ (-?\d+)(?: if acc ([<>]) (-?\d+))?$/;
    const subRe = /^acc = (-?\d+) - acc(?: if acc ([<>]) (-?\d+))?$/;

    for (const raw of program.split("\n")) {
      const line = raw.trim();
      if (!line) continue;

      let m = addRe.exec(line);
      let kind: "add" | "sub";
      if (m) {
        kind = "add";
      } else {
        m = subRe.exec(line);
        if (!m) throw new Error(`Cannot parse line: ${line}`);
        kind = "sub";
      }

      const x = parseInt(m[1], 10);
      const op = m[2];
      const y = m[3] !== undefined ? parseInt(m[3], 10) : undefined;

      // Check the optional condition
      if (op !== undefined && y !== undefined) {
        if (op === "<" && !(acc < y)) continue;
        if (op === ">" && !(acc > y)) continue;
      }

      acc = kind === "add" ? acc + x : x - acc;
    }

    return acc;
  }

  return run(input, 2026)
}

const part2 = (rawInput: string) => {
  const input = parseInput(rawInput)

  type Interval = [number, number]; // inclusive integer range

  type Instr = {
    kind: "add" | "sub";
    x: number;
    cond?: { op: "<" | ">"; y: number };
  };

  const addRe = /^acc = acc \+ (-?\d+)(?: if acc ([<>]) (-?\d+))?$/;
  const subRe = /^acc = (-?\d+) - acc(?: if acc ([<>]) (-?\d+))?$/;

  function parse(program: string): Instr[] {
    const out: Instr[] = [];
    for (const raw of program.split("\n")) {
      const line = raw.trim();
      if (!line) continue;
      let kind: "add" | "sub" = "add";
      let m = addRe.exec(line);
      if (!m) {
        m = subRe.exec(line);
        kind = "sub";
      }
      if (!m) throw new Error(`Cannot parse line: ${line}`);
      const instr: Instr = { kind, x: parseInt(m[1], 10) };
      if (m[2] !== undefined) {
        instr.cond = { op: m[2] as "<" | ">", y: parseInt(m[3], 10) };
      }
      out.push(instr);
    }
    return out;
  }

  function normalize(ivs: Interval[]): Interval[] {
    const s = ivs.filter(([a, b]) => a <= b).sort((p, q) => p[0] - q[0]);
    const res: Interval[] = [];
    for (const [a, b] of s) {
      const last = res[res.length - 1];
      if (last && a <= last[1] + 1) last[1] = Math.max(last[1], b);
      else res.push([a, b]);
    }
    return res;
  }

  function intersect(ivs: Interval[], lo: number, hi: number): Interval[] {
    const res: Interval[] = [];
    for (const [a, b] of ivs) {
      const na = Math.max(a, lo);
      const nb = Math.min(b, hi);
      if (na <= nb) res.push([na, nb]);
    }
    return res;
  }

  // Set of accumulator values before `ins` that produce a value in `S` after it.
  function preimage(ins: Instr, S: Interval[]): Interval[] {
    // Region where the instruction runs, and where it is skipped.
    let runLo = -Infinity, runHi = Infinity;
    let skip: Interval[] = [];
    if (ins.cond) {
      if (ins.cond.op === "<") {
        runHi = ins.cond.y - 1;
        skip = [[ins.cond.y, Infinity]];
      } else {
        runLo = ins.cond.y + 1;
        skip = [[-Infinity, ins.cond.y]];
      }
    }

    // Instruction ran: a = f^-1(s), restricted to the run region.
    const mapped: Interval[] = S.map(([lo, hi]) =>
                                     ins.kind === "add"
                                       ? [lo - ins.x, hi - ins.x]
                                       : [ins.x - hi, ins.x - lo]
                                    );
                                    const ran = intersect(mapped, runLo, runHi);

                                    // Instruction skipped: a is unchanged, so a must already be in S.
                                    const skipped: Interval[] = [];
                                    for (const [lo, hi] of skip) skipped.push(...intersect(S, lo, hi));

                                    return normalize([...ran, ...skipped]);
  }

  function countInputs(program: string, target: number): number {
    const instrs = parse(program);
    let S: Interval[] = [[target, target]];
    for (let i = instrs.length - 1; i >= 0; i--) {
      S = preimage(instrs[i], S);
    }
    return S.reduce((sum, [a, b]) => sum + (b - a + 1), 0);
  }

  return countInputs(input, 2026)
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
