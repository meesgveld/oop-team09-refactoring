import Vector2 from '../Vector2.js';
import CanvasRenderer from '../CanvasRenderer.js';
export default class GameObject {
    position;
    image;
    constructor(path, x, y) {
        this.position = new Vector2(x, y);
        this.image = CanvasRenderer.loadNewImage(path);
    }
    render(ctx, tileSize) {
        ctx.drawImage(this.image, this.position.x * tileSize, this.position.y * tileSize, tileSize, tileSize);
    }
}
//# sourceMappingURL=GameObject.js.map