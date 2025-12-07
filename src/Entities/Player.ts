import LivingEntity from './LivingEntity.js';
import Vector2 from '../Vector2.js';
import KeyListener from '../KeyListener.js';


export default class Player extends LivingEntity {
  private moveSpeed: number;

  private dashCooldown: number;

  private collectedRewards: unknown[];

  private move: Vector2;

  private keyListener: KeyListener;

  public constructor(
    position: Vector2,
    velocity: Vector2,
    quaternion: number,
    maxHealth: number,
    moveSpeed: number,
    keyListener: KeyListener
  ) {
    super(position, velocity, quaternion, 64, 64, maxHealth);
    this.moveSpeed = moveSpeed;
    this.dashCooldown = 0;
    this.collectedRewards = [];
    this.move = new Vector2(0, 0);
    this.keyListener = keyListener;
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

    // update to apply velocity to position
    super.update(deltaTime);
  }

  /**
   * Casts a math equation to solve
   * @param solutionValue - The solution value for the equation
   */
  public castMathSolution(solutionValue: number): void {
    // TODO: Implementation of casting a math solution
    console.log(`Casting solution: ${solutionValue}`);
  }
  
  /**
   * Renders the player to the canvas
   * @param ctx - The canvas rendering context
   */
  public override render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = 'blue';
    ctx.fillRect(
      this.position.x - this.width / 2,
      this.position.y - this.height / 2,
      this.width,
      this.height
    );
  }
}
