import type { AxisId, BadgeDefinition, LivePrompt } from '../types';

export const AXIS_LABELS: Record<AxisId, string> = {
  identidad: 'Identidad y Símbolos SENA',
  derechos_deberes: 'Derechos y Deberes del Aprendiz',
  faltas_debido_proceso: 'Prohibiciones, Faltas y Debido Proceso',
  etapa_tramites: 'Trámites, Novedades y Etapa Productiva',
};

export const SENA_BADGES: BadgeDefinition[] = [
  {
    id: 'identidad-viva',
    title: 'Identidad Viva',
    description: 'Dominio total de símbolos, valores y enfoque de Formación Profesional Integral.',
    criterion: '100% en Identidad SENA',
  },
  {
    id: 'guardian-deberes',
    title: 'Compromiso y Seguridad',
    description: 'Claridad plena sobre derechos evaluativos, asistencia y uso obligatorio de EPP.',
    criterion: '100% en Derechos y Deberes',
  },
  {
    id: 'debido-proceso',
    title: 'Guardián del Debido Proceso',
    description: 'Distingue con precisión medidas formativas, sanciones y garantías del Comité.',
    criterion: '100% en Faltas y Debido Proceso',
  },
  {
    id: 'ruta-productiva',
    title: 'Proyección Productiva',
    description: 'Domina novedades académicas, prevención de deserción y etapa productiva.',
    criterion: '100% en Trámites y Etapa Productiva',
  },
  {
    id: 'racha-imparable',
    title: 'Racha Imparable',
    description: 'Mantuvo concentración continua respondiendo cinco o más ítems seguidos.',
    criterion: 'Racha mínima de 5 aciertos',
  },
  {
    id: 'excelencia-sena',
    title: 'Excelencia SENA',
    description: 'Alcanzó puntaje perfecto en los cuatro ejes del diagnóstico de inducción.',
    criterion: '12/12 respuestas correctas',
  },
];

export const SENA_INSTITUTIONAL_PROFILE = {
  mission:
    'El SENA está encargado de cumplir la función que corresponde al Estado de invertir en el desarrollo social y técnico de los trabajadores colombianos, ofreciendo y ejecutando la formación profesional integral, para la incorporación y el desarrollo de las personas en actividades productivas que contribuyan al desarrollo social, económico y tecnológico del país.',
  vision:
    'Consolidarse como una entidad referente de formación profesional integral para el trabajo, el emprendimiento y la innovación en todas las regiones de Colombia, conectada con las transiciones tecnológicas y el desarrollo sostenible.',
  pillars: [
    {
      title: 'Gratuidad y Cobertura Nacional',
      detail:
        'Formación pública, gratuita y pertinente en 33 regionales y 117 centros de formación en todo el territorio colombiano.',
    },
    {
      title: 'Aprendizaje por Proyectos',
      detail:
        'Metodología activa donde los aprendices resuelven problemas reales del sector productivo integrando el Ser, el Saber y el Saber Hacer.',
    },
    {
      title: 'Empleabilidad y Emprendimiento',
      detail:
        'Conexión directa con el tejido empresarial mediante etapa productiva, Agencia Pública de Empleo y Fondo Emprender.',
    },
  ],
};

export interface HistoryMilestone {
  year: string;
  title: string;
  detail: string;
}

export const SENA_HISTORY_MILESTONES: HistoryMilestone[] = [
  {
    year: '1957',
    title: 'Fundación mediante Decreto Ley 118',
    detail:
      'El 21 de junio de 1957 nace el Servicio Nacional de Aprendizaje (SENA), impulsado por Rodolfo Martínez Tono con el apoyo conjunto de trabajadores, empresarios y la Organización Internacional del Trabajo (OIT).',
  },
  {
    year: '1958–1970',
    title: 'Expansión en industria, comercio y sector rural',
    detail:
      'Se consolidan las primeras regionales y centros especializados en todo el país, integrando formación técnica para la manufactura, los servicios y la producción agropecuaria.',
  },
  {
    year: '1994',
    title: 'Ley 119 y Formación Profesional Integral',
    detail:
      'Se reestructura la entidad bajo el principio de Formación Profesional Integral gratuita y permanente, articulando dimensiones técnicas, tecnológicas y éticas (Ser, Saber y Saber Hacer).',
  },
  {
    year: 'Hoy',
    title: 'Innovación, emprendimiento y cobertura nacional',
    detail:
      'Con presencia en 33 regionales y 117 centros de formación, impulsa la transición tecnológica, la economía popular, el bilingüismo y el Fondo Emprender en toda Colombia.',
  },
];

export interface ShieldSector {
  id: 'industria' | 'comercio' | 'primario';
  symbol: string;
  sectorName: string;
  meaning: string;
  programsExample: string;
  imageUrl: string;
  imageAlt: string;
}

export const SHIELD_SECTORS: ShieldSector[] = [
  {
    id: 'industria',
    symbol: 'El Piñón',
    sectorName: 'Sector Industria y Construcción',
    meaning:
      'Representa la transformación tecnológica, la manufactura, la infraestructura, la automatización y la ingeniería aplicada al desarrollo productivo del país.',
    programsExample:
      'Mecatrónica, Automatización Industrial, Análisis y Desarrollo de Software, Construcción.',
    imageUrl: '/src/assets/images/sena_sector_industria_1795551821998.jpg',
    imageAlt: 'Aprendices SENA operando maquinaria industrial de precisión en taller',
  },
  {
    id: 'comercio',
    symbol: 'El Caduceo',
    sectorName: 'Sector Comercio y Servicios',
    meaning:
      'Asociado históricamente al intercambio, la administración, el talento humano, la logística, las finanzas y la prestación de servicios con calidad.',
    programsExample:
      'Gestión Administrativa, Contabilidad y Finanzas, Gestión Logística, Servicios Digitales.',
    imageUrl: '/src/assets/images/sena_sector_comercio_1795551823553.jpg',
    imageAlt: 'Aprendices colaborando en proyectos de gestión y servicios digitales',
  },
  {
    id: 'primario',
    symbol: 'Los Granos de Café',
    sectorName: 'Sector Primario y Extractivo',
    meaning:
      'Simboliza la riqueza agrícola, pecuaria, ambiental y agroindustrial de las regiones de Colombia, base de la soberanía alimentaria y la sostenibilidad.',
    programsExample:
      'Agroindustria Alimentaria, Producción Agrícola, Gestión Ambiental, Agroturismo.',
    imageUrl: '/src/assets/images/sena_sector_agro_1795551822606.jpg',
    imageAlt: 'Aprendices examinando cultivos de café y sensores agrícolas en invernadero',
  },
];

export interface AnthemBlock {
  id: string;
  label: string;
  lyrics: string[];
  meaning: string;
}

export const SENA_ANTHEM_BLOCKS: AnthemBlock[] = [
  {
    id: 'coro',
    label: 'Coro Institucional',
    lyrics: [
      'Aprendices del SENA adelante',
      'por Colombia luchad con amor',
      'con el ánimo noble y radiante',
      'transformémosla en un mundo mejor.',
    ],
    meaning:
      'Invoca el compromiso ético y ciudadano del aprendiz: la técnica y el conocimiento tienen sentido cuando transforman la realidad social del país.',
  },
  {
    id: 'estrofa-1',
    label: 'Estrofa I · Dignidad del Trabajo',
    lyrics: [
      'De la patria el futuro destino',
      'en las manos del joven está;',
      'el trabajo es seguro camino',
      'que el progreso a Colombia dará.',
    ],
    meaning:
      'Resalta el trabajo digno y cualificado como motor de movilidad social y progreso colectivo en las regiones.',
  },
  {
    id: 'estrofa-2',
    label: 'Estrofa II · Ciencia, Técnica y Vida',
    lyrics: [
      'En la forja del SENA se forman',
      'hombres libres que anhelan triunfar',
      'con la ciencia y la técnica unidas',
      'nuevos rumbos de paz trazarán.',
    ],
    meaning:
      'Une el pensamiento científico y el saber hacer técnico con la construcción de ciudadanía y convivencia pacífica.',
  },
  {
    id: 'estrofa-3',
    label: 'Estrofa III · Triunfo de la Verdad',
    lyrics: [
      'Hoy la patria nos grita sentida:',
      '¡Aprendices del SENA triunfad!',
      'Solo así lograréis en la vida',
      'más justicia, mayor libertad.',
    ],
    meaning:
      'Conecta el éxito académico y laboral de cada aprendiz con valores democráticos: justicia social y libertad.',
  },
];

