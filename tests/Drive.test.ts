import { describe, expect, it } from 'vitest';
import { Drive } from '../src/domain/Drive';
import { Gear } from '../src/domain/Gear';

describe('Drive', () => {
  it('always moves forward, whatever the gear', () => {
    const drive = new Drive(Gear.neutral.speed);
    [1, 2, 6, 7, 0, 3, 1, 0].forEach((position) => {
      for (let frame = 0; frame < 120; frame++) {
        const before = drive.distance;
        drive.advance(1 / 60, Gear.at(position).speed);
        expect(drive.distance).toBeGreaterThan(before);
      }
    });
  });

  it('settles at the speed of the gear', () => {
    const drive = new Drive(Gear.neutral.speed);
    drive.advance(10, Gear.top.speed);
    expect(drive.speed).toBeCloseTo(Gear.top.speed, 1);
  });

  it('travels the same distance at any frame rate', () => {
    const smooth = new Drive(0);
    const slow = new Drive(0);
    for (let frame = 0; frame < 120; frame++) smooth.advance(1 / 60, 100);
    for (let frame = 0; frame < 20; frame++) slow.advance(1 / 10, 100);
    expect(slow.distance).toBeCloseTo(smooth.distance, 6);
  });
});
