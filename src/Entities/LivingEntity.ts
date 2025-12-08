import Entity from './Entity.js';
import Vector2 from '../Vector2.js';

export default abstract class LivingEntity extends Entity {
  protected maxHealth: number;

  protected currentHealth: number;

  protected isDead: boolean;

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
    this.isDead = false;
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
   * Kills the entity by setting health to 0 and isDead to false
   */
  public kill(): void {
    this.currentHealth = 0;
    this.isDead = true;
  }
}
