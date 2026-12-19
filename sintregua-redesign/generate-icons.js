const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

/**
 * Genera los iconos de la PWA y de la pestaña a partir del sello ST, y las
 * imágenes de arranque del iPhone (public/splash).
 *
 * El dibujo es el mismo que el del componente src/components/BrandLogo.tsx:
 * retícula de 48 × 48, corte azulgrana con inclinación 1/8 y las iniciales
 * en contornos de Barlow Black Italic.
 *
 * Uso: node generate-icons.js
 */

const AZUL = '#004D98';
const AZUL_OSCURO = '#003366';
const GRANATE = '#A50044';
const DORADO = '#C5A059';

// Iniciales ST sobre la retícula de 48 (las mismas que en BrandLogo.tsx)
const LETTERS_48 = 'M9.17 28.07Q9.17 27.85 9.22 27.35L9.27 27Q9.29 26.82 9.41 26.73Q9.52 26.63 9.67 26.63L13.44 26.63Q13.62 26.63 13.71 26.73Q13.79 26.82 13.77 27L13.74 27.15Q13.67 27.85 14.31 28.39Q14.94 28.93 16.14 28.93Q17.12 28.93 17.54 28.48Q17.97 28.02 17.97 27.55Q17.97 27.05 17.51 26.8Q17.04 26.55 15.89 26.2L15.22 25.98Q13.09 25.3 11.66 24.19Q10.22 23.07 10.22 21Q10.22 19.25 11.16 17.9Q12.09 16.55 13.71 15.8Q15.32 15.05 17.24 15.05Q18.99 15.05 20.38 15.68Q21.77 16.3 22.54 17.46Q23.32 18.63 23.32 20.13Q23.32 20.35 23.27 20.85L23.24 21.07Q23.22 21.25 23.11 21.35Q22.99 21.45 22.82 21.45L19.07 21.45Q18.89 21.45 18.81 21.35Q18.72 21.25 18.74 21.07L18.74 21.05Q18.82 20.57 18.58 20.13Q18.34 19.67 17.83 19.38Q17.32 19.07 16.57 19.07Q15.74 19.07 15.24 19.44Q14.74 19.8 14.74 20.42Q14.74 21 15.41 21.39Q16.07 21.77 17.92 22.4Q18.12 22.48 19.46 22.91Q20.79 23.35 21.69 24.39Q22.59 25.43 22.59 26.9Q22.59 27.1 22.54 27.55Q22.22 30.07 20.24 31.51Q18.27 32.95 15.29 32.95Q12.44 32.95 10.81 31.64Q9.17 30.32 9.17 28.07ZM39.56 15.63L39.16 18.92Q39.13 19.1 39.03 19.2Q38.93 19.3 38.76 19.3L34.71 19.3Q34.58 19.3 34.53 19.45L32.96 32.38Q32.93 32.55 32.82 32.65Q32.71 32.75 32.53 32.75L28.71 32.75Q28.53 32.75 28.44 32.65Q28.36 32.55 28.38 32.38L29.98 19.45Q29.98 19.3 29.86 19.3L25.93 19.3Q25.76 19.3 25.67 19.2Q25.58 19.1 25.61 18.92L26.01 15.63Q26.03 15.45 26.14 15.35Q26.26 15.25 26.43 15.25L39.26 15.25Q39.41 15.25 39.49 15.35Q39.58 15.45 39.56 15.63Z';
// Iniciales redibujadas para la retícula de 16 px
const LETTERS_16 = 'M1.543 9.77Q1.543 9.672 1.565 9.455L1.587 9.303Q1.598 9.227 1.646 9.183Q1.695 9.14 1.76 9.14L3.4 9.14Q3.476 9.14 3.514 9.183Q3.552 9.227 3.541 9.303L3.53 9.368Q3.498 9.672 3.774 9.905Q4.051 10.139 4.572 10.139Q4.996 10.139 5.18 9.943Q5.365 9.748 5.365 9.542Q5.365 9.325 5.164 9.216Q4.963 9.107 4.464 8.955L4.171 8.858Q3.248 8.565 2.624 8.081Q1.999 7.598 1.999 6.697Q1.999 5.937 2.406 5.351Q2.814 4.765 3.514 4.439Q4.214 4.113 5.05 4.113Q5.81 4.113 6.413 4.385Q7.015 4.656 7.352 5.161Q7.688 5.666 7.688 6.317Q7.688 6.415 7.667 6.632L7.656 6.73Q7.645 6.806 7.596 6.849Q7.547 6.893 7.471 6.893L5.843 6.893Q5.767 6.893 5.729 6.849Q5.691 6.806 5.702 6.73L5.702 6.719Q5.734 6.513 5.631 6.317Q5.528 6.122 5.305 5.991Q5.083 5.861 4.757 5.861Q4.399 5.861 4.182 6.019Q3.964 6.176 3.964 6.447Q3.964 6.697 4.252 6.865Q4.54 7.034 5.343 7.305Q5.43 7.338 6.011 7.528Q6.592 7.718 6.983 8.168Q7.374 8.619 7.374 9.259Q7.374 9.346 7.352 9.542Q7.211 10.638 6.353 11.263Q5.495 11.887 4.203 11.887Q2.966 11.887 2.254 11.317Q1.543 10.747 1.543 9.77ZM14.772 4.363L14.598 5.796Q14.587 5.872 14.544 5.915Q14.5 5.959 14.424 5.959L12.665 5.959Q12.611 5.959 12.589 6.024L11.905 11.637Q11.894 11.713 11.846 11.757Q11.797 11.8 11.721 11.8L10.06 11.8Q9.984 11.8 9.946 11.757Q9.908 11.713 9.918 11.637L10.613 6.024Q10.613 5.959 10.559 5.959L8.854 5.959Q8.778 5.959 8.74 5.915Q8.702 5.872 8.713 5.796L8.887 4.363Q8.898 4.287 8.947 4.243Q8.996 4.2 9.072 4.2L14.641 4.2Q14.706 4.2 14.744 4.243Q14.782 4.287 14.772 4.363Z';

