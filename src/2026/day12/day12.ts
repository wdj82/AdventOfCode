// Advent of Code day 12
// https://adventofcode.com/2026/day/12

import { rawInput } from "./rawInput";

// const rawInput = `Room "T":

// 92tt9
// 2929t
// TTt2T
// ttt29
// 99t9t

// ##.##
// ##..#
// ..#..
// #...#
// ##.##

// Room "t":

// t9tt9
// 9t2tt
// t9t9t
// tt22t
// 9tt29

// ##.##
// ##..#
// ..#..
// #..##
// ##.##

// Room "9":

// 92229
// ttt9t
// t2ttt
// t9t29
// 9tt9t

// ##.##
// ###.#
// ..#..
// #.###
// ##.##

// Room "2":

// 92299
// 222t2
// 222t2
// 9t222
// 29229

// ##.##
// #..##
// ..#..
// ##..#
// ##.##`;

type Room = { recursiveGrid: string[][]; mundaneGrid: string[][] };
const rooms: Record<string, Room> = {};

rawInput.split("\n\n\n").forEach((roomBlock) => {
  const [header, ...roomsText] = roomBlock.split("\n\n");
  const [recursiveGrid, mundaneGrid] = roomsText.map((text) => text.split("\n").map((line) => line.split("")));
  const roomName = header[6];
  rooms[roomName] = { recursiveGrid, mundaneGrid };
});

const allDoors = ["north", "west", "east", "south"] as const;
type Door = (typeof allDoors)[number];

const roomSize = rooms["T"].mundaneGrid.length;
const middle = Math.floor(roomSize / 2);

const doors: Record<Door, [number, number]> = {
  west: [middle, 0],
  north: [0, middle],
  south: [roomSize - 1, middle],
  east: [middle, roomSize - 1],
};

const doorSteps: Record<Door, [number, number]> = {
  north: [-1, 0],
  south: [1, 0],
  west: [0, -1],
  east: [0, 1],
};

// leaving a room through its east door means entering the next room through its west door
const opposite: Record<Door, Door> = {
  north: "south",
  south: "north",
  west: "east",
  east: "west",
};

function bfs(start: number[], grid: string[][]) {
  const [startX, startY] = start;
  const distances = new Map<string, number>();
  const queue = [{ x: startX, y: startY }];
  distances.set(`${startX},${startY}`, 0);

  for (let i = 0; i < queue.length; i++) {
    const { x, y } = queue[i];

    Object.values(doorSteps).forEach(([dx, dy]) => {
      const nextX = x + dx;
      const nextY = y + dy;
      const space = grid[nextX]?.[nextY];
      if (space === undefined || space === "#") return;

      const key = `${nextX},${nextY}`;
      if (distances.has(key)) return;
      distances.set(key, distances.get(`${x},${y}`)! + 1);
      queue.push({ x: nextX, y: nextY });
    });
  }

  return distances;
}

type DoorTable = Record<Door, Partial<Record<Door, number>>>;

// for each room save distance of each door to every other door using bfs
const doorTables: Record<string, DoorTable> = {};
const doorArray = Object.entries(doors);

Object.entries(rooms).forEach(([roomName, { mundaneGrid }]) => {
  const tableForRoom = {} as DoorTable;

  for (const [fromDoor, fromCoords] of doorArray) {
    const distances = bfs(fromCoords, mundaneGrid);
    tableForRoom[fromDoor as Door] = {};

    for (const [toDoor, [x, y]] of doorArray) {
      if (toDoor === fromDoor) continue;
      tableForRoom[fromDoor as Door][toDoor as Door] = distances.get(`${x},${y}`) ?? Infinity;
    }
  }

  doorTables[roomName] = tableForRoom;
});

// remembers answers so each (room, level, fromDoor, toDoor) is only worked out once
const distanceCache = new Map<string, number>();

