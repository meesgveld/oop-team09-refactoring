import Equation from './Equation.js';
export const OPERATORS = ['+', '-'];
export default class EquationGenerator {
    static generateEquation(floorDifficulty, ops) {
        const max = floorDifficulty * 10;
        let num1 = this.randomInt(1, max) * 100;
        let num2 = this.randomInt(1, max) * 100;
        const randomIndex = Math.floor(Math.random() * ops.length);
        const operator = ops[randomIndex];
        let solution;
        switch (operator) {
            case '+':
                solution = num1 + num2;
                break;
            case '-':
                if (num2 > num1) {
                    [num1, num2] = [num2, num1];
                }
                solution = num1 - num2;
                break;
            default:
                throw new Error('Unsupported operation');
        }
        return new Equation(`${num1} ${operator} ${num2}`, solution, floorDifficulty);
    }
    static randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
}
//# sourceMappingURL=EquationGenerator.js.map