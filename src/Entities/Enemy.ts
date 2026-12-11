import LivingEntity from './LivingEntity.js';
import Vector2 from '../Vector2.js';
import type Equation from '../MathLogic/Equation.js';
import type Grid from '../Grid.js';
import GridPathfinder from '../Pathfinding/GridPathfinder.js';

export default abstract class Enemy extends LivingEntity {
  protected attackRange: number;

  protected activeEquation: Equation | null = null;

  protected speed: number;

  protected damage: number;

  protected grid: Grid | null = null;

  protected pathfinder: GridPathfinder | null = null;

  protected cachedPathTarget: Vector2 | null = null;

  protected recalculatePathTimer: number = 0;

  protected readonly pathRecalculateInterval: number = 0.3; // Recalculate path every 300ms

  protected freezeTimer: number = 0;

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

  public setGrid(grid: Grid): void {
    this.grid = grid;
    this.pathfinder = new GridPathfinder(grid);
  }

  /**
   * Freezes the enemy for a specified duration
   * @param durationMs - Duration to freeze in milliseconds
   */
  public freeze(durationMs: number): void {
    this.freezeTimer = durationMs;
  }

  /**
   * Checks if the enemy is currently frozen
   * @returns True if the enemy is frozen
   */
  public isFrozen(): boolean {
    return this.freezeTimer > 0;
  }

  protected updateFreeze(deltaTime: number): void {
    if (this.freezeTimer > 0) {
      this.freezeTimer -= deltaTime;
      if (this.freezeTimer < 0) {
        this.freezeTimer = 0;
      }
    }
  }

  /**
   * Delegates obstacle-avoiding pathfinding to the GridPathfinder collaborator.
   * @param targetPosition - The target position to path towards
   * @returns The next position to move to
   */
  protected findPathAroundObstacle(targetPosition: Vector2): Vector2 {
    if (!this.pathfinder) {
      return targetPosition;
    }
    return this.pathfinder.findNextStep(this.position, targetPosition);
  }

  /**
   * Move towards target while checking for wall collisions
   * @param target - The target position to move towards
   * @param speed - The speed to move at
   * @returns The remaining distance to the target
   */
  protected moveTowardsWithCollision(target: Vector2, speed: number): number {
    if (!this.grid) {
      return this.moveTowards(target, speed);
    }

    const dx: number = target.x - this.position.x;
    const dy: number = target.y - this.position.y;
    const distance: number = Math.sqrt(dx * dx + dy * dy);

    if (distance <= speed || distance === 0) {
      this.position.set(target.x, target.y);
      return 0;
    }

    const moveX: number = (dx / distance) * speed;
    const moveY: number = (dy / distance) * speed;
    const nextX: number = this.position.x + moveX;
    const nextY: number = this.position.y + moveY;

    // Check if the tile we're moving into has collision
    const tileX: number = Math.floor(nextX);
    const tileY: number = Math.floor(nextY);

    if (this.grid.getCollision(tileX, tileY)) {
      // Hit a wall, stop at current tile
      return distance;
    }

    // Safe to move
    this.position.x = nextX;
    this.position.y = nextY;
    return distance;
  }


  /**
   * Updates the enemy state
   * @param _delta - Time elapsed since last frame (unused in base implementation)
   */
  // eslint-disable-next-line class-methods-use-this, @typescript-eslint/no-unused-vars
  public update(_delta: number): void {
    // Call the LivingEntity/Entity update to handle movement
  }

  /**
   * Validates a player's answer against the active equation
   * @param playerInput - The player's input to validate
   * @returns True if the answer is correct
   */
  public validateAnswer(playerInput: string): boolean {
    return this.activeEquation ? this.activeEquation.validateAnswer(playerInput) : false;
  }

  /**
   * Assigns an equation to this enemy
   * @param eq - The equation to assign
   */
  public assignEquation(eq: Equation): void {
    this.activeEquation = eq;
  }

  /**
   * Renders the enemy's equation text above it
   * @param ctx - The canvas rendering context
   */
  public override render(ctx: CanvasRenderingContext2D): void {
    // draws the equation text
    if (this.activeEquation && !this.isDead) {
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

  /**
   * Makes the enemy pursue a target position
   * @param targetPosition - The position to pursue
   */
  public abstract pursue(targetPosition: Vector2): void;
}
