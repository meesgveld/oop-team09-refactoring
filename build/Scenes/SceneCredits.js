import Scene from './Scene.js';
import SceneStart from './SceneStart.js';
export default class SceneCredits extends Scene {
    goBack;
    creditsImage;
    constructor(boardSize) {
        super(boardSize);
        this.goBack = false;
        this.creditsImage = new Image();
        this.creditsImage.src = 'assets/creditsscreen.png';
    }
    processInput(keyListener) {
    }
    update(delta) {
        return;
    }
    getNextScene() {
        if (this.goBack) {
            return new SceneStart(this.boardSize);
        }
        return null;
    }
    render(canvas) {
        const ctx = canvas.getContext('2d');
    }
    goBackFromUi() {
        this.goBack = true;
    }
}
//# sourceMappingURL=SceneCredits.js.map