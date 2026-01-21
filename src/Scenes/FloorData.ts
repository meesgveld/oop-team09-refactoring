/**
 * Abstract base class for floor data.
 * Defines the common interface and shared functionality for all tower floors.
 */
export default abstract class FloorData {
  protected abstract columns: number;

  protected abstract rows: number;

  protected abstract collisionLayer: number[];

  protected abstract mapBackground: HTMLImageElement;

  /**
   * Gets the number of columns in the floor grid.
   * @returns The column count
   */
  public getColumns(): number {
    return this.columns;
  }

  /**
   * Gets the number of rows in the floor grid.
   * @returns The row count
   */
  public getRows(): number {
    return this.rows;
  }

  /**
   * Gets the collision data for the floor.
   * @returns Array of collision values (1 = solid, 0 = passable)
   */
  public getCollisions(): number[] {
    return this.collisionLayer;
  }

  /**
   * Gets the background image for the floor.
   * @returns The background HTMLImageElement
   */
  public getBackground(): HTMLImageElement {
    return this.mapBackground;
  }

  /**
     * Gets the foreground image for the floor (if any).
     * Override in subclasses that have foreground layers.
     * @returns The foreground HTMLImageElement or null
     */
  // eslint-disable-next-line class-methods-use-this
  public getForeground(): HTMLImageElement | null {
    return null;
  }
}
