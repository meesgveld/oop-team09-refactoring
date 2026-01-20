import KeyListener from '../KeyListener.js';
import Scene from './Scene.js';
import SceneStart from './SceneStart.js';
export default class SceneLose extends Scene {
    restart;
    backgroundImage;
    constructor(boardSize) {
        super(boardSize);
        this.restart = false;
        this.backgroundImage = new Image();
        this.backgroundImage.src = 'assets/restartscreen.png';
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
        const ctx = canvas.getContext('2d');
    }
}
//# sourceMappingURL=SceneLose.js.map