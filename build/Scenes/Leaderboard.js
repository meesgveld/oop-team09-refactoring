import Scene from "./Scene.js";
import CanvasRenderer from "../CanvasRenderer.js";
export default class Leaderboard extends Scene {
    constructor(boardSize) {
        super(boardSize);
    }
    processInput() {
        return;
    }
    update() {
        return;
    }
    getNextScene() {
        return null;
    }
    render(canvas) {
        CanvasRenderer.writeText(canvas, 'Leaderboard', this.boardSize.x / 2, this.boardSize.y / 4);
    }
}
//# sourceMappingURL=Leaderboard.js.map