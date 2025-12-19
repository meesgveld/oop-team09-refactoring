import LivingEntity from './LivingEntity.js';
import Vector2 from '../Vector2.js';
import KeyListener from '../KeyListener.js';
import Sprite from '../Sprite.js';

// TODO: Import Reward type when created
type Reward = unknown;

interface CanvasContextWithSmoothing extends CanvasRenderingContext2D {
  imageSmoothingEnabled: boolean;
  webkitImageSmoothingEnabled: boolean;
  mozImageSmoothingEnabled: boolean;
  msImageSmoothingEnabled: boolean;
}

export default class Player extends LivingEntity {
  private static readonly DIRECTION_UP: Vector2 = new Vector2(0, -1);

  private static readonly DIRECTION_DOWN: Vector2 = new Vector2(0, 1);

  private static readonly DIRECTION_LEFT: Vector2 = new Vector2(-1, 0);

  private static readonly DIRECTION_RIGHT: Vector2 = new Vector2(1, 0);

  private readonly sourceFrameWidth: number = 100;

  private readonly sourceFrameHeight: number = 100;

  private readonly frameDuration: number = 0.1;

  private static readonly ANIMATION_IDLE_START: number = 0;

  private static readonly ANIMATION_IDLE_END: number = 5;

  private static readonly ANIMATION_WALK_START: number = 6;

  private static readonly ANIMATION_WALK_END: number = 13;

  private static readonly destinationWidth: number = 500;

  private static readonly destinationHeight: number = 500;

  private worldWidth: number;

  private worldHeight: number;

  // Collision box dimensions (much smaller than visual sprite)
  private static readonly collisionWidth: number = 80;

  private static readonly collisionHeight: number = 80;

  // Player State Properties
  private moveSpeed: number;

  private dashCooldown: number;

  private collectedRewards: Reward[];

  private move: Vector2;

  // Input State Properties
  private keyListener: KeyListener;

  private currentInput: string;

  private static readonly HITBOX_WIDTH: number = 48;

  private static readonly HITBOX_HEIGHT: number = 48;

  private answerSubmitted: boolean;

  // Sprite/Animation Properties
  private sprite: Sprite;

  private currentFrameX: number;

  private frameTimer: number;

  private isMoving: boolean;

  public constructor(
    position: Vector2,
    velocity: Vector2,
    worldSize: Vector2,
    maxHealth: number,
    moveSpeed: number,
    keyListener: KeyListener
  ) {
    super(position, velocity, Player.HITBOX_WIDTH, Player.HITBOX_HEIGHT, maxHealth);
    this.moveSpeed = moveSpeed;
    this.dashCooldown = 0;
    this.collectedRewards = [];
    this.move = new Vector2(0, 0);
    this.keyListener = keyListener;
    this.currentInput = '';
    this.answerSubmitted = false;
    this.worldWidth = worldSize.x;
    this.worldHeight = worldSize.y;

    // Load Sprite and Initialize Animation State
    const playerImage: HTMLImageElement = new Image();
    playerImage.src = 'src/Assets/player.png';

    this.sprite = new Sprite(
      0,
      0,
      this.sourceFrameWidth,
      this.sourceFrameHeight,
      playerImage
    );

    this.currentFrameX = Player.ANIMATION_IDLE_START;
    this.frameTimer = 0;
    this.isMoving = false;
  }

  /**
   * Updates the player based on input and manages animation state.
   * @param deltaTime - Time elapsed since last update in seconds
   */
  public override update(deltaTime: number): void {
    // 1. Movement Input Handling
    this.move.set(0, 0);

    if (this.keyListener.isKeyDown(KeyListener.KEY_W)) {
      this.move.addInPlace(Player.DIRECTION_UP);
    }
    if (this.keyListener.isKeyDown(KeyListener.KEY_S)) {
      this.move.addInPlace(Player.DIRECTION_DOWN);
    }
    if (this.keyListener.isKeyDown(KeyListener.KEY_A)) {
      this.move.addInPlace(Player.DIRECTION_LEFT);
    }
    if (this.keyListener.isKeyDown(KeyListener.KEY_D)) {
      this.move.addInPlace(Player.DIRECTION_RIGHT);
    }

    this.isMoving = this.move.x !== 0 || this.move.y !== 0;

    // Apply diagonal correction and speed
    if (this.isMoving) {
      this.move.normalizeInPlace();
      this.velocity.setFromScaled(this.move, this.moveSpeed);
    } else {
      this.velocity.set(0, 0);
    }

    // 2. Animation Logic
    this.frameTimer += deltaTime;

    if (this.frameTimer >= this.frameDuration) {
      this.frameTimer -= this.frameDuration;

      let startFrame: number;
      let endFrame: number;

      if (this.isMoving) {
        startFrame = Player.ANIMATION_WALK_START;
        endFrame = Player.ANIMATION_WALK_END;
      } else {
        startFrame = Player.ANIMATION_IDLE_START;
        endFrame = Player.ANIMATION_IDLE_END;
      }

      // If switching animation, snap to start frame
      if (this.currentFrameX < startFrame || this.currentFrameX > endFrame) {
        this.currentFrameX = startFrame;
      } else {
        // Advance frame
        this.currentFrameX += 1;

        // Loop back to start if end is reached
        if (this.currentFrameX > endFrame) {
          this.currentFrameX = startFrame;
        }
      }

      this.sprite.x = this.currentFrameX * this.sourceFrameWidth;
    }

    this.handleNumberInput();

    super.update(deltaTime);

    const halfWidth: number = Player.HITBOX_WIDTH / 2;
    const halfHeight: number = Player.HITBOX_HEIGHT / 2;

    this.position.x = Math.max(
      halfWidth,
      Math.min(this.position.x, this.worldWidth - halfWidth)
    );
    this.position.y = Math.max(
      halfHeight,
      Math.min(this.position.y, this.worldHeight - halfHeight)
    );
  }

