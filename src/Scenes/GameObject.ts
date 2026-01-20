import Vector2 from '../Vector2.js';
import CanvasRenderer from '../CanvasRenderer.js';

export default class GameObject {
  protected position: Vector2;
  protected image: HTMLImageElement;

  public constructor(path: string, x: number, y: number) {
    this.position = new Vector2(x, y);
    this.image = CanvasRenderer.loadNewImage(path);
  }

  public render(ctx: CanvasRenderingContext2D, tileSize: number): void {
    ctx.drawImage(this.image, this.position.x * tileSize, this.position.y * tileSize, tileSize, tileSize);
  }
}
