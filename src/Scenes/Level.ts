import CanvasRenderer from '../CanvasRenderer.js';
import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import Scene from './Scene.js';
import Player from '../Entities/Player.js';
import Enemy from '../Entities/Enemy.js';
import Arrow from '../Entities/Arrow.js';
import Spawner from '../Entities/Spawner.js';
import SkeletonArcher from '../Entities/SkeletonArcher.js';
import Grid from '../Grid.js';
import Floor1 from '../Scenes/TowerFloor1.js';

export default class Level extends Scene {
  private player: Player | null;
  private grid: Grid;
  private floorData: Floor1;
  private keyListener: KeyListener;
  private enemies: Enemy[] = [];
  private arrows: Arrow[] = [];
  private spawner: Spawner;
  private spawnTimer: number = 0;
  private spawnInterval: number = 3000;
  private currentTime: number = 0;

  public constructor(boardSize: Vector2) {
    super(boardSize);
    this.keyListener = new KeyListener();
    this.floorData = new Floor1();

    this.grid = new Grid(
      this.floorData.getColumns(),
      this.floorData.getRows(),
      this.floorData.getCollisions()
    );

    const spawnGridPos: Vector2 = new Vector2(7, 8);
    const worldSize: Vector2 = new Vector2(this.floorData.getColumns(), this.floorData.getRows());

    this.player = new Player(
      this.grid,
      spawnGridPos,
      new Vector2(0, 0),
      boardSize,
      3,
      4,
      this.keyListener
    );

    this.spawner = new Spawner(
      this.spawnInterval,
      10,
      this.keyListener,
      spawnGridPos,
      worldSize,
      this.grid
    );
  }

  public override update(delta: number): void {
    this.currentTime += delta;
    
    if (this.player) {
      this.player.update(delta);

      this.spawnTimer += delta;
      if (this.spawnTimer >= this.spawnInterval) {
        this.spawnTimer = 0;
        const enemy = this.spawner.spawnRandomEnemy(this.player);
        if (enemy) {
          this.enemies.push(enemy);
        }
      }

      for (const enemy of this.enemies) {
        enemy.update(delta);
        enemy.pursue(this.player.getPosition());

        if (enemy instanceof SkeletonArcher) {
          if (enemy.isInRange(this.player.getPosition()) && enemy.canAttack(this.currentTime)) {
            const arrow = enemy.fireArrow(this.player.getPosition(), this.currentTime);
            if (arrow) {
              this.arrows.push(arrow);
            }
          }
        }
      }

      for (const arrow of this.arrows) {
        arrow.update(delta);
        
        if (arrow.getIsActive() && arrow.checkCollision(this.player)) {
          this.player.takeDamage(arrow.getDamage());
          arrow.deactivate();
        }
      }

      this.arrows = this.arrows.filter(arrow => !arrow.shouldRemove());
    }
  }

  public override render(canvas: HTMLCanvasElement): void {
    const ctx: CanvasRenderingContext2D = canvas.getContext('2d') as CanvasRenderingContext2D;

    const renderW: number = this.grid.getWidth();
    const renderH: number = this.grid.getHeight();

    ctx.drawImage(this.floorData.getBackground(), 0, 0, renderW, renderH);

    for (const enemy of this.enemies) {
      enemy.render(ctx);
    }

    for (const arrow of this.arrows) {
      arrow.render(ctx);
    }

    if (this.player) {
      this.player.render(ctx);
    }

    ctx.drawImage(this.floorData.getForeground(), 0, 0, renderW, renderH);
  }

  public override processInput(): void {}
  public override getNextScene(): Scene | null { return null; }
}
