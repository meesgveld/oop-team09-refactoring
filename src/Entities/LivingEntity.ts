import Entity from './Entity.js';
import Vector2 from '../Vector2.js';

export default abstract class LivingEntity extends Entity {
  protected maxHealth: number;

  protected currentHealth: number;

  public constructor(
    position: Vector2,
    velocity: Vector2,
    quaternion: number,
    width: number,
    height: number,
    maxHealth: number
  ) {
    super(position, velocity, quaternion, width, height);
    this.maxHealth = maxHealth;
    this.currentHealth = maxHealth;
  }

  /**
   * Takes damage and reduces health
   */
  public takeDamage(amount: number): void {
    this.currentHealth -= amount;
    if (this.currentHealth < 0) {
      this.currentHealth = 0;
    }
  }

  /**
   * Checks if the entity is dead and sets the isDead flag
   * @returns true if health is 0 or less
   */
  public die(): boolean {
    if (this.currentHealth <= 0) {
      this.isDead = true;
      return true;
    }
    return false;
  }
}
