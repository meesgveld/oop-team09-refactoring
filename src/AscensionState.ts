/**
 * Tracks the global state of the tower run to calculate difficulty and progress.
 */
export default class AscensionState {
  private floorsCleared: number = 0;

  private timeElapsed: number = 0;

  /**
   * Initializes the state of the current tower run.
   * @param floorsCleared The starting number of floors cleared (defaults to 0).
   * @param timeElapsed The starting time elapsed (defaults to 0).
   */
  public constructor(floorsCleared: number = 0, timeElapsed: number = 0) {
    this.floorsCleared = floorsCleared;
    this.timeElapsed = timeElapsed;
  }

  public calculateDifficultyMultiplier(floorIndex: number): number {
    const BASE_DIFFICULTY: number = 1.0;
    const FLOOR_WEIGHT: number = 0.15;
    const TIME_WEIGHT: number = 0.002;

    const difficultyFromFloors: number = floorIndex * FLOOR_WEIGHT;
    const difficultyFromTime: number = this.timeElapsed * TIME_WEIGHT;

    const difficultyMultiplier: number =
    BASE_DIFFICULTY + difficultyFromFloors + difficultyFromTime;

    return difficultyMultiplier;
  }

  public floorCleared(): void {
    this.floorsCleared = this.floorsCleared + 1;
  }

  public updateTime(deltaTime: number): void {
    this.timeElapsed = this.timeElapsed + deltaTime;
  }
}
