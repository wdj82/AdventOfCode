// Advent of Code day 8
// https://adventofcode.com/2026/day/8

import { rawInput } from "./rawInput";

// const rawInput = `Seed: abcde
// Password start: 60
// Password length: 8`;

const [seed, startText, lengthText] = rawInput.split("\n").map((lines) => lines.split(": ")[1]);
const start = Number(startText);
const length = Number(lengthText);

function solvePartOne() {
  let password = seed.split("");
  let n = 0;

  while (password.length < start + length) {
    const letters = password.slice(n, n + 1 + n).reverse();
    password = [...password, ...letters];
    n += 1;
  }
  return password.slice(start - 1, start - 1 + length).join("");
}

const partTwoStart = start + 100000000000000;

// Length of the string after a given step.
// Example (seed "abcde"): lengthAfter(10) = 5 + 55 = 60.
const lengthAfterStep = (step: number) => seed.length + (step * (step + 1)) / 2;

// Which step wrote this position: the first step whose length reaches it.
// Binary search, since lengthAfterStep only ever grows.
// Example: position 60 → step 10 (step 9 ends at 50, step 10 ends at 60).
function findStep(position: number) {
  let low = 1;
  let high = position;

  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (lengthAfterStep(middle) >= position) {
      high = middle; // middle might be the answer, so keep it
    } else {
      low = middle + 1; // middle is too short, so the answer is after it
    }
  }
  return low;
}

// The letter at any position, found by jumping back to the position it was copied from.
// Step N wrote its letters at the end of the string, ending at lengthAfterStep(N), copied from
// positions N..2N - 1 in reverse. Reversed means the distance from the END of the written
// block equals the distance from the START of the copied range:
//   source = N + (lengthAfter(N) - position)
// Example: position 60 created by step 10, block ends at 60, 0 from the end → 10 + 0 = 10
//          position 10 created by step 3,  block ends at 11, 1 from the end → 3 + 1 = 4 → seed[3] = "d"
// Each jump lands at a much smaller position, so this only loops a few times.
function letterAtPosition(position: number) {
  while (position > seed.length) {
    const step = findStep(position);
    position = step + (lengthAfterStep(step) - position);
  }
  // Inside the seed now; convert 1-based position to 0-based index.
  return seed[position - 1];
}

function solvePartTwo() {
  let password = "";

  for (let offset = 0; offset < length; offset++) {
    password += letterAtPosition(partTwoStart + offset);
  }

  return password;
}

const partOne = solvePartOne();
const partTwo = solvePartTwo();

document.getElementById("partOne")?.appendChild(document.createTextNode(partOne.toString()));
document.getElementById("partTwo")?.appendChild(document.createTextNode(partTwo.toString()));
