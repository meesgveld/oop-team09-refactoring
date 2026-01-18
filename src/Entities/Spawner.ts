import Vector2 from '../Vector2.js';
import Player from './Player.js';
import KeyListener from '../KeyListener.js';
import Blob from './Blob.js';
import Skeleton from './Skeleton.js';
import SkeletonArcher from './SkeletonArcher.js';
import ArmoredSkeleton from './ArmoredSkeleton.js';
import Enemy from './Enemy.js';
import Grid from '../Grid.js';

export default class Spawner {
  private playerSpawned: boolean = false;

  public constructor(
    private spawnInterval: number,
    private remainingEnemySpawns: number,
    private keyListener: KeyListener,
    private playerSpawnPosition: Vector2,
    private worldSize: Vector2,
    private grid: Grid,
    private minDistance: number = 4,
    private maxDistance: number = 8,
  ) {}

  public getRemainingSpawns(): number {
    return this.remainingEnemySpawns;
  }

  /**
   * Spawns the player at the designated spawn position
   * @returns A new Player instance
   */
  public spawnPlayer(): Player {
    this.playerSpawned = true;
    return new Player(
      this.grid,
      new Vector2(this.playerSpawnPosition.x, this.playerSpawnPosition.y),
      new Vector2(0, 0),
      this.worldSize,
      3,
      4,
      this.keyListener
    );
  }

  /**
   * Spawns a Blob enemy near the player
   * @param player - The player to spawn near
   * @returns A new Blob instance or null if no spawns remain
   */
  public spawnBlob(player: Player): Blob | null {
    if (this.remainingEnemySpawns <= 0) {
      return null;
    }
    const spawnPos: Vector2 = this.getSpawnPosition(player);
    this.remainingEnemySpawns -= 1;
    return new Blob(spawnPos);
  }

  /**
   * Spawns a Skeleton enemy near the player
   * @param player - The player to spawn near
   * @returns A new Skeleton instance or null if no spawns remain
   */
  public spawnSkeleton(player: Player): Skeleton | null {
    if (this.remainingEnemySpawns <= 0) {
      return null;
    }
    const spawnPos: Vector2 = this.getSpawnPosition(player);
    this.remainingEnemySpawns -= 1;
    return new Skeleton(spawnPos);
  }

  /**
   * Spawns a SkeletonArcher enemy near the player
   * @param player - The player to spawn near
   * @returns A new SkeletonArcher instance or null if no spawns remain
   */
  public spawnSkeletonArcher(player: Player): SkeletonArcher | null {
    if (this.remainingEnemySpawns <= 0) {
      return null;
    }
    const spawnPos: Vector2 = this.getSpawnPosition(player);
    this.remainingEnemySpawns -= 1;
    return new SkeletonArcher(spawnPos);
  }

  /**
   * Spawns an ArmoredSkeleton enemy near the player
   * @param player - The player to spawn near
   * @returns A new ArmoredSkeleton instance or null if no spawns remain
   */
  public spawnArmoredSkeleton(player: Player): ArmoredSkeleton | null {
    if (this.remainingEnemySpawns <= 0) {
      return null;
    }
    const spawnPos: Vector2 = this.getSpawnPosition(player);
    this.remainingEnemySpawns -= 1;
    return new ArmoredSkeleton(spawnPos);
  }

  /**
   * Spawns a random enemy type near the player
   * @param player - The player to spawn near
   * @returns A new Enemy instance or null if no spawns remain
   */
  public spawnRandomEnemy(player: Player): Enemy | null {
    if (this.remainingEnemySpawns <= 0) {
      return null;
    }

    const enemyTypes: string[] = ['blob', 'skeleton', 'skeletonArcher', 'armoredSkeleton'];
    const randomType: string = enemyTypes[Math.floor(Math.random() * enemyTypes.length)]!;

    switch (randomType) {
      case 'skeleton':
        return this.spawnSkeleton(player);
      case 'skeletonArcher':
        return this.spawnSkeletonArcher(player);
      case 'armoredSkeleton':
        return this.spawnArmoredSkeleton(player);
      default:
        return this.spawnBlob(player);
    }
  }

  private getSpawnPosition(player: Player): Vector2 {
    let attempts: number = 0;
    const maxAttempts: number = 20;

    while (attempts < maxAttempts) {
      const angle: number = Math.random() * Math.PI * 2;
      const dist: number = this.minDistance + Math.random() * (this.maxDistance - this.minDistance);
      const spawnX: number = Math.round(player.getPosition().x + Math.cos(angle) * dist);
      const spawnY: number = Math.round(player.getPosition().y + Math.sin(angle) * dist);

      // Check if spawn position is valid (not on collision)
      if (!this.grid.getCollision(spawnX, spawnY)) {
        return new Vector2(spawnX, spawnY);
      }

      attempts += 1;
    }

    // Fallback: return player position if no valid spawn found
    return new Vector2(player.getPosition().x, player.getPosition().y);
  }
}
