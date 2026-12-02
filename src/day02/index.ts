import run from "aocrunner"

const parseInput = (rawInput: string) => rawInput.split('')

function isLetter(str) {
  return str.length === 1 && str.match(/[a-z]/i);
}

const part1 = (rawInput: string) => {
  const input = parseInput(rawInput)
  const track = 'roygbv'.split('')
  const il = (input.length < 40)
  let counter = 0
  let result = 0

  input.forEach((i, index) => {
    while(counter >= 0) {
      if (!isLetter(i)) {
        break;
      }
      counter += 1
      result += 1
      if (counter > (track.length - 1)) {
        counter = 0
      }

      if (track[counter] === i) {
        break
      }
    }
  })

  return result
}

function rainbowDistance(input) {
  const order = "roygbv";

  // Count how many of each instruction are available
  const counts = {};
  for (const c of order) counts[c] = 0;
  for (const c of input.trim()) counts[c]++;

  // Distance from current color to the instruction's color (1..6)
  const dist = (from, to) =>
    ((order.indexOf(to) - order.indexOf(from) - 1 + 6) % 6) + 1;

  let current = "r";
  let total = 0;
  const remaining = input.trim().length;

  for (let i = 0; i < remaining; i++) {
    // Greedy: pick the available instruction with the largest distance
    let best = null;
    let bestDist = 0;
    for (const c of order) {
      if (counts[c] > 0) {
        const d = dist(current, c);
        if (d > bestDist) {
          bestDist = d;
          best = c;
        }
      }
    }
    counts[best]--;
    total += bestDist;
    current = best;
  }
  return total;
}

const part2 = (rawInput: string) => {
  const input = rawInput
  const order = "roygbv";

  // Count how many of each instruction are available
  const counts = {};
  for (const c of order) counts[c] = 0;
  for (const c of input.trim()) counts[c]++;

  // Distance from current color to the instruction's color (1..6)
  const dist = (from, to) =>
    ((order.indexOf(to) - order.indexOf(from) - 1 + 6) % 6) + 1;

  let current = "r";
  let total = 0;
  const remaining = input.trim().length;

  for (let i = 0; i < remaining; i++) {
    // Greedy: pick the available instruction with the largest distance
    let best = null;
    let bestDist = 0;
    for (const c of order) {
      if (counts[c] > 0) {
        const d = dist(current, c);
        if (d > bestDist) {
          bestDist = d;
          best = c;
        }
      }
    }
    counts[best]--;
    total += bestDist;
    current = best;
  }
  return total;
}

run({
  part1: {
    tests: [
      {
        input: `roygbv`,
        expected: 11,
      },
      {
        input: `vbgyor`,
        expected: 30,
      },
      {
        input: `vvvvvv`,
        expected: 35,
      },
      {
        input: `obbvb`,
        expected: 16,
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `rybryb`,
        expected: 32,
      },
      {
        input: `vrvbvg`,
        expected: 33,
      },
      {
        input: `groovyyoyo`,
        expected: 55,
      },
      {
        input: `roygbvroygbvroygbv`,
        expected: 103,
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
})