export interface InstitutionalValue {
  name: string;
  definition: string;
  inAction: string;
}

export const SENA_VALUES: InstitutionalValue[] = [
  {
    name: 'Honestidad',
    definition: 'Actuar siempre con fundamento en la verdad, cumpliendo los deberes con transparencia.',
    inAction: 'Entregar evidencias de autoría propia en Zajuna y respetar la propiedad intelectual.',
  },
  {
    name: 'Respeto',
    definition: 'Reconocer, valorar y tratar de manera digna a todas las personas y sus opiniones.',
    inAction: 'Cuidar el trato en el ambiente de formación, talleres y canales digitales de la ficha.',
  },
  {
    name: 'Compromiso',
    definition: 'Asumir con responsabilidad el rol como aprendiz y el impacto de la formación en el país.',
    inAction: 'Asistir puntualmente, cumplir acuerdos de equipo y aprovechar los recursos públicos.',
  },
  {
    name: 'Diligencia',
    definition: 'Cumplir los deberes y procesos formativos con atención, prontitud y rigor.',
    inAction: 'Reportar inasistencias con soporte en los plazos establecidos y llevar bitácoras al día.',
  },
  {
    name: 'Justicia',
    definition: 'Actuar con imparcialidad garantizando los derechos de las personas con equidad.',
    inAction: 'Respetar el debido proceso y escuchar todas las partes en un conflicto de convivencia.',
  },
  {
    name: 'Solidaridad',
    definition: 'Brindar apoyo oportuno a compañeros y comunidad frente a dificultades o retos comunes.',
    inAction: 'Acompañar el aprendizaje colaborativo y cuidar la seguridad colectiva en el taller.',
  },
  {
    name: 'Lealtad',
    definition: 'Fidelidad con los principios institucionales y defensa del bien público que representa el SENA.',
    inAction: 'Proteger las instalaciones, equipos y el buen nombre de la institución dentro y fuera del centro.',
  },
];

export interface RegulationSection {
  id: AxisId;
  title: string;
  chapterRef: string;
  summary: string;
  keyPoints: { title: string; detail: string }[];
}

export const REGULATION_GUIDE: RegulationSection[] = [
  {
    id: 'identidad',
    title: 'Principios de Formación e Identidad',
    chapterRef: 'Acuerdo 009 de 2024 · Principios Generales',
    summary:
      'El Reglamento del Aprendiz regula la convivencia, los derechos, deberes y procesos formativos bajo el principio de Formación Profesional Integral (Ser, Saber y Saber Hacer).',
    keyPoints: [
      {
        title: 'Alcance Universal',
        detail:
          'Aplica a todos los aprendices matriculados en formación titulada o complementaria, en modalidad presencial, virtual o a distancia.',
      },
      {
        title: 'Enfoque Formativo antes que Punitivo',
        detail:
          'Las acciones buscan corregir conductas y fortalecer el proyecto de vida del aprendiz respetando siempre el debido proceso.',
      },
      {
        title: 'Uso Adecuado de Símbolos e Identificación',
        detail:
          'El carné institucional y el uniforme o indumentaria de seguridad identifican al aprendiz y protegen su integridad física en los ambientes.',
      },
    ],
  },
  {
    id: 'derechos_deberes',
    title: 'Derechos y Deberes del Aprendiz',
    chapterRef: 'Acuerdo 009 de 2024 · Capítulos II y III',
    summary:
      'Cada derecho garantizado por el SENA conlleva deberes de corresponsabilidad académica, ética y de cuidado del patrimonio público.',
    keyPoints: [
      {
        title: 'Derecho a Evaluación Objetiva y Oportuna',
        detail:
          'Recibir formación integral gratuita, conocer previamente criterios de evaluación, recibir retroalimentación en los plazos y solicitar revisión de juicios evaluativos.',
      },
      {
        title: 'Derecho al Bienestar y Seguridad',
        detail:
          'Acceder a programas de Bienestar al Aprendiz, ambientes seguros, orientación y apoyo socioeconómico según convocatoria vigente.',
      },
      {
        title: 'Deber de Asistencia y Justificación',
        detail:
          'Asistir con puntualidad a las sesiones programadas y presentar justificación o excusa válida dentro de los 3 días hábiles siguientes a la ausencia.',
      },
      {
        title: 'Deber de Cuidado de Bienes y Uso de EPP',
        detail:
          'Proteger equipos, herramientas y plataformas tecnológicas, y portar obligatoriamente los Elementos de Protección Personal requeridos en talleres o laboratorios.',
      },
    ],
  },
  {
    id: 'faltas_debido_proceso',
    title: 'Prohibiciones, Faltas y Debido Proceso',
    chapterRef: 'Acuerdo 009 de 2024 · Capítulos IV, V y VI',
    summary:
      'Cuando se presenta un incumplimiento académico o disciplinario, el reglamento distingue entre medidas formativas, sanciones y garantías del debido proceso.',
    keyPoints: [
      {
        title: 'Prohibiciones Críticas',
        detail:
          'Plagio o fraude en evidencias, suplantación de identidad, ingreso o consumo de alcohol/sustancias psicoactivas, porte de armas, daño intencional y cualquier forma de acoso o agresión.',
      },
      {
        title: 'Faltas Académicas vs. Disciplinarias',
        detail:
          'Las académicas se relacionan con el logro de resultados de aprendizaje; las disciplinarias con el comportamiento, la convivencia y el respeto al reglamento. Pueden calificarse como leves, graves o gravísimas.',
      },
      {
        title: 'Medidas Formativas (No son sanciones)',
        detail:
          'Llamado de atención verbal y Plan de Mejoramiento (académico o disciplinario) concertado para superar dificultades antes de escalar a sanción.',
      },
      {
        title: 'Sanciones y Comité de Evaluación',
        detail:
          'Llamado de atención escrito, Condicionamiento de matrícula o Cancelación de matrícula. Toda sanción requiere análisis del Comité de Evaluación y Seguimiento, derecho a descargos y recurso de reposición.',
      },
    ],
  },
  {
    id: 'etapa_tramites',
    title: 'Novedades, Trámites y Etapa Productiva',
    chapterRef: 'Acuerdo 009 de 2024 · Capítulos VII, VIII y IX',
    summary:
      'El aprendiz dispone de rutas formales para gestionar situaciones personales sin perder su proceso, así como múltiples alternativas para certificar su etapa productiva.',
    keyPoints: [
      {
        title: 'Novedades Académicas Formales',
        detail:
          'Traslado de centro o jornada, Aplazamiento (por incapacidad médica, licencia, calamidad o servicio militar), Reingreso y Retiro voluntario registrado oficialmente en el sistema de gestión.',
      },
      {
        title: 'Deserción (Inasistencia Injustificada)',
        detail:
          'Se configura tras 3 días consecutivos de inasistencia injustificada (o incumplimiento reiterado sin respuesta en formación virtual), previo requerimiento formal al aprendiz para que justifique en 5 días hábiles.',
      },
      {
        title: 'Alternativas de Etapa Productiva',
        detail:
          'Contrato de aprendizaje, vinculación laboral o contractual, participación en proyecto productivo, apoyo a unidad productiva familiar, pasantía o monitoría.',
      },
      {
        title: 'Seguimiento Obligatorio',
        detail:
          'Registro oportuno de bitácoras quincenales y evaluación concertada entre el instructor de seguimiento, el ente coformador y el aprendiz.',
      },
    ],
  },
];

