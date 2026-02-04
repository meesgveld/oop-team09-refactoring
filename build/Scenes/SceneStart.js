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
        this.backgroundImage.src = 'assets/ui/mainscreen.png';
        this.creditsButtonImage = new Image();
        this.creditsButtonImage.src = 'assets/ui/creditsbutton.png';
    }
    processInput(keyListener) {
        if (keyListener.keyPressed(KeyListener.KEY_SPACE)) {
            this.starting = true;
        }
    }
    handleMouseClick(_x, _y) {
        return;
    }
    handleMouseMove(_x, _y) {
        return;
    }
    update(_delta) {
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
        void this;
    }
    openCreditsFromUi() {
        this.openCredits = true;
    }
}
//# sourceMappingURL=SceneStart.js.map