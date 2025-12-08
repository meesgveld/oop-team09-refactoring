import CanvasRenderer from '../CanvasRenderer.js';
import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import Scene from './Scene.js';
import SceneLose from './SceneLose.js';
import SceneWin from './SceneWin.js';

export default class Level extends Scene {
  private timer: number;

  private winning: boolean;

  public constructor(boardSize: Vector2) {
    super(boardSize);
    this.timer = 5000;
    this.winning = false;
  }

  public processInput(keyListener: KeyListener): void {
    if (keyListener.keyPressed(KeyListener.KEY_X)) {
      this.winning = true;
    }
  }

  public update(delta: number): void {
    this.timer -= delta;
    return;
  }

  public getNextScene(): Scene | null {
    if (this.winning) {
      return new SceneWin(this.boardSize);
    }
    if (this.timer <= 0) {
      return new SceneLose(this.boardSize);
    }
    return null;
  }

  public render(canvas: HTMLCanvasElement): void {
    CanvasRenderer.writeText(canvas, 'Press X to win', this.boardSize.x / 2, this.boardSize.y / 2 - 50);
    CanvasRenderer.writeText(canvas, 'Time left: ' + Math.ceil(this.timer / 1000), this.boardSize.x / 2, this.boardSize.y / 2);
  }
}