// A state is "standing in this sub-room, having entered through this door".
// The door matters because crossing a room costs different amounts depending on where you entered.
type State = { row: number; col: number; enteredBy: Door; cost: number };
const stateKey = (row: number, col: number, enteredBy: Door) => `${row},${col},${enteredBy}`;

// Fewest steps from `fromDoor` to `toDoor` across room `roomName` expanded `level` times.
// so in the example: Level 0 is a single mundane room. Level 1 is a 5×5 grid of mundane rooms.
function doorDistance(roomName: string, level: number, fromDoor: Door, toDoor: Door): number {
  // base case: a mundane room, so read the BFS table
  if (level === 0) return doorTables[roomName][fromDoor][toDoor] ?? Infinity;

  const cacheKey = `${roomName}:${level}:${fromDoor}:${toDoor}`;
  const cached = distanceCache.get(cacheKey);
  if (cached !== undefined) return cached;

  const grid = rooms[roomName].recursiveGrid; // 5×5 grid of sub-room names

  // start: the sub-room in the middle of the fromDoor side, entered through that same door
  const [startRow, startCol] = doors[fromDoor];
  // finish: leave through the toDoor side, from the sub-room in the middle of it
  const [finishRow, finishCol] = doors[toDoor];

  const best = new Map<string, number>();
  best.set(stateKey(startRow, startCol, fromDoor), 0);
  const waiting: State[] = [{ row: startRow, col: startCol, enteredBy: fromDoor, cost: 0 }];
  let answer = Infinity;

  while (waiting.length > 0) {
    // priority queue step: take the cheapest waiting state
    let cheapestIndex = 0;
    for (let index = 1; index < waiting.length; index++) {
      if (waiting[index].cost < waiting[cheapestIndex].cost) cheapestIndex = index;
    }
    // take the cheapest out of the queue
    const { row, col, enteredBy, cost } = waiting.splice(cheapestIndex, 1)[0];

    // a cheaper route to this same state was found after this one was queued
    if (cost > best.get(stateKey(row, col, enteredBy))!) continue;
    // already have a full route this cheap, so nothing from here can beat it
    if (cost >= answer) continue;

    const subRoom = grid[row][col];

    // try leaving this sub-room through each of its other doors
    for (const exitDoor of allDoors) {
      if (exitDoor === enteredBy) continue; // going back out the way you came never helps

      // cost to cross this sub-room: the same question, one level smaller
      const crossing = doorDistance(subRoom, level - 1, enteredBy, exitDoor);
      if (crossing === Infinity) continue; // no path between those two doors

      const totalAtExit = cost + crossing;

      const [rowStep, colStep] = doorSteps[exitDoor];
      const nextRow = row + rowStep;
      const nextCol = col + colStep;
      const leftTheGrid = nextRow < 0 || nextRow >= roomSize || nextCol < 0 || nextCol >= roomSize;

      if (leftTheGrid) {
        // walked out of the whole big room: a finish only if it's the target door
        if (exitDoor === toDoor && row === finishRow && col === finishCol) {
          answer = Math.min(answer, totalAtExit);
        }
        continue;
      }

      // step through the door into the neighbor, which you enter by the opposite door
      const nextEnteredBy = opposite[exitDoor];
      const nextCost = totalAtExit + 1; // the one step from this door tile to the neighbor's door tile
      const nextKey = stateKey(nextRow, nextCol, nextEnteredBy);

      if (nextCost < (best.get(nextKey) ?? Infinity)) {
        best.set(nextKey, nextCost);
        waiting.push({ row: nextRow, col: nextCol, enteredBy: nextEnteredBy, cost: nextCost });
      }
    }
  }

  distanceCache.set(cacheKey, answer);
  return answer;
}

function solvePartOne() {
  return doorDistance("T", 9, "west", "east");
}

const partOne = solvePartOne();

document.getElementById("partOne")?.appendChild(document.createTextNode(partOne.toString()));
