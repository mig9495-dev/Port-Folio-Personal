export type ExperienceCategory = 'todas' | 'seguridad' | 'logistica' | 'servicios';

export interface ExperienceItem {
  id: string;
  order: string;
  role: string;
  sector: string;
  category: Exclude<ExperienceCategory, 'todas'>;
  duration: string;
  location: string;
  summary: string;
  highlights: string[];
  emphasisQuote: string;
}

export interface CompetencyBlock {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  points: string[];
}

export const PROFILE_DATA = {
  fullName: 'Miguel Lijo Fernandez',
  shortName: 'Miguel Lijo',
  email: 'mig9495@gmail.com',
  recipientEmail: 'mig9495@gmail.com',
  region: 'Gipuzkoa, País Vasco',
  currentStatus: 'Pensionista · Incapacidad Permanente Absoluta',
  headlineLead: 'Trece años de rigor en',
  headlineItalic: 'seguridad privada,',
  headlineEnd: 'logística y trato directo.',
  intro:
    'Soy Miguel Lijo Fernandez. A lo largo de mi vida laboral he trabajado durante 13 años como vigilante de seguridad titulado, además de haber ejercido como comercial en varias empresas durante varias temporadas, repartidor con furgoneta, distribuidor de publicidad en Gipuzkoa, en limpieza y en tienda de animales. Actualmente soy pensionista en situación de incapacidad permanente absoluta.',
  images: {
    portrait: '/src/assets/images/miguel_portrait_1795683383544.jpg',
    heroArchitecture: '/src/assets/images/hero_security_architecture_1795683384638.jpg',
    logistics: '/src/assets/images/experience_logistics_gipuzkoa_1795683385078.jpg',
    securityControl: '/src/assets/images/experience_security_control_1795683385382.jpg',
  },
  metrics: [
    {value: '13 años', label: 'Vigilante de seguridad titulado'},
    {value: 'Último empleo', label: 'Vigilancia de seguridad titulada'},
    {value: 'Gipuzkoa', label: 'Distribución de publicidad'},
    {value: 'Pensionista', label: 'Incapacidad permanente absoluta'},
  ],
};

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'vigilante-seguridad',
    order: '01.',
    role: 'Vigilante de Seguridad Titulado',
    sector: 'Seguridad Privada',
    category: 'seguridad',
    duration: '13 años · Último trabajo',
    location: 'Seguridad privada',
    summary:
      'Mi último trabajo en activo, desempeñado durante 13 años como vigilante de seguridad titulado, manteniendo la responsabilidad, la atención y la constancia en el puesto.',
    highlights: [
      'Ejercicio continuado durante 13 años con titulación de vigilante de seguridad.',
      'Vigilancia, protección y control propio de la actividad de seguridad privada.',
      'Última etapa laboral antes de pasar a mi situación actual de pensionista.',
    ],
    emphasisQuote: 'Trece años dedicados a la vigilancia de seguridad titulada como último empleo.',
  },
  {
    id: 'repartidor-furgoneta',
    order: '02.',
    role: 'Repartidor con Furgoneta',
    sector: 'Transporte y Reparto',
    category: 'logistica',
    duration: 'Experiencia laboral en reparto',
    location: 'Conducción de furgoneta',
    summary:
      'Trabajo como repartidor con furgoneta, realizando traslados y entregas con puntualidad, organización y cuidado del vehículo y la carga.',
    highlights: [
      'Conducción de furgoneta para tareas de reparto.',
      'Organización de entregas y cumplimiento de rutas asignadas.',
      'Trato directo en la entrega y responsabilidad en el servicio.',
    ],
    emphasisQuote: 'Responsabilidad al volante y constancia en cada jornada de reparto.',
  },
  {
    id: 'distribuidor-publicidad',
    order: '03.',
    role: 'Distribuidor de Publicidad en Gipuzkoa',
    sector: 'Distribución',
    category: 'logistica',
    duration: 'Experiencia laboral en Gipuzkoa',
    location: 'Gipuzkoa',
    summary:
      'Labor como distribuidor de publicidad en Gipuzkoa, llevando a cabo el reparto ordenado por zonas y localidades de la provincia.',
    highlights: [
      'Distribución de material publicitario en el ámbito de Gipuzkoa.',
      'Organización de recorridos por zonas de reparto.',
      'Trabajo constante sobre el terreno con cumplimiento de las rutas.',
    ],
    emphasisQuote: 'Recorrido directo por Gipuzkoa realizando labores de distribución publicitaria.',
  },
  {
    id: 'comercial-empresas',
    order: '04.',
    role: 'Comercial',
    sector: 'Actividad Comercial',
    category: 'servicios',
    duration: 'Varias temporadas en varias empresas',
    location: 'Ámbito comercial',
    summary:
      'Experiencia como comercial desarrollada durante varias temporadas en distintas empresas, orientada al contacto directo con clientes y a la representación de servicios y productos.',
    highlights: [
      'Trabajo como comercial durante varias temporadas en varias empresas.',
      'Trato directo, cercano y formal en la atención y captación de clientes.',
      'Capacidad de adaptación a diferentes equipos y entornos empresariales.',
    ],
    emphasisQuote: 'Trato directo y constancia comercial en distintas empresas y temporadas.',
  },
  {
    id: 'servicios-limpieza',
    order: '05.',
    role: 'Limpieza',
    sector: 'Servicios de Limpieza',
    category: 'servicios',
    duration: 'Experiencia laboral en limpieza',
    location: 'Servicios generales',
    summary:
      'Desempeño en tareas de limpieza, velando por el orden, la higiene y el cuidado adecuado de los espacios asignados.',
    highlights: [
      'Limpieza y mantenimiento diario de espacios asignados.',
      'Atención al orden y a la conservación de las instalaciones.',
      'Trabajo metódico, discreto y constante.',
    ],
    emphasisQuote: 'Cuidado por el orden y la limpieza en cada entorno de trabajo.',
  },
  {
    id: 'tienda-animales',
    order: '06.',
    role: 'Tienda de Animales',
    sector: 'Comercio y Atención al Público',
    category: 'servicios',
    duration: 'Experiencia laboral en comercio',
    location: 'Tienda de animales',
    summary:
      'Trabajo en tienda de animales, combinando la atención directa al público con el cuidado cotidiano propio del establecimiento.',
    highlights: [
      'Atención y trato cercano con las personas clientes de la tienda.',
      'Apoyo en el cuidado diario dentro de la tienda de animales.',
      'Organización general y colaboración en las tareas del comercio.',
    ],
    emphasisQuote: 'Trato directo con el público y dedicación diaria en tienda de animales.',
  },
];

