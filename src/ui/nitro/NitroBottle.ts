import './nitro.css';
import type { GameSnapshot } from '../../application/GameSession';
import { Gear } from '../../domain/Gear';
import { Component } from '../Component';

const markup = `
<button class="nitro" type="button">
  <span class="nitro__cap" aria-hidden="true"></span>
  <span class="nitro__tank" aria-hidden="true"><span class="nitro__level"></span></span>
  <span class="nitro__label">NOS</span>
  <span class="nitro__status" data-part="status"></span>
</button>`;

export class NitroBottle extends Component {
  constructor(onFire: () => void) {
    super(markup);
    this.element.addEventListener('click', onFire);
  }

  render({ gearbox }: GameSnapshot): void {
    const remaining = gearbox.remainingUntilNitro;
    const button = this.element as HTMLButtonElement;
    button.disabled = remaining > 0;
    button.setAttribute('aria-label', remaining ? 'Nitro, bloqueado hasta sexta' : 'Activar nitro');
    button.style.setProperty('--level', `${((Gear.top.position - remaining) / Gear.top.position) * 100}%`);
    this.part('status').textContent = this.describe(remaining);
  }

  private describe(remaining: number): string {
    if (remaining === 0) return '¡Púlsame!';
    return remaining === 1 ? 'Falta 1' : `Faltan ${remaining}`;
  }
}
