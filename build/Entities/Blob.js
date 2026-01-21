import Enemy from './Enemy.js';
import Vector2 from '../Vector2.js';
import Sprite from '../Sprite.js';
import CanvasRenderer from '../CanvasRenderer.js';
export default class Blob extends Enemy {
    sprite;
    frameTimer = 0;
    frameDuration = 0.12;
    sourceFrameWidth = 100;
    zoomSize;
    blobSize;
    childBlobs = [];
    currentAction = 'idle';
    facingRight = false;
    constructor(position, size = 'large') {
        super(position, new Vector2(0, 0), 16, 16, 1, 1, 1, 1);
        this.blobSize = size;
        this.zoomSize = size === 'large' ? 32 : 28;
        this.sprite = new Sprite(0, 0, this.sourceFrameWidth, 100, CanvasRenderer.loadNewImage('assets/enemies/slime.png'));
    }
    update(deltaTime) {
        this.updateFreeze(deltaTime);
        this.recalculatePathTimer -= deltaTime / 1000;
        if (this.currentAction === 'death') {
            if (this.blobSize === 'large') {
                if (this.playAnimation(deltaTime, 30, 33, false)) {
                    this.currentAction = 'finished';
                }
            }
            else {
                this.playAnimation(deltaTime, 34, 37, false);
            }
            return;
        }
        if (this.currentAction === 'finished') {
            return;
        }
        if (this.isFrozen() && this.currentAction !== 'attack01' && this.currentAction !== 'attack02') {
            this.currentAction = 'idle';
            this.playAnimation(deltaTime, 0, 5, true);
            return;
        }
        const speedThisFrame = (this.speed / 1000) * deltaTime;
        const distanceRemaining = this.moveTowardsWithCollision(this.destinationPosition, speedThisFrame);
        if (this.currentAction === 'attack01') {
            if (this.playAnimation(deltaTime, 12, 17, false)) {
                this.currentAction = 'idle';
            }
        }
        else if (this.currentAction === 'attack02') {
            if (this.playAnimation(deltaTime, 18, 29, false)) {
                this.currentAction = 'idle';
            }
        }
        else if (this.currentAction === 'hurt') {
            if (this.playAnimation(deltaTime, 30, 33, false)) {
                this.currentAction = 'idle';
            }
        }
        else if (distanceRemaining > 0) {
            this.currentAction = 'walk';
            this.playAnimation(deltaTime, 6, 11, true);
        }
        else {
            this.currentAction = 'idle';
            this.playAnimation(deltaTime, 0, 5, true);
        }
    }
    pursue(targetPosition) {
        if (targetPosition.x < this.position.x) {
            this.facingRight = false;
        }
        else if (targetPosition.x > this.position.x) {
            this.facingRight = true;
        }
        if (this.currentAction === 'hurt' || this.currentAction === 'death' || this.isFrozen()) {
            return;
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
            if (this.blobSize === 'large') {
                const offset1 = new Vector2(this.position.x - 0.5, this.position.y - 0.5);
                const offset2 = new Vector2(this.position.x + 0.5, this.position.y + 0.5);
                this.childBlobs.push(new Blob(offset1, 'small'));
                this.childBlobs.push(new Blob(offset2, 'small'));
            }
        }
        else {
            this.triggerHurt();
        }
    }
    getChildBlobs() {
        const children = [...this.childBlobs];
        this.childBlobs = [];
        return children;
    }
    playAnimation(deltaTime, startFrame, endFrame, loop) {
        this.frameTimer += (deltaTime / 1000);
        let currentIdx = Math.floor(this.sprite.x / 100);
        if (currentIdx < startFrame || currentIdx > endFrame) {
            currentIdx = startFrame;
            this.sprite.x = currentIdx * 100;
        }
        if (this.frameTimer >= this.frameDuration) {
            this.frameTimer = 0;
            if (currentIdx < endFrame) {
                currentIdx += 1;
                this.sprite.x = currentIdx * 100;
            }
            else if (loop) {
                currentIdx = startFrame;
                this.sprite.x = currentIdx * 100;
            }
            else {
                return true;
            }
        }
        return false;
    }
    render(ctx) {
        if (this.currentAction === 'finished') {
            return;
        }
        const ts = 16;
        const drawSize = (this.currentAction === 'attack01' || this.currentAction === 'attack02') ? 100 : this.zoomSize;
        const sourceSize = this.currentAction === 'attack01' || this.currentAction === 'attack02' ? 100 : 32;
        const padding = (this.sourceFrameWidth - sourceSize) / 2;
        const drawX = (this.position.x * ts) + (ts / 2) - (drawSize / 2);
        const drawY = (this.position.y * ts) + (ts / 2) - (drawSize / 2);
        const sourceX = Math.floor(this.sprite.x) + padding;
        const sourceY = padding;
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        if (!this.facingRight) {
            const centerX = drawX + (drawSize / 2);
            const centerY = drawY + (drawSize / 2);
            ctx.translate(centerX, centerY);
            ctx.scale(-1, 1);
            ctx.drawImage(this.sprite.image, sourceX, sourceY, sourceSize, sourceSize, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
        }
        else {
            ctx.drawImage(this.sprite.image, sourceX, sourceY, sourceSize, sourceSize, drawX, drawY, drawSize, drawSize);
        }
        ctx.restore();
        super.render(ctx);
    }
    triggerHurt() {
        this.currentAction = 'hurt';
        this.frameTimer = 0;
    }
    triggerDeath() {
        this.currentAction = 'death';
        this.frameTimer = 0;
    }
    triggerAttack01() {
        this.currentAction = 'attack01';
        this.frameTimer = 0;
    }
    triggerAttack02() {
        this.currentAction = 'attack02';
        this.frameTimer = 0;
    }
}
//# sourceMappingURL=Blob.js.map