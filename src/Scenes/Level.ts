import CanvasRenderer from '../CanvasRenderer.js';
import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import Scene from './Scene.js';
import Player from '../Entities/Player.js';
import Grid from '../Grid.js';
import Floor1 from '../Scenes/TowerFloor1.js';

export default class Level extends Scene {
  private player: Player | null;
  private grid: Grid;
  private floorData: Floor1;
  private keyListener: KeyListener;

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

    this.player = new Player(
      this.grid,
      spawnGridPos,
      new Vector2(0, 0),
      boardSize,
      3,   // Max Health
      4,   // Movement Speed (tiles per second)
      this.keyListener
    );
  }

  public override update(delta: number): void {
    if (this.player) {
      this.player.update(delta);
    }
  }

  public override render(canvas: HTMLCanvasElement): void {
    const ctx: CanvasRenderingContext2D = canvas.getContext('2d') as CanvasRenderingContext2D;

    const renderW: number = this.grid.getWidth();
    const renderH: number = this.grid.getHeight();

    // Draw Background (Floor/Walls)
    ctx.drawImage(this.floorData.getBackground(), 0, 0, renderW, renderH);

    // Draw Player
    if (this.player) {
      this.player.render(ctx);
    }

    // Draw Foreground (Tops of walls)
    ctx.drawImage(this.floorData.getForeground(), 0, 0, renderW, renderH);
  }

  public override processInput(): void {}
  public override getNextScene(): Scene | null { return null; }
}
