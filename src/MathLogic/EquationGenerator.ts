import Equation from './Equation.js';

export const OPERATORS = ['+', '-'] as const;

export default class EquationGenerator {
    public static generateEquation(
        floorDifficulty: number,
        ops: OperationType[] = OPERATORS,
    ): Equation {
        const max = FloorDifficulty*10;

        const num1 = this.randomInt(1,max);
        const num2 = this.randomInt(1,max);

        const operator = ops[Math.floor(Math.random() * ops.length)];

        let solution: number;

        switch (operator) {
            case '+':
                solution = num1 + num2;
                break;
            
            case '-':
                solution = num1 - num2;
                break;
            
            default:
                throw new Error('Unsupported opperation');
        }

        return new Equation(display, solution, complexityScore);
    }

    private static randomInt(min: number, max: number): number {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
}

