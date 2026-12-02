// Advent of Code day 2
// https://adventofcode.com/2026/day/2

import { rawInput } from "./rawInput";

const program = rawInput.split("");

const waypoints: Record<string, number> = { r: 0, o: 1, y: 2, g: 3, b: 4, v: 5 };
const waypointCount = Object.keys(waypoints).length;

function calculateDistance(destination: string, position: string) {
  const rawDifference = waypoints[destination] - waypoints[position];
  const zeroBasedDistance = (rawDifference + waypointCount) % waypointCount; // 0 to 5
  return zeroBasedDistance === 0 ? waypointCount : zeroBasedDistance; // 1 to 6
}

function solvePartOne() {
  let currPosition = "r";
  let totalDistance = 0;

  program.forEach((destination) => {
    const distance = calculateDistance(destination, currPosition);
    currPosition = destination;
    totalDistance += distance;
  });
  return totalDistance;
}

function solvePartTwo() {
  let currPosition = "r";
  let totalDistance = 0;
  const remaining = [...program];

  while (remaining.length > 0) {
    const distances = remaining.map((destination) => calculateDistance(destination, currPosition));
    const maxDistance = Math.max(...distances);
    const farthestIndex = distances.indexOf(maxDistance);

    totalDistance += maxDistance;
    currPosition = remaining[farthestIndex];
    remaining.splice(farthestIndex, 1);
  }
  return totalDistance;
}

const partOne = solvePartOne();
const partTwo = solvePartTwo();

document.getElementById("partOne")?.appendChild(document.createTextNode(partOne.toString()));
document.getElementById("partTwo")?.appendChild(document.createTextNode(partTwo.toString()));
