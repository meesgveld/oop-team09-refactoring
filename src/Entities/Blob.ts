import Enemy from './Enemy.js';
import Vector2 from '../Vector2.js';
import Sprite from '../Sprite.js';

interface CanvasContextWithSmoothing extends CanvasRenderingContext2D {
  imageSmoothingEnabled: boolean;
  webkitImageSmoothingEnabled: boolean;
  mozImageSmoothingEnabled: boolean;
  msImageSmoothingEnabled: boolean;
}

export default class Slime extends Enemy {
  private readonly sourceFrameWidth: number = 100;

  private readonly sourceFrameHeight: number = 100;

  private readonly frameDuration: number = 0.15;

  private static readonly ANIMATION_IDLE_START: number = 0;

  private static readonly ANIMATION_IDLE_END: number = 5;

  private static readonly ANIMATION_WALK_START: number = 6;

  private static readonly ANIMATION_WALK_END: number = 11;

  private readonly destinationWidth: number = 500;

  private readonly destinationHeight: number = 500;

  // Sprite and Animation State
  private sprite!: Sprite;

  private currentFrameX: number = Slime.ANIMATION_IDLE_START;

  private frameTimer: number = 0;

  public constructor(position: Vector2) {
    const velocity: Vector2 = new Vector2(0, 0);
    const maxHealth: number = 1;
    const attackRange: number = 75;
    const speed: number = 30;
    const damage: number = 1;

    super(
      position,
      velocity,
      60, // destinationWidth
      60, // destinationHeight
      maxHealth,
      attackRange,
      speed,
      damage
    );

    const slimeImage: HTMLImageElement = new Image();
    slimeImage.src = 'src/Assets/slime.png';

    this.sprite = new Sprite(
      0, // Start X at 0 (first frame)
      0, // Start Y at 0 (first row)
      this.sourceFrameWidth, // 100px source width
      this.sourceFrameHeight, // 100px source height
      slimeImage
    );

    this.currentFrameX = Slime.ANIMATION_IDLE_START;
    this.frameTimer = 0;
  }

  /**
   * Updates the Slime, including animation state.
   * @param deltaTime - Time elapsed since last update in seconds
   */
  public override update(deltaTime: number): void {
    super.update(deltaTime);

    // 1. Animation Logic
    this.frameTimer += deltaTime;

    if (this.frameTimer >= this.frameDuration) {
      this.frameTimer -= this.frameDuration;

      let startFrame: number;
      let endFrame: number;

      // Check if the Slime is moving (if velocity is non-zero)
      const isMoving: boolean = this.velocity.x !== 0 || this.velocity.y !== 0;

      if (isMoving) {
        startFrame = Slime.ANIMATION_WALK_START;
        endFrame = Slime.ANIMATION_WALK_END;
      } else {
        startFrame = Slime.ANIMATION_IDLE_START;
        endFrame = Slime.ANIMATION_IDLE_END;
      }

      // Handle animation loop
      this.currentFrameX += 1;
      if (this.currentFrameX > endFrame || this.currentFrameX < startFrame) {
        this.currentFrameX = startFrame;
      }

      // Update the sprite's x position to match the new frame
      this.sprite.x = this.currentFrameX * this.sourceFrameWidth;
    }
  }


  /**
   * Renders the slime (sprite) to the canvas
   * @param ctx - The canvas rendering context
   */
  public override render(ctx: CanvasRenderingContext2D): void {
    const smoothCtx: CanvasContextWithSmoothing = ctx as CanvasContextWithSmoothing;
    smoothCtx.imageSmoothingEnabled = false;
    smoothCtx.webkitImageSmoothingEnabled = false;

    smoothCtx.drawImage(
      this.sprite.image,
      this.sprite.x,
      this.sprite.y,
      this.sprite.width,
      this.sprite.height,

      Math.round(this.position.x - this.destinationWidth / 2),
      Math.round(this.position.y - this.destinationHeight / 2),

      this.destinationWidth,
      this.destinationHeight,
    );
    super.render(ctx);
  }
}
