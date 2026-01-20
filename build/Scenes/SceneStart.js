import KeyListener from '../KeyListener.js';
import Level from './Level.js';
import Scene from './Scene.js';
import SceneCredits from './SceneCredits.js';
export default class SceneStart extends Scene {
    starting;
    openCredits;
    backgroundImage;
    creditsButtonImage;
    constructor(boardSize) {
        super(boardSize);
        this.starting = false;
        this.openCredits = false;
        this.backgroundImage = new Image();
        this.backgroundImage.src = 'assets/mainscreen.png';
        this.creditsButtonImage = new Image();
        this.creditsButtonImage.src = 'assets/creditsbutton.png';
    }
    processInput(keyListener) {
        if (keyListener.keyPressed(KeyListener.KEY_SPACE)) {
            this.starting = true;
        }
    }
    handleMouseClick(x, y) {
    }
    handleMouseMove(x, y) {
        return;
    }
    update(delta) {
        return;
    }
    getNextScene() {
        if (this.starting) {
            return new Level(this.boardSize);
        }
        if (this.openCredits) {
            return new SceneCredits(this.boardSize);
        }
        return null;
    }
    render(canvas) {
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;
    }
    openCreditsFromUi() {
        this.openCredits = true;
    }
}
//# sourceMappingURL=SceneStart.js.map