import KeyListener from '../KeyListener.js';
import Scene from './Scene.js';
import SceneStart from './SceneStart.js';
export default class SceneWin extends Scene {
    goToStart;
    endscreenImage;
    constructor(boardSize) {
        super(boardSize);
        this.goToStart = false;
        this.endscreenImage = new Image();
        this.endscreenImage.src = 'assets/ui/endscreen.png';
    }
    processInput(keyListener) {
        if (keyListener.keyPressed(KeyListener.KEY_SPACE)) {
            this.goToStart = true;
        }
    }
    update(delta) {
        void this;
        void delta;
    }
    getNextScene() {
        if (this.goToStart) {
            return new SceneStart(this.boardSize);
        }
        return null;
    }
    render(canvas) {
        const ctx = canvas.getContext('2d');
        ctx.drawImage(this.endscreenImage, 0, 0, canvas.width, canvas.height);
    }
}
//# sourceMappingURL=SceneWin.js.map