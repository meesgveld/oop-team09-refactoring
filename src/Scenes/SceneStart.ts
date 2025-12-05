import CanvasRenderer from '../CanvasRenderer.js';
import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import Level from './Level.js';
import Scene from './Scene.js';

export default class SceneStart extends Scene {
  private starting: boolean;

  public constructor(boardSize: Vector2) {
    super(boardSize);
    this.starting = false;
  }

  public processInput(keyListener: KeyListener): void {
    if (keyListener.keyPressed(KeyListener.KEY_SPACE)) {
      this.starting = true;
    }
  }

  public update(delta: number): void {
    return;
  }

  public getNextScene(): Scene | null {
    if (this.starting) {
      return new Level(this.boardSize);
    }
    return null;
  }

  public render(canvas: HTMLCanvasElement): void {
    CanvasRenderer.writeText(canvas, 'Press SPACE to start', this.boardSize.x / 2, this.boardSize.y / 2);
  }
}
