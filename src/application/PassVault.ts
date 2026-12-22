import type { VipPass } from '../domain/VipPass';

export interface PassVault {
  remembered(): VipPass | null;
  open(passphrase: string): Promise<VipPass | null>;
}
