declare module "binomial" {
    const x: any;
    export default x;
}

declare module "primality-test" {
    export const primalityTest: (n: number, options?: { numRounds?: number }) => Promise<{ probablePrime: boolean }>;
}
