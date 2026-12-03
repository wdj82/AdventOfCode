// Advent of Code day 3
// https://adventofcode.com/2026/day/3

import { rawInput } from "./rawInput";

const grid = rawInput.split("\n").map((line) => line.split(""));
const gridSize = grid.length;

const trees: [number, number][] = [];
const treeKeys = new Set<string>();

for (let x = 0; x < gridSize; x++) {
  for (let y = 0; y < gridSize; y++) {
    if (grid[x][y] === "#") {
      trees.push([x, y]);
      treeKeys.add(`${x},${y}`);
    }
  }
}

function solvePartOne() {
  let squareCount = 0;

  trees.forEach(([x, y]) => {
    for (let length = 1; x + length < gridSize && y + length < gridSize; length++) {
      if (
        treeKeys.has(`${x + length},${y}`) &&
        treeKeys.has(`${x},${y + length}`) &&
        treeKeys.has(`${x + length},${y + length}`)
      ) {
        squareCount += 1;
      }
    }
  });

  return squareCount;
}

function solvePartTwo() {
  let squareCount = 0;

  trees.forEach(([x, y]) => {
    trees.forEach(([newX, newY]) => {
      const deltaX = newX - x;
      const deltaY = newY - y;
      if (deltaX < 0 || deltaY < 1) return;

      if (treeKeys.has(`${x + deltaY},${y - deltaX}`) && treeKeys.has(`${newX + deltaY},${newY - deltaX}`)) {
        squareCount += 1;
      }
    });
  });

  return squareCount;
}

const partOne = solvePartOne();
const partTwo = solvePartTwo();

document.getElementById("partOne")?.appendChild(document.createTextNode(partOne.toString()));
document.getElementById("partTwo")?.appendChild(document.createTextNode(partTwo.toString()));
