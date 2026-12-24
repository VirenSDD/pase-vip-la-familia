# Pase VIP La Familia

Un regalo en forma de juego para el móvil: una palanca de seis marchas que, al subirlas en orden, desbloquea vales canjeables por WhatsApp.

## Empezar

```bash
cp .env.example .env.local
npm install
npm run dev
```

| Variable | Para qué sirve |
| --- | --- |
| `PASS_PLATE_NAME` | Nombre que aparece en la matrícula |
| `PASS_WHATSAPP_NUMBER` | Número que recibe los canjes, con prefijo de país |
| `PASS_PASSPHRASE` | Clave para entrar: al menos 4 palabras y 20 caracteres |

## Privacidad

El nombre y el número se cifran al compilar (PBKDF2 y AES-GCM) y solo se descifran en el navegador con la clave. `.env.local` no se sube al repositorio.

El contenido cifrado es público, así que alguien podría descargarlo y probar claves sin límite: usa palabras al azar, no una frase conocida ni datos personales. Los vales y sus textos no están cifrados.

El navegador solo permite descifrar en `https` o en `localhost`.

## Personalizar

- `src/content/vouchers.ts`: vales, en el orden de las marchas. El séptimo es el del nitro.
- `src/content/cars.ts`: coches del selector.

## Estructura

- `src/domain`: marchas, vales, garaje y reglas de la palanca, sin depender del navegador.
- `src/application`: la partida y los puertos `ProgressRepository` y `RedemptionChannel`.
- `src/infrastructure`: guardado en `localStorage`, cifrado del pase y canje por WhatsApp. Para cambiarlos, otra implementación del puerto y una línea en `src/main.ts`.
- `src/ui`: un componente y su hoja de estilos por pieza. `scene/landscape` genera el paisaje sin fin y el paso del día.

## Comprobar

```bash
npm test
npm run test:e2e
npm run build
```

## Publicar

```bash
npm run deploy
```

Compila en local y sube solo el resultado a la rama `gh-pages`.
