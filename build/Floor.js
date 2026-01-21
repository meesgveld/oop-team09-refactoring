import Spawner from './Entities/Spawner.js';
export default class Floor {
    floorNumber;
    isCleared = false;
    layoutType;
    unlockExit = false;
    entities = [];
    spawner = null;
    towerManagerRef;
    constructor(floorNumber, layoutType, towerManagerRef) {
        this.floorNumber = floorNumber;
        this.layoutType = layoutType;
        this.towerManagerRef = towerManagerRef;
    }
    initiateLockdown() {
        if (this.isCleared) {
            console.log(`[Floor ${this.floorNumber}] Already cleared. Skipping lockdown.`);
            return;
        }
        this.setUnlockExit(false);
    }
    unlockExists() {
        if (this.isCleared) {
            return;
        }
        const spawnerFinished = !this.spawner || this.spawner.getRemainingSpawns() === 0;
        const activeBossesDefeated = true;
        if (spawnerFinished && activeBossesDefeated) {
            this.isCleared = true;
            this.setUnlockExit(true);
            this.towerManagerRef.advanceToNextFloor();
            console.log(`[Floor ${this.floorNumber}] Clearance achieved. Exit unlocked, Manager notified.`);
        }
    }
    setUnlockExit(shouldUnlock) {
        this.unlockExit = shouldUnlock;
    }
    addEntity(entity) {
        this.entities.push(entity);
        if (entity instanceof Spawner) {
            this.spawner = entity;
        }
    }
}
//# sourceMappingURL=Floor.js.map