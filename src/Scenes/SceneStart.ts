import CanvasRenderer from '../CanvasRenderer.js';
import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import Level from './Level.js';
import Scene from './Scene.js';

export default class SceneStart extends Scene {
  private starting: boolean;

  private backgroundImage: HTMLImageElement;
  private buttonImage: HTMLImageElement;

  private buttonX = 20;
  private buttonY = 20;
  private buttonWidth = 80;
  private buttonHeight = 80;

  public constructor(boardSize: Vector2) {
    super(boardSize);
    this.starting = false;

    this.backgroundImage = new Image();
    this.backgroundImage.src = 'assets/Backdrop.png';
    this.buttonImage = new Image();
    this.buttonImage.src = 'assets/TrophyIcon.png';
  }

  public processInput(keyListener: KeyListener): void {
    if (keyListener.keyPressed(KeyListener.KEY_SPACE)) {
      this.starting = true;
    }
  }

  public handleMouseClick(x: number, y: number): void {
    if (x >= this.buttonX &&
        x <= this.buttonX + this.buttonWidth &&
        y >= this.buttonY &&
        y <= this.buttonY + this.buttonHeight) {
      this.starting = true;
    }
  }

  public update(delta: number): void {
    return;
  }

  public getNextScene(): Scene | null {
    if (this.starting) {
      return new Level(this.boardSize);
    }
    return null;
  }

  public render(canvas: HTMLCanvasElement): void {
    const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;

    ctx.drawImage(this.backgroundImage, 0, 0, this.boardSize.x, this.boardSize.y);

    ctx.drawImage(
      this.buttonImage,
      this.buttonX,
      this.buttonY,
      this.buttonWidth,
      this.buttonHeight);

    CanvasRenderer.writeText(canvas, 'Press SPACE to start', this.boardSize.x / 2, this.boardSize.y / 2);
  }
}
