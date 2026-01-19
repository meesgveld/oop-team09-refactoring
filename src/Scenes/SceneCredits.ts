import CanvasRenderer from '../CanvasRenderer.js';
import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import Scene from './Scene.js';
import SceneStart from './SceneStart.js';

export default class SceneCredits extends Scene {
  private goBack: boolean;

  private creditsImage: HTMLImageElement;

  public constructor(boardSize: Vector2) {
    super(boardSize);
    this.goBack = false;

    this.creditsImage = new Image();
    this.creditsImage.src = 'assets/credits.png';
  }

  public processInput(keyListener: KeyListener): void {
    if (keyListener.keyPressed(KeyListener.KEY_SPACE)) {
      this.goBack = true;
    }
  }

  public update(delta: number): void {
    return;
  }

  public getNextScene(): Scene | null {
    if (this.goBack) {
      return new SceneStart(this.boardSize);
    }
    return null;
  }

  public render(canvas: HTMLCanvasElement): void {
    const ctx: CanvasRenderingContext2D = canvas.getContext('2d') as CanvasRenderingContext2D;
    // Background is provided by the HTML body (full-screen image).
  }
}
