import Floor from './Floor.js';
export default class TowerManager {
    static instance;
    currentFloorIndex = 0;
    totalFloorsTarget;
    floors = [];
    ascensionState;
    constructor(totalFloorsTarget, ascensionState) {
        this.totalFloorsTarget = totalFloorsTarget;
        this.ascensionState = ascensionState;
        this.generateTower();
    }
    static getInstance(totalFloorsTarget, ascensionState) {
        if (!TowerManager.instance) {
            TowerManager.instance = new TowerManager(totalFloorsTarget, ascensionState);
        }
        return TowerManager.instance;
    }
    generateTower() {
        for (let i = 0; i < this.totalFloorsTarget; i++) {
            const difficulty = this.ascensionState.calculateDifficultyMultiplier(i);
            const newFloor = new Floor(i, 'Combat', this);
            this.floors.push(newFloor);
        }
    }
    advanceToNextFloor() {
        this.ascensionState.floorCleared();
        this.currentFloorIndex = this.currentFloorIndex + 1;
        const nextFloor = this.floors[this.currentFloorIndex];
        if (nextFloor) {
            nextFloor.initiateLockdown();
        }
        else {
            console.log('Tower completed! End game state achieved.');
        }
    }
    getCurrentDifficultyScaler() {
        return this.ascensionState.calculateDifficultyMultiplier(this.currentFloorIndex);
    }
}
//# sourceMappingURL=TowerManager.js.map