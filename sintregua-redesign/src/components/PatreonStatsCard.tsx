"use client";

import { useEffect, useState, type ReactNode } from "react";
import { PatreonApiResponse } from "@/lib/types/patreon";
import { formatPatreonNumber } from "@/lib/utils/patreon-stats";
import { SOCIAL_LINKS } from "@/lib/constants";

// Componente helper para animación count-up
const AnimatedNumber = ({ value }: { value: number }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    const duration = 1500; // 1.5 segundos
    const increment = end / (duration / 16); // 60fps

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [value]);

  return <>{formatPatreonNumber(count)}</>;
};

// Marco común de la tarjeta para los tres estados (carga, error y datos)
function CardShell({ children }: { children: ReactNode }) {
  return (
    <section className="py-20 lg:py-24 bg-neutral-cream">
      <div className="max-w-5xl mx-auto px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-levante-azul-deep to-levante-azul-800 text-white shadow-elevated">
          <div className="absolute inset-x-0 top-0 h-1 bg-gold-accent" aria-hidden="true" />
          <div className="absolute inset-0 bg-granota-pattern opacity-40" aria-hidden="true" />
          <div className="relative px-6 py-12 sm:px-10 lg:px-14 lg:py-14 text-center">
            <p className="font-display font-bold text-xs sm:text-sm uppercase tracking-[0.18em] text-levante-dorado-light mb-3">
              Comunidad en Patreon
            </p>
            <h2 className="font-display font-black text-3xl lg:text-4xl tracking-tight mb-10">
              Nuestra Comunidad Granota
            </h2>
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

function PatreonButton({ label }: { label: string }) {
  return (
    <a
      href={SOCIAL_LINKS.patreon}
      target="_blank"
      rel="noopener noreferrer"
      className="group/btn inline-flex items-center gap-3 px-8 py-4 bg-levante-dorado text-neutral-dark font-display font-bold text-base rounded-full hover:bg-levante-dorado-light transition-colors duration-300"
    >
      <span>{label}</span>
      <svg
        className="w-5 h-5 transition-transform duration-300 group-hover/btn:translate-x-1"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
      </svg>
    </a>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="px-4 py-6 sm:py-2">
      <div className="font-display font-black text-6xl lg:text-7xl tracking-tighter tabular-nums">
        <AnimatedNumber value={value} />
      </div>
      <div className="mt-2 text-white/70 text-sm uppercase tracking-[0.14em] font-medium">
        {label}
      </div>
    </div>
  );
}

export default function PatreonStatsCard() {
  const [data, setData] = useState<PatreonApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await fetch("/api/patreon-stats");
        const json: PatreonApiResponse = await response.json();
        setData(json);
      } catch (error) {
        console.error("[PatreonStatsCard] Error al obtener datos:", error);
        setData({ success: false, data: null, error: "Error de red" });
      } finally {
        setIsLoading(false);
      }
    }

    fetchStats();
  }, []);

  // Cargando: esqueleto con las mismas proporciones que el contenido final
  if (isLoading) {
    return (
      <CardShell>
        <div className="animate-pulse">
          <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-white/15 mb-10">
            {[1, 2].map((i) => (
              <div key={i} className="px-4 py-6 sm:py-2">
                <div className="h-16 lg:h-[4.5rem] w-40 mx-auto bg-white/15 rounded-xl" />
                <div className="h-4 w-36 mx-auto mt-3 bg-white/10 rounded" />
              </div>
            ))}
          </div>
          <div className="h-14 w-64 mx-auto bg-white/15 rounded-full" />
        </div>
      </CardShell>
    );
  }

  // Error o datos no disponibles
  if (!data?.success || !data?.data) {
    return (
      <CardShell>
        <div className="mb-10 space-y-3">
          <p className="text-lg font-medium">
            En este momento no podemos mostrar las estadísticas de nuestra comunidad
          </p>
          <p className="text-white/70 text-sm">
            Pero puedes ver todos los detalles directamente en nuestro Patreon
          </p>
        </div>
        <PatreonButton label="Ver Patreon" />
      </CardShell>
    );
  }

  const { totalMembers, paidMembers } = data.data;

  return (
    <CardShell>
      <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-white/15 mb-10">
        <Stat value={totalMembers} label="Miembros totales" />
        <Stat value={paidMembers} label="Miembros de pago" />
      </div>
      <PatreonButton label="Apóyanos en Patreon" />
    </CardShell>
  );
}
