import LivingEntity from './LivingEntity.js';
import Vector2 from '../Vector2.js';
import type Equation from '../MathLogic/Equation.js';

export default class Enemy extends LivingEntity {
  private attackRange: number;

  private activeEquation: Equation | null;

  private speed: number;

  private damage: number;

  public constructor(
    position: Vector2,
    velocity: Vector2,
    width: number,
    height: number,
    maxHealth: number,
    attackRange: number,
    speed: number,
    damage: number
  ) {
    super(position, velocity, width, height, maxHealth);
    this.attackRange = attackRange;
    this.speed = speed;
    this.damage = damage;
    this.activeEquation = null;
  }

  /**
   * Performs an attack on the player
   * @param target - The target entity to attack
   */
  public performAttack(target: LivingEntity): void {
    // TODO: Implement attack logic
    // Should deal damage to target if in range
    void this.attackRange;
    void this.damage;
    void target;
  }

  /**
   * Assigns an equation to the enemy
   * @param eq - The equation to assign
   */
  public assignEquation(eq: Equation): void {
    this.activeEquation = eq;
  }

  /**
   * Called when the equation is solved
   */
  public onEquationSolved(): void {
    this.kill();
  }

  /**
   * Validates if the player's answer matches this enemy's equation
   * @param playerInput - The player's answer as a string
   * @returns true if correct, false otherwise
   */
  public validateAnswer(playerInput: string): boolean {
    if (!this.activeEquation) {
      return false;
    }
    return this.activeEquation.validateAnswer(playerInput);
  }

  /**
   * Makes the enemy pursue a target position
   * @param targetPosition - The position to move toward
   */
  public pursue(targetPosition: Vector2): void {
    this.velocity.setDirectionFromTo(this.position, targetPosition);
    this.velocity.scaleInPlace(this.speed);
  }

  /**
   * Gets the enemy's current position
   * @returns the position vector
   */
  public getPosition(): Vector2 {
    return this.position;
  }

  /**
   * Renders the enemy to the canvas
   * @param ctx - The canvas rendering context
   */
  public override render(ctx: CanvasRenderingContext2D): void {
    if(this.activeEquation) {
      ctx.fillStyle = 'black';
      ctx.font = '16px Arial';
      ctx.textAlign = 'center';

      ctx.fillText(
        (this.activeEquation as Equation).getDisplayString(),
        this.position.x,
        this.position.y - this.height / 2 - 10
      );
      console.log('Rendering enemy equation.');

    }
  }
}
