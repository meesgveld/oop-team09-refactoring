import LivingEntity from './LivingEntity.js';
import Vector2 from '../Vector2.js';
import KeyListener from '../KeyListener.js';


// TODO: Import Reward type when created
type Reward = unknown;

export default class Player extends LivingEntity {
  private moveSpeed: number;

  private dashCooldown: number;

  private collectedRewards: Reward[];

  private move: Vector2;

  private keyListener: KeyListener;

  private currentInput: string;

  private static readonly HITBOX_WIDTH: number = 48;

  private static readonly HITBOX_HEIGHT: number = 48;

  public constructor(
    position: Vector2,
    velocity: Vector2,
    quaternion: number,
    maxHealth: number,
    moveSpeed: number,
    keyListener: KeyListener
  ) {
    super(position, velocity, quaternion, Player.HITBOX_WIDTH, Player.HITBOX_HEIGHT, maxHealth);
    this.moveSpeed = moveSpeed;
    this.dashCooldown = 0;
    this.collectedRewards = [];
    this.move = new Vector2(0, 0);
    this.keyListener = keyListener;
    this.currentInput = '';
  }

  /**
   * Updates the player based on input
   * @param deltaTime - Time elapsed since last update in seconds
   */
  public override update(deltaTime: number): void {
    // Reset movement
    this.move = new Vector2(0, 0);

    // WASD input handling
    if (this.keyListener.isKeyDown(KeyListener.KEY_W)) {
      this.move = this.move.add(new Vector2(0, -1));
    }
    if (this.keyListener.isKeyDown(KeyListener.KEY_S)) {
      this.move = this.move.add(new Vector2(0, 1));
    }
    if (this.keyListener.isKeyDown(KeyListener.KEY_A)) {
      this.move = this.move.add(new Vector2(-1, 0));
    }
    if (this.keyListener.isKeyDown(KeyListener.KEY_D)) {
      this.move = this.move.add(new Vector2(1, 0));
    }

    // diagonal movement and apply speed
    const moveLength: number = Math.sqrt(this.move.x * this.move.x + this.move.y * this.move.y);
    if (moveLength > 0) {
      this.velocity = new Vector2(
        (this.move.x / moveLength) * this.moveSpeed,
        (this.move.y / moveLength) * this.moveSpeed
      );
    } else {
      this.velocity = new Vector2(0, 0);
    }

    // Handle number input for math answers
    this.handleNumberInput();

    // update to apply velocity to position
    super.update(deltaTime);
  }

  /**
   * Digit input, decimal points, backspace, and enter for math answers
   */
  private handleNumberInput(): void {
    // Handle digit keys 0-9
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

    // Decimal point (period or comma key)
    // Check if decimal doesn't already exist
    if (this.keyListener.keyPressed('Period') && !this.currentInput.includes('.')) {
      this.currentInput += '.';
    }
    if (this.keyListener.keyPressed('Comma') && !this.currentInput.includes('.')) {
      this.currentInput += '.';
    }

    // Handle backspace
    if (this.keyListener.keyPressed('Backspace')) {
      this.currentInput = this.currentInput.slice(0, -1);
    }

    // Enter - submit the answer
    if (this.keyListener.keyPressed(KeyListener.KEY_ENTER)) {
      if (this.currentInput.length > 0) {
        const value: number = parseFloat(this.currentInput);
        if (!isNaN(value)) {
          this.castMathSolution(value);
          this.currentInput = ''; // Clear input after entering
        }
      }
    }
  }

  /**
   * Casts a math equation to solve
   * @param solutionValue - The solution value for the equation
   */
  public castMathSolution(solutionValue: number): void {
    void this;
    void solutionValue;
  }

  /**
   * Performs a dash move
   */
  public static dash(): void {
    // TODO: Implement dash functionality
    // This method should handle dash cooldown and movement
  }
  
  /**
   * Renders the player to the canvas
   * @param ctx - The canvas rendering context
   */
  public override render(ctx: CanvasRenderingContext2D): void {
    // Change color based on health percentage
    const healthPercentage: number = this.getHealthPercentage();
    if (healthPercentage < 30) {
      ctx.fillStyle = 'red';
    } else if (healthPercentage < 60) {
      ctx.fillStyle = 'orange';
    } else {
      ctx.fillStyle = 'blue';
    }
    
    ctx.fillRect(
      this.position.x - this.width / 2,
      this.position.y - this.height / 2,
      this.width,
      this.height
    );

    // Render current input above the player
    if (this.currentInput.length > 0) {
      ctx.fillStyle = 'black';
      ctx.font = '24px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(
        this.currentInput,
        this.position.x,
        this.position.y - this.height / 2 - 10
      );
    }
  }
}
