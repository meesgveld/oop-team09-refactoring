import LivingEntity from './LivingEntity.js';
import Vector2 from '../Vector2.js';
import KeyListener from '../KeyListener.js';
import Sprite from '../Sprite.js';
import Grid from '../Grid.js';
import CanvasRenderer from '../CanvasRenderer.js';
import InputMode from '../InputMode.js';

export default class Player extends LivingEntity {
  private grid: Grid;

  private moveSpeed: number;

  private readonly sourceFrameWidth: number = 100;

  private readonly zoomSize: number = 64;

  private readonly frameDuration: number = 0.1;

  private frameTimer: number = 0;

  private hasKey: boolean = false;

  // Input State Properties
  private keyListener: KeyListener;

  private currentInput: string = '';

  private answerSubmitted: boolean = false;

  private sprite: Sprite;

  private facingRight: boolean = true;

  private immunityTimer: number = 0;

  private readonly immunityDuration: number = 1500; // 1.5 seconds of immunity after taking damage

  private readonly blinkDuration: number = 1200; // Stop blinking 300ms before immunity ends

  private static readonly HITBOX_WIDTH: number = 16;

  private static readonly HITBOX_HEIGHT: number = 16;

  private currentAction: 'idle' | 'walk' | 'attack' | 'hurt' | 'death' | 'heal' | 'shield' | 'time' = 'idle';

  private readonly renderScale: number = 1.0;

  // Collision hitbox radius (in tiles)
  private readonly collisionRadius: number = 0.3;

  // Track if player is moving for animation
  private isMoving: boolean = false;

  public constructor(
    grid: Grid,
    position: Vector2,
    velocity: Vector2,
    maxHealth: number,
    moveSpeed: number,
    keyListener: KeyListener,
  ) {
    super(position, velocity, 16, 16, maxHealth);

    this.grid = grid;
    this.moveSpeed = moveSpeed;
    this.keyListener = keyListener;

    this.sprite = new Sprite(
      0, 0,
      this.sourceFrameWidth, 100,
      CanvasRenderer.loadNewImage('assets/player/Mage-Sheet.png'),
    );
  }

  /**
   * Updates the player's state, including movement, animation, and input handling.
   * @param deltaTime - The time elapsed since the last update in milliseconds.
   */
  public update(deltaTime: number): void {
    // Update immunity timer
    if (this.immunityTimer > 0) {
      this.immunityTimer -= deltaTime;
    }

    if (this.currentAction === 'death') {
      this.playAnimation(deltaTime, 30, 34, false);
      return;
    }

    // Handle smooth movement (always, not just when idle)
    this.handleSmoothMovement(deltaTime);

    // Animation priority
    if (this.currentAction === 'attack') {
      if (this.playAnimation(deltaTime * 2, 14, 25, false)) {
        this.currentAction = 'idle';
      }
    } else if (this.currentAction === 'hurt') {
      if (this.playAnimation(deltaTime, 26, 29, false)) {
        this.currentAction = 'idle';
      }
    } else if (this.currentAction === 'heal') {
      if (this.playAnimation(deltaTime, 35, 47, false)) {
        this.currentAction = 'idle';
      }
    } else if (this.currentAction === 'shield') {
      if (this.playAnimation(deltaTime, 48, 60, false)) {
        this.currentAction = 'idle';
      }
    } else if (this.currentAction === 'time') {
      if (this.playAnimation(deltaTime, 61, 73, false)) {
        this.currentAction = 'idle';
      }
    } else if (this.isMoving) {
      this.currentAction = 'walk';
      this.playAnimation(deltaTime, 6, 13, true);
    } else {
      this.currentAction = 'idle';
      this.playAnimation(deltaTime, 0, 5, true);
    }

    this.handleNumberInput();
  }

