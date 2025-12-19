import Vector2 from '../Vector2.js';
import { CollisionDetection } from '../CollisionDetection.js';

export default abstract class Entity {
  protected velocity: Vector2;

  protected position: Vector2;

  protected width: number;

  protected height: number;

  public constructor(
    position: Vector2,
    velocity: Vector2,
    width: number,
    height: number
  ) {
    this.position = position;
    this.velocity = velocity;
    this.width = width;
    this.height = height;
  }

  /**
   * Updates the entity's position
   * @param deltaTime - Time elapsed since last update in seconds
   */
  public update(deltaTime: number): void {
    // Add velocity scaled by deltaTime directly to position
    this.position.addScaledInPlace(this.velocity, deltaTime);
  }

  /**
    * Renders the entity
    * @param ctx - The canvas
    */
  public abstract render(ctx: CanvasRenderingContext2D): void;

  // Reusable size vectors to avoid object creation
  private static tempSize1: Vector2 = new Vector2(0, 0);

  private static tempSize2: Vector2 = new Vector2(0, 0);

  /**
     * Checks collision with another entity using AABB collision detection
     * @param other - The other entity to check collision with
     * @returns true if they collide
     */
  public checkCollision(other: Entity): boolean {
    Entity.tempSize1.set(this.width, this.height);
    Entity.tempSize2.set(other.width, other.height);
    return CollisionDetection.checkAABBCollision(
      this.position,
      Entity.tempSize1,
      other.position,
      Entity.tempSize2
    );
  }

  /**
     * Gets the minimum translation vector to resolve collision with another entity
     * @param other - The other entity
     * @returns minimum translation vector or null if no collision
     */
  public getCollisionResolution(other: Entity): Vector2 | null {
    Entity.tempSize1.set(this.width, this.height);
    Entity.tempSize2.set(other.width, other.height);
    return CollisionDetection.getMinimumTranslationVector(
      this.position,
      Entity.tempSize1,
      other.position,
      Entity.tempSize2
    );
  }

  /**
     * Checks if this entity contains a point
     * @param point - The point to check
     * @returns true if the point is inside this entity
     */
  public containsPoint(point: Vector2): boolean {
    const left: number = this.position.x - this.width / 2;
    const right: number = this.position.x + this.width / 2;
    const top: number = this.position.y - this.height / 2;
    const bottom: number = this.position.y + this.height / 2;

    return point.x >= left && point.x <= right && point.y >= top && point.y <= bottom;
  }
}
