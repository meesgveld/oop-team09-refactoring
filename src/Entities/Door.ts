import Vector2 from '../Vector2.js';
import Player from './Player.js';

export default class Door {
  private position: Vector2;

  private playerEntered: boolean = false;

  public constructor(position: Vector2) {
    this.position = position;
  }

  /**
   * Updates the door state based on the player's position and key status.
   * @param player The player to check for entry and key possession.
   */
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

  /**
   * Returns whether the player has entered the door.
   * @returns True if the player has entered the door, otherwise false.
   */
  public hasPlayerEntered(): boolean {
    return this.playerEntered;
  }
}
