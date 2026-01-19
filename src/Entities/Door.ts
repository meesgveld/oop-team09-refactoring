import Vector2 from '../Vector2.js';
import Player from './Player.js';

export default class Door {
  private position: Vector2;

  private playerEntered: boolean = false;

  public constructor(position: Vector2) {
    this.position = position;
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
}
