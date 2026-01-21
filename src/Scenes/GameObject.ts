import Vector2 from '../Vector2.js';
import CanvasRenderer from '../CanvasRenderer.js';

export default class GameObject {
  protected position: Vector2;

  protected image: HTMLImageElement;

  public constructor(path: string, x: number, y: number) {
    this.position = new Vector2(x, y);
    this.image = CanvasRenderer.loadNewImage(path);
  }

  /**
   * Renders the game object on the canvas at its position using the given tile size.
   * @param ctx The canvas rendering context.
   * @param tileSize The size of the tile to render.
   */
  public render(ctx: CanvasRenderingContext2D, tileSize: number): void {
    ctx.drawImage(
      this.image,
      this.position.x * tileSize,
      this.position.y * tileSize,
      tileSize,
      tileSize
    );
  }
}
