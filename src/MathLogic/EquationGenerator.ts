import Equation from './Equation.js';

export const OPERATORS: readonly ['+', '-'] = ['+', '-'] as const;

export default class EquationGenerator {
  /**
   * Generates a random equation based on floor difficulty
   * @param floorDifficulty - The difficulty level
   * @param ops - The operators to use
   * @returns A new Equation instance
   */
  public static generateEquation(
    floorDifficulty: number,
    ops: typeof OPERATORS): Equation {
    const max : number = floorDifficulty * 10;

    let num1 : number = this.randomInt(1, max) * 100;
    let num2 : number = this.randomInt(1, max) * 100;

    const randomIndex : number = Math.floor(Math.random() * ops.length);
    const operator: typeof OPERATORS[number] =
      ops[randomIndex] as typeof OPERATORS[number];

    let solution: number;

    switch (operator) {
      case '+':
        solution = num1 + num2;
        break;

      case '-':
        // Ensure num1 is always larger than num2 to avoid negative results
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

  private static randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
}
