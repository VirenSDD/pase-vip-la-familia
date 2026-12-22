import type { Car } from './Car';

export class Garage {
  private index: number;

  constructor(private readonly cars: readonly Car[], selectedId?: string) {
    this.index = Math.max(0, cars.findIndex((car) => car.id === selectedId));
  }

  get selected(): Car {
    return this.cars[this.index]!;
  }

  next(): void {
    this.turn(1);
  }

  previous(): void {
    this.turn(-1);
  }

  private turn(direction: number): void {
    this.index = (this.index + direction + this.cars.length) % this.cars.length;
  }
}
