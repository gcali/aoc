import { entryForFile } from "../../../entry";
import { Parser } from "../../../../support/parser";
import { FixedSizeMatrix } from "../../../../support/matrix";
import { Coordinate, CCoordinate, rotate } from "../../../../support/geometry";

type Cell = "." | "#";

type Field = FixedSizeMatrix<Cell>;

const isWall = (c: Coordinate, matrix: Field): boolean => matrix.get(c) === "#";

const buildSquare = (c: Coordinate, size: CCoordinate, matrix: Field): Coordinate[] | null => {
    const topRight = size.sum(c);
    const rotated1 = rotate(size, "Clockwise");
    const bottomRight = rotated1.sum(topRight);
    const rotated2 = rotate(rotated1, "Clockwise");
    const bottomLeft = rotated2.sum(bottomRight);
    if ([c, topRight, bottomRight, bottomLeft].some(e => !isWall(e, matrix))) {
        return null;
    }
    return [c, topRight, bottomLeft, bottomRight];
}

const buildSimpleSquares = (c: Coordinate, matrix: Field): Coordinate[][] => {
    if (!isWall(c, matrix)) {
        return [];
    }
    const { x, y } = c;
    let size = 1;
    const result: Coordinate[][] = [];
    while (x + size < matrix.size.x && y + size < matrix.size.y) {
        const square = buildSquare(c, new CCoordinate(size, 0), matrix);
        size++;
        if (square) {
            result.push(square);
        } else {
            continue;
        }
    }
    return result;

}

const buildRotatedSquares = (c: Coordinate, matrix: Field): Coordinate[][] => {
    if (!isWall(c, matrix)) {
        return [];
    }
    const squares = [];
    const { x, y } = c;
    for (let deltaX = 1; x + deltaX < matrix.size.x; deltaX++) {
        for (let deltaY = 0; y + deltaY < matrix.size.y; deltaY++) {
            const size = new CCoordinate(deltaX, deltaY);
            const square = buildSquare(c, size, matrix);
            if (square) {
                squares.push(square);
            }
        }
    }
    return squares;
}

export const foggyForest = entryForFile(
    async ({ lines, outputCallback, resultOutputCallback }) => {
        const field = new Parser(lines)
            .matrix(s => s as Cell);

        let total = 0;

        for (let x = 0; x < field.size.x; x++) {
            for (let y = 0; y < field.size.y; y++) {
                const squares = buildSimpleSquares({ x, y }, field);
                total += squares.length;
            }
        }

        await resultOutputCallback(total);

    }, //Total time: 00:16:50
    async ({ lines, outputCallback, resultOutputCallback }) => {
        const field = new Parser(lines)
            .matrix(s => s as Cell);

        let total = 0;

        for (let x = 0; x < field.size.x; x++) {
            for (let y = 0; y < field.size.y; y++) {
                const squares = buildRotatedSquares({ x, y }, field);
                total += squares.length;
            }
        }

        await resultOutputCallback(total);
    }, //Total time: 00:38:42
    {
        key: "foggy-forest",
        title: "Foggy Forest",
        supportsQuickRunning: true,
        embeddedData: true,
        date: 3,
        stars: 2,
    }
);
