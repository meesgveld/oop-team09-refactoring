export default class AscensionState {
    floorsCleared = 0;
    timeElapsed = 0;
    constructor(floorsCleared = 0, timeElapsed = 0) {
        this.floorsCleared = floorsCleared;
        this.timeElapsed = timeElapsed;
    }
    calculateDifficultyMultiplier(floorIndex) {
        const BASE_DIFFICULTY = 1.0;
        const FLOOR_WEIGHT = 0.15;
        const TIME_WEIGHT = 0.002;
        const difficultyFromFloors = floorIndex * FLOOR_WEIGHT;
        const difficultyFromTime = this.timeElapsed * TIME_WEIGHT;
        const difficultyMultiplier = BASE_DIFFICULTY + difficultyFromFloors + difficultyFromTime;
        return difficultyMultiplier;
    }
    floorCleared() {
        this.floorsCleared = this.floorsCleared + 1;
    }
    updateTime(deltaTime) {
        this.timeElapsed = this.timeElapsed + deltaTime;
    }
}
//# sourceMappingURL=AscensionState.js.map