const svg = (size, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">${body}</svg>`;

// Sello: el que se ve en la cabecera. Fondo transparente.
const SEAL_BODY =
  `<rect x="4.5" y="4.5" width="39" height="39" rx="10" fill="${AZUL}"/>` +
  `<path d="M26.4375 4.5H33.5a10 10 0 0 1 10 10v19a10 10 0 0 1-10 10H21.5625Z" fill="${GRANATE}"/>` +
  `<rect x=".75" y=".75" width="46.5" height="46.5" rx="13.75" fill="none" stroke="${DORADO}" stroke-width="1.5"/>` +
  `<path d="${LETTERS_48}" fill="#fff"/>`;
const SEAL = svg(48, SEAL_BODY);

// Sello para 16 px: el filo dorado ocupa un píxel entero y el campo llega hasta él.
const TINY = svg(16,
  `<rect x=".5" y=".5" width="15" height="15" rx="3.5" fill="${AZUL}"/>` +
  `<path d="M8.9375 .5H12a3.5 3.5 0 0 1 3.5 3.5v8a3.5 3.5 0 0 1-3.5 3.5H7.0625Z" fill="${GRANATE}"/>` +
  `<rect x=".5" y=".5" width="15" height="15" rx="3.5" fill="none" stroke="${DORADO}" stroke-width="1"/>` +
  `<path d="${LETTERS_16}" fill="#fff"/>`);

// Icono de app: los colores llegan a sangre y el filo dorado va por dentro.
const APP = svg(48,
  `<rect width="48" height="48" fill="${AZUL}"/>` +
  `<path d="M27 0H48V48H21Z" fill="${GRANATE}"/>` +
  `<rect x="2.75" y="2.75" width="42.5" height="42.5" rx="10" fill="none" stroke="${DORADO}" stroke-width="1.5"/>` +
  `<path d="${LETTERS_48}" fill="#fff"/>`);

// Icono «maskable»: el sello entero al 68 % sobre azul oscuro, para que quepa
// en la zona segura (círculo del 80 %) con cualquier máscara del sistema.
const MASKABLE = svg(48,
  `<rect width="48" height="48" fill="${AZUL_OSCURO}"/>` +
  `<g transform="translate(24 24) scale(.68) translate(-24 -24)">${SEAL_BODY}</g>`);

const publicDir = path.join(__dirname, 'public');
const iconsDir = path.join(publicDir, 'icons');
const splashDir = path.join(publicDir, 'splash');

// Imagen de arranque del iPhone: el mismo primer fotograma que dibuja
// src/components/SplashScreen.tsx (sello al 26 % del ancho, centrado, sobre azul oscuro).
const iosScreens = require('./src/lib/iosSplashScreens.json');
const SPLASH_SEAL = 0.26;
const splashSvg = (w, h) => {
  const s = w * SPLASH_SEAL;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
    `<rect width="${w}" height="${h}" fill="${AZUL_OSCURO}"/>` +
    `<g transform="translate(${(w - s) / 2} ${(h - s) / 2}) scale(${s / 48})">${SEAL_BODY}</g></svg>`;
};

const icons = [
  { file: 'icons/icon-72x72.png', size: 72, source: APP },
  { file: 'icons/icon-96x96.png', size: 96, source: APP },
  { file: 'icons/icon-128x128.png', size: 128, source: APP },
  { file: 'icons/icon-144x144.png', size: 144, source: APP },
  { file: 'icons/icon-152x152.png', size: 152, source: APP },
  { file: 'icons/icon-192x192.png', size: 192, source: APP },
  { file: 'icons/icon-384x384.png', size: 384, source: APP },
  { file: 'icons/icon-512x512.png', size: 512, source: APP },
  { file: 'icons/icon-192x192-maskable.png', size: 192, source: MASKABLE },
  { file: 'icons/icon-512x512-maskable.png', size: 512, source: MASKABLE },
  { file: 'apple-touch-icon.png', size: 180, source: APP },
  { file: 'icons/favicon-32x32.png', size: 32, source: SEAL },
  { file: 'icons/favicon-16x16.png', size: 16, source: TINY },
];

const render = (source, size) =>
  sharp(Buffer.from(source), { density: 72 * (size / 16) })
    .resize(size, size)
    .png()
    .toBuffer();

// Contenedor .ico con las imágenes PNG dentro (16 y 32 px)
function buildIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  const entries = [];
  let offset = 6 + 16 * images.length;
  for (const { size, data } of images) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size, 0);
    entry.writeUInt8(size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += data.length;
  }
  return Buffer.concat([header, ...entries, ...images.map((i) => i.data)]);
}