  /**
   * Digit input, decimal points, backspace, and enter for math answers
   */
  private handleNumberInput(): void {
    const digitKeys: string[] = [
      KeyListener.KEY_0, KeyListener.KEY_1, KeyListener.KEY_2,
      KeyListener.KEY_3, KeyListener.KEY_4, KeyListener.KEY_5,
      KeyListener.KEY_6, KeyListener.KEY_7, KeyListener.KEY_8,
      KeyListener.KEY_9
    ];

    digitKeys.forEach((key: string, index: number): void => {
      if (this.keyListener.keyPressed(key)) {
        this.currentInput += index.toString();
      }
    });

    if (this.keyListener.keyPressed(KeyListener.KEY_PERIOD) && !this.currentInput.includes('.')) {
      this.currentInput += '.';
    }
    if (this.keyListener.keyPressed(KeyListener.KEY_COMMA) && !this.currentInput.includes('.')) {
      this.currentInput += '.';
    }

    if (this.keyListener.keyPressed(KeyListener.KEY_MINUS) && !this.currentInput.includes('-')) {
      if (this.currentInput.length === 0) {
        this.currentInput = '-';
      }
    }

    if (this.keyListener.keyPressed(KeyListener.KEY_BACKSPACE)) {
      this.currentInput = this.currentInput.slice(0, -1);
    }

    if (this.keyListener.keyPressed(KeyListener.KEY_ENTER)) {
      if (this.currentInput.length > 0) {
        const value: number = parseFloat(this.currentInput);
        if (!isNaN(value)) {
          this.castMathSolution(value);
          this.answerSubmitted = true;
        }
      }
    }
  }

  /**
   * Casts a math equation to solve
   * @param solutionValue - The solution value for the equation
   */
  public castMathSolution(solutionValue: number): void {
    console.log(this.constructor.name + ' submitted answer:', solutionValue);
  }

  /**
   * Renders the player (sprite and input text) to the canvas
   * @param ctx - The canvas rendering context
   */
  public override render(ctx: CanvasRenderingContext2D): void {
    const smoothCtx: CanvasContextWithSmoothing = ctx as CanvasContextWithSmoothing;

    smoothCtx.imageSmoothingEnabled = false;
    smoothCtx.webkitImageSmoothingEnabled = false;
    smoothCtx.mozImageSmoothingEnabled = false;
    smoothCtx.msImageSmoothingEnabled = false;

    // Draw the current sprite frame
    ctx.drawImage(
      this.sprite.image,
      this.sprite.x,
      this.sprite.y,
      this.sprite.width,
      this.sprite.height,

      Math.round(this.position.x - Player.destinationWidth / 2),
      Math.round(this.position.y - Player.destinationHeight / 2),

      Player.destinationWidth,
      Player.destinationHeight
    );

    // Render current input above the player
    if (this.currentInput.length > 0) {
      ctx.fillStyle = 'white';
      ctx.font = '32px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(
        this.currentInput,
        this.position.x,
        this.position.y - 60
      );
    }
  }

  public getCurrentInput(): string {
    return this.currentInput;
  }

  /**
   * Clears the current input string
   */
  public clearInput(): void {
    this.currentInput = '';
  }

  /**   * Checks if an answer has been submitted
   * @returns True if an answer was submitted, false otherwise
   */
  public wasAnswerSubmitted(): boolean {
    return this.answerSubmitted;
  }

  public resetAnswerSubmitted(): void {
    this.answerSubmitted = false;
  }

  public getPosition(): Vector2 {
    return this.position;
  }

  /**
   * Renders the player to the canvas
   * @param ctx - The canvas rendering context
   */
  // public override render(ctx: CanvasRenderingContext2D): void {
  //   // Change color based on current health (hearts)
  //   const hearts: number = this.getCurrentHealth();
  //   if (hearts <= 1) {
  //     ctx.fillStyle = 'red';
  //   } else if (hearts === 2) {
  //     ctx.fillStyle = 'orange';
  //   } else {
  //     ctx.fillStyle = 'blue';
  //   }

  //   ctx.fillRect(
  //     this.position.x - this.width / 2,
  //     this.position.y - this.height / 2,
  //     this.width,
  //     this.height
  //   );

  //   // Render current input above the player
  //   if (this.currentInput.length > 0) {
  //     ctx.fillStyle = this.isWrongAnswer ? 'red' : 'white';
  //     ctx.font = '24px Arial';
  //     ctx.textAlign = 'center';
  //     ctx.fillText(
  //       this.currentInput,
  //       this.position.x,
  //       this.position.y - this.height / 2 - 10
  //     );
  //   }
  // }
}
