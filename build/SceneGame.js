import CanvasRenderer from './CanvasRenderer.js';
import Game from './Game.js';
import KeyListener from './KeyListener.js';
import SceneStart from './Scenes/SceneStart.js';
import SceneLose from './Scenes/SceneLose.js';
import SceneCredits from './Scenes/SceneCredits.js';
import SceneWin from './Scenes/SceneWin.js';
import Level from './Scenes/Level.js';
import Vector2 from './Vector2.js';
import InputMode from './InputMode.js';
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
        const keyboardBtn = document.getElementById('keyboard-mode-btn');
        const pencilBtn = document.getElementById('pencil-mode-btn');
        const drawingCanvas = document.getElementById('drawing-canvas');
        const backspaceBtn = document.getElementById('backspace-btn');
        this.updateModeButtons();
        const isLevelScene = this.currentScene instanceof Level;
        if (!isLevelScene) {
            if (drawingCanvas) {
                drawingCanvas.style.display = 'none';
            }
            if (backspaceBtn) {
                backspaceBtn.style.display = 'none';
            }
        }
        if (this.currentScene instanceof SceneStart) {
            this.canvas.style.objectFit = 'fill';
            body.style.backgroundImage = 'url(\'assets/ui/mainscreen.png\')';
            body.style.backgroundSize = '100% 100%';
            body.style.backgroundPosition = 'center center';
            body.style.backgroundRepeat = 'no-repeat';
            if (creditsButton) {
                creditsButton.style.display = 'block';
            }
            if (keyboardBtn && pencilBtn) {
                if (InputMode.isKeyboard()) {
                    keyboardBtn.style.display = 'block';
                    pencilBtn.style.display = 'none';
                }
                else {
                    keyboardBtn.style.display = 'none';
                    pencilBtn.style.display = 'block';
                }
            }
        }
        else if (this.currentScene instanceof SceneLose) {
            this.canvas.style.objectFit = 'fill';
            body.style.backgroundImage = 'url(\'assets/ui/restartscreen.png\')';
            body.style.backgroundSize = '100% 100%';
            body.style.backgroundPosition = 'center center';
            body.style.backgroundRepeat = 'no-repeat';
            if (creditsButton) {
                creditsButton.style.display = 'none';
            }
            if (keyboardBtn) {
                keyboardBtn.style.display = 'none';
            }
            if (pencilBtn) {
                pencilBtn.style.display = 'none';
            }
        }
        else if (this.currentScene instanceof SceneCredits) {
            this.canvas.style.objectFit = 'fill';
            body.style.backgroundImage = 'url(\'assets/ui/creditsscreen.png\')';
            body.style.backgroundSize = '100% 100%';
            body.style.backgroundPosition = 'center center';
            body.style.backgroundRepeat = 'no-repeat';
            if (creditsButton) {
                creditsButton.style.display = 'block';
            }
            if (keyboardBtn) {
                keyboardBtn.style.display = 'none';
            }
            if (pencilBtn) {
                pencilBtn.style.display = 'none';
            }
        }
        else if (this.currentScene instanceof SceneWin) {
            this.canvas.style.objectFit = 'fill';
            body.style.backgroundImage = 'url(\'assets/ui/endscreen.png\')';
            body.style.backgroundSize = '100% 100%';
            body.style.backgroundPosition = 'center center';
            body.style.backgroundRepeat = 'no-repeat';
            if (creditsButton) {
                creditsButton.style.display = 'none';
            }
            if (keyboardBtn) {
                keyboardBtn.style.display = 'none';
            }
            if (pencilBtn) {
                pencilBtn.style.display = 'none';
            }
        }
        else {
            this.canvas.style.objectFit = 'contain';
            body.style.backgroundImage = '';
            body.style.backgroundSize = '';
            body.style.backgroundPosition = '';
            body.style.backgroundRepeat = '';
            if (creditsButton) {
                creditsButton.style.display = 'none';
            }
            if (keyboardBtn) {
                keyboardBtn.style.display = 'none';
            }
            if (pencilBtn) {
                pencilBtn.style.display = 'none';
            }
        }
    }
    updateModeButtons() {
        const keyboardBtn = document.getElementById('keyboard-mode-btn');
        const pencilBtn = document.getElementById('pencil-mode-btn');
        if (this.currentScene instanceof SceneStart) {
            if (keyboardBtn && pencilBtn) {
                if (InputMode.isKeyboard()) {
                    keyboardBtn.style.display = 'block';
                    pencilBtn.style.display = 'none';
                }
                else {
                    keyboardBtn.style.display = 'none';
                    pencilBtn.style.display = 'block';
                }
            }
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
    handleModeButtonClick() {
        InputMode.toggle();
        this.updateModeButtons();
    }
    handleCanvasClick(x, y) {
        if (this.currentScene instanceof SceneStart) {
            this.currentScene.handleMouseClick(x, y);
        }
        else if (this.currentScene instanceof Level) {
            this.currentScene.handleClick(x, y);
        }
    }
    render() {
        CanvasRenderer.clearCanvas(this.canvas);
        this.currentScene.render(this.canvas);
    }
}
//# sourceMappingURL=SceneGame.js.map