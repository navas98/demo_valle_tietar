import { commit, db, newId, now } from "./localDb";
import type { Database } from "./database.types";

export type Negocio = Database["public"]["Tables"]["negocios"]["Row"];
export type NegocioInput = Database["public"]["Tables"]["negocios"]["Insert"];
export type Favorito = Database["public"]["Tables"]["favoritos"]["Row"];

export const CATEGORIAS_NEGOCIO = [
  "Comer",
  "Dormir",
  "Qué hacer",
  "Comercio local",
  "Naturaleza",
  "Pueblos",
] as const;

// De momento solo se pueden dar de alta negocios de estos dos municipios.
export const MUNICIPIOS_DISPONIBLES = ["Sotillo de la Adrada", "La Adrada"] as const;

// Provisional: todo esto trabaja contra datos locales (ver ./localDb)
// mientras se rehace el backend. Las firmas son las mismas que tenían con
// Supabase para que el resto de la app no cambie.

const clone = <T>(v: T): T => structuredClone(v);

// Listado público: los negocios de ejemplo y los aprobados desde el panel de admin.
export async function fetchNegocios(): Promise<Negocio[]> {
  return clone(db().negocios.filter((n) => n.aprobado));
}

export async function fetchNegocioPorId(id: string): Promise<Negocio | null> {
  return clone(db().negocios.find((n) => n.id === id) ?? null);
}

export async function fetchMiNegocio(ownerId: string): Promise<Negocio | null> {
  return clone(db().negocios.find((n) => n.owner_id === ownerId) ?? null);
}

export async function guardarMiNegocio(input: NegocioInput): Promise<Negocio> {
  const d = db();
  const idx = input.id ? d.negocios.findIndex((n) => n.id === input.id) : -1;
  if (idx >= 0) {
    d.negocios[idx] = { ...d.negocios[idx], ...input } as Negocio;
    commit();
    return clone(d.negocios[idx]);
  }
  const nuevo: Negocio = {
    descripcion: "",
    imagen: null,
    abierto: null,
    badges: [],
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
    aprobado: false,
    ...input,
    id: input.id ?? newId(),
    created_at: input.created_at ?? now(),
  } as Negocio;
  d.negocios.push(nuevo);
  commit();
  return clone(nuevo);
}

// Sin almacenamiento de archivos: se guarda el archivo como data URL dentro
// de localStorage. Vale para probar, pero archivos grandes (vídeo) pueden
// superar el límite de unos 5 MB del navegador.
export async function subirArchivoNegocio(_ownerId: string, file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error ?? new Error("No se pudo leer el archivo"));
    reader.readAsDataURL(file);
  });
}

export async function fetchMisFavoritos(
  userId: string,
): Promise<(Favorito & { negocio: Negocio })[]> {
  const d = db();
  return clone(
    d.favoritos
      .filter((f) => f.user_id === userId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .flatMap((f) => {
        const negocio = d.negocios.find((n) => n.id === f.negocio_id);
        return negocio ? [{ ...f, negocio }] : [];
      }),
  );
}

export async function esFavorito(userId: string, negocioId: string): Promise<boolean> {
  return db().favoritos.some((f) => f.user_id === userId && f.negocio_id === negocioId);
}

export async function marcarFavorito(userId: string, negocioId: string): Promise<void> {
  if (await esFavorito(userId, negocioId)) return;
  db().favoritos.push({ id: newId(), user_id: userId, negocio_id: negocioId, created_at: now() });
  commit();
}

export async function quitarFavorito(userId: string, negocioId: string): Promise<void> {
  const d = db();
  d.favoritos = d.favoritos.filter((f) => !(f.user_id === userId && f.negocio_id === negocioId));
  commit();
}

export async function contarFavoritosDeNegocio(negocioId: string): Promise<number> {
  return db().favoritos.filter((f) => f.negocio_id === negocioId).length;
}

// Panel de admin: todos los negocios, incluidos los pendientes de aprobación.
export async function fetchNegociosAdmin(): Promise<Negocio[]> {
  return clone(db().negocios).sort((a, b) => b.created_at.localeCompare(a.created_at));
}

function setAprobado(id: string, aprobado: boolean) {
  const n = db().negocios.find((x) => x.id === id);
  if (n) {
    n.aprobado = aprobado;
    commit();
  }
}

export async function aprobarNegocio(id: string): Promise<void> {
  setAprobado(id, true);
}

export async function retirarNegocio(id: string): Promise<void> {
  setAprobado(id, false);
}

export async function eliminarNegocio(id: string): Promise<void> {
  const d = db();
  d.negocios = d.negocios.filter((n) => n.id !== id);
  d.favoritos = d.favoritos.filter((f) => f.negocio_id !== id);
  commit();
}
