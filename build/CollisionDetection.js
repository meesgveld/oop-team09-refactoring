import Vector2 from './Vector2.js';
export class BoundingBox {
    left;
    right;
    top;
    bottom;
    constructor(position, width, height) {
        this.left = position.x - width / 2;
        this.right = position.x + width / 2;
        this.top = position.y - height / 2;
        this.bottom = position.y + height / 2;
    }
    intersects(other) {
        return !(this.left > other.right ||
            this.right < other.left ||
            this.top > other.bottom ||
            this.bottom < other.top);
    }
    getCenter() {
        return new Vector2((this.left + this.right) / 2, (this.top + this.bottom) / 2);
    }
    getWidth() {
        return this.right - this.left;
    }
    getHeight() {
        return this.bottom - this.top;
    }
}
export class Circle {
    center;
    radius;
    constructor(center, radius) {
        this.center = center;
        this.radius = radius;
    }
    intersectsCircle(other) {
        const distance = this.center.distanceTo(other.center);
        return distance < this.radius + other.radius;
    }
    intersectsBoundingBox(box) {
        const closestX = Math.max(box.left, Math.min(this.center.x, box.right));
        const closestY = Math.max(box.top, Math.min(this.center.y, box.bottom));
        const distanceX = this.center.x - closestX;
        const distanceY = this.center.y - closestY;
        const distanceSquared = distanceX * distanceX + distanceY * distanceY;
        return distanceSquared < this.radius * this.radius;
    }
}
export class CollisionDetection {
    static checkAABBCollision(pos1, size1, pos2, size2) {
        const left1 = pos1.x - size1.x / 2;
        const right1 = pos1.x + size1.x / 2;
        const top1 = pos1.y - size1.y / 2;
        const bottom1 = pos1.y + size1.y / 2;
        const left2 = pos2.x - size2.x / 2;
        const right2 = pos2.x + size2.x / 2;
        const top2 = pos2.y - size2.y / 2;
        const bottom2 = pos2.y + size2.y / 2;
        return !(left1 > right2 || right1 < left2 || top1 > bottom2 || bottom1 < top2);
    }
    static checkCircleCollision(pos1, radius1, pos2, radius2) {
        const circle1 = new Circle(pos1, radius1);
        const circle2 = new Circle(pos2, radius2);
        return circle1.intersectsCircle(circle2);
    }
    static checkCircleBoxCollision(circlePos, radius, boxPos, boxSize) {
        const circle = new Circle(circlePos, radius);
        const box = new BoundingBox(boxPos, boxSize.x, boxSize.y);
        return circle.intersectsBoundingBox(box);
    }
    static getMinimumTranslationVector(pos1, size1, pos2, size2) {
        const left1 = pos1.x - size1.x / 2;
        const right1 = pos1.x + size1.x / 2;
        const top1 = pos1.y - size1.y / 2;
        const bottom1 = pos1.y + size1.y / 2;
        const left2 = pos2.x - size2.x / 2;
        const right2 = pos2.x + size2.x / 2;
        const top2 = pos2.y - size2.y / 2;
        const bottom2 = pos2.y + size2.y / 2;
        if (left1 > right2 || right1 < left2 || top1 > bottom2 || bottom1 < top2) {
            return null;
        }
        const overlapX = Math.min(right1, right2) - Math.max(left1, left2);
        const overlapY = Math.min(bottom1, bottom2) - Math.max(top1, top2);
        if (overlapX < overlapY) {
            const direction = pos1.x < pos2.x ? -1 : 1;
            return new Vector2(overlapX * direction, 0);
        }
        else {
            const direction = pos1.y < pos2.y ? -1 : 1;
            return new Vector2(0, overlapY * direction);
        }
    }
}
//# sourceMappingURL=CollisionDetection.js.map