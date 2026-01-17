export default class Equation {
  private displayString: string;

  private numericSolution: number;

  private complexityScore: number;

  public constructor(displayString: string, numericSolution: number, complexityScore: number) {
    this.displayString = displayString;
    this.numericSolution = numericSolution;
    this.complexityScore = complexityScore;
  }

  /**
   * validates if the player's input matches the solution
   * @param playerInput - The player's answer as a string
   * @returns true if correct, false otherwise
   */
  public validateAnswer(playerInput: string): boolean {
    const parsed: number = Number(playerInput);
    console.log(`Validating: input="${playerInput}", parsed=${parsed}, solution=${this.numericSolution}, equation="${this.displayString}"`);
    return !isNaN(parsed) && parsed === this.numericSolution;
  }

  public getSolution(): number {
    return this.numericSolution;
  }

  public getDisplayString(): string {
    return this.displayString;
  }

  public getComplexityScore(): number {
    return this.complexityScore;
  }
}
