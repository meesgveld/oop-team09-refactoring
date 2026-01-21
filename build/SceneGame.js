import CanvasRenderer from './CanvasRenderer.js';
import Game from './Game.js';
import KeyListener from './KeyListener.js';
import SceneStart from './Scenes/SceneStart.js';
import SceneLose from './Scenes/SceneLose.js';
import SceneCredits from './Scenes/SceneCredits.js';
import Vector2 from './Vector2.js';
export default class SceneGame extends Game {
    canvas;
    keyListener;
    currentScene;
    constructor(canvas) {
        super(canvas);
        this.canvas = canvas;
        this.canvas.width = 608;
        this.canvas.height = 448;
        const boardSize = new Vector2(this.canvas.width, this.canvas.height);
        this.keyListener = new KeyListener();
        this.currentScene = new SceneStart(boardSize);
        this.updateCanvasStyle();
    }
    processInput() {
        this.currentScene.processInput(this.keyListener);
    }
    update(delta) {
        this.currentScene.update(delta);
        const nextScene = this.currentScene.getNextScene();
        if (nextScene != null) {
            this.currentScene = nextScene;
            this.updateCanvasStyle();
        }
        return true;
    }
    updateCanvasStyle() {
        const body = document.body;
        const creditsButton = document.getElementById('credits-button');
        if (this.currentScene instanceof SceneStart) {
            this.canvas.style.objectFit = 'fill';
            body.style.backgroundImage = "url('assets/mainscreen.png')";
            body.style.backgroundSize = '100% 100%';
            body.style.backgroundPosition = 'center center';
            body.style.backgroundRepeat = 'no-repeat';
            if (creditsButton)
                creditsButton.style.display = 'block';
        }
        else if (this.currentScene instanceof SceneLose) {
            this.canvas.style.objectFit = 'fill';
            body.style.backgroundImage = "url('assets/restartscreen.png')";
            body.style.backgroundSize = '100% 100%';
            body.style.backgroundPosition = 'center center';
            body.style.backgroundRepeat = 'no-repeat';
            if (creditsButton)
                creditsButton.style.display = 'none';
        }
        else if (this.currentScene instanceof SceneCredits) {
            this.canvas.style.objectFit = 'fill';
            body.style.backgroundImage = "url('assets/creditsscreen.png')";
            body.style.backgroundSize = '100% 100%';
            body.style.backgroundPosition = 'center center';
            body.style.backgroundRepeat = 'no-repeat';
            if (creditsButton)
                creditsButton.style.display = 'block';
        }
        else {
            this.canvas.style.objectFit = 'contain';
            body.style.backgroundImage = '';
            body.style.backgroundSize = '';
            body.style.backgroundPosition = '';
            body.style.backgroundRepeat = '';
            if (creditsButton)
                creditsButton.style.display = 'none';
        }
    }
    handleCreditsButtonClick() {
        if (this.currentScene instanceof SceneStart) {
            this.currentScene.openCreditsFromUi();
        }
        else if (this.currentScene instanceof SceneCredits) {
            this.currentScene.goBackFromUi();
        }
    }
    render() {
        CanvasRenderer.clearCanvas(this.canvas);
        this.currentScene.render(this.canvas);
    }
}
//# sourceMappingURL=SceneGame.js.map