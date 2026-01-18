import Entity from './Entity.js';
import Vector2 from '../Vector2.js';
import Sprite from '../Sprite.js';
import CanvasRenderer from '../CanvasRenderer.js';
import type Grid from '../Grid.js';

export default class Arrow extends Entity {
  private sprite: Sprite;

  private direction: Vector2; // Direction vector instead of target

  private startPosition: Vector2;

  private speed: number = 3; // Slower speed so arrow is visible

  private damage: number;

  private distanceTraveled: number = 0;

  private isActive: boolean = true;

  private rotation: number = 0;

  private readonly minDistanceForCollision: number = 1.5; // Must travel ~1.5 tiles before collision

  private grid: Grid | null = null;

  private wallHitCount: number = 0; // Debounce wall hits to avoid false positives

  private ageMs: number = 0; // Lifetime in milliseconds

  private readonly minCollisionAgeMs: number = 350; // Require ~0.35s before player collision

  private despawnReason: 'wall' | 'player' | 'other' | null = null;

  private sourceEnemy: import('./Enemy.js').default | null = null;

  public constructor(position: Vector2, targetPosition: Vector2, damage: number = 1) {
    super(new Vector2(position.x, position.y), new Vector2(0, 0), 0.5, 0.5);
    this.startPosition = new Vector2(position.x, position.y);
    this.damage = damage;
    this.sprite = new Sprite(0, 0, 100, 100, CanvasRenderer.loadNewImage('assets/Arrow(projectile)/Arrow03(100x100).png'));

    const dx: number = targetPosition.x - position.x;
    const dy: number = targetPosition.y - position.y;
    const distance: number = Math.sqrt(dx * dx + dy * dy);

    // Normalize direction vector
    this.direction = new Vector2(dx / distance, dy / distance);
    this.rotation = Math.atan2(dy, dx);

    // Offset initial position slightly forward to avoid immediate overlaps
    this.position.set(
      this.position.x + this.direction.x * 1.25,
      this.position.y + this.direction.y * 1.25
    );
  }

  public setGrid(grid: Grid): void {
    this.grid = grid;
  }

  /**
   * Sets the source enemy that fired this arrow
   * @param enemy - The enemy that fired this arrow
   */
  public setSourceEnemy(enemy: import('./Enemy.js').default): void {
    this.sourceEnemy = enemy;
  }

  /**
   * Gets the source enemy that fired this arrow
   * @returns The enemy that fired this arrow or null
   */
  public getSourceEnemy(): import('./Enemy.js').default | null {
    return this.sourceEnemy;
  }

  /**
   * Updates the arrow's position and checks for collisions
   * @param deltaTime - Time elapsed since last frame in milliseconds
   */
  public update(deltaTime: number): void {
    if (!this.isActive) {
      return;
    }

    this.ageMs += deltaTime;

    let remaining: number = (this.speed / 1000) * deltaTime;
    // Move in small substeps to avoid skipping through thin walls
    while (remaining > 0 && this.isActive) {
      const step: number = Math.min(0.2, remaining); // 0.2 tiles per substep
      const nextX: number = this.position.x + this.direction.x * step;
      const nextY: number = this.position.y + this.direction.y * step;

      if (this.grid && this.grid.getCollision(Math.floor(nextX), Math.floor(nextY))) {
        this.wallHitCount += 1;
        if (this.wallHitCount >= 2) {
          this.isActive = false;
          this.despawnReason = 'wall';
          console.log('Arrow despawned (wall) at tile', Math.floor(nextX), Math.floor(nextY));
          break;
        }
      } else {
        this.wallHitCount = 0;
        this.position.x = nextX;
        this.position.y = nextY;
      }

      remaining -= step;
    }

    const totalDx: number = this.position.x - this.startPosition.x;
    const totalDy: number = this.position.y - this.startPosition.y;
    this.distanceTraveled = Math.sqrt(totalDx * totalDx + totalDy * totalDy);
  }

  /**
   * Renders the arrow on the canvas
   * @param ctx - The canvas rendering context
   */
  public render(ctx: CanvasRenderingContext2D): void {
    if (!this.isActive) {
      return;
    }

    const ts: number = 16;
    const centerX: number = this.position.x * ts + ts / 2;
    const centerY: number = this.position.y * ts + ts / 2;

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(this.rotation);
    ctx.imageSmoothingEnabled = false;
    // Use 100x100 sprite with padding of 34 to get the 32x32 center
    ctx.drawImage(
      this.sprite.image,
      34, 34, 32, 32,
      -ts / 2, -ts / 2,
      ts, ts
    );
    ctx.restore();
  }

  /**
   * Checks if the arrow should be removed from the game
   * @returns True if the arrow is inactive and should be removed
   */
  public shouldRemove(): boolean {
    return !this.isActive;
  }

  public getDamage(): number {
    return this.damage;
  }

  public getIsActive(): boolean {
    return this.isActive;
  }

  /**
   * Checks if the arrow can collide with entities
   * @returns True if the arrow has traveled far enough and aged enough
   */
  public canCollide(): boolean {
    return this.isActive &&
           this.distanceTraveled >= this.minDistanceForCollision &&
           this.ageMs >= this.minCollisionAgeMs;
  }

  // Tip position of the arrow sprite (approximately half tile ahead of center)
  public getTipPosition(): Vector2 {
    return new Vector2(
      this.position.x + this.direction.x * 0.5,
      this.position.y + this.direction.y * 0.5
    );
  }

  /**
   * Deactivates the arrow and marks it for removal
   * @param reason - The reason for deactivation (wall, player, or other)
   */
  public deactivate(reason?: 'wall' | 'player' | 'other'): void {
    this.isActive = false;
    this.despawnReason = reason ?? 'other';
    console.log('Arrow despawned with reason:', this.despawnReason, 'at position', this.position);
  }

  public getDespawnReason(): 'wall' | 'player' | 'other' | null {
    return this.despawnReason;
  }
}
