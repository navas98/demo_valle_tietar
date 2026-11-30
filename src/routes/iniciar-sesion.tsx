import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { valleAuth } from "@/lib/supabaseValleAuth";

export const Route = createFileRoute("/iniciar-sesion")({
  head: () => ({ meta: [{ title: "Iniciar sesión — Salvar el valle" }] }),
  component: IniciarSesion,
});

function IniciarSesion() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const { data } = valleAuth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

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

  return (
    <main className="grid min-h-screen place-items-center bg-background px-4 py-12">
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
            <Button onClick={() => void cerrarSesion()} disabled={busy}>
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
