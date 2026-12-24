const ORDINALS = ['punto muerto', 'primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta', 'nitro'];
const SPEEDS = [15, 30, 65, 100, 135, 170, 205, 240];

export class Gear {
  static readonly neutral = new Gear(0);
  static readonly top = new Gear(6);
  static readonly nitro = new Gear(7);
  static readonly lever = [1, 2, 3, 4, 5, 6].map((position) => new Gear(position));

  private constructor(readonly position: number) {}

  static at(position: number): Gear {
    return [Gear.neutral, ...Gear.lever, Gear.nitro][position] ?? Gear.neutral;
  }

  get ordinal(): string {
    return ORDINALS[this.position]!;
  }

  get speed(): number {
    return SPEEDS[this.position]!;
  }

  get next(): Gear {
    return Gear.at(Math.min(this.position + 1, Gear.nitro.position));
  }

  get isNeutral(): boolean {
    return this.position === Gear.neutral.position;
  }

  equals(other: Gear): boolean {
    return this.position === other.position;
  }

  isAbove(other: Gear): boolean {
    return this.position > other.position;
  }
}
