import LivingEntity from './LivingEntity.js';
import Vector2 from '../Vector2.js';

export default class Enemy extends LivingEntity {
  private attackCharge: number;

  private currentEquation: unknown;

  private speed: number;

  public constructor(
    position: Vector2,
    velocity: Vector2,
    quaternion: number,
    width: number,
    height: number,
    maxHealth: number,
    attackCharge: number,
    speed: number
  ) {
    super(position, velocity, quaternion, width, height, maxHealth);
    this.attackCharge = attackCharge;
    this.speed = speed;
    this.currentEquation = null;
  }

  /**
   * attacks the player
   */
  public attack(): void {
    // TODO: Implementation of attack
    console.log(`Enemy attacks with charge: ${this.attackCharge}`);
  }

  /**
   * Gets the equation
   * @returns The equation
   */
  public getEquation(): unknown {
    return this.currentEquation;
  }

  /**
   * Checks if the equation has been solved
   * @returns True if equation is solved
   */
  public isEquationSolved(): boolean {
    // TODO: Implementation of equation solving check
    return this.currentEquation !== null;
  }

  /**
   * Renders the enemy to the canvas
   */
  public render(): void {
    // TODO: Implementation of rendering
    console.log(`Rendering enemy at position: ${this.position.x}, ${this.position.y}`);
  }
}
