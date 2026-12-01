import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import { toast } from "sonner";
import { Eye, EyeOff, LogOut, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { useAccesoValle } from "@/lib/accesoValle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import mapa from "@/assets/mapa.jpg";
import { valleAuth } from "@/lib/supabaseValleAuth";
import {
  TIPOS_FICHA,
  actualizarFicha,
  actualizarMunicipio,
  borrarFicha,
  borrarArchivosFotos,
  subirFotosFicha,
  crearFicha,
  fetchFichasMunicipio,
  fetchMisMunicipios,
  fetchTodosMunicipios,
  type Ficha,
  type FichaEditable,
  type Municipio,
} from "@/lib/ayuntamiento";

export const Route = createFileRoute("/ayuntamiento")({
  head: () => ({ meta: [{ title: "Panel del ayuntamiento — Salvar el valle" }] }),
  component: PanelAyuntamiento,
});

const textoONulo = (v: FormDataEntryValue | null) => {
  const t = String(v ?? "").trim();
  return t === "" ? null : t;
};
const numeroONulo = (v: FormDataEntryValue | null) => {
  const t = String(v ?? "")
    .trim()
    .replace(",", ".");
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
};
const mensaje = (e: unknown) => (e instanceof Error ? e.message : "Ha ocurrido un error.");

function PanelAyuntamiento() {
  const [session, setSession] = useState<Session | null>(null);
  const [cargando, setCargando] = useState(true);
  const acceso = useAccesoValle(session?.user.id);
  const esAdministrador = acceso.data?.rol === "administrador";

  useEffect(() => {
    const { data } = valleAuth.onAuthStateChange((_evento, s) => {
      setSession(s);
      setCargando(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <>
      <Navbar />
      <main className="relative isolate min-h-screen bg-primary text-primary-foreground">
        <img
          src={mapa}
          alt=""
          aria-hidden="true"
          className="fixed inset-0 -z-20 size-full object-cover object-center"
        />
        <div className="fixed inset-0 -z-10 bg-[oklch(0.14_0.02_60/0.9)]" />

        <div className="container-page pb-20 pt-28 sm:pt-32">
          <div className="mx-auto w-full max-w-5xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.05] sm:text-5xl">
                  {esAdministrador ? "Panel de administración" : "Panel del ayuntamiento"}
                </h1>
                <p className="mt-3 max-w-xl text-base leading-relaxed text-primary-foreground/70">
                  {esAdministrador
                    ? "Gestiona la información y las fichas de todos los municipios."
                    : "Gestiona la información de tu pueblo y las fichas que ven los visitantes."}
                </p>
              </div>
              {session && (
                <div className="flex items-center gap-3">
                  <span className="hidden break-all text-sm text-primary-foreground/70 sm:block">
                    {session.user.email}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                    onClick={() => void valleAuth.signOut({ scope: "local" })}
                  >
                    <LogOut className="size-4" /> Cerrar sesión
                  </Button>
                </div>
              )}
            </div>

            <div className="mt-10">
              {cargando ? (
                <p role="status" className="text-sm text-primary-foreground/70">
                  Comprobando sesión…
                </p>
              ) : !session ? (
                <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-8 text-center text-card-foreground shadow-lift">
                  <p className="font-serif text-2xl font-semibold">Necesitas iniciar sesión</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Este panel es solo para las cuentas de ayuntamiento.
                  </p>
                  <Button asChild className="mt-5">
                    <Link to="/iniciar-sesion">Iniciar sesión</Link>
                  </Button>
                </div>
              ) : (
                <PanelConAcceso key={session.user.id} userId={session.user.id} acceso={acceso} />
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function PanelConAcceso({
  userId,
  acceso,
}: {
  userId: string;
  acceso: ReturnType<typeof useAccesoValle>;
}) {
  if (acceso.isPending) {
    return (
      <p role="status" className="text-primary-foreground">
        Comprobando permisos…
      </p>
    );
  }
  if (acceso.isError) {
    return (
      <p role="alert" className="text-primary-foreground">
        No se ha podido comprobar tu acceso.
      </p>
    );
  }
  if (acceso.data.rol === "visualizador") {
    return (
      <p className="text-primary-foreground">
        Tu cuenta es de visualizador y no tiene acceso al panel de gestión.
      </p>
    );
  }
  return <Panel userId={userId} modoAdmin={acceso.data.rol === "administrador"} />;
}

function Panel({ userId, modoAdmin }: { userId: string; modoAdmin: boolean }) {
  const [seleccion, setSeleccion] = useState<string | null>(null);

  const misMunicipios = useQuery({
    queryKey: ["ayto", "mis-municipios", userId],
    queryFn: () => fetchMisMunicipios(userId),
    enabled: !modoAdmin,
  });
  const todos = useQuery({
    queryKey: ["ayto", "todos-municipios"],
    queryFn: fetchTodosMunicipios,
    enabled: modoAdmin,
  });

  if (misMunicipios.isLoading) {
    return <p className="text-sm text-primary-foreground/70">Cargando tu municipio…</p>;
  }
  if (misMunicipios.error || todos.error) {
    return (
      <p role="alert" className="text-sm text-destructive">
        No se ha podido cargar tu municipio: {mensaje(misMunicipios.error ?? todos.error)}
      </p>
    );
  }

  const asignados = misMunicipios.data ?? [];
  const lista = modoAdmin ? (todos.data ?? []) : asignados;
  const actual = lista.find((m) => m.id === seleccion) ?? lista[0];

  return (
    <div className="grid gap-6">
      {!modoAdmin && asignados.length === 0 && (
        <p role="alert" className="text-primary-foreground">
          Esta cuenta no tiene un municipio asignado.
        </p>
      )}

      {lista.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          {lista.length > 1 || modoAdmin ? (
            <>
              <Label htmlFor="municipio" className="text-sm font-semibold text-primary-foreground">
                {modoAdmin ? "Pueblo (modo administrador)" : "Pueblo"}
              </Label>
              <Select value={actual?.id} onValueChange={setSeleccion}>
                <SelectTrigger id="municipio" className="w-64 bg-card text-card-foreground">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {lista.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </>
          ) : (
            <p className="font-serif text-3xl font-semibold">{actual?.nombre}</p>
          )}
          {modoAdmin && <Badge variant="secondary">Administrador</Badge>}
        </div>
      )}

      {modoAdmin && todos.isLoading && (
        <p className="text-sm text-primary-foreground/70">Cargando pueblos…</p>
      )}

      {actual && (
        <Tabs defaultValue="fichas" key={actual.id}>
          <TabsList className="bg-primary-foreground/10 text-primary-foreground/70">
            <TabsTrigger value="fichas">Fichas</TabsTrigger>
            <TabsTrigger value="pueblo">Información del pueblo</TabsTrigger>
          </TabsList>
          <TabsContent value="fichas" className="mt-6">
            <Fichas municipio={actual} userId={userId} />
          </TabsContent>
          <TabsContent value="pueblo" className="mt-6">
            <InfoPueblo
              municipio={actual}
              onGuardado={() => void (modoAdmin ? todos.refetch() : misMunicipios.refetch())}
            />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

function InfoPueblo({ municipio, onGuardado }: { municipio: Municipio; onGuardado: () => void }) {
  const queryClient = useQueryClient();
  const guardar = useMutation({
    mutationFn: (f: FormData) => {
      return actualizarMunicipio(municipio.id, {
        descripcion: textoONulo(f.get("descripcion")),
        web: textoONulo(f.get("web")),
        mapa_url: textoONulo(f.get("mapa_url")),
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["municipio-publico", municipio.nombre] });
      toast.success("Información del pueblo guardada");
      onGuardado();
    },
    onError: (e) => toast.error(mensaje(e)),
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        guardar.mutate(new FormData(e.currentTarget));
      }}
      className="grid max-w-2xl gap-5 rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-lift sm:p-8"
    >
      <dl className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <dt className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Provincia
          </dt>
          <dd className="mt-1 font-semibold">{municipio.provincia ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Comunidad
          </dt>
          <dd className="mt-1 font-semibold">{municipio.comunidad_autonoma ?? "—"}</dd>
        </div>
      </dl>
      <div className="grid gap-2">
        <Label htmlFor="descripcion">Descripción del pueblo</Label>
        <Textarea
          id="descripcion"
          name="descripcion"
          rows={5}
          defaultValue={municipio.descripcion ?? ""}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="web">Web del ayuntamiento</Label>
        <Input
          id="web"
          name="web"
          type="url"
          placeholder="https://"
          defaultValue={municipio.web ?? ""}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="mapa_url">Enlace al mapa</Label>
        <Input
          id="mapa_url"
          name="mapa_url"
          type="url"
          placeholder="https://"
          defaultValue={municipio.mapa_url ?? ""}
        />
      </div>
      <Button type="submit" disabled={guardar.isPending} className="w-fit">
        {guardar.isPending ? "Guardando…" : "Guardar cambios"}
      </Button>
    </form>
  );
}

function normalizarBusqueda(texto: string) {
  return texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function Fichas({ municipio, userId }: { municipio: Municipio; userId: string }) {
  const qc = useQueryClient();
  const clave = ["ayto", "fichas", userId, municipio.id];
  const [editando, setEditando] = useState<Ficha | "nueva" | null>(null);
  const [aBorrar, setABorrar] = useState<Ficha | null>(null);
  const [busqueda, setBusqueda] = useState("");

  const fichas = useQuery({ queryKey: clave, queryFn: () => fetchFichasMunicipio(municipio.id) });
  const refrescar = () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: clave }),
      qc.invalidateQueries({ queryKey: ["catalogo-publico"] }),
      qc.invalidateQueries({ queryKey: ["negocio"] }),
    ]);

  const publicar = useMutation({
    mutationFn: (f: Ficha) => actualizarFicha(f.id, { publicada: !f.publicada }),
    onSuccess: refrescar,
    onError: (e) => toast.error(mensaje(e)),
  });
  const borrar = useMutation({
    mutationFn: (f: Ficha) => borrarFicha(f.id),
    onSuccess: () => {
      toast.success("Ficha borrada");
      setABorrar(null);
      void refrescar();
    },
    onError: (e) => toast.error(mensaje(e)),
  });

  const lista = fichas.data ?? [];
  const consulta = normalizarBusqueda(busqueda.trim());
  const resultados = consulta
    ? lista.filter((ficha) =>
        [ficha.nombre, ficha.categoria].some((campo) =>
          normalizarBusqueda(campo).includes(consulta),
        ),
      )
    : lista;

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-primary-foreground/70">
          {lista.length} {lista.length === 1 ? "ficha" : "fichas"} en {municipio.nombre}. Las fichas
          nuevas empiezan como borrador hasta que las publiques.
        </p>
        <Button
          onClick={() => setEditando("nueva")}
          className="bg-terracotta text-white hover:bg-terracotta/90"
        >
          <Plus className="size-4" /> Nueva ficha
        </Button>
      </div>

      {fichas.isLoading && <p className="text-sm text-primary-foreground/70">Cargando fichas…</p>}
      {fichas.error && (
        <p role="alert" className="text-sm text-destructive">
          No se han podido cargar las fichas: {mensaje(fichas.error)}
        </p>
      )}

      {fichas.isSuccess && lista.length > 0 && (
        <div className="grid max-w-md gap-2">
          <Label htmlFor="buscar-fichas">Buscar fichas</Label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="buscar-fichas"
              type="search"
              placeholder="Nombre o categoría"
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
              className="bg-card pl-9 text-card-foreground"
            />
          </div>
          <p role="status" className="text-sm text-primary-foreground/80">
            {consulta && `${resultados.length} de ${lista.length} fichas`}
          </p>
        </div>
      )}

      <ul className="grid gap-3">
        {resultados.map((f) => (
          <li
            key={f.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground"
          >
            <div className="min-w-0">
              <p className="truncate font-semibold">{f.nombre}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <Badge variant="outline">{f.categoria}</Badge>
                <Badge variant={f.publicada ? "default" : "secondary"}>
                  {f.publicada ? "Publicada" : "Borrador"}
                </Badge>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => publicar.mutate(f)}
                disabled={publicar.isPending}
                aria-label={f.publicada ? "Despublicar" : "Publicar"}
              >
                {f.publicada ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                {f.publicada ? "Despublicar" : "Publicar"}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setEditando(f)}>
                <Pencil className="size-4" /> Editar
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive"
                onClick={() => setABorrar(f)}
                aria-label={`Borrar ${f.nombre}`}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </li>
        ))}
        {fichas.isSuccess && resultados.length === 0 && (
          <li className="rounded-xl border border-dashed border-primary-foreground/30 p-8 text-center text-sm text-primary-foreground/70">
            {consulta && lista.length > 0
              ? "No hay fichas que coincidan con la búsqueda."
              : "Todavía no hay fichas. Crea la primera con «Nueva ficha»."}
          </li>
        )}
      </ul>

      {editando && (
        <FormFicha
          key={editando === "nueva" ? "nueva" : editando.id}
          municipio={municipio}
          ficha={editando === "nueva" ? null : editando}
          onCerrar={() => setEditando(null)}
          onGuardada={() => {
            setEditando(null);
            void refrescar();
          }}
        />
      )}

      <AlertDialog open={aBorrar !== null} onOpenChange={(o) => !o && setABorrar(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Borrar «{aBorrar?.nombre}»?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Si solo quieres ocultarla, usa «Despublicar».
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => aBorrar && borrar.mutate(aBorrar)}>
              Borrar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function FormFicha({
  municipio,
  ficha,
  onCerrar,
  onGuardada,
}: {
  municipio: Municipio;
  ficha: Ficha | null;
  onCerrar: () => void;
  onGuardada: () => void;
}) {
  const esRuta = ficha?.tipo === "ruta";
  const [tipo, setTipo] = useState<string>(ficha?.tipo ?? "restaurante");
  const [publicada, setPublicada] = useState(ficha?.publicada ?? false);
  const [fotosGuardadas, setFotosGuardadas] = useState(() =>
    (ficha?.fotos ?? []).map((url, id) => ({ id, url })),
  );

  const guardar = useMutation({
    mutationFn: async (f: FormData) => {
      const datos: FichaEditable = {
        municipio_responsable_id: municipio.id,
        tipo: tipo as FichaEditable["tipo"],
        nombre: String(f.get("nombre") ?? "").trim(),
        descripcion: textoONulo(f.get("descripcion")),
        direccion: textoONulo(f.get("direccion")),
        lat: numeroONulo(f.get("lat")),
        lng: numeroONulo(f.get("lng")),
        fotos: [
          ...fotosGuardadas.map(({ url }) => url),
          ...String(f.get("fotos") ?? "")
            .split("\n")
            .map((linea) => linea.trim())
            .filter(Boolean),
        ],
        horario: textoONulo(f.get("horario")),
        web: textoONulo(f.get("web")),
        telefono: textoONulo(f.get("telefono")),
        precio_medio_persona:
          tipo === "restaurante" ? numeroONulo(f.get("precio_medio_persona")) : null,
        precio_noche: tipo === "alojamiento" ? numeroONulo(f.get("precio_noche")) : null,
        precio_entrada: tipo === "parque" ? numeroONulo(f.get("precio_entrada")) : null,
        cartel_url: tipo === "actividad" ? textoONulo(f.get("cartel_url")) : null,
        publicada,
      };
      const archivos = f
        .getAll("archivos-fotos")
        .filter((valor): valor is File => valor instanceof File && Boolean(valor.name));
      if (archivos.length) {
        datos.fotos.push(...(await subirFotosFicha(municipio.id, archivos)));
      }
      if (ficha) {
        // El tipo y el municipio no se cambian al editar: lo ligan a rutas y permisos.
        const { tipo: _t, municipio_responsable_id: _m, ...resto } = datos;
        await actualizarFicha(ficha.id, resto);
        const retiradas = ficha.fotos.filter((url) => !datos.fotos.includes(url));
        try {
          const conservadas = await borrarArchivosFotos(retiradas);
          if (conservadas > 0) {
            toast.info(
              "Algunos archivos se conservaron en Storage porque siguen en uso o no se pudieron borrar.",
            );
          }
        } catch {
          toast.warning(
            "Se han quitado las fotos de la ficha, pero no se ha podido borrar el archivo de Storage.",
          );
        }
      } else {
        await crearFicha(datos);
      }
    },
    onSuccess: () => {
      toast.success(ficha ? "Ficha guardada" : "Ficha creada");
      onGuardada();
    },
    onError: (e) => toast.error(mensaje(e)),
  });

  return (
    <Dialog open onOpenChange={(o) => !o && !guardar.isPending && onCerrar()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{ficha ? "Editar ficha" : "Nueva ficha"}</DialogTitle>
          <DialogDescription>Pueblo: {municipio.nombre}</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            guardar.mutate(new FormData(e.currentTarget));
          }}
          className="grid gap-4"
        >
          <div className="grid gap-2">
            <Label>Tipo</Label>
            {ficha ? (
              <p className="text-sm font-semibold capitalize">{ficha.tipo}</p>
            ) : (
              <Select value={tipo} onValueChange={setTipo}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIPOS_FICHA.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label} · {t.categoria}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="nombre">Nombre</Label>
            <Input id="nombre" name="nombre" required defaultValue={ficha?.nombre ?? ""} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="f-descripcion">Descripción</Label>
            <Textarea
              id="f-descripcion"
              name="descripcion"
              rows={3}
              defaultValue={ficha?.descripcion ?? ""}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="direccion">Dirección</Label>
            <Input id="direccion" name="direccion" defaultValue={ficha?.direccion ?? ""} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="lat">Latitud</Label>
              <Input
                id="lat"
                name="lat"
                inputMode="decimal"
                placeholder="40.2985"
                defaultValue={ficha?.lat ?? ""}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="lng">Longitud</Label>
              <Input
                id="lng"
                name="lng"
                inputMode="decimal"
                placeholder="-4.5421"
                defaultValue={ficha?.lng ?? ""}
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="horario">Horario</Label>
            <Input
              id="horario"
              name="horario"
              placeholder="L–V 9:00–14:00"
              defaultValue={ficha?.horario ?? ""}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="telefono">Teléfono</Label>
              <Input
                id="telefono"
                name="telefono"
                type="tel"
                defaultValue={ficha?.telefono ?? ""}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="f-web">Web</Label>
              <Input
                id="f-web"
                name="web"
                type="url"
                placeholder="https://"
                defaultValue={ficha?.web ?? ""}
              />
            </div>
          </div>

          {tipo === "restaurante" && (
            <div className="grid gap-2">
              <Label htmlFor="precio_medio_persona">Precio medio por persona (€)</Label>
              <Input
                id="precio_medio_persona"
                name="precio_medio_persona"
                inputMode="decimal"
                defaultValue={ficha?.precio_medio_persona ?? ""}
              />
            </div>
          )}
          {tipo === "alojamiento" && (
            <div className="grid gap-2">
              <Label htmlFor="precio_noche">Precio por noche (€)</Label>
              <Input
                id="precio_noche"
                name="precio_noche"
                inputMode="decimal"
                defaultValue={ficha?.precio_noche ?? ""}
              />
            </div>
          )}
          {tipo === "parque" && (
            <div className="grid gap-2">
              <Label htmlFor="precio_entrada">Precio de entrada (€, 0 si es gratis)</Label>
              <Input
                id="precio_entrada"
                name="precio_entrada"
                inputMode="decimal"
                defaultValue={ficha?.precio_entrada ?? ""}
              />
            </div>
          )}
          {tipo === "actividad" && (
            <div className="grid gap-2">
              <Label htmlFor="cartel_url">Enlace al cartel</Label>
              <Input
                id="cartel_url"
                name="cartel_url"
                type="url"
                placeholder="https://"
                defaultValue={ficha?.cartel_url ?? ""}
              />
            </div>
          )}

          {fotosGuardadas.length > 0 && (
            <section aria-labelledby="fotos-guardadas" className="grid gap-2">
              <h3 id="fotos-guardadas" className="text-sm font-medium">
                Fotos de la ficha
              </h3>
              <p className="text-xs text-muted-foreground">
                Las fotos que quites se borrarán de Storage al guardar si ninguna otra ficha las
                usa.
              </p>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {fotosGuardadas.map(({ id, url }, indice) => (
                  <li
                    key={id}
                    className="relative overflow-hidden rounded-lg border border-border bg-muted"
                  >
                    <img
                      src={url}
                      alt={`Foto ${indice + 1} de la ficha`}
                      loading="lazy"
                      className="aspect-square w-full object-cover"
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="secondary"
                      className="absolute right-2 top-2 size-8 rounded-full shadow"
                      aria-label={`Quitar foto ${indice + 1}`}
                      disabled={guardar.isPending}
                      onClick={() =>
                        setFotosGuardadas((fotos) => fotos.filter((foto) => foto.id !== id))
                      }
                    >
                      <X aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <div className="grid gap-2">
            <Label htmlFor="archivos-fotos">Subir fotos</Label>
            <Input
              id="archivos-fotos"
              name="archivos-fotos"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={guardar.isPending}
              aria-describedby="formatos-fotos"
            />
            <p id="formatos-fotos" className="text-xs text-muted-foreground">
              JPG, PNG o WebP, hasta 5 MB por foto. Se suben al guardar.
            </p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="fotos">Añadir fotos por enlace (uno por línea)</Label>
            <Textarea id="fotos" name="fotos" rows={3} placeholder="https://…" />
          </div>

          {esRuta && (
            <p className="text-xs text-muted-foreground">
              Los pueblos por los que pasa la ruta no se pueden cambiar desde este panel.
            </p>
          )}

          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <Label htmlFor="publicada" className="text-sm">
              Publicada (visible para los visitantes)
            </Label>
            <Switch id="publicada" checked={publicada} onCheckedChange={setPublicada} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onCerrar} disabled={guardar.isPending}>
              Cancelar
            </Button>
            <Button type="submit" disabled={guardar.isPending}>
              {guardar.isPending ? "Guardando…" : "Guardar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
