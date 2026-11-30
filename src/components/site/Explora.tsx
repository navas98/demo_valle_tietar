import { ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import comer from "@/assets/cat-comer.jpg";
import dormir from "@/assets/cat-dormir.jpg";
import hacer from "@/assets/cat-hacer.jpg";
import comercio from "@/assets/cat-comercio.jpg";
import naturaleza from "@/assets/cat-naturaleza.jpg";
import pueblos from "@/assets/cat-pueblos.jpg";
import mapa from "@/assets/mapa.jpg";
import { Reveal } from "./Reveal";

const categorias = [
  { name: "Pueblos", img: pueblos },
  { name: "Naturaleza", img: naturaleza },
  { name: "Comer", img: comer },
  { name: "Dormir", img: dormir },
  { name: "Qué hacer", img: hacer },
  { name: "Comercio local", img: comercio },
];

export function Explora() {
  return (
    <section
      id="descubre"
      className="relative flex min-h-screen flex-col justify-center overflow-hidden py-20 text-primary-foreground sm:py-24"
    >
      <img
        src={mapa}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 size-full object-cover"
      />
      <div className="absolute inset-0 bg-[oklch(0.14_0.02_60/0.88)]" />

      <div className="container-page relative">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-terracotta">Descubre</p>
              <h2 className="mt-5 max-w-2xl text-4xl font-semibold leading-[1.03] sm:text-5xl">
                ¿Qué quieres descubrir?
              </h2>
            </div>
          </div>
        </Reveal>

        <Reveal delay={70}>
          <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {categorias.map((c) => (
              <Link
                key={c.name}
                {...(c.name === "Pueblos"
                  ? { to: "/", hash: "pueblos" }
                  : { to: "/categoria/$categoria", params: { categoria: c.name } })}
                className="group relative block aspect-square overflow-hidden rounded-xl sm:aspect-[4/3]"
              >
                <img
                  src={c.img}
                  alt={c.name}
                  width={900}
                  height={1200}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-[linear-gradient(to_top,oklch(0.14_0.02_60/0.85),transparent_50%)]" />
                <span className="absolute inset-x-0 bottom-0 flex items-center justify-center p-4 sm:p-5">
                  <span
                    className="font-serif text-lg font-semibold uppercase tracking-wide text-primary-foreground"
                  >
                    {c.name}
                  </span>
                  <ArrowUpRight className="absolute right-4 size-4 shrink-0 translate-y-1 sm:right-5 text-primary-foreground opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100" />
                </span>
              </Link>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
