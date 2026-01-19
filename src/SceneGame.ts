import CanvasRenderer from './CanvasRenderer.js';
import Game from './Game.js';
import KeyListener from './KeyListener.js';
import Scene from './Scenes/Scene.js';
import SceneStart from './Scenes/SceneStart.js';
import SceneLose from './Scenes/SceneLose.js';
import SceneCredits from './Scenes/SceneCredits.js';
import Level from './Scenes/Level.js';
import Vector2 from './Vector2.js';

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

  public processInput(): void {
    this.currentScene.processInput(this.keyListener);
  }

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

    // For menu/credits screens, use an HTML background image stretched
    // to fill the entire screen. For gameplay, clear it and rely on the
    // canvas with letterboxing.
    if (this.currentScene instanceof SceneStart) {
      this.canvas.style.objectFit = 'fill';
      body.style.backgroundImage = "url('assets/mainscreen.png')";
      body.style.backgroundSize = '100% 100%';
      body.style.backgroundPosition = 'center center';
      body.style.backgroundRepeat = 'no-repeat';
      if (creditsButton) creditsButton.style.display = 'block';
    } else if (this.currentScene instanceof SceneLose) {
      this.canvas.style.objectFit = 'fill';
      body.style.backgroundImage = "url('assets/restartscreen.png')";
      body.style.backgroundSize = '100% 100%';
      body.style.backgroundPosition = 'center center';
      body.style.backgroundRepeat = 'no-repeat';
      if (creditsButton) creditsButton.style.display = 'none';
    } else if (this.currentScene instanceof SceneCredits) {
      this.canvas.style.objectFit = 'fill';
      body.style.backgroundImage = "url('assets/credits.png')";
      body.style.backgroundSize = '100% 100%';
      body.style.backgroundPosition = 'center center';
      body.style.backgroundRepeat = 'no-repeat';
      if (creditsButton) creditsButton.style.display = 'none';
    } else {
      this.canvas.style.objectFit = 'contain';
      body.style.backgroundImage = '';
      body.style.backgroundSize = '';
      body.style.backgroundPosition = '';
      body.style.backgroundRepeat = '';
      if (creditsButton) creditsButton.style.display = 'none';
    }
  }

  public handleCreditsButtonClick(): void {
    if (this.currentScene instanceof SceneStart) {
      (this.currentScene as SceneStart).openCreditsFromUi();
    }
  }

  public render(): void {
    CanvasRenderer.clearCanvas(this.canvas);
    this.currentScene.render(this.canvas);
  }

  public handleCanvasClick(x: number, y: number): void {
    if (this.currentScene instanceof Level) {
      this.currentScene.handleCanvasClick(x, y, this.canvas.width);
    }
    if (this.currentScene instanceof SceneStart) {
      this.currentScene.handleMouseClick(x, y);
    }
  }

  public handleCanvasMouseMove(x: number, y: number): void {
    if (this.currentScene instanceof SceneStart) {
      this.currentScene.handleMouseMove(x, y);
    }
  }
}
