import LivingEntity from './LivingEntity.js';
import Vector2 from '../Vector2.js';


export default class Player extends LivingEntity {
  private moveSpeed: number;

  private dashCooldown: number;

  private collectedRewards: unknown[];

  private move: Vector2;

  public constructor(
    position: Vector2,
    velocity: Vector2,
    quaternion: number,
    maxHealth: number,
    moveSpeed: number
  ) {
    super(position, velocity, quaternion, 64, 64, maxHealth);
    this.moveSpeed = moveSpeed;
    this.dashCooldown = 0;
    this.collectedRewards = [];
    this.move = new Vector2(0, 0);
  }

  /**
   * Casts a math equation to solve
   * @param solutionValue - The solution value for the equation
   */
  public castMathSolution(solutionValue: number): void {
    // TODO: Implementation of casting a math solution
    console.log(`Casting solution: ${solutionValue}`);
  }
  
  /**
   * Renders the player to the canvas
   */
  public render(): void {
    // TODO: Implementation of rendering player sprite at this.position
  }
}
