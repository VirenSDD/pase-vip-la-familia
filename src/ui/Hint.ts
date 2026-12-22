import type { GameSnapshot } from '../application/GameSession';
import { Gear } from '../domain/Gear';
import type { Gearbox } from '../domain/Gearbox';
import { Component } from './Component';

const WARNING_DURATION = 1800;

export class Hint extends Component {
  private message = '';
  private warningTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    super('<p class="hint" aria-live="polite"></p>');
  }

  render({ gearbox }: GameSnapshot): void {
    this.message = this.describe(gearbox);
    if (!this.element.dataset.warning) this.write(this.message);
  }

  warn(message: string): void {
    clearTimeout(this.warningTimer);
    this.element.dataset.warning = 'true';
    this.write(message);
    this.warningTimer = setTimeout(() => this.clearWarning(), WARNING_DURATION);
  }

  clearWarning(): void {
    clearTimeout(this.warningTimer);
    delete this.element.dataset.warning;
    this.write(this.message);
  }

  private write(message: string): void {
    if (this.element.textContent !== message) this.element.textContent = message;
  }

  private describe(gearbox: Gearbox): string {
    if (gearbox.remainingUntilNitro > 0) return `Desliza la palanca y mete ${gearbox.nextToUnlock.ordinal}`;
    return gearbox.current.equals(Gear.nitro) ? 'A fondo' : 'Todo desbloqueado. Dale al nitro';
  }
}
