import Entity from './Entity.js';
export default class LivingEntity extends Entity {
    maxHealth;
    currentHealth;
    isDead = false;
    canBeRemoved = false;
    constructor(position, velocity, width, height, maxHealth) {
        super(position, velocity, width, height);
        this.maxHealth = maxHealth;
        this.currentHealth = maxHealth;
    }
    takeDamage(amount) {
        this.currentHealth = Math.max(0, this.currentHealth - amount);
        if (this.currentHealth <= 0) {
            this.isDead = true;
        }
    }
    getCurrentHealth() {
        return this.currentHealth;
    }
    getMaxHealth() {
        return this.maxHealth;
    }
}
//# sourceMappingURL=LivingEntity.js.map