export type FaultNatureId =
  | 'academica'
  | 'disciplinaria'
  | 'academica_disciplinaria'
  | 'no_aplica';

export type FaultClassificationId = 'leve' | 'grave' | 'gravisima' | 'no_aplica';

export const FAULT_NATURE_OPTIONS: { id: FaultNatureId; label: string }[] = [
  { id: 'academica', label: 'Académica' },
  { id: 'disciplinaria', label: 'Disciplinaria' },
  { id: 'academica_disciplinaria', label: 'Académica y Disciplinaria' },
  { id: 'no_aplica', label: 'No es falta · Derecho o Trámite' },
];

export const FAULT_CLASSIFICATION_OPTIONS: { id: FaultClassificationId; label: string }[] = [
  { id: 'leve', label: 'Leve' },
  { id: 'grave', label: 'Grave' },
  { id: 'gravisima', label: 'Gravísima' },
  { id: 'no_aplica', label: 'No aplica · Preventiva o Trámite' },
];

export interface CaseScenario {
  id: string;
  axisId: AxisId;
  title: string;
  environment: string;
  situation: string;
  question: string;
  expectedNature: FaultNatureId;
  natureFeedback: string;
  expectedClassification: FaultClassificationId;
  classificationFeedback: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    feedback: string;
  }[];
  normativeTag: string;
}

