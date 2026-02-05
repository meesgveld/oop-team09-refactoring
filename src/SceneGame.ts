import CanvasRenderer from './CanvasRenderer.js';
import Game from './Game.js';
import KeyListener from './KeyListener.js';
import Scene from './Scenes/Scene.js';
import SceneStart from './Scenes/SceneStart.js';
import SceneLose from './Scenes/SceneLose.js';
import SceneCredits from './Scenes/SceneCredits.js';
import SceneWin from './Scenes/SceneWin.js';
import Level from './Scenes/Level.js';
import Vector2 from './Vector2.js';
import InputMode from './InputMode.js';

export default class SceneGame extends Game {
  protected override canvas: HTMLCanvasElement;

  private keyListener: KeyListener;

  private currentScene: Scene;

  public constructor(canvas: HTMLCanvasElement) {
    super(canvas);
    this.canvas = canvas;

    this.canvas.width = 608;
    this.canvas.height = 448;

    const boardSize: Vector2 = new Vector2(this.canvas.width, this.canvas.height);
    this.keyListener = new KeyListener();

    this.currentScene = new SceneStart(boardSize);
    this.updateCanvasStyle();
  }

  /**
   * Processes input for the current scene using the key listener.
   */
  public processInput(): void {
    this.currentScene.processInput(this.keyListener);
  }

  /**
   * Updates the current scene and checks for scene transitions.
   * @param delta - The time elapsed since the last update.
   * @returns true if the update was successful.
   */
  public update(delta: number): boolean {
    this.currentScene.update(delta);
    const nextScene: Scene | null = this.currentScene.getNextScene();
    if (nextScene != null) {
      this.currentScene = nextScene;
      this.updateCanvasStyle();
    }
    return true;
  }

  private updateCanvasStyle(): void {
    const body: HTMLBodyElement = document.body as HTMLBodyElement;
    const creditsButton: HTMLButtonElement | null = document.getElementById('credits-button') as HTMLButtonElement | null;
    const keyboardBtn: HTMLButtonElement | null = document.getElementById('keyboard-mode-btn') as HTMLButtonElement | null;
    const pencilBtn: HTMLButtonElement | null = document.getElementById('pencil-mode-btn') as HTMLButtonElement | null;
    const drawingCanvas: HTMLElement | null = document.getElementById('drawing-canvas');
    const backspaceBtn: HTMLElement | null = document.getElementById('backspace-btn');

    // Update mode button visibility based on current mode
    this.updateModeButtons();

    // Hide drawing canvas on non-Level scenes
    const isLevelScene: boolean = this.currentScene instanceof Level;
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
      // Show mode button on start screen
      if (keyboardBtn && pencilBtn) {
        if (InputMode.isKeyboard()) {
          keyboardBtn.style.display = 'block';
          pencilBtn.style.display = 'none';
        } else {
          keyboardBtn.style.display = 'none';
          pencilBtn.style.display = 'block';
        }
      }
    } else if (this.currentScene instanceof SceneLose) {
      this.canvas.style.objectFit = 'fill';
      body.style.backgroundImage = 'url(\'assets/ui/restartscreen.png\')';
      body.style.backgroundSize = '100% 100%';
      body.style.backgroundPosition = 'center center';
      body.style.backgroundRepeat = 'no-repeat';
      if (creditsButton) {
        creditsButton.style.display = 'none';
      }
      // Hide mode buttons
      if (keyboardBtn) {
        keyboardBtn.style.display = 'none';
      }
      if (pencilBtn) {
        pencilBtn.style.display = 'none';
      }
    } else if (this.currentScene instanceof SceneCredits) {
      this.canvas.style.objectFit = 'fill';
      body.style.backgroundImage = 'url(\'assets/ui/creditsscreen.png\')';
      body.style.backgroundSize = '100% 100%';
      body.style.backgroundPosition = 'center center';
      body.style.backgroundRepeat = 'no-repeat';
      if (creditsButton) {
        creditsButton.style.display = 'block';
      }
      // Hide mode buttons
      if (keyboardBtn) {
        keyboardBtn.style.display = 'none';
      }
      if (pencilBtn) {
        pencilBtn.style.display = 'none';
      }
    } else if (this.currentScene instanceof SceneWin) {
      this.canvas.style.objectFit = 'fill';
      body.style.backgroundImage = 'url(\'assets/ui/endscreen.png\')';
      body.style.backgroundSize = '100% 100%';
      body.style.backgroundPosition = 'center center';
      body.style.backgroundRepeat = 'no-repeat';
      if (creditsButton) {
        creditsButton.style.display = 'none';
      }
      // Hide mode buttons
      if (keyboardBtn) {
        keyboardBtn.style.display = 'none';
      }
      if (pencilBtn) {
        pencilBtn.style.display = 'none';
      }
    } else {
      this.canvas.style.objectFit = 'contain';
      body.style.backgroundImage = '';
      body.style.backgroundSize = '';
      body.style.backgroundPosition = '';
      body.style.backgroundRepeat = '';
      if (creditsButton) {
        creditsButton.style.display = 'none';
      }
      // Hide mode buttons during gameplay
      if (keyboardBtn) {
        keyboardBtn.style.display = 'none';
      }
      if (pencilBtn) {
        pencilBtn.style.display = 'none';
      }
    }
  }

  /**
   * Updates the mode button visibility based on current input mode.
   */
  public updateModeButtons(): void {
    const keyboardBtn: HTMLButtonElement | null = document.getElementById('keyboard-mode-btn') as HTMLButtonElement | null;
    const pencilBtn: HTMLButtonElement | null = document.getElementById('pencil-mode-btn') as HTMLButtonElement | null;

    if (this.currentScene instanceof SceneStart) {
      if (keyboardBtn && pencilBtn) {
        if (InputMode.isKeyboard()) {
          keyboardBtn.style.display = 'block';
          pencilBtn.style.display = 'none';
        } else {
          keyboardBtn.style.display = 'none';
          pencilBtn.style.display = 'block';
        }
      }
    }
  }

  /**
   * Handles the click event for the credits button, toggling between credits and start scenes.
   */
  public handleCreditsButtonClick(): void {
    if (this.currentScene instanceof SceneStart) {
      (this.currentScene as SceneStart).openCreditsFromUi();
    } else if (this.currentScene instanceof SceneCredits) {
      (this.currentScene as SceneCredits).goBackFromUi();
    }
  }

  /**
   * Handles the input mode toggle button click.
   */
  public handleModeButtonClick(): void {
    InputMode.toggle();
    this.updateModeButtons();
  }

  /**
   * Handles mouse click events on the canvas and delegates to the current scene.
   * @param x - The x-coordinate of the mouse click.
   * @param y - The y-coordinate of the mouse click.
   */
  public handleCanvasClick(x: number, y: number): void {
    if (this.currentScene instanceof SceneStart) {
      (this.currentScene as SceneStart).handleMouseClick(x, y);
    } else if (this.currentScene instanceof Level) {
      (this.currentScene as Level).handleClick(x, y);
    }
  }

  /**
   * Renders the current scene onto the canvas.
   */
  public render(): void {
    CanvasRenderer.clearCanvas(this.canvas);
    this.currentScene.render(this.canvas);
  }
}
