import type { VipPass } from '../domain/VipPass';

export interface SealedPass {
  readonly salt: string;
  readonly iv: string;
  readonly data: string;
}

const ITERATIONS = 1_000_000;

const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const fromBase64 = (text: string) => Uint8Array.from(atob(text), (character) => character.charCodeAt(0));

export class PassCipher {
  async seal(pass: VipPass, passphrase: string): Promise<SealedPass> {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await this.deriveKey(passphrase, salt);
    const content = new TextEncoder().encode(JSON.stringify(pass));
    const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, content);
    return { salt: toBase64(salt), iv: toBase64(iv), data: toBase64(new Uint8Array(data)) };
  }

  async unseal(sealed: SealedPass, passphrase: string): Promise<VipPass | null> {
    const key = await this.deriveKey(passphrase, fromBase64(sealed.salt));
    try {
      const content = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: fromBase64(sealed.iv) },
        key,
        fromBase64(sealed.data),
      );
      return JSON.parse(new TextDecoder().decode(content)) as VipPass;
    } catch {
      return null;
    }
  }

  static normalize(passphrase: string): string {
    return passphrase.normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  private async deriveKey(passphrase: string, salt: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
    const secret = new TextEncoder().encode(PassCipher.normalize(passphrase));
    const material = await crypto.subtle.importKey('raw', secret, 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
      material,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    );
  }
}
