import Scene from "./Scene.js";
import CanvasRenderer from "../CanvasRenderer.js";
import Leaderboard from "./Leaderboard.js";
export default class LeaderboardScene extends Scene {
    leaderboard;
    constructor(boardSize) {
        super(boardSize);
        this.leaderboard = new Leaderboard(boardSize);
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
        CanvasRenderer.writeText(canvas, 'Leaderboard', this.boardSize.x / 2, 100);
        this.leaderboard.render(canvas);
    }
}
//# sourceMappingURL=LeaderboardScene.js.map