import Entity from './Entity.js';
import Vector2 from '../Vector2.js';

export default abstract class LivingEntity extends Entity {
  protected maxHealth: number;

  protected currentHealth: number;

  public isDead: boolean = false;
  
  public canBeRemoved: boolean = false;

  public constructor(position: Vector2, velocity: Vector2, width: number, height: number, maxHealth: number) {
    super(position, velocity, width, height);
    this.maxHealth = maxHealth;
    this.currentHealth = maxHealth;
  }

  public takeDamage(amount: number): void {
    this.currentHealth = Math.max(0, this.currentHealth - amount);
    if (this.currentHealth <= 0) this.isDead = true;
  }

  public getCurrentHealth(): number {
    return this.currentHealth;
  }

  public getMaxHealth(): number {
    return this.maxHealth;
  }
}
