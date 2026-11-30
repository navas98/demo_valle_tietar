import { createClient } from "@supabase/supabase-js";
import { valleKey, valleUrl } from "./supabaseValleConfig";

export const valleAuth = createClient(valleUrl, valleKey, {
  auth: { storageKey: "valle-supabase-auth" },
}).auth;
