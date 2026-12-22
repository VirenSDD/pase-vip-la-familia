import { Gear } from './Gear';

export interface Point {
  readonly x: number;
  readonly y: number;
}

export type GearAccess = (gear: Gear) => boolean;

const COLUMNS = [48, 120, 192] as const;
const LANE = 124;
const THROW = 58;
const LOCKED_THROW = 14;
const REACH = { minX: 20, maxX: 220, minY: 40, maxY: 208 };
const LANE_TOLERANCE = 8;
const LANE_EXIT = 18;
const COLUMN_TOLERANCE = 30;
const ENGAGE_DISTANCE = 28;
const BLOCKED_DISTANCE = 30;
const STEP = 3;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export class ShiftGate {
  static readonly width = 240;
  static readonly height = 248;

  private hand: Point;
  private lever: Point;
  private blocked: Gear | null = null;

  constructor(start: Point, private readonly canEngage: GearAccess) {
    this.hand = start;
    this.lever = start;
  }

  static restingPoint(gear: Gear): Point {
    if (gear.isNeutral) return { x: COLUMNS[1], y: LANE };
    const position = Math.min(gear.position, Gear.top.position);
    const x = COLUMNS[Math.floor((position - 1) / 2)]!;
    return { x, y: position % 2 ? LANE - THROW : LANE + THROW };
  }

  get position(): Point {
    return this.lever;
  }

  get blockedGear(): Gear | null {
    return this.blocked;
  }

  get selectedGear(): Gear {
    const offset = this.lever.y - LANE;
    return Math.abs(offset) > ENGAGE_DISTANCE ? this.gearTowards(this.lever.x, offset) : Gear.neutral;
  }

  moveBy(dx: number, dy: number): void {
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / STEP));
    this.blocked = null;
    for (let step = 0; step < steps; step++) {
      this.hand = {
        x: clamp(this.hand.x + dx / steps, REACH.minX, REACH.maxX),
        y: clamp(this.hand.y + dy / steps, REACH.minY, REACH.maxY),
      };
      this.followHand();
    }
  }

  private followHand(): void {
    const offset = this.hand.y - LANE;
    const column = this.nearestColumn(this.lever.x);
    const isInLane = Math.abs(this.lever.y - LANE) < LANE_TOLERANCE;
    const staysInLane = Math.abs(offset) < LANE_EXIT || Math.abs(column - this.hand.x) > COLUMN_TOLERANCE;
    if (isInLane && staysInLane) {
      this.lever = { x: clamp(this.hand.x, COLUMNS[0], COLUMNS[2]), y: LANE };
      return;
    }
    const gear = this.gearTowards(column, offset);
    const isAllowed = this.canEngage(gear);
    if (!isAllowed && Math.abs(offset) > BLOCKED_DISTANCE) this.blocked = gear;
    const reach = isAllowed ? THROW : LOCKED_THROW;
    this.lever = { x: column, y: LANE + clamp(offset, -reach, reach) };
  }

  private nearestColumn(x: number): number {
    return COLUMNS.reduce<number>(
      (nearest, column) => (Math.abs(column - x) < Math.abs(nearest - x) ? column : nearest),
      COLUMNS[0],
    );
  }

  private gearTowards(x: number, offset: number): Gear {
    const column = COLUMNS.findIndex((candidate) => candidate === this.nearestColumn(x));
    return Gear.at(column * 2 + (offset < 0 ? 1 : 2));
  }
}
