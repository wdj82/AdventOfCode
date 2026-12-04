// Advent of Code day 4
// https://adventofcode.com/2026/day/4

import { rawInput } from "./rawInput";

const barcodes = rawInput.split("\n").map((line) => line.split(""));

function isValidLength(barcode: string[], length: number) {
  const pattern = barcode.slice(0, length);

  for (let i = length; i < barcode.length; i++) {
    const color = barcode[i];
    if (color === "?") continue;

    const slot = i % length;

    if (pattern[slot] === "?") {
      pattern[slot] = color;
    } else if (pattern[slot] !== color) {
      return false;
    }
  }
  return true;
}

function findInstructionNumber(barcode: string[]) {
  for (let i = 1; i <= barcode.length; i++) {
    if (isValidLength(barcode, i)) {
      return i;
    }
  }

  return barcode.length;
}

function solvePartOne() {
  let count = 0;
  barcodes.forEach((barcode) => {
    count += findInstructionNumber(barcode);
  });
  return count;
}

function solvePartTwo() {
  return findInstructionNumber(barcodes.flat());
}

const partOne = solvePartOne();
const partTwo = solvePartTwo();

document.getElementById("partOne")?.appendChild(document.createTextNode(partOne.toString()));
document.getElementById("partTwo")?.appendChild(document.createTextNode(partTwo.toString()));
