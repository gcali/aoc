import { entryForFile } from "../../../entry";
import { Parser } from "../../../../support/parser";
import { exampleInput } from "./example";
import { Coordinate3d, manhattanDistance, serialization, squaredEuclidean3dDistance } from "../../../../support/geometry";

type BoxWithDistance = {box: Box, distance: number};

type Box = {
    coordinate: Coordinate3d;
    connectedTo: BoxWithDistance[];
    notConnectedTo: BoxWithDistance[];
    circuit: Box[];
}

const mergeCircuits = (a: Box, b: Box): boolean => {
    if (a.circuit === b.circuit) {
        return false;
    }
    const resultCircuit = [...a.circuit, ...b.circuit]
    for (const e of a.circuit) {
        e.circuit = resultCircuit;
    }
    for (const e of b.circuit) {
        e.circuit = resultCircuit;
    }
    return true;
};

const parseInput = (lines: string[]): Box[] => {
    const allPoints: Box[] = [];

    for (const line of lines) {
        const [a,b,c] = line.split(",").map(e => parseInt(e, 10));
        allPoints.push({coordinate: {x: a, y: b, z: c}, notConnectedTo: [], connectedTo: [], circuit: []});
    }
    allPoints.forEach(p => {
        for (const other of allPoints) {
            const distance = squaredEuclidean3dDistance(p.coordinate, other.coordinate);
            if (distance > 0) {
                p.notConnectedTo.push({distance, box: other});
            }
        }
        p.notConnectedTo = p.notConnectedTo.sort((a, b) => a.distance - b.distance)
        p.circuit = [p]
    });
    return allPoints;
}

type CandidateBox = {box: Box, connection: BoxWithDistance};

const findMin = (candidates: CandidateBox[]): CandidateBox => {
    let winner: CandidateBox | null = null;
    for (const candidate of candidates)  {
        if (winner === null || winner.connection.distance > candidate.connection.distance) {
            winner = candidate;
        }
    }
    if (winner === null) {
        throw new Error("Did you give me an empty list? :(");
    }
    return winner;
}

const visitCircuit = (box: Box, visited: Set<string>): Box[] => {
    const c = box.coordinate;
    const s = serialization.serialize(c);
    if (visited.has(s)) {
        return [];
    }
    visited.add(s);
    const subResults = [[box]];
    for (const sub of box.connectedTo) {
        const subResult = visitCircuit(sub.box, visited);
        subResults.push(subResult);
    }
    return subResults.flat();
}

const join = (a: Box, b: Box, distance: number): boolean => {
    a.connectedTo.push({box: b, distance});
    b.connectedTo.push({box: a, distance});
    if (a.notConnectedTo[0].box !== b || b.notConnectedTo[0].box !== a) {
        throw new Error("What's happening here?");
    }
    a.notConnectedTo.splice(0, 1);
    b.notConnectedTo.splice(0, 1);
    return mergeCircuits(a, b);
}

const printCircuits = (boxes: Box[]) => {
    const visited = new Set<object>();
    console.log("-----");
    for (const box of boxes) {
        if (!visited.has(box.circuit)) {
            visited.add(box.circuit);
            console.log([...box.circuit.values()].join("_"));
        }
    }
    console.log("-----");
}

export const playground = entryForFile(
    //00:24:13
    async ({ lines, outputCallback, resultOutputCallback, isExample }) => {
        const iterations = isExample ? 10 : 1000;
        const boxes = parseInput(lines);
        for (let i = 0; i < iterations; i++) {
            const candidates = boxes.map(b => ({box: b, connection: b.notConnectedTo[0]})).filter(e => e.connection);
            const winner = findMin(candidates);
            join(winner.box, winner.connection.box, winner.connection.distance);
        }
        const circuits: Box[][] = []
        const visited: Set<string> = new Set<string>();
        for (const box of boxes) {
            const circuit = visitCircuit(box, visited);
            if (circuit.length > 0) {
                circuits.push(circuit);
            }
        }
        const sorted = circuits.sort((a, b) => b.length - a.length).map(e => e.length);
        await resultOutputCallback(sorted[0] * sorted[1] * sorted[2]);
    },
    //00:54:06
    async ({ lines, outputCallback, resultOutputCallback }) => {
        const boxes = parseInput(lines);
        let circuits = boxes.length;
        while (true) {
            const candidates = boxes.map(b => ({box: b, connection: b.notConnectedTo[0]})).filter(e => e.connection);
            const winner = findMin(candidates);
            const hasJoined = join(winner.box, winner.connection.box, winner.connection.distance);
            if (hasJoined) {
                circuits--;
                if (circuits === 1) {
                    await resultOutputCallback(winner.box.coordinate.x * winner.connection.box.coordinate.x);
                    return;
                }
            }
        }
    },
    {
        key: "playground",
        title: "Playground",
        supportsQuickRunning: true,
        embeddedData: true,
        date: 8,
        exampleInput: exampleInput,
        stars: 2,
    }
);