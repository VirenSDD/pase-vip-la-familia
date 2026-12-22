import { Gear } from './Gear';

export class Gearbox {
  private engaged = Gear.neutral;

  constructor(private highest: Gear = Gear.neutral) {}

  get current(): Gear {
    return this.engaged;
  }

  get highestUnlocked(): Gear {
    return this.highest;
  }

  get nextToUnlock(): Gear {
    return this.highest.next;
  }

  get remainingUntilNitro(): number {
    return Math.max(0, Gear.top.position - this.highest.position);
  }

  isUnlocked(gear: Gear): boolean {
    return !gear.isAbove(this.highest);
  }

  canEngage(gear: Gear): boolean {
    return !gear.isAbove(this.nextToUnlock);
  }

  engage(gear: Gear): boolean {
    if (!this.canEngage(gear)) return false;
    this.engaged = gear;
    if (gear.isAbove(this.highest)) this.highest = gear;
    return true;
  }

  release(): void {
    this.engaged = Gear.neutral;
  }
}
