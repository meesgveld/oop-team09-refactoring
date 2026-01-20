import CanvasRenderer from '../CanvasRenderer.js';
import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import Scene from './Scene.js';
import SceneStart from './SceneStart.js';

export default class SceneLose extends Scene {
  private restart: boolean;

  private backgroundImage: HTMLImageElement;

  public constructor(boardSize: Vector2) {
    super(boardSize);
    this.restart = false;

    this.backgroundImage = new Image();
    this.backgroundImage.src = 'assets/restartscreen.png';
  }

  public processInput(keyListener: KeyListener): void {
    if (keyListener.keyPressed(KeyListener.KEY_SPACE)) {
      this.restart = true;
    }
  }

  public update(delta: number): void {
    return;
  }

  public getNextScene(): Scene | null {
    if (this.restart) {
      return new SceneStart(this.boardSize);
    }
    return null;
  }

  public render(canvas: HTMLCanvasElement): void {
    const ctx: CanvasRenderingContext2D = canvas.getContext('2d') as CanvasRenderingContext2D;
    // Background is provided by the HTML body (full-screen image).
  }
}
