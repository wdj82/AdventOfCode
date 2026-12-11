// Advent of Code day 11
// https://adventofcode.com/2026/day/11

import { rawInput } from "./rawInput";

// const rawInput = `acc = acc + 48 if acc < 460
// acc = 1538 - acc
// acc = 2109 - acc if acc > 1055
// acc = acc + 513
// acc = acc + -8 if acc > 1554
// acc = 3937 - acc
// acc = 4773 - acc if acc > 2385
// acc = acc + 1 if acc > 2380
// acc = 4765 - acc if acc < 2382
// acc = acc + -1 if acc < 2384
// acc = 4769 - acc if acc < 2385
// acc = acc + -359`;

const program = rawInput.split("\n").map((line) => line.replace("acc = ", ""));

function runProgram(acc: number, instruction: string) {
  if (instruction.includes("+")) {
    const [, valueString] = instruction.split(" + ");
    return acc + Number(valueString);
  }
  const [valueString] = instruction.split(" - ");

  return Number(valueString) - acc;
}

function parseProgram(acc: number, instruction: string) {
  let operation = "";
  let condition = "";

  if (instruction.includes("if")) {
    [operation, condition] = instruction.split(" if ");
  } else {
    operation = instruction;
  }

  if (condition) {
    const [, operator, valueString] = condition.split(" ");
    const value = Number(valueString);
    if (operator === "<" && acc < value) {
      return runProgram(acc, operation);
    }
    if (operator === ">" && acc > value) {
      return runProgram(acc, operation);
    }

    return acc;
  }

  return runProgram(acc, operation);
}

function solvePartOne() {
  let acc = 2026;
  program.forEach((line) => {
    acc = parseProgram(acc, line);
  });

  return acc;
}

type CountedRange = { low: number; high: number; count: number };

function parseLine(line: string) {
  const [operation, condition] = line.split(" if ");
  const isAdd = operation.includes(" + ");
  // "acc + -8" → -8,  "1538 - acc" → 1538
  const value = isAdd ? Number(operation.split(" + ")[1]) : Number(operation.split(" - ")[0]);

  let operator = "";
  let threshold = 0;
  if (condition) {
    const [, conditionOperator, thresholdString] = condition.split(" ");
    operator = conditionOperator;
    threshold = Number(thresholdString);
  }
  return { isAdd, value, operator, threshold };
}

// run the operation on a whole range
function applyOperation(range: CountedRange, isAdd: boolean, value: number) {
  if (isAdd) return { low: range.low + value, high: range.high + value, count: range.count };
  return { low: value - range.high, high: value - range.low, count: range.count }; // X - acc flips
}

// add up the counts wherever ranges overlap
function combineRanges(ranges: CountedRange[]) {
  const changes = new Map<number, number>();
  for (const { low, high, count } of ranges) {
    changes.set(low, (changes.get(low) ?? 0) + count);
    if (high !== Infinity) changes.set(high + 1, (changes.get(high + 1) ?? 0) - count);
  }

  const positions = [...changes.keys()].sort((positionA, positionB) => positionA - positionB);
  const combined: CountedRange[] = [];
  let runningCount = 0;

  for (let index = 0; index < positions.length; index++) {
    runningCount += changes.get(positions[index])!;
    if (runningCount === 0) continue;

    const low = positions[index];
    const high = index + 1 < positions.length ? positions[index + 1] - 1 : Infinity;

    const last = combined[combined.length - 1];
    if (last && last.high + 1 === low && last.count === runningCount) {
      last.high = high; // same count right next to it, so extend
    } else {
      combined.push({ low, high, count: runningCount });
    }
  }
  return combined;
}

function solvePartTwo() {
  let ranges: CountedRange[] = [{ low: -Infinity, high: Infinity, count: 1 }];

  for (const line of program) {
    const { isAdd, value, operator, threshold } = parseLine(line);
    const pieces: CountedRange[] = [];

    for (const range of ranges) {
      if (!operator) {
        pieces.push(applyOperation(range, isAdd, value));
        continue;
      }

      const trueLow = operator === "<" ? range.low : Math.max(range.low, threshold + 1);
      const trueHigh = operator === "<" ? Math.min(range.high, threshold - 1) : range.high;
      const falseLow = operator === "<" ? Math.max(range.low, threshold) : range.low;
      const falseHigh = operator === "<" ? range.high : Math.min(range.high, threshold);

      if (trueLow <= trueHigh) {
        pieces.push(applyOperation({ low: trueLow, high: trueHigh, count: range.count }, isAdd, value));
      }
      if (falseLow <= falseHigh) {
        pieces.push({ low: falseLow, high: falseHigh, count: range.count }); // unchanged
      }
    }

    ranges = combineRanges(pieces);
  }

  const target = ranges.find(({ low, high }) => low <= 2026 && 2026 <= high);
  return target ? target.count : 0;
}

const partOne = solvePartOne();
const partTwo = solvePartTwo();

document.getElementById("partOne")?.appendChild(document.createTextNode(partOne.toString()));
document.getElementById("partTwo")?.appendChild(document.createTextNode(partTwo.toString()));
