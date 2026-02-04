import Vector2 from '../Vector2.js';
import Scene from './Scene.js';
import SceneStart from './SceneStart.js';

export default class SceneCredits extends Scene {
  private goBack: boolean;

  public constructor(boardSize: Vector2) {
    super(boardSize);
    this.goBack = false;
  }

  /**
   * Handles input for the credits scene.
   * Navigation is handled via the HTML credits button only.
   */
  public processInput(): void {
    // Navigation handled via HTML credits button only
    // Method intentionally left blank as navigation is handled via UI
    void this;
  }

  /**
   * Updates the credits scene.
   * Currently, no update logic is required.
   */
  public update(): void {
    // No update logic needed for credits scene
    void this;
    return;
  }

  public getNextScene(): Scene | null {
    if (this.goBack) {
      return new SceneStart(this.boardSize);
    }
    return null;
  }

  /**
   * Renders the credits scene onto the canvas.
   * Background is provided by the HTML body (full-screen image set in SceneGame).
   * @param canvas The HTML canvas element to render on.
   */
  // eslint-disable-next-line class-methods-use-this, @typescript-eslint/no-unused-vars
  public render(_canvas: HTMLCanvasElement): void {
    // Background is provided by the HTML body (full-screen image).
    // No canvas rendering needed - keeps images crisp without scaling issues.
  }

  /**
   * Sets the goBack flag to true, indicating the user wants to return from the credits scene.
   */
  public goBackFromUi(): void {
    this.goBack = true;
  }
}
