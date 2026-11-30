import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowUpRight, ExternalLink, MapPin, Navigation } from "lucide-react";
import { apareceEnMunicipio, fetchFichasPublicas, fetchMunicipioPublico } from "@/lib/catalogo";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { puebloInfo } from "@/lib/pueblos";
import comer from "@/assets/cat-comer.jpg";
import dormir from "@/assets/cat-dormir.jpg";
import hacer from "@/assets/cat-hacer.jpg";
import comercio from "@/assets/cat-comercio.jpg";
import naturaleza from "@/assets/cat-naturaleza.jpg";
import p1 from "@/assets/pueblo-1.jpg";
import p2 from "@/assets/pueblo-2.jpg";
import p3 from "@/assets/pueblo-3.jpg";
import { Lightbox, useLightbox } from "@/components/site/Lightbox";

const puebloImages: Record<string, string> = {
  "Sotillo de la Adrada": p1,
  "La Adrada": p3,
};

// Fotos de cada pueblo (provisionales: sustituir por fotos reales de cada uno).
const puebloFotos: Record<string, string[]> = {
  "Sotillo de la Adrada": [p1, p2, p3],
  "La Adrada": [p3, p1, p2],
};

const categorias = [
  { name: "Naturaleza", img: naturaleza, accent: "#4c6a3f" },
  { name: "Comer", img: comer, accent: "#c1502e" },
  { name: "Dormir", img: dormir, accent: "#b9902e" },
  { name: "Qué hacer", img: hacer, accent: "#4c6a3f" },
  { name: "Comercio local", img: comercio, accent: "#b9902e" },
  { name: "Fotos", img: p2, accent: "#c1502e" },
];

export const Route = createFileRoute("/pueblo/$pueblo")({
  head: ({ params }) => ({
    meta: [{ title: `${params.pueblo} — Salvar el valle` }],
  }),
  component: PuebloPage,
});

