import { createClient } from "@supabase/supabase-js";
import { valleKey, valleUrl } from "./supabaseValleConfig";

// Cliente con sesión: las consultas viajan con el usuario autenticado, así que
// las políticas RLS de Supabase deciden qué puede leer o modificar cada cuenta.
export const valleClient = createClient(valleUrl, valleKey, {
  auth: { storageKey: "valle-supabase-auth" },
});

export const valleAuth = valleClient.auth;
