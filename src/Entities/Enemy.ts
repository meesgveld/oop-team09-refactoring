import LivingEntity from './LivingEntity.js';
import Vector2 from '../Vector2.js';

// TODO: Import Equation type when created
type Equation = unknown;

export default class Enemy extends LivingEntity {
  private attackRange: number;

  private activeEquation: Equation | null;

  private speed: number;

  private damage: number;

  public constructor(
    position: Vector2,
    velocity: Vector2,
    quaternion: number,
    width: number,
    height: number,
    maxHealth: number,
    attackRange: number,
    speed: number,
    damage: number
  ) {
    super(position, velocity, quaternion, width, height, maxHealth);
    this.attackRange = attackRange;
    this.speed = speed;
    this.damage = damage;
    this.activeEquation = null;
  }

  /**
   * Performs an attack on the player
   */
  public performAttack(): void {
    void this.attackRange;
    void this.damage;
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
   * Renders the enemy to the canvas
   * @param ctx - The canvas rendering context
   */
  public override render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = 'red';
    ctx.fillRect(
      this.position.x - this.width / 2,
      this.position.y - this.height / 2,
      this.width,
      this.height
    );
  }
}
