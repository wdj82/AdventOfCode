// Advent of Code day 1
// https://adventofcode.com/2026/day/1

import { rawInput } from "./rawInput";

const input = rawInput.split("\n").map(Number);
const mostUsed: number[] = [];
const count: Record<number, number> = {};

for (let i = 0; i < input.length; i++) {
  const number = input[i];
  count[number] = (count[number] ?? 0) + 1;

  if (!mostUsed.includes(number)) {
    mostUsed.push(number);
  }

  mostUsed.sort((a, b) => count[b] - count[a]);
}

function solvePartOne() {
  return mostUsed[0] * mostUsed[1] * mostUsed[2];
}

function solvePartTwo() {
  const lastThree = mostUsed.slice(-3);
  return lastThree[0] * lastThree[1] * lastThree[2];
}

const partOne = solvePartOne();
const partTwo = solvePartTwo();

document.getElementById("partOne")?.appendChild(document.createTextNode(partOne.toString()));
document.getElementById("partTwo")?.appendChild(document.createTextNode(partTwo.toString()));
