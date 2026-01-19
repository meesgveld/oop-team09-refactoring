import Vector2 from '../Vector2.js';
import CanvasRenderer from '../CanvasRenderer.js';
import Player from './Player.js';

export default class Key {
  private position: Vector2;

  private collected: boolean = false;

  private floatTimer: number = 0;

  private keyImage: HTMLImageElement;

  private outlineImage: HTMLImageElement;

  public constructor(position: Vector2) {
    this.position = position;

    this.keyImage = CanvasRenderer.loadNewImage('assets/Key.png');
    this.outlineImage = CanvasRenderer.loadNewImage('assets/KeyOutline.png');
  }

  /** Update the key's position or state.
   * @param delta The time elapsed since the last update.
   */
  public update(delta: number, player: Player): void {
    if (this.collected) {
      return;
    }

    this.floatTimer += delta;
    this.pickUp(player);
  }

  /** Pick up the key.
   * @param player The player attempting to pick up the key.
   */
  public pickUp(player: Player): void {
    if (this.collected) {
      return;
    }

    const dx: number = Math.abs(player.getPosition().x - this.position.x);
    const dy: number = Math.abs(player.getPosition().y - this.position.y);

    if (dx <= 0.5 && dy <= 0.5) {
      this.collected = true;
      player.collectKey();
    }
  }

  /** Render the key in the game world.
   * @param ctx The canvas rendering context.
   * @param tileSize The size of each tile in the game world.
   */
  public renderWorld(ctx: CanvasRenderingContext2D, tileSize: number): void {
    if (this.collected) {
      return;
    }

    const bob: number = Math.sin(this.floatTimer * 4) * 3;

    ctx.drawImage(
      this.keyImage,
      this.position.x * tileSize,
      this.position.y * tileSize + bob,
      tileSize,
      tileSize
    );
  }

  /**
   * Render the key's outline in the game world.
   * @param ctx The canvas rendering context.
   * @param canvasWidth The width of the canvas.
   * @param canvasHeight The height of the canvas.
   * @param hasKey Whether the player has the key.
   */
  public renderOutline(ctx: CanvasRenderingContext2D,
    canvasWidth: number, canvasHeight: number, hasKey: boolean): void {
    const size: number = 32;
    const x: number = canvasWidth - size - 16;
    const y: number = canvasHeight - size - 16;

    if (this.collected) {
      return;
    }

    ctx.drawImage(
      hasKey ? this.outlineImage : this.keyImage,
      x,
      y,
      size,
      size
    );
  }

  /** Check if the key has been collected.
   * @returns True if the key has been collected, false otherwise.
   */
  public isCollected(): boolean {
    return this.collected;
  }
}
