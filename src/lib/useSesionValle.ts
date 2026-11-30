import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { valleAuth } from "./supabaseValleAuth";

export function useSesionValle() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data } = valleAuth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return { session, loading };
}
