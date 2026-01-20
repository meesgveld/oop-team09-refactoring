import Vector2 from '../Vector2.js';
import CanvasRenderer from '../CanvasRenderer.js';
import Player from './Player.js';

export default class Chest {
  private position: Vector2;

  private opened: boolean = false;

  private keyCollected: boolean = false;

  private closedImage: HTMLImageElement;

  private openedImage: HTMLImageElement;

  private keyImage: HTMLImageElement;

  private keyAnimationTimer: number = 0;

  private readonly keyAnimationDuration: number = 1000;

  private player: Player | null = null;

  public constructor(position: Vector2) {
    this.position = position;
    this.closedImage = CanvasRenderer.loadNewImage('assets/ChestClosed.png');
    this.openedImage = CanvasRenderer.loadNewImage('assets/ChestOpen.png');
    this.keyImage = CanvasRenderer.loadNewImage('assets/Key.png');
  }

  public isOpen(): boolean {
    return this.opened;
  }

  public update(delta: number, player: Player, canOpen: boolean = true): void {
    if (!this.opened) {
      // Only allow opening if canOpen is true (all enemies dead)
      if (!canOpen) {
        return;
      }

      const dx: number = Math.abs(player.getPosition().x - this.position.x);
      const dy: number = Math.abs(player.getPosition().y - this.position.y);

      if (dx <= 1.0 && dy <= 1.0) {
        this.opened = true;
        this.player = player;
      }
      return;
    }

    if (this.opened && !this.keyCollected) {
      this.keyAnimationTimer += delta;

      if (this.keyAnimationTimer >= this.keyAnimationDuration && this.player) {
        this.keyCollected = true;
        this.player.collectKey();
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D, tileSize: number): void {
    const size: number = tileSize * 2;
    ctx.drawImage(
      this.opened ? this.openedImage : this.closedImage,
      this.position.x * tileSize - tileSize / 2,
      this.position.y * tileSize - tileSize / 2,
      size,
      size
    );

    // Render key animation if chest is open but key not collected
    if (this.opened && !this.keyCollected) {
      const progress: number = this.keyAnimationTimer / this.keyAnimationDuration;
      const floatUp: number = progress * 30;
      const alpha: number = 1 - (progress * 0.3);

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
  }
}
