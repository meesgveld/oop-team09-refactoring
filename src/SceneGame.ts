import CanvasRenderer from './CanvasRenderer.js';
import Game from './Game.js';

import KeyListener from './KeyListener.js';
import Scene from './Scenes/Scene.js';
import SceneStart from './Scenes/SceneStart.js';
import Vector2 from './Vector2.js';

export default class SceneGame extends Game {
  private canvas: HTMLCanvasElement;

  private keyListener: KeyListener;

  private currentScene: Scene;

  public constructor(canvas: HTMLCanvasElement) {
    super();
    this.canvas = canvas;
    this.canvas.height = window.innerHeight;
    this.canvas.width = window.innerWidth;
    const boardSize: Vector2 = new Vector2(this.canvas.width, this.canvas.height);
    this.keyListener = new KeyListener();

    this.currentScene = new SceneStart(boardSize);
  }

  /**
   * Process all input. Called from the GameLoop.
   */
  public processInput(): void {
    this.currentScene.processInput(this.keyListener);
  }

  /**
   * Update game state. Called from the GameLoop
   *
   * @param delta time in ms elapsed from the GameLoop
   * @returns true if the game should continue
   */
  public update(delta: number): boolean {
    this.currentScene.update(delta);
    const nextScene: Scene | null = this.currentScene.getNextScene();
    if (nextScene != null) {
      this.currentScene = nextScene;
    }
    return true;
  }

  /**
   * Render all the elements in the screen.
   */
  public render(): void {
    CanvasRenderer.clearCanvas(this.canvas);
    this.currentScene.render(this.canvas);
  }
}
