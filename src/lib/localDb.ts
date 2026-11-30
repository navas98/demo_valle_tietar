// Base de datos LOCAL provisional (sin Supabase).
//
// Sustituye temporalmente a Supabase mientras se rehace el backend: los datos
// viven en memoria y se guardan en localStorage del navegador, así que cada
// navegador tiene su propia copia. Los datos de partida son los mismos que el
// seed de supabase/migrations (0002_negocios_seed.sql y 0003_historias.sql).
import type { Database } from "./database.types";

type Tables = Database["public"]["Tables"];
export type NegocioRow = Tables["negocios"]["Row"];
export type HistoriaRow = Tables["historias"]["Row"];
export type ProfileRow = Tables["profiles"]["Row"];
export type FavoritoRow = Tables["favoritos"]["Row"];

const SEED_DATE = "2026-01-01T00:00:00.000Z";

function negocio(
  id: string,
  nombre: string,
  categoria: NegocioRow["categoria"],
  municipio: string,
  descripcion: string,
  imagen: string,
  abierto: boolean | null,
  badges: string[] = [],
): NegocioRow {
  return {
    id,
    nombre,
    categoria,
    municipio,
    descripcion,
    imagen,
    abierto,
    badges,
    direccion: null,
    lat: null,
    lng: null,
    owner_id: null,
    fotos: [],
    video_url: null,
    audio_url: null,
    telefono: null,
    email: null,
    web: null,
    instagram: null,
    facebook: null,
    whatsapp: null,
    horario: null,
    aprobado: true,
    created_at: SEED_DATE,
  };
}

const u = (photo: string, w = 1200) => `https://images.unsplash.com/${photo}?w=${w}&q=80`;

const SEED_NEGOCIOS: NegocioRow[] = [
  negocio("n01", "Mesón La Adrada", "Comer", "Sotillo de la Adrada", "Cocina castellana de siempre, con brasa de encina y verdura de la huerta.", u("photo-1517248135467-4c7edcad34c4"), true, ["Recomendado"]),
  negocio("n02", "Asador El Roble", "Comer", "La Adrada", "Carnes a la brasa y raciones para compartir en terraza.", u("photo-1544025162-d76694265947"), true),
  negocio("n03", "Casa Rural El Pinar", "Dormir", "Piedralaves", "Seis habitaciones de piedra con vistas a la sierra y desayuno de productores.", u("photo-1571896349842-33c89424de2d"), false, ["Cómo ayudar"]),
  negocio("n04", "Hostal Sotillo", "Dormir", "Sotillo de la Adrada", "Habitaciones sencillas en pleno centro, ideal para escapadas cortas.", u("photo-1611892440504-42a792e24d32"), true),
  negocio("n05", "Ruta de los Molinos", "Qué hacer", "Casavieja", "Sendero circular de dificultad baja junto al río.", u("photo-1551632811-561732d1e306"), null),
  negocio("n06", "Garganta de Nuño Cojo", "Qué hacer", "Piedralaves", "Piscina natural rodeada de pinar, perfecta para el verano.", u("photo-1439853949127-fa647821eba0"), null, ["Historia del Valle"]),
  negocio("n07", "Horno de la Plaza", "Comercio local", "La Adrada", "Pan de masa madre y dulces de la comarca, horneados cada mañana.", u("photo-1509440159596-0249088772ff"), true, ["Recomendado"]),
  negocio("n08", "Miel del Tiétar", "Comercio local", "Piedralaves", "Miel y productos de la colmena de producción propia.", u("photo-1587049352846-4a222e784d38"), true),
  negocio("n09", "Pinar de la Umbría", "Naturaleza", "Sotillo de la Adrada", "Zona de pinar con área recreativa y sombra todo el año.", u("photo-1441974231531-c6227db76b6e"), null),
  negocio("n10", "Mirador del Valle", "Naturaleza", "La Adrada", "Vistas panorámicas de todo el Valle del Tiétar.", u("photo-1500534623283-312aade485b7"), null, ["Recomendado"]),
];

function historia(
  id: string,
  persona: string,
  negocioNombre: string,
  municipio: string,
  titulo: string,
  imagen: string,
): HistoriaRow {
  return { id, persona, negocio: negocioNombre, municipio, titulo, imagen, audio_url: null, created_at: SEED_DATE };
}

const SEED_HISTORIAS: HistoriaRow[] = [
  historia("h1", "Marta Jiménez", "Mesón La Adrada", "Sotillo de la Adrada", "Volvimos a abrir con la mitad de la plantilla.", u("photo-1556910103-1c02745aae4d", 900)),
  historia("h2", "Ángel Rubio", "Miel del Tiétar", "Piedralaves", "El monte se recupera, y nosotros con él.", u("photo-1500648767791-00dcc994a43e", 900)),
  historia("h3", "Lucía y Dani", "Casa Rural El Pinar", "Piedralaves", "Cada reserva es una razón para seguir.", u("photo-1560250097-0b93528c311a", 900)),
  historia("h4", "Carmen Díaz", "Horno de la Plaza", "La Adrada", "El pueblo entero volvió a oler a pan recién hecho.", u("photo-1509440159596-0249088772ff", 900)),
  historia("h5", "Rubén Sáez", "Asador El Roble", "La Adrada", "Perdimos la terraza en el incendio. La reconstruimos con ayuda del pueblo.", u("photo-1544148103-0773bf10d330", 900)),
  historia("h6", "Isabel Moreno", "Hostal Sotillo", "Sotillo de la Adrada", "Cada turista que vuelve es una prueba de que esto merece la pena.", u("photo-1517840901100-8179e982acb7", 900)),
];

type DbState = {
  negocios: NegocioRow[];
  historias: HistoriaRow[];
  profiles: ProfileRow[];
  favoritos: FavoritoRow[];
};

const STORAGE_KEY = "valle_local_db_v1";
const isBrowser = typeof window !== "undefined" && typeof localStorage !== "undefined";

function seed(): DbState {
  return {
    negocios: structuredClone(SEED_NEGOCIOS),
    historias: structuredClone(SEED_HISTORIAS),
    profiles: [],
    favoritos: [],
  };
}

let state: DbState | null = null;

function load(): DbState {
  if (state) return state;
  if (isBrowser) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        state = JSON.parse(raw) as DbState;
        return state;
      }
    } catch {
      // Datos corruptos: se vuelve al seed.
    }
  }
  state = seed();
  return state;
}

function save() {
  if (isBrowser && state) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

/** Acceso de lectura/escritura a las "tablas". Llama a `commit()` tras modificar. */
export function db(): DbState {
  return load();
}

export function commit() {
  save();
}

/** Borra todo lo guardado en este navegador y vuelve a los datos de ejemplo. */
export function resetLocalDb() {
  state = seed();
  save();
}

export function newId() {
  return crypto.randomUUID();
}

export function now() {
  return new Date().toISOString();
}
