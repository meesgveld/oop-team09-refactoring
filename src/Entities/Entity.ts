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
  public abstract render(): void;
}
