import run from "aocrunner"

const parseInput = (rawInput: string) => rawInput

const part1 = (rawInput: string) => {
  const input = parseInput(rawInput).split("\n")

  function minInstructions(code) {
    for (let p = 1; p <= code.length; p++) {
      const seen = new Array(p);
      const fits = [...code].every((color, i) => {
        if (color === "?") return true;
        seen[i % p] ??= color;
        return seen[i % p] === color;
      });
      if (fits) return p;
    }
  }

  return input.map(line => line.trim())
    .filter(Boolean)
    .reduce((sum, code) => sum + minInstructions(code), 0)
}

const part2 = (rawInput: string) => {
  const input = parseInput(rawInput).replace(/\s/g, "")

  function minInstructions(code) {
    for (let p = 1; p <= code.length; p++) {
      const seen = new Array(p);
      let fits = true;

      for (let i = 0; i < code.length; i++) {
        const color = code[i];
        if (color === "?") continue;

        const slot = i % p;
        if (seen[slot] === undefined) {
          seen[slot] = color;
        } else if (seen[slot] !== color) {
          fits = false;
          break;
        }
      }

      if (fits) return p;
    }
  }

  return minInstructions(input)
}

run({
  part1: {
    tests: [
      {
        input: `rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???`,
        expected: 16,
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `rro??
?g
?g???
??r?????
??g?
??
yy?v?o
???v
b?g??
?y??v?or
????r?o
??
?????
?r??v?r`,
        expected: 16,
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
})
