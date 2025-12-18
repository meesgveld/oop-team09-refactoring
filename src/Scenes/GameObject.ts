import Vector2 from '../Vector2.js';
import Sprite from '../Sprite.js';
import CanvasRenderer from '../CanvasRenderer.js';
import Grid from '../Grid.js';

export default class CanvasItem {
  protected sprite: Sprite | null; // Not every object has animation, so can be null.

  protected position: Vector2;

  protected scale: number;

  protected destinationPosition: Vector2;

  protected distanceToTravel: Vector2;

  public constructor() {
    this.sprite = null;
    this.position = new Vector2(0, 0);
    this.scale = 1;

    this.destinationPosition = new Vector2(this.position.x, this.position.y);
    this.distanceToTravel = new Vector2(0, 0);
  }

  public getSprite(): Sprite | null {
    return this.sprite;
  }

  public getPosition(): Vector2 {
    return this.position;
  }

  public getScale(): number {
    return this.scale;
  }

  /**
   * Draw the game object
   *
   * @param canvas Current canvas to draw on
   * @param world Current grid to draw on
   */
  public render(canvas: HTMLCanvasElement, world: Grid): void {
    const tileSize: number = world.getTileSize();

    // //Draw base on grid (used for debug purposes)
    // CanvasRenderer.fillRectangle(
    //   canvas,
    //   this.position.x * tileSize,
    //   this.position.y * tileSize,
    //   tileSize,
    //   tileSize,
    //   'black'
    // );

    // //Draw destinationPosition on grid (used for debug purposes);
    // CanvasRenderer.strokeRectangle(
    //   canvas,
    //   this.destinationPosition.x * tileSize,
    //   this.destinationPosition.y * tileSize,
    //   tileSize,
    //   tileSize,
    //   'red'
    // );

    //Draw sprite if available
    if(this.sprite !== null){
      CanvasRenderer.drawSprite(
        canvas,
        this.sprite.image,
        this.sprite.x * tileSize,
        this.sprite.y * tileSize,
        this.sprite.width,
        this.sprite.height,
        this.position.x * tileSize,
        this.position.y * tileSize,
        tileSize,
        tileSize
      );
    }
  }

  /**
   * Move this.position toward destinationPosition by speed
   * (speed in tiles/second, but normalized for deltaTime to tiles/ms)
   *
   * @param destinationPosition coordinates for where to go
   * @param speed speed in tiles/ms
   *
   * @returns remaining distance after moving (0 if arrived).
   */
  public moveTowards(destinationPosition: Vector2, speed: number): number {
    const destinationX: number = destinationPosition.x - this.position.x;
    const destinationY: number = destinationPosition.y - this.position.y;
    const distance: number = Math.hypot(destinationX, destinationY);

    if (distance === 0) {
      return 0; // We're done moving
    }

    // Snap exactly to destination
    if (distance <= speed) {
      this.position.x = destinationPosition.x;
      this.position.y = destinationPosition.y;
      return 0; // We're done moving
    } else {
      // Move proportionally
      const normX: number = destinationX / distance;
      const normY: number = destinationY / distance;
      this.position.x += normX * speed;
      this.position.y += normY * speed;

      // Return leftover distance
      return Math.hypot(
        destinationPosition.x - this.position.x,
        destinationPosition.y - this.position.y
      );
    }
  }
}
