/**
 * Helper class for managing 2D vectors
 *
 * @version 1.0.0
 * @author Frans Blauw
 */

export default class Vector2 {
  public x: number;

  public y: number;

  public constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  /**
   * Adds another Vector2 to this one.
   *
   * @param other the other Vector2 to add
   * @returns the resulting Vector2
   */
  public add(other: Vector2): Vector2 {
    return new Vector2(this.x + other.x, this.y + other.y);
  }

  /**
   * Calculates the distance to another Vector2.
   *
   * @param other the other Vector2
   * @returns the distance between this vector and the other
   */
  public distanceTo(other: Vector2): number {
    const dx: number = this.x - other.x;
    const dy: number = this.y - other.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Scales the vector by a given factor.
   *
   * @param factor the scale factor
   * @returns the scaled Vector2
   */
  public scale(factor: number): Vector2 {
    return new Vector2(this.x * factor, this.y * factor);
  }

  /**
   * Calculates the direction vector to another Vector2.
   *
   * @param other the other Vector2
   * @returns the direction Vector2
   */
  public directionTo(other: Vector2): Vector2 {
    const dx: number = other.x - this.x;
    const dy: number = other.y - this.y;
    const length: number = Math.sqrt(dx * dx + dy * dy);
    return new Vector2(dx / length, dy / length);
  }

  /**
   * Normalizes the vector to a unit vector.
   *
   * @returns the normalized Vector2
   */
  public normalize(): Vector2 {
    const length: number = Math.sqrt(this.x * this.x + this.y * this.y);
    if (length === 0) {
      return new Vector2(0, 0);
    }
    return new Vector2(this.x / length, this.y / length);
  }

  /**
   * Generates a random unit direction vector.
   *
   * @returns a random direction Vector2
   */
  public static randomDirection(): Vector2 {
    const angle: number = Math.random() * 2 * Math.PI;
    return new Vector2(Math.cos(angle), Math.sin(angle));
  }

  /**
   * Sets the x and y components of this vector.
   *
   * @param x the new x component
   * @param y the new y component
   */
  public set(x: number, y: number): void {
    this.x = x;
    this.y = y;
  }

  /**
   * Normalizes this vector in place to a unit vector.
   */
  public normalizeInPlace(): void {
    const length: number = Math.sqrt(this.x * this.x + this.y * this.y);
    if (length > 0) {
      this.x /= length;
      this.y /= length;
    }
  }

  /**
   * Sets this vector from another vector scaled by a factor.
   *
   * @param other the source vector
   * @param factor the scale factor
   */
  public setFromScaled(other: Vector2, factor: number): void {
    this.x = other.x * factor;
    this.y = other.y * factor;
  }

  /**
   * Adds another vector to this one in place.
   *
   * @param other the vector to add
   */
  public addInPlace(other: Vector2): void {
    this.x += other.x;
    this.y += other.y;
  }

  /**
   * Scales this vector in place by a factor.
   *
   * @param factor the scale factor
   */
  public scaleInPlace(factor: number): void {
    this.x *= factor;
    this.y *= factor;
  }

  /**
   * Sets this vector to the direction from a source position to a target position.
   *
   * @param from the source position
   * @param to the target position
   */
  public setDirectionFromTo(from: Vector2, to: Vector2): void {
    const dx: number = to.x - from.x;
    const dy: number = to.y - from.y;
    const length: number = Math.sqrt(dx * dx + dy * dy);
    if (length > 0) {
      this.x = dx / length;
      this.y = dy / length;
    } else {
      this.x = 0;
      this.y = 0;
    }
  }

  /**
   * Adds another vector scaled by a factor to this vector in place.
   *
   * @param other the vector to add
   * @param factor the scale factor
   */
  public addScaledInPlace(other: Vector2, factor: number): void {
    this.x += other.x * factor;
    this.y += other.y * factor;
  }
}
