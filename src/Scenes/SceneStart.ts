import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import Level from './Level.js';
import Scene from './Scene.js';
import SceneCredits from './SceneCredits.js';

export default class SceneStart extends Scene {
  private starting: boolean;

  private openCredits: boolean;

  private backgroundImage: HTMLImageElement;

  private creditsButtonImage: HTMLImageElement;

  public constructor(boardSize: Vector2) {
    super(boardSize);
    this.starting = false;
    this.openCredits = false;

    this.backgroundImage = new Image();
    this.backgroundImage.src = 'assets/ui/mainscreen.png';
    this.creditsButtonImage = new Image();
    this.creditsButtonImage.src = 'assets/ui/creditsbutton.png';
  }

  /**
   * Processes keyboard input for scene navigation
   * @param keyListener - The key listener to check for input
   */
  public processInput(keyListener: KeyListener): void {
    if (keyListener.keyPressed(KeyListener.KEY_SPACE)) {
      this.starting = true;
    }
  }

  /**
   * Handles mouse click events (unused, mode buttons are now in HTML)
   * @param _x - The x coordinate (unused)
   * @param _y - The y coordinate (unused)
   */
  // eslint-disable-next-line class-methods-use-this, @typescript-eslint/no-unused-vars
  public handleMouseClick(_x: number, _y: number): void {
    return;
  }

  /**
   * Handles mouse move events (unused but required by interface)
   * @param _x - The x coordinate (unused)
   * @param _y - The y coordinate (unused)
   */
  // eslint-disable-next-line class-methods-use-this, @typescript-eslint/no-unused-vars
  public handleMouseMove(_x: number, _y: number): void {
    return;
  }

  /**
   * Updates the scene state
   * @param _delta - Time elapsed since last frame (unused)
   */
  // eslint-disable-next-line class-methods-use-this, @typescript-eslint/no-unused-vars
  public update(_delta: number): void {
    return;
  }

  /**
   * Gets the next scene to transition to
   * @returns The next scene or null if no transition
   */
  public getNextScene(): Scene | null {
    if (this.starting) {
      return new Level(this.boardSize);
    }
    if (this.openCredits) {
      return new SceneCredits(this.boardSize);
    }
    return null;
  }

  /**
   * Renders the scene
   * @param canvas - The HTML canvas element
   */
  public render(canvas: HTMLCanvasElement): void {
    const ctx: CanvasRenderingContext2D = canvas.getContext('2d') as CanvasRenderingContext2D;
    ctx.imageSmoothingEnabled = false;
    // All visual start UI is handled via the HTML background and HTML buttons.
    void this;
  }

  /**
   * Opens the credits scene from UI button
   */
  public openCreditsFromUi(): void {
    this.openCredits = true;
  }
}
