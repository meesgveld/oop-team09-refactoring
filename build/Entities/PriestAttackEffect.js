import Vector2 from '../Vector2.js';
import Sprite from '../Sprite.js';
import CanvasRenderer from '../CanvasRenderer.js';
export default class PriestAttackEffect {
    sprite;
    position;
    frameTimer = 0;
    frameDuration = 0.08;
    currentFrame = 0;
    totalFrames = 8;
    frameWidth = 100;
    frameHeight = 100;
    isFinished = false;
    constructor(position) {
        this.position = new Vector2(position.x, position.y);
        this.sprite = new Sprite(0, 0, this.frameWidth, this.frameHeight, CanvasRenderer.loadNewImage('assets/Magic(projectile)/Priest-Attack_effect.png'));
    }
    update(deltaTime) {
        if (this.isFinished) {
            return;
        }
        this.frameTimer += deltaTime / 1000;
        if (this.frameTimer >= this.frameDuration) {
            this.frameTimer = 0;
            this.currentFrame += 1;
            if (this.currentFrame >= this.totalFrames) {
                this.isFinished = true;
            }
        }
    }
    render(ctx) {
        if (this.isFinished) {
            return;
        }
        const tileSize = 16;
        const drawSize = 48;
        const drawX = this.position.x * tileSize + tileSize / 2 - drawSize / 2;
        const drawY = this.position.y * tileSize + tileSize / 2 - drawSize / 2;
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(this.sprite.image, this.currentFrame * this.frameWidth, 0, this.frameWidth, this.frameHeight, drawX, drawY, drawSize, drawSize);
        ctx.restore();
    }
    isDone() {
        return this.isFinished;
    }
}
//# sourceMappingURL=PriestAttackEffect.js.map