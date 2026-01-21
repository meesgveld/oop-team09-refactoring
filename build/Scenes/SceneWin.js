import CanvasRenderer from '../CanvasRenderer.js';
import KeyListener from '../KeyListener.js';
import Scene from './Scene.js';
import SceneStart from './SceneStart.js';
export default class SceneWin extends Scene {
    restart;
    constructor(boardSize) {
        super(boardSize);
        this.restart = false;
    }
    processInput(keyListener) {
        if (keyListener.keyPressed(KeyListener.KEY_SPACE)) {
            this.restart = true;
        }
    }
    update(delta) {
        return;
    }
    getNextScene() {
        if (this.restart) {
            return new SceneStart(this.boardSize);
        }
        return null;
    }
    render(canvas) {
        CanvasRenderer.writeText(canvas, 'You Win!', this.boardSize.x / 2, this.boardSize.y / 2 - 50);
        CanvasRenderer.writeText(canvas, 'Press SPACE to restart', this.boardSize.x / 2, this.boardSize.y / 2);
    }
}
//# sourceMappingURL=SceneWin.js.map