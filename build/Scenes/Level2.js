import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import Scene from './Scene.js';
import Player from '../Entities/Player.js';
import Grid from '../Grid.js';
import Floor2 from '../Scenes/TowerFloor2.js';
export default class Level extends Scene {
    player;
    grid;
    floorData;
    keyListener;
    constructor(boardSize) {
        super(boardSize);
        this.keyListener = new KeyListener();
        this.floorData = new Floor2();
        this.grid = new Grid(this.floorData.getColumns(), this.floorData.getRows(), this.floorData.getCollisions());
        const spawnGridPos = new Vector2(7, 8);
        this.player = new Player(this.grid, spawnGridPos, new Vector2(0, 0), boardSize, 3, 4, this.keyListener);
    }
    update(delta) {
        if (this.player) {
            this.player.update(delta);
        }
    }
    render(canvas) {
        const ctx = canvas.getContext('2d');
        const bg = this.floorData.getBackground();
        const renderW = bg.width;
        const renderH = bg.height;
        ctx.save();
        const baseZoom = Math.min(canvas.width / renderW, canvas.height / renderH);
        const zoom = Math.max(1, Math.floor(baseZoom * 1.4));
        ctx.scale(zoom, zoom);
        ctx.imageSmoothingEnabled = false;
        const horizontalShift = 87;
        const verticalShift = 40;
        const offsetX = Math.floor((canvas.width / zoom - renderW) / 2) + horizontalShift;
        const offsetY = Math.floor((canvas.height / zoom - renderH) / 2) + verticalShift;
        ctx.translate(offsetX, offsetY);
        ctx.drawImage(bg, 0, 0, renderW, renderH);
        if (this.player) {
            this.player.render(ctx);
        }
        ctx.restore();
    }
    processInput() { }
    getNextScene() { return null; }
}
//# sourceMappingURL=Level2.js.map