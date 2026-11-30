import { valleClient } from "./supabaseValleAuth";

type FichaFavorita = { id: string; nombre: string; categoria: string; fotos: string[] };

export async function listarFavoritosValle(usuarioId: string) {
  const { data, error } = await valleClient
    .from("favoritos")
    .select("ficha:fichas!inner(id,nombre,categoria,fotos)")
    .eq("usuario_id", usuarioId)
    .eq("ficha.publicada", true)
    .order("creado_en", { ascending: false })
    .overrideTypes<{ ficha: FichaFavorita }[], { merge: false }>();
  if (error) throw error;
  return data.map(({ ficha }) => ficha);
}

export async function actualizarFavoritoValle(
  usuarioId: string,
  fichaId: string,
  guardar: boolean,
) {
  const favoritos = valleClient.from("favoritos");
  const { error } = guardar
    ? await favoritos.upsert(
        { usuario_id: usuarioId, ficha_id: fichaId },
        { onConflict: "usuario_id,ficha_id", ignoreDuplicates: true },
      )
    : await favoritos.delete().eq("usuario_id", usuarioId).eq("ficha_id", fichaId);
  if (error) throw error;
}
