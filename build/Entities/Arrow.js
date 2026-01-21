import Entity from './Entity.js';
import Vector2 from '../Vector2.js';
import Sprite from '../Sprite.js';
import CanvasRenderer from '../CanvasRenderer.js';
export default class Arrow extends Entity {
    sprite;
    direction;
    startPosition;
    speed = 3;
    damage;
    distanceTraveled = 0;
    isActive = true;
    rotation = 0;
    minDistanceForCollision = 1.5;
    grid = null;
    wallHitCount = 0;
    ageMs = 0;
    minCollisionAgeMs = 350;
    despawnReason = null;
    sourceEnemy = null;
    constructor(position, targetPosition, damage = 1) {
        super(new Vector2(position.x, position.y), new Vector2(0, 0), 0.5, 0.5);
        this.startPosition = new Vector2(position.x, position.y);
        this.damage = damage;
        this.sprite = new Sprite(0, 0, 100, 100, CanvasRenderer.loadNewImage('assets/Arrow(projectile)/Arrow03(100x100).png'));
        const dx = targetPosition.x - position.x;
        const dy = targetPosition.y - position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        this.direction = new Vector2(dx / distance, dy / distance);
        this.rotation = Math.atan2(dy, dx);
        this.position.set(this.position.x + this.direction.x * 1.25, this.position.y + this.direction.y * 1.25);
    }
    setGrid(grid) {
        this.grid = grid;
    }
    setSourceEnemy(enemy) {
        this.sourceEnemy = enemy;
    }
    getSourceEnemy() {
        return this.sourceEnemy;
    }
    update(deltaTime) {
        if (!this.isActive) {
            return;
        }
        this.ageMs += deltaTime;
        let remaining = (this.speed / 1000) * deltaTime;
        while (remaining > 0 && this.isActive) {
            const step = Math.min(0.2, remaining);
            const nextX = this.position.x + this.direction.x * step;
            const nextY = this.position.y + this.direction.y * step;
            if (this.grid && this.grid.getCollision(Math.floor(nextX), Math.floor(nextY))) {
                this.wallHitCount += 1;
                if (this.wallHitCount >= 2) {
                    this.isActive = false;
                    this.despawnReason = 'wall';
                    break;
                }
            }
            else {
                this.wallHitCount = 0;
                this.position.x = nextX;
                this.position.y = nextY;
            }
            remaining -= step;
        }
        const totalDx = this.position.x - this.startPosition.x;
        const totalDy = this.position.y - this.startPosition.y;
        this.distanceTraveled = Math.sqrt(totalDx * totalDx + totalDy * totalDy);
    }
    render(ctx) {
        if (!this.isActive) {
            return;
        }
        const ts = 16;
        const centerX = this.position.x * ts + ts / 2;
        const centerY = this.position.y * ts + ts / 2;
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(this.rotation);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(this.sprite.image, 34, 34, 32, 32, -ts / 2, -ts / 2, ts, ts);
        ctx.restore();
    }
    shouldRemove() {
        return !this.isActive;
    }
    getDamage() {
        return this.damage;
    }
    getIsActive() {
        return this.isActive;
    }
    canCollide() {
        return this.isActive &&
            this.distanceTraveled >= this.minDistanceForCollision &&
            this.ageMs >= this.minCollisionAgeMs;
    }
    getTipPosition() {
        return new Vector2(this.position.x + this.direction.x * 0.5, this.position.y + this.direction.y * 0.5);
    }
    deactivate(reason) {
        this.isActive = false;
        this.despawnReason = reason ?? 'other';
    }
    getDespawnReason() {
        return this.despawnReason;
    }
}
//# sourceMappingURL=Arrow.js.map