import '@fontsource/barlow/latin-500.css';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/kanit/latin-600.css';
import '@fontsource/kanit/latin-700-italic.css';
import '@fontsource/kanit/latin-800-italic.css';
import './ui/base.css';
import sealedPass from 'virtual:sealed-pass';
import { GameSession } from './application/GameSession';
import { cars } from './content/cars';
import { vouchers } from './content/vouchers';
import { LocalStorageProgressRepository } from './infrastructure/LocalStorageProgressRepository';
import { SealedPassVault } from './infrastructure/SealedPassVault';
import { WhatsAppRedemptionChannel } from './infrastructure/WhatsAppRedemptionChannel';
import { AccessScreen } from './ui/access/AccessScreen';
import { GameScreen } from './ui/GameScreen';

const container = document.querySelector<HTMLElement>('#app')!;
const vault = new SealedPassVault(sealedPass);
const pass = vault.remembered() ?? (await new AccessScreen(vault).requestPass(container));

const session = new GameSession({ cars, vouchers }, new LocalStorageProgressRepository());
const channel = new WhatsAppRedemptionChannel(pass.whatsAppNumber);

new GameScreen(session, channel, pass.plateName).mount(container);
