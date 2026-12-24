import { Drive } from '../../domain/Drive';
import type { Gear } from '../../domain/Gear';
import { Daylight } from './landscape/Daylight';
import type { Landscape } from './landscape/Landscape';

const PIXELS_PER_KILOMETRE_HOUR = 5;
const DAY_SECONDS = 90;
const HOURS_PER_SECOND = 24 / DAY_SECONDS;
const DEPARTURE_HOUR = 17.5;
const LONGEST_FRAME = 0.1;
const STILL_JUMP_SECONDS = 4;

export type FrameListener = (drive: Drive, advanced: number) => void;

export class Journey {
  private readonly drive: Drive;
  private readonly stillness = matchMedia('(prefers-reduced-motion: reduce)');
  private hours = DEPARTURE_HOUR;
  private lastFrame: number | null = null;

  constructor(private readonly landscape: Landscape, private gear: Gear, private readonly onFrame: FrameListener) {
    this.drive = new Drive(gear.speed);
    this.stillness.addEventListener('change', () => this.start());
  }

  start(): void {
    this.lastFrame = null;
    this.draw();
    if (!this.stillness.matches) requestAnimationFrame((time) => this.tick(time));
  }

  shift(gear: Gear): void {
    if (gear.equals(this.gear)) return;
    this.gear = gear;
    if (!this.stillness.matches) return;
    this.advance(STILL_JUMP_SECONDS);
    this.draw();
  }

  draw(): void {
    this.landscape.draw(this.road, new Daylight(this.hours));
  }

  private get road(): number {
    return this.drive.distance * PIXELS_PER_KILOMETRE_HOUR;
  }

  private tick(time: number): void {
    if (this.stillness.matches) return;
    const elapsed = this.lastFrame === null ? 0 : (time - this.lastFrame) / 1000;
    this.lastFrame = time;
    this.advance(Math.min(LONGEST_FRAME, Math.max(0, elapsed)));
    this.draw();
    requestAnimationFrame((next) => this.tick(next));
  }

  private advance(seconds: number): void {
    const before = this.road;
    this.drive.advance(seconds, this.gear.speed);
    this.hours += seconds * HOURS_PER_SECOND;
    this.onFrame(this.drive, this.road - before);
  }
}
