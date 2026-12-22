import type { PassVault } from '../application/PassVault';
import type { VipPass } from '../domain/VipPass';
import { PassCipher, type SealedPass } from './PassCipher';

const KEY = 'pase-vip-la-familia/pass';

interface RememberedPass {
  readonly seal: string;
  readonly pass: VipPass;
}

export class SealedPassVault implements PassVault {
  constructor(private readonly sealed: SealedPass, private readonly cipher = new PassCipher()) {}

  remembered(): VipPass | null {
    try {
      const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null') as RememberedPass | null;
      return stored?.seal === this.sealed.data ? stored.pass : null;
    } catch {
      return null;
    }
  }

  async open(passphrase: string): Promise<VipPass | null> {
    const pass = await this.cipher.unseal(this.sealed, passphrase);
    if (pass) this.remember(pass);
    return pass;
  }

  private remember(pass: VipPass): void {
    try {
      localStorage.setItem(KEY, JSON.stringify({ seal: this.sealed.data, pass } satisfies RememberedPass));
    } catch {
      return;
    }
  }
}
