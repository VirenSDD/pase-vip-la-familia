import './voucher.css';
import type { GameSnapshot } from '../../application/GameSession';
import type { RedemptionChannel } from '../../application/RedemptionChannel';
import type { Voucher } from '../../domain/Voucher';
import { Component } from '../Component';
import { icons } from '../icons';

const markup = `
<div class="voucher-popup" hidden>
  <article class="voucher" role="dialog" aria-labelledby="voucher-title" tabindex="-1" data-part="ticket">
    <div class="voucher__offer">
      <div class="voucher__top"><span data-part="gear"></span><button class="voucher__close" type="button" aria-label="Guardar vale" data-part="close">${icons.close}</button></div>
      <h2 class="voucher__title" id="voucher-title" data-part="title"></h2>
      <p class="voucher__description" data-part="description"></p>
      <div class="voucher__actions">
        <a class="voucher__redeem" target="_blank" rel="noopener" data-part="redeem"></a>
        <span class="voucher__stamp" data-part="stamp">Canjeado</span>
      </div>
    </div>
    <div class="voucher__stub">
      <p class="voucher__phrase" data-part="phrase"></p>
      <p class="voucher__inspiration" data-part="inspiration"></p>
    </div>
  </article>
</div>`;

export interface VoucherActions {
  onClose(): void;
  onRedeem(): void;
}

export class VoucherPopup extends Component {
  private shown: Voucher | null = null;

  constructor(private readonly channel: RedemptionChannel, actions: VoucherActions) {
    super(markup);
    this.part('close').addEventListener('click', actions.onClose);
    this.part('redeem').addEventListener('click', actions.onRedeem);
    this.element.addEventListener('click', (event) => {
      if (event.target === this.element) actions.onClose();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') actions.onClose();
    });
  }

  render({ openVoucher, vouchers }: GameSnapshot): void {
    this.element.hidden = !openVoucher;
    if (openVoucher) {
      const isRedeemed = vouchers.isRedeemed(openVoucher);
      this.part('stamp').hidden = !isRedeemed;
      this.part('redeem').textContent = isRedeemed ? 'Enviar otra vez' : `Canjear por ${this.channel.name}`;
      if (openVoucher !== this.shown) this.present(openVoucher);
    }
    this.shown = openVoucher;
  }

  private present(voucher: Voucher): void {
    this.part('gear').textContent = `Vale de ${voucher.gear.ordinal}`;
    this.part('title').textContent = voucher.title;
    this.part('description').textContent = voucher.description;
    this.part('phrase').textContent = voucher.phrase;
    this.part('inspiration').textContent = voucher.inspiration;
    this.part<HTMLAnchorElement>('redeem').href = this.channel.linkFor(voucher);
    this.part('ticket').scrollTop = 0;
    this.part('ticket').focus({ preventScroll: true });
  }
}
