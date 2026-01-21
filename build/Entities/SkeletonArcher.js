import Enemy from './Enemy.js';
import Vector2 from '../Vector2.js';
import Sprite from '../Sprite.js';
import CanvasRenderer from '../CanvasRenderer.js';
import Arrow from './Arrow.js';
export default class SkeletonArcher extends Enemy {
    sprite;
    frameTimer = 0;
    frameDuration = 0.12;
    currentAction = 'idle';
    attackCooldown = 4000;
    lastAttackTime = 0;
    sourceFrameWidth = 100;
    zoomSize = 64;
    currentFrame = 0;
    facingRight = false;
    constructor(position) {
        super(position, new Vector2(0, 0), 16, 16, 1, 6, 0.75, 1);
        this.sprite = new Sprite(0, 0, this.sourceFrameWidth, 100, CanvasRenderer.loadNewImage('assets/enemies/Skeleton Archer.png'));
    }
    update(deltaTime) {
        this.updateFreeze(deltaTime);
        this.recalculatePathTimer -= deltaTime / 1000;
        if (this.isDead || this.currentAction === 'death') {
            this.currentAction = 'death';
            this.playAnimation(deltaTime, 0, 3, false);
            return;
        }
        if (this.isFrozen()) {
            this.currentAction = 'idle';
            this.playAnimation(deltaTime, 0, 5, true);
            return;
        }
        const speedThisFrame = (this.speed / 1000) * deltaTime;
        const distanceRemaining = this.moveTowardsWithCollision(this.destinationPosition, speedThisFrame);
        if (this.currentAction === 'attack') {
            if (this.playAnimation(deltaTime, 0, 5, false)) {
                this.currentAction = 'idle';
            }
        }
        else if (this.currentAction === 'hurt') {
            if (this.playAnimation(deltaTime, 0, 3, false)) {
                this.currentAction = 'idle';
            }
        }
        else if (distanceRemaining > 0) {
            this.currentAction = 'walk';
            this.playAnimation(deltaTime, 0, 5, true);
        }
        else {
            this.currentAction = 'idle';
            this.playAnimation(deltaTime, 0, 5, true);
        }
    }
    pursue(targetPosition) {
        if (this.currentAction === 'hurt' || this.currentAction === 'death' || this.isFrozen()) {
            return;
        }
        if (targetPosition.x < this.position.x) {
            this.facingRight = false;
        }
        else if (targetPosition.x > this.position.x) {
            this.facingRight = true;
        }
        const distToDest = Math.sqrt((this.destinationPosition.x - this.position.x) ** 2 +
            (this.destinationPosition.y - this.position.y) ** 2);
        if (!this.cachedPathTarget || distToDest < 0.5 || this.recalculatePathTimer <= 0) {
            const nextPos = this.findPathAroundObstacle(targetPosition);
            this.destinationPosition.set(nextPos.x, nextPos.y);
            this.cachedPathTarget = nextPos;
            this.recalculatePathTimer = this.pathRecalculateInterval;
        }
    }
    isInRange(targetPosition) {
        return this.hasLineOfSight(targetPosition);
    }
    hasLineOfSight(targetPosition) {
        if (!this.grid) {
            return true;
        }
        const dx = targetPosition.x - this.position.x;
        const dy = targetPosition.y - this.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance === 0) {
            return true;
        }
        const dirX = dx / distance;
        const dirY = dy / distance;
        const steps = Math.ceil(distance * 2);
        for (let i = 1; i < steps; i++) {
            const checkX = Math.round(this.position.x + dirX * (i * 0.5));
            const checkY = Math.round(this.position.y + dirY * (i * 0.5));
            if (this.grid.getCollision(checkX, checkY)) {
                return false;
            }
        }
        return true;
    }
    canAttack(currentTime) {
        return currentTime - this.lastAttackTime >= this.attackCooldown;
    }
    fireArrow(targetPosition, currentTime) {
        if (this.isFrozen()) {
            return null;
        }
        if (!this.canAttack(currentTime)) {
            return null;
        }
        this.lastAttackTime = currentTime;
        this.currentAction = 'attack';
        this.frameTimer = 0;
        const arrow = new Arrow(new Vector2(this.position.x, this.position.y), targetPosition, this.damage);
        arrow.setSourceEnemy(this);
        return arrow;
    }
    takeDamage(amount) {
        super.takeDamage(amount);
        if (this.isDead) {
            this.triggerDeath();
        }
        else {
            this.triggerHurt();
        }
    }
    playAnimation(deltaTime, startFrame, endFrame, loop) {
        this.frameTimer += (deltaTime / 1000);
        let row = 0;
        if (this.currentAction === 'idle') {
            row = 0;
        }
        else if (this.currentAction === 'walk') {
            row = 1;
        }
        else if (this.currentAction === 'attack') {
            row = 2;
        }
        else if (this.currentAction === 'hurt') {
            row = 3;
        }
        else if (this.currentAction === 'death') {
            row = 4;
        }
        this.sprite.y = row * 100;
        if (this.currentFrame < startFrame || this.currentFrame > endFrame) {
            this.currentFrame = startFrame;
        }
        this.sprite.x = this.currentFrame * this.sourceFrameWidth;
        if (this.frameTimer >= this.frameDuration) {
            this.frameTimer = 0;
            if (this.currentFrame < endFrame) {
                this.currentFrame += 1;
            }
            else if (loop) {
                this.currentFrame = startFrame;
            }
            else {
                return true;
            }
        }
        return false;
    }
    render(ctx) {
        const ts = 16;
        const drawSize = this.zoomSize;
        const padding = (this.sourceFrameWidth - this.zoomSize) / 2;
        const drawX = (this.position.x * ts) + (ts / 2) - (drawSize / 2);
        const drawY = (this.position.y * ts) + (ts / 2) - (drawSize / 2);
        const sourceX = Math.floor(this.sprite.x) + padding;
        const sourceY = Math.floor(this.sprite.y) + padding;
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        if (!this.facingRight) {
            const centerX = drawX + (drawSize / 2);
            const centerY = drawY + (drawSize / 2);
            ctx.translate(centerX, centerY);
            ctx.scale(-1, 1);
            ctx.drawImage(this.sprite.image, sourceX, sourceY, this.zoomSize, this.zoomSize, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
        }
        else {
            ctx.drawImage(this.sprite.image, sourceX, sourceY, this.zoomSize, this.zoomSize, drawX, drawY, drawSize, drawSize);
        }
        ctx.restore();
        if (!this.isDead) {
            super.render(ctx);
        }
    }
    triggerHurt() {
        this.currentAction = 'hurt';
        this.frameTimer = 0;
    }
    triggerDeath() {
        this.currentAction = 'death';
        this.frameTimer = 0;
    }
}
//# sourceMappingURL=SkeletonArcher.js.map