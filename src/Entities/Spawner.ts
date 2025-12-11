import Vector2 from '../Vector2.js';
import Enemy from './Enemy.js';
import Player from './Player.js';
import KeyListener from '../KeyListener.js';
import Blob from './Blob.js';

export default class Spawner {
  // Spawner interval in seconds
  private spawnInterval: number;

  // remaining number of enemies to spawn
  private remainingEnemySpawns: number;

  // where enemies spawn
  private enemySpawnPosition: Vector2;

  // where the player spawns
  private playerSpawnPosition: Vector2;

  // KeyListener for player input
  private keyListener: KeyListener;

  // track if player has been spawned
  private playerSpawned: boolean;

  // track spawn count for enemy positioning
  private enemySpawnCount: number;

  public constructor(
    spawnInterval: number,
    remainingEnemySpawns: number,
    keyListener: KeyListener,
    playerSpawnPosition: Vector2,
    enemySpawnPosition: Vector2 = new Vector2(0, 0)
  ) {
    this.spawnInterval = spawnInterval;
    this.remainingEnemySpawns = remainingEnemySpawns;
    this.keyListener = keyListener;
    this.playerSpawnPosition = playerSpawnPosition;
    this.enemySpawnPosition = enemySpawnPosition;
    this.playerSpawned = false;
    this.enemySpawnCount = 0;
  }

  /**
	 * Spawns an enemy at the enemy spawn position
	 * @returns the newly created Enemy, or null if no spawns remaining
	 */
  public spawnEnemy(): Enemy | null {
    if (this.remainingEnemySpawns <= 0) {
      return null;
    }

    const velocity: Vector2 = new Vector2(0, 0);
    const quaternion: number = 0;
    const width: number = 48;
    const height: number = 48;
    const maxHealth: number = 10;
    const attackRange: number = 75;
    const speed: number = 60;
    const damage: number = 5;

    const enemy: Enemy = new Enemy(
      new Vector2(this.enemySpawnPosition.x, this.enemySpawnPosition.y),
      velocity,
      quaternion,
      width,
      height,
      maxHealth,
      attackRange,
      speed,
      damage
    );

    this.remainingEnemySpawns -= 1;
    this.enemySpawnCount += 1;
    return enemy;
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
    const quaternion: number = 0;
    const maxHealth: number = 3;
    const moveSpeed: number = 150;

    const player: Player = new Player(
      new Vector2(this.playerSpawnPosition.x, this.playerSpawnPosition.y),
      velocity,
      quaternion,
      maxHealth,
      moveSpeed,
      this.keyListener
    );

    this.playerSpawned = true;
    return player;
  }

  /**
   * Spawns a blob enemy at the enemy spawn position
   * @returns the newly created Blob, or null if no spawns remaining
   */
  public spawnBlob(): Blob | null {
    if (this.remainingEnemySpawns <= 0) {
      return null;
    }

    const blob: Blob = new Blob(
      new Vector2(this.enemySpawnPosition.x, this.enemySpawnPosition.y)
    );

    this.remainingEnemySpawns -= 1;
    this.enemySpawnCount += 1;
    return blob;
  }

  /**
   * Gets the number of remaining enemy spawns
   * @returns the number of enemies left to spawn
   */
  public getRemainingSpawns(): number {
    return this.remainingEnemySpawns;
  }
}
