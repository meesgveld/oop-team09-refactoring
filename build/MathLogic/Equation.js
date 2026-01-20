export default class Equation {
    displayString;
    numericSolution;
    complexityScore;
    constructor(displayString, numericSolution, complexityScore) {
        this.displayString = displayString;
        this.numericSolution = numericSolution;
        this.complexityScore = complexityScore;
    }
    validateAnswer(playerInput) {
        const parsed = Number(playerInput);
        return !isNaN(parsed) && parsed === this.numericSolution;
    }
    getSolution() {
        return this.numericSolution;
    }
    getDisplayString() {
        return this.displayString;
    }
    getComplexityScore() {
        return this.complexityScore;
    }
}
//# sourceMappingURL=Equation.js.map