import Scene from "./Scene.js";
import CanvasRenderer from "../CanvasRenderer.js";
import Vector2 from "../Vector2.js";

export default class Leaderboard extends Scene {
  public constructor(boardSize: Vector2) {
    super(boardSize);
  }

  public processInput(): void {
    return;
  }

  public update(): void {
    return;
  }
  public getNextScene(): Scene | null {
    return null;
  }

  public render(canvas: HTMLCanvasElement): void {
    CanvasRenderer.writeText(canvas, 'Leaderboard',
      this.boardSize.x / 2,
      this.boardSize.y / 4);
    }
}
