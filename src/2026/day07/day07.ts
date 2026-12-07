// Advent of Code day 7
// https://adventofcode.com/2026/day/7

import { rawInput } from "./rawInput";

// const rawInput = `A is at 10606,13707
// B is +17,-161 from A
// C is -91,+60 from D
// E is at 10379,13888
// G is +0,-0 from H
// SHOVEL is between F and C
// F is at 9960,13817
// D is between E and B`;

type Point = { x: number; y: number };

type Instruction =
  | { type: "at"; point: Point }
  | { type: "offset"; from: string; offset: Point }
  | { type: "between"; first: string; second: string };

const locations = new Map<string, Point>();
const instructionsMap = new Map<string, Instruction>();

// for part two need to keep the instructions
const known = new Map<string, Point>();
const instructions: { location: string; instruction: Instruction }[] = [];

rawInput.split("\n").forEach((line) => {
  if (line.includes("is at")) {
    const [location, coord] = line.replace(" is at", "").split(" ");
    const [x, y] = coord.split(",").map(Number);
    instructionsMap.set(location, { type: "at", point: { x, y } });
    locations.set(location, { x, y });
    known.set(location, { x, y });
  } else if (line.includes("is between")) {
    const [location, first, second] = line.replace(" is between", "").replace("and ", "").split(" ");
    instructionsMap.set(location, { type: "between", first, second });
    instructions.push({ location, instruction: { type: "between", first, second } });
  } else {
    const [location, offset, from] = line.replace(" is", "").replace("from ", "").split(" ");
    const [x, y] = offset.split(",").map(Number);
    instructionsMap.set(location, { type: "offset", from, offset: { x, y } });
    instructions.push({ location, instruction: { type: "offset", from, offset: { x, y } } });
  }
});

// part one recursive solution
function findLocation(location: string): Point {
  if (locations.has(location)) return locations.get(location)!;

  const instruction = instructionsMap.get(location);
  if (instruction?.type === "between") {
    const first = findLocation(instruction.first);
    const second = findLocation(instruction.second);
    const x = Math.floor((first.x + second.x) / 2);
    const y = Math.floor((first.y + second.y) / 2);
    locations.set(location, { x, y });
    return { x, y };
  }

  if (instruction?.type === "offset") {
    const offset = instruction.offset;
    const from = findLocation(instruction.from);
    const x = offset.x + from.x;
    const y = offset.y + from.y;
    locations.set(location, { x, y });
    return { x, y };
  }

  throw new Error(`unknown location: ${location}`);
}

function solvePartOne() {
  const { x, y } = findLocation("SHOVEL");
  return `${x},${y}`;
}

type Equation = { coefficients: Map<string, number>; x: number; y: number };

function solvePartTwo() {
  const equations: Equation[] = [];

  // "A is at 5,8"
  // A = (5,8)
  // { A: 1 } | (5, 8)
  for (const [name, point] of known) {
    equations.push({ coefficients: new Map([[name, 1]]), x: point.x, y: point.y });
  }

  for (const { location, instruction } of instructions) {
    const coefficients = new Map<string, number>();
    const addCoefficient = (name: string, amount: number) => {
      coefficients.set(name, (coefficients.get(name) ?? 0) + amount);
    };

    if (instruction.type === "between") {
      // "Z is between A and B"
      // Z = (A + B) / 2
      // 2Z = A + B
      // 2Z - A - B = 0
      // { Z: 2, A: -1, B: -1 } | (0, 0)
      addCoefficient(location, 2);
      addCoefficient(instruction.first, -1);
      addCoefficient(instruction.second, -1);
      equations.push({ coefficients, x: 0, y: 0 });
    } else if (instruction.type === "offset") {
      // "Y is +4,-2 from F"
      // Y = (4,-2) + F
      // Y - F = (4,-2)
      // { Y: 1, F: -1 } | (4, -2)
      addCoefficient(location, 1);
      addCoefficient(instruction.from, -1);
      equations.push({ coefficients, x: instruction.offset.x, y: instruction.offset.y });
    }
  }

  // target = target - recipe * factor
  function subtract(target: Equation, recipe: Equation, factor: number) {
    for (const [name, amount] of recipe.coefficients) {
      const updated = (target.coefficients.get(name) ?? 0) - factor * amount;
      if (updated === 0) target.coefficients.delete(name);
      else target.coefficients.set(name, updated);
    }
    target.x -= factor * recipe.x;
    target.y -= factor * recipe.y;
  }

  // saved answers: name -> an equation that has been solved for that name
  const solved = new Map<string, Equation>();

  for (const equation of equations) {
    // 1. shorten it using answers we already have
    for (const name of [...equation.coefficients.keys()]) {
      const answer = solved.get(name);
      if (answer) subtract(equation, answer, equation.coefficients.get(name)!);
    }

    // 2. nothing left means this line told us nothing new
    if (equation.coefficients.size === 0) continue;

    // 3. pick one remaining name and divide so it has exactly 1 in front
    const solvedName = equation.coefficients.keys().next().value!;
    const solvedCoefficient = equation.coefficients.get(solvedName)!;
    for (const [name, coefficient] of equation.coefficients)
      equation.coefficients.set(name, coefficient / solvedCoefficient);
    equation.x /= solvedCoefficient;
    equation.y /= solvedCoefficient;

    // 4. use the new answer to shorten the older saved answers
    for (const olderRecipe of solved.values()) {
      const coefficient = olderRecipe.coefficients.get(solvedName);
      if (coefficient !== undefined) subtract(olderRecipe, equation, coefficient);
    }
    solved.set(solvedName, equation);
  }

  // X is known if its saved answer has nothing in it except X
  const answerForX = solved.get("X");
  if (!answerForX || answerForX.coefficients.size !== 1) return "X not determined";
  return `${Math.round(answerForX.x)},${Math.round(answerForX.y)}`;
}

const partOne = solvePartOne();
const partTwo = solvePartTwo();

document.getElementById("partOne")?.appendChild(document.createTextNode(partOne.toString()));
document.getElementById("partTwo")?.appendChild(document.createTextNode(partTwo.toString()));
