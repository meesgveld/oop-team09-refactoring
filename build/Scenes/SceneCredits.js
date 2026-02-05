import Scene from './Scene.js';
import SceneStart from './SceneStart.js';
export default class SceneCredits extends Scene {
    goBack;
    constructor(boardSize) {
        super(boardSize);
        this.goBack = false;
    }
    processInput() {
        void this;
    }
    update() {
        void this;
        return;
    }
    getNextScene() {
        if (this.goBack) {
            return new SceneStart(this.boardSize);
        }
        return null;
    }
    render(_canvas) {
    }
    goBackFromUi() {
        this.goBack = true;
    }
}
//# sourceMappingURL=SceneCredits.js.map