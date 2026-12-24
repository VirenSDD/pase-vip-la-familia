import { ChunkStrip } from './ChunkStrip';
import { Daylight, type DaylightTones } from './Daylight';
import { cityBlocks, cloudBanks, palmGroves, type CityBlock } from './scenery';
import { SeededRandom } from './SeededRandom';

const ROAD_HEIGHT = 72;
const REFERENCE_HEIGHT = 330;
const MAX_PIXEL_RATIO = 2;
const FULL_TURN = Math.PI * 2;

const CLOUD_WIDTH = 260;
const FAR_CITY = { width: 420, minimumHeight: 80, maximumHeight: 255, litWindows: 0.2 };
const NEAR_CITY = { width: 460, minimumHeight: 45, maximumHeight: 140, litWindows: 0.12 };
const PALMS_WIDTH = 380;

const PARALLAX = { clouds: 0.025, far: 0.07, near: 0.18, palms: 0.45 };
const LAMP_SPACING = 420;
const LAMP_HEIGHT = 128;
const DASH_SPACING = 160;
const DASH_LENGTH = 70;
const STAR_COUNT = 45;

const wrap = (value: number, length: number) => ((value % length) + length) % length;

export class Landscape {
  private readonly context: CanvasRenderingContext2D;
  private readonly clouds: ChunkStrip<Path2D>;
  private readonly farCity: ChunkStrip<CityBlock>;
  private readonly nearCity: ChunkStrip<CityBlock>;
  private readonly palms: ChunkStrip<Path2D>;
  private readonly stars: readonly (readonly [number, number, number])[];
  private width = 0;
  private height = 0;

  constructor(private readonly canvas: HTMLCanvasElement, seed: number) {
    this.context = canvas.getContext('2d')!;
    this.clouds = new ChunkStrip(seed + 1, CLOUD_WIDTH, cloudBanks(CLOUD_WIDTH));
    this.farCity = new ChunkStrip(seed + 2, FAR_CITY.width, cityBlocks(FAR_CITY));
    this.nearCity = new ChunkStrip(seed + 3, NEAR_CITY.width, cityBlocks(NEAR_CITY));
    this.palms = new ChunkStrip(seed + 4, PALMS_WIDTH, palmGroves(PALMS_WIDTH));
    const random = new SeededRandom(seed);
    this.stars = Array.from({ length: STAR_COUNT }, () => [random.next(), random.next(), random.between(0.6, 1.5)]);
  }

