import './access.css';
import type { PassVault } from '../../application/PassVault';
import type { VipPass } from '../../domain/VipPass';

const markup = `
<form class="access">
  <svg class="access__key" aria-hidden="true" viewBox="0 0 220 96">
    <path fill="#c9ced6" d="M92 38h108l12 10-12 12h-12l-7-7-8 7h-9l-7-7-8 7H92z"></path>
    <path fill="#8b919c" d="M92 49h118l-10 11h-12l-7-7-8 7h-9l-7-7-8 7H92z"></path>
    <rect x="8" y="14" width="96" height="68" rx="24" fill="#ff7a1a"></rect>
    <path fill="#c24c08" d="M8 50h96v8a24 24 0 0 1-24 24H32A24 24 0 0 1 8 58z"></path>
    <circle cx="30" cy="48" r="9" fill="#0e0f13"></circle>
    <path d="M58 34v28M72 34v28M86 34v28M58 48h28" stroke="#17100a" stroke-width="5" stroke-linecap="round"></path>
  </svg>
  <h1 class="access__title">Pase VIP <span>La Familia</span></h1>
  <label class="access__label" for="passphrase">Escribe la clave para arrancar</label>
  <div class="access__field">
    <input class="access__input" id="passphrase" type="password" autocomplete="current-password" autocapitalize="none" spellcheck="false" required aria-describedby="access-message" />
    <button class="access__reveal" type="button" aria-controls="passphrase" aria-pressed="false">Ver</button>
  </div>
  <p class="access__message" id="access-message" role="status"></p>
  <button class="access__start" type="submit">Arrancar</button>
</form>`;

export class AccessScreen {
  private readonly form: HTMLFormElement;

  constructor(private readonly vault: PassVault) {
    const template = document.createElement('template');
    template.innerHTML = markup.trim();
    this.form = template.content.firstElementChild as HTMLFormElement;
    this.find('.access__reveal').addEventListener('click', () => this.toggleVisibility());
  }

  requestPass(container: HTMLElement): Promise<VipPass> {
    container.append(this.form);
    return new Promise((resolve) => {
      this.form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const pass = await this.tryToOpen();
        if (!pass) return;
        this.form.remove();
        resolve(pass);
      });
    });
  }

  private async tryToOpen(): Promise<VipPass | null> {
    if (!window.isSecureContext) {
      this.say('Abre la página con https para poder entrar');
      return null;
    }
    this.setBusy(true);
    const pass = await this.vault.open(this.input.value);
    this.setBusy(false);
    if (!pass) this.reject();
    return pass;
  }

  private reject(): void {
    this.say('Esa clave no arranca. Prueba otra vez');
    this.input.setAttribute('aria-invalid', 'true');
    this.input.select();
  }

  private setBusy(isBusy: boolean): void {
    const start = this.find<HTMLButtonElement>('.access__start');
    start.disabled = isBusy;
    start.textContent = isBusy ? 'Arrancando…' : 'Arrancar';
    if (!isBusy) return;
    this.say('');
    this.input.removeAttribute('aria-invalid');
  }

  private toggleVisibility(): void {
    const isHidden = this.input.type === 'password';
    this.input.type = isHidden ? 'text' : 'password';
    const reveal = this.find('.access__reveal');
    reveal.textContent = isHidden ? 'Ocultar' : 'Ver';
    reveal.setAttribute('aria-pressed', String(isHidden));
  }

  private say(message: string): void {
    this.find('.access__message').textContent = message;
  }

  private get input(): HTMLInputElement {
    return this.find<HTMLInputElement>('.access__input');
  }

  private find<T extends HTMLElement = HTMLElement>(selector: string): T {
    return this.form.querySelector<T>(selector)!;
  }
}
