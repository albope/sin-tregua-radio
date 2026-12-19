"use client";

import { useEffect, useRef, useState } from "react";
import { SealMark } from "./BrandLogo";
import "./SplashScreen.css";

/** Lo que tarda la animación completa, con margen, antes de retirar la capa. */
const REMOVE_AFTER_MS = 3200;

/**
 * Animación de arranque de la app instalada: el sello late, su campo
 * azulgrana llena la pantalla y se abre por el corte para dejar ver la app.
 * La animación es CSS puro (SplashScreen.css); aquí solo se retira la capa
 * cuando ha terminado, o enseguida si no toca mostrarla (navegador normal o
 * recarga dentro de la misma apertura; ver src/lib/splash.ts).
 */
export default function SplashScreen() {
  const ref = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.getComputedStyle(el).display === "none") {
      setDone(true);
      return;
    }
    const timer = window.setTimeout(() => setDone(true), REMOVE_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, []);

  if (done) return null;

  return (
    <div ref={ref} className="st-splash" aria-hidden="true">
      <div className="st-splash__base" />
      <div className="st-splash__field">
        <div className="st-splash__half st-splash__half--blue" />
        <div className="st-splash__half st-splash__half--garnet" />
      </div>
      <SealMark
        className="st-splash__seal"
        fieldClassName="st-splash__seal-field"
      />
      <div className="st-splash__word" />
    </div>
  );
}
