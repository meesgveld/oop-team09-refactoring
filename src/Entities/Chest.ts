import Vector2 from '../Vector2.js';
import CanvasRenderer from '../CanvasRenderer.js';
import Player from './Player.js';
import Key from './Key.js';

export default class Chest {
  private position: Vector2;

  private opened: boolean = false;

  private closedImage: HTMLImageElement;

  private openedImage: HTMLImageElement;

  private spawnedKey: Key | null = null;

  public constructor(position: Vector2) {
    this.position = position;
    this.closedImage = CanvasRenderer.loadNewImage('assets/ChestClosed.png');
    this.openedImage = CanvasRenderer.loadNewImage('assets/ChestOpen.png');
  }

  /** Checks if the chest can be opened by the player.
   * @param player The player interacting with the chest.
   */
  public checkOpen(player: Player): void {
    if (this.opened) {
      return;
    }

    if (player.getPosition() == (this.position)) {
      this.opened = true;
    }
  }

  /** Checks if the chest is open.
   * @returns True if the chest is open, false otherwise.
   */
  public isOpen(): boolean {
    return this.opened;
  }

  /**
   * Updates the chest's state and checks for interactions with the player.
   * @param player The player interacting with the chest.
   * @returns The key spawned by the chest, if it was opened.
   */
  public update(player: Player): Key | null {
    if (this.opened) {
      return this.spawnedKey;
    }

    const dx: number = Math.abs(player.getPosition().x - this.position.x);
    const dy: number = Math.abs(player.getPosition().y - this.position.y);

    if (dx <= 1.0 && dy <= 1.0) {
      this.opened = true;
      this.spawnedKey = new Key(new Vector2(this.position.x, this.position.y), player);
    }
    return this.spawnedKey;
  }

  /**
   * Renders the chest on the given canvas context.
   * @param ctx The canvas rendering context.
   * @param tileSize The size of each tile in the game world.
   */
  public render(ctx: CanvasRenderingContext2D, tileSize: number): void {
    const size: number = tileSize * 2; // Make chest bigger
    ctx.drawImage(this.opened ? this.openedImage : this.closedImage,
      this.position.x * tileSize - tileSize / 2, this.position.y * tileSize - tileSize / 2, size, size);
  }
}
