import type { Voucher } from '../domain/Voucher';

export interface RedemptionChannel {
  readonly name: string;
  linkFor(voucher: Voucher): string;
}
