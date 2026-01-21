import CanvasRenderer from '../CanvasRenderer.js';
export default class Key {
    position;
    collected = false;
    animationTimer = 0;
    animationDuration = 1000;
    keyImage;
    player;
    constructor(position, player) {
        this.position = position;
        this.player = player;
        this.keyImage = CanvasRenderer.loadNewImage('assets/Key.png');
    }
    update(delta) {
        if (this.collected) {
            return;
        }
        this.animationTimer += delta;
        if (this.animationTimer >= this.animationDuration) {
            this.collected = true;
            this.player.collectKey();
        }
    }
    renderWorld(ctx, tileSize) {
        if (this.collected) {
            return;
        }
        const progress = this.animationTimer / this.animationDuration;
        const floatUp = progress * 30;
        const alpha = 1 - (progress * 0.3);
        const size = tileSize * 2;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.drawImage(this.keyImage, this.position.x * tileSize - tileSize / 2, this.position.y * tileSize - floatUp - tileSize / 2, size, size);
        ctx.restore();
    }
    isCollected() {
        return this.collected;
    }
}
//# sourceMappingURL=Key.js.map