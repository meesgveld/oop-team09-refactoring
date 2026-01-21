export default class Door {
    position;
    playerEntered = false;
    constructor(position) {
        this.position = position;
    }
    update(player) {
        if (this.playerEntered) {
            return;
        }
        if (!player.hasCollectedKey()) {
            return;
        }
        const dx = Math.abs(player.getPosition().x - this.position.x);
        const dy = Math.abs(player.getPosition().y - this.position.y);
        if (dx <= 1.0 && dy <= 1.0) {
            this.playerEntered = true;
        }
    }
    hasPlayerEntered() {
        return this.playerEntered;
    }
}
//# sourceMappingURL=Door.js.map