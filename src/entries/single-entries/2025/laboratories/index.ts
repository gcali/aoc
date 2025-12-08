import { entryForFile } from "../../../entry";
import { Parser } from "../../../../support/parser";
import { exampleInput } from "./example";
import { Coordinate, directions, serialization } from "../../../../support/geometry";
import { FixedSizeMatrix } from "../../../../support/matrix";

const findNextSplit = (matrix: FixedSizeMatrix<string>, position: Coordinate): Coordinate | null => {
    while (position.y < matrix.size.y) {
        const candidate = matrix.get(position);
        if (candidate === "^") {
            return position;
        }
        position = directions.down.sum(position);
    }
    return null;
}

const countTimelines = (matrix: FixedSizeMatrix<string>, lookup: Record<string, number>, position: Coordinate): number => {
    const serializedPosition = serialization.serialize(position);
    if (serializedPosition in lookup) {
        return lookup[serializedPosition];
    }
    const nextSplit = findNextSplit(matrix, position);
    if (!nextSplit) {
        //board is over
        lookup[serializedPosition] = 1;
        return 1;
    }
    const recursiveCandidates = [directions.left, directions.right].map(d => d.sum(nextSplit));
    const result = recursiveCandidates.map(c => countTimelines(matrix, lookup, c)).reduce((acc, next) => acc + next, 0);
    lookup[serializedPosition] = result;
    return result;
}

export const laboratories = entryForFile(
    //00:10:30
    async ({ lines, outputCallback, resultOutputCallback }) => {
        const matrix = new Parser(lines).matrix(e => e);
        let splits = 0;
        for (let currentLevel = 0; currentLevel < matrix.size.y-1; currentLevel++) {
            for (let i = 0; i < matrix.size.x; i++) {
                const currentCoordinate = {x: i, y: currentLevel};
                const currentCell = matrix.get(currentCoordinate);
                if (currentCell === "S" || currentCell === "|") {
                    const down = directions.down.sum(currentCoordinate);
                    const destination = matrix.get(down);
                    if (destination === "|") {
                        //do nothing
                    } else if (destination === ".") {
                        matrix.set(down, "|");
                    } else if (destination === "^") {
                        splits++;
                        const candidates = [directions.left, directions.right].map(d => d.sum(down)).map(c => ({coordinate: c, cell: matrix.get(c)}));
                        for (const candidate of candidates) {
                            if (candidate.cell === ".") {
                                matrix.set(candidate.coordinate, "|");
                            }
                        }
                    }
                }
            }
        }
        await resultOutputCallback(splits);
        // const ns = new Parser(lines)
        //     .asNumbers()
        //     .run();
        // let result: any = 0
        // for (let i = 0; i < ns.length; i++) { 
        //     const x = ns[i];
        // }
        // await resultOutputCallback(result);
    },
    //00:20:13
    async ({ lines, outputCallback, resultOutputCallback }) => {
        const matrix = new Parser(lines).matrix(e => e);
        const findStart = matrix.findOne(e => e === "S");
        if (!findStart) {
            throw new Error("Could not find starting position");
        }
        const timelines = countTimelines(matrix, {}, findStart);
        await resultOutputCallback(timelines);
    },
    {
        key: "laboratories",
        title: "Laboratories",
        supportsQuickRunning: true,
        embeddedData: true,
        date: 7,
        exampleInput: exampleInput,
        stars: 2,
    }
);