import type { VoucherContent } from '../domain/Voucher';

export const vouchers: readonly VoucherContent[] = [
  {
    id: 'noche-de-peli',
    title: 'Noche de peli y cotufas',
    description: 'Tú eliges la película. Yo pongo las cotufas, la manta y cero quejas.',
    phrase: 'Da igual quién cruce primero la meta si en el sofá estamos los dos.',
    inspiration: 'Inspirado en Fast & Furious',
  },
  {
    id: 'regalices-y-chuches',
    title: 'Regalices y chuches',
    description: 'Voy yo a comprarte tus dulces favoritos. La bolsa vuelve llena.',
    phrase: 'He hecho los cálculos: la cantidad óptima de regalices es siempre una bolsa más.',
    inspiration: 'Inspirado en El joven Sheldon',
  },
  {
    id: 'paseo-romantico',
    title: 'Paseo romántico',
    description: 'Al atardecer, de la mano y sin prisa. La ruta la decides tú.',
    phrase: 'Aunque olvidara tu nombre, mis pies sabrían por qué calle buscarte.',
    inspiration: 'Inspirado en Your Name (Kimi no Na wa)',
  },
  {
    id: 'cita-sin-movil',
    title: 'Cita sin móvil',
    description: 'Los dos teléfonos en un cajón. Toda la noche para nosotros.',
    phrase: 'Tú marcas el rumbo y yo remo. Así no hay corriente que nos pare.',
    inspiration: 'Inspirado en La timonel',
  },
  {
    id: 'mision-chocolate-blanco',
    title: 'Misión chocolate blanco',
    description: 'Consigo tu chocolate blanco esté donde esté y te lo llevo a casa.',
    phrase: 'Blanco como la nieve de Arendelle, pero este se derrite por ti.',
    inspiration: 'Inspirado en Frozen',
  },
  {
    id: 'esta-noche-mandas-tu',
    title: 'Esta noche mandas tú',
    description: 'Cena, velas y lo que venga después. Tú pones las reglas.',
    phrase: 'Pide por esa boquita, guerrera, que hoy no pienso decirte que no.',
    inspiration: 'Inspirado en Megan Maxwell',
  },
  {
    id: 'vale-comodin',
    title: 'Vale comodín',
    description: 'Un deseo, el que quieras y cuando quieras. Sin letra pequeña.',
    phrase: 'Has llegado hasta el final. Ahora pisa a fondo.',
    inspiration: 'Tu copiloto',
  },
];
