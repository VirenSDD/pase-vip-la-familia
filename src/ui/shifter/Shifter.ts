import './shifter.css';
import type { GameSnapshot } from '../../application/GameSession';
import { Gear } from '../../domain/Gear';
import { ShiftGate, type Point } from '../../domain/ShiftGate';
import { Component } from '../Component';

const RAILS = 'M48 66V182M120 66V182M192 66V182M48 124H192';

const markup = `
<div class="shifter">
  <svg class="shifter__rails" aria-hidden="true" viewBox="0 0 ${ShiftGate.width} ${ShiftGate.height}">
    <path class="shifter__groove" d="${RAILS}"></path>
    <path class="shifter__slot" d="${RAILS}"></path>
  </svg>
  <div class="shifter__knob" aria-hidden="true" data-part="knob"></div>
</div>`;

export interface ShifterActions {
  canEngage(gear: Gear): boolean;
  onGrab(): void;
  onEngage(gear: Gear): void;
  onRelease(): void;
  onBlocked(): void;
}

export class Shifter extends Component {
  private readonly labels: ReadonlyMap<Gear, HTMLButtonElement>;
  private gate: ShiftGate | null = null;
  private pointer: Point = { x: 0, y: 0 };
  private pointerId: number | null = null;
  private leverPosition = ShiftGate.restingPoint(Gear.neutral);
  private lastBlocked: Gear | null = null;

  constructor(private readonly actions: ShifterActions) {
    super(markup);
    this.labels = new Map(Gear.lever.map((gear) => [gear, this.createLabel(gear)]));
    this.element.append(...this.labels.values());
    this.element.addEventListener('pointerdown', (event) => this.grab(event));
    this.element.addEventListener('pointermove', (event) => this.drag(event));
    this.element.addEventListener('pointerup', (event) => this.drop(event));
    this.element.addEventListener('pointercancel', (event) => this.drop(event));
  }

  render({ gearbox }: GameSnapshot): void {
    this.labels.forEach((label, gear) => {
      const isLocked = !gearbox.canEngage(gear);
      label.disabled = isLocked;
      label.dataset.state = gear.equals(gearbox.current)
        ? 'current'
        : gear.equals(gearbox.nextToUnlock) ? 'next' : isLocked ? 'locked' : 'unlocked';
      label.setAttribute('aria-pressed', String(gear.equals(gearbox.current)));
      label.setAttribute('aria-label', `Meter ${gear.ordinal}${isLocked ? ', bloqueada' : ''}`);
    });
    if (this.gate) return;
    this.placeKnob(ShiftGate.restingPoint(gearbox.current));
    this.part('knob').textContent = gearbox.current.isNeutral
      ? 'N'
      : String(Math.min(gearbox.current.position, Gear.top.position));
  }

  private createLabel(gear: Gear): HTMLButtonElement {
    const { x, y } = ShiftGate.restingPoint(gear);
    const label = document.createElement('button');
    label.type = 'button';
    label.className = 'shifter__label';
    label.dataset.side = y < ShiftGate.height / 2 ? 'top' : 'bottom';
    label.style.left = `${(x / ShiftGate.width) * 100}%`;
    label.textContent = String(gear.position);
    label.addEventListener('click', () => this.actions.onEngage(gear));
    return label;
  }

  private grab(event: PointerEvent): void {
    if (this.gate || (event.target as Element).closest('button')) return;
    this.element.setPointerCapture(event.pointerId);
    this.pointerId = event.pointerId;
    this.pointer = { x: event.clientX, y: event.clientY };
    this.gate = new ShiftGate(this.leverPosition, (gear) => this.actions.canEngage(gear));
    this.lastBlocked = null;
    this.element.dataset.dragging = '';
    this.part('knob').textContent = '';
    this.actions.onGrab();
  }

  private drag(event: PointerEvent): void {
    if (!this.gate || event.pointerId !== this.pointerId) return;
    const scale = ShiftGate.width / this.element.getBoundingClientRect().width;
    this.gate.moveBy((event.clientX - this.pointer.x) * scale, (event.clientY - this.pointer.y) * scale);
    this.pointer = { x: event.clientX, y: event.clientY };
    this.placeKnob(this.gate.position);
    this.warnIfBlocked(this.gate.blockedGear);
  }

  private drop(event: PointerEvent): void {
    if (!this.gate || event.pointerId !== this.pointerId) return;
    const gear = this.gate.selectedGear;
    this.gate = null;
    this.pointerId = null;
    delete this.element.dataset.dragging;
    if (gear.isNeutral) this.actions.onRelease();
    else this.actions.onEngage(gear);
  }

  private warnIfBlocked(gear: Gear | null): void {
    if (gear && !this.lastBlocked?.equals(gear)) this.actions.onBlocked();
    this.lastBlocked = gear;
  }

  private placeKnob(point: Point): void {
    this.leverPosition = point;
    const knob = this.part('knob');
    knob.style.left = `${(point.x / ShiftGate.width) * 100}%`;
    knob.style.top = `${(point.y / ShiftGate.height) * 100}%`;
  }
}
