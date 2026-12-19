import { PatreonStats } from "@/lib/types/patreon";

/**
 * Extrae las estadísticas de la respuesta JSON:API pública de Patreon
 * (/api/users?filter[vanity]=...&include=campaign). La campaña viene en
 * `included` como recurso de tipo "campaign".
 * @param payload - JSON ya parseado de la respuesta de Patreon
 * @returns PatreonStats o null si la respuesta no trae datos válidos
 */
export function extractPatreonStats(payload: unknown): PatreonStats | null {
  const included = (payload as { included?: unknown })?.included;
  if (!Array.isArray(included)) return null;

  const campaign = included.find((resource) => resource?.type === "campaign");
  const totalMembers = campaign?.attributes?.patron_count;
  const paidMembers = campaign?.attributes?.paid_member_count;

  if (!validatePatreonStats({ totalMembers, paidMembers })) return null;

  return {
    totalMembers,
    paidMembers,
    lastUpdated: new Date().toISOString(),
  };
}

/**
 * Valida que los datos de Patreon sean coherentes
 * @param data - Datos a validar
 * @returns true si los datos son válidos
 */
export function validatePatreonStats(data: any): boolean {
  const { totalMembers, paidMembers } = data;

  // Verificar que sean números
  if (typeof totalMembers !== "number" || typeof paidMembers !== "number") {
    return false;
  }

  // Verificar que sean positivos
  if (totalMembers < 0 || paidMembers < 0) {
    return false;
  }

  // Verificar coherencia: miembros de pago <= miembros totales
  if (paidMembers > totalMembers) {
    return false;
  }

  // Sanity check: números razonables (menos de 1 millón)
  if (totalMembers > 1000000 || paidMembers > 1000000) {
    return false;
  }

  return true;
}

/**
 * Formatea un número con separador de miles
 * @param num - Número a formatear
 * @returns String formateado (ej: 1.534)
 */
export function formatPatreonNumber(num: number): string {
  // toLocaleString("es-ES") no agrupa los números de cuatro cifras (1887)
  return String(num).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
