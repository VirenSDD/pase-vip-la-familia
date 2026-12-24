type Rgb = readonly [number, number, number];

const COLORS = ['zenith', 'horizon', 'far', 'near', 'palms', 'road', 'cloud'] as const;
const LEVELS = ['lights', 'stars', 'clouds'] as const;

type ColorName = (typeof COLORS)[number];
type LevelName = (typeof LEVELS)[number];

export type DaylightTones = Readonly<Record<ColorName, string> & Record<LevelName, number>>;

interface Moment {
  readonly hour: number;
  readonly colors: Readonly<Record<ColorName, Rgb>>;
  readonly levels: Readonly<Record<LevelName, number>>;
}

const rgb = (hex: string): Rgb => {
  const value = parseInt(hex.slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255];
};

const moment = (hour: number, colors: readonly string[], levels: readonly number[]): Moment => ({
  hour,
  colors: Object.fromEntries(COLORS.map((name, index) => [name, rgb(colors[index]!)])) as Record<ColorName, Rgb>,
  levels: Object.fromEntries(LEVELS.map((name, index) => [name, levels[index]!])) as Record<LevelName, number>,
});

const NIGHT = ['#0b0d18', '#2f2540', '#211c30', '#14131c', '#0a090c', '#16161b', '#2a2838'];
const DAY = ['#1f64a8', '#a9d3ea', '#7f9ab0', '#50677a', '#24402f', '#33363d', '#f2f7fb'];

const MOMENTS: readonly Moment[] = [
  moment(0, NIGHT, [1, 1, 0.3]),
  moment(5, NIGHT, [1, 1, 0.3]),
  moment(6.5, ['#2b2f5c', '#f08a6a', '#5a3a55', '#33243a', '#17131c', '#1e1d24', '#f0a48c'], [0.6, 0.2, 0.6]),
  moment(8.5, ['#2a68a8', '#f3c9a0', '#75879d', '#475a6e', '#20352c', '#2d3037', '#fbe6d2'], [0, 0, 0.8]),
  moment(12, DAY, [0, 0, 0.8]),
  moment(16.5, DAY, [0, 0, 0.8]),
  moment(18.7, ['#3a2a55', '#ff8a4a', '#6b3b4c', '#3a2433', '#17111a', '#201e25', '#ffb489'], [0.5, 0, 0.7]),
  moment(20.3, ['#14131f', '#5a3038', '#2f1c27', '#19141b', '#0a090c', '#17171c', '#4a3038'], [1, 0.6, 0.4]),
  moment(22, NIGHT, [1, 1, 0.3]),
  moment(24, NIGHT, [1, 1, 0.3]),
];

const HOURS = 24;
const SUNRISE = 6;
const SUNSET = 19.5;

export interface CelestialBody {
  readonly isSun: boolean;
  readonly progress: number;
}

export class Daylight {
  readonly hour: number;

  constructor(hours: number) {
    this.hour = ((hours % HOURS) + HOURS) % HOURS;
  }

  get tones(): DaylightTones {
    const next = Math.max(1, MOMENTS.findIndex(({ hour }) => hour > this.hour));
    const from = MOMENTS[next - 1]!;
    const to = MOMENTS[next]!;
    const progress = (this.hour - from.hour) / (to.hour - from.hour);
    const mix = (start: number, end: number) => start + (end - start) * progress;
    const color = (name: ColorName) =>
      `rgb(${from.colors[name].map((channel, index) => Math.round(mix(channel, to.colors[name][index]!))).join(' ')})`;
    return Object.fromEntries([
      ...COLORS.map((name) => [name, color(name)]),
      ...LEVELS.map((name) => [name, mix(from.levels[name], to.levels[name])]),
    ]) as DaylightTones;
  }

  get body(): CelestialBody {
    const isSun = this.hour >= SUNRISE && this.hour < SUNSET;
    if (isSun) return { isSun, progress: (this.hour - SUNRISE) / (SUNSET - SUNRISE) };
    const sinceSunset = (this.hour - SUNSET + HOURS) % HOURS;
    return { isSun, progress: sinceSunset / (HOURS - SUNSET + SUNRISE) };
  }
}
