import Vector2 from '../Vector2.js';
import CanvasRenderer from '../CanvasRenderer.js';
import Player from './Player.js';

export default class Key {
  private position: Vector2;

  private collected: boolean = false;

  private animationTimer: number = 0;

  private readonly animationDuration: number = 1000; // 1 second animation

  private keyImage: HTMLImageElement;

  private player: Player;

  public constructor(position: Vector2, player: Player) {
    this.position = position;
    this.player = player;
    this.keyImage = CanvasRenderer.loadNewImage('assets/Key.png');
  }

  /** Update the key animation.
   * @param delta The time elapsed since the last update.
   */
  public update(delta: number): void {
    if (this.collected) {
      return;
    }

    this.animationTimer += delta;

    // After animation completes, collect the key
    if (this.animationTimer >= this.animationDuration) {
      this.collected = true;
      this.player.collectKey();
    }
  }

  /** Render the key in the game world with float-up animation.
   * @param ctx The canvas rendering context.
   * @param tileSize The size of each tile in the game world.
   */
  public renderWorld(ctx: CanvasRenderingContext2D, tileSize: number): void {
    if (this.collected) {
      return;
    }

    // Float up animation
    const progress: number = this.animationTimer / this.animationDuration;
    const floatUp: number = progress * 30; // Float up 30 pixels
    const alpha: number = 1 - (progress * 0.3); // Fade slightly
    const size: number = tileSize * 2; // Make key bigger

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(
      this.keyImage,
      this.position.x * tileSize - tileSize / 2,
      this.position.y * tileSize - floatUp - tileSize / 2,
      size,
      size
    );
    ctx.restore();
  }

  /** Check if the key has been collected.
   * @returns True if the key has been collected, false otherwise.
   */
  public isCollected(): boolean {
    return this.collected;
  }
}