  resize(width: number, height: number, pixelRatio: number): void {
    const ratio = Math.min(pixelRatio, MAX_PIXEL_RATIO);
    this.width = width;
    this.height = height;
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  draw(road: number, daylight: Daylight): void {
    if (!this.width || !this.height) return;
    const tones = daylight.tones;
    this.drawSky(tones);
    this.drawStars(tones);
    this.drawCelestialBody(daylight);
    this.drawClouds(road, tones);
    this.drawCity(this.farCity, road * PARALLAX.far, tones.far, tones.lights * 0.55);
    this.drawCity(this.nearCity, road * PARALLAX.near, tones.near, tones.lights * 0.8);
    this.drawPalms(road, tones);
    this.drawRoad(road, tones);
    this.drawLamps(road, tones);
  }

  private get ground(): number {
    return this.height - ROAD_HEIGHT;
  }

  private get scale(): number {
    return Math.min(1.15, Math.max(0.4, this.ground / REFERENCE_HEIGHT));
  }

  private drawSky({ zenith, horizon }: DaylightTones): void {
    const sky = this.context.createLinearGradient(0, 0, 0, this.ground);
    sky.addColorStop(0, zenith);
    sky.addColorStop(0.3, zenith);
    sky.addColorStop(1, horizon);
    this.context.fillStyle = sky;
    this.context.fillRect(0, 0, this.width, this.ground + 1);
  }

  private drawStars({ stars }: DaylightTones): void {
    if (stars <= 0) return;
    this.withAlpha(stars * 0.8, () => {
      this.context.fillStyle = '#fff';
      this.stars.forEach(([x, y, size]) =>
        this.context.fillRect(x * this.width, y * this.ground * 0.6, size, size),
      );
    });
  }

  private drawCelestialBody({ body }: Daylight): void {
    const x = this.width * (0.92 - body.progress * 0.84);
    const y = this.ground * (1 - Math.sin(body.progress * Math.PI) * 0.62);
    const radius = (body.isSun ? 21 : 15) * this.scale;
    const color = body.isSun ? '255 225 150' : '226 232 245';
    const halo = this.context.createRadialGradient(x, y, radius * 0.8, x, y, radius * 4);
    halo.addColorStop(0, `rgb(${color} / 0.4)`);
    halo.addColorStop(1, `rgb(${color} / 0)`);
    this.fillCircle(x, y, radius * 4, halo);
    this.fillCircle(x, y, radius, `rgb(${color})`);
  }

  private drawClouds(road: number, { cloud, clouds }: DaylightTones): void {
    this.withAlpha(clouds * 0.55, () => {
      this.context.fillStyle = cloud;
      this.eachChunk(this.clouds, road * PARALLAX.clouds, this.ground * 0.34, (path) => this.context.fill(path));
    });
  }

  private drawCity(strip: ChunkStrip<CityBlock>, offset: number, color: string, lights: number): void {
    this.eachChunk(strip, offset, this.ground, ({ buildings, windows }) => {
      this.context.fillStyle = color;
      this.context.fill(buildings);
      if (lights <= 0) return;
      this.withAlpha(lights, () => {
        this.context.fillStyle = '#f0b27a';
        this.context.fill(windows);
      });
    });
  }

  private drawPalms(road: number, { palms }: DaylightTones): void {
    this.context.fillStyle = palms;
    this.eachChunk(this.palms, road * PARALLAX.palms, this.ground, (path) => this.context.fill(path));
  }

  private drawRoad(road: number, tones: DaylightTones): void {
    this.context.fillStyle = tones.road;
    this.context.fillRect(0, this.ground, this.width, ROAD_HEIGHT);
    this.context.fillStyle = 'rgb(255 255 255 / 0.16)';
    this.context.fillRect(0, this.ground, this.width, 2);
    this.context.fillStyle = 'rgb(255 255 255 / 0.55)';
    for (let x = -wrap(road, DASH_SPACING); x < this.width; x += DASH_SPACING) {
      this.context.fillRect(x, this.ground + 20, DASH_LENGTH, 3);
    }
  }

  private drawLamps(road: number, { palms, lights }: DaylightTones): void {
    const height = LAMP_HEIGHT * this.scale;
    const top = this.ground - height;
    for (let x = -wrap(road, LAMP_SPACING); x < this.width + LAMP_SPACING; x += LAMP_SPACING) {
      this.context.fillStyle = palms;
      this.context.fillRect(x, top, 4, height);
      this.context.fillRect(x - 24, top, 28, 3);
      if (lights > 0) this.drawLampLight(x - 18, top + 4, lights);
    }
  }

  private drawLampLight(x: number, y: number, lights: number): void {
    this.withAlpha(lights, () => {
      const beam = this.context.createLinearGradient(0, y, 0, this.ground);
      beam.addColorStop(0, 'rgb(255 214 150 / 0.4)');
      beam.addColorStop(1, 'rgb(255 214 150 / 0)');
      this.context.fillStyle = beam;
      this.context.beginPath();
      this.context.moveTo(x - 5, y);
      this.context.lineTo(x + 5, y);
      this.context.lineTo(x + 40, this.ground);
      this.context.lineTo(x - 40, this.ground);
      this.context.fill();
      this.fillCircle(x, y, 4, '#ffe2ae');
    });
  }

  private eachChunk<T>(strip: ChunkStrip<T>, offset: number, y: number, paint: (content: T) => void): void {
    const scale = this.scale;
    strip.visible(offset / scale, this.width / scale).forEach(({ x, content }) => {
      this.context.save();
      this.context.translate(x * scale, y);
      this.context.scale(scale, scale);
      paint(content);
      this.context.restore();
    });
  }

  private fillCircle(x: number, y: number, radius: number, fill: string | CanvasGradient): void {
    this.context.fillStyle = fill;
    this.context.beginPath();
    this.context.arc(x, y, radius, 0, FULL_TURN);
    this.context.fill();
  }

  private withAlpha(alpha: number, paint: () => void): void {
    this.context.save();
    this.context.globalAlpha = alpha;
    paint();
    this.context.restore();
  }
}
