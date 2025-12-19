
import Vector2 from '../Vector2.js';
import Player from './Player.js';
import KeyListener from '../KeyListener.js';
import Blob from './Blob.js';

export default class Spawner {
  // Spawner interval in seconds
  private spawnInterval: number;

  // remaining number of enemies to spawn
  private remainingEnemySpawns: number;

  // minimum distance from player to spawn enemies
  private minSpawnDistance: number;

  // maximum distance from player to spawn enemies
  private maxSpawnDistance: number;

  // where the player spawns
  private playerSpawnPosition: Vector2;

  // KeyListener for player input
  private keyListener: KeyListener;

  // track if player has been spawned
  private playerSpawned: boolean;

  private worldSize: Vector2;

  public constructor(
    spawnInterval: number,
    remainingEnemySpawns: number,
    keyListener: KeyListener,
    playerSpawnPosition: Vector2,
    worldSize: Vector2,
    minSpawnDistance: number = 200,
    maxSpawnDistance: number = 400
  ) {
    this.spawnInterval = spawnInterval;
    this.remainingEnemySpawns = remainingEnemySpawns;
    this.keyListener = keyListener;
    this.playerSpawnPosition = playerSpawnPosition;
    this.worldSize = worldSize;
    this.minSpawnDistance = minSpawnDistance;
    this.maxSpawnDistance = maxSpawnDistance;
    this.playerSpawned = false;
  }

  /**
   * Spawns a player at the player spawn position
   * @returns the newly created Player, or null if already spawned
   */
  public spawnPlayer(): Player | null {
    if (this.playerSpawned) {
      return null;
    }

    const velocity: Vector2 = new Vector2(0, 0);
    const maxHealth: number = 3;
    const moveSpeed: number = 150;

    const player: Player = new Player(
      new Vector2(this.playerSpawnPosition.x, this.playerSpawnPosition.y),
      velocity,
      this.worldSize,
      maxHealth,
      moveSpeed,
      this.keyListener
    );

    this.playerSpawned = true;
    return player;
  }

  /**
   * Spawns a blob enemy at a random position at a distance from the player
   * @param player - The player to spawn enemies around
   * @returns the newly created Blob, or null if no spawns remaining
   */
  public spawnBlob(player: Player): Blob | null {
    if (this.remainingEnemySpawns <= 0) {
      return null;
    }

    const spawnPosition: Vector2 = this.getRandomSpawnPosition(player.getPosition());
    const blob: Blob = new Blob(spawnPosition);

    this.remainingEnemySpawns -= 1;
    return blob;
  }

  /**
   * Calculates a random spawn position at a distance from the player
   * @param playerPosition - The current position of the player
   * @returns a random spawn position
   */
  private getRandomSpawnPosition(playerPosition: Vector2): Vector2 {
    // Generate random angle (0 to 2π)
    const angle: number = Math.random() * 2 * Math.PI;

    // Generate random distance between min and max spawn distance
    const distance: number =
    this.minSpawnDistance +
    Math.random() *
    (this.maxSpawnDistance - this.minSpawnDistance);

    // Calculate spawn position using polar coordinates
    const spawnX: number = playerPosition.x + Math.cos(angle) * distance;
    const spawnY: number = playerPosition.y + Math.sin(angle) * distance;

    return new Vector2(spawnX, spawnY);
  }

  /**
   * Gets the number of remaining enemy spawns
   * @returns the number of enemies left to spawn
   */
  public getRemainingSpawns(): number {
    return this.remainingEnemySpawns;
  }
}
