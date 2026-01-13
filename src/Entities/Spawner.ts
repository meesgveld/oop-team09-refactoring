import Vector2 from '../Vector2.js';
import Player from './Player.js';
import KeyListener from '../KeyListener.js';
import Blob from './Blob.js';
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

  public spawnPlayer(): Player {
    this.playerSpawned = true;
    return new Player(this.grid, new Vector2(this.playerSpawnPosition.x, this.playerSpawnPosition.y), new Vector2(0, 0), this.worldSize, 3, 4, this.keyListener);
  }

  public spawnBlob(player: Player): Blob | null {
    if (this.remainingEnemySpawns <= 0) return null;

    const angle: number = Math.random() * Math.PI * 2;
    const dist: number = this.minDistance + Math.random() * (this.maxDistance - this.minDistance);
    const spawnPos: Vector2 = new Vector2(
      player.getPosition().x + Math.cos(angle) * dist,
      player.getPosition().y + Math.sin(angle) * dist
    );

    this.remainingEnemySpawns--; // Reduce the count when a blob is created
    return new Blob(spawnPos);
  }
}
