import { entryForFile } from "../../../entry";
import { Parser } from "../../../../support/parser";

export const dustyShed = entryForFile(
    async ({ lines, outputCallback, resultOutputCallback }) => {
        const ns = new Parser(lines)
            .asNumbers()
            .run();

        const counters: Record<number, number> = {};
        for (const x of ns) {
            counters[x] = (counters[x] || 0) + 1;
        }
        const res = Object.entries(counters)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .reduce((acc, next) => acc * parseInt(next[0]), 1);

        await resultOutputCallback(res);
    },
    async ({ lines, outputCallback, resultOutputCallback }) => {
        const ns = new Parser(lines)
            .asNumbers()
            .run();

        const counters: Record<number, number> = {};
        for (const x of ns) {
            counters[x] = (counters[x] || 0) + 1;
        }
        const res = Object.entries(counters)
            .sort((a, b) => a[1] - b[1])
            .slice(0, 3)
            .reduce((acc, next) => acc * parseInt(next[0]), 1);

        await resultOutputCallback(res);
    },
    {
        key: "dusty-shed",
        title: "Dusty Shed",
        supportsQuickRunning: true,
        embeddedData: true,
        date: 1,
        stars: 2
    }
);
