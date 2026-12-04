import { entryForFile } from "../../../entry";
import { Parser } from "../../../../support/parser";
import { zip } from "../../../../support/sequences";

type Color = "r" | "o" | "y" | "g" | "b" | "v";
const colors: Color[] = ["r", "o", "y", "g", "b", "v"];

const exampleInput: [string, string] =
    [`rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???`,
        `rro??
?g
?g???
??r?????
??g?
??
yy?v?o
???v
b?g??
?y??v?or
????r?o
??
?????
?r??v?r`];

const fits = (substring: string, fullString: string): boolean => {
    if (substring.length > fullString.length) {
        return false;
    }
    if (fullString.length === 0) {
        return true;
    }
    if (substring.length === 0) {
        return false;
    }
    for (let i = 0; i < fullString.length; i++) {
        if (fullString[i] === "?") {
            continue;
        }
        const candidate = substring[i % substring.length];
        if (candidate !== fullString[i]) {
            return false;
        }
    }
    return true;
}

const explode = (s: string): string[] => {
    const firstWildcard = s.indexOf("?");
    if (firstWildcard < 0) {
        return [s];
    }
    const prefix = s.slice(0, firstWildcard);
    const rest = s.slice(firstWildcard + 1);
    const allPrefixes = colors.map(c => prefix + c);
    const recursiveResults = explode(rest);
    return allPrefixes.flatMap(prefix => recursiveResults.map(rec => prefix + rec));
}

const findInstructions = (fullString: string): number => {
    for (let size = 1; size <= fullString.length; size++) {
        const start = fullString.slice(0, size);
        const candidates = explode(start);
        for (const candidate of candidates) {
            if (fits(candidate, fullString)) {
                return candidate.length;
            }
        }
    }
    throw new Error("What happened?");
}

const isFoldable = (fullString: string, size: number): boolean => {
    for (let i = 0; i < size; i++) {
        let candidate = null;
        for (let j = i; j < fullString.length; j += size) {
            const a = fullString[j];
            if (a === "?") {
                continue;
            }
            if (candidate === null) {
                candidate = a;
                continue;
            }
            if (candidate === a) {
                continue;
            }
            return false;
        }
    }
    return true;
}

const findMinimumFoldableLength = (fullString: string): number => {
    for (let i = 1; i <= fullString.length; i++) {
        if (isFoldable(fullString, i)) {
            return i;
        }
    }
    throw new Error("What happened?");
}




export const perilousPier = entryForFile(
    async ({ lines, outputCallback, resultOutputCallback }) => {
        const codes = lines;
        let length = 0;
        for (const code of codes) {
            const l = findInstructions(code);
            length += l;
        }
        await resultOutputCallback(length);
    }, //Total time: 00:26:45
    async ({ lines, outputCallback, resultOutputCallback }) => {
        const codes = [lines.join("")];
        let length = 0;
        for (const code of codes) {
            const l = findMinimumFoldableLength(code);
            length += l;
        }
        await resultOutputCallback(length);
    },//Total time: 00:37:55
    {
        exampleInput,
        key: "perilous-pier",
        title: "Perilous Pier",
        supportsQuickRunning: true,
        embeddedData: true,
        date: 4
    }
);
