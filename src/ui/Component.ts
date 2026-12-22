import type { GameSnapshot } from '../application/GameSession';

export abstract class Component {
  readonly element: HTMLElement;

  protected constructor(markup: string) {
    const template = document.createElement('template');
    template.innerHTML = markup.trim();
    this.element = template.content.firstElementChild as HTMLElement;
  }

  abstract render(snapshot: GameSnapshot): void;

  protected part<T extends Element = HTMLElement>(name: string): T {
    return this.element.querySelector<T>(`[data-part="${name}"]`)!;
  }

  protected parts<T extends Element = HTMLElement>(name: string): T[] {
    return [...this.element.querySelectorAll<T>(`[data-part="${name}"]`)];
  }
}
