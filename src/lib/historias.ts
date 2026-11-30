import { db } from "./localDb";
import type { Database } from "./database.types";

export type Historia = Database["public"]["Tables"]["historias"]["Row"];

// Provisional: datos locales (ver ./localDb) mientras se rehace el backend.
export async function fetchHistorias(): Promise<Historia[]> {
  return structuredClone(db().historias);
}
