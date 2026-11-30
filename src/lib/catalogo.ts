import { createClient } from "@supabase/supabase-js";
import type { Negocio } from "./negocios";
import { valleKey, valleUrl } from "./supabaseValleConfig";

type FichaPublica = {
  id: string;
  nombre: string;
  categoria: Exclude<Negocio["categoria"], "Pueblos">;
  descripcion: string | null;
  direccion: string | null;
  lat: number | null;
  lng: number | null;
  fotos: string[];
  telefono: string | null;
  web: string | null;
  horario: string | null;
  creada_en: string;
  municipio: { nombre: string };
  ruta: { municipios: { municipio: { nombre: string } }[] }[];
};

export type FichaCatalogo = Negocio & { municipiosRuta: string[] };

const cliente = createClient(valleUrl, valleKey, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});

export async function fetchMunicipioPublico(nombre: string) {
  const { data, error } = await cliente
    .from("municipios")
    .select("descripcion,provincia,comunidad_autonoma,web,mapa_url")
    .eq("nombre", nombre)
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

function consultaCatalogo() {
  return cliente
    .from("fichas")
    .select(
      "id,nombre,categoria,descripcion,direccion,lat,lng,fotos,telefono,web,horario,creada_en," +
        "municipio:municipios!fichas_municipio_responsable_id_fkey(nombre)," +
        "ruta:rutas(municipios:ruta_municipios(municipio:municipios(nombre)))",
    )
    .eq("publicada", true);
}

function adaptarFicha(ficha: FichaPublica): FichaCatalogo {
  const [imagen = null, ...fotos] = ficha.fotos;
  return {
    id: ficha.id,
    nombre: ficha.nombre,
    categoria: ficha.categoria,
    municipio: ficha.municipio.nombre,
    municipiosRuta: ficha.ruta[0]?.municipios.map(({ municipio }) => municipio.nombre) ?? [],
    descripcion: ficha.descripcion ?? "",
    direccion: ficha.direccion,
    lat: ficha.lat,
    lng: ficha.lng,
    imagen,
    fotos,
    telefono: ficha.telefono,
    web: ficha.web,
    horario: ficha.horario,
    created_at: ficha.creada_en,
    aprobado: true,
    abierto: null,
    badges: [],
    owner_id: null,
    video_url: null,
    audio_url: null,
    email: null,
    instagram: null,
    facebook: null,
    whatsapp: null,
  };
}

export async function fetchFichasPublicas(): Promise<FichaCatalogo[]> {
  const fichas: FichaCatalogo[] = [];
  const pageSize = 100;

  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await consultaCatalogo()
      .order("id")
      .range(offset, offset + pageSize - 1)
      .overrideTypes<FichaPublica[], { merge: false }>();
    if (error) throw error;
    fichas.push(...data.map(adaptarFicha));
    if (data.length < pageSize) return fichas;
  }
}

export async function fetchFichaPublica(id: string): Promise<FichaCatalogo | null> {
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return null;

  const { data, error } = await consultaCatalogo()
    .eq("id", id)
    .maybeSingle()
    .overrideTypes<FichaPublica, { merge: false }>();
  if (error) throw error;
  return data ? adaptarFicha(data) : null;
}

export function apareceEnMunicipio(ficha: FichaCatalogo, municipio: string): boolean {
  return ficha.municipio === municipio || ficha.municipiosRuta.includes(municipio);
}