export const CASE_SCENARIOS: CaseScenario[] = [
  {
    id: 'caso-plagio-zajuna',
    axisId: 'faltas_debido_proceso',
    title: 'Evidencia idéntica en plataforma LMS',
    environment: 'Ambiente de Software · Entrega virtual en Zajuna',
    situation:
      'Durante la revisión de un taller de bases de datos, el instructor detecta que dos aprendices subieron exactamente el mismo archivo con diferente portada, sin citación ni trabajo colaborativo autorizado.',
    question: '¿Cómo clasifica el Reglamento del Aprendiz esta conducta y cuál es la ruta correcta?',
    expectedNature: 'academica_disciplinaria',
    natureFeedback:
      'El plagio o fraude en una evidencia afecta tanto el logro del resultado de aprendizaje (aspecto académico) como la honestidad y las prohibiciones reglamentarias (aspecto disciplinario), conforme a los Artículos 9° y 41° del Acuerdo 009 de 2024.',
    expectedClassification: 'grave',
    classificationFeedback:
      'De acuerdo con los Artículos 42°, 43° y 44° del Acuerdo 009 de 2024, al existir intencionalidad (dolo, Art. 39°) y alteración directa de la validez evaluativa, la falta suele calificarse como Grave (o Gravísima en caso de reincidencia).',
    options: [
      {
        id: 'a',
        label:
          'El instructor anula la calificación en plataforma, concerta un Plan de Mejoramiento Académico como única vía definitiva y archiva el evento sin reportar novedad disciplinaria ante Coordinación.',
        isCorrect: false,
        feedback:
          'Incorrecto. Conforme al Artículo 9° (Prohibiciones) y al Artículo 41° del Acuerdo 009 de 2024, el plagio o fraude en evidencias no es una simple dificultad de aprendizaje; trasciende al ámbito disciplinario y exige documentación formal conforme a los criterios de calificación del Artículo 44°.',
      },
      {
        id: 'b',
        label:
          'Se documenta la presunta falta académica y disciplinaria por fraude en evidencias, se presenta informe motivado al Comité de Evaluación y Seguimiento para escuchar descargos y definir medida o recomendación sancionatoria.',
        isCorrect: true,
        feedback:
          'Según los Artículos 9°, 39°, 41°, 48° y 51° del Acuerdo 009 de 2024, cometer fraude o plagio en evidencias constituye una prohibición y falta de doble connotación (académica y disciplinaria). El instructor debe documentar el hallazgo y elevar informe al Comité de Evaluación y Seguimiento para garantizar el debido proceso, los descargos y la valoración proporcional (Arts. 43°–47°).',
      },
      {
        id: 'c',
        label:
          'Al verificarse copia literal en el LMS, la Coordinación Académica expide directamente resolución de Cancelación de Matrícula y notifica al aprendiz para que interponga apelación ante el instructor.',
        isCorrect: false,
        feedback:
          'Incorrecto. De acuerdo con los Artículos 48°, 49° y 51° del Acuerdo 009 de 2024, la Coordinación Académica no expide resoluciones de cancelación ni el instructor resuelve recursos; el Comité evalúa y recomienda, y únicamente la Subdirección de Centro profiere el acto administrativo sujeto a reposición.',
      },
    ],
    normativeTag: 'Acuerdo 009 de 2024 · Arts. 9°, 39°, 41°, 48°–51°',
  },
  {
    id: 'caso-epp-taller',
    axisId: 'derechos_deberes',
    title: 'Ingreso a taller técnico sin EPP',
    environment: 'Taller de Mecánica Industrial · Práctica presencial',
    situation:
      'Un aprendiz llega puntual a la práctica de torno y soldadura, pero olvidó sus gafas de seguridad y botas dieléctricas. Insiste en trabajar porque no quiere perder la calificación del día.',
    question: '¿Qué establece el Reglamento frente a la seguridad en ambientes de formación?',
    expectedNature: 'disciplinaria',
    natureFeedback:
      'Se relaciona con el cumplimiento de normas comportamentales, deberes de autocuidado y porte obligatorio de EPP dentro del ambiente práctico (Artículos 8° y 41°, Acuerdo 009 de 2024).',
    expectedClassification: 'leve',
    classificationFeedback:
      'Tratándose de un olvido puntual (culpa, Art. 39°) sin daño ocasionado ni desacato reiterado, se valora inicialmente como Leve y se previene mediante restricción segura de ingreso y medida formativa (Arts. 43°–46°).',
    options: [
      {
        id: 'a',
        label:
          'Se autoriza su ingreso condicionado al área de máquinas si suscribe un acta de asunción voluntaria del riesgo avalada por el vocero de ficha, comprometiéndose a traer los EPP en la siguiente sesión.',
        isCorrect: false,
        feedback:
          'Incorrecto. Los deberes de seguridad y prevención del Artículo 8° y el derecho a ambientes seguros del Artículo 5° del Acuerdo 009 de 2024 son de orden institucional obligatorio y no pueden derogarse mediante actas privadas de exoneración ni con aval del vocero.',
      },
      {
        id: 'b',
        label:
          'Se impide su ingreso al taller y se remite de manera inmediata al Comité de Evaluación y Seguimiento solicitando Condicionamiento de Matrícula por inobservancia de normas de seguridad industrial.',
        isCorrect: false,
        feedback:
          'Incorrecto. Conforme a los Artículos 44°, 45° y 46° del Acuerdo 009 de 2024, ante un primer olvido sin daño ni desacato reiterado rige la proporcionalidad: primero se protege la integridad física restringiendo la práctica riesgosa y se aplica una medida formativa pedagógica, no una sanción directa.',
      },
      {
        id: 'c',
        label:
          'Se restringe su ingreso a la zona de riesgo por incumplir el deber de portar EPP, se orienta con medida formativa preventiva y se concierta la estrategia de recuperación de la evidencia práctica.',
        isCorrect: true,
        feedback:
          'De conformidad con el Artículo 8° (Deberes del aprendiz SENA) y el Artículo 5° (ambientes seguros) del Acuerdo 009 de 2024, portar los Elementos de Protección Personal (EPP) es obligatorio y no admite excepciones de riesgo. El instructor debe impedir la operación sin EPP y aplicar una medida formativa preventiva (Arts. 45°–46°) permitiendo recuperar la competencia en condiciones seguras.',
      },
    ],
    normativeTag: 'Acuerdo 009 de 2024 · Arts. 5°, 8°, 45° y 46°',
  },
  {
    id: 'caso-inasistencia-calamidad',
    axisId: 'etapa_tramites',
    title: 'Ausencia por urgencia familiar durante 4 días',
    environment: 'Formación Titulada · Ficha presencial diurna',
    situation:
      'Laura faltó cuatro días seguidos debido a la hospitalización urgente de su madre en otro municipio. No avisó el primer día por la emergencia, pero ya regresó con constancia hospitalaria.',
    question: '¿Cuál es el trámite reglamentario correcto para evitar el reporte de deserción?',
    expectedNature: 'no_aplica',
    natureFeedback:
      'Al existir fuerza mayor o calamidad doméstica comprobada mediante constancia hospitalaria, la situación corresponde a un trámite de justificación o novedad académica, no a una falta sancionable (Arts. 8°, 16° y 29°–31°).',
    expectedClassification: 'no_aplica',
    classificationFeedback:
      'No se califica como falta disciplinaria ni configura deserción mientras se presenten oportunamente los soportes al instructor o al responder el requerimiento formal (Arts. 30°, 31° y 39°).',
    options: [
      {
        id: 'a',
        label:
          'Al superar tres días continuos de inasistencia sin aviso previo en la jornada inicial, la plataforma consolida automáticamente la deserción y solo procede solicitar un reingreso extraordinario en el siguiente periodo.',
        isCorrect: false,
        feedback:
          'Incorrecto. Aunque el Artículo 30° del Acuerdo 009 de 2024 señala 3 días continuos sin justificación como causal de deserción, el Artículo 31° y el Artículo 39° exigen requerimiento formal previo con plazo para presentar soportes antes de declarar deserción.',
      },
      {
        id: 'b',
        label:
          'Radicar oportunamente el soporte hospitalario ante el instructor y Coordinación Académica (o dentro de los 5 días hábiles del requerimiento formal) y valorar solicitud de aplazamiento si requiere continuar ausente.',
        isCorrect: true,
        feedback:
          'Conforme al Artículo 8° (deber de informar y justificar inasistencias) y los Artículos 29°, 30° y 31° del Acuerdo 009 de 2024, la fuerza mayor o calamidad doméstica comprobada desvirtúa la deserción cuando se aportan soportes oportunamente ante el instructor o dentro de los 5 días hábiles siguientes al requerimiento formal. Si la situación persiste, el Artículo 16° habilita tramitar el aplazamiento.',
      },
      {
        id: 'c',
        label:
          'El instructor valida la ausencia con la sola exhibición verbal de la constancia en el ambiente y exonera las evidencias del corte, sin necesidad de registrar soporte ni novedad ante Coordinación.',
        isCorrect: false,
        feedback:
          'Incorrecto. Según los Artículos 8°, 29° y 36° del Acuerdo 009 de 2024, las justificaciones y novedades académicas deben quedar soportadas documentalmente en los canales institucionales y las competencias pendientes deben evaluarse mediante evidencias concertadas.',
      },
    ],
    normativeTag: 'Acuerdo 009 de 2024 · Arts. 8°, 16°, 29°–31°',
  },
  {
    id: 'caso-revision-evaluacion',
    axisId: 'derechos_deberes',
    title: 'Desacuerdo con un juicio evaluativo',
    environment: 'Evaluación de Competencias · Etapa Lectiva',
    situation:
      'Camila entregó una evidencia cumpliendo la lista de chequeo, pero recibió juicio "No Aprobado" sin observaciones claras. Desea solicitar revisión de su resultado.',
    question: '¿Qué derecho le asiste y cuál es el conducto regular apropiado?',
    expectedNature: 'no_aplica',
    natureFeedback:
      'No existe falta alguna: la aprendiz ejerce su derecho fundamental a recibir retroalimentación objetiva y solicitar revisión escrita de un juicio evaluativo (Artículos 5°, 34° y 38°, Acuerdo 009 de 2024).',
    expectedClassification: 'no_aplica',
    classificationFeedback:
      'No aplica clasificación de falta; corresponde activar la garantía académica de revisión evaluativa siguiendo el conducto regular ante el instructor y la Coordinación Académica (Art. 38°).',
    options: [
      {
        id: 'a',
        label:
          'Solicitar por escrito al instructor la retroalimentación y revisión motivada frente a los criterios de evaluación y, de persistir el desacuerdo, escalar la solicitud ante la Coordinación Académica según conducto regular.',
        isCorrect: true,
        feedback:
          'El Artículo 5° (Derechos del aprendiz) y los Artículos 34°, 35°, 36° y 38° del Acuerdo 009 de 2024 garantizan evaluación objetiva, retroalimentación oportuna sobre los juicios (Aprobado / No Aprobado) y el derecho a solicitar por escrito la revisión de la evaluación ante el instructor y, en segunda instancia académica, ante la Coordinación Académica.',
      },
      {
        id: 'b',
        label:
          'Solicitar sesión extraordinaria del Comité de Evaluación y Seguimiento para que este cuerpo colegiado revoque de oficio el juicio evaluativo en plataforma y asigne un nuevo instructor a la ficha.',
        isCorrect: false,
        feedback:
          'Incorrecto. De acuerdo con los Artículos 38° y 48° del Acuerdo 009 de 2024, la inconformidad frente a un juicio evaluativo se tramita por vía de revisión académica ante el instructor y la Coordinación Académica, no mediante proceso disciplinario en el Comité.',
      },
      {
        id: 'c',
        label:
          'Esperar al cierre del trimestre académico para interponer recurso de reposición ante la Subdirección de Centro bajo las normas del CPACA contra el juicio "No Aprobado" publicado.',
        isCorrect: false,
        feedback:
          'Incorrecto. Según los Artículos 38° y 51° del Acuerdo 009 de 2024, el recurso de reposición ante Subdirección procede contra actos administrativos sancionatorios o de deserción, mientras que la revisión de juicios evaluativos cuenta con trámite académico escrito oportuno ante instructor y Coordinación.',
      },
    ],
    normativeTag: 'Acuerdo 009 de 2024 · Arts. 5°, 34°–36° y 38°',
  },
  {
    id: 'caso-medida-vs-sancion',
    axisId: 'faltas_debido_proceso',
    title: 'Diferencia entre Plan de Mejoramiento y Condicionamiento',
    environment: 'Seguimiento Académico · Cierre de Fase de Proyecto',
    situation:
      'Un aprendiz acumula tres resultados de aprendizaje pendientes al cierre del trimestre por dificultades de organización personal, aunque mantiene buena convivencia.',
    question: '¿Qué acción pedagógica corresponde aplicar primero según el Reglamento?',
    expectedNature: 'academica',
    natureFeedback:
      'El rezago en resultados de aprendizaje sin conflicto convivencial constituye una situación de naturaleza estrictamente Académica (Artículo 41°, Acuerdo 009 de 2024).',
    expectedClassification: 'leve',
    classificationFeedback:
      'Al no existir fraude ni incumplimiento de un plan de mejoramiento previo (Arts. 37°, 44°–46°), corresponde atenderla primero como dificultad Leve mediante medida formativa pedagógica antes de considerar sanciones.',
    options: [
      {
        id: 'a',
        label:
          'Elevar informe al Comité de Evaluación y Seguimiento para aplicar un Llamado de Atención Escrito como medida formativa inicial antes de habilitar entregas extemporáneas de evidencias.',
        isCorrect: false,
        feedback:
          'Incorrecto. Según el Artículo 47° del Acuerdo 009 de 2024, el Llamado de Atención Escrito es una sanción disciplinaria/académica con registro en hoja de vida, no una medida formativa pedagógica inicial.',
      },
      {
        id: 'b',
        label:
          'Solicitar ante la Subdirección de Centro el Condicionamiento de Matrícula preventivo durante el siguiente trimestre mientras el aprendiz demuestra cumplimiento progresivo de sus competencias.',
        isCorrect: false,
        feedback:
          'Incorrecto. Conforme a los Artículos 47°, 48° y 49° del Acuerdo 009 de 2024, el Condicionamiento de Matrícula es una sanción que exige acto administrativo motivado de Subdirección tras recomendación del Comité y no sustituye las medidas formativas previas.',
      },
      {
        id: 'c',
        label:
          'Concertar formalmente un Plan de Mejoramiento Académico como medida formativa pedagógica, estableciendo actividades de aprendizaje, fechas de entrega y seguimiento del instructor sin carácter sancionatorio.',
        isCorrect: true,
        feedback:
          'Conforme a los Artículos 37°, 45° y 46° del Acuerdo 009 de 2024, el Plan de Mejoramiento Académico es una medida formativa de naturaleza pedagógica (no sancionatoria) orientada a que el aprendiz alcance los resultados de aprendizaje pendientes mediante acuerdos claros de evidencias, plazos y acompañamiento docente.',
      },
    ],
    normativeTag: 'Acuerdo 009 de 2024 · Arts. 37°, 45°, 46° y 47°',
  },
  {
    id: 'caso-etapa-productiva',
    axisId: 'etapa_tramites',
    title: 'Alternativa válida para Etapa Productiva',
    environment: 'Transición a Etapa Productiva · Ficha de Tecnología',
    situation:
      'Andrés trabaja formalmente en el área contable de una pyme mediante contrato laboral directo y está por iniciar su etapa productiva como tecnólogo en Contabilidad y Finanzas.',
    question: '¿Debe renunciar a su empleo para firmar obligatoriamente contrato de aprendizaje?',
    expectedNature: 'no_aplica',
    natureFeedback:
      'No constituye falta: se trata de un trámite de selección, aval y registro de alternativa válida de Etapa Productiva regulado por los Artículos 12° y 13° del Acuerdo 009 de 2024.',
    expectedClassification: 'no_aplica',
    classificationFeedback:
      'No aplica calificación de falta mientras el aprendiz gestione el aval previo ante la Coordinación Académica y registre oportunamente sus bitácoras dentro de los plazos (Arts. 13° y 30°).',
    options: [
      {
        id: 'a',
        label:
          'Sí; debe desvincularse laboralmente para celebrar contrato de aprendizaje SENA, salvo que solicite traslado a un programa de formación complementaria o acredite unidad productiva campesina.',
        isCorrect: false,
        feedback:
          'Incorrecto. El Artículo 12° del Acuerdo 009 de 2024 reconoce expresamente múltiples alternativas válidas de etapa productiva para formación titulada, entre ellas la vinculación laboral o contractual directa afín al programa.',
      },
      {
        id: 'b',
        label:
          'No; puede postular la alternativa de vinculación laboral o contractual solicitando aval previo de la Coordinación Académica, acreditando relación funcional con el programa y cumpliendo bitácoras de seguimiento.',
        isCorrect: true,
        feedback:
          'Según los Artículos 12° y 13° del Acuerdo 009 de 2024, el vínculo laboral o contractual cuyas funciones correspondan al perfil de competencias del programa es una alternativa oficial de etapa productiva. Requiere aval previo de la Coordinación Académica, registro oportuno en el sistema institucional y entrega periódica de bitácoras de seguimiento.',
      },
      {
        id: 'c',
        label:
          'No requiere autorización previa; puede continuar en su empleo durante seis meses y radicar únicamente la certificación de funciones y las bitácoras consolidadas al solicitar paz y salvo de certificación.',
        isCorrect: false,
        feedback:
          'Incorrecto. Conforme a los Artículos 13° y 30° del Acuerdo 009 de 2024, la alternativa de etapa productiva debe registrarse y avalarse previamente dentro de los términos reglamentarios; omitir la planeación y registro inicial puede configurar causal de deserción.',
      },
    ],
    normativeTag: 'Acuerdo 009 de 2024 · Arts. 12°, 13° y 30°',
  },
  {
    id: 'caso-vocero-participacion',
    axisId: 'derechos_deberes',
    title: 'Vocería de ficha y representación democrática',
    environment: 'Formación Titulada · Seguimiento y Bienestar al Aprendiz',
    situation:
      'En una ficha de Mecatrónica surgieron inconvenientes con el horario de acceso a un laboratorio especializado. Algunos aprendices proponen suspender actividades por su cuenta y otros plantean canalizarlo mediante un vocero elegido por el grupo.',
    question: '¿Cómo respalda el Acuerdo 009 de 2024 la participación y vocería de los aprendices?',
    expectedNature: 'no_aplica',
    natureFeedback:
      'La elección de vocero y la gestión propositiva por conducto regular corresponden al ejercicio legítimo de los derechos de participación y representatividad (Artículos 5° y 7°, Acuerdo 009 de 2024).',
    expectedClassification: 'no_aplica',
    classificationFeedback:
      'No configura falta cuando se canaliza mediante vocería y diálogo respetuoso; solo sería falta si el grupo decidiera unilateralmente interrumpir o sabotear actividades formativas (Arts. 7°–9°).',
    options: [
      {
        id: 'a',
        label:
          'Los aprendices ejercen su derecho de representatividad eligiendo democráticamente un vocero de ficha para canalizar solicitudes propositivas ante instructores, Bienestar al Aprendiz y Coordinación Académica por conducto regular.',
        isCorrect: true,
        feedback:
          'El Artículo 5° (Derechos del aprendiz) garantiza la participación activa y democrática, y el Artículo 7° (Representatividad de los aprendices) del Acuerdo 009 de 2024 regula la elección, calidades y funciones de los voceros de ficha y representantes de centro como canales institucionales legítimos de diálogo, seguimiento y mejora ante las instancias académicas.',
      },
      {
        id: 'b',
        label:
          'Únicamente el representante general del Centro de Formación posee competencia para tramitar requerimientos de horarios ante Coordinación; el vocero de ficha se limita a actividades recreativas de Bienestar.',
        isCorrect: false,
        feedback:
          'Incorrecto. Los Artículos 5° y 7° del Acuerdo 009 de 2024 reconocen funciones concretas al vocero de ficha dentro de la gestión académica, convivencial y de bienestar de su grupo, articulado con el representante de centro.',
      },
      {
        id: 'c',
        label:
          'El vocero elegido por mayoría absoluta adquiere facultad administrativa para suspender temporalmente la ejecución de sesiones prácticas y suscribir actas vinculantes de modificación de horarios.',
        isCorrect: false,
        feedback:
          'Incorrecto. De conformidad con los Artículos 7° y 8° del Acuerdo 009 de 2024, el vocero cumple un rol de liderazgo, interlocución y mediación respetuosa, sin atribuciones para suspender actividades ni sustituir decisiones de Coordinación Académica.',
      },
    ],
    normativeTag: 'Acuerdo 009 de 2024 · Arts. 5°, 7° y 8°',
  },
  {
    id: 'caso-sustancias-recurso',
    axisId: 'faltas_debido_proceso',
    title: 'Prohibición en sede y derecho al recurso de reposición',
    environment: 'Centro de Formación · Actuación de Subdirección y Comité',
    situation:
      'Un aprendiz es reportado por ingresar bebidas alcohólicas al centro de formación. Tras escuchar sus descargos en el Comité de Evaluación y Seguimiento, la Subdirección de Centro expide acto administrativo de sanción, pero el aprendiz considera que no se valoró una prueba presentada.',
    question: '¿Qué establece el Reglamento frente a esta conducta y los recursos procedentes?',
    expectedNature: 'disciplinaria',
    natureFeedback:
      'Ingresar alcohol o sustancias psicoactivas al centro vulnera directamente las prohibiciones convivenciales y comportamentales del Artículo 9° y configura falta Disciplinaria según el Artículo 41° del Acuerdo 009 de 2024.',
    expectedClassification: 'gravisima',
    classificationFeedback:
      'Por atentar contra la seguridad, la salud colectiva y prohibiciones expresas en sede institucional (Artículos 9°, 43° y 44°), la falta es valorada como Grave o Gravísima por el Comité para posible sanción de Subdirección (Arts. 47°–51°).',
    options: [
      {
        id: 'a',
        label:
          'Contra el acto sancionatorio expedido por la Subdirección de Centro procede únicamente solicitud de nulidad ante el Comité de Evaluación y Seguimiento o recurso de apelación ante la Coordinación Académica.',
        isCorrect: false,
        feedback:
          'Incorrecto. Conforme al Artículo 51° del Acuerdo 009 de 2024, el Comité emite recomendaciones y no resuelve nulidades sobre actos de Subdirección, ni la Coordinación Académica funge como superior jerárquico del Subdirector.',
      },
      {
        id: 'b',
        label:
          'Al vulnerarse una prohibición expresa dentro de la sede institucional y haberse surtido sesión previa del Comité, el acto administrativo sancionatorio queda en firme de inmediato sin admitir recursos administrativos.',
        isCorrect: false,
        feedback:
          'Incorrecto. El Artículo 39° (debido proceso y derecho de defensa) y el Artículo 51° del Acuerdo 009 de 2024 garantizan expresamente el derecho a controvertir la decisión sancionatoria mediante recurso de reposición.',
      },
      {
        id: 'c',
        label:
          'La conducta vulnera prohibiciones disciplinarias en instalaciones SENA; previa recomendación del Comité, la Subdirección expide acto administrativo motivado contra el cual procede recurso de reposición conforme al CPACA.',
        isCorrect: true,
        feedback:
          'El Artículo 9° del Acuerdo 009 de 2024 prohíbe ingresar o consumir bebidas alcohólicas o sustancias psicoactivas en instalaciones institucionales. Conforme a los Artículos 39°, 48°, 49° y 51°, la Subdirección de Centro decide mediante acto administrativo motivado previa recomendación del Comité de Evaluación y Seguimiento, y contra dicho acto procede el recurso de reposición en los términos de la Ley 1437 de 2011 (CPACA).',
      },
    ],
    normativeTag: 'Acuerdo 009 de 2024 · Arts. 9°, 39°, 48°, 49° y 51°',
  },
  {
    id: 'caso-retiro-voluntario-vs-abandono',
    axisId: 'etapa_tramites',
    title: 'Retiro voluntario o aplazamiento vs. deserción en etapa productiva',
    environment: 'Cierre de Etapa Lectiva · Gestión de Novedades',
    situation:
      'Mateo aprobó toda su etapa lectiva, pero debe viajar fuera del país durante diez meses por una situación familiar urgente. Piensa dejar de asistir y no hacer ningún trámite porque "ya terminó las clases en el centro".',
    question: '¿Qué consecuencia reglamentaria tendría no tramitar novedad antes de viajar?',
    expectedNature: 'academica_disciplinaria',
    natureFeedback:
      'Aunque el viaje justificado debería tramitarse como novedad (Art. 16°), omitir el registro y abandonar la etapa productiva incumple deberes formativos y administrativos hasta la certificación (Arts. 2°, 8° y 30°).',
    expectedClassification: 'grave',
    classificationFeedback:
      'La omisión sin trámite produce impacto alto sobre la permanencia: el Artículo 30° y el Artículo 31° configuran deserción en etapa productiva con cancelación de matrícula e inhabilidad de 6 meses para formación titulada.',
    options: [
      {
        id: 'a',
        label:
          'Al omitir el trámite e incumplir el inicio de etapa productiva en término, incurre en deserción con cancelación de matrícula e inhabilidad de 6 meses; debe radicar formalmente Aplazamiento o Retiro Voluntario.',
        isCorrect: true,
        feedback:
          'De acuerdo con los Artículos 2° y 16° del Acuerdo 009 de 2024, la condición de aprendiz y sus obligaciones se extienden hasta la certificación, por lo que debe radicar formalmente Aplazamiento (para conservar su vínculo y pedir reintegro posterior) o Retiro Voluntario justificado. De lo contrario, los Artículos 30° y 31° configuran deserción en etapa productiva, generando cancelación de matrícula e inhabilidad de 6 meses para nuevos programas titulados.',
      },
      {
        id: 'b',
        label:
          'Al haber aprobado la totalidad de los resultados de aprendizaje de la etapa lectiva, su estado queda en pausa administrativa sin sanción ni deserción hasta que solicite reintegro para ejecutar la etapa productiva.',
        isCorrect: false,
        feedback:
          'Incorrecto. Conforme al Artículo 2° (alcance hasta certificación) y al Artículo 30° del Acuerdo 009 de 2024, la etapa productiva hace parte obligatoria del proceso formativo y no iniciarla o registrarla dentro del plazo genera deserción.',
      },
      {
        id: 'c',
        label:
          'Se activa automáticamente un aplazamiento oficioso por ausencia prolongada que resguarda su cupo por un año, siempre que remita copia digital del tiquete aéreo al correo del instructor de seguimiento.',
        isCorrect: false,
        feedback:
          'Incorrecto. Según los Artículos 16° y 29° del Acuerdo 009 de 2024, el aplazamiento nunca opera de oficio ni con un correo informal; requiere solicitud formal radicada en el sistema de gestión académica con soportes y aprobación competente.',
      },
    ],
    normativeTag: 'Acuerdo 009 de 2024 · Arts. 2°, 16°, 30° y 31°',
  },
];

