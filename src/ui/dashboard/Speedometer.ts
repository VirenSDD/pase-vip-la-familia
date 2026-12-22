import type { GameSnapshot } from '../../application/GameSession';
import { Gear } from '../../domain/Gear';
import { Component } from '../Component';

const CENTER = 58;
const SWEEP = 270;
const MAX_SPEED = Gear.nitro.speed;
const RED_LINE = 200;

const angleOf = (speed: number) => -SWEEP / 2 + (speed / MAX_SPEED) * SWEEP;

const pointAt = (speed: number, radius: number) => {
  const radians = (angleOf(speed) * Math.PI) / 180;
  return `${(CENTER + radius * Math.sin(radians)).toFixed(1)} ${(CENTER - radius * Math.cos(radians)).toFixed(1)}`;
};

const ticks = Array.from({ length: MAX_SPEED / 20 + 1 }, (_, index) => index * 20)
  .map((speed) => `M${pointAt(speed, 50)}L${pointAt(speed, speed % 40 ? 45 : 41)}`)
  .join('');

const markup = `
<div class="speedometer">
  <svg aria-hidden="true" viewBox="0 0 116 116">
    <path class="speedometer__ticks" d="${ticks}"></path>
    <path class="speedometer__red-line" d="M${pointAt(RED_LINE, 52)}A52 52 0 0 1 ${pointAt(MAX_SPEED, 52)}"></path>
  </svg>
  <div class="speedometer__needle" data-part="needle"></div>
  <p class="speedometer__reading"><strong data-part="speed"></strong>km/h</p>
</div>`;

export class Speedometer extends Component {
  constructor() {
    super(markup);
  }

  render({ gearbox }: GameSnapshot): void {
    this.part('speed').textContent = String(gearbox.current.speed);
    this.part('needle').style.setProperty('--angle', `${angleOf(gearbox.current.speed)}deg`);
  }
}
