import Enemy from './Enemy.js';
import Vector2 from '../Vector2.js';
import Sprite from '../Sprite.js';
import CanvasRenderer from '../CanvasRenderer.js';
export default class Boss extends Enemy {
    sprite;
    frameTimer = 0;
    frameDuration = 0.12;
    sourceFrameWidth = 100;
    zoomSize = 80;
    currentAction = 'idle';
    currentFrame = 0;
    dashCooldown = 5;
    isDashing = false;
    normalSpeed = 0.5;
    dashSpeed = 3;
    hasTriggeredHalfHealth = false;
    halfHealthState = 'none';
    halfHealthTimer = 0;
    hideEquation = false;
    screenShakeActive = false;
    screenShakeTimer = 0;
    screenShakeMaxDuration = 1.5;
    screenShakeIntensity = 5;
    facingRight = false;
    constructor(position) {
        super(position, new Vector2(0, 0), 24, 24, 10, 1, 0.5, 2);
        this.sprite = new Sprite(0, 0, this.sourceFrameWidth, 100, CanvasRenderer.loadNewImage('assets/enemies/Boss.png'));
        this.currentFrame = 0;
        this.sprite.x = 0;
        this.sprite.y = 0;
        this.normalSpeed = 0.5;
    }
    update(deltaTime) {
        this.updateFreeze(deltaTime);
        this.recalculatePathTimer -= deltaTime / 1000;
        if (this.screenShakeActive) {
            this.screenShakeTimer -= deltaTime / 1000;
            if (this.screenShakeTimer <= 0) {
                this.screenShakeActive = false;
            }
        }
        if (this.currentAction === 'death') {
            this.playAnimation(deltaTime, 50, 53, false);
            return;
        }
        if (!this.isFrozen()) {
            this.dashCooldown -= deltaTime / 1000;
            if (this.dashCooldown <= 0) {
                this.triggerDash();
            }
        }
        if (this.currentAction === 'attack') {
            const attackFinished = this.playAnimation(deltaTime, 15, 23, false);
            const speedThisFrame = (this.dashSpeed / 1000) * deltaTime;
            this.moveTowardsWithCollision(this.destinationPosition, speedThisFrame);
            if (attackFinished) {
                this.currentAction = 'idle';
                this.currentFrame = 1;
                this.isDashing = false;
            }
            return;
        }
        if (this.currentAction === 'attack02') {
            if (this.playAnimation(deltaTime, 24, 36, false)) {
                this.currentAction = 'idle';
                this.currentFrame = 1;
            }
            return;
        }
        if (this.currentAction === 'attack03') {
            if (this.currentFrame >= 41 && !this.screenShakeActive) {
                this.screenShakeActive = true;
                this.screenShakeTimer = this.screenShakeMaxDuration;
            }
            if (this.playAnimation(deltaTime, 37, 45, false)) {
                this.halfHealthState = 'done';
                this.hideEquation = false;
                this.screenShakeActive = false;
                this.currentAction = 'idle';
                this.currentFrame = 1;
            }
            return;
        }
        if (this.halfHealthState !== 'none' && this.halfHealthState !== 'done') {
            this.halfHealthTimer -= deltaTime / 1000;
            if (this.halfHealthState === 'freeze1' && this.halfHealthTimer <= 0) {
                this.currentAction = 'attack03';
                this.frameTimer = 0;
                this.currentFrame = 37;
                this.halfHealthState = 'attack03';
            }
            this.playAnimation(deltaTime, 1, 6, true);
            return;
        }
        if (this.isFrozen()) {
            this.currentAction = 'idle';
            this.playAnimation(deltaTime, 1, 6, true);
            return;
        }
        const speedThisFrame = (this.normalSpeed / 1000) * deltaTime;
        const distanceRemaining = this.moveTowardsWithCollision(this.destinationPosition, speedThisFrame);
        if (this.currentAction === 'hurt') {
            if (this.playAnimation(deltaTime, 46, 49, false)) {
                this.currentAction = 'idle';
            }
        }
        else if (distanceRemaining > 0) {
            this.currentAction = 'walk';
            this.playAnimation(deltaTime, 7, 14, true);
        }
        else {
            this.currentAction = 'idle';
            this.playAnimation(deltaTime, 1, 6, true);
        }
    }
    pursue(targetPosition) {
        if (this.currentAction === 'hurt' || this.currentAction === 'death' || this.currentAction === 'attack02' || this.isFrozen()) {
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
    getHitPoints() {
        return this.currentHealth;
    }
    takeDamage(amount) {
        super.takeDamage(amount);
        if (this.currentHealth <= 5 && !this.hasTriggeredHalfHealth) {
            this.hasTriggeredHalfHealth = true;
            this.halfHealthState = 'freeze1';
            this.halfHealthTimer = 3;
            this.hideEquation = true;
            this.dashCooldown = 5;
            return;
        }
        if (this.isDead) {
            this.screenShakeActive = false;
            this.triggerDeath();
        }
        else {
            this.triggerHurt();
        }
    }
    playAnimation(deltaTime, startFrame, endFrame, loop) {
        this.frameTimer += (deltaTime / 1000);
        this.sprite.y = 0;
        if (this.currentFrame < startFrame || this.currentFrame > endFrame) {
            this.currentFrame = startFrame;
            this.sprite.x = this.currentFrame * this.sourceFrameWidth;
        }
        if (this.frameTimer >= this.frameDuration) {
            this.frameTimer = 0;
            if (this.currentFrame < endFrame) {
                this.currentFrame += 1;
                this.sprite.x = this.currentFrame * this.sourceFrameWidth;
            }
            else if (loop) {
                this.currentFrame = startFrame;
                this.sprite.x = this.currentFrame * this.sourceFrameWidth;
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
        if (!this.hideEquation && this.activeEquation && !this.isDead) {
            const tileSize = 16;
            ctx.fillStyle = 'white';
            ctx.font = '10px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(this.activeEquation.getDisplayString(), this.position.x * tileSize + tileSize / 2, this.position.y * tileSize - 5);
        }
    }
    renderHealthIndicator(ctx) {
        const ts = 16;
        const x = this.position.x * ts;
        const y = this.position.y * ts - 25;
        for (let i = 0; i < this.maxHealth; i++) {
            ctx.fillStyle = i < this.currentHealth ? '#ff0000' : '#33333300';
            if (i < 5) {
                ctx.fillRect(x + (i * 5), y, 4, 4);
            }
            else {
                ctx.fillRect(x + ((i - 5) * 5), y + 5, 4, 4);
            }
        }
    }
    triggerHurt() {
        if (this.currentAction === 'attack03') {
            this.screenShakeActive = false;
            this.halfHealthState = 'done';
            this.hideEquation = false;
        }
        this.currentAction = 'hurt';
        this.frameTimer = 0;
    }
    triggerDash() {
        this.currentAction = 'attack';
        this.frameTimer = 0;
        this.currentFrame = 15;
        this.isDashing = true;
        this.dashCooldown = 5;
    }
    isScreenShakeActive() {
        return this.screenShakeActive;
    }
    getScreenShakeIntensity() {
        return this.screenShakeIntensity;
    }
    triggerDeath() {
        this.currentAction = 'death';
        this.frameTimer = 0;
    }
    triggerAttack() {
        if (this.currentAction !== 'attack' && this.currentAction !== 'death' && this.currentAction !== 'attack02') {
            this.currentAction = 'attack02';
            this.frameTimer = 0;
            this.currentFrame = 24;
        }
    }
}
//# sourceMappingURL=Boss.js.map