export const COMPETENCIES: CompetencyBlock[] = [
  {
    id: 'seguridad-habilitada',
    number: '01.',
    title: 'Vigilancia de Seguridad',
    subtitle: 'Vigilante titulado · 13 años',
    description:
      'Trece años de experiencia como vigilante de seguridad titulado, siendo mi último trabajo desarrollado de forma continuada.',
    points: [
      'Titulación como vigilante de seguridad',
      '13 años de trayectoria en el sector',
      'Seriedad, atención y responsabilidad',
    ],
  },
  {
    id: 'logistica-territorial',
    number: '02.',
    title: 'Reparto y Distribución',
    subtitle: 'Furgoneta · Gipuzkoa',
    description:
      'Experiencia práctica adquirida tanto como repartidor con furgoneta como en la labor de distribuidor de publicidad en Gipuzkoa.',
    points: [
      'Reparto con furgoneta',
      'Distribución de publicidad en Gipuzkoa',
      'Organización de recorridos y puntualidad',
    ],
  },
  {
    id: 'trato-servicio',
    number: '03.',
    title: 'Comercial, Limpieza y Comercio',
    subtitle: 'Comercial · Limpieza · Tienda de animales',
    description:
      'Experiencia como comercial durante varias temporadas en varias empresas, además de trabajos previos en limpieza y en tienda de animales.',
    points: [
      'Comercial en varias empresas y temporadas',
      'Atención al público en tienda de animales',
      'Trabajos de limpieza y mantenimiento',
    ],
  },
];