  /**
   * Handles smooth continuous movement with wall collision.
   */
  private handleSmoothMovement(deltaTime: number): void {
    let dx: number = 0;
    let dy: number = 0;

    // Get input direction (WASD and Arrow Keys)
    if (
      this.keyListener.isKeyDown(KeyListener.KEY_W) ||
      this.keyListener.isKeyDown(KeyListener.KEY_UP)
    ) {
      dy = -1;
    }
    if (
      this.keyListener.isKeyDown(KeyListener.KEY_S) ||
      this.keyListener.isKeyDown(KeyListener.KEY_DOWN)
    ) {
      dy = 1;
    }
    if (
      this.keyListener.isKeyDown(KeyListener.KEY_A) ||
      this.keyListener.isKeyDown(KeyListener.KEY_LEFT)
    ) {
      dx = -1;
      this.facingRight = false;
    }
    if (
      this.keyListener.isKeyDown(KeyListener.KEY_D) ||
      this.keyListener.isKeyDown(KeyListener.KEY_RIGHT)
    ) {
      dx = 1;
      this.facingRight = true;
    }

    // Normalize diagonal movement
    if (dx !== 0 && dy !== 0) {
      const length: number = Math.sqrt(dx * dx + dy * dy);
      dx /= length;
      dy /= length;
    }

    this.isMoving = dx !== 0 || dy !== 0;

    if (!this.isMoving) {
      return;
    }

    const speed: number = (this.moveSpeed / 1000) * deltaTime;
    const moveX: number = dx * speed;
    const moveY: number = dy * speed;

    // Try X movement first (axis-separated collision)
    const newX: number = this.position.x + moveX;
    if (!this.checkCollisionAt(newX, this.position.y)) {
      this.position.x = newX;
    }

    // Then try Y movement
    const newY: number = this.position.y + moveY;
    if (!this.checkCollisionAt(this.position.x, newY)) {
      this.position.y = newY;
    }

    // Keep destination in sync for compatibility
    this.destinationPosition.set(this.position.x, this.position.y);
  }

  /**
   * Checks if the player would collide with walls at the given position.
   * Uses corner-based collision checking.
   * @param x - The x position to check for collision.
   * @param y - The y position to check for collision.
   * @returns True if a collision would occur, false otherwise.
   */
  private checkCollisionAt(x: number, y: number): boolean {
    const r: number = this.collisionRadius;

    // Check all four corners of the hitbox
    const corners: Array<{ x: number; y: number }> = [
      { x: x - r, y: y - r }, // top-left
      { x: x + r, y: y - r }, // top-right
      { x: x - r, y: y + r }, // bottom-left
      { x: x + r, y: y + r }, // bottom-right
    ];

    for (const corner of corners) {
      const tileX: number = Math.floor(corner.x);
      const tileY: number = Math.floor(corner.y);
      if (this.grid.getCollision(tileX, tileY)) {
        return true;
      }
    }

    return false;
  }

  private playAnimation(
    deltaTime: number,
    startFrame: number,
    endFrame: number,
    loop: boolean,
  ): boolean {
    this.frameTimer += (deltaTime / 1000);
    let currentIdx: number = Math.floor(this.sprite.x / this.sourceFrameWidth);

    if (currentIdx < startFrame || currentIdx > endFrame) {
      currentIdx = startFrame;
      this.sprite.x = currentIdx * this.sourceFrameWidth;
    }

    if (this.frameTimer >= this.frameDuration) {
      this.frameTimer = 0;
      if (currentIdx < endFrame) {
        currentIdx += 1;
        this.sprite.x = currentIdx * this.sourceFrameWidth;
      } else if (loop) {
        currentIdx = startFrame;
        this.sprite.x = currentIdx * this.sourceFrameWidth;
      } else {
        return true;
      }
    }
    return false;
  }

  private handleNumberInput(): void {
    // In drawing mode, skip all keyboard input for digits/enter/backspace
    // Digits come from DrawingCanvas, auto-submit checks in Level, backspace via UI button
    if (InputMode.isDrawing()) {
      return;
    }

    // Keyboard mode: handle digit keys
    const digitKeys: string[] = [
      KeyListener.KEY_0, KeyListener.KEY_1, KeyListener.KEY_2,
      KeyListener.KEY_3, KeyListener.KEY_4, KeyListener.KEY_5,
      KeyListener.KEY_6, KeyListener.KEY_7, KeyListener.KEY_8, KeyListener.KEY_9,
    ];

    digitKeys.forEach((key: string, index: number): void => {
      if (this.keyListener.keyPressed(key)) {
        this.currentInput += index.toString();
      }
    });

    if (this.keyListener.keyPressed(KeyListener.KEY_BACKSPACE)) {
      this.currentInput = this.currentInput.slice(0, -1);
    }
    if (this.keyListener.keyPressed(KeyListener.KEY_ENTER) && this.currentInput.length > 0) {
      this.answerSubmitted = true;
      this.triggerAttack();
    }
  }

