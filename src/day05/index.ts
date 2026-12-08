import run from "aocrunner"

const parseInput = (rawInput: string) => rawInput

const part1 = (rawInput: string) => {
  const input = parseInput(rawInput)
  const keys = [...input.matchAll(/\[(.+?)\]/g)].map(m => m[1]);

  const seen = new Set([0n]);
  let frontier = [0n];

  function press(n, b) {
    if (b === "oct") return BigInt(n.toString(8));
    if (b === "bksp") return n / 10n;
    if (b.includes("->")) {
      const [from, to] = b.split("->");
      return BigInt(n.toString().replaceAll(from, to));
    }
    if (b.startsWith("*")) return n * BigInt(b.slice(1));
    if (b.startsWith("/")) return n / BigInt(b.slice(1));
    return BigInt(n.toString() + b);
  }

  for (let i = 0; i < 3; i++) {
    frontier = [...new Set(frontier.flatMap(n => keys.map(k => press(n, k))))];
    frontier.forEach(n => seen.add(n));
  }

  return [...seen].reduce((sum, n) => sum + n, 0n).toString()
}

const part2 = (rawInput: string) => {
  const input = parseInput(rawInput)
  const keys = [...input.matchAll(/\[(.+?)\]/g)].map(m => m[1]);

  const seen = new Set([0n]);
  const queue = [0n];

  function press(n, b) {
    if (b === "oct") return BigInt(n.toString(8));
    if (b === "bksp") return n / 10n;
    if (b.includes("->")) {
      const [from, to] = b.split("->");
      return BigInt(n.toString().replaceAll(from, to));
    }
    if (b.startsWith("*")) return n * BigInt(b.slice(1));
    if (b.startsWith("/")) return n / BigInt(b.slice(1));
    return BigInt(n.toString() + b);
  }

  // the queue grows while we loop, and for...of visits the new items too
  for (const n of queue) {
    for (const k of keys) {
      const next = press(n, k);
      if (next <= 9999n && !seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }

  return [...seen].reduce((sum, n) => sum + n, 0n).toString()
}

run({
  part1: {
    tests: [
      {
        input: `[9] [*9] [/2] [1->9] [oct] [bksp]`,
        expected: '4268',
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `[9] [*9] [/2] [1->9] [oct] [bksp]`,
        expected: '35332647',
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
})
