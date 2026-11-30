import { useQuery } from "@tanstack/react-query";
import { valleClient } from "./supabaseValleAuth";

type AccesoValle = {
  rol: "administrador" | "ayuntamiento" | "visualizador";
  municipio: string | null;
};

export function useAccesoValle(userId: string | undefined) {
  return useQuery({
    queryKey: ["acceso-valle", userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data, error } = await valleClient
        .rpc("mi_acceso")
        .single()
        .overrideTypes<AccesoValle, { merge: false }>();
      if (error) throw error;
      if (!data) throw new Error("Supabase no devolvió el acceso de la cuenta");
      return data;
    },
  });
}
