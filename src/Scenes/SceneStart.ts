import CanvasRenderer from '../CanvasRenderer.js';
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
    this.backgroundImage.src = 'assets/mainscreen.png';
    this.creditsButtonImage = new Image();
    this.creditsButtonImage.src = 'assets/creditsbutton.png';
  }

  public processInput(keyListener: KeyListener): void {
    if (keyListener.keyPressed(KeyListener.KEY_SPACE)) {
      this.starting = true;
    }
  }

  public handleMouseClick(x: number, y: number): void {
    // No canvas-based buttons anymore; handled via HTML.
  }

  public handleMouseMove(x: number, y: number): void {
    return;
  }

  public update(delta: number): void {
    return;
  }

  public getNextScene(): Scene | null {
    if (this.starting) {
      return new Level(this.boardSize);
    }
    if (this.openCredits) {
      return new SceneCredits(this.boardSize);
    }
    return null;
  }

  public render(canvas: HTMLCanvasElement): void {
    const ctx: CanvasRenderingContext2D = canvas.getContext('2d') as CanvasRenderingContext2D;
    ctx.imageSmoothingEnabled = false;
    // All visual start UI is handled via the HTML background and HTML button.
  }

  public openCreditsFromUi(): void {
    this.openCredits = true;
  }
}
