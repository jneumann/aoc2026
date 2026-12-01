import run from "aocrunner"

const parseInput = (rawInput: string) => rawInput

const part1 = (rawInput: string) => {
  const input = parseInput(rawInput).split(/[\r\n]+/)
  const il = (input.length < 40)

  let inputCount = {}

  input.forEach(ele => {
    inputCount[ele] = (inputCount[ele] || 0) + 1;
  })

  let topThree = Object.entries(inputCount)
    .sort(([, countA], [, countB]) => countB - countA)

  const ret = topThree[0][0] * topThree[1][0] * topThree[2][0]

  return ret
}

const part2 = (rawInput: string) => {
  const input = parseInput(rawInput).split(/[\r\n]+/)
  const il = (input.length < 40)

  let inputCount = {}

  input.forEach(ele => {
    inputCount[ele] = (inputCount[ele] || 0) + 1;
  })

  let topThree = Object.entries(inputCount)
    .sort(([, countA], [, countB]) => countA - countB)

  const ret = topThree[0][0] * topThree[1][0] * topThree[2][0]

  return ret

}

run({
  part1: {
    tests: [
      {
        input: `57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76`,
        expected: 186276,
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76`,
        expected: 193050,

      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
})
