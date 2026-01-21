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
    this.creditsImage.src = 'assets/ui/creditsscreen.png';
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
   * Draws the credits image if available.
   * @param canvas The HTML canvas element to render on.
   */
  public render(canvas: HTMLCanvasElement): void {
    const ctx: CanvasRenderingContext2D = canvas.getContext('2d') as CanvasRenderingContext2D;
    // Draw the credits image if it's loaded
    if (this.creditsImage.complete && this.creditsImage.naturalWidth !== 0) {
      ctx.drawImage(this.creditsImage, 0, 0, canvas.width, canvas.height);
    }
    // Background is provided by the HTML body (full-screen image).
  }

  /**
   * Sets the goBack flag to true, indicating the user wants to return from the credits scene.
   */
  public goBackFromUi(): void {
    this.goBack = true;
  }
}
