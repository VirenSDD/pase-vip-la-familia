import { beforeEach, describe, expect, it } from 'vitest';
import type { ProgressRepository } from '../src/application/ProgressRepository';
import { GameSession } from '../src/application/GameSession';
import { cars } from '../src/content/cars';
import { vouchers } from '../src/content/vouchers';
import { Gear } from '../src/domain/Gear';
import { EMPTY_PROGRESS, type Progress } from '../src/domain/Progress';

class InMemoryProgressRepository implements ProgressRepository {
  private progress: Progress = EMPTY_PROGRESS;

  load(): Progress {
    return this.progress;
  }

  save(progress: Progress): void {
    this.progress = progress;
  }
}

describe('GameSession', () => {
  let repository: InMemoryProgressRepository;
  let session: GameSession;
  const reopen = () => new GameSession({ cars, vouchers }, repository);

  beforeEach(() => {
    repository = new InMemoryProgressRepository();
    session = reopen();
  });

  it('unlocks gears only in order', () => {
    expect(session.engage(Gear.at(2))).toBe(false);
    expect(session.engage(Gear.at(1))).toBe(true);
    expect(session.engage(Gear.at(2))).toBe(true);
  });

  it('allows going back to any unlocked gear', () => {
    [1, 2, 3].forEach((position) => session.engage(Gear.at(position)));
    expect(session.engage(Gear.at(1))).toBe(true);
    expect(session.snapshot.gearbox.highestUnlocked).toBe(Gear.at(3));
  });

  it('keeps the nitro locked until sixth gear', () => {
    expect(session.engage(Gear.nitro)).toBe(false);
    Gear.lever.forEach((gear) => session.engage(gear));
    expect(session.engage(Gear.nitro)).toBe(true);
  });

  it('has a voucher for every gear and the nitro', () => {
    [...Gear.lever, Gear.nitro].forEach((gear) => expect(session.snapshot.vouchers.forGear(gear)).not.toBeNull());
  });

  it('does not show a locked voucher', () => {
    session.showVoucher(Gear.at(1));
    expect(session.snapshot.openVoucher).toBeNull();
  });

  it('remembers progress, redeemed vouchers and the chosen car', () => {
    session.engage(Gear.at(1));
    session.showVoucher(Gear.at(1));
    session.redeemOpenVoucher();
    session.nextCar();
    const { gearbox, vouchers: book, car } = reopen().snapshot;
    expect(gearbox.highestUnlocked).toBe(Gear.at(1));
    expect(book.isRedeemed(book.forGear(Gear.at(1))!)).toBe(true);
    expect(car.id).toBe(cars[1]!.id);
  });
});
