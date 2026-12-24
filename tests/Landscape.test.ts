import { describe, expect, it } from 'vitest';
import { ChunkStrip } from '../src/ui/scene/landscape/ChunkStrip';
import { Daylight } from '../src/ui/scene/landscape/Daylight';

describe('ChunkStrip', () => {
  const strip = () => new ChunkStrip(7, 100, (random, index) => ({ index, value: random.next() }));

  it('covers the whole view however far it goes', () => {
    [0, 99, 12_345, 9_876_543].forEach((offset) => {
      const chunks = strip().visible(offset, 390);
      expect(chunks[0]!.x).toBeLessThanOrEqual(0);
      expect(chunks.at(-1)!.x + 100).toBeGreaterThanOrEqual(390);
    });
  });

  it('never repeats a block', () => {
    const values = strip().visible(0, 50_000).map(({ content }) => content.value);
    expect(new Set(values).size).toBe(values.length);
  });

  it('rebuilds the same block after forgetting it', () => {
    const road = strip();
    const before = road.visible(0, 100).map(({ content }) => content);
    road.visible(100_000, 100);
    expect(road.visible(0, 100).map(({ content }) => content)).toEqual(before);
  });
});

describe('Daylight', () => {
  const channels = (hour: number) => new Daylight(hour).tones.zenith.match(/\d+/g)!.map(Number);

  it('changes without jumps, midnight included', () => {
    for (let hour = 0; hour < 48; hour += 0.05) {
      const next = channels(hour + 0.05);
      channels(hour).forEach((channel, index) => expect(Math.abs(channel - next[index]!)).toBeLessThan(6));
    }
  });

  it('has the sun by day and lights by night', () => {
    expect(new Daylight(12).body.isSun).toBe(true);
    expect(new Daylight(12).tones.lights).toBe(0);
    expect(new Daylight(24).body.isSun).toBe(false);
    expect(new Daylight(24).tones.lights).toBe(1);
  });
});
