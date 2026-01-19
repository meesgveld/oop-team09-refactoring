import Vector2 from '../Vector2.js';
import CanvasRenderer from '../CanvasRenderer.js';
import Player from './Player.js';

export default class Door {
  private position: Vector2;

  private doorImage: HTMLImageElement;

  private playerEntered: boolean = false;

  public constructor(position: Vector2) {
    this.position = position;
    // Using a simple colored rectangle for now - can add door asset later
    this.doorImage = CanvasRenderer.loadNewImage('assets/ChestOpen.png'); // placeholder
  }

  public update(player: Player): void {
    if (this.playerEntered) {
      return;
    }

    // Only allow entry if player has the key
    if (!player.hasCollectedKey()) {
      return;
    }

    const dx: number = Math.abs(player.getPosition().x - this.position.x);
    const dy: number = Math.abs(player.getPosition().y - this.position.y);

    if (dx <= 1.0 && dy <= 1.0) {
      this.playerEntered = true;
    }
  }

  public hasPlayerEntered(): boolean {
    return this.playerEntered;
  }

  public render(ctx: CanvasRenderingContext2D, tileSize: number, hasKey: boolean): void {
    const size: number = tileSize * 2;
    const x: number = this.position.x * tileSize - tileSize / 2;
    const y: number = this.position.y * tileSize - tileSize / 2;

    // Draw door - green if unlocked (has key), red if locked
    ctx.fillStyle = hasKey ? '#00AA00' : '#AA0000';
    ctx.fillRect(x, y, size, size);

    // Door frame
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, size, size);

    // Label
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '10px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(hasKey ? 'ENTER' : 'LOCKED', x + size / 2, y + size / 2 + 4);
  }
}
