import CanvasRenderer from './CanvasRenderer.js';

export default class Grid {
  private tileSize: number = 16;

  private columns: number;

  private rows: number;

  private width: number;

  private height: number;

  private collision: number[];

  public constructor(columns: number, rows: number, collision: number[]) {
    this.columns = columns;
    this.rows = rows;
    this.collision = collision;

    this.width = this.tileSize * columns;
    this.height = this.tileSize * rows;
  }

  public getTileSize(): number {
    return this.tileSize;
  }

  /**
   * Check if the given X/Y coordinate would result in a collision.
   * Includes a boundary check to prevent errors if checking outside the map.
   *
   * @param col Column (or: X-coordinate)
   * @param row Row (or: Y-coordinate)
   * @returns true if cell is solid or out of bounds, false if passable
   */
  public getCollision(col: number, row: number): boolean {
    // 1. Boundary Check: If coordinates are outside the array, return true (solid)
    if (col < 0 || col >= this.columns || row < 0 || row >= this.rows) {
      return true;
    }

    // 2. Math Check: Standard 2D to 1D array mapping
    if (this.collision[this.columns * row + col] === 1) {
      return true;
    }
    return false;
  }

  public getColumns(): number {
    return this.columns;
  }

  public getRows(): number {
    return this.rows;
  }

  public getWidth(): number {
    return this.width;
  }

  public getHeight(): number {
    return this.height;
  }
}
