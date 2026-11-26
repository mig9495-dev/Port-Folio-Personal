import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {ArrowDown, ArrowUpRight, Briefcase, Check, Mail, MapPin, Shield} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {ContactSection} from './components/ContactSection';
import {Navbar} from './components/Navbar';
import {
  COMPETENCIES,
  EXPERIENCES,
  type ExperienceCategory,
  PROFILE_DATA,
} from './data/curriculum';

gsap.registerPlugin(ScrollTrigger);

const CATEGORY_TABS: {id: ExperienceCategory; label: string}[] = [
  {id: 'todas', label: 'Toda la trayectoria'},
  {id: 'seguridad', label: 'Seguridad privada'},
  {id: 'logistica', label: 'Logística y reparto'},
  {id: 'servicios', label: 'Comercial y servicios'},
];

interface SafeImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

function SafeImage({src, alt, fallbackTitle, className = ''}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1F3A] via-[#132D4F] to-[#1E242B] p-6 text-center text-white ${className}`}
      >
        <Shield className="h-8 w-8 text-[#E0B358]" aria-hidden="true" />
        <span className="mt-3 font-display text-sm font-semibold tracking-tight text-white">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export default function App() {
  const pageRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState<ExperienceCategory>('todas');

  const filteredExperiences = useMemo(() => {
    if (activeCategory === 'todas') return EXPERIENCES;
    return EXPERIENCES.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Movimiento sutil de objetos arquitectónicos al hacer scroll
      gsap.to('.gsap-orbit-card', {
        y: -26,
        ease: 'none',
        scrollTrigger: {
          trigger: '#inicio',
          start: 'top top',
          end: 'bottom top',
          scrub: 1.1,
        },
      });

      gsap.to('.gsap-portrait-frame', {
        y: 22,
        ease: 'none',
        scrollTrigger: {
          trigger: '#inicio',
          start: 'top top',
          end: 'bottom top',
          scrub: 1.2,
        },
      });

      gsap.to('.gsap-parallax-media', {
        y: -18,
        ease: 'none',
        scrollTrigger: {
          trigger: '#competencias',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.2,
        },
      });

      // Entradas suaves por sección sin ocultar contenido crítico si ya está en pantalla
      gsap.utils.toArray<HTMLElement>('.gsap-reveal').forEach((element) => {
        gsap.fromTo(
          element,
          {y: 20, opacity: 0.92},
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: element,
              start: 'top 90%',
              once: true,
            },
          },
        );
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={pageRef} className="min-h-screen bg-white text-[#1E242B]">
      <Navbar />

      <main>
        {/* HERO SECTION */}
        <section
          id="inicio"
          aria-labelledby="hero-heading"
          className="relative overflow-hidden bg-[#0B1F3A] text-white"
        >
          <div className="pointer-events-none absolute inset-0 opacity-20">
            <SafeImage
              src={PROFILE_DATA.images.heroArchitecture}
              alt="Entorno corporativo moderno en el norte de España"
              fallbackTitle="Arquitectura corporativa"
              className="h-full w-full object-cover"
            />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B1F3A] via-[#0B1F3A]/92 to-[#0B1F3A]/80"
          />

          <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
              {/* Columna de contenido principal */}
              <div className="flex flex-col justify-center lg:col-span-7">
                <p className="text-xs font-semibold tracking-wider text-[#E0B358] uppercase">
                  {PROFILE_DATA.region} <span aria-hidden="true">·</span> {PROFILE_DATA.currentStatus}
                </p>

                <h1
                  id="hero-heading"
                  className="mt-4 font-display text-4xl leading-[1.1] font-bold tracking-tight text-white text-balance sm:text-5xl lg:text-[3.25rem]"
                >
                  {PROFILE_DATA.headlineLead}{' '}
                  <span className="italic font-semibold text-[#E0B358]">
                    {PROFILE_DATA.headlineItalic}
                  </span>{' '}
                  {PROFILE_DATA.headlineEnd}
                </h1>

                <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
                  {PROFILE_DATA.intro}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#trayectoria"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#E0B358] px-5 py-3 text-sm font-bold text-[#0B1F3A] whitespace-nowrap transition-colors duration-150 hover:bg-[#ecc573] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B358]"
                  >
                    <span>Explorar trayectoria</span>
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </a>

                  <a
                    href="#contacto"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-white/30 bg-white/5 px-5 py-3 text-sm font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <Mail className="h-4 w-4 text-[#E0B358]" aria-hidden="true" />
                    <span>Contactar directamente</span>
                  </a>
                </div>
              </div>

              {/* Columna visual con retrato y objeto con movimiento GSAP */}
              <div className="relative flex items-center justify-center lg:col-span-5">
                <div className="gsap-portrait-frame relative w-full max-w-sm lg:h-full lg:max-w-none">
                  <div className="relative h-[380px] overflow-hidden rounded-xl border border-white/20 bg-[#132D4F] sm:h-[440px] lg:h-full lg:min-h-[430px]">
                    <SafeImage
                      src={PROFILE_DATA.images.portrait}
                      alt="Retrato profesional de Miguel Lijo Fernandez"
                      fallbackTitle={PROFILE_DATA.fullName}
                      className="h-full w-full object-cover object-top"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/85 via-transparent to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <p className="font-display text-lg font-bold text-white">
                        {PROFILE_DATA.fullName}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-200">
                        Vigilante de Seguridad Titulado <span aria-hidden="true">·</span>{' '}
                        <span className="italic">Gipuzkoa</span>
                      </p>
                    </div>
                  </div>

                  {/* Objeto desplazable al hacer scroll con GSAP */}
                  <div className="gsap-orbit-card mt-4 rounded-lg border border-white/15 bg-[#132D4F]/95 px-4 py-3 text-white shadow-lg sm:absolute sm:-bottom-5 sm:-left-6 sm:mt-0 sm:max-w-[230px]">
                    <p className="text-xs font-medium text-[#E0B358]">Último trabajo</p>
                    <p className="mt-0.5 font-display text-sm font-bold text-white">
                      13 años como vigilante
                    </p>
                    <p className="mt-0.5 text-xs text-slate-300">
                      Vigilante de seguridad titulado.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Franja horizontal completa de indicadores clave */}
            <div className="mt-14 grid grid-cols-2 gap-4 border-t border-white/15 pt-8 sm:grid-cols-4 sm:gap-6">
              {PROFILE_DATA.metrics.map((metric) => (
                <div key={metric.label} className="min-w-0">
                  <p className="font-display text-2xl font-bold tracking-tight text-white tabular-nums sm:text-3xl">
                    {metric.value}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-slate-300 sm:text-sm">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECCIÓN 1: PERFIL Y SITUACIÓN ACTUAL */}
        <section
          id="perfil"
          aria-labelledby="perfil-heading"
          className="bg-white py-20 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="gsap-reveal grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold tracking-wider text-[#B68938] uppercase">
                  01 · Perfil personal
                </p>
                <h2
                  id="perfil-heading"
                  className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1F3A] text-balance sm:text-4xl"
                >
                  Trayectoria sólida y{' '}
                  <span className="italic font-semibold text-[#334155]">vocación de servicio</span>
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#4A5568]">
                  Resumen de situación actual, valores profesionales y recorrido en distintos
                  entornos de responsabilidad.
                </p>
              </div>

              <div className="space-y-6 lg:col-span-7">
                <p className="text-base leading-relaxed text-[#1E242B] sm:text-lg">
                  Mi nombre es <strong className="font-semibold text-[#0B1F3A]">Miguel Lijo Fernandez</strong>.
                  Durante mi carrera laboral he ejercido funciones muy diversas que comparten un mismo
                  hilo conductor: la <span className="italic">fiabilidad</span> en el cumplimiento
                  diario y el respeto hacia las personas y las instalaciones.
                </p>

                <p className="text-base leading-relaxed text-[#4A5568]">
                  A lo largo de mi trayectoria he trabajado en tienda de animales, como distribuidor
                  de publicidad en Gipuzkoa, en limpieza, como repartidor con furgoneta y también
                  como comercial durante varias temporadas en varias empresas. Mi último trabajo fue
                  como{' '}
                  <strong className="font-semibold text-[#0B1F3A]">
                    vigilante de seguridad titulado durante 13 años
                  </strong>
                  .
                </p>

                <div className="grid grid-cols-1 gap-6 border-t border-slate-200 pt-6 sm:grid-cols-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                      Situación actual
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#4A5568]">
                      Actualmente soy{' '}
                      <strong className="font-semibold text-[#1E242B]">
                        pensionista en situación de incapacidad permanente absoluta
                      </strong>
                      , manteniendo esta página como presentación de mi recorrido y punto de
                      contacto.
                    </p>
                  </div>

                  <div>
                    <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                      Ámbito de experiencia
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#4A5568]">
                      Experiencia en seguridad privada titulada, reparto con furgoneta,
                      distribución de publicidad en Gipuzkoa, labor comercial en varias empresas,
                      limpieza y tienda de animales.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECCIÓN 2: TRAYECTORIA PROFESIONAL SEGREGADA */}
        <section
          id="trayectoria"
          aria-labelledby="trayectoria-heading"
          className="border-t border-slate-200 bg-slate-50 py-20 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wider text-[#B68938] uppercase">
                  02 · Experiencia laboral
                </p>
                <h2
                  id="trayectoria-heading"
                  className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1F3A] text-balance sm:text-4xl"
                >
                  Recorrido laboral{' '}
                  <span className="italic font-semibold text-[#334155]">por áreas de actividad</span>
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#4A5568]">
                  Seis etapas profesionales claramente diferenciadas que reflejan adaptación,
                  constancia y responsabilidad progresiva.
                </p>
              </div>

              {/* Filtro interactivo por áreas */}
              <div
                role="tablist"
                aria-label="Filtrar experiencia por área"
                className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-white p-1"
              >
                {CATEGORY_TABS.map((tab) => {
                  const active = activeCategory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveCategory(tab.id)}
                      className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F3A] ${
                        active
                          ? 'bg-[#0B1F3A] text-white'
                          : 'text-[#334155] hover:bg-slate-100 hover:text-[#0B1F3A]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-10 space-y-6">
              {filteredExperiences.map((exp, index) => {
                const isLeadSecurity = exp.id === 'vigilante-seguridad';
                return (
                  <article
                    key={exp.id}
                    className={`gsap-reveal rounded-xl border p-6 sm:p-8 ${
                      isLeadSecurity
                        ? 'border-[#0B1F3A]/20 bg-[#0B1F3A] text-white'
                        : 'border-slate-200 bg-white text-[#1E242B]'
                    }`}
                  >
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
                      <div className="lg:col-span-5">
                        <div
                          className={`flex flex-wrap items-center gap-2 text-xs font-medium ${
                            isLeadSecurity ? 'text-slate-300' : 'text-[#4A5568]'
                          }`}
                        >
                          <span className="font-mono font-semibold text-[#B68938] tabular-nums">
                            {exp.order}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{exp.sector}</span>
                          <span aria-hidden="true">·</span>
                          <span>{exp.location}</span>
                        </div>

                        <h3
                          className={`mt-2.5 font-display text-2xl font-bold tracking-tight ${
                            isLeadSecurity ? 'text-white' : 'text-[#0B1F3A]'
                          }`}
                        >
                          {exp.role}
                        </h3>

                        <p
                          className={`mt-1.5 text-sm font-medium italic ${
                            isLeadSecurity ? 'text-[#E0B358]' : 'text-[#B68938]'
                          }`}
                        >
                          {exp.duration}
                        </p>

                        <blockquote
                          className={`mt-5 text-sm leading-relaxed italic ${
                            isLeadSecurity ? 'text-slate-200' : 'text-[#4A5568]'
                          }`}
                        >
                          “{exp.emphasisQuote}”
                        </blockquote>
                      </div>

                      <div
                        className={`lg:col-span-7 lg:border-l lg:pl-8 ${
                          isLeadSecurity ? 'lg:border-white/15' : 'lg:border-slate-200'
                        }`}
                      >
                        <p
                          className={`text-base leading-relaxed ${
                            isLeadSecurity ? 'text-slate-100' : 'text-[#334155]'
                          }`}
                        >
                          {exp.summary}
                        </p>

                        <ul className="mt-5 space-y-2.5">
                          {exp.highlights.map((highlight) => (
                            <li
                              key={highlight}
                              className={`flex items-start gap-3 text-sm leading-relaxed ${
                                isLeadSecurity ? 'text-slate-200' : 'text-[#4A5568]'
                              }`}
                            >
                              <Check
                                className={`mt-0.5 h-4 w-4 shrink-0 ${
                                  isLeadSecurity ? 'text-[#E0B358]' : 'text-[#B68938]'
                                }`}
                                aria-hidden="true"
                              />
                              <span>{highlight}</span>
                            </li>
                          ))}
                        </ul>

                        {index === 0 && isLeadSecurity && (
                          <div className="mt-6 flex items-center gap-3 border-t border-white/15 pt-4 text-xs text-slate-300">
                            <Briefcase className="h-4 w-4 text-[#E0B358]" aria-hidden="true" />
                            <span>
                              Etapa profesional más extensa y reciente antes de pasar a situación de
                              pensionista.
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECCIÓN 3: COMPETENCIAS E IMÁGENES CORPORATIVAS */}
        <section
          id="competencias"
          aria-labelledby="competencias-heading"
          className="border-t border-slate-200 bg-white py-20 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#B68938] uppercase">
                03 · Capacidades consolidadas
              </p>
              <h2
                id="competencias-heading"
                className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1F3A] text-balance sm:text-4xl"
              >
                Competencias clave y{' '}
                <span className="italic font-semibold text-[#334155]">entornos de trabajo</span>
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#4A5568]">
                Habilidades operativas forjadas sobre el terreno, respaldadas por habilitación
                profesional en seguridad privada y amplio conocimiento de Gipuzkoa.
              </p>
            </div>

            {/* Galería corporativa asimétrica con movimiento GSAP */}
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-12">
              <figure className="gsap-parallax-media overflow-hidden rounded-xl border border-slate-200 bg-slate-100 md:col-span-7">
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <SafeImage
                    src={PROFILE_DATA.images.securityControl}
                    alt="Puesto de control de accesos y seguridad corporativa en edificio de oficinas"
                    fallbackTitle="Control de accesos y seguridad"
                    className="h-full w-full object-cover"
                  />
                </div>
                <figcaption className="border-t border-slate-200 bg-white px-5 py-3.5 text-xs text-[#4A5568]">
                  <strong className="font-semibold text-[#0B1F3A]">Seguridad privada:</strong>{' '}
                  vigilante de seguridad titulado durante <span className="italic">13 años</span>.
                </figcaption>
              </figure>

              <figure className="gsap-parallax-media overflow-hidden rounded-xl border border-slate-200 bg-slate-100 md:col-span-5">
                <div className="aspect-[4/3] w-full overflow-hidden md:aspect-auto md:h-[calc(100%-53px)]">
                  <SafeImage
                    src={PROFILE_DATA.images.logistics}
                    alt="Furgoneta de reparto comercial en centro logístico del norte de España"
                    fallbackTitle="Reparto y distribución en Gipuzkoa"
                    className="h-full w-full object-cover"
                  />
                </div>
                <figcaption className="border-t border-slate-200 bg-white px-5 py-3.5 text-xs text-[#4A5568]">
                  <strong className="font-semibold text-[#0B1F3A]">Reparto y distribución:</strong>{' '}
                  repartidor con furgoneta y distribuidor de publicidad en Gipuzkoa.
                </figcaption>
              </figure>
            </div>

            {/* Bloques de competencias */}
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {COMPETENCIES.map((block) => (
                <article
                  key={block.id}
                  className="gsap-reveal flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-6"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#4A5568]">
                      <span className="font-mono font-semibold text-[#B68938] tabular-nums">
                        {block.number}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{block.subtitle}</span>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-bold text-[#0B1F3A]">
                      {block.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#4A5568]">
                      {block.description}
                    </p>
                  </div>

                  <ul className="mt-6 space-y-2 border-t border-slate-200 pt-4">
                    {block.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-center gap-2 text-xs font-medium text-[#1E242B]"
                      >
                        <ArrowUpRight
                          className="h-3.5 w-3.5 shrink-0 text-[#B68938]"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SECCIÓN 4: CONTACTO Y FORMULARIO */}
        <ContactSection />
      </main>

      <footer className="bg-[#071529] py-10 text-slate-300">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <p className="font-display text-base font-bold text-white">
              {PROFILE_DATA.fullName}
            </p>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <MapPin className="h-3.5 w-3.5 text-[#E0B358]" aria-hidden="true" />
              <span>{PROFILE_DATA.region}</span>
              <span aria-hidden="true">·</span>
              <span className="italic">{PROFILE_DATA.currentStatus}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium">
            <a href="#perfil" className="transition-colors hover:text-white">
              Perfil
            </a>
            <a href="#trayectoria" className="transition-colors hover:text-white">
              Trayectoria
            </a>
            <a href="#competencias" className="transition-colors hover:text-white">
              Competencias
            </a>
            <a
              href={`mailto:${PROFILE_DATA.email}`}
              className="text-[#E0B358] transition-colors hover:text-white"
            >
              {PROFILE_DATA.email}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
