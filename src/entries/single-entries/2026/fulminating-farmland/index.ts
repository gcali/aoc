import { entryForFile } from "../../../entry";

type Color = "r" | "o" | "y" | "g" | "b" | "v";

const allColors: Color[] = ["r", "o", "y", "g", "b", "v"];

const indexOf = (c: Color): number => ["r", "o", "y", "g", "b", "v"].indexOf(c);

const distance = (current: Color, next: Color) => {
    const currentIndex = indexOf(current);
    const nextIndex = indexOf(next);
    const result = nextIndex - currentIndex;
    return result <= 0 ? result + 6 : result;
}

export const fulminatingFarmland = entryForFile(
    async ({ lines, outputCallback, resultOutputCallback }) => {
        const program = lines[0].split("").map(e => e as Color);
        const result = program.reduce((acc, next) => {
            const { state, progress } = acc;
            return { state: next, progress: progress + distance(state, next) };
        }, { state: "r" as Color, progress: 0 });
        await resultOutputCallback(result.progress);
    }, // Total time: 00:14:33, fixing chezmoi included
    async ({ lines, outputCallback, resultOutputCallback }) => {
        const program = lines[0].split("").map(e => e as Color);
        const order: Color[] = allColors.slice(1).concat(allColors.slice(0, 1)).reverse();
        const counters: Map<Color, number> = new Map<Color, number>();
        for (const token of program) {
            counters.set(token, (counters.get(token) || 0) + 1);
        }

        const result = order.reduce((acc, next) => {
            const amount = counters.get(next) || 0;
            if (amount === 0) {
                return acc;
            }
            const currentDistance = distance(acc.current, next) + (amount - 1) * order.length;
            return {
                current: next,
                totalDistance: acc.totalDistance + currentDistance,
            };
        }, { current: "r" as Color, totalDistance: 0 });
        await resultOutputCallback(result.totalDistance);
    },
    {
        key: "fulminating-farmland",
        title: "Fulminating Farmland",
        supportsQuickRunning: true,
        embeddedData: true,
        date: 2,
        exampleInput: "roygbv",
        stars: 2,
    }
);
