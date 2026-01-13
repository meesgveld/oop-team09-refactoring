import LivingEntity from './LivingEntity.js';
import Vector2 from '../Vector2.js';
import type Equation from '../MathLogic/Equation.js';

export default class Enemy extends LivingEntity {
  protected attackRange: number;
  protected activeEquation: Equation | null = null;
  protected speed: number;
  protected damage: number;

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
  }


  public update(delta: number): void {
    // Call the LivingEntity/Entity update to handle movement
  }

  public validateAnswer(playerInput: string): boolean {
    return this.activeEquation ? this.activeEquation.validateAnswer(playerInput) : false;
  }

  public assignEquation(eq: Equation): void {
    this.activeEquation = eq;
  }

  public override render(ctx: CanvasRenderingContext2D): void {
    // draws the equation text
    if (this.activeEquation) {
      const tileSize: number = 16;
      ctx.fillStyle = 'white';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';

      ctx.fillText(
        this.activeEquation.getDisplayString(),
        this.position.x * tileSize + tileSize / 2,
        this.position.y * tileSize - 5
      );
    }
  }

  // Added this method so Blob.ts can use it
  public pursue(targetPosition: Vector2): void {
    this.velocity.setDirectionFromTo(this.position, targetPosition);
    this.velocity.scaleInPlace(this.speed);
  }
}