async function generateIcons() {
  fs.mkdirSync(iconsDir, { recursive: true });

  const buffers = {};
  for (const icon of icons) {
    const data = await render(icon.source, icon.size);
    fs.writeFileSync(path.join(publicDir, icon.file), data);
    buffers[icon.file] = data;
    console.log(`Generado: ${icon.file} (${icon.size} px)`);
  }

  fs.writeFileSync(
    path.join(publicDir, 'favicon.ico'),
    buildIco([
      { size: 16, data: buffers['icons/favicon-16x16.png'] },
      { size: 32, data: buffers['icons/favicon-32x32.png'] },
    ])
  );
  console.log('Generado: favicon.ico (16 y 32 px)');

  fs.mkdirSync(splashDir, { recursive: true });
  for (const { width, height, ratio } of iosScreens) {
    const w = width * ratio;
    const h = height * ratio;
    const file = `splash/iphone-${w}x${h}.png`;
    await sharp(Buffer.from(splashSvg(w, h)))
      .png({ compressionLevel: 9, palette: true })
      .toFile(path.join(publicDir, file));
    console.log(`Generado: ${file}`);
  }

  // Copia vectorial del icono de app, como referencia
  fs.writeFileSync(path.join(__dirname, 'logo-pwa.svg'), APP + '\n');
  console.log('Generado: logo-pwa.svg');
}

generateIcons().catch((error) => {
  console.error(error);
  process.exit(1);
});
