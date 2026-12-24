import {
  Camera,
  CheckCircle2,
  Compass,
  Cpu,
  Glasses,
  HelpCircle,
  Layers,
  Lightbulb,
  MapPin,
  Move3d,
  Smartphone,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import {
  PANORAMA_CREATION_STEPS,
  SECTION_THEORY,
} from '../../data/educationData';
import type { SectionId } from '../../types/lesson';
import { ModelViewer3D } from '../viewers/ModelViewer3D';

interface TheorySectionViewProps {
  sectionId: SectionId;
  selectedAnswer: number | undefined;
  onAnswerSelfCheck: (sectionId: SectionId, optionIndex: number) => void;
}

const TERM_ACCENTS = [
  { border: 'border-cyan-400/35 hover:border-cyan-300/60', bg: 'from-cyan-500/15 to-blue-500/5', badge: 'bg-cyan-400/20 text-cyan-200 border-cyan-300/30', Icon: Move3d },
  { border: 'border-violet-400/35 hover:border-violet-300/60', bg: 'from-violet-500/15 to-fuchsia-500/5', badge: 'bg-violet-400/20 text-violet-200 border-violet-300/30', Icon: Layers },
  { border: 'border-fuchsia-400/35 hover:border-fuchsia-300/60', bg: 'from-fuchsia-500/15 to-pink-500/5', badge: 'bg-fuchsia-400/20 text-fuchsia-200 border-fuchsia-300/30', Icon: Sparkles },
  { border: 'border-emerald-400/35 hover:border-emerald-300/60', bg: 'from-emerald-500/15 to-teal-500/5', badge: 'bg-emerald-400/20 text-emerald-200 border-emerald-300/30', Icon: Compass },
];

const TOUR_NODES = [
  {
    id: 'baiterek',
    step: '01 · Белсенді сахна',
    title: 'Бәйтерек алаңы',
    subtitle: 'Күндізгі 360° панорама · Астана',
    desc: 'Виртуалды турдың бастапқы нүктесі: Нұржол бульварының ортасынан Бәйтерек монументін айнала көруге және келесі нүктеге өтуге болады.',
    image: '/src/assets/images/baiterek_360_day_1798137796124.jpg',
    badgeColor: 'text-amber-200 border-amber-400/40 bg-amber-500/15',
    cardBorder: 'border-amber-400/45 bg-amber-500/14',
  },
  {
    id: 'nurzhol',
    step: '02 · Өту нүктесі',
    title: 'Түнгі Нұржол фонтандары',
    subtitle: 'Кешкі 360° панорама · Жарық шоуы',
    desc: 'Бәйтерек алаңынан hotspot белгішесін басып, түнгі Астананың жарықтандырылған бульвары мен фонтандарына ауысу сценарийі.',
    image: '/src/assets/images/baiterek_360_night_1798137796204.jpg',
    badgeColor: 'text-cyan-200 border-cyan-400/40 bg-cyan-500/15',
    cardBorder: 'border-cyan-400/45 bg-cyan-500/14',
  },
  {
    id: 'lab',
    step: '03 · IT-кеңістік',
    title: '3D & IT-мұражай залы',
    subtitle: 'Matterport Walkable 3D-тур',
    desc: 'Едендегі маркерлер арқылы залдан залға еркін жүріп, ғимараттың толық 3D-макетін (Dollhouse) айналдыруға арналған кезең.',
    image: '/src/assets/images/lesson_intro_lab_1798137795422.jpg',
    badgeColor: 'text-violet-200 border-violet-400/40 bg-violet-500/15',
    cardBorder: 'border-violet-400/45 bg-violet-500/14',
  },
];

function MeshAnatomyMiniLab() {
  const [part, setPart] = useState<'vertex' | 'edge' | 'face'>('vertex');

  const partInfo = {
    vertex: {
      title: 'Төбе (Vertex) — 8 нүкте',
      desc: 'Текшенің әр бұрышындағы X, Y, Z координаттарымен берілген негізгі нүктелер.',
      color: 'text-cyan-200',
    },
    edge: {
      title: 'Қыр (Edge) — 12 сызық',
      desc: 'Екі төбені өзара байланыстырып, 3D пішіннің қаңқасын (wireframe) құрайтын сызықтар.',
      color: 'text-fuchsia-200',
    },
    face: {
      title: 'Жақ (Face) — 6 жазықтық',
      desc: 'Қырлардың арасын толтырып, материал мен жарық түсетін көрінетін беттер.',
      color: 'text-amber-200',
    },
  }[part];

  return (
    <div className="glass-panel overflow-hidden p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[12px] font-semibold tracking-wide text-cyan-300 uppercase">
            Интерактивті мини-зертхана
          </p>
          <h2 className="mt-0.5 font-display text-[18px] font-semibold text-white">
            3D текшенің құрылымын басып тексер
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {([
            { id: 'vertex', label: 'Төбе (Vertex)' },
            { id: 'edge', label: 'Қыр (Edge)' },
            { id: 'face', label: 'Жақ (Face)' },
          ] as const).map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setPart(btn.id)}
              className={`rounded-xl border px-3 py-1.5 text-[12.5px] font-semibold transition-all ${
                part === btn.id
                  ? btn.id === 'vertex'
                    ? 'border-cyan-300/60 bg-cyan-500/25 text-white shadow-[0_0_14px_rgba(34,211,238,0.4)]'
                    : btn.id === 'edge'
                      ? 'border-fuchsia-300/60 bg-fuchsia-500/25 text-white shadow-[0_0_14px_rgba(232,121,249,0.4)]'
                      : 'border-amber-300/60 bg-amber-500/25 text-white shadow-[0_0_14px_rgba(251,191,36,0.4)]'
                  : 'border-white/12 bg-white/[0.05] text-slate-300 hover:bg-white/[0.1] hover:text-white'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-12 items-center">
        <div className="md:col-span-5 flex items-center justify-center rounded-2xl border border-white/12 bg-gradient-to-br from-[#231a4d] via-[#1b143b] to-[#13223b] p-4">
          <svg viewBox="0 0 220 180" className="h-[160px] w-full max-w-[230px]" aria-label="3D текше анатомиясы">
            {/* Axes */}
            <line x1="25" y1="150" x2="72" y2="150" stroke="#fb7185" strokeWidth="2" />
            <text x="76" y="154" fill="#fda4af" fontSize="11" fontWeight="700">X</text>
            <line x1="25" y1="150" x2="25" y2="105" stroke="#4ade80" strokeWidth="2" />
            <text x="21" y="99" fill="#86efac" fontSize="11" fontWeight="700">Y</text>
            <line x1="25" y1="150" x2="50" y2="132" stroke="#38bdf8" strokeWidth="2" />
            <text x="53" y="131" fill="#7dd3fc" fontSize="11" fontWeight="700">Z</text>

            {/* Cube faces */}
            <polygon
              points="75,60 130,30 185,60 130,90"
              fill={part === 'face' ? 'rgba(251,191,36,0.42)' : 'rgba(139,92,246,0.22)'}
              stroke={part === 'edge' ? '#e879f9' : 'rgba(196,181,253,0.5)'}
              strokeWidth={part === 'edge' ? '3' : '1.4'}
            />
            <polygon
              points="75,60 130,90 130,148 75,118"
              fill={part === 'face' ? 'rgba(245,158,11,0.32)' : 'rgba(34,211,238,0.14)'}
              stroke={part === 'edge' ? '#e879f9' : 'rgba(196,181,253,0.5)'}
              strokeWidth={part === 'edge' ? '3' : '1.4'}
            />
            <polygon
              points="130,90 185,60 185,118 130,148"
              fill={part === 'face' ? 'rgba(217,119,6,0.36)' : 'rgba(168,85,247,0.18)'}
              stroke={part === 'edge' ? '#e879f9' : 'rgba(196,181,253,0.5)'}
              strokeWidth={part === 'edge' ? '3' : '1.4'}
            />
            {/* Back hidden edges */}
            <line x1="130" y1="30" x2="130" y2="88" stroke="rgba(196,181,253,0.22)" strokeDasharray="4 4" />
            <line x1="75" y1="118" x2="130" y2="88" stroke="rgba(196,181,253,0.22)" strokeDasharray="4 4" />
            <line x1="185" y1="118" x2="130" y2="88" stroke="rgba(196,181,253,0.22)" strokeDasharray="4 4" />

            {/* Cube vertices */}
            {[
              [75, 60],
              [130, 30],
              [185, 60],
              [130, 90],
              [75, 118],
              [130, 148],
              [185, 118],
            ].map(([cx, cy]) => (
              <circle
                key={`${cx}-${cy}`}
                cx={cx}
                cy={cy}
                r={part === 'vertex' ? 5.5 : 3}
                fill={part === 'vertex' ? '#22d3ee' : 'rgba(248,250,252,0.75)'}
                stroke={part === 'vertex' ? '#ffffff' : 'none'}
                strokeWidth="1.5"
              />
            ))}
          </svg>
        </div>

        <div className="md:col-span-7 flex flex-col gap-3">
          <p className={`font-display text-[17px] font-bold ${partInfo.color}`}>
            {partInfo.title}
          </p>
          <p className="text-[14px] leading-[1.65] text-slate-200">{partInfo.desc}</p>
          <div className="mt-1 flex flex-wrap gap-2 text-[12px] font-medium">
            <span className="rounded-lg border border-rose-400/35 bg-rose-500/15 px-2.5 py-1 text-rose-200">
              X — ені (солға/оңға)
            </span>
            <span className="rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1 text-emerald-200">
              Y — биіктігі (жоғары/төмен)
            </span>
            <span className="rounded-lg border border-sky-400/35 bg-sky-500/15 px-2.5 py-1 text-sky-200">
              Z — тереңдігі (алға/артқа)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TheorySectionView({
  sectionId,
  selectedAnswer,
  onAnswerSelfCheck,
}: TheorySectionViewProps) {
  const [activeTourNodeId, setActiveTourNodeId] = useState<string>(TOUR_NODES[0].id);
  const theory = SECTION_THEORY[sectionId];
  if (!theory) return null;

  const isAnswered = selectedAnswer !== undefined;
  const isCorrect = isAnswered && selectedAnswer === theory.selfCheck.correctIndex;
  const activeTourNode = TOUR_NODES.find((n) => n.id === activeTourNodeId) ?? TOUR_NODES[0];

  return (
    <div className="flex flex-col gap-6">
      {/* Crisp Definition + Colorful Icon Key Terms */}
      <div className="glass-panel p-6 sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-300/30 bg-cyan-500/15 px-2.5 py-1 text-[11.5px] font-semibold tracking-wide text-cyan-200 uppercase">
            <Cpu className="h-3.5 w-3.5" />
            <span>{theory.kicker}</span>
          </span>
        </div>
        <p className="mt-3 text-[16px] leading-[1.65] font-medium text-white">
          {theory.definition}
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {theory.keyTerms.map((item, idx) => {
            const accent = TERM_ACCENTS[idx % TERM_ACCENTS.length];
            const TermIcon = accent.Icon;
            return (
              <div
                key={item.term}
                className={`rounded-2xl border bg-gradient-to-br p-4 transition-all hover:-translate-y-0.5 ${accent.border} ${accent.bg}`}
              >
                <span className={`mb-2.5 inline-flex h-8 w-8 items-center justify-center rounded-lg border ${accent.badge}`}>
                  <TermIcon className="h-4 w-4" />
                </span>
                <p className="font-display text-[14.5px] font-semibold text-white">
                  {item.term}
                </p>
                <p className="mt-1.5 text-[13px] leading-[1.52] text-slate-200">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Mesh Anatomy Mini-Lab for 3D Modeling */}
      {sectionId === 'modeling' && <MeshAnatomyMiniLab />}

      {/* Topic-specific Contextual 3D Demo + Visual Schema */}
      {sectionId === 'panorama' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Embedded 3D Panoramic Camera on Tripod right beside Nodal Point theory */}
          <div className="lg:col-span-7">
            <div className="mb-2.5 flex items-baseline justify-between gap-2 px-1">
              <h2 className="inline-flex items-center gap-2 font-display text-[17px] font-semibold text-white">
                <Camera className="h-4.5 w-4.5 text-amber-300" />
                <span>Түйіндік нүктені түсіну: панорамалық камера</span>
              </h2>
              <span className="font-mono-tabular text-[12px] text-slate-300">camera.js</span>
            </div>
            <ModelViewer3D
              initialModel="camera"
              allowedModels={['camera']}
              compact
            />
          </div>

          {/* Visual 5-step Panorama Creation Flow with connector */}
          <div className="lg:col-span-5 glass-panel p-6">
            <h3 className="font-display text-[17px] font-semibold text-white">
              Панорама жасау кезеңдері
            </h3>
            <p className="mt-1 text-[13px] text-slate-300">
              Құрастырудың 5 негізгі қадамы (Тапсырма 3-те қолданылады):
            </p>
            <ol className="relative mt-5 space-y-3.5 before:absolute before:top-3 before:bottom-3 before:left-[13px] before:w-[2px] before:bg-gradient-to-b before:from-amber-400 before:via-violet-400 before:to-cyan-400">
              {PANORAMA_CREATION_STEPS.map((step, i) => (
                <li key={step} className="relative flex items-start gap-3">
                  <span className="font-mono-tabular z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/25 bg-gradient-to-br from-violet-600 to-cyan-500 text-[12px] font-bold text-white shadow-sm">
                    {i + 1}
                  </span>
                  <span className="text-[13.5px] leading-[1.52] text-slate-100 pt-0.5">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {sectionId === 'tour' && (
        <div className="glass-panel overflow-hidden p-6 sm:p-7">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[12px] font-semibold tracking-wide text-emerald-300 uppercase">
                Интерактивті навигация графы
              </p>
              <h2 className="mt-0.5 font-display text-[18px] font-semibold text-white">
                Схема: hotspot нүктесін басып, сахналар арасында ауысып көр
              </h2>
            </div>
            <span className="text-[12px] text-cyan-200">Басып тексеруге болады</span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {TOUR_NODES.map((node) => {
              const active = node.id === activeTourNode.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setActiveTourNodeId(node.id)}
                  className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-all ${
                    active
                      ? `${node.cardBorder} shadow-[0_0_24px_-8px_rgba(103,232,249,0.55)] -translate-y-0.5`
                      : 'border-white/12 bg-white/[0.05] hover:border-white/25 hover:bg-white/[0.09]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className={`font-mono-tabular rounded-md border px-2 py-0.5 text-[10.5px] font-semibold ${node.badgeColor}`}>
                      {node.step}
                    </span>
                    <span className="relative flex h-2.5 w-2.5">
                      {active && (
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-75" />
                      )}
                      <span
                        className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                          active ? 'bg-cyan-300' : 'bg-white/30'
                        }`}
                      />
                    </span>
                  </div>
                  <p className="mt-2.5 font-display text-[15px] font-semibold text-white">
                    {node.title}
                  </p>
                  <p className="mt-0.5 text-[12px] text-slate-300">{node.subtitle}</p>
                </button>
              );
            })}
          </div>

          {/* Live Hotspot Scene Preview */}
          <div className="mt-5 overflow-hidden rounded-2xl border border-white/15 bg-[#191336] grid grid-cols-1 md:grid-cols-12 items-stretch">
            <div className="relative min-h-[170px] md:col-span-6">
              <img
                src={activeTourNode.image}
                alt={activeTourNode.title}
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#191336]/80 via-transparent to-transparent" />
              <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#120d29]/80 px-2.5 py-1 text-[11.5px] font-semibold text-cyan-200">
                <MapPin className="h-3.5 w-3.5 text-amber-300" />
                <span>{activeTourNode.title}</span>
              </div>
            </div>
            <div className="flex flex-col justify-center p-5 md:col-span-6">
              <span className={`w-fit rounded-lg border px-2.5 py-0.5 font-mono-tabular text-[11px] font-semibold ${activeTourNode.badgeColor}`}>
                {activeTourNode.subtitle}
              </span>
              <h3 className="mt-2.5 font-display text-[18px] font-bold text-white">
                {activeTourNode.title}
              </h3>
              <p className="mt-2 text-[13.5px] leading-[1.6] text-slate-200">
                {activeTourNode.desc}
              </p>
            </div>
          </div>
        </div>
      )}

      {sectionId === 'vr-ar' && (
        <div className="flex flex-col gap-6">
          {/* Vibrant VR & AR Editorial Banner */}
          <div className="glass-panel relative overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="relative min-h-[210px] lg:col-span-6">
                <img
                  src="/src/assets/images/vr_ar_edu_banner_1798137797111.jpg"
                  alt="VR шлем және AR 3D голограммалар"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#221b44] via-transparent to-transparent lg:bg-gradient-to-l lg:from-[#221b44] lg:via-[#221b44]/15 lg:to-transparent" />
              </div>
              <div className="flex flex-col justify-center p-6 lg:col-span-6">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-violet-300/35 bg-violet-500/20 px-3 py-1 text-[12px] font-semibold text-violet-200">
                  <Glasses className="h-3.5 w-3.5" />
                  <span>VR · AR · Кеңістіктік білім</span>
                </span>
                <h2 className="mt-3 font-display text-[21px] font-bold text-white">
                  Бір қарапайым формула:
                </h2>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="rounded-xl border border-violet-400/35 bg-violet-500/15 p-3">
                    <p className="inline-flex items-center gap-1.5 text-[13px] font-bold text-violet-200">
                      <Glasses className="h-4 w-4" />
                      <span>VR</span>
                    </p>
                    <p className="mt-1 text-[12.5px] text-slate-200">
                      100% цифрлық әлем · шлем ішінде
                    </p>
                  </div>
                  <div className="rounded-xl border border-cyan-400/35 bg-cyan-500/15 p-3">
                    <p className="inline-flex items-center gap-1.5 text-[13px] font-bold text-cyan-200">
                      <Smartphone className="h-4 w-4" />
                      <span>AR</span>
                    </p>
                    <p className="mt-1 text-[12.5px] text-slate-200">
                      Нақты бөлме + 3D модель · камера
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            {/* Embedded interactive VR Headset model inside VR theory */}
            <div className="lg:col-span-6">
              <div className="mb-2.5 flex items-baseline justify-between gap-2 px-1">
                <h2 className="font-display text-[17px] font-semibold text-white">
                  VR құрылғысы: шлемнің 3D моделі
                </h2>
                <span className="font-mono-tabular text-[12px] text-slate-300">vr-headset.js</span>
              </div>
              <ModelViewer3D
                initialModel="vr-headset"
                allowedModels={['vr-headset']}
                compact
              />
            </div>

            {/* Crisp VR vs AR Comparison Table */}
            <div className="lg:col-span-6 glass-panel overflow-hidden">
              <div className="border-b border-white/12 px-5 py-4">
                <h3 className="font-display text-[17px] font-semibold text-white">
                  VR және AR салыстыру кестесі
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13.5px]">
                  <thead>
                    <tr className="border-b border-white/12 bg-white/[0.06] text-slate-200">
                      <th className="px-5 py-3 font-semibold">Белгі</th>
                      <th className="px-4 py-3 font-semibold text-violet-200">VR</th>
                      <th className="px-4 py-3 font-semibold text-cyan-200">AR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.09] text-slate-200">
                    <tr>
                      <td className="px-5 py-3 font-medium text-white">Қоршаған орта</td>
                      <td className="px-4 py-3">Толық цифрлық 3D әлем</td>
                      <td className="px-4 py-3">Нақты әлем + 3D нысан</td>
                    </tr>
                    <tr>
                      <td className="px-5 py-3 font-medium text-white">Құрылғылар</td>
                      <td className="px-4 py-3">VR-шлем, контроллер</td>
                      <td className="px-4 py-3">Смартфон, планшет, AR көзілдірік</td>
                    </tr>
                    <tr>
                      <td className="px-5 py-3 font-medium text-white">Қолданылуы</td>
                      <td className="px-4 py-3">Виртуалды зертхана, саяхат</td>
                      <td className="px-4 py-3">Оқулықтағы 3D модельдер, 3D-принтер</td>
                    </tr>
                    <tr>
                      <td className="px-5 py-3 font-medium text-white">Қолжетімділігі</td>
                      <td className="px-4 py-3">Арнайы гарнитура қажет</td>
                      <td className="px-4 py-3">Көптеген смартфонда бар</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vibrant Bite-sized Theory Cards */}
      <div className={`grid grid-cols-1 gap-4 ${theory.blocks.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
        {theory.blocks.map((block, idx) => {
          const bars = [
            'from-cyan-400 via-blue-500 to-violet-500',
            'from-violet-400 via-fuchsia-500 to-pink-500',
            'from-emerald-400 via-teal-400 to-cyan-400',
          ];
          return (
            <div
              key={block.title}
              className="glass-panel relative overflow-hidden p-5"
            >
              <div className={`absolute top-0 right-0 left-0 h-[3px] bg-gradient-to-r ${bars[idx % bars.length]}`} />
              <h3 className="font-display text-[16px] font-semibold text-white">
                {block.title}
              </h3>
              <p className="mt-2 text-[14px] leading-[1.62] text-slate-200">
                {block.body}
              </p>
            </div>
          );
        })}
      </div>

      {/* Key Highlight Callout */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-400/35 bg-gradient-to-r from-amber-500/15 via-violet-500/12 to-cyan-500/12 px-5 py-4 text-[14px] leading-[1.58] text-slate-100">
        <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
        <div>
          <span className="font-semibold text-amber-200">{theory.callout.label}: </span>
          <span>{theory.callout.text}</span>
        </div>
      </div>

      {/* Micro Self-Check Question */}
      <div className="glass-panel p-6 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-cyan-200">
            <HelpCircle className="h-4 w-4 text-cyan-300" />
            <span>Өзіңді тексер</span>
          </span>
          <span className="font-mono-tabular rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[12px] text-slate-200">
            {isAnswered ? (isCorrect ? '1 / 1 ұпай' : '0 / 1 ұпай') : '1 ұпай'}
          </span>
        </div>

        <p className="mt-3 font-display text-[16.5px] font-semibold text-white">
          {theory.selfCheck.question}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-2.5">
          {theory.selfCheck.options.map((option, idx) => {
            const isSelected = selectedAnswer === idx;
            const isOptionCorrect = idx === theory.selfCheck.correctIndex;

            let stateClass =
              'border-white/14 bg-white/[0.06] text-slate-100 hover:border-cyan-400/50 hover:bg-white/[0.11]';
            if (isAnswered) {
              if (isOptionCorrect) {
                stateClass = 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100';
              } else if (isSelected && !isOptionCorrect) {
                stateClass = 'border-rose-400/60 bg-rose-500/20 text-rose-100';
              } else {
                stateClass = 'border-white/[0.08] bg-white/[0.03] text-slate-400';
              }
            }

            return (
              <button
                key={option}
                type="button"
                onClick={() => onAnswerSelfCheck(sectionId, idx)}
                className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-[14px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${stateClass}`}
              >
                <span>{option}</span>
                {isAnswered && isOptionCorrect && (
                  <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-300" />
                )}
                {isAnswered && isSelected && !isOptionCorrect && (
                  <XCircle className="h-4.5 w-4.5 shrink-0 text-rose-300" />
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <p
            role="status"
            className={`mt-4 text-[13.5px] leading-[1.55] font-medium ${
              isCorrect ? 'text-emerald-200' : 'text-rose-200'
            }`}
          >
            {isCorrect
              ? theory.selfCheck.explanation
              : `Қате. Дұрыс жауап: «${theory.selfCheck.options[theory.selfCheck.correctIndex]}».`}
          </p>
        )}
      </div>
    </div>
  );
}
