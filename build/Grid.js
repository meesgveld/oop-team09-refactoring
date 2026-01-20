export default class Grid {
    tileSize = 16;
    columns;
    rows;
    width;
    height;
    collision;
    constructor(columns, rows, collision) {
        this.columns = columns;
        this.rows = rows;
        this.collision = collision;
        this.width = this.tileSize * columns;
        this.height = this.tileSize * rows;
    }
    getTileSize() {
        return this.tileSize;
    }
    getCollision(col, row) {
        if (col < 0 || col >= this.columns || row < 0 || row >= this.rows) {
            return true;
        }
        if (this.collision[this.columns * row + col] === 1) {
            return true;
        }
        return false;
    }
    getColumns() {
        return this.columns;
    }
    getRows() {
        return this.rows;
    }
    getWidth() {
        return this.width;
    }
    getHeight() {
        return this.height;
    }
}
//# sourceMappingURL=Grid.js.map