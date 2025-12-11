import LivingEntity from './LivingEntity.js';
import Vector2 from '../Vector2.js';
import KeyListener from '../KeyListener.js';


// TODO: Import Reward type when created
type Reward = unknown;

export default class Player extends LivingEntity {
  private static readonly DIRECTION_UP: Vector2 = new Vector2(0, -1);

  private static readonly DIRECTION_DOWN: Vector2 = new Vector2(0, 1);

  private static readonly DIRECTION_LEFT: Vector2 = new Vector2(-1, 0);

  private static readonly DIRECTION_RIGHT: Vector2 = new Vector2(1, 0);

  private moveSpeed: number;

  private dashCooldown: number;

  private collectedRewards: Reward[];

  private move: Vector2;

  private keyListener: KeyListener;

  private currentInput: string;

  private answerSubmitted: boolean;

  private isWrongAnswer: boolean;

  private wrongAnswerTimer: number;

  public constructor(
    position: Vector2,
    velocity: Vector2,
    maxHealth: number,
    moveSpeed: number,
    keyListener: KeyListener
  ) {
    super(position, velocity, 64, 64, maxHealth);
    this.moveSpeed = moveSpeed;
    this.dashCooldown = 0;
    this.collectedRewards = [];
    this.move = new Vector2(0, 0);
    this.keyListener = keyListener;
    this.currentInput = '';
    this.answerSubmitted = false;
    this.isWrongAnswer = false;
    this.wrongAnswerTimer = 0;
  }

  /**
   * Updates the player based on input
   * @param deltaTime - Time elapsed since last update in seconds
   */
  public override update(deltaTime: number): void {
    // Handle wrong answer timer
    if (this.isWrongAnswer && this.wrongAnswerTimer > 0) {
      this.wrongAnswerTimer -= deltaTime;
      if (this.wrongAnswerTimer <= 0) {
        this.currentInput = '';
        this.isWrongAnswer = false;
      }
    }

    // Reset movement without creating new object
    this.move.set(0, 0);

    // WASD input handling - accumulate directly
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

    // diagonal movement and apply speed
    if (this.move.x !== 0 || this.move.y !== 0) {
      this.move.normalizeInPlace();
      this.velocity.setFromScaled(this.move, this.moveSpeed);
    } else {
      this.velocity.set(0, 0);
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
    // Don't accept input while showing wrong answer
    if (this.isWrongAnswer) {
      return;
    }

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

    // Minus sign (only at the beginning)
    if (this.keyListener.keyPressed(KeyListener.KEY_MINUS) && this.currentInput.length === 0) {
      this.currentInput = '-';
    }

    // Decimal point (period or comma key)
    // Check if decimal doesn't already exist
    if (this.keyListener.keyPressed(KeyListener.KEY_PERIOD) && !this.currentInput.includes('.')) {
      this.currentInput += '.';
    }
    if (this.keyListener.keyPressed(KeyListener.KEY_COMMA) && !this.currentInput.includes('.')) {
      this.currentInput += '.';
    }

    // Handle backspace
    if (this.keyListener.keyPressed(KeyListener.KEY_BACKSPACE)) {
      this.currentInput = this.currentInput.slice(0, -1);
    }

    // Enter - submit the answer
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
    // This method is called when player submits an answer
    // The Level class will handle checking against enemies
    void this;
    console.log('Player submitted answer:', solutionValue);
  }

  /**
   * Gets the current input string
   * @returns the current input
   */
  public getCurrentInput(): string {
    return this.currentInput;
  }

  /**
   * Clears the current input
   */
  public clearInput(): void {
    this.currentInput = '';
  }

  /**
   * Checks if an answer was submitted this frame
   * @returns true if answer was submitted
   */
  public wasAnswerSubmitted(): boolean {
    return this.answerSubmitted;
  }

  /**
   * Resets the answer submitted flag
   */
  public resetAnswerSubmitted(): void {
    this.answerSubmitted = false;
  }

  /**
   * Marks the current input as wrong and starts a timer to clear it
   */
  public markAnswerAsWrong(): void {
    this.isWrongAnswer = true;
    this.wrongAnswerTimer = 0.5; // Show red text for 0.5 seconds
  }

  /**
   * Gets the player's current position
   * @returns the position vector
   */
  public getPosition(): Vector2 {
    return this.position;
  }

  /**
   * Renders the player to the canvas
   * @param ctx - The canvas rendering context
   */
  public override render(ctx: CanvasRenderingContext2D): void {
    // Change color based on current health (hearts)
    const hearts: number = this.getCurrentHealth();
    if (hearts <= 1) {
      ctx.fillStyle = 'red';
    } else if (hearts === 2) {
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
      ctx.fillStyle = this.isWrongAnswer ? 'red' : 'black';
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
