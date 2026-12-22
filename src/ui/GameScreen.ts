import type { GameSession } from '../application/GameSession';
import type { RedemptionChannel } from '../application/RedemptionChannel';
import { Gear } from '../domain/Gear';
import type { Component } from './Component';
import { Dashboard } from './dashboard/Dashboard';
import { Hint } from './Hint';
import { NitroBottle } from './nitro/NitroBottle';
import { Scene } from './scene/Scene';
import { Shifter } from './shifter/Shifter';
import { VoucherPopup } from './voucher/VoucherPopup';

const VOUCHER_DELAY = 650;
const ENGAGE_VIBRATION = 25;

export class GameScreen {
  private readonly hint = new Hint();
  private readonly scene: Scene;
  private readonly shifter: Shifter;
  private readonly dashboard: Dashboard;
  private readonly nitro: NitroBottle;
  private readonly popup: VoucherPopup;
  private voucherTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly session: GameSession, channel: RedemptionChannel, plateName: string) {
    this.scene = new Scene(plateName, {
      onPreviousCar: () => session.previousCar(),
      onNextCar: () => session.nextCar(),
    });
    this.dashboard = new Dashboard((gear) => session.showVoucher(gear));
    this.nitro = new NitroBottle(() => this.engage(Gear.nitro));
    this.popup = new VoucherPopup(channel, {
      onClose: () => session.hideVoucher(),
      onRedeem: () => session.redeemOpenVoucher(),
    });
    this.shifter = new Shifter({
      canEngage: (gear) => session.snapshot.gearbox.canEngage(gear),
      onGrab: () => this.grabLever(),
      onEngage: (gear) => this.engage(gear),
      onRelease: () => session.releaseLever(),
      onBlocked: () => this.warnAboutOrder(),
    });
  }

  mount(container: HTMLElement): void {
    const stage = this.group('stage', this.scene, this.dashboard, this.hint, this.popup);
    const controls = this.group('controls', this.shifter, this.nitro);
    container.append(stage, controls);
    this.session.subscribe((snapshot) =>
      [this.scene, this.dashboard, this.hint, this.shifter, this.nitro, this.popup].forEach((component) =>
        component.render(snapshot),
      ),
    );
  }

  private group(className: string, ...components: Component[]): HTMLElement {
    const element = document.createElement('div');
    element.className = className;
    element.append(...components.map((component) => component.element));
    return element;
  }

  private grabLever(): void {
    clearTimeout(this.voucherTimer);
    this.session.hideVoucher();
  }

  private engage(gear: Gear): void {
    clearTimeout(this.voucherTimer);
    if (!this.session.engage(gear)) return;
    this.hint.clearWarning();
    this.scene.accelerate(gear);
    navigator.vibrate?.(ENGAGE_VIBRATION);
    this.voucherTimer = setTimeout(() => this.session.showVoucher(gear), VOUCHER_DELAY);
  }

  private warnAboutOrder(): void {
    this.hint.warn(`Antes tienes que meter ${this.session.snapshot.gearbox.nextToUnlock.ordinal}`);
  }
}
