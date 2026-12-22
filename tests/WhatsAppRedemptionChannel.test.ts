import { expect, it } from 'vitest';
import { vouchers } from '../src/content/vouchers';
import { Gear } from '../src/domain/Gear';
import { Voucher } from '../src/domain/Voucher';
import { WhatsAppRedemptionChannel } from '../src/infrastructure/WhatsAppRedemptionChannel';

const voucher = new Voucher(Gear.at(1), vouchers[0]!);

it('links to the configured number with the voucher in the message', () => {
  const link = new URL(new WhatsAppRedemptionChannel('+34 600 000 000').linkFor(voucher));
  expect(link.pathname).toBe('/34600000000');
  expect(link.searchParams.get('text')).toBe(`Quiero canjear mi vale: ${voucher.title}`);
});

it('lets the person choose the contact when there is no number', () => {
  expect(new URL(new WhatsAppRedemptionChannel().linkFor(voucher)).pathname).toBe('/');
});