export interface AssessmentQuestion {
  id: string;
  axisId: AxisId;
  topicLabel: string;
  prompt: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation: string;
  pedagogicalTip: string;
}

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  // Eje 1: Identidad SENA
  {
    id: 'q1',
    axisId: 'identidad',
    topicLabel: 'Sectores del Escudo SENA',
    prompt:
      'En el escudo del SENA, ¿qué representan conjuntamente el piñón, el caduceo y los granos de café?',
    options: [
      { id: 'a', text: 'Las tres regionales históricas donde inició la institución en 1957.' },
      {
        id: 'b',
        text: 'Los tres sectores económicos que atiende el SENA: industria, comercio/servicios y sector primario.',
      },
      { id: 'c', text: 'Los tres niveles de titulación: operario, técnico y tecnólogo.' },
      { id: 'd', text: 'Los tres momentos de la jornada: mañana, tarde y noche.' },
    ],
    correctOptionId: 'b',
    explanation:
      'El piñón simboliza la industria, el caduceo el comercio y los servicios, y los granos de café el sector primario y extractivo.',
    pedagogicalTip:
      'Proyectar el escudo interactivo relacionando los programas del centro con los tres sectores económicos.',
  },
  {
    id: 'q2',
    axisId: 'identidad',
    topicLabel: 'Logosímbolo y Formación Integral',
    prompt:
      '¿Qué significado tiene el logosímbolo del SENA (la figura del aprendiz avanzando hacia los caminos)?',
    options: [
      {
        id: 'a',
        text: 'Representa la autonomía del aprendiz que construye su camino mediante el Ser, el Saber y el Saber Hacer.',
      },
      { id: 'b', text: 'Es únicamente un adorno gráfico para el carné institucional.' },
      { id: 'c', text: 'Simboliza la jerarquía administrativa de las direcciones regionales.' },
      { id: 'd', text: 'Representa exclusivamente la educación virtual a distancia.' },
    ],
    correctOptionId: 'a',
    explanation:
      'El logosímbolo refleja los enfoques de la Formación Profesional Integral donde el aprendiz es protagonista de su propio aprendizaje.',
    pedagogicalTip:
      'Trabajar en inducción la conexión entre el logosímbolo y las tres dimensiones de la competencia (Ser, Saber, Hacer).',
  },
  {
    id: 'q3',
    axisId: 'identidad',
    topicLabel: 'Bandera y Valores Institucionales',
    prompt: '¿Qué simboliza el color blanco de la bandera del SENA y cuál valor sustenta la autoría propia en evidencias?',
    options: [
      { id: 'a', text: 'Neutralidad administrativa · Diligencia.' },
      { id: 'b', text: 'Paz, tranquilidad y libertad · Honestidad.' },
      { id: 'c', text: 'Competitividad comercial · Lealtad.' },
      { id: 'd', text: 'Disciplina militar · Justicia.' },
    ],
    correctOptionId: 'b',
    explanation:
      'El blanco de la bandera simboliza paz, tranquilidad y libertad; la honestidad exige actuar con verdad y presentar evidencias de autoría propia.',
    pedagogicalTip:
      'Vincular el significado de los símbolos patrios e institucionales con pactos éticos cotidianos en plataforma y taller.',
  },

  // Eje 2: Derechos y Deberes
  {
    id: 'q4',
    axisId: 'derechos_deberes',
    topicLabel: 'Derecho a Evaluación Objetiva',
    prompt:
      'Si un aprendiz considera que una evidencia fue valorada sin aplicar los criterios de la lista de chequeo, ¿qué puede hacer según el Reglamento?',
    options: [
      {
        id: 'a',
        text: 'Solicitar retroalimentación y revisión siguiendo el conducto regular (instructor y luego Coordinación Académica).',
      },
      { id: 'b', text: 'Dejar de asistir hasta que cambien al instructor de la ficha.' },
      { id: 'c', text: 'Volver a subir el mismo archivo cambiando la fecha del computador.' },
      { id: 'd', text: 'No puede hacer nada porque los juicios en sistema son irreversibles.' },
    ],
    correctOptionId: 'a',
    explanation:
      'El aprendiz tiene derecho a ser evaluado objetivamente, conocer sus resultados oportunamente y solicitar revisión por el conducto regular.',
    pedagogicalTip:
      'Clarificar el organigrama de atención del centro (Instructor, Vocero, Bienestar, Coordinación Académica) desde la primera semana.',
  },
  {
    id: 'q5',
    axisId: 'derechos_deberes',
    topicLabel: 'Justificación de Inasistencias',
    prompt:
      '¿Cuál es el plazo reglamentario habitual para justificar una inasistencia por incapacidad o fuerza mayor ante el SENA?',
    options: [
      { id: 'a', text: 'Al finalizar la etapa lectiva completa.' },
      { id: 'b', text: 'Dentro de los 3 días hábiles siguientes a la ocurrencia o reintegro.' },
      { id: 'c', text: 'Únicamente dentro de la primera hora de clase.' },
      { id: 'd', text: 'No requiere soporte escrito si se avisa por mensaje a un compañero.' },
    ],
    correctOptionId: 'b',
    explanation:
      'El deber de justificar oportunamente exige presentar el soporte válido dentro de los 3 días hábiles siguientes, evitando acumular faltas hacia deserción.',
    pedagogicalTip:
      'Reforzar el flujo práctico de envío de excusas médicas o laborales con el canal oficial del centro.',
  },
  {
    id: 'q6',
    axisId: 'derechos_deberes',
    topicLabel: 'Seguridad y Cuidado de Ambientes',
    prompt:
      'Respecto al uso de Elementos de Protección Personal (EPP) y cuidado de bienes del SENA, ¿qué es correcto afirmar?',
    options: [
      { id: 'a', text: 'Los EPP solo son obligatorios si hay visita de auditoría externa.' },
      {
        id: 'b',
        text: 'Portar EPP en prácticas de riesgo y cuidar equipos/ambientes son deberes obligatorios del aprendiz.',
      },
      { id: 'c', text: 'El daño a equipos por descuido no tiene ninguna consecuencia formativa.' },
      { id: 'd', text: 'Solo aplica a programas de construcción y minería.' },
    ],
    correctOptionId: 'b',
    explanation:
      'El cuidado de la salud propia, la de los compañeros y la conservación de bienes públicos del SENA constituyen deberes esenciales.',
    pedagogicalTip:
      'Realizar un recorrido práctico por las normas de seguridad específicas de cada ambiente antes de iniciar proyecto.',
  },

  // Eje 3: Prohibiciones, Faltas y Debido Proceso
  {
    id: 'q7',
    axisId: 'faltas_debido_proceso',
    topicLabel: 'Medida Formativa vs. Sanción',
    prompt:
      '¿Cuál de las siguientes opciones corresponde a una MEDIDA FORMATIVA (y no a una sanción disciplinaria)?',
    options: [
      { id: 'a', text: 'Cancelación de matrícula.' },
      { id: 'b', text: 'Condicionamiento de matrícula.' },
      { id: 'c', text: 'Plan de Mejoramiento académico o disciplinario.' },
      { id: 'd', text: 'Llamado de atención escrito con copia a hoja de vida.' },
    ],
    correctOptionId: 'c',
    explanation:
      'Las medidas formativas son el llamado de atención verbal y el Plan de Mejoramiento; buscan corregir y acompañar al aprendiz antes de recurrir a sanciones.',
    pedagogicalTip:
      'Dedicar un bloque comparativo en la inducción para diferenciar Medidas Formativas vs. Sanciones y quitar el estigma del Plan de Mejoramiento.',
  },
  {
    id: 'q8',
    axisId: 'faltas_debido_proceso',
    topicLabel: 'Garantías del Debido Proceso',
    prompt:
      'Antes de imponer una sanción como Condicionamiento o Cancelación de Matrícula, ¿qué garantía debe cumplirse obligatoriamente?',
    options: [
      {
        id: 'a',
        text: 'Escuchar al aprendiz en descargos ante el Comité de Evaluación y Seguimiento, valorar pruebas y permitir recurso de reposición.',
      },
      { id: 'b', text: 'Votación abierta de los compañeros de la ficha por mayoría simple.' },
      { id: 'c', text: 'Decisión verbal inmediata del instructor sin acta escrita.' },
      { id: 'd', text: 'Suspensión automática de plataforma sin notificación.' },
    ],
    correctOptionId: 'a',
    explanation:
      'El debido proceso protege el derecho a la defensa, notificación formal, descargos ante el Comité, decisión motivada y recurso de reposición.',
    pedagogicalTip:
      'Simular en clase cómo sesiona un Comité de Evaluación y Seguimiento para desmitificarlo y mostrar sus garantías.',
  },
  {
    id: 'q9',
    axisId: 'faltas_debido_proceso',
    topicLabel: 'Prohibiciones y Plagio / Sustancias',
    prompt:
      '¿Cuál de estas conductas constituye una prohibición expresa en el Reglamento del Aprendiz SENA?',
    options: [
      { id: 'a', text: 'Postularse como vocero de ficha.' },
      { id: 'b', text: 'Solicitar apoyo de sostenimiento en Bienestar.' },
      {
        id: 'c',
        text: 'Cometer fraude o plagio en evaluaciones, suplantar identidad o ingresar bebidas alcohólicas/sustancias psicoactivas al centro.',
      },
      { id: 'd', text: 'Solicitar aplazamiento por calamidad doméstica documentada.' },
    ],
    correctOptionId: 'c',
    explanation:
      'El plagio, la suplantación y el consumo o ingreso de sustancias psicoactivas o alcohol en ambientes SENA son prohibiciones graves.',
    pedagogicalTip:
      'Abordar las prohibiciones desde la prevención, el cuidado mutuo y la integridad profesional en una dinámica de dilemas.',
  },

  // Eje 4: Trámites, Novedades y Etapa Productiva
  {
    id: 'q10',
    axisId: 'etapa_tramites',
    topicLabel: 'Configuración de Deserción',
    prompt:
      '¿Cuándo se inicia el proceso administrativo por presunta deserción en formación presencial?',
    options: [
      { id: 'a', text: 'Cuando el aprendiz llega 15 minutos tarde una sola vez.' },
      {
        id: 'b',
        text: 'Al acumular 3 días consecutivos de inasistencia injustificada, tras lo cual se requiere al aprendiz para que justifique dentro de los 5 días hábiles siguientes.',
      },
      { id: 'c', text: 'Cuando pierde una única evidencia teórica.' },
      { id: 'd', text: 'Automáticamente sin enviar requerimiento previo al aprendiz.' },
    ],
    correctOptionId: 'b',
    explanation:
      'Tras 3 días continuos sin excusa válida (o incumplimiento equivalente en virtualidad), se envía requerimiento formal dando 5 días hábiles para justificar antes de declarar deserción.',
    pedagogicalTip:
      'Mostrar en vivo dónde consultar el estado de matrícula y correos institucionales para que nunca pierdan un requerimiento.',
  },
  {
    id: 'q11',
    axisId: 'etapa_tramites',
    topicLabel: 'Novedad de Aplazamiento',
    prompt:
      'Si un aprendiz enfrenta una incapacidad médica prolongada o prestación del servicio militar que le impide continuar temporalmente, ¿qué trámite debe solicitar?',
    options: [
      { id: 'a', text: 'Dejar de asistir sin avisar y volver al año siguiente.' },
      {
        id: 'b',
        text: 'Solicitar formalmente Aplazamiento de matrícula con soportes para conservar su derecho a reingreso posterior.',
      },
      { id: 'c', text: 'Pedirle a un compañero que firme asistencia por él.' },
      { id: 'd', text: 'Cambiar de programa sin autorización de Coordinación.' },
    ],
    correctOptionId: 'b',
    explanation:
      'El aplazamiento formal protege el cupo del aprendiz ante causas justificadas y permite tramitar reingreso según disponibilidad de oferta.',
    pedagogicalTip:
      'Explicar la diferencia entre Retiro Voluntario y Aplazamiento para evitar deserciones innecesarias por desconocimiento.',
  },
  {
    id: 'q12',
    axisId: 'etapa_tramites',
    topicLabel: 'Alternativas de Etapa Productiva',
    prompt:
      '¿Cuál afirmación sobre la Etapa Productiva del SENA es verdadera?',
    options: [
      {
        id: 'a',
        text: 'Existen varias alternativas válidas (contrato de aprendizaje, vinculación laboral, pasantía, proyecto productivo, monitoría) y todas requieren seguimiento con bitácoras.',
      },
      { id: 'b', text: 'Solo existe el contrato de aprendizaje.' },
      { id: 'c', text: 'No requiere evaluación ni acompañamiento del instructor.' },
      { id: 'd', text: 'Se inicia sin haber aprobado los resultados de etapa lectiva.' },
    ],
    correctOptionId: 'a',
    explanation:
      'El SENA ofrece diversas alternativas para desarrollar la etapa productiva, todas sujetas a aval previo, registro de bitácoras quincenales y evaluación final.',
    pedagogicalTip:
      'Presentar desde la inducción las opciones de etapa productiva para que los aprendices proyecten su perfil desde el trimestre 1.',
  },
];

