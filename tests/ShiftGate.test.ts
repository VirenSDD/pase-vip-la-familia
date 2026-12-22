import { describe, expect, it } from 'vitest';
import { Gear } from '../src/domain/Gear';
import { ShiftGate } from '../src/domain/ShiftGate';

const startAt = (gear: Gear, highestAllowed = 6) =>
  new ShiftGate(ShiftGate.restingPoint(gear), (candidate) => candidate.position <= highestAllowed);

describe('ShiftGate', () => {
  it.each(Gear.lever)('reaches gear $position from neutral', (gear) => {
    const gate = startAt(Gear.neutral);
    const from = ShiftGate.restingPoint(Gear.neutral);
    const to = ShiftGate.restingPoint(gear);
    gate.moveBy(to.x - from.x, 0);
    gate.moveBy(0, to.y - from.y);
    expect(gate.selectedGear).toBe(gear);
    expect(gate.position).toEqual(to);
  });

  it('shifts between columns with a diagonal gesture', () => {
    const gate = startAt(Gear.at(2));
    gate.moveBy(72, -116);
    expect(gate.selectedGear).toBe(Gear.at(3));
  });

  it('blocks a gear that is not allowed yet', () => {
    const gate = startAt(Gear.neutral, 1);
    gate.moveBy(0, -58);
    expect(gate.blockedGear).toBe(Gear.at(3));
    expect(gate.selectedGear).toBe(Gear.neutral);
  });

  it('stays in neutral when the lever barely moves', () => {
    const gate = startAt(Gear.neutral);
    gate.moveBy(6, 10);
    expect(gate.selectedGear).toBe(Gear.neutral);
  });
});
