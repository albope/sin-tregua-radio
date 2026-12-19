// Tipos para la integración con Patreon

export interface PatreonStats {
  totalMembers: number;
  paidMembers: number;
  // Momento en que se obtuvo el dato de Patreon (no el de la petición)
  lastUpdated: string;
}

export interface PatreonApiResponse {
  success: boolean;
  data: PatreonStats | null;
  error?: string;
  // "patreon": dato obtenido de Patreon; "override": variables de entorno
  source?: "patreon" | "override";
}
