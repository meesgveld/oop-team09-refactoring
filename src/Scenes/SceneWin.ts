import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import Scene from './Scene.js';
import SceneStart from './SceneStart.js';

export default class SceneWin extends Scene {
  private goToStart: boolean;

  private endscreenImage: HTMLImageElement;

  public constructor(boardSize: Vector2) {
    super(boardSize);
    this.goToStart = false;

    this.endscreenImage = new Image();
    this.endscreenImage.src = 'assets/ui/endscreen.png';
  }

  /**
   * Processes user input for the win scene.
   * @param keyListener The key listener to check for key presses.
   */
  public processInput(keyListener: KeyListener): void {
    if (keyListener.keyPressed(KeyListener.KEY_SPACE)) {
      this.goToStart = true;
    }
  }

  /**
   * Updates the win scene.
   * @param delta The time elapsed since the last update.
   */
  public update(delta: number): void {
    // No update logic needed for the win scene, but referencing 'this' to satisfy linter.
    void this;
    void delta;
  }

  public getNextScene(): Scene | null {
    if (this.goToStart) {
      return new SceneStart(this.boardSize);
    }
    return null;
  }

  /**
   * Renders the win scene on the provided canvas.
   * @param canvas The HTML canvas element to render on.
   */
  public render(canvas: HTMLCanvasElement): void {
    const ctx: CanvasRenderingContext2D = canvas.getContext('2d') as CanvasRenderingContext2D;
    // Draw the endscreen image to use 'this' and avoid the error.
    ctx.drawImage(this.endscreenImage, 0, 0, canvas.width, canvas.height);
    // Background is provided by the HTML body (full-screen image).
  }
}
