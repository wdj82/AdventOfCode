// Advent of Code day 5
// https://adventofcode.com/2026/day/5

import { rawInput } from "./rawInput";

// const rawInput = `[9] [*9] [/2] [1->9] [oct] [bksp]`;

const buttons = rawInput.replaceAll("[", "").replaceAll("]", "").split(" ");

function applyButton(displayedValue: number, button: string) {
  if (button.startsWith("*")) return displayedValue * Number(button.slice(1));
  if (button.startsWith("/")) return Math.floor(displayedValue / Number(button.slice(1)));
  if (button.includes("->")) {
    const [fromDigits, toDigits] = button.split("->");
    return Number(String(displayedValue).replaceAll(fromDigits, toDigits));
  }
  if (button === "oct") return Number(displayedValue.toString(8));
  if (button === "bksp") return Number(String(displayedValue).slice(0, -1));

  return displayedValue === 0 ? Number(button) : Number(`${displayedValue}${button}`);
}

function pressButton(displayedValue: number, button: string) {
  const newValue = applyButton(displayedValue, button);
  return newValue > 9999 ? displayedValue : newValue;
}

function solvePartOne() {
  const seen = new Set<number>([0]);
  let current = new Set<number>([0]);

  // three button presses
  for (let i = 0; i < 3; i++) {
    const next = new Set<number>();
    current.forEach((value) => {
      buttons.forEach((button) => {
        const newValue = pressButton(value, button);
        if (!seen.has(newValue)) {
          seen.add(newValue);
          next.add(newValue);
        }
      });
    });
    current = next;
  }

  let sum = 0;
  seen.forEach((number) => (sum += number));
  return sum;
}

function solvePartTwo() {
  const seen = new Set<number>([0]);
  let current = new Set<number>([0]);

  // any number of button presses
  while (current.size > 0) {
    const next = new Set<number>();
    current.forEach((value) => {
      buttons.forEach((button) => {
        const newValue = pressButton(value, button);
        if (!seen.has(newValue)) {
          seen.add(newValue);
          next.add(newValue);
        }
      });
    });
    current = next;
  }

  let sum = 0;
  seen.forEach((number) => (sum += number));
  return sum;
}

const partOne = solvePartOne();
const partTwo = solvePartTwo();

document.getElementById("partOne")?.appendChild(document.createTextNode(partOne.toString()));
document.getElementById("partTwo")?.appendChild(document.createTextNode(partTwo.toString()));
