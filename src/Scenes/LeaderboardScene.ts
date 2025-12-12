import Scene from "./Scene.js";
import CanvasRenderer from "../CanvasRenderer.js";
import Vector2 from "../Vector2.js";
import Leaderboard from "./Leaderboard.js";

export default class LeaderboardScene extends Scene {
  private leaderboard: Leaderboard;

  public constructor(boardSize: Vector2) {
    super(boardSize);
    this.leaderboard = new Leaderboard(boardSize);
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
      100);
      this.leaderboard.render(canvas);
  }
}
