import LivingEntity from './LivingEntity.js';
import KeyListener from '../KeyListener.js';
import Sprite from '../Sprite.js';
import CanvasRenderer from '../CanvasRenderer.js';
import InputMode from '../InputMode.js';
export default class Player extends LivingEntity {
    grid;
    moveSpeed;
    sourceFrameWidth = 100;
    zoomSize = 64;
    frameDuration = 0.1;
    frameTimer = 0;
    hasKey = false;
    keyListener;
    currentInput = '';
    answerSubmitted = false;
    sprite;
    facingRight = true;
    immunityTimer = 0;
    immunityDuration = 1500;
    blinkDuration = 1200;
    static HITBOX_WIDTH = 16;
    static HITBOX_HEIGHT = 16;
    currentAction = 'idle';
    renderScale = 1.0;
    collisionRadius = 0.3;
    isMoving = false;
    constructor(grid, position, velocity, maxHealth, moveSpeed, keyListener) {
        super(position, velocity, 16, 16, maxHealth);
        this.grid = grid;
        this.moveSpeed = moveSpeed;
        this.keyListener = keyListener;
        this.sprite = new Sprite(0, 0, this.sourceFrameWidth, 100, CanvasRenderer.loadNewImage('assets/player/Mage-Sheet.png'));
    }
    update(deltaTime) {
        if (this.immunityTimer > 0) {
            this.immunityTimer -= deltaTime;
        }
        if (this.currentAction === 'death') {
            this.playAnimation(deltaTime, 30, 34, false);
            return;
        }
        this.handleSmoothMovement(deltaTime);
        if (this.currentAction === 'attack') {
            if (this.playAnimation(deltaTime * 2, 14, 25, false)) {
                this.currentAction = 'idle';
            }
        }
        else if (this.currentAction === 'hurt') {
            if (this.playAnimation(deltaTime, 26, 29, false)) {
                this.currentAction = 'idle';
            }
        }
        else if (this.currentAction === 'heal') {
            if (this.playAnimation(deltaTime, 35, 47, false)) {
                this.currentAction = 'idle';
            }
        }
        else if (this.currentAction === 'shield') {
            if (this.playAnimation(deltaTime, 48, 60, false)) {
                this.currentAction = 'idle';
            }
        }
        else if (this.currentAction === 'time') {
            if (this.playAnimation(deltaTime, 61, 73, false)) {
                this.currentAction = 'idle';
            }
        }
        else if (this.isMoving) {
            this.currentAction = 'walk';
            this.playAnimation(deltaTime, 6, 13, true);
        }
        else {
            this.currentAction = 'idle';
            this.playAnimation(deltaTime, 0, 5, true);
        }
        this.handleNumberInput();
    }
    handleSmoothMovement(deltaTime) {
        let dx = 0;
        let dy = 0;
        if (this.keyListener.isKeyDown(KeyListener.KEY_W) ||
            this.keyListener.isKeyDown(KeyListener.KEY_UP)) {
            dy = -1;
        }
        if (this.keyListener.isKeyDown(KeyListener.KEY_S) ||
            this.keyListener.isKeyDown(KeyListener.KEY_DOWN)) {
            dy = 1;
        }
        if (this.keyListener.isKeyDown(KeyListener.KEY_A) ||
            this.keyListener.isKeyDown(KeyListener.KEY_LEFT)) {
            dx = -1;
            this.facingRight = false;
        }
        if (this.keyListener.isKeyDown(KeyListener.KEY_D) ||
            this.keyListener.isKeyDown(KeyListener.KEY_RIGHT)) {
            dx = 1;
            this.facingRight = true;
        }
        if (dx !== 0 && dy !== 0) {
            const length = Math.sqrt(dx * dx + dy * dy);
            dx /= length;
            dy /= length;
        }
        this.isMoving = dx !== 0 || dy !== 0;
        if (!this.isMoving) {
            return;
        }
        const speed = (this.moveSpeed / 1000) * deltaTime;
        const moveX = dx * speed;
        const moveY = dy * speed;
        const newX = this.position.x + moveX;
        if (!this.checkCollisionAt(newX, this.position.y)) {
            this.position.x = newX;
        }
        const newY = this.position.y + moveY;
        if (!this.checkCollisionAt(this.position.x, newY)) {
            this.position.y = newY;
        }
        this.destinationPosition.set(this.position.x, this.position.y);
    }
    checkCollisionAt(x, y) {
        const r = this.collisionRadius;
        const corners = [
            { x: x - r, y: y - r },
            { x: x + r, y: y - r },
            { x: x - r, y: y + r },
            { x: x + r, y: y + r },
        ];
        for (const corner of corners) {
            const tileX = Math.floor(corner.x);
            const tileY = Math.floor(corner.y);
            if (this.grid.getCollision(tileX, tileY)) {
                return true;
            }
        }
        return false;
    }
    playAnimation(deltaTime, startFrame, endFrame, loop) {
        this.frameTimer += (deltaTime / 1000);
        let currentIdx = Math.floor(this.sprite.x / this.sourceFrameWidth);
        if (currentIdx < startFrame || currentIdx > endFrame) {
            currentIdx = startFrame;
            this.sprite.x = currentIdx * this.sourceFrameWidth;
        }
        if (this.frameTimer >= this.frameDuration) {
            this.frameTimer = 0;
            if (currentIdx < endFrame) {
                currentIdx += 1;
                this.sprite.x = currentIdx * this.sourceFrameWidth;
            }
            else if (loop) {
                currentIdx = startFrame;
                this.sprite.x = currentIdx * this.sourceFrameWidth;
            }
            else {
                return true;
            }
        }
        return false;
    }
    handleNumberInput() {
        if (InputMode.isDrawing()) {
            return;
        }
        const digitKeys = [
            KeyListener.KEY_0, KeyListener.KEY_1, KeyListener.KEY_2,
            KeyListener.KEY_3, KeyListener.KEY_4, KeyListener.KEY_5,
            KeyListener.KEY_6, KeyListener.KEY_7, KeyListener.KEY_8, KeyListener.KEY_9,
        ];
        digitKeys.forEach((key, index) => {
            if (this.keyListener.keyPressed(key)) {
                this.currentInput += index.toString();
            }
        });
        if (this.keyListener.keyPressed(KeyListener.KEY_BACKSPACE)) {
            this.currentInput = this.currentInput.slice(0, -1);
        }
        if (this.keyListener.keyPressed(KeyListener.KEY_ENTER) && this.currentInput.length > 0) {
            this.answerSubmitted = true;
            this.triggerAttack();
        }
    }
    render(ctx) {
        const blinkThreshold = this.immunityDuration - this.blinkDuration;
        if (this.immunityTimer > blinkThreshold && Math.floor(this.immunityTimer / 100) % 2 === 0) {
            return;
        }
        const tileSize = this.grid.getTileSize();
        const drawSize = Math.floor(this.zoomSize * this.renderScale);
        const padding = (this.sourceFrameWidth - this.zoomSize) / 2;
        const drawX = Math.floor((this.position.x * tileSize) + (tileSize / 2) - (drawSize / 2));
        const drawY = Math.floor((this.position.y * tileSize) + (tileSize / 2) - (drawSize / 2));
        const sourceX = Math.floor(this.sprite.x) + padding;
        const sourceY = padding;
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        if (!this.facingRight) {
            const centerX = drawX + (drawSize / 2);
            const centerY = drawY + (drawSize / 2);
            ctx.translate(Math.floor(centerX), Math.floor(centerY));
            ctx.scale(-1, 1);
            ctx.drawImage(this.sprite.image, sourceX, sourceY, this.zoomSize, this.zoomSize, Math.floor(-drawSize / 2), Math.floor(-drawSize / 2), drawSize, drawSize);
        }
        else {
            ctx.drawImage(this.sprite.image, sourceX, sourceY, this.zoomSize, this.zoomSize, drawX, drawY, drawSize, drawSize);
        }
        ctx.restore();
        if (this.currentInput.length > 0) {
            ctx.fillStyle = 'white';
            ctx.font = 'bold 16px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(this.currentInput, drawX + drawSize / 2, drawY - 5);
        }
    }
    triggerAttack() {
        this.currentAction = 'attack';
        this.frameTimer = 0;
    }
    triggerHurt() {
        this.currentAction = 'hurt';
        this.frameTimer = 0;
    }
    triggerHeal() {
        this.currentAction = 'heal';
        this.frameTimer = 0;
    }
    triggerShield() {
        this.currentAction = 'shield';
        this.frameTimer = 0;
    }
    triggerTime() {
        this.currentAction = 'time';
        this.frameTimer = 0;
    }
    isImmune() {
        return this.immunityTimer > 0;
    }
    grantImmunity() {
        this.immunityTimer = this.immunityDuration;
    }
    getPosition() {
        return this.position;
    }
    collectKey() {
        this.hasKey = true;
    }
    hasCollectedKey() {
        return this.hasKey;
    }
    applyKnockback(direction, force = 2.5) {
        const knockbackX = this.position.x + direction.x * force;
        const knockbackY = this.position.y + direction.y * force;
        if (!this.checkCollisionAt(knockbackX, knockbackY)) {
            this.position.set(knockbackX, knockbackY);
            this.destinationPosition.set(knockbackX, knockbackY);
        }
    }
    playHurtAnimation() {
        if (this.currentAction !== 'death') {
            this.currentAction = 'hurt';
            this.sprite.x = 26 * this.sourceFrameWidth;
            this.frameTimer = 0;
        }
    }
    getCurrentInput() {
        return this.currentInput;
    }
    clearInput() {
        this.currentInput = '';
    }
    appendDigit(digit) {
        this.currentInput += digit;
    }
    deleteLastDigit() {
        this.currentInput = this.currentInput.slice(0, -1);
    }
    submitAnswer() {
        if (this.currentInput.length > 0) {
            this.answerSubmitted = true;
            this.triggerAttack();
        }
    }
    wasAnswerSubmitted() {
        return this.answerSubmitted;
    }
    resetAnswerSubmitted() {
        this.answerSubmitted = false;
    }
}
//# sourceMappingURL=Player.js.map