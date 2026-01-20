import Vector2 from './Vector2.js';

/**
 * Represents a bounding box for collision detection
 */
export class BoundingBox {
  public readonly left: number;

  public readonly right: number;

  public readonly top: number;

  public readonly bottom: number;

  public constructor(position: Vector2, width: number, height: number) {
    this.left = position.x - width / 2;
    this.right = position.x + width / 2;
    this.top = position.y - height / 2;
    this.bottom = position.y + height / 2;
  }

  /**
   * Checks if this bounding box intersects with another
   * @param other - The other bounding box
   * @returns true if they intersect
   */
  public intersects(other: BoundingBox): boolean {
    return !(
      this.left > other.right ||
      this.right < other.left ||
      this.top > other.bottom ||
      this.bottom < other.top
    );
  }

  /**
   * Gets the center point of the bounding box
   * @returns center position
   */
  public getCenter(): Vector2 {
    return new Vector2(
      (this.left + this.right) / 2,
      (this.top + this.bottom) / 2
    );
  }

  /**
   * Gets the width of the bounding box
   * @returns width
   */
  public getWidth(): number {
    return this.right - this.left;
  }

  /**
   * Gets the height of the bounding box
   * @returns height
   */
  public getHeight(): number {
    return this.bottom - this.top;
  }
}

/**
 * Represents a circle for collision detection
 */
export class Circle {
  public readonly center: Vector2;

  public readonly radius: number;

  public constructor(center: Vector2, radius: number) {
    this.center = center;
    this.radius = radius;
  }

  /**
   * Checks if this circle intersects with another circle
   * @param other - The other circle
   * @returns true if they intersect
   */
  public intersectsCircle(other: Circle): boolean {
    const distance: number = this.center.distanceTo(other.center);
    return distance < this.radius + other.radius;
  }

  /**
   * Checks if this circle intersects with a bounding box
   * @param box - The bounding box
   * @returns true if they intersect
   */
  public intersectsBoundingBox(box: BoundingBox): boolean {
    // Find the closest point on the box to the circle center
    const closestX: number = Math.max(box.left, Math.min(this.center.x, box.right));
    const closestY: number = Math.max(box.top, Math.min(this.center.y, box.bottom));

    // Calculate distance from circle center to closest point
    const distanceX: number = this.center.x - closestX;
    const distanceY: number = this.center.y - closestY;
    const distanceSquared: number = distanceX * distanceX + distanceY * distanceY;

    return distanceSquared < this.radius * this.radius;
  }
}

/**
 * Collision detection utilities
 */
export class CollisionDetection {
  /**
   * Checks collision between two axis-aligned bounding boxes
   * @param pos1 - Position of first entity
   * @param size1 - Size of first entity (width, height)
   * @param pos2 - Position of second entity
   * @param size2 - Size of second entity (width, height)
   * @returns true if they collide
   */
  public static checkAABBCollision(
    pos1: Vector2,
    size1: Vector2,
    pos2: Vector2,
    size2: Vector2
  ): boolean {
    const left1: number = pos1.x - size1.x / 2;
    const right1: number = pos1.x + size1.x / 2;
    const top1: number = pos1.y - size1.y / 2;
    const bottom1: number = pos1.y + size1.y / 2;

    const left2: number = pos2.x - size2.x / 2;
    const right2: number = pos2.x + size2.x / 2;
    const top2: number = pos2.y - size2.y / 2;
    const bottom2: number = pos2.y + size2.y / 2;

    return !(left1 > right2 || right1 < left2 || top1 > bottom2 || bottom1 < top2);
  }

  /**
   * Checks collision between two circles
   * @param pos1 - Center of first circle
   * @param radius1 - Radius of first circle
   * @param pos2 - Center of second circle
   * @param radius2 - Radius of second circle
   * @returns true if they collide
   */
  public static checkCircleCollision(
    pos1: Vector2,
    radius1: number,
    pos2: Vector2,
    radius2: number
  ): boolean {
    const circle1: Circle = new Circle(pos1, radius1);
    const circle2: Circle = new Circle(pos2, radius2);
    return circle1.intersectsCircle(circle2);
  }

  /**
   * Checks collision between a circle and a bounding box
   * @param circlePos - Center of circle
   * @param radius - Radius of circle
   * @param boxPos - Position of box
   * @param boxSize - Size of box (width, height)
   * @returns true if they collide
   */
  public static checkCircleBoxCollision(
    circlePos: Vector2,
    radius: number,
    boxPos: Vector2,
    boxSize: Vector2
  ): boolean {
    const circle: Circle = new Circle(circlePos, radius);
    const box: BoundingBox = new BoundingBox(boxPos, boxSize.x, boxSize.y);
    return circle.intersectsBoundingBox(box);
  }

  /**
   * Calculates the minimum translation vector to resolve collision
   * @param pos1 - Position of first entity
   * @param size1 - Size of first entity
   * @param pos2 - Position of second entity
   * @param size2 - Size of second entity
   * @returns minimum translation vector or null if no collision
   */
  public static getMinimumTranslationVector(
    pos1: Vector2,
    size1: Vector2,
    pos2: Vector2,
    size2: Vector2
  ): Vector2 | null {
    // Inline calculation without object creation
    const left1: number = pos1.x - size1.x / 2;
    const right1: number = pos1.x + size1.x / 2;
    const top1: number = pos1.y - size1.y / 2;
    const bottom1: number = pos1.y + size1.y / 2;

    const left2: number = pos2.x - size2.x / 2;
    const right2: number = pos2.x + size2.x / 2;
    const top2: number = pos2.y - size2.y / 2;
    const bottom2: number = pos2.y + size2.y / 2;

    // Check if they intersect
    if (left1 > right2 || right1 < left2 || top1 > bottom2 || bottom1 < top2) {
      return null;
    }

    // Calculate overlap on each axis
    const overlapX: number = Math.min(right1, right2) - Math.max(left1, left2);
    const overlapY: number = Math.min(bottom1, bottom2) - Math.max(top1, top2);

    // Return the smallest overlap
    if (overlapX < overlapY) {
      const direction: number = pos1.x < pos2.x ? -1 : 1;
      return new Vector2(overlapX * direction, 0);
    } else {
      const direction: number = pos1.y < pos2.y ? -1 : 1;
      return new Vector2(0, overlapY * direction);
    }
  }
}
