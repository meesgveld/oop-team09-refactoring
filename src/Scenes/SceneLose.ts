import CanvasRenderer from '../CanvasRenderer.js';
import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import Scene from './Scene.js';
import SceneStart from './SceneStart.js';

export default class SceneLose extends Scene {
  private restart: boolean;

  public constructor(boardSize: Vector2) {
    super(boardSize);
    this.restart = false;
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
    CanvasRenderer.writeText(canvas, 'You Lose!', this.boardSize.x / 2, this.boardSize.y / 2 - 50);
    CanvasRenderer.writeText(canvas, 'Press SPACE to restart', this.boardSize.x / 2, this.boardSize.y / 2);
  }
}
