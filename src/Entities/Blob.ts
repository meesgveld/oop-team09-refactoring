import Enemy from './Enemy.js';
import Vector2 from '../Vector2.js';

export default class Blob extends Enemy {
  public constructor(position: Vector2) {
    const velocity: Vector2 = new Vector2(0, 0);
    const quaternion: number = 0;
    const width: number = 48;
    const height: number = 48;
    const maxHealth: number = 1;
    const attackRange: number = 75;
    const speed: number = 60;
    const damage: number = 1;

    super(
      position,
      velocity,
      quaternion,
      width,
      height,
      maxHealth,
      attackRange,
      speed,
      damage
    );
  }

  /**
   * Renders the blob to the canvas
   * @param ctx - The canvas rendering context
   */
  public override render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#9fff63';
    ctx.fillRect(
      this.position.x - this.width / 2,
      this.position.y - this.height / 2,
      this.width,
      this.height
    );
  }
}
