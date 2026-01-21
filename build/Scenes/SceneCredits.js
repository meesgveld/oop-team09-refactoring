import Scene from './Scene.js';
import SceneStart from './SceneStart.js';
export default class SceneCredits extends Scene {
    goBack;
    creditsImage;
    constructor(boardSize) {
        super(boardSize);
        this.goBack = false;
        this.creditsImage = new Image();
        this.creditsImage.src = 'assets/ui/creditsscreen.png';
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
    render(canvas) {
        const ctx = canvas.getContext('2d');
        if (this.creditsImage.complete && this.creditsImage.naturalWidth !== 0) {
            ctx.drawImage(this.creditsImage, 0, 0, canvas.width, canvas.height);
        }
    }
    goBackFromUi() {
        this.goBack = true;
    }
}
//# sourceMappingURL=SceneCredits.js.map