function PuebloPage() {
  const { pueblo } = Route.useParams();

  const lightbox = useLightbox();
  const fotos = puebloFotos[pueblo] ?? [];
  const { data } = useQuery({
    queryKey: ["catalogo-publico"],
    queryFn: fetchFichasPublicas,
  });

  const negocios = (data ?? []).filter((n) => apareceEnMunicipio(n, pueblo));
  const bgImage = puebloImages[pueblo];
  const info = puebloInfo[pueblo];
  const consultaMunicipio = useQuery({
    queryKey: ["municipio-publico", pueblo],
    queryFn: () => fetchMunicipioPublico(pueblo),
  });
  const municipio = consultaMunicipio.data;
  const acento = "#c1502e";
  const mapsUrl =
    municipio?.mapa_url ??
    `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(info?.destinoMapa ?? pueblo)}`;

  return (
    <>
      <Navbar />
      <main className="relative min-h-screen">
        {bgImage && (
          <img src={bgImage} alt="" className="fixed inset-0 -z-10 size-full object-cover" />
        )}
        <div className="fixed inset-0 -z-10 bg-[oklch(0.14_0.02_60/0.45)]" />

        {/* Sección 1: información del pueblo, a pantalla completa */}
        <div className="container-page flex min-h-screen flex-col justify-center pb-16 pt-24 sm:pt-28">
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
            <Link
              to="/"
              hash="pueblos"
              className="flex items-center gap-2 text-sm font-semibold text-primary-foreground/90 transition-opacity hover:opacity-70"
            >
              <ArrowLeft className="size-4" />
              Volver a los pueblos
            </Link>
            {/* Información del pueblo */}
            <section className="animate-in fade-in slide-in-from-bottom-2 overflow-hidden rounded-2xl border border-border bg-card shadow-lift duration-700">
              <div className="p-6 sm:p-10">
                <p
                  className="text-sm font-bold uppercase tracking-[0.18em]"
                  style={{ color: acento }}
                >
                  {[municipio?.provincia, info?.comarca].filter(Boolean).join(" · ") || "Pueblo"}
                </p>
                <h1 className="mt-3 font-serif text-4xl italic leading-[1.05] sm:text-6xl">
                  {pueblo}
                </h1>
                {municipio?.descripcion && (
                  <p className="mt-5 max-w-2xl whitespace-pre-line text-lg leading-relaxed text-foreground/80 sm:text-xl">
                    {municipio.descripcion}
                  </p>
                )}
                {consultaMunicipio.isError && (
                  <p role="alert" className="mt-5 text-sm text-muted-foreground">
                    No se ha podido cargar la información del pueblo.
                  </p>
                )}
              </div>

              {municipio && (
                <>
                  <dl className="grid grid-cols-2 gap-px border-t border-border bg-border sm:grid-cols-4">
                    {[
                      ["Provincia", municipio.provincia ?? "—"],
                      ["Comunidad", municipio.comunidad_autonoma ?? "—"],
                      ["Comarca", info?.comarca ?? "—"],
                      ["Negocios", String(negocios.length)],
                    ].map(([k, v]) => (
                      <div key={k} className="bg-card px-6 py-5 sm:px-8">
                        <dt className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
                          {k}
                        </dt>
                        <dd className="mt-1.5 font-serif text-xl font-semibold leading-tight sm:text-2xl">
                          {v}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <div className="grid gap-px border-t border-border bg-border sm:grid-cols-2">
                    <div className="flex flex-col bg-card p-6 sm:p-8">
                      <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
                        <Navigation className="size-5" style={{ color: acento }} />
                        Cómo llegar
                      </h2>
                      <p className="mt-3 flex-1 text-base leading-relaxed text-foreground/75">
                        {info?.comoLlegar}
                      </p>
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-5 inline-flex w-fit items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-85"
                        style={{ backgroundColor: acento }}
                      >
                        Abrir en Google Maps
                        <ArrowUpRight className="size-4" />
                      </a>
                    </div>

                    <div className="flex flex-col bg-card p-6 sm:p-8">
                      <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
                        <MapPin className="size-5" style={{ color: acento }} />
                        Ayuntamiento
                      </h2>
                      <p className="mt-3 flex-1 text-base leading-relaxed text-foreground/75">
                        Trámites, agenda, fiestas y avisos oficiales del municipio.
                      </p>
                      {municipio.web && (
                        <a
                          href={municipio.web}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-5 inline-flex w-fit items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition-opacity hover:opacity-70"
                          style={{ color: acento, borderColor: `${acento}66` }}
                        >
                          Web del ayuntamiento
                          <ExternalLink className="size-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </>
              )}
            </section>
          </div>
        </div>

        {/* Sección 2: descubre, a pantalla completa */}
        <div className="relative flex min-h-screen flex-col justify-center bg-[oklch(0.14_0.02_60/0.82)] py-20 backdrop-blur-sm">
          <div className="container-page">
            <div className="mx-auto w-full max-w-5xl">
              {/* Categorías del pueblo */}
              <section className="animate-in fade-in slide-in-from-bottom-2 text-primary-foreground duration-700">
                <p className="eyebrow text-terracotta">Descubre</p>
                <h2 className="mt-3 font-serif text-3xl font-semibold leading-[1.05] sm:text-4xl">
                  ¿Qué quieres descubrir en {pueblo}?
                </h2>
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {categorias.map((c) => {
                    const contenido = (
                      <>
                        <img
                          src={c.name === "Fotos" ? (fotos[0] ?? c.img) : c.img}
                          alt={c.name}
                          width={900}
                          height={1200}
                          loading="lazy"
                          className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                        <span className="absolute inset-0 bg-[linear-gradient(to_top,oklch(0.14_0.02_60/0.85),transparent_50%)]" />
                        <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-4 sm:p-5">
                          <span className="font-serif text-lg font-semibold text-primary-foreground">
                            {c.name}
                          </span>
                          <ArrowUpRight className="size-4 shrink-0 translate-y-1 text-primary-foreground opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100" />
                        </span>
                      </>
                    );
                    const cls =
                      "group relative block aspect-square overflow-hidden rounded-xl sm:aspect-[4/3]";
                    return c.name === "Fotos" ? (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => lightbox.open(0)}
                        className={`${cls} text-left`}
                      >
                        {contenido}
                      </button>
                    ) : (
                      <Link
                        key={c.name}
                        to="/categoria/$categoria"
                        params={{ categoria: c.name }}
                        search={{ pueblo }}
                        className={cls}
                      >
                        {contenido}
                      </Link>
                    );
                  })}
                </div>

                {fotos.length > 0 && (
                  <Lightbox
                    imagenes={fotos}
                    alt={pueblo}
                    index={lightbox.index}
                    onIndexChange={lightbox.open}
                  />
                )}
              </section>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
