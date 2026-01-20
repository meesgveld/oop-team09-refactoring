export default class Vector2 {
    x;
    y;
    constructor(x, y) {
        this.x = x;
        this.y = y;
    }
    add(other) {
        return new Vector2(this.x + other.x, this.y + other.y);
    }
    distanceTo(other) {
        const dx = this.x - other.x;
        const dy = this.y - other.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
    scale(factor) {
        return new Vector2(this.x * factor, this.y * factor);
    }
    directionTo(other) {
        const dx = other.x - this.x;
        const dy = other.y - this.y;
        const length = Math.sqrt(dx * dx + dy * dy);
        return new Vector2(dx / length, dy / length);
    }
    normalize() {
        const length = Math.sqrt(this.x * this.x + this.y * this.y);
        if (length === 0) {
            return new Vector2(0, 0);
        }
        return new Vector2(this.x / length, this.y / length);
    }
    static randomDirection() {
        const angle = Math.random() * 2 * Math.PI;
        return new Vector2(Math.cos(angle), Math.sin(angle));
    }
    set(x, y) {
        this.x = x;
        this.y = y;
    }
    normalizeInPlace() {
        const length = Math.sqrt(this.x * this.x + this.y * this.y);
        if (length > 0) {
            this.x /= length;
            this.y /= length;
        }
    }
    setFromScaled(other, factor) {
        this.x = other.x * factor;
        this.y = other.y * factor;
    }
    addInPlace(other) {
        this.x += other.x;
        this.y += other.y;
    }
    scaleInPlace(factor) {
        this.x *= factor;
        this.y *= factor;
    }
    setDirectionFromTo(from, to) {
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const length = Math.sqrt(dx * dx + dy * dy);
        if (length > 0) {
            this.x = dx / length;
            this.y = dy / length;
        }
        else {
            this.x = 0;
            this.y = 0;
        }
    }
    addScaledInPlace(other, factor) {
        this.x += other.x * factor;
        this.y += other.y * factor;
    }
}
//# sourceMappingURL=Vector2.js.map