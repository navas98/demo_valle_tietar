import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { LogOut, Menu, ShieldCheck, UserRound, X } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { valleClient } from "@/lib/supabaseValleAuth";
import { useSesionValle } from "@/lib/useSesionValle";

const links = [
  { label: "Descubre", hash: "descubre" },
  // "Historias" desactivada temporalmente junto con su sección (ver routes/index.tsx).
  // { label: "Historias", hash: "historias" },
  { label: "Pueblos", hash: "pueblos" },
  { label: "Ayudar", hash: "ayudar" },
];

function AuthControls({
  solid,
  mobile = false,
  nombreValle,
}: {
  solid: boolean;
  mobile?: boolean;
  nombreValle: string | null;
}) {
  const { user, profile, loading, signOut } = useAuth();

  if (loading && !nombreValle) return null;

  if (nombreValle || !user) {
    return (
      <Link
        to="/iniciar-sesion"
        className={
          mobile
            ? "block rounded-lg px-2 py-3 text-sm font-semibold text-foreground hover:bg-secondary"
            : `text-sm font-semibold transition-opacity hover:opacity-70 ${solid ? "text-foreground" : "text-primary-foreground"}`
        }
      >
        {nombreValle ?? "Iniciar sesión"}
      </Link>
    );
  }

  if (mobile) {
    return (
      <div className="grid gap-1">
        {profile?.es_admin && (
          <Link
            to="/admin"
            className="flex items-center gap-2 rounded-lg px-2 py-3 text-sm font-semibold text-foreground hover:bg-secondary"
          >
            <ShieldCheck className="size-4" />
            Admin
          </Link>
        )}
        <Link
          to="/cuenta"
          className="block rounded-lg px-2 py-3 text-sm font-semibold text-foreground hover:bg-secondary"
        >
          Perfil
        </Link>
        <button
          onClick={() => void signOut()}
          className="block rounded-lg px-2 py-3 text-left text-sm font-semibold text-foreground hover:bg-secondary"
        >
          Salir
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4">
      {profile?.es_admin && (
        <Link
          to="/admin"
          className={`inline-flex items-center gap-1.5 text-sm font-semibold transition-opacity hover:opacity-70 ${
            solid ? "text-foreground" : "text-primary-foreground"
          }`}
        >
          <ShieldCheck className="size-4" />
          Admin
        </Link>
      )}
      <Link
        to="/cuenta"
        className="flex items-center gap-3 rounded-lg transition-opacity hover:opacity-70"
        aria-label="Ver mi cuenta"
      >
        {profile?.avatar_url ? (
          <img
            src={profile.avatar_url}
            alt={profile.nombre}
            width={32}
            height={32}
            className={`size-8 rounded-full object-cover ring-2 ${solid ? "ring-secondary" : "ring-primary-foreground/40"}`}
          />
        ) : (
          <div
            className={`flex size-8 items-center justify-center rounded-full ring-2 ${
              solid
                ? "bg-secondary ring-secondary text-muted-foreground"
                : "bg-primary-foreground/15 ring-primary-foreground/40 text-primary-foreground"
            }`}
          >
            <UserRound className="size-4" />
          </div>
        )}
        <span
          className={`text-sm font-semibold ${solid ? "text-foreground" : "text-primary-foreground"}`}
        >
          {profile?.nombre ?? user.email}
        </span>
      </Link>
      <button
        onClick={() => void signOut()}
        aria-label="Cerrar sesión"
        title="Cerrar sesión"
        className={`transition-opacity hover:opacity-70 ${solid ? "text-muted-foreground" : "text-primary-foreground/80"}`}
      >
        <LogOut className="size-4" />
      </button>
    </div>
  );
}

export function Navbar() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const { session, loading: cargandoSesionValle } = useSesionValle();
  const usuarioValle = session?.user;
  const perfilValle = useQuery({
    queryKey: ["perfil-valle", usuarioValle?.id],
    enabled: Boolean(usuarioValle),
    queryFn: async () => {
      const { data, error } = await valleClient
        .from("perfiles")
        .select("nombre")
        .eq("id", usuarioValle!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const nombreValle = usuarioValle
    ? perfilValle.data?.nombre?.trim() || usuarioValle.email || "Mi cuenta"
    : null;

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        solid
          ? "border-b border-border/70 bg-background/90 backdrop-blur-md"
          : "border-b border-transparent"
      }`}
    >
      <nav className="container-page flex h-18 items-center justify-between gap-6 py-4">
        <Link
          to="/"
          hash="top"
          className={`text-[1.0625rem] font-extrabold tracking-tight transition-colors ${
            solid ? "text-primary" : "text-primary-foreground"
          }`}
        >
          Salvar el valle
        </Link>

        <ul className="hidden items-center gap-7 lg:flex">
          {links.map((l) => (
            <li key={l.label}>
              <Link
                to="/"
                hash={l.hash}
                className={`text-sm font-semibold transition-opacity hover:opacity-70 ${
                  solid ? "text-foreground" : "text-primary-foreground"
                }`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center lg:flex">
          {!cargandoSesionValle && <AuthControls solid={solid} nombreValle={nombreValle} />}
        </div>

        <button
          aria-label="Abrir menú"
          onClick={() => setOpen((v) => !v)}
          className={`lg:hidden ${solid ? "text-foreground" : "text-primary-foreground"}`}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-border bg-background px-6 pb-6 pt-2 lg:hidden">
          <ul className="grid gap-1">
            {links.map((l) => (
              <li key={l.label}>
                <Link
                  to="/"
                  hash={l.hash}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-2 py-3 text-sm font-semibold text-foreground hover:bg-secondary"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4">
            {!cargandoSesionValle && <AuthControls solid mobile nombreValle={nombreValle} />}
          </div>
        </div>
      )}
    </header>
  );
}
