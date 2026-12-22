import type { RedemptionChannel } from '../application/RedemptionChannel';
import type { Voucher } from '../domain/Voucher';

export class WhatsAppRedemptionChannel implements RedemptionChannel {
  readonly name = 'WhatsApp';
  private readonly number: string;

  constructor(number = '') {
    this.number = number.replace(/\D/g, '');
  }

  linkFor(voucher: Voucher): string {
    const message = encodeURIComponent(`Quiero canjear mi vale: ${voucher.title}`);
    return `https://wa.me/${this.number}?text=${message}`;
  }
}
