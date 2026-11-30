import { commit, db } from "./localDb";
import type { Database } from "./database.types";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];

// Provisional: datos locales (ver ./localDb) mientras se rehace el backend.
// Sin backend no hay control de permisos: cualquiera que llegue al panel ve esto.
export async function fetchUsuariosAdmin(): Promise<Profile[]> {
  return structuredClone(db().profiles).sort((a, b) => b.created_at.localeCompare(a.created_at));
}

// Borra el perfil y, en cascada, su negocio y sus favoritos.
export async function eliminarUsuario(userId: string): Promise<void> {
  const d = db();
  const negociosDelUsuario = new Set(
    d.negocios.filter((n) => n.owner_id === userId).map((n) => n.id),
  );
  d.profiles = d.profiles.filter((p) => p.id !== userId);
  d.negocios = d.negocios.filter((n) => n.owner_id !== userId);
  d.favoritos = d.favoritos.filter(
    (f) => f.user_id !== userId && !negociosDelUsuario.has(f.negocio_id),
  );
  commit();
}
