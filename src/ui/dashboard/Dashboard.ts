import './dashboard.css';
import type { GameSnapshot } from '../../application/GameSession';
import { Gear } from '../../domain/Gear';
import { Component } from '../Component';
import { icons } from '../icons';
import { Speedometer } from './Speedometer';

const markup = `
<section class="dashboard" aria-label="Velocidad y vales">
  <div class="dashboard__slots" data-part="slots"></div>
</section>`;

export class Dashboard extends Component {
  private readonly speedometer = new Speedometer();
  private readonly slots: ReadonlyMap<Gear, HTMLButtonElement>;

  constructor(onOpenVoucher: (gear: Gear) => void) {
    super(markup);
    this.element.prepend(this.speedometer.element);
    this.slots = new Map(Gear.lever.map((gear) => [gear, this.createSlot(gear, onOpenVoucher)]));
    this.part('slots').append(...this.slots.values());
  }

  render(snapshot: GameSnapshot): void {
    this.speedometer.render(snapshot);
    this.slots.forEach((slot, gear) => this.renderSlot(slot, gear, snapshot));
  }

  private createSlot(gear: Gear, onOpenVoucher: (gear: Gear) => void): HTMLButtonElement {
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = 'slot';
    slot.addEventListener('click', () => onOpenVoucher(gear));
    return slot;
  }

  private renderSlot(slot: HTMLButtonElement, gear: Gear, { gearbox, vouchers }: GameSnapshot): void {
    const voucher = vouchers.forGear(gear)!;
    const state = !gearbox.isUnlocked(gear) ? 'locked' : vouchers.isRedeemed(voucher) ? 'redeemed' : 'ticket';
    if (slot.dataset.state === state) return;
    slot.dataset.state = state;
    slot.disabled = state === 'locked';
    slot.innerHTML = `<span>${gear.position}</span>${icons[state]}`;
    slot.setAttribute('aria-label', state === 'locked' ? `Vale ${gear.position}, bloqueado` : `Ver vale: ${voucher.title}`);
  }
}
