// Advent of Code day 9
// https://adventofcode.com/2026/day/9

import { rawInput } from "./rawInput";

// const rawInput = `..........
// .|.F..|...
// ..|....-..
// ...L.F-..J
// L...#...-.
// .....-...|
// ..7#L..|..
// |.........
// ..||..-.-.
// ..........`;

const positions = ["down", "up", "left", "right"] as const;
type Directions = (typeof positions)[number];

const parts: Record<string, Directions[]> = {
  F: ["down", "right"],
  L: ["right", "up"],
  "7": ["down", "left"],
  J: ["left", "up"],
  "|": ["down", "up"],
  "-": ["left", "right"],
};

const opposites: Record<Directions, Directions> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

const directions: Record<Directions, { dx: number; dy: number }> = {
  down: { dx: 1, dy: 0 },
  up: { dx: -1, dy: 0 },
  left: { dx: 0, dy: -1 },
  right: { dx: 0, dy: 1 },
};

const costs: Record<string, number> = {
  "|": 2,
  "-": 3,
  F: 5,
  "7": 7,
  L: 11,
  J: 13,
};

function calculateTime(mainboard: string[][]) {
  let total = 0;
  for (let x = 0; x < mainboard.length; x++) {
    for (let y = 0; y < mainboard[0].length; y++) {
      const part = mainboard[x][y];
      if (part !== "." && part !== "#") {
        const factor = 1 + x + y * 1000;
        total += costs[part] * factor;
      }
    }
  }
  return total;
}

function getTile(x: number, y: number, mainboard: string[][]) {
  if (x < 0 || x >= mainboard.length || y < 0 || y >= mainboard[0].length) {
    return "#";
  }
  return mainboard[x][y];
}

type Point = { x: number; y: number };

function getConnections(x: number, y: number, mainboard: string[][]) {
  const possibleConnections: Directions[] = [];
  const existingConnections: Directions[] = [];

  positions.forEach((direction) => {
    const { dx, dy } = directions[direction];
    const neighborTile = getTile(x + dx, y + dy, mainboard);
    if (neighborTile === ".") {
      possibleConnections.push(direction);
      return;
    }
    if (neighborTile === "#") {
      return;
    }
    const partConnection = parts[neighborTile];
    if (partConnection.includes(opposites[direction])) {
      possibleConnections.push(direction);
      existingConnections.push(direction);
    }
  });

  return { possibleConnections, existingConnections };
}

function getFittingShapes(x: number, y: number, mainboard: string[][]) {
  const { possibleConnections, existingConnections } = getConnections(x, y, mainboard);

  return Object.keys(parts).filter((shape) => {
    const shapeDirections = parts[shape];
    const hasAllExisting = existingConnections.every((direction) => shapeDirections.includes(direction));
    const usesOnlyPossible = shapeDirections.every((direction) => possibleConnections.includes(direction));
    return hasAllExisting && usesOnlyPossible;
  });
}

function deduceTiles(mainboard: string[][], tilesToCheck: Point[]) {
  const filledTiles: Point[] = [];

  while (tilesToCheck.length > 0) {
    const { x, y } = tilesToCheck.pop()!;

    if (getTile(x, y, mainboard) !== ".") continue;

    const fittingShapes = getFittingShapes(x, y, mainboard);
    if (fittingShapes.length === 0) return null; // impossible
    if (fittingShapes.length > 1) continue;

    mainboard[x][y] = fittingShapes[0];
    filledTiles.push({ x, y });

    positions.forEach((direction) => {
      const { dx, dy } = directions[direction];
      tilesToCheck.push({ x: x + dx, y: y + dy });
    });
  }
  return filledTiles;
}

function allTiles(mainboard: string[][]) {
  const tiles: Point[] = [];

  for (let x = 0; x < mainboard.length; x++) {
    for (let y = 0; y < mainboard[0].length; y++) {
      tiles.push({ x, y });
    }
  }
  return tiles;
}

