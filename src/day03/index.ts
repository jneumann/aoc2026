import run from "aocrunner"

const parseInput = (rawInput: string) => rawInput

function countSquares(input) {
}

const part1 = (rawInput: string) => {
  const grid = parseInput(rawInput).split("\n").map(l => l.trim()).filter(l => l.length > 0);
  const rows = grid.length;
  const cols = rows ? grid[0].length : 0;
  let count = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== "#") continue;
      // k is the side length of the square
      for (let k = 1; r + k < rows && c + k < cols; k++) {
        if (
          grid[r][c + k] === "#" &&
          grid[r + k][c] === "#" &&
          grid[r + k][c + k] === "#"
        ) {
          count++;
        }
      }
    }
  }
  return count;
}

const part2 = (rawInput: string) => {
  const grid = parseInput(rawInput).split("\n").map(l => l.trim()).filter(l => l.length > 0);
  const rows = grid.length;
  const cols = rows ? grid[0].length : 0;

  const isTree = (r, c) =>
    r >= 0 && r < rows && c >= 0 && c < cols && grid[r][c] === "#";

  const trees = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if (grid[r][c] === "#") trees.push([r, c]);

  let count = 0;
  for (const [r, c] of trees) {
    // Edge vector (dr, dc) with dr > 0, dc >= 0 (one canonical rotation per square)
    for (let dr = 1; dr < rows; dr++) {
      for (let dc = 0; dc < cols; dc++) {
        // B = A + (dr, dc)
        const br = r + dr, bc = c + dc;
        // D = A + (-dc, dr) rotated 90°
        const dr2 = r - dc, dc2 = c + dr;
        // C = B + (-dc, dr)
        const cr = br - dc, cc = bc + dr;
        if (
          isTree(br, bc) &&
          isTree(dr2, dc2) &&
          isTree(cr, cc)
        ) {
          count++;
        }
      }
    }
  }
  return count;
}

run({
  part1: {
    tests: [
      {
        input: `#...#
.....
.....
.....
#...#`,
        expected: 1,
      },
      {
        input: `#.###
.##.#
##.##
.#.#.
.##.#`,
        expected: 1,
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `#...#
.....
.....
.....
#...#`,
        expected: 1,
      },
      {
        input: `.#...
....#
.....
#....
...#.
`,
        expected: 1,
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
})
