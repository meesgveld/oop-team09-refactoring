import Enemy from './Enemy.js';
import Vector2 from '../Vector2.js';
import Sprite from '../Sprite.js';
import CanvasRenderer from '../CanvasRenderer.js';
export default class ArmoredSkeleton extends Enemy {
    sprite;
    frameTimer = 0;
    frameDuration = 0.12;
    currentAction = 'idle';
    sourceFrameWidth = 100;
    zoomSize = 64;
    currentFrame = 0;
    facingRight = false;
    constructor(position) {
        super(position, new Vector2(0, 0), 16, 16, 3, 1, 0.75, 1);
        this.sprite = new Sprite(0, 0, this.sourceFrameWidth, 100, CanvasRenderer.loadNewImage('assets/enemies/Armored Skeleton.png'));
    }
    update(deltaTime) {
        this.updateFreeze(deltaTime);
        this.recalculatePathTimer -= deltaTime / 1000;
        if (this.currentAction === 'death') {
            if (!this.playAnimation(deltaTime, 0, 3, false)) {
                return;
            }
            this.currentFrame = 3;
            this.sprite.x = this.currentFrame * this.sourceFrameWidth;
            return;
        }
        if (this.currentAction === 'attack') {
            if (this.playAnimation(deltaTime, 0, 5, false)) {
                this.currentAction = 'idle';
                this.currentFrame = 0;
            }
            return;
        }
        if (this.isFrozen()) {
            this.currentAction = 'idle';
            this.playAnimation(deltaTime, 0, 5, true);
            return;
        }
        const speedThisFrame = (this.speed / 1000) * deltaTime;
        const distanceRemaining = this.moveTowardsWithCollision(this.destinationPosition, speedThisFrame);
        if (this.currentAction === 'hurt') {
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
            row = 3;
        }
        else if (this.currentAction === 'hurt') {
            row = 4;
        }
        else if (this.currentAction === 'death') {
            row = 5;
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
        this.renderHealthIndicator(ctx);
        super.render(ctx);
    }
    renderHealthIndicator(ctx) {
        const ts = 16;
        const x = this.position.x * ts;
        const y = this.position.y * ts - 20;
        for (let i = 0; i < this.maxHealth; i++) {
            ctx.fillStyle = i < this.currentHealth ? '#ff0000' : '#33333300';
            ctx.fillRect(x + 2 + (i * 5), y, 4, 4);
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
    triggerAttack() {
        this.currentAction = 'attack';
        this.frameTimer = 0;
    }
}
//# sourceMappingURL=ArmoredSkeleton.js.map