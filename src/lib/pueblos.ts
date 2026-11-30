// Información de cada pueblo para su página. Rellenar/ajustar aquí.
export type PuebloInfo = {
  descripcion: string;
  provincia: string;
  comunidad: string;
  comarca: string;
  /** Web oficial del ayuntamiento (verificar). */
  web: string;
  /** Texto para el enlace de "Cómo llegar" en Google Maps. */
  destinoMapa: string;
  /** Texto libre con indicaciones de acceso. */
  comoLlegar: string;
};

export const puebloInfo: Record<string, PuebloInfo> = {
  "Sotillo de la Adrada": {
    descripcion: "El corazón del Valle: negocios, naturaleza y vida de pueblo todo el año.",
    provincia: "Ávila",
    comunidad: "Castilla y León",
    comarca: "Valle del Tiétar",
    web: "https://www.sotillodelaadrada.es",
    destinoMapa: "Sotillo de la Adrada, Ávila",
    comoLlegar: "Pendiente de completar: indicaciones de acceso en coche y transporte público.",
  },
  "La Adrada": {
    descripcion: "Historia, castillo y comercio local al pie de la sierra.",
    provincia: "Ávila",
    comunidad: "Castilla y León",
    comarca: "Valle del Tiétar",
    web: "https://www.laadrada.es",
    destinoMapa: "La Adrada, Ávila",
    comoLlegar: "Pendiente de completar: indicaciones de acceso en coche y transporte público.",
  },
};
