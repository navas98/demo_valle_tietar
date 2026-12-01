import { valleClient } from "./supabaseValleAuth";

export type Municipio = {
  id: string;
  slug: string;
  nombre: string;
  descripcion: string | null;
  provincia: string | null;
  comunidad_autonoma: string | null;
  web: string | null;
  mapa_url: string | null;
};

export const TIPOS_FICHA = [
  { value: "restaurante", label: "Restaurante", categoria: "Comer" },
  { value: "alojamiento", label: "Alojamiento", categoria: "Dormir" },
  { value: "comercio", label: "Comercio", categoria: "Comercio local" },
  { value: "parque", label: "Parque", categoria: "Naturaleza" },
  { value: "ruta", label: "Ruta", categoria: "Naturaleza" },
  { value: "actividad", label: "Actividad", categoria: "Qué hacer" },
] as const;

export type TipoFicha = (typeof TIPOS_FICHA)[number]["value"];

export type Ficha = {
  id: string;
  municipio_responsable_id: string;
  tipo: TipoFicha;
  categoria: string;
  nombre: string;
  descripcion: string | null;
  direccion: string | null;
  lat: number | null;
  lng: number | null;
  fotos: string[];
  horario: string | null;
  web: string | null;
  telefono: string | null;
  precio_medio_persona: number | null;
  precio_noche: number | null;
  precio_entrada: number | null;
  cartel_url: string | null;
  publicada: boolean;
  creada_en: string;
};

export type FichaEditable = Omit<Ficha, "id" | "categoria" | "creada_en">;

const MUNICIPIO_COLS = "id,slug,nombre,descripcion,provincia,comunidad_autonoma,web,mapa_url";

/** Municipios que gestiona el usuario con sesión (tabla gestores_municipales). */
export async function fetchMisMunicipios(userId: string): Promise<Municipio[]> {
  const { data, error } = await valleClient
    .from("gestores_municipales")
    .select(`municipio:municipios(${MUNICIPIO_COLS})`)
    .eq("usuario_id", userId);
  if (error) throw error;
  return (data ?? [])
    .map((fila) => fila.municipio as unknown as Municipio | null)
    .filter((m): m is Municipio => m !== null)
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
}

/** Todos los municipios (para el modo administrador). */
export async function fetchTodosMunicipios(): Promise<Municipio[]> {
  const { data, error } = await valleClient
    .from("municipios")
    .select(MUNICIPIO_COLS)
    .order("nombre");
  if (error) throw error;
  return data as Municipio[];
}

export async function actualizarMunicipio(
  id: string,
  cambios: Pick<Municipio, "descripcion" | "web" | "mapa_url">,
): Promise<void> {
  const { data, error } = await valleClient
    .from("municipios")
    .update(cambios)
    .eq("id", id)
    .select("id");
  if (error) throw error;
  // Con RLS, un update sin permiso no falla: simplemente no toca ninguna fila.
  if (!data || data.length === 0)
    throw new Error("Tu cuenta no tiene permiso para editar este municipio.");
}

/** Fichas de las que el municipio es responsable, incluidos los borradores. */
export async function fetchFichasMunicipio(municipioId: string): Promise<Ficha[]> {
  const { data, error } = await valleClient
    .from("fichas")
    .select("*")
    .eq("municipio_responsable_id", municipioId)
    .order("creada_en", { ascending: false });
  if (error) throw error;
  return data as Ficha[];
}

export async function crearFicha(ficha: FichaEditable): Promise<void> {
  const { error } = await valleClient.from("fichas").insert(ficha);
  if (error) throw error;
}

export async function actualizarFicha(id: string, ficha: Partial<FichaEditable>): Promise<void> {
  const { data, error } = await valleClient.from("fichas").update(ficha).eq("id", id).select("id");
  if (error) throw error;
  if (!data || data.length === 0)
    throw new Error("Tu cuenta no tiene permiso para editar esta ficha.");
}

export async function borrarFicha(id: string): Promise<void> {
  const { data, error } = await valleClient.from("fichas").delete().eq("id", id).select("id");
  if (error) throw error;
  if (!data || data.length === 0)
    throw new Error("Tu cuenta no tiene permiso para borrar esta ficha.");
}

const extensionesFoto = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

export async function subirFotosFicha(municipioId: string, archivos: File[]): Promise<string[]> {
  const fotos = archivos.map((archivo) => {
    const extension = extensionesFoto.get(archivo.type);
    if (!extension) throw new Error(`«${archivo.name}» debe ser una imagen JPG, PNG o WebP.`);
    if (!archivo.size || archivo.size > 5 * 1024 * 1024) {
      throw new Error(`«${archivo.name}» debe pesar entre 1 byte y 5 MB.`);
    }
    return { archivo, ruta: `${municipioId}/${crypto.randomUUID()}.${extension}` };
  });
  const bucket = valleClient.storage.from("fotos-fichas");
  const subidas: string[] = [];

  try {
    for (const { archivo, ruta } of fotos) {
      const { error } = await bucket.upload(ruta, archivo);
      if (error) throw error;
      subidas.push(ruta);
    }
  } catch (error) {
    if (subidas.length) await bucket.remove(subidas);
    throw error;
  }

  return subidas.map((ruta) => bucket.getPublicUrl(ruta).data.publicUrl);
}

export async function borrarArchivosFotos(urls: string[]): Promise<number> {
  const bucket = valleClient.storage.from("fotos-fichas");
  const prefijo = bucket.getPublicUrl("").data.publicUrl;
  const rutas = [
    ...new Set(
      urls.flatMap((url) => {
        if (!url.startsWith(prefijo)) return [];
        const ruta = url.slice(prefijo.length).split(/[?#]/, 1)[0] ?? "";
        return /^[a-f0-9-]+\/[a-f0-9-]+\.(jpg|png|webp)$/i.test(ruta) ? [ruta] : [];
      }),
    ),
  ];
  if (!rutas.length) return 0;

  const { data, error } = await bucket.remove(rutas);
  if (error) throw error;
  return rutas.length - data.length;
}
