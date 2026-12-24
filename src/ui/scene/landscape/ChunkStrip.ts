import { SeededRandom } from './SeededRandom';

export interface PlacedChunk<T> {
  readonly x: number;
  readonly content: T;
}

export type ChunkFactory<T> = (random: SeededRandom, index: number) => T;

export class ChunkStrip<T> {
  private readonly chunks = new Map<number, T>();

  constructor(
    private readonly seed: number,
    readonly chunkWidth: number,
    private readonly create: ChunkFactory<T>,
  ) {}

  visible(offset: number, viewWidth: number): PlacedChunk<T>[] {
    const first = Math.floor(offset / this.chunkWidth) - 1;
    const last = Math.floor((offset + viewWidth) / this.chunkWidth) + 1;
    this.forgetOutside(first, last);
    return Array.from({ length: last - first + 1 }, (_, position) => {
      const index = first + position;
      return { x: index * this.chunkWidth - offset, content: this.chunkAt(index) };
    });
  }

  private chunkAt(index: number): T {
    const existing = this.chunks.get(index);
    if (existing !== undefined) return existing;
    const created = this.create(new SeededRandom(this.seed, index), index);
    this.chunks.set(index, created);
    return created;
  }

  private forgetOutside(first: number, last: number): void {
    for (const index of this.chunks.keys()) {
      if (index < first || index > last) this.chunks.delete(index);
    }
  }
}
