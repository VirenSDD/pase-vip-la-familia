import type { Car } from '../domain/Car';
import { Garage } from '../domain/Garage';
import { Gear } from '../domain/Gear';
import { Gearbox } from '../domain/Gearbox';
import type { Voucher, VoucherContent } from '../domain/Voucher';
import { VoucherBook } from '../domain/VoucherBook';
import type { ProgressRepository } from './ProgressRepository';

export interface GameContent {
  readonly cars: readonly Car[];
  readonly vouchers: readonly VoucherContent[];
}

export interface GameSnapshot {
  readonly gearbox: Gearbox;
  readonly vouchers: VoucherBook;
  readonly car: Car;
  readonly openVoucher: Voucher | null;
}

type Listener = (snapshot: GameSnapshot) => void;

export class GameSession {
  private readonly gearbox: Gearbox;
  private readonly vouchers: VoucherBook;
  private readonly garage: Garage;
  private readonly listeners = new Set<Listener>();
  private openVoucher: Voucher | null = null;

  constructor(content: GameContent, private readonly repository: ProgressRepository) {
    const progress = repository.load();
    this.gearbox = new Gearbox(Gear.at(progress.highestGear));
    this.vouchers = new VoucherBook(content.vouchers, progress.redeemedVoucherIds);
    this.garage = new Garage(content.cars, progress.carId);
  }

  get snapshot(): GameSnapshot {
    return {
      gearbox: this.gearbox,
      vouchers: this.vouchers,
      car: this.garage.selected,
      openVoucher: this.openVoucher,
    };
  }

  subscribe(listener: Listener): void {
    this.listeners.add(listener);
    listener(this.snapshot);
  }

  engage(gear: Gear): boolean {
    if (!this.gearbox.engage(gear)) return false;
    this.openVoucher = null;
    this.commit();
    return true;
  }

  releaseLever(): void {
    this.gearbox.release();
    this.notify();
  }

  showVoucher(gear: Gear): void {
    if (!this.gearbox.isUnlocked(gear)) return;
    this.openVoucher = this.vouchers.forGear(gear);
    this.notify();
  }

  hideVoucher(): void {
    if (!this.openVoucher) return;
    this.openVoucher = null;
    this.notify();
  }

  redeemOpenVoucher(): void {
    if (!this.openVoucher) return;
    this.vouchers.redeem(this.openVoucher);
    this.commit();
  }

  nextCar(): void {
    this.garage.next();
    this.commit();
  }

  previousCar(): void {
    this.garage.previous();
    this.commit();
  }

  private commit(): void {
    this.repository.save({
      highestGear: this.gearbox.highestUnlocked.position,
      redeemedVoucherIds: this.vouchers.redeemedIds,
      carId: this.garage.selected.id,
    });
    this.notify();
  }

  private notify(): void {
    this.listeners.forEach((listener) => listener(this.snapshot));
  }
}
