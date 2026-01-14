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
      this.floorData.getCollisions(),
    );

    const spawnGridPos: Vector2 = new Vector2(7, 8);

    this.player = new Player(
      this.grid,
      spawnGridPos,
      new Vector2(0, 0),
      boardSize,
      3,
      4,
      this.keyListener,
    );
  }

  public override update(delta: number): void {
    if (this.player) {
      this.player.update(delta);
    }
  }

  public override render(canvas: HTMLCanvasElement): void {
    const ctx: CanvasRenderingContext2D = canvas.getContext('2d') as CanvasRenderingContext2D;

    const bg: HTMLImageElement = this.floorData.getBackground();
    const fg: HTMLImageElement = this.floorData.getForeground();

    const renderW: number = bg.width;
    const renderH: number = bg.height;

    ctx.save();

    const baseZoom: number = Math.min(canvas.width / renderW, canvas.height / renderH);
    const zoom: number = Math.max(1, Math.floor(baseZoom * 1.4));

    ctx.scale(zoom, zoom);

    ctx.imageSmoothingEnabled = false;

    // --- POSITION CONTROL ---
    const horizontalShift: number = 87;
    const verticalShift: number = 40;

    const offsetX: number = Math.floor((canvas.width / zoom - renderW) / 2) + horizontalShift;
    const offsetY: number = Math.floor((canvas.height / zoom - renderH) / 2) + verticalShift;

    ctx.translate(offsetX, offsetY);

    // --- DRAWING ---
    ctx.drawImage(bg, 0, 0, renderW, renderH);
    if (this.player) {
      this.player.render(ctx);
    }
    ctx.drawImage(fg, 0, 0, renderW, renderH);

    ctx.restore();
  }

  public override processInput(): void { }
  public override getNextScene(): Scene | null { return null; }
}
