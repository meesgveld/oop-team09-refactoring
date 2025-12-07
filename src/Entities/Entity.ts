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
   * Renders the entity as a rectangle
   * @param ctx - The canvas rendering context
   */
  public render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = 'white';
    ctx.fillRect(
      this.position.x - this.width / 2,
      this.position.y - this.height / 2,
      this.width,
      this.height
    );
  }
}
