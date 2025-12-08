import Vector2 from '../Vector2.js';

export default abstract class Entity {
  protected velocity: Vector2;

  protected position: Vector2;

  protected quaternion: number;

  protected collider: unknown;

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
   * @param ctx - The canvas rendering context
   */
  public abstract render(ctx: CanvasRenderingContext2D): void;
}
