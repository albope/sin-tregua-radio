/**
 * Logotipo de Sin Tregua Radio: sello ST + rótulo.
 *
 * El sello está dibujado sobre una retícula de 48 × 48. El corte azulgrana y
 * las iniciales comparten la inclinación de Barlow Black Italic (1/8), y el
 * corte pasa entre la S y la T. Las letras son contornos, no texto, para que
 * se vean igual aunque la tipografía no haya cargado.
 *
 * Los iconos de la app y de la pestaña salen del mismo dibujo: ver
 * `generate-icons.js` en la raíz del proyecto.
 */

const SEAL_LETTERS =
  "M9.17 28.07Q9.17 27.85 9.22 27.35L9.27 27Q9.29 26.82 9.41 26.73Q9.52 26.63 9.67 26.63L13.44 26.63Q13.62 26.63 13.71 26.73Q13.79 26.82 13.77 27L13.74 27.15Q13.67 27.85 14.31 28.39Q14.94 28.93 16.14 28.93Q17.12 28.93 17.54 28.48Q17.97 28.02 17.97 27.55Q17.97 27.05 17.51 26.8Q17.04 26.55 15.89 26.2L15.22 25.98Q13.09 25.3 11.66 24.19Q10.22 23.07 10.22 21Q10.22 19.25 11.16 17.9Q12.09 16.55 13.71 15.8Q15.32 15.05 17.24 15.05Q18.99 15.05 20.38 15.68Q21.77 16.3 22.54 17.46Q23.32 18.63 23.32 20.13Q23.32 20.35 23.27 20.85L23.24 21.07Q23.22 21.25 23.11 21.35Q22.99 21.45 22.82 21.45L19.07 21.45Q18.89 21.45 18.81 21.35Q18.72 21.25 18.74 21.07L18.74 21.05Q18.82 20.57 18.58 20.13Q18.34 19.67 17.83 19.38Q17.32 19.07 16.57 19.07Q15.74 19.07 15.24 19.44Q14.74 19.8 14.74 20.42Q14.74 21 15.41 21.39Q16.07 21.77 17.92 22.4Q18.12 22.48 19.46 22.91Q20.79 23.35 21.69 24.39Q22.59 25.43 22.59 26.9Q22.59 27.1 22.54 27.55Q22.22 30.07 20.24 31.51Q18.27 32.95 15.29 32.95Q12.44 32.95 10.81 31.64Q9.17 30.32 9.17 28.07Z" +
  "M39.56 15.63L39.16 18.92Q39.13 19.1 39.03 19.2Q38.93 19.3 38.76 19.3L34.71 19.3Q34.58 19.3 34.53 19.45L32.96 32.38Q32.93 32.55 32.82 32.65Q32.71 32.75 32.53 32.75L28.71 32.75Q28.53 32.75 28.44 32.65Q28.36 32.55 28.38 32.38L29.98 19.45Q29.98 19.3 29.86 19.3L25.93 19.3Q25.76 19.3 25.67 19.2Q25.58 19.1 25.61 18.92L26.01 15.63Q26.03 15.45 26.14 15.35Q26.26 15.25 26.43 15.25L39.26 15.25Q39.41 15.25 39.49 15.35Q39.58 15.45 39.56 15.63Z";

interface SealMarkProps {
  className?: string;
  /** Clases para el campo azulgrana (la animación de arranque lo desvanece) */
  fieldClassName?: string;
}

export function SealMark({ className = "", fieldClassName }: SealMarkProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {/* Campo azul y mitad granate, cortados con la inclinación de las letras */}
      <g className={fieldClassName}>
        <rect x="4.5" y="4.5" width="39" height="39" rx="10" fill="#004D98" />
        <path
          d="M26.4375 4.5H33.5a10 10 0 0 1 10 10v19a10 10 0 0 1-10 10H21.5625Z"
          fill="#A50044"
        />
      </g>
      {/* Filo dorado, concéntrico con el campo */}
      <rect
        x="0.75"
        y="0.75"
        width="46.5"
        height="46.5"
        rx="13.75"
        fill="none"
        stroke="#C5A059"
        strokeWidth="1.5"
      />
      <path d={SEAL_LETTERS} fill="#FFFFFF" />
    </svg>
  );
}

interface BrandLogoProps {
  className?: string;
  /** Clases extra para «Sin Tregua» (p. ej. un color al pasar el cursor) */
  nameClassName?: string;
}

export default function BrandLogo({
  className = "",
  nameClassName = "",
}: BrandLogoProps) {
  return (
    <span
      className={`inline-flex items-center gap-[11px] leading-none ${className}`}
    >
      <SealMark className="h-11 w-11 shrink-0" />
      <span className="flex flex-col">
        <span
          className={`font-display font-black text-[22px] leading-none tracking-[0.012em] uppercase whitespace-nowrap text-white ${nameClassName}`}
        >
          Sin Tregua
        </span>
        <span className="mt-1 flex items-center gap-2 font-display font-bold text-[11px] leading-none tracking-[0.32em] uppercase text-levante-dorado-light">
          <span className="h-px flex-1 bg-current opacity-70" />
          {/* El margen negativo compensa el espaciado tras la última letra */}
          <span className="-mr-[0.32em]">Radio</span>
          <span className="h-px flex-1 bg-current opacity-70" />
        </span>
      </span>
    </span>
  );
}
