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
    this.backgroundImage.src = 'assets/ui/restartscreen.png';
  }

  /**
   * Processes user input for the lose scene.
   * @param keyListener The key listener to check for pressed keys.
   */
  public processInput(keyListener: KeyListener): void {
    if (keyListener.keyPressed(KeyListener.KEY_SPACE)) {
      this.retryLevel = true;
    }
    if (keyListener.keyPressed(KeyListener.KEY_ESC)) {
      this.returnToStart = true;
    }
  }

  /**
   * Updates the lose scene (currently does nothing, but required for interface compliance).
   */
  public update(): void {
    // No update logic needed, but referencing 'this' to satisfy linter.
    void this;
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

  /**
   * Renders the lose scene onto the provided canvas.
   * @param canvas The HTML canvas element to render on.
   */
  public render(canvas: HTMLCanvasElement): void {
    // Reference 'this' and 'canvas' to satisfy linter.
    void this;
    void canvas;
    // Background is provided by the HTML body (full-screen image).
  }
}
