// import Enemy from './Enemy.js';
// import Spawner from './Spawner.js';
// import ExitGate from './ExitGate.js';
// import Boss from './Boss.js';

/**
 * Represents a single level in the tower structure.
 * It tracks progress, layout, and manages all contained entities.
 */
export default class Floor {
  // Properties
  public floorNumber: number; // tracks progress

  private isCleared: boolean = false; // tracks progress

  private layoutType: string; // Corresponds to layoutTypeLayout

  private unlockExit: boolean = false; // Internal flag related to progression logic

  // Relationships
  private entities: Enemy[] = []; // contains 1.. Entities (now typed as Enemy)

  private spawner: Spawner | null = null; // contains 0..1 Spawner

  private exitGates: ExitGate[] = []; // contains 0.. ExitGate

  private bosses: Boss[] = []; // holds active 0..2 Bosses

  /**
   * Initializes a new Floor instance.
   * @param floorNumber The 0-based index of this floor in the tower.
   * @param layoutType The type of floor layout (e.g., 'combat', 'rest').
   */
  public constructor(floorNumber: number, layoutType: string = 'Combat') {
    // TODO: Implement initialization logic for floorNumber and layoutType.
    this.floorNumber = floorNumber;
    this.layoutType = layoutType;
  }

  /**
   * Locks down the floor, typically starting a combat encounter, and activates Spawners.
   */
  public initiateLockdown(): void {
    // TODO: Implement check for isCleared state.

    // TODO: Implement locking of exit gates by calling setUnlockExit(false).

    // TODO: Implement Spawner activation logic (if this.spawner is not null, call this.spawner.activate()).

    // TODO: Implement environment triggers (music, visual barriers).
  }

  /**
   * Checks if the floor's clearance conditions are met and unlocks the exit if so.
   */
  public tryUnlockExit(): void {
    // TODO: Implement check for isCleared state.

    // Condition 1: Check if the Spawner is finished (if one exists)
    // const spawnerFinished: boolean = !this.spawner || this.spawner.getRemainingSpawns() === 0;
    const spawnerFinished: boolean = true; // Placeholder

    // Condition 2: Check if all active Bosses are defeated (health <= 0)
    // const activeBossesDefeated: boolean = this.bosses.every((b: Boss) => b.die());
    const activeBossesDefeated: boolean = true; // Placeholder

    // TODO: Implement logic to check for all regular enemies spawned by the spawner that are still alive.

    // TODO: Implement conditional logic to check if all clearance conditions are met.
    if (spawnerFinished && activeBossesDefeated /* && no regular enemies */) {
      // TODO: Set isCleared to true.
      // TODO: Call setUnlockExit(true).
      // TODO: Notify the TowerManager to allow the player to advance.
      // TODO: Trigger reward generation/drop here.
    }
  }

  /**
   * Internal method to control the state of the exit gates and update the internal flag.
   * @param shouldUnlock True to unlock the gates.
   */
  private setUnlockExit(shouldUnlock: boolean): void {
    this.unlockExit = shouldUnlock;
    // TODO: Implement iteration over exitGates array to update their requiresKey property.
    this.exitGates.forEach((gate: ExitGate) => {
      // gate.requiresKey = !shouldUnlock;
    });
  }

  /**
   * Adds an entity to the floor's collections upon creation or spawning.
   * @param entity The Enemy (base type) to add.
   */
  public addEntity(entity: Enemy): void {
    // TODO: Implement adding the entity to the general entities list.
    this.entities.push(entity);

    // TODO: Implement logic to check the type of entity and populate specific collections (spawner, exitGates, bosses) using 'instanceof'.
    // if (entity instanceof Spawner) {
    //   this.spawner = entity;
    // } else if (entity instanceof ExitGate) {
    //   this.exitGates.push(entity);
    // } else if (entity instanceof Boss) {
    //   this.bosses.push(entity);
    // }
  }
}
