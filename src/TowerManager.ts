import Floor from './Floor.js';
import AscensionState from './AscensionState.js';
import GameManager from './GameManager.js';

/**
 * <<Singleton>>
 * Manages the tower's structure, floor progression, and generation.
 */
export class TowerManager {
  // Singleton instance
  private static instance: TowerManager;

  // Properties
  private currentFloorIndex: number = 0;

  private totalTargetFloors: number;

  private listFloors: Floor[] = []; // contains 1.. Floor

  // Relationships
  private ascensionState: AscensionState; // contains 1 AscensionState

  private gameManager: GameManager; // manages the GameManager

  /**
   * Private constructor to enforce the Singleton pattern.
   */
  private constructor(totalTargetFloors: number, ascensionState: AscensionState, gameManager: GameManager) {
    this.totalTargetFloors = totalTargetFloors;
    this.ascensionState = ascensionState;
    this.gameManager = gameManager;

    // Initialize the tower structure immediately
    this.generateTower();
  }

  /**
   * Static method to get the Singleton instance.
   * This method ensures only one TowerManager exists throughout the game run.
   * * @param totalTargetFloors Total number of floors for the run.
   * @param ascensionState Global state tracking time/difficulty.
   * @param gameManager Reference to the main game manager (owner).
   * @returns The single instance of TowerManager.
   */
  public static getInstance(totalTargetFloors: number, ascensionState: AscensionState, gameManager: GameManager): TowerManager {
    if (!TowerManager.instance) {
      TowerManager.instance = new TowerManager(totalTargetFloors, ascensionState, gameManager);
    }
    return TowerManager.instance;
  }

  /**
   * Generates all floors for the tower run, populating listFloors.
   */
  public generateTower(): void {
    console.log(`[TowerManager] Generating ${this.totalTargetFloors} floors...`);

    for (let i : number = 0; i < this.totalTargetFloors; i++) {
      // Calculate difficulty using the Ascension State to inform floor generation
      const difficulty : number = this.ascensionState.calculateDifficultyMultiplier(i);

      // TODO: Floor constructor needs to accept layoutType string.
      const newFloor : Floor = new Floor(i, 'Combat');

      // TODO: Use a FloorFactory (or internal logic) to populate the newFloor
      //  with specific Entities (Spawner, Bosses, ExitGate) based on floor index and difficulty.

      this.listFloors.push(newFloor);
    }
    console.log(`[TowerManager] Tower generation complete.`);
  }

  /**
   * Advances the player to the next floor in the tower.
   */
  public advanceToNextFloor(): void {
    // 1. Update the overall game state
    this.ascensionState.floorCleared();

    // 2. Increment floor index
    this.currentFloorIndex++;

    if (this.currentFloorIndex < this.totalTargetFloors) {
      console.log(`[TowerManager] Advancing to Floor #${this.currentFloorIndex}`);

      const newFloor = this.getCurrentFloor();
      if (newFloor) {
        // When entering a new floor, immediately start the encounter
        newFloor.initiateLockdown();
      }
    } else {
      // Tower is completed
      console.log("[TowerManager] Tower completed! Triggering victory sequence.");
      // TODO: Trigger victory or end-game sequence via GameManager.
      // this.gameManager.endGame(true);
    }
  }

  /**
   * Retrieves the current active floor object.
   * @returns The current active Floor object, or undefined if index is out of bounds.
   */
  public getCurrentFloor(): Floor | undefined {
    return this.listFloors[this.currentFloorIndex];
  }

  /**
   * Gets the current floor index (0-based).
   * @returns The current floor index.
   */
  public getCurrentFloorIndex(): number {
    return this.currentFloorIndex;
  }
}
