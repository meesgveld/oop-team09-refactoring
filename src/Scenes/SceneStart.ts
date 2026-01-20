import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import InputMode from '../InputMode.js';
import Level from './Level.js';
import Scene from './Scene.js';
import SceneCredits from './SceneCredits.js';

export default class SceneStart extends Scene {
  private starting: boolean;

  private openCredits: boolean;

  private backgroundImage: HTMLImageElement;

  private creditsButtonImage: HTMLImageElement;

  private keyboardIcon: HTMLImageElement;

  private pencilIcon: HTMLImageElement;

  private inputModeButtonBounds: { x: number; y: number; width: number; height: number };

  public constructor(boardSize: Vector2) {
    super(boardSize);
    this.starting = false;
    this.openCredits = false;

    this.backgroundImage = new Image();
    this.backgroundImage.src = 'assets/mainscreen.png';
    this.creditsButtonImage = new Image();
    this.creditsButtonImage.src = 'assets/creditsbutton.png';

    // Load icons for input mode button
    this.keyboardIcon = new Image();
    this.keyboardIcon.src = 'assets/keyboard-icon.png';
    this.pencilIcon = new Image();
    this.pencilIcon.src = 'assets/pencil-icon.png';

    // Button position in bottom-left corner
    this.inputModeButtonBounds = {
      x: 20,
      y: boardSize.y - 60,
      width: 50,
      height: 50
    };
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
   * Handles mouse click events for the input mode toggle button
   * @param x - The x coordinate of the click
   * @param y - The y coordinate of the click
   */
  public handleMouseClick(x: number, y: number): void {
    // Check if input mode button was clicked
    const btn: { x: number; y: number; width: number; height: number } = this.inputModeButtonBounds;
    if (x >= btn.x && x <= btn.x + btn.width && y >= btn.y && y <= btn.y + btn.height) {
      InputMode.toggle();
    }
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
   * Renders the scene including the input mode toggle button
   * @param canvas - The HTML canvas element
   */
  public render(canvas: HTMLCanvasElement): void {
    const ctx: CanvasRenderingContext2D = canvas.getContext('2d') as CanvasRenderingContext2D;
    ctx.imageSmoothingEnabled = false;
    // All visual start UI is handled via the HTML background and HTML button.

    // Draw input mode toggle button in bottom-left corner
    const btn: { x: number; y: number; width: number; height: number } = this.inputModeButtonBounds;

    // Draw purple button background
    ctx.fillStyle = '#8B5CF6';
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, btn.width, btn.height, 8);
    ctx.fill();

    // Draw border
    ctx.strokeStyle = '#6D28D9';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw the appropriate icon based on current mode
    const iconSize: number = 30;
    const iconX: number = btn.x + (btn.width - iconSize) / 2;
    const iconY: number = btn.y + (btn.height - iconSize) / 2;

    if (InputMode.isKeyboard()) {
      // Draw keyboard icon (simple representation)
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(iconX, iconY + 5, iconSize, iconSize - 10);
      ctx.fillStyle = '#8B5CF6';
      // Draw keyboard keys
      for (let row: number = 0; row < 3; row++) {
        for (let col: number = 0; col < 4; col++) {
          ctx.fillRect(iconX + 2 + col * 7, iconY + 7 + row * 6, 5, 4);
        }
      }
    } else {
      // Draw pencil icon (simple representation)
      ctx.fillStyle = '#FFFFFF';
      ctx.save();
      ctx.translate(iconX + iconSize / 2, iconY + iconSize / 2);
      ctx.rotate(-Math.PI / 4);
      // Pencil body
      ctx.fillRect(-4, -12, 8, 20);
      // Pencil tip
      ctx.beginPath();
      ctx.moveTo(-4, 8);
      ctx.lineTo(4, 8);
      ctx.lineTo(0, 14);
      ctx.closePath();
      ctx.fill();
      // Eraser
      ctx.fillStyle = '#F472B6';
      ctx.fillRect(-4, -12, 8, 4);
      ctx.restore();
    }
  }

  /**
   * Opens the credits scene from UI button
   */
  public openCreditsFromUi(): void {
    this.openCredits = true;
  }
}
