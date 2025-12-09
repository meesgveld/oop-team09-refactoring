import TowerManager from './TowerManager.js';
import Enemy from './Enemy.js';
import Spawner from './Spawner.js';
import ExitGate from './ExitGate.js';
import Boss from './Boss.js';

/**
 * Represents a single level in the tower structure, tracking its state and progression.
 * It manages contained entities and determines when the floor is cleared.
 */
export default class Floor {
  private floorNumber: number;

  private isCleared: boolean = false;

  private layoutType: string;

  private unlockExit: boolean = false;

  private entities: Enemy[] = [];

  private spawner: Spawner | null = null;

  private exitGates: ExitGate[] = [];

  private bosses: Boss[] = [];

  private towerManagerRef: TowerManager;

  /**
   * Initializes a new Floor instance.
   * @param floorNumber The 0-based index of this floor in the tower.
   * @param layoutType The type of floor layout (e.g., 'combat', 'rest').
   * @param towerManagerRef The instance of TowerManager managing this floor.
   */
  public constructor(floorNumber: number, layoutType: string, towerManagerRef: TowerManager) {
    this.floorNumber = floorNumber;
    this.layoutType = layoutType;
    this.towerManagerRef = towerManagerRef; // Store the reference
  }

  /**
   * Locks down the floor, typically starting a combat encounter.
   */
  public initiateLockdown(): void {
    if (this.isCleared) {
      console.log(`[Floor ${this.floorNumber}] Already cleared. Skipping lockdown.`);
      return;
    }

    this.setUnlockExit(false);

    if (this.spawner) {
      this.spawner.activate();
      console.log(`[Floor ${this.floorNumber}] Spawner activated.`);
    }
  }

  /**
   * Checks if the floor's clearance conditions are met and unlocks the exit if so.
   */
  public unlockExists(): void {
    if (this.isCleared) {
      return;
    }

    // Condition 1: Check if the Spawner is finished (if one exists)
    const spawnerFinished: boolean = !this.spawner || this.spawner.getRemainingSpawns() === 0;

    // Condition 2: Check if all active Bosses are defeated (assuming Boss has a die() method)
    const activeBossesDefeated: boolean = this.bosses.every((b: Boss) => b.die());

    // NOTE: Regular enemy check logic is still missing here.

    if (spawnerFinished && activeBossesDefeated) {
      this.isCleared = true;
      this.setUnlockExit(true);

      // Notify the TowerManager using the injected reference
      this.towerManagerRef.advanceToNextFloor();

      console.log(`[Floor ${this.floorNumber}] Clearance achieved. Exit unlocked, Manager notified.`);
    }
  }

  /**
   * Internal method to control the state of the exit gates.
   */
  private setUnlockExit(shouldUnlock: boolean): void {
    this.unlockExit = shouldUnlock;
    this.exitGates.forEach((gate: ExitGate) => {
      // Assuming ExitGate has a setRequiresKey method
      // gate.setRequiresKey(!shouldUnlock);
    });
  }

  /**
   * Adds an entity to the floor's collections upon creation or spawning.
   * @param entity The base Entity type to add.
   */
  public addEntity(entity: Enemy): void {
    this.entities.push(entity);

    if (entity instanceof Spawner) {
      this.spawner = entity;
    } else if (entity instanceof ExitGate) {
      this.exitGates.push(entity);
    } else if (entity instanceof Boss) {
      this.bosses.push(entity);
    }
  }
}
