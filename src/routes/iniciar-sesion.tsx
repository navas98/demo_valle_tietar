import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowRight, Compass, Heart, LogOut } from "lucide-react";
import fondoVisitante from "@/assets/cat-naturaleza.jpg";
import fondoAdministrador from "@/assets/hero-valle.jpg";
import fondoAyuntamiento from "@/assets/pueblo-1.jpg";
import fondoAcceso from "@/assets/pueblo-2.jpg";
import { useQuery } from "@tanstack/react-query";
import { listarFavoritosValle } from "@/lib/favoritosValle";
import { useSesionValle } from "@/lib/useSesionValle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAccesoValle } from "@/lib/accesoValle";
import { valleAuth } from "@/lib/supabaseValleAuth";

export const Route = createFileRoute("/iniciar-sesion")({
  head: () => ({ meta: [{ title: "Iniciar sesión — Salvar el valle" }] }),
  component: IniciarSesion,
});

function IniciarSesion() {
  const { session, loading } = useSesionValle();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const acceso = useAccesoValle(session?.user.id);

  async function iniciarSesion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setBusy(true);

    try {
      const { error } = await valleAuth.signInWithPassword({
        email: String(form.get("email")).trim(),
        password: String(form.get("password")),
      });
      if (error?.code === "invalid_credentials") {
        setError("El correo o la contraseña no son correctos.");
      } else if (error?.code === "email_not_confirmed") {
        setError("Confirma tu correo antes de iniciar sesión.");
      } else if (error) {
        setError("No se ha podido iniciar sesión. Inténtalo de nuevo.");
      }
    } catch {
      setError("No se ha podido iniciar sesión. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  async function cerrarSesion() {
    setError("");
    setBusy(true);
    try {
      const { error } = await valleAuth.signOut({ scope: "local" });
      if (error) throw error;
    } catch {
      setError("No se ha podido cerrar la sesión. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  const rol = acceso.data?.rol;

  if (session && rol === "visualizador") {
    return (
      <main className="min-h-screen bg-background">
        <header className="relative isolate overflow-hidden bg-primary text-white">
          <img
            src={fondoVisitante}
            alt=""
            className="absolute inset-0 -z-20 size-full object-cover object-[center_58%]"
          />
          <div className="absolute inset-0 -z-10 bg-black/65" />
          <div className="container-page py-8 sm:py-12">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link to="/" className="font-serif text-lg font-semibold hover:underline">
                Salvar el Valle
              </Link>
              <Button
                variant="outline"
                className="border-white/55 bg-transparent text-white hover:bg-white hover:text-foreground"
                onClick={() => void cerrarSesion()}
                disabled={busy}
              >
                <LogOut /> Cerrar sesión
              </Button>
            </div>
            <div className="max-w-lg pt-12 pb-6 sm:pt-16 sm:pb-10">
              <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-6xl">
                Mi espacio
              </h1>
              <p className="mt-3 break-all text-sm text-white/90">{session.user.email}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild className="bg-card text-foreground hover:bg-secondary">
                  <Link to="/" hash="descubre">
                    <Compass /> Explorar el Valle
                  </Link>
                </Button>
                <a
                  href="#favoritos"
                  className="inline-flex items-center gap-2 rounded-md px-3 text-sm font-semibold underline-offset-4 hover:underline"
                >
                  Mis favoritos <ArrowDown className="size-4" aria-hidden="true" />
                </a>
              </div>
              {error && (
                <p role="alert" className="mt-3 text-sm text-white">
                  {error}
                </p>
              )}
            </div>
          </div>
        </header>
        <div className="container-page py-8 sm:py-12">
          <MisFavoritos usuarioId={session.user.id} destacado />
        </div>
      </main>
    );
  }

  const fondo =
    rol === "administrador"
      ? fondoAdministrador
      : rol === "ayuntamiento"
        ? fondoAyuntamiento
        : fondoAcceso;

  return (
    <main className="relative isolate grid min-h-screen place-items-center bg-primary px-4 py-12">
      <img
        src={fondo}
        alt=""
        className="absolute inset-0 -z-20 size-full object-cover object-center"
      />
      <div className="absolute inset-0 -z-10 bg-black/50" />
      <section className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-lift sm:p-8">
        <Link to="/" className="text-sm font-semibold text-muted-foreground hover:text-foreground">
          Volver al inicio
        </Link>
        <h1 className="mt-5 font-serif text-3xl font-semibold">
          {session ? "Tu sesión" : "Iniciar sesión"}
        </h1>
        {loading ? (
          <p role="status" className="mt-4 text-sm text-muted-foreground">
            Comprobando sesión…
          </p>
        ) : session ? (
          <div className="mt-5 grid gap-4">
            <p className="break-all text-sm text-muted-foreground">{session.user.email}</p>
            {acceso.isPending && <p role="status">Comprobando permisos…</p>}
            {acceso.isError && <p role="alert">No se ha podido comprobar tu acceso.</p>}
            {acceso.data?.rol === "administrador" && <p>Administrador general</p>}
            {acceso.data?.rol === "ayuntamiento" && <p>Ayuntamiento de {acceso.data.municipio}</p>}
            {acceso.isSuccess && acceso.data.rol !== "visualizador" && (
              <Button asChild>
                <Link to="/ayuntamiento">Abrir el panel de gestión</Link>
              </Button>
            )}
            <MisFavoritos usuarioId={session.user.id} />
            <Button variant="outline" onClick={() => void cerrarSesion()} disabled={busy}>
              Cerrar sesión
            </Button>
          </div>
        ) : (
          <form onSubmit={iniciarSesion} className="mt-5 grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Correo electrónico</Label>
              <Input id="email" name="email" type="email" autoComplete="username" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </div>
            <Button type="submit" disabled={busy}>
              {busy ? "Entrando…" : "Entrar"}
            </Button>
          </form>
        )}
        {error && (
          <p role="alert" className="mt-4 text-sm text-destructive">
            {error}
          </p>
        )}
      </section>
    </main>
  );
}

function MisFavoritos({
  usuarioId,
  destacado = false,
}: {
  usuarioId: string;
  destacado?: boolean;
}) {
  const favoritos = useQuery({
    queryKey: ["favoritos-valle", usuarioId],
    queryFn: () => listarFavoritosValle(usuarioId),
  });

  return (
    <section
      id={destacado ? "favoritos" : undefined}
      className={destacado ? "scroll-mt-6" : "border-t border-border pt-4"}
    >
      <h2 className={destacado ? "font-serif text-3xl font-semibold" : "font-semibold"}>
        Mis favoritos
      </h2>
      {favoritos.isPending && <p role="status">Cargando favoritos…</p>}
      {favoritos.isError && <p role="alert">No se han podido cargar tus favoritos.</p>}
      {favoritos.isSuccess && favoritos.data.length === 0 && (
        <div
          className={destacado ? "mt-5 rounded-2xl border border-border bg-card p-6 sm:p-8" : ""}
        >
          {destacado && <Heart className="mb-3 size-6 text-terracotta" aria-hidden="true" />}
          <p className="text-sm text-muted-foreground">Todavía no tienes fichas guardadas.</p>
          {destacado && (
            <p className="mt-1 text-sm text-muted-foreground">
              Pulsa Guardar en una ficha para encontrarla aquí.
            </p>
          )}
        </div>
      )}
      {favoritos.isSuccess && favoritos.data.length > 0 && (
        <ul
          className={
            destacado ? "mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" : "mt-2 grid gap-2 text-sm"
          }
        >
          {favoritos.data.map((ficha) => (
            <li key={ficha.id}>
              <Link
                className={
                  destacado
                    ? "flex h-full items-center gap-4 rounded-xl border border-border bg-card p-3 hover:border-primary"
                    : "underline"
                }
                to="/negocio/$id"
                params={{ id: ficha.id }}
              >
                {destacado &&
                  (ficha.fotos[0] ? (
                    <img
                      src={ficha.fotos[0]}
                      alt=""
                      loading="lazy"
                      className="size-14 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <span className="grid size-14 shrink-0 place-items-center rounded-lg bg-secondary text-terracotta">
                      <Heart className="size-5" aria-hidden="true" />
                    </span>
                  ))}
                <span className="min-w-0 grow">
                  <span className={destacado ? "block break-words font-semibold" : undefined}>
                    {ficha.nombre}
                  </span>
                  {destacado && (
                    <span className="block text-xs text-muted-foreground">{ficha.categoria}</span>
                  )}
                </span>
                {destacado && <ArrowRight className="size-4 shrink-0" aria-hidden="true" />}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
