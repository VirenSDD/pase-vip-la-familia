import type { Gear } from './Gear';

export interface VoucherContent {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly phrase: string;
  readonly inspiration: string;
}

export class Voucher {
  constructor(readonly gear: Gear, private readonly content: VoucherContent) {}

  get id(): string {
    return this.content.id;
  }

  get title(): string {
    return this.content.title;
  }

  get description(): string {
    return this.content.description;
  }

  get phrase(): string {
    return this.content.phrase;
  }

  get inspiration(): string {
    return this.content.inspiration;
  }
}
