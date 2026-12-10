// Advent of Code day 10
// https://adventofcode.com/2026/day/10

import { rawInput } from "./rawInput";

// const rawInput = `###################
// #@#...#@....#@....#
// #.#.#.#.###.#.#####
// #...#.#.#.#.#.#...#
// #.#####.#.#.#.#.#.#
// #....S#...#S#...#S#
// ###################

// #########################
// #@..#.#@....#@..#.#@....#
// #.###.#.#####.#.#.#####.#
// #.....#.#...#.#.#.#.#...#
// #####.#.#.###.###.#.#.###
// #....S#....S#....S#....S#
// #########################

// #########################
// #@..#...#@....#.#@......#
// #.#.#.#.#.#####.#.#.#####
// #.#...#.#.#.....#.#.....#
// #.#######.#.###.#.#####.#
// #...#...#.#...#.#.#...#.#
// #.#.#.###.###.#.#.###.#.#
// #.#....S#.....#S#...#..S#
// #########################`;

const regions = rawInput.split("\n\n").map((region) => region.split("\n").map((line) => line.split("")));

type Point = { x: number; y: number };
type Entry = { positions: number[]; g: number };

const directions = [
  { dx: 1, dy: 0 },
  { dx: -1, dy: 0 },
  { dx: 0, dy: -1 },
  { dx: 0, dy: 1 },
];

function getRobotsAndShelters(region: string[][]) {
  const robots: Point[] = [];
  const shelters: Point[] = [];

  for (let x = 0; x < region.length; x++) {
    for (let y = 0; y < region[0].length; y++) {
      if (region[x][y] === "@") {
        robots.push({ x, y });
      } else if (region[x][y] === "S") {
        shelters.push({ x, y });
      }
    }
  }
  return { robots, shelters };
}

function bfs(start: Point, region: string[][]) {
  const queue = [start];
  const distance = new Map<string, number>();
  distance.set(`${start.x},${start.y}`, 0);

  for (let i = 0; i < queue.length; i++) {
    const { x, y } = queue[i];

    directions.forEach(({ dx, dy }) => {
      const nextX = x + dx;
      const nextY = y + dy;
      const tile = region[nextX]?.[nextY];

      if (tile === undefined || tile === "#") return;

      const key = `${nextX},${nextY}`;
      if (distance.has(key)) return;
      distance.set(key, distance.get(`${x},${y}`)! + 1);
      queue.push({ x: nextX, y: nextY });
    });
  }

  return distance;
}

function solvePartOne() {
  let product = 1;

  regions.forEach((region) => {
    const { robots, shelters } = getRobotsAndShelters(region);

    let total = 0;
    // get sum of each robot's distance to it's shelter
    robots.forEach((robotStart, index) => {
      const distances = bfs(robotStart, region);
      const shelter = shelters[index];

      const shelterDistance = distances.get(`${shelter.x},${shelter.y}`);
      if (!shelterDistance) throw new Error(`Shelter not found for robot ${index}`);

      total += shelterDistance;
    });

    product *= total;
  });

  return product;
}

// highest distance from any robot to its shelter (a robot's position is a tile number)
function estimate(positions: number[], distanceToShelter: number[][]) {
  let farthest = 0;
  for (let robot = 0; robot < positions.length; robot++) {
    farthest = Math.max(farthest, distanceToShelter[robot][positions[robot]]);
  }
  return farthest;
}

function toKey(positions: number[]) {
  return positions.join("|");
}

function fewestBroadcasts(region: string[][]) {
  const width = region[0].length;
  const tileCount = region.length * width;
  const toTile = ({ x, y }: Point) => x * width + y;

  const { robots, shelters } = getRobotsAndShelters(region);

  // moves[tile][direction] = where a robot on `tile` ends up (stays put if it hits a wall)
  const moves: number[][] = [];
  for (let x = 0; x < region.length; x++) {
    for (let y = 0; y < width; y++) {
      moves[toTile({ x, y })] = directions.map(({ dx, dy }) => {
        const tile = region[x + dx]?.[y + dy];
        if (tile === undefined || tile === "#") return toTile({ x, y });
        return toTile({ x: x + dx, y: y + dy });
      });
    }
  }

  // distance from every tile to each shelter, as an array indexed by tile number
  const shelterArrays = shelters.map((shelter) => {
    const distances = new Array<number>(tileCount).fill(Infinity);
    for (const [key, distance] of bfs(shelter, region)) {
      const [x, y] = key.split(",").map(Number);
      distances[toTile({ x, y })] = distance;
    }
    return distances;
  });

  const startPositions = robots.map(toTile);
  const distanceToShelter = startPositions.map((tile) => {
    const distances = shelterArrays.find((array) => array[tile] !== Infinity);
    if (!distances) throw new Error("no shelter found for robot");
    return distances;
  });

  const bestG = new Map<string, number>([[toKey(startPositions), 0]]);
  const buckets: Entry[][] = [];
  buckets[estimate(startPositions, distanceToShelter)] = [{ positions: startPositions, g: 0 }];

  for (let f = 0; f < buckets.length; f++) {
    const bucket = buckets[f];
    if (!bucket) continue;

    while (bucket.length > 0) {
      const { positions, g } = bucket.pop()!;
      if (g > bestG.get(toKey(positions))!) continue; // a shorter route was found

      if (estimate(positions, distanceToShelter) === 0) return g; // every robot on its shelter

      for (let direction = 0; direction < directions.length; direction++) {
        const next = positions.map((tile) => moves[tile][direction]);
        const nextG = g + 1;
        const key = toKey(next);
        if (bestG.has(key) && bestG.get(key)! <= nextG) continue;

        bestG.set(key, nextG);
        const nextF = nextG + estimate(next, distanceToShelter);
        buckets[nextF] ??= [];
        buckets[nextF].push({ positions: next, g: nextG });
      }
    }
  }

  throw new Error("no solution");
}

function solvePartTwo() {
  let product = 1;

  regions.forEach((region) => {
    product *= fewestBroadcasts(region);
  });

  return product;
}

const partOne = solvePartOne();
const partTwo = solvePartTwo();

document.getElementById("partOne")?.appendChild(document.createTextNode(partOne.toString()));
document.getElementById("partTwo")?.appendChild(document.createTextNode(partTwo.toString()));