  /**
   * Renders the player sprite and input text on the canvas.
   * @param ctx - The canvas rendering context.
   */
  public override render(ctx: CanvasRenderingContext2D): void {
    // Skip rendering every other frame when immune (flicker effect)
    // Stop blinking 300ms before immunity ends so player has a grace period
    const blinkThreshold: number = this.immunityDuration - this.blinkDuration;
    if (this.immunityTimer > blinkThreshold && Math.floor(this.immunityTimer / 100) % 2 === 0) {
      return;
    }

    const tileSize: number = this.grid.getTileSize();
    const drawSize: number = Math.floor(this.zoomSize * this.renderScale);

    const padding: number = (this.sourceFrameWidth - this.zoomSize) / 2;

    const drawX: number = Math.floor(
      (this.position.x * tileSize) + (tileSize / 2) - (drawSize / 2)
    );
    const drawY: number = Math.floor(
      (this.position.y * tileSize) + (tileSize / 2) - (drawSize / 2)
    );

    const sourceX: number = Math.floor(this.sprite.x) + padding;
    const sourceY: number = padding;

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    if (!this.facingRight) {
      const centerX: number = drawX + (drawSize / 2);
      const centerY: number = drawY + (drawSize / 2);
      ctx.translate(Math.floor(centerX), Math.floor(centerY));
      ctx.scale(-1, 1);
      ctx.drawImage(
        this.sprite.image,
        sourceX, sourceY,
        this.zoomSize, this.zoomSize,
        Math.floor(-drawSize / 2), Math.floor(-drawSize / 2),
        drawSize, drawSize,
      );
    } else {
      ctx.drawImage(
        this.sprite.image,
        sourceX, sourceY,
        this.zoomSize, this.zoomSize,
        drawX, drawY,
        drawSize, drawSize,
      );
    }

    ctx.restore();

    if (this.currentInput.length > 0) {
      ctx.fillStyle = 'white';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(this.currentInput, drawX + drawSize / 2, drawY - 5);
    }
  }

  /**
   * Triggers the attack animation for the player.
   */
  public triggerAttack(): void {
    this.currentAction = 'attack';
    this.frameTimer = 0;
  }

  /**
   * Triggers the hurt animation for the player.
   */
  public triggerHurt(): void {
    this.currentAction = 'hurt';
    this.frameTimer = 0;
  }

  /**
   * Triggers the heal animation for the player.
   */
  public triggerHeal(): void {
    this.currentAction = 'heal';
    this.frameTimer = 0;
  }

  /**
   * Triggers the shield animation for the player.
   */
  public triggerShield(): void {
    this.currentAction = 'shield';
    this.frameTimer = 0;
  }

  /**
   * Triggers the time manipulation animation for the player.
   */
  public triggerTime(): void {
    this.currentAction = 'time';
    this.frameTimer = 0;
  }

  /**
   * Checks if the player is currently immune to damage
   * @returns true if player has immunity frames active
   */
  public isImmune(): boolean {
    return this.immunityTimer > 0;
  }

  /**
   * Grants immunity frames to the player
   */
  public grantImmunity(): void {
    this.immunityTimer = this.immunityDuration;
  }

  public override getPosition(): Vector2 {
    return this.position;
  }

  /**
   * Marks the player as having collected a key.
   */
  public collectKey(): void {
    this.hasKey = true;
  }

  /**
   * Checks if the player has collected a key.
   * @returns True if the player has collected a key, false otherwise.
   */
  public hasCollectedKey(): boolean {
    return this.hasKey;
  }

  /**
   * Applies knockback to the player in a given direction with a specified force.
   * @param direction - The direction vector of the knockback.
   * @param force - The magnitude of the knockback (default is 2.5).
   */
  public applyKnockback(direction: Vector2, force: number = 2.5): void {
    const knockbackX: number = this.position.x + direction.x * force;
    const knockbackY: number = this.position.y + direction.y * force;

    // Use smooth collision check for knockback too
    if (!this.checkCollisionAt(knockbackX, knockbackY)) {
      this.position.set(knockbackX, knockbackY);
      this.destinationPosition.set(knockbackX, knockbackY);
    }
  }

  /**
   * Plays the hurt animation for the player if not currently in the death state.
   */
  public playHurtAnimation(): void {
    if (this.currentAction !== 'death') {
      this.currentAction = 'hurt';
      this.sprite.x = 26 * this.sourceFrameWidth;
      this.frameTimer = 0;
    }
  }

  public getCurrentInput(): string {
    return this.currentInput;
  }

  /**
   * Clears the current input string.
   */
  public clearInput(): void {
    this.currentInput = '';
  }

  /**
   * Appends a digit to the current input (used by DrawingCanvas)
   * @param digit - The digit to append
   */
  public appendDigit(digit: string): void {
    this.currentInput += digit;
  }

  /**
   * Deletes the last digit from the current input (used by backspace button)
   */
  public deleteLastDigit(): void {
    this.currentInput = this.currentInput.slice(0, -1);
  }

  /**
   * Submits the current answer (used when in drawing mode)
   */
  public submitAnswer(): void {
    if (this.currentInput.length > 0) {
      this.answerSubmitted = true;
      this.triggerAttack();
    }
  }

  /**
   * Checks if the answer was submitted.
   * @returns True if the answer was submitted, false otherwise.
   */
  public wasAnswerSubmitted(): boolean {
    return this.answerSubmitted;
  }

  public resetAnswerSubmitted(): void {
    this.answerSubmitted = false;
  }
}
