import run from "aocrunner"

const parseInput = (rawInput: string) => rawInput

const part1 = (rawInput: string) => {
  const input = parseInput(rawInput)

  function parseInputLocal(text: string): { seed: string; start: number; length: number } {
    const seed = text.match(/^Seed:\s*(\w+)/m)?.[1];
    const start = text.match(/^Password start:\s*(\d+)/m)?.[1];
    const length = text.match(/^Password length:\s*(\d+)/m)?.[1];

    if (!seed || !start || !length) {
      throw new Error("Input is not in the expected format");
    }
    return { seed, start: Number(start), length: Number(length) };
  }

  function extendPassword(seed: string, start: number, length: number): string {
    // "start" is 1-indexed, as in the puzzle statement
    const end = start - 1 + length; // exclusive end index (0-indexed)
    const buf: string[] = seed.split("");

    for (let n = 1; buf.length < end; n++) {
      const from = n - 1; // Nth letter, 0-indexed
      const to = from + n - 1; // last letter of the N-letter slice
      if (to >= buf.length) {
        throw new Error(`Step ${n} needs letters beyond the current string`);
      }
      // Copy the N letters starting at the Nth letter, in reverse order, to the end.
      // Indices read are all below the length at the start of the step, so
      // pushing while reading is safe.
      for (let i = to; i >= from; i--) {
        buf.push(buf[i]);
      }
    }

    return buf.slice(start - 1, end).join("");
  }

  const { seed, start, length } = parseInputLocal(input);

  return extendPassword(seed, start, length)
}

const part2 = (rawInput: string) => {
  const input = parseInput(rawInput)

  function parseInputLocal(text: string): { seed: string; start: number; length: number } {
    const seed = text.match(/^Seed:\s*(\w+)/m)?.[1];
    const start = text.match(/^Password start:\s*(\d+)/m)?.[1];
    const length = text.match(/^Password length:\s*(\d+)/m)?.[1];
    if (!seed || !start || !length) throw new Error("Bad input format");
    return { seed, start: Number(start), length: Number(length) };
  }

  // Letter at 1-indexed position p of the infinitely extended string.
  function letterAt(seed: string, p: number): string {
    const L0 = seed.length;
    while (p > L0) {
      const extra = p - L0;
      // Smallest N with N(N+1)/2 >= extra
      let n = Math.max(1, Math.floor((Math.sqrt(1 + 8 * extra) - 1) / 2));
      while ((n * (n + 1)) / 2 < extra) n++;
      while (n > 1 && ((n - 1) * n) / 2 >= extra) n--;

      const prevLen = L0 + ((n - 1) * n) / 2;
      const j = p - prevLen; // 1..n, position within step n's block
      p = 2 * n - j; // source position (1-indexed) in the earlier string
    }
    return seed[p - 1];
  }

  function password(seed: string, start: number, length: number): string {
    let out = "";
    for (let i = 0; i < length; i++) out += letterAt(seed, start + i);
    return out;
  }

  const OFFSET = 100000000000000; // 1e14, safe in a double (< 2^53)

  // Sanity check against the puzzle examples:
  console.log(password("abcde", 60, 8)); // dceacbed
  console.log(password("abcde", 60 + OFFSET, 8)); // edebcaac

  const { seed, start, length } = parseInputLocal(input);
  return password(seed, start + OFFSET, length)
}

run({
  part1: {
    tests: [
      {
        input: `Seed: abcde
Password start: 60
Password length: 8`,
        expected: "dceacbed",
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `Seed: abcde
Password start: 60
Password length: 8`,
        expected: "edebcaac",
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
})
