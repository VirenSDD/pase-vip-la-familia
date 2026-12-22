import { expect, it } from 'vitest';
import { PassCipher } from '../src/infrastructure/PassCipher';

const pass = { plateName: 'PRUEBA', whatsAppNumber: '34600000000' };
const cipher = new PassCipher();

it('opens the pass only with the right passphrase', async () => {
  const sealed = await cipher.seal(pass, 'cuatro palabras muy secretas');
  expect(await cipher.unseal(sealed, 'cuatro palabras muy secretas')).toEqual(pass);
  expect(await cipher.unseal(sealed, 'cuatro palabras muy distintas')).toBeNull();
});

it('forgives capitals and extra spaces', async () => {
  const sealed = await cipher.seal(pass, 'cuatro palabras muy secretas');
  expect(await cipher.unseal(sealed, ' Cuatro  palabras muy Secretas ')).toEqual(pass);
});

it('does not expose the content', async () => {
  const sealed = await cipher.seal(pass, 'cuatro palabras muy secretas');
  expect(atob(sealed.data)).not.toContain(pass.whatsAppNumber);
});
