// Advent of Code day 6
// https://adventofcode.com/2026/day/6

import { rawInput } from "./rawInput";

// const rawInput = `7-8
// 6-9,8
// 1-4,6
// 5-7,6,2
// 9-2,4
// 3-1
// 8-3`;

const instructions = rawInput.split("\n").map((line) => line.replaceAll("-", ",").split(","));

const lights: Map<string, Set<string>> = new Map();

function getNeighbors(lightId: string) {
  let neighbors = lights.get(lightId);
  if (neighbors === undefined) {
    neighbors = new Set<string>();
    lights.set(lightId, neighbors);
  }
  return neighbors;
}

function getUnvisitedNeighbor(lightId: string, seen: Set<string>) {
  const neighbors = getNeighbors(lightId);
  for (const neighborId of neighbors) {
    if (!seen.has(neighborId)) return neighborId;
  }
}

function getUnvisitedBoundaryNeighbor(lightId: string, seen: Set<string>) {
  const neighbors = getNeighbors(lightId);
  for (const neighborId of neighbors) {
    if (!seen.has(neighborId) && getNeighbors(neighborId).size < 4) return neighborId;
  }
}

instructions.forEach((instruction) => {
  const firstId = instruction[0];
  const firstNeighbors = getNeighbors(firstId);

  for (let i = 1; i < instruction.length; i++) {
    const lightId = instruction[i];
    firstNeighbors.add(lightId);

    const neighbors = getNeighbors(lightId);
    neighbors.add(firstId);
  }
});

function findCorner() {
  for (const [lightId, neighbors] of lights) {
    if (neighbors.size === 2) {
      return lightId;
    }
  }
  throw new Error("no corner found");
}

function buildGrid() {
  const seen = new Set<string>();

  // find a corner and build the first row
  const cornerId = findCorner();
  const firstRow = [cornerId];
  seen.add(cornerId);

  let current = cornerId;
  while (true) {
    const next = getUnvisitedBoundaryNeighbor(current, seen);
    if (next === undefined) break;

    firstRow.push(next);
    seen.add(next);

    if (getNeighbors(next).size === 2) break; // reached the opposite corner

    current = next; // keep going until we get to a corner and have the first row
  }
  const grid = [firstRow];

  // build the rest of the grid based on the first row
  while (grid.length < grid[0].length) {
    const row: string[] = [];
    const previousRow = grid[grid.length - 1];

    for (const lightId of previousRow) {
      const next = getUnvisitedNeighbor(lightId, seen);
      if (next === undefined) throw new Error(`no light below ${lightId}`);
      row.push(next);
      seen.add(next);
    }
    grid.push(row);
  }

  return grid;
}

const grid = buildGrid();
const gridSize = grid[0].length;

function solvePartOne() {
  return grid[Math.floor(gridSize / 2)][Math.floor(gridSize / 2)];
}

type Point = { x: number; y: number };

const positions = new Map<string, Point>();
for (let x = 0; x < gridSize; x++) {
  for (let y = 0; y < gridSize; y++) {
    positions.set(grid[x][y], { x, y });
  }
}

// const targets: Record<string, Point> = {
//   "1": { x: 11, y: 20 },
//   "2": { x: 10, y: 22 },
//   "3": { x: 12, y: 20 },
// };

const targets: Record<string, Point> = {
  "1": { x: 47, y: 30 },
  "2": { x: 29, y: 59 },
  "3": { x: 56, y: 35 },
};

function orient(point: Point, swapAxes: boolean, flipX: boolean, flipY: boolean) {
  const first = swapAxes ? point.y : point.x;
  const second = swapAxes ? point.x : point.y;
  return {
    x: flipX ? -first : first,
    y: flipY ? -second : second,
  };
}

function applyTransform(point: Point, swapAxes: boolean, flipX: boolean, flipY: boolean, slide: Point) {
  const oriented = orient(point, swapAxes, flipX, flipY);
  return {
    x: oriented.x + slide.x,
    y: oriented.y + slide.y,
  };
}

// find the correct orientation for the grid where all three lights match their targets
function findTransform() {
  for (const swapAxes of [false, true]) {
    for (const flipX of [false, true]) {
      for (const flipY of [false, true]) {
        const orientedOne = orient(positions.get("1")!, swapAxes, flipX, flipY);
        const slide = {
          x: targets["1"].x - orientedOne.x,
          y: targets["1"].y - orientedOne.y,
        };

        const transformedTwo = applyTransform(positions.get("2")!, swapAxes, flipX, flipY, slide);
        const transformedThree = applyTransform(positions.get("3")!, swapAxes, flipX, flipY, slide);

        const twoMatches = transformedTwo.x === targets["2"].x && transformedTwo.y === targets["2"].y;
        const threeMatches = transformedThree.x === targets["3"].x && transformedThree.y === targets["3"].y;

        if (twoMatches && threeMatches) return { swapAxes, flipX, flipY, slide };
      }
    }
  }
  throw new Error("no orientation matches the anchor lights");
}

function solvePartTwo() {
  const { swapAxes, flipX, flipY, slide } = findTransform();
  // const result = applyTransform(positions.get("7")!, swapAxes, flipX, flipY, slide);
  const result = applyTransform(positions.get("2026")!, swapAxes, flipX, flipY, slide);
  return `${result.x},${result.y}`;
}

const partOne = solvePartOne();
const partTwo = solvePartTwo();

document.getElementById("partOne")?.appendChild(document.createTextNode(partOne.toString()));
document.getElementById("partTwo")?.appendChild(document.createTextNode(partTwo.toString()));
