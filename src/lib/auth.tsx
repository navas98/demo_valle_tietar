import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { commit, db, newId, now } from "./localDb";
import type { Database } from "./database.types";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];

// Lo único que la app usa de la sesión: el id y el email del usuario.
export type User = { id: string; email: string | null };
export type Session = { user: User };

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  /**
   * Inicia el login con Google. Si el intent es "register", primero abre el
   * diálogo de Términos y Condiciones y solo continúa si el usuario los acepta
   * (ver TerminosDialog + confirmTerms). El "login" de una cuenta existente va
   * directo, sin diálogo.
   */
  requestSignIn: (intent: "login" | "register") => void;
  /** true mientras el diálogo de Términos (previo al registro) está abierto. */
  termsIntent: "register" | null;
  /** El usuario ha aceptado los Términos: continúa con el registro por Google. */
  confirmTerms: () => Promise<void>;
  /** El usuario cierra el diálogo sin aceptar: no se registra. */
  cancelTerms: () => void;
  signOut: () => Promise<void>;
  setRole: (role: "cliente" | "comercio") => Promise<void>;
  updateProfile: (
    updates: Partial<
      Pick<
        Profile,
        | "nombre"
        | "avatar_url"
        | "municipio"
        | "fecha_nacimiento"
        | "pueblo_interes"
        | "interes_principal"
      >
    >,
  ) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

// Provisional: login simulado en local (sin Supabase ni Google) mientras se
// rehace el backend. "Registrarse" crea un usuario de prueba en este navegador
// y "Entrar" vuelve a entrar con el último usuario creado. Todos los usuarios
// locales son administradores, para poder probar el panel de admin.
const SESSION_KEY = "valle_local_session";

function sessionFor(profile: Profile): Session {
  return { user: { id: profile.id, email: profile.email } };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [termsIntent, setTermsIntent] = useState<"register" | null>(null);

  function signInAs(p: Profile | null) {
    if (p) localStorage.setItem(SESSION_KEY, p.id);
    else localStorage.removeItem(SESSION_KEY);
    setSession(p ? sessionFor(p) : null);
    setProfile(p ? structuredClone(p) : null);
  }

  useEffect(() => {
    const id = localStorage.getItem(SESSION_KEY);
    const p = id ? db().profiles.find((x) => x.id === id) : undefined;
    signInAs(p ?? null);
    setLoading(false);
  }, []);

  function createLocalUser(): Profile {
    const d = db();
    const n = d.profiles.length + 1;
    const p: Profile = {
      id: newId(),
      nombre: `Usuario de prueba ${n}`,
      avatar_url: null,
      role: null,
      distintivo: false,
      municipio: null,
      es_admin: true,
      fecha_nacimiento: null,
      pueblo_interes: null,
      interes_principal: null,
      email: `usuario${n}@prueba.local`,
      created_at: now(),
    };
    d.profiles.push(p);
    commit();
    return p;
  }

  function requestSignIn(intent: "login" | "register") {
    if (intent === "register") {
      setTermsIntent("register");
      return;
    }
    const ultimo = [...db().profiles].sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
    if (!ultimo) {
      toast.error("No tienes cuenta todavía", {
        description: "Regístrate primero para poder entrar.",
      });
      return;
    }
    signInAs(ultimo);
  }

  function cancelTerms() {
    setTermsIntent(null);
  }

  async function confirmTerms() {
    if (!termsIntent) return;
    setTermsIntent(null);
    signInAs(createLocalUser());
  }

  async function signOut() {
    signInAs(null);
  }

  function patchProfile(updates: Partial<Profile>) {
    if (!session?.user) return;
    const p = db().profiles.find((x) => x.id === session.user.id);
    if (!p) return;
    Object.assign(p, updates);
    commit();
    setProfile(structuredClone(p));
  }

  async function updateProfile(
    updates: Partial<
      Pick<
        Profile,
        | "nombre"
        | "avatar_url"
        | "municipio"
        | "fecha_nacimiento"
        | "pueblo_interes"
        | "interes_principal"
      >
    >,
  ) {
    patchProfile(updates);
  }

  async function setRole(role: "cliente" | "comercio") {
    patchProfile({ role });
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        profile,
        loading,
        requestSignIn,
        termsIntent,
        confirmTerms,
        cancelTerms,
        signOut,
        setRole,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
