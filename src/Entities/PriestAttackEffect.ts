import Vector2 from '../Vector2.js';
import Sprite from '../Sprite.js';
import CanvasRenderer from '../CanvasRenderer.js';

/**
 * Visual effect that appears on an enemy when the player attacks them.
 */
export default class PriestAttackEffect {
  private sprite: Sprite;

  private position: Vector2;

  private frameTimer: number = 0;

  private readonly frameDuration: number = 0.08;

  private currentFrame: number = 0;

  private readonly totalFrames: number = 8;

  private readonly frameWidth: number = 100;

  private readonly frameHeight: number = 100;

  private isFinished: boolean = false;

  /**
   * Creates a new priest attack effect at the given position.
   * @param position - The position to render the effect (enemy position)
   */
  public constructor(position: Vector2) {
    this.position = new Vector2(position.x, position.y);
    this.sprite = new Sprite(
      0, 0,
      this.frameWidth, this.frameHeight,
      CanvasRenderer.loadNewImage('assets/Magic(projectile)/Priest-Attack_effect.png'),
    );
  }

  /**
   * Updates the effect animation.
   * @param deltaTime - Time since last update in ms
   */
  public update(deltaTime: number): void {
    if (this.isFinished) {
      return;
    }

    this.frameTimer += deltaTime / 1000;

    if (this.frameTimer >= this.frameDuration) {
      this.frameTimer = 0;
      this.currentFrame += 1;

      if (this.currentFrame >= this.totalFrames) {
        this.isFinished = true;
      }
    }
  }

  /**
   * Renders the effect.
   * @param ctx - The canvas rendering context
   */
  public render(ctx: CanvasRenderingContext2D): void {
    if (this.isFinished) {
      return;
    }

    const tileSize: number = 16;
    const drawSize: number = 48; // Larger than tile for visibility

    // Center the effect on the enemy position
    const drawX: number = this.position.x * tileSize + tileSize / 2 - drawSize / 2;
    const drawY: number = this.position.y * tileSize + tileSize / 2 - drawSize / 2;

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    ctx.drawImage(
      this.sprite.image,
      this.currentFrame * this.frameWidth, 0,
      this.frameWidth, this.frameHeight,
      drawX, drawY,
      drawSize, drawSize,
    );

    ctx.restore();
  }

  /**
   * Checks if the effect animation has finished.
   * @returns true if finished
   */
  public isDone(): boolean {
    return this.isFinished;
  }
}
