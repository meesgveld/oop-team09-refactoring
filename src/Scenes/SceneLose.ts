import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import Scene from './Scene.js';
import SceneStart from './SceneStart.js';
import Level from './Level.js';

export default class SceneLose extends Scene {
  private retryLevel: boolean;

  private returnToStart: boolean;

  private floorNumber: number;

  private backgroundImage: HTMLImageElement;

  public constructor(boardSize: Vector2, floorNumber: number = 1) {
    super(boardSize);
    this.retryLevel = false;
    this.returnToStart = false;
    this.floorNumber = floorNumber;

    this.backgroundImage = new Image();
    this.backgroundImage.src = 'assets/restartscreen.png';
  }

  public processInput(keyListener: KeyListener): void {
    if (keyListener.keyPressed(KeyListener.KEY_SPACE)) {
      this.retryLevel = true;
    }
    if (keyListener.keyPressed(KeyListener.KEY_ESC)) {
      this.returnToStart = true;
    }
  }

  public update(delta: number): void {
    return;
  }

  public getNextScene(): Scene | null {
    if (this.retryLevel) {
      return new Level(this.boardSize, this.floorNumber);
    }
    if (this.returnToStart) {
      return new SceneStart(this.boardSize);
    }
    return null;
  }

  public render(canvas: HTMLCanvasElement): void {
    const ctx: CanvasRenderingContext2D = canvas.getContext('2d') as CanvasRenderingContext2D;
    // Background is provided by the HTML body (full-screen image).
  }
}
