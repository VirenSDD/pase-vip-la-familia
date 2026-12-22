import { Gear } from './Gear';
import { Voucher, type VoucherContent } from './Voucher';

export class VoucherBook {
  private readonly vouchers: Voucher[];
  private readonly redeemed: Set<string>;

  constructor(contents: readonly VoucherContent[], redeemedIds: readonly string[] = []) {
    this.vouchers = contents.map((content, index) => new Voucher(Gear.at(index + 1), content));
    this.redeemed = new Set(redeemedIds);
  }

  get redeemedIds(): string[] {
    return [...this.redeemed];
  }

  forGear(gear: Gear): Voucher | null {
    return this.vouchers.find((voucher) => voucher.gear.equals(gear)) ?? null;
  }

  isRedeemed(voucher: Voucher): boolean {
    return this.redeemed.has(voucher.id);
  }

  redeem(voucher: Voucher): void {
    this.redeemed.add(voucher.id);
  }
}
