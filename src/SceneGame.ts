import CanvasRenderer from './CanvasRenderer.js';
import Game from './Game.js';
import KeyListener from './KeyListener.js';
import Scene from './Scenes/Scene.js';
import SceneStart from './Scenes/SceneStart.js';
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
  }

  public processInput(): void {
    this.currentScene.processInput(this.keyListener);
  }

  public update(delta: number): boolean {
    this.currentScene.update(delta);
    const nextScene: Scene | null = this.currentScene.getNextScene();
    if (nextScene != null) {
      this.currentScene = nextScene;
    }
    return true;
  }

  public render(): void {
    CanvasRenderer.clearCanvas(this.canvas);
    this.currentScene.render(this.canvas);
  }
}
