import Vector2 from '../Vector2.js';
import { CollisionDetection } from '../CollisionDetection.js';
export default class Entity {
    position;
    velocity;
    destinationPosition;
    width;
    height;
    constructor(position, velocity, width, height) {
        this.position = position;
        this.velocity = velocity;
        this.destinationPosition = new Vector2(position.x, position.y);
        this.width = width;
        this.height = height;
    }
    moveTowards(target, speed) {
        const dx = target.x - this.position.x;
        const dy = target.y - this.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance <= speed || distance === 0) {
            this.position.set(target.x, target.y);
            return 0;
        }
        this.position.x += (dx / distance) * speed;
        this.position.y += (dy / distance) * speed;
        return distance;
    }
    checkCollision(other) {
        return CollisionDetection.checkAABBCollision(this.position, new Vector2(this.width, this.height), other.position, new Vector2(other.width, other.height));
    }
    getPosition() {
        return this.position;
    }
}
//# sourceMappingURL=Entity.js.map