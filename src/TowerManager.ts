import Floor from './Floor.js';
import AscensionState from './AscensionState.js';

/**
 * Manages the tower's structure, floor progression, and difficulty calculation.
 */
export default class TowerManager {
  private static instance: TowerManager;

  private currentFloorIndex: number = 0;

  private totalFloorsTarget: number;

  private floors: Floor[] = [];

  private ascensionState: AscensionState;

  private constructor(totalFloorsTarget: number, ascensionState: AscensionState) {
    this.totalFloorsTarget = totalFloorsTarget;
    this.ascensionState = ascensionState;
    this.generateTower();
  }

  public static getInstance(totalFloorsTarget: number, ascensionState: AscensionState): TowerManager {
    if (!TowerManager.instance) {
      TowerManager.instance = new TowerManager(totalFloorsTarget, ascensionState);
    }
    return TowerManager.instance;
  }

 public generateTower(): void {
    for (let i: number = 0; i < this.totalFloorsTarget; i++) {
      const difficulty: number = this.ascensionState.calculateDifficultyMultiplier(i);

      // FIX: Pass 'this' (the TowerManager instance) as the third argument
      const newFloor: Floor = new Floor(i, 'Combat', this);

      this.floors.push(newFloor);
    }
  }

  public advanceToNextFloor(): void {
    this.ascensionState.floorCleared();

    this.currentFloorIndex = this.currentFloorIndex + 1;

    const nextFloor: Floor | undefined = this.floors[this.currentFloorIndex];
    if (nextFloor) {
      nextFloor.initiateLockdown();
    } else {
      console.log("Tower completed! End game state achieved.");
    }
  }

  public getCurrentDifficultyScaler(): number {
    return this.ascensionState.calculateDifficultyMultiplier(this.currentFloorIndex);
  }
}
