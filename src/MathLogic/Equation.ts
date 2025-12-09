export default class Equation {
    private displayString: string;

    private numericSolution: number;

    private complexityScore: number;

    public constructor(displayString: string, numericSolution: number, complexityScore: number) {
        this.displayString = displayString;
        this.numericSolution = numericSolution;
        this.complexityScore = complexityScore;
    }

    public validateAnswer(playerInput: string): boolean {
        const parsed = Number(playerInput);
        return parsed === this.numericSolution;
    }

    public getSolution(): number {
        this.numericSolution;
    }

    public getDisplayString(): string {
        return this.displayString;
    }

    public get ComplexityScore(): number {
        return this.complexityScore;
    }
}