function solvePartOne() {
  const mainboard = rawInput.split("\n").map((line) => line.split(""));
  const tiles = allTiles(mainboard);
  deduceTiles(mainboard, tiles);

  return calculateTime(mainboard);
}
// True if the board can still become one big loop.
// False if some group of decided traces has already closed into a loop that's too small.
function hasNoSmallLoops(mainboard: string[][], startTiles: Point[], targetSize: number) {
  const width = mainboard[0].length;
  const seen = new Set<number>();

  for (const { x, y } of startTiles) {
    const tile = getTile(x, y, mainboard);
    if (tile === "#" || tile === "." || seen.has(x * width + y)) continue;

    // flood fill this connected piece of traces
    let pieceSize = 0;
    let isOpen = false; // does this loop lead to any empty spaces
    seen.add(x * width + y);
    const queue = [{ x, y }];

    while (queue.length > 0) {
      const current = queue.pop()!;
      pieceSize += 1;

      for (const direction of parts[mainboard[current.x][current.y]]) {
        const { dx, dy } = directions[direction];
        const nextX = current.x + dx;
        const nextY = current.y + dy;
        const neighbor = getTile(nextX, nextY, mainboard);

        if (neighbor === ".") {
          isOpen = true; // this end isn't finished yet
          continue;
        }

        const key = nextX * width + nextY;
        if (!seen.has(key)) {
          seen.add(key);
          queue.push({ x: nextX, y: nextY });
        }
      }
    }

    // a finished loop that doesn't include everything can never grow, so the board is invalid
    if (!isOpen && pieceSize < targetSize) return false;
  }

  return true;
}

function findTileToGuess(mainboard: string[][]) {
  let bestTile: Point | undefined;
  let bestShapes: string[] = [];

  for (let x = 0; x < mainboard.length; x++) {
    for (let y = 0; y < mainboard[0].length; y++) {
      if (mainboard[x][y] !== ".") continue;

      const fittingShapes = getFittingShapes(x, y, mainboard);
      if (bestTile === undefined || fittingShapes.length < bestShapes.length) {
        bestTile = { x, y };
        bestShapes = fittingShapes;
        if (fittingShapes.length === 2) return { tile: bestTile, shapes: bestShapes };
      }
    }
  }

  return bestTile ? { tile: bestTile, shapes: bestShapes } : undefined;
}

function deduceMainboard(
  mainboard: string[][],
  tilesToCheck: Point[],
  targetSize: number,
  guessedTile?: Point,
): string[][] | null {
  const newBoard = mainboard.map((row) => [...row]);

  const filledTiles = deduceTiles(newBoard, tilesToCheck); // fill board with all possible tiles
  if (filledTiles === null) return null; // no shape fits and board is impossible
  const changedTiles = guessedTile ? [guessedTile, ...filledTiles] : filledTiles;
  if (!hasNoSmallLoops(newBoard, changedTiles, targetSize)) return null; // board has small loops and is invalid

  const guess = findTileToGuess(newBoard);

  if (!guess) {
    return newBoard; // no '.' left and no small loops; it's one big loop and the board is finished
  }

  const { tile, shapes } = guess;
  for (const shape of shapes) {
    newBoard[tile.x][tile.y] = shape;
    const neighbors = positions.map((direction) => {
      return { x: tile.x + directions[direction].dx, y: tile.y + directions[direction].dy };
    });
    const result = deduceMainboard(newBoard, neighbors, targetSize, tile);
    if (result !== null) return result;
  }
  return null;
}

function solvePartTwo() {
  const mainboard = rawInput.split("\n").map((line) => line.split(""));
  const tiles = allTiles(mainboard);

  // every non-obstruction tile must end up in the final loop
  let targetSize = 0;
  for (let x = 0; x < mainboard.length; x++) {
    for (let y = 0; y < mainboard[0].length; y++) {
      if (mainboard[x][y] !== "#") targetSize += 1;
    }
  }

  const filledBoard = deduceMainboard(mainboard, tiles, targetSize);
  if (filledBoard === null) return 0;
  return calculateTime(filledBoard);
}

const partOne = solvePartOne();
const partTwo = solvePartTwo();

document.getElementById("partOne")?.appendChild(document.createTextNode(partOne.toString()));
document.getElementById("partTwo")?.appendChild(document.createTextNode(partTwo.toString()));
