import type { ChunkFactory } from './ChunkStrip';
import type { SeededRandom } from './SeededRandom';

export interface CityBlock {
  readonly buildings: Path2D;
  readonly windows: Path2D;
}

export interface CityStyle {
  readonly width: number;
  readonly minimumHeight: number;
  readonly maximumHeight: number;
  readonly litWindows: number;
}

const BASEMENT = 4;
const WINDOW_GAP_X = 12;
const WINDOW_GAP_Y = 17;

const density = (index: number) => 0.5 + 0.32 * Math.sin(index * 0.7) + 0.18 * Math.sin(index * 1.9 + 1);

const addRoof = (path: Path2D, random: SeededRandom, x: number, width: number, height: number) => {
  if (random.chance(0.3)) path.rect(x + width * 0.25, -height - 12, width * 0.5, 13);
  if (random.chance(0.22)) path.rect(x + width * 0.5 - 1.5, -height - 34, 3, 35);
};

const addWindows = (path: Path2D, random: SeededRandom, x: number, width: number, height: number, lit: number) => {
  for (let y = 14; y < height - 12; y += WINDOW_GAP_Y) {
    for (let column = 8; column < width - 10; column += WINDOW_GAP_X) {
      if (random.chance(lit)) path.rect(x + column, -height + y, 5, 6);
    }
  }
};

export const cityBlocks = (style: CityStyle): ChunkFactory<CityBlock> => (random, index) => {
  const buildings = new Path2D();
  const windows = new Path2D();
  const tallest = style.minimumHeight + (style.maximumHeight - style.minimumHeight) * density(index);
  let x = 0;
  while (x < style.width) {
    const rest = style.width - x;
    const width = rest < 80 ? rest : random.between(38, 76);
    const height = random.between(style.minimumHeight, tallest);
    buildings.rect(x, -height, width + 0.5, height + BASEMENT);
    addRoof(buildings, random, x, width, height);
    addWindows(windows, random, x, width, height, style.litWindows);
    x += width;
  }
  return { buildings, windows };
};

const LEAVES = [-2.95, -2.5, -2.05, -1.1, -0.65, -0.2];

const addPalm = (path: Path2D, random: SeededRandom, x: number) => {
  const height = random.between(95, 185);
  const lean = random.between(-16, 16);
  const top = x + lean;
  path.moveTo(x - 5, BASEMENT);
  path.quadraticCurveTo(x - 2, -height * 0.5, top - 2, -height);
  path.lineTo(top + 3, -height);
  path.quadraticCurveTo(x + 5, -height * 0.5, x + 5, BASEMENT);
  path.closePath();
  LEAVES.forEach((angle) => {
    const reach = random.between(40, 56);
    const tipX = top + Math.cos(angle) * reach;
    const tipY = -height + Math.sin(angle) * reach * 0.55 + 20;
    const bendX = top + Math.cos(angle) * reach * 0.55;
    const bendY = -height + Math.sin(angle) * reach * 0.8 - 6;
    path.moveTo(top, -height - 3);
    path.quadraticCurveTo(bendX, bendY - 6, tipX, tipY);
    path.quadraticCurveTo(bendX, bendY + 8, top, -height + 4);
    path.closePath();
  });
};

export const palmGroves = (width: number): ChunkFactory<Path2D> => (random, index) => {
  const path = new Path2D();
  const palms = Math.round(random.between(0, 1.4) + (1 - density(index)) * 2);
  for (let palm = 0; palm < palms; palm++) addPalm(path, random, ((palm + random.between(0.2, 0.8)) / palms) * width);
  return path;
};

export const cloudBanks = (width: number): ChunkFactory<Path2D> => (random) => {
  const path = new Path2D();
  if (random.chance(0.25)) return path;
  const x = random.between(0.2, 0.8) * width;
  const y = random.between(0, 60);
  const size = random.between(0.7, 1.3);
  [[-34, 4, 26, 9], [0, 0, 34, 14], [30, 5, 28, 9]].forEach(([dx, dy, radiusX, radiusY]) => {
    path.moveTo(x + (dx! + radiusX!) * size, y + dy! * size);
    path.ellipse(x + dx! * size, y + dy! * size, radiusX! * size, radiusY! * size, 0, 0, Math.PI * 2);
  });
  return path;
};
