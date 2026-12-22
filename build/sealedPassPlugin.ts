import { loadEnv, type Plugin } from 'vite';
import { PassCipher } from '../src/infrastructure/PassCipher';

const MODULE = 'virtual:sealed-pass';
const RESOLVED = `\0${MODULE}`;
const MINIMUM_WORDS = 4;
const MINIMUM_LENGTH = 20;
const EXAMPLE_PASSPHRASE = 'frase de ejemplo para desarrollo';

const assertStrong = (passphrase: string) => {
  const normalized = PassCipher.normalize(passphrase);
  const isWeak = normalized.length < MINIMUM_LENGTH || normalized.split(' ').length < MINIMUM_WORDS;
  if (isWeak) throw new Error(`PASS_PASSPHRASE necesita al menos ${MINIMUM_WORDS} palabras y ${MINIMUM_LENGTH} caracteres`);
};

export const sealedPassPlugin = (): Plugin => {
  let env: Record<string, string> = {};
  let isRelease = false;

  const required = (name: string) => {
    const value = env[name]?.trim();
    if (!value) throw new Error(`Falta ${name} en .env.local`);
    return value;
  };

  return {
    name: 'sealed-pass',
    configResolved(config) {
      env = loadEnv(config.mode, config.root, 'PASS_');
      isRelease = config.command === 'build';
    },
    resolveId: (id) => (id === MODULE ? RESOLVED : undefined),
    async load(id) {
      if (id !== RESOLVED) return undefined;
      const passphrase = required('PASS_PASSPHRASE');
      assertStrong(passphrase);
      if (isRelease && PassCipher.normalize(passphrase) === EXAMPLE_PASSPHRASE) {
        throw new Error('Cambia la PASS_PASSPHRASE de ejemplo antes de compilar');
      }
      const pass = { plateName: required('PASS_PLATE_NAME'), whatsAppNumber: required('PASS_WHATSAPP_NUMBER') };
      return `export default ${JSON.stringify(await new PassCipher().seal(pass, passphrase))}`;
    },
  };
};
