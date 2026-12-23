import { entryForFile } from "../../../entry";
import { Parser } from "../../../../support/parser";
import { exampleInput } from "./example";
import { Bounds, getBoundaries } from "../../../../support/geometry";

const isLeft = (a: Bounds, b: Bounds): boolean => {
  return a.topLeft.x + a.size.x < b.topLeft.x;
}

const isRight = (a: Bounds, b: Bounds): boolean => {
  return a.topLeft.x > b.topLeft.x + b.size.x;
}

const isUp = (a: Bounds, b: Bounds): boolean => {
  return a.topLeft.y + a.size.y < b.topLeft.y;
}

const isDown = (a: Bounds, b: Bounds): boolean => {
  return a.topLeft.y > b.size.y + b.topLeft.y;
}

const isInner = (a: Bounds, b: Bounds): boolean => {
  return a.topLeft.x >= b.topLeft.x && a.topLeft.x + a.size.x <= b.topLeft.x + b.size.x && a.topLeft.y >= b.topLeft.y && a.topLeft.y + a.size.y <= b.topLeft.y + b.size.y;
}

const isOuter = (a: Bounds, b: Bounds): boolean => isInner(b, a);

const intersectsNotFully = (a: Bounds, b: Bounds): boolean => {
  const tests = [
    isLeft, isRight, isUp, isDown, isInner, isOuter
  ]
  for (const test of tests) {
    if (test(a, b)) {
      return false;
    }
  }
  return true;
}


export const movieTheater = entryForFile(
  async ({ lines, outputCallback, resultOutputCallback }) => {
    const coordinates = new Parser(lines)
      .stringParse(e => e.extractCoordinates())
      .run();

    let best = 0;

    for (let i = 0; i < coordinates.length; i++) {
      const a = coordinates[i];
      for (let j = i + 1; j < coordinates.length; j++) {
        const b = coordinates[j];
        const rectangle = getBoundaries([a, b]);
        const area = rectangle.size.x * rectangle.size.y;
        if (area > best) {
          best = area;
        }
      }
    }

    await resultOutputCallback(best);
  },
  async ({ lines, outputCallback, resultOutputCallback }) => {
    const coordinates = new Parser(lines)
      .stringParse(e => e.extractCoordinates())
      .run();
    const allRectangles = [];

    for (let i = 0; i < coordinates.length; i++) {
      const a = coordinates[i];
      for (let j = i + 1; j < coordinates.length; j++) {
        const b = coordinates[j];
        const rectangle = getBoundaries([a, b]);
        allRectangles.push(rectangle);
      }
    }

    let best = 0;

    for (let i = 0; i < allRectangles.length; i++) {
      if (i % 100 === 0) {
        const percentageDone = (i / allRectangles.length) * 100;
        console.log(`Done: ${percentageDone}%`);
      }
      const a = allRectangles[i];
      const area = a.size.x * a.size.y;
      if (area < best) {
        continue;
      }
      let hasFoundException = false;
      for (let j = 0; j < allRectangles.length; j++) {
        if (i === j) {
          continue;
        }
        const b = allRectangles[j];
        if (intersectsNotFully(a, b)) {
          hasFoundException = true;
          break;
        }
      }
      if (!hasFoundException) {
        best = area;
      }
    }
    await resultOutputCallback(best);

  },
  {
    key: "movie-theater",
    title: "Movie Theater",
    supportsQuickRunning: true,
    embeddedData: true,
    date: 9,
    exampleInput: exampleInput
  }
);
