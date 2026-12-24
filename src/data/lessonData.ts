import type { LessonSection, SectionId } from '../types/lesson';

export const TOTAL_LESSON_MINUTES = 45;

export const LESSON_TOPIC =
  'Нысандардың 3D көрінісі. 3D модельдеу, 3D панорама және виртуалды тур. VR және AR технологияларын білім беруде қолдану';

export const LESSON_SECTIONS: LessonSection[] = [
  {
    id: 'home',
    order: 1,
    title: 'Бастау',
    navLabel: 'Бастау',
    durationMinutes: 1,
    tier: 'meta',
    shortDescription: 'Сабақтың мақсатымен, 3D ортамен және оқу маршрутымен танысу.',
    fullDescription:
      'Бүгінгі зертханалық сабақта нысандардың үш өлшемді көрінісін құру қағидалары, сфералық панорамалар, интерактивті виртуалды турлар және VR/AR технологияларының білім берудегі мүмкіндіктері қарастырылады.',
    learningGoals: [
      'Үш өлшемді кеңістіктің негізгі ұғымдарын еске түсіру',
      '45 минуттық сабақ құрылымымен және кезеңдермен танысу',
      'Келесі интерактивті модульдерге өту маршрутын анықтау',
    ],
    accentKey: 'sky',
  },
  {
    id: 'modeling',
    order: 2,
    title: '3D модельдеу',
    navLabel: '3D модельдеу',
    durationMinutes: 6,
    tier: 'core',
    shortDescription:
      'Үш өлшемді нысандардың геометриясы, полигондық тор және GLB форматындағы көріністер.',
    fullDescription:
      'Нысандарды X, Y, Z осьтерінде сипаттау, төбелер мен қырлар, материалдар, жарықтандыру және веб-кеңістікте көрсетуге арналған GLB/glTF 3D модельдерін талдау бөлімі.',
    learningGoals: [
      'Полигондық тор (mesh), төбе (vertex), қабырға (edge) және бет (face) ұғымдарын ажырату',
      'Материалдар мен жарық көздерінің 3D нысанды қабылдауға әсерін түсіну',
      'Нақты GLB моделін кеңістікте айналдырып, масштабын зерттеуге дайындалу',
    ],
    accentKey: 'cyan',
    futureModuleKind: 'glb-model-viewer',
    futureModuleTitle: 'GLB 3D модель қарау модулі',
    futureModuleNote:
      'Келесі кезеңде осы контейнерге Three.js негізіндегі GLB/glTF 3D модель қарау құралы (орбиталық басқару, тор режимі, жарық параметрлері) қосылады.',
    plannedComponents: [
      'GLB/glTF жүктеуші (GLTFLoader)',
      'Орбиталық камера (OrbitControls)',
      'Тор (wireframe) және жарық қосқыштары',
    ],
  },
  {
    id: 'panorama',
    order: 3,
    title: '3D панорама',
    navLabel: '3D панорама',
    durationMinutes: 6,
    tier: 'core',
    shortDescription:
      'Бір нүктеде тұрып айналаны 360° сфералық проекция арқылы шолу технологиясы.',
    fullDescription:
      'Эквидистантты кескіндерді сфераның ішкі бетіне проекциялау арқылы көрерменді бір нүктеде айнала (360°) бақылауға мүмкіндік беретін панорамалардың құрылымын зерттеу.',
    learningGoals: [
      'Қарапайым фотосурет пен 360° сфералық панораманың айырмашылығын түсіндіру',
      'Көру бұрышы (FOV) және панорамалық проекция түрлерін меңгеру',
      'Сфералық көріністе нүктелік бағдарды анықтау дағдысын қалыптастыру',
    ],
    accentKey: 'sky',
    futureModuleKind: 'spherical-panorama-viewer',
    futureModuleTitle: '360° сфералық панорама модулі',
    futureModuleNote:
      'Бұл аймақ болашақта Three.js сфералық проекциясы арқылы эквидистантты 360° панораманы еркін айналдырып көруге арналған.',
    plannedComponents: [
      'Сфералық геометрия және ішкі текстура картасы',
      'Көлденең/тік бұру және жақындату (FOV)',
      'Панорама сахналары арасындағы жылдам ауысым',
    ],
  },
  {
    id: 'tour',
    order: 4,
    title: 'Виртуалды тур',
    navLabel: 'Виртуалды тур',
    durationMinutes: 6,
    tier: 'core',
    shortDescription:
      'Залдар арасында жүруге, еден нүктелерін басуға және 3D-планды қарауға болатын интерактивті тур.',
    fullDescription:
      'Виртуалды тур — жай 360° фотодан айырмашылығы, нақты кеңістікте алға-артқа жүріп, бөлмелер арасында өтуге және ғимараттың 3D-схемасын айналдыруға мүмкіндік беретін интерактивті саяхат.',
    learningGoals: [
      'Виртуалды турдың негізгі компоненттерін (сахна, өтпе, ақпарат нүктесі) жүйелеу',
      'Нысандар арасындағы логикалық навигация картасын құруды үйрену',
      'Мұражай, оқу орны немесе зертхана турының сценарийін жобалау',
    ],
    accentKey: 'turquoise',
    futureModuleKind: 'virtual-tour-engine',
    futureModuleTitle: 'Интерактивті виртуалды тур модулі',
    futureModuleNote:
      'Келесі кезеңде бұл контейнерге бірнеше сахнаны байланыстыратын, өтпе нүктелері (hotspot) мен мини-картасы бар виртуалды тур қозғалтқышы орнатылады.',
    plannedComponents: [
      'Интерактивті сахна өтпелері (Hotspot)',
      'Кеңістіктік ақпарат нүктелері',
      'Маршрут және қадамдар навигациясы',
    ],
  },
  {
    id: 'vr-ar',
    order: 5,
    title: 'VR және AR',
    navLabel: 'VR және AR',
    durationMinutes: 6,
    tier: 'extended',
    shortDescription:
      'Виртуалды және толықтырылған шындықтың білім берудегі нақты қолданылуы.',
    fullDescription:
      'VR (Virtual Reality) мен AR (Augmented Reality) технологияларының ерекшеліктері, оларды физика, биология, тарих және информатика пәндерінде қолдану мысалдары мен салыстырмалы талдауы.',
    learningGoals: [
      'VR және AR технологияларының негізгі айырмашылығын анықтау',
      'Білім берудегі тиімді қолдану сценарийлерін сараптау',
      'Құрылғылар мен қауіпсіздік талаптарын ескеру',
    ],
    accentKey: 'violet',
  },
  {
    id: 'tasks',
    order: 6,
    title: 'Тапсырмалар',
    navLabel: 'Тапсырмалар',
    durationMinutes: 9,
    tier: 'extended',
    shortDescription:
      'Ұғымдарды бекітуге арналған сәйкестендіру, талдау және блиц-сұрақтар.',
    fullDescription:
      'Сабақ барысында игерілген 3D модельдеу, 360° панорама, виртуалды тур және VR/AR тақырыптарын тексеруге арналған интерактивті тапсырмалар кешені.',
    learningGoals: [
      'Негізгі терминдер мен технологияларды дәл сәйкестендіру',
      'Практикалық жағдаяттар үшін тиімді 3D құралды таңдау',
      'Қысқа аналитикалық сұрақтарға негізделген жауап беру',
    ],
    accentKey: 'cyan',
  },
  {
    id: 'practice',
    order: 7,
    title: 'Практикалық жұмыс',
    navLabel: 'Практикалық жұмыс',
    durationMinutes: 8,
    tier: 'extended',
    shortDescription:
      'Оқушының өз виртуалды нысан немесе оқу туры жобасын жоспарлау кезеңі.',
    fullDescription:
      'Қолданыстағы мектеп кабинеттері немесе ғылыми нысан негізінде шағын 3D/виртуалды тур тұжырымдамасын әзірлеу және бағалау критерийлері бойынша қорғауға дайындалу.',
    learningGoals: [
      'Нақты білім беру нысанын таңдап, 3D тұжырымдамасын құрастыру',
      'Қажетті модель, панорама және интерактивті элементтер тізімін жасау',
      'Жобаның тиімділігін бағалау критерийлеріне сай рәсімдеу',
    ],
    accentKey: 'turquoise',
  },
  {
    id: 'summary',
    order: 8,
    title: 'Қорытынды',
    navLabel: 'Қорытынды',
    durationMinutes: 3,
    tier: 'meta',
    shortDescription: 'Сабақ нәтижелерін түйіндеу, рефлексия және үй тапсырмасы.',
    fullDescription:
      '45 минуттық зертханалық жұмыстың негізгі тұжырымдарын жинақтау, оқушылардың өзін-өзі бағалауы және келесі сабаққа арналған бағыт-бағдар.',
    learningGoals: [
      '3D, панорама, виртуалды тур, VR/AR өзара байланысын қорытындылау',
      'Оқу мақсаттарына жету деңгейін бағалау',
      'Келесі тәжірибелік сабаққа дайындалу',
    ],
    accentKey: 'violet',
  },
];

export const CORE_MODULES = LESSON_SECTIONS.filter((s) => s.tier === 'core');
export const EXTENDED_MODULES = LESSON_SECTIONS.filter((s) => s.tier === 'extended');

export function getSectionById(id: SectionId): LessonSection {
  return LESSON_SECTIONS.find((s) => s.id === id) ?? LESSON_SECTIONS[0];
}

export function getPrevSection(id: SectionId): LessonSection | null {
  const index = LESSON_SECTIONS.findIndex((s) => s.id === id);
  return index > 0 ? LESSON_SECTIONS[index - 1] : null;
}

export function getNextSection(id: SectionId): LessonSection | null {
  const index = LESSON_SECTIONS.findIndex((s) => s.id === id);
  return index >= 0 && index < LESSON_SECTIONS.length - 1 ? LESSON_SECTIONS[index + 1] : null;
}

export function getSectionOffsetMinutes(id: SectionId): number {
  let offset = 0;
  for (const section of LESSON_SECTIONS) {
    if (section.id === id) return offset;
    offset += section.durationMinutes;
  }
  return offset;
}
