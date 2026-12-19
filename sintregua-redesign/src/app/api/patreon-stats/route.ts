import { NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import { PATREON_CONFIG } from "@/lib/constants";
import { extractPatreonStats } from "@/lib/utils/patreon-stats";
import { PatreonStats, PatreonApiResponse } from "@/lib/types/patreon";

// La respuesta se calcula en cada petición; lo que se cachea es el dato de Patreon
export const dynamic = "force-dynamic";

// Momento del último fallo en esta instancia, para no insistir contra Patreon
let lastFailureAt = 0;

/**
 * Verifica si hay un override manual en variables de entorno
 * Variables: PATREON_OVERRIDE_TOTAL y PATREON_OVERRIDE_PAID
 */
function getEnvOverride(): PatreonStats | null {
  const totalStr = process.env.PATREON_OVERRIDE_TOTAL;
  const paidStr = process.env.PATREON_OVERRIDE_PAID;

  if (!totalStr || !paidStr) return null;

  const total = parseInt(totalStr, 10);
  const paid = parseInt(paidStr, 10);

  if (isNaN(total) || isNaN(paid)) return null;

  return {
    totalMembers: total,
    paidMembers: paid,
    lastUpdated: new Date().toISOString(),
  };
}

/**
 * Pide las estadísticas a Patreon. Lanza un error si no se obtienen datos
 * válidos, para que un fallo nunca sustituya al último dato bueno en caché.
 */
async function fetchPatreonStats(): Promise<PatreonStats> {
  if (Date.now() - lastFailureAt < PATREON_CONFIG.retryAfterFailure) {
    throw new Error("Reintento pospuesto tras un fallo reciente");
  }

  try {
    const response = await fetch(PATREON_CONFIG.apiUrl, {
      cache: "no-store",
      signal: AbortSignal.timeout(PATREON_CONFIG.fetchTimeout),
      headers: {
        "User-Agent": PATREON_CONFIG.userAgent,
        Accept: "application/vnd.api+json, application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Patreon respondió HTTP ${response.status}`);
    }

    const stats = extractPatreonStats(await response.json());
    if (!stats) {
      throw new Error("La respuesta de Patreon no trae datos de campaña válidos");
    }

    return stats;
  } catch (error) {
    lastFailureAt = Date.now();
    throw error;
  }
}

/**
 * Caché persistente de Next (Data Cache en Vercel): sobrevive a los arranques
 * en frío. Pasado el plazo sigue devolviendo el último dato bueno mientras
 * refresca en segundo plano, y lo conserva si el refresco falla.
 */
const getCachedPatreonStats = unstable_cache(fetchPatreonStats, ["patreon-stats"], {
  revalidate: PATREON_CONFIG.revalidateSeconds,
});

/**
 * GET /api/patreon-stats
 * Devuelve las estadísticas de miembros de Patreon
 */
export async function GET() {
  // El override manual por variables de entorno tiene prioridad
  const envOverride = getEnvOverride();
  if (envOverride) {
    const response: PatreonApiResponse = {
      success: true,
      data: envOverride,
      source: "override",
    };
    return NextResponse.json(response);
  }

  try {
    const response: PatreonApiResponse = {
      success: true,
      data: await getCachedPatreonStats(),
      source: "patreon",
    };
    return NextResponse.json(response);
  } catch (error: any) {
    console.error("[Patreon] No se pudieron obtener las estadísticas:", error?.message ?? error);

    const response: PatreonApiResponse = {
      success: false,
      data: null,
      error: "No se pudieron obtener las estadísticas de Patreon",
    };
    return NextResponse.json(response, { status: 503 });
  }
}
