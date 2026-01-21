import KeyListener from '../KeyListener.js';
import Scene from './Scene.js';
import SceneStart from './SceneStart.js';
import Level from './Level.js';
export default class SceneLose extends Scene {
    retryLevel;
    returnToStart;
    floorNumber;
    backgroundImage;
    constructor(boardSize, floorNumber = 1) {
        super(boardSize);
        this.retryLevel = false;
        this.returnToStart = false;
        this.floorNumber = floorNumber;
        this.backgroundImage = new Image();
        this.backgroundImage.src = 'assets/ui/restartscreen.png';
    }
    processInput(keyListener) {
        if (keyListener.keyPressed(KeyListener.KEY_SPACE)) {
            this.retryLevel = true;
        }
        if (keyListener.keyPressed(KeyListener.KEY_ESC)) {
            this.returnToStart = true;
        }
    }
    update() {
        void this;
    }
    getNextScene() {
        if (this.retryLevel) {
            return new Level(this.boardSize, this.floorNumber);
        }
        if (this.returnToStart) {
            return new SceneStart(this.boardSize);
        }
        return null;
    }
    render(canvas) {
        void this;
        void canvas;
    }
}
//# sourceMappingURL=SceneLose.js.map