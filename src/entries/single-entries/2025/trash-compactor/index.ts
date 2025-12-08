import { entryForFile } from "../../../entry";
import { Parser } from "../../../../support/parser";
import { exampleInput } from "./example";

type Problem = {
    data: number[];
    operation: Operation
}

type Operation = "*" | "+";

const operationConfig: Record<Operation, { identity: number; fn: (a: number, b: number) => number }> = {
  "*": { identity: 1, fn: (a, b) => a * b },
  "+": { identity: 0, fn: (a, b) => a + b }
};

const getTokens = (line: string): string[] => line.split(" ").filter(e => e.trim() !== "");
const isOperation = (token: string): token is Operation => token in operationConfig;

const parseInput = (lines: string[]): Problem[] => {
    const numbers = [];
    for (const line of lines.slice(0, lines.length-1)) {
        const ns = getTokens(line).map(e => parseInt(e, 10));
        numbers.push(ns);
    }
    const operations = getTokens(lines[lines.length-1]);
    const expectedLength = operations.length;
    for (const ns of numbers) {
        if (ns.length !== expectedLength) {
            throw new Error("Invalid input");
        }
    }
    const problems: Problem[] = [];
    for (let i = 0; i < operations.length; i++) {
        const operation = operations[i];
        if (!isOperation(operation)) {
            throw new Error("Invalid operation " + operation);
        }
        const problem: Problem = {
            data: [],
            operation
        };
        for (const ns of numbers) {
            problem.data.push(ns[i]);
        }
        problems.push(problem);
    }
    return problems;
}

const parseRightToLeft = (lines: string[]): Problem[] => {
    const result: Problem[] = [];
    let currentOperation: Operation | null = null;
    let currentNumbers: number[] = [];
    for (let currentColumn = lines[0].length -1; currentColumn >= -1; currentColumn--) {
        let currentNumber: number | null = null;
        const tokens = currentColumn >= 0 ? lines.map(l => l[currentColumn]) : [];
        let hasFoundSomething = false;
        for (const token of tokens) {
            if (isOperation(token)) {
                hasFoundSomething = true;
                currentOperation = token;
            } else {
                const n = parseInt(token, 10);
                if (!Number.isNaN(n)) {
                    if (currentNumber === null) {
                        currentNumber = 0;
                        hasFoundSomething = true;
                    }
                    currentNumber *= 10;
                    currentNumber += n;
                }
            }
        }
        if (!hasFoundSomething) {
            if (currentOperation === null || currentNumbers.length === 0) {
                console.log({currentColumn, tokens, currentNumber, hasFoundSomething, currentOperation, currentNumbers});
                throw new Error("Invalid input");
            }
            result.push({
                data: currentNumbers,
                operation: currentOperation
            });
            currentNumbers = []
            currentOperation = null;
        } else {
            if (currentNumber !== null) {
                currentNumbers.push(currentNumber);
            }
        }
    }
    return result;
}

const resolveProblem = (problem: Problem): number => {
    const {identity, fn} = operationConfig[problem.operation];
    // const op = operationConfigproblem.operation === "*" ? (a: number, b: number) => a * b : (a: number, b: number) => a + b;
    // const acc  = problem.operation === "*" ? 1 : 0;
    return problem.data.reduce(fn, identity);
}

export const trashCompactor = entryForFile(
    //00:10:05
    async ({ lines, outputCallback, resultOutputCallback }) => {
        const problems = parseInput(lines);
        await resultOutputCallback(problems.reduce((acc, next) => acc + resolveProblem(next), 0));
    },
    //00:22:28
    async ({ lines, outputCallback, resultOutputCallback }) => {
        const problems = parseRightToLeft(lines);
        await resultOutputCallback(problems.reduce((acc, next) => acc + resolveProblem(next), 0));
    },
    {
        key: "trash-compactor",
        title: "Trash Compactor",
        supportsQuickRunning: true,
        embeddedData: true,
        date: 6,
        exampleInput: exampleInput,
        stars: 2,
    }
);