export const LIVE_SENSIBILIZACION_PROMPTS: LivePrompt[] = [
  {
    id: 'dyn-dilema-zajuna',
    mode: 'poll',
    category: 'Dilema Ético · Honestidad',
    title: 'La entrega de medianoche en Zajuna',
    scenario:
      'Faltan 20 minutos para cerrar una evidencia clave. Un compañero que tuvo problemas familiares te pide que le pases tu archivo completo "solo para guiarse", pero sabes que probablemente lo suba cambiando el nombre.',
    guidingQuestion: 'En tiempo real, ¿qué decisión refleja mejor la identidad y el Reglamento SENA?',
    options: [
      { id: 'opt-1', label: 'Enviar el archivo completo para ayudarlo y evitar conflicto.' },
      {
        id: 'opt-2',
        label: 'Explicarle por llamada cómo resolverlo por sí mismo o sugerir pedir plazo con soporte al instructor.',
      },
      { id: 'opt-3', label: 'Ignorar su mensaje y no responderle nada.' },
      { id: 'opt-4', label: 'Proponerle hacer juntos una nueva versión si el taller fuera grupal.' },
    ],
    normativeReference: 'Valor de Honestidad y Solidaridad · Prohibición de Plagio y Fraude',
  },
  {
    id: 'dyn-epp-taller',
    mode: 'poll',
    category: 'Convivencia y Seguridad · Deberes',
    title: 'Prisa en el ambiente práctico',
    scenario:
      'El equipo necesita terminar un prototipo antes del cierre de jornada. Un integrante se quita las gafas o guantes de seguridad porque "le estorban para ver mejor y faltan 5 minutos".',
    guidingQuestion: '¿Cómo debe responder el equipo de trabajo?',
    options: [
      { id: 'opt-1', label: 'Dejarlo seguir para no retrasar la entrega del grupo.' },
      {
        id: 'opt-2',
        label: 'Detener la maniobra, recordarle que los EPP no son negociables y reasignar tareas con seguridad.',
      },
      { id: 'opt-3', label: 'Esperar a que el instructor lo vea y le llame la atención.' },
    ],
    normativeReference: 'Deber de autocuidado y uso obligatorio de EPP · Solidaridad en taller',
  },
  {
    id: 'dyn-valor-ficha',
    mode: 'poll',
    category: 'Identidad SENA · Cultura de Ficha',
    title: 'El valor SENA que más necesita nuestra ficha',
    scenario:
      'Todo grupo de formación construye su propia cultura desde la semana de inducción. Mirando los retos de trabajo en equipo y convivencia que enfrentaremos este trimestre:',
    guidingQuestion: '¿Qué valor SENA consideras prioritario fortalecer en nuestra ficha?',
    options: [
      { id: 'val-honestidad', label: 'Honestidad · Autoría propia y transparencia' },
      { id: 'val-respeto', label: 'Respeto · Escucha activa y trato digno' },
      { id: 'val-compromiso', label: 'Compromiso · Puntualidad y cumplimiento' },
      { id: 'val-solidaridad', label: 'Solidaridad · Apoyo real entre compañeros' },
    ],
    normativeReference: 'Valores Institucionales SENA · Acuerdo de Convivencia',
  },
  {
    id: 'dyn-termometro-debido-proceso',
    mode: 'scale',
    category: 'Termómetro · Apropiación Normativa',
    title: '¿Qué tan claro tengo el Debido Proceso y los trámites?',
    scenario:
      'Evalúa con total sinceridad qué tan seguro te sientes hoy para diferenciar una medida formativa de una sanción y saber cómo justificar una inasistencia o solicitar aplazamiento.',
    guidingQuestion: 'Marca tu nivel actual de claridad para que el instructor refuerce en vivo:',
    options: [
      { id: 's-1', label: '1 · Aún tengo muchas dudas sobre trámites y comité' },
      { id: 's-2', label: '2 · Entiendo lo básico, pero confundo medidas y sanciones' },
      { id: 's-3', label: '3 · Tengo claridad general, solo repasaría plazos' },
      { id: 's-4', label: '4 · Totalmente claro, podría explicárselo a un compañero' },
    ],
    normativeReference: 'Diagnóstico en vivo · Capítulos V, VI y VII del Reglamento',
  },
  {
    id: 'dyn-muro-compromiso',
    mode: 'wall',
    category: 'Muro Vivo · Pacto de Inducción',
    title: 'Mi compromiso como Aprendiz SENA',
    scenario:
      'Construyamos juntos el pacto de nuestra ficha. Piensa en una acción concreta que dependerá de ti durante toda tu etapa lectiva y productiva.',
    guidingQuestion:
      'Escribe en una frase breve tu compromiso concreto con el aprendizaje, la convivencia o el cuidado del SENA:',
    normativeReference: 'Formación Profesional Integral · Dimensión del Ser',
  },
  {
    id: 'dyn-muro-identidad',
    mode: 'wall',
    category: 'Sensibilización · Proyecto de Vida',
    title: '¿Qué representa el SENA para ti y tu comunidad?',
    scenario:
      'Más allá de obtener un certificado, el SENA transforma historias familiares y productivas en todo el país.',
    guidingQuestion:
      'Comparte en pocas palabras qué meta personal o impacto en tu entorno esperas lograr con tu formación:',
    normativeReference: 'Identidad Institucional · Misión y Visión SENA',
  },
];
