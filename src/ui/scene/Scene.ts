import './scene.css';
import type { GameSnapshot } from '../../application/GameSession';
import type { Car, CarDetail } from '../../domain/Car';
import type { Gear } from '../../domain/Gear';
import { Component } from '../Component';
import { icons } from '../icons';
import skyline from './skyline.svg?raw';

const ROAD_LENGTH = 860;
const ROAD_PER_GEAR = 45;
const SPIN_PER_GEAR = 220;

const wheel = (x: number) => `
  <g transform="translate(${x} 304)">
    <circle r="64" fill="#08080a"></circle>
    <circle r="47" fill="#2b2e35"></circle>
    <g class="wheel__spokes"><path d="M0-44V44M-42-14L42 14M-26 36L26-36M26 36L-26-36M-42 14L42-14"></path></g>
    <circle class="wheel__rim" r="46"></circle>
    <circle class="wheel__hub" r="12"></circle>
  </g>`;

const markup = `
<section class="scene" aria-label="Coche">
  <div class="scene__skyline" data-part="skyline">${skyline}</div>
  <header class="scene__header">
    <h1 class="scene__title">Pase VIP <span>La Familia</span></h1>
    <p class="plate"><span class="plate__country" aria-hidden="true">E</span><span class="plate__name" data-part="plate"></span></p>
  </header>
  <svg class="car" role="img" viewBox="40 70 1130 330" data-part="car">
    <defs>
      <radialGradient id="car-glow"><stop class="car__glow" offset="0" stop-opacity=".95"></stop><stop class="car__glow" offset=".55" stop-opacity=".35"></stop><stop class="car__glow" offset="1" stop-opacity="0"></stop></radialGradient>
      <linearGradient id="car-paint" x1="0" y1="0" x2="0" y2="1"><stop class="car__paint-light" offset="0"></stop><stop class="car__paint-base" offset="1"></stop></linearGradient>
      <linearGradient id="car-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6b8296"></stop><stop offset="1" stop-color="#161b24"></stop></linearGradient>
      <clipPath id="car-body"><path data-part="body"></path></clipPath>
    </defs>
    <ellipse cx="600" cy="350" rx="570" ry="54" fill="url(#car-glow)"></ellipse>
    <path fill="#0a0a0c" d="M130 262h950v68H130z"></path>
    <path data-part="wing"></path>
    <path fill="url(#car-paint)" data-part="body"></path>
    <g clip-path="url(#car-body)">
      <path data-part="decal"></path>
      <path fill="#000" opacity=".3" d="M0 262C400 246 800 250 1200 266V320H0z"></path>
      <path fill="#ff3b30" data-part="tailLamp"></path>
      <path fill="#fff4d8" data-part="headLamp"></path>
    </g>
    <path fill="url(#car-glass)" data-part="glass"></path>
    <path class="car__roofline" data-part="roofline"></path>
    <path class="car__seams" data-part="seams"></path>
    <path data-part="trim"></path>
    <path fill="#101115" d="M388 304h424l14 24H374zM986 304l132-8 4 18-130 14zM92 304h122v18H98z"></path>
    ${wheel(300)}${wheel(900)}
  </svg>
  <div class="garage">
    <button class="garage__button" type="button" aria-label="Coche anterior" data-part="previous">${icons.previous}</button>
    <p class="garage__label" aria-live="polite"><strong data-part="carName"></strong><span data-part="carNod"></span></p>
    <button class="garage__button" type="button" aria-label="Coche siguiente" data-part="next">${icons.next}</button>
  </div>
</section>`;

export interface SceneActions {
  onPreviousCar(): void;
  onNextCar(): void;
}

export class Scene extends Component {
  private travelled = 0;

  constructor(plateName: string, actions: SceneActions) {
    super(markup);
    this.part('plate').textContent = plateName;
    this.part('previous').addEventListener('click', actions.onPreviousCar);
    this.part('next').addEventListener('click', actions.onNextCar);
  }

  accelerate(gear: Gear): void {
    this.travelled += gear.position;
    this.element.style.setProperty('--spin', `${this.travelled * SPIN_PER_GEAR}deg`);
    this.element.style.setProperty('--road', `${-((this.travelled * ROAD_PER_GEAR) % ROAD_LENGTH)}px`);
  }

  render({ car }: GameSnapshot): void {
    this.part('car').setAttribute('aria-label', car.name);
    this.setText('carName', car.name);
    this.setText('carNod', car.nod);
    this.paint(car);
    this.drawPath('body', car.shape.body);
    this.drawPath('roofline', car.shape.roofline);
    this.drawPath('glass', car.shape.glass);
    this.drawPath('seams', car.shape.seams);
    this.drawPath('tailLamp', car.shape.tailLamp);
    this.drawPath('headLamp', car.shape.headLamp);
    this.drawDetail('wing', car.wing);
    this.drawDetail('decal', car.decal);
    this.drawDetail('trim', car.trim);
  }

  private setText(name: string, text: string): void {
    const element = this.part(name);
    if (element.textContent !== text) element.textContent = text;
  }

  private paint(car: Car): void {
    Object.entries(car.paint).forEach(([name, color]) => this.element.style.setProperty(`--car-${name}`, color));
  }

  private drawPath(name: string, path: string): void {
    this.parts(name).forEach((element) => element.setAttribute('d', path));
  }

  private drawDetail(name: string, detail?: CarDetail): void {
    this.drawPath(name, detail?.path ?? '');
    this.part(name).setAttribute('fill', detail?.color ?? 'none');
  }
}
