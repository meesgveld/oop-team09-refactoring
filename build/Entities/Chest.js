import CanvasRenderer from '../CanvasRenderer.js';
export default class Chest {
    position;
    opened = false;
    keyCollected = false;
    closedImage;
    openedImage;
    keyImage;
    keyAnimationTimer = 0;
    keyAnimationDuration = 1000;
    player = null;
    constructor(position) {
        this.position = position;
        this.closedImage = CanvasRenderer.loadNewImage('assets/objects/ChestClosed.png');
        this.openedImage = CanvasRenderer.loadNewImage('assets/objects/ChestOpen.png');
        this.keyImage = CanvasRenderer.loadNewImage('assets/ui/Key.png');
    }
    isOpen() {
        return this.opened;
    }
    update(delta, player, canOpen = true) {
        if (!this.opened) {
            if (!canOpen) {
                return;
            }
            const dx = Math.abs(player.getPosition().x - this.position.x);
            const dy = Math.abs(player.getPosition().y - this.position.y);
            if (dx <= 1.0 && dy <= 1.0) {
                this.opened = true;
                this.player = player;
            }
            return;
        }
        if (this.opened && !this.keyCollected) {
            this.keyAnimationTimer += delta;
            if (this.keyAnimationTimer >= this.keyAnimationDuration && this.player) {
                this.keyCollected = true;
                this.player.collectKey();
            }
        }
    }
    render(ctx, tileSize) {
        const size = tileSize * 2;
        ctx.drawImage(this.opened ? this.openedImage : this.closedImage, this.position.x * tileSize - tileSize / 2, this.position.y * tileSize - tileSize / 2, size, size);
        if (this.opened && !this.keyCollected) {
            const progress = this.keyAnimationTimer / this.keyAnimationDuration;
            const floatUp = progress * 30;
            const alpha = 1 - (progress * 0.3);
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.drawImage(this.keyImage, this.position.x * tileSize - tileSize / 2, this.position.y * tileSize - floatUp - tileSize / 2, size, size);
            ctx.restore();
        }
    }
}
//# sourceMappingURL=Chest.js.map