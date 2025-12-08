import Vector2 from '../Vector2.js';
import { CollisionDetection } from '../CollisionDetection.js';

export default abstract class Entity {
  protected velocity: Vector2;

  protected position: Vector2;

  protected quaternion: number;

  protected width: number;

  protected height: number;

  protected isDead: boolean;

  public constructor(
    position: Vector2,
    velocity: Vector2,
    quaternion: number,
    width: number,
    height: number
  ) {
    this.position = position;
    this.velocity = velocity;
    this.quaternion = quaternion;
    this.width = width;
    this.height = height;
    this.isDead = false;
  }

  /**
   * Updates the entity's position
   * @param deltaTime - Time elapsed since last update in seconds
   */
  public update(deltaTime: number): void {
    this.position = this.position.add(this.velocity.scale(deltaTime));
  }

  /**
    * Renders the entity
    * @param ctx - The canvas
    */
  public abstract render(ctx: CanvasRenderingContext2D): void;

  /**
     * Checks collision with another entity using AABB collision detection
     * @param other - The other entity to check collision with
     * @returns true if they collide
     */
  public checkCollision(other: Entity): boolean {
    const thisSize: Vector2 = new Vector2(this.width, this.height);
    const otherSize: Vector2 = new Vector2(other.width, other.height);
    return CollisionDetection.checkAABBCollision(
      this.position,
      thisSize,
      other.position,
      otherSize
    );
  }

  /**
     * Gets the minimum translation vector to resolve collision with another entity
     * @param other - The other entity
     * @returns minimum translation vector or null if no collision
     */
  public getCollisionResolution(other: Entity): Vector2 | null {
    const thisSize: Vector2 = new Vector2(this.width, this.height);
    const otherSize: Vector2 = new Vector2(other.width, other.height);
    return CollisionDetection.getMinimumTranslationVector(
      this.position,
      thisSize,
      other.position,
      otherSize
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
