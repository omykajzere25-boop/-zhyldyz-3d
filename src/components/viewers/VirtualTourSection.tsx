import {
  ArrowUpRight,
  Compass,
  ExternalLink,
  Footprints,
  Globe2,
  Maximize2,
  Minimize2,
  RotateCw,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toggleElementFullscreen } from '../../utils/webgl';

interface WalkableTour {
  id: string;
  tag: string;
  title: string;
  location: string;
  description: string;
  embedUrl: string;
  openUrl: string;
}

const WALKABLE_TOURS: WalkableTour[] = [
  {
    id: 'chm-it',
    tag: 'IT · Робототехника',
    title: 'Computer History Museum',
    location: 'Маунтин-Вью, Кремний алқабы (АҚШ)',
    description:
      'Компьютерлер, робототехника және жасанды интеллект тарихына арналған нақты 3D-скан. Едендегі нүктелер арқылы залдарда еркін жүріп, витриналар мен 3D-планды қарауға болады.',
    embedUrl: 'https://my.matterport.com/show/?m=WaYwg2Ba9b9&play=1&qs=1',
    openUrl: 'https://my.matterport.com/show/?m=WaYwg2Ba9b9',
  },
  {
    id: 'tole-bi-kz',
    tag: 'Қазақстан · Мұражай',
    title: 'Төле би музейі',
    location: 'Тараз, Жамбыл облысы (Қазақстан)',
    description:
      'Қазақстандағы нақты Matterport 3D-туры: экспозиция залдарын аралап, тарихи жәдігерлерді жан-жақтан көріп, кеңістіктің 3D-схемасын айналдыруға болады.',
    embedUrl: 'https://my.matterport.com/show/?m=SJNiAamKVYJ&play=1&qs=1',
    openUrl: 'https://my.matterport.com/show/?m=SJNiAamKVYJ',
  },
];

const EXTERNAL_KZ_TOURS = [
  {
    title: 'ҚР Ұлттық музейі (City3D)',
    location: 'Астана, Қазақстан',
    description:
      'Алтын залы мен негізгі экспозиция залдары бар 3D-тур. Сайт ішкі iframe-ға тыйым салғандықтан, бөлек қойындыда ашылады.',
    url: 'https://city3d.kz/nash-gorod/149-nacional_museum_kazakhstan.html',
  },
  {
    title: 'Астана · Бәйтерек және Нұржол бульвары',
    location: 'Google Street View',
    description:
      'Астананың орталығындағы Бәйтерек монументі мен Нұржол бульвары бойымен интерактивті 360° серуен.',
    url: 'https://www.google.com/maps?q=51.1282,71.4305&layer=c&cbll=51.1282,71.4305',
  },
];

export function VirtualTourSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeTourId, setActiveTourId] = useState<string>(WALKABLE_TOURS[0].id);
  const [isLoaded, setIsLoaded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const activeTour =
    WALKABLE_TOURS.find((t) => t.id === activeTourId) ?? WALKABLE_TOURS[0];

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const handleSelectTour = useCallback(
    (id: string) => {
      if (id === activeTourId) return;
      setIsLoaded(false);
      setActiveTourId(id);
    },
    [activeTourId]
  );

  const handleReload = useCallback(() => {
    setIsLoaded(false);
    setReloadKey((prev) => prev + 1);
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    const fs = await toggleElementFullscreen(containerRef.current);
    setIsFullscreen(fs);
  }, []);

  return (
    <div
      id="slot-virtual-tour"
      data-three-module="virtual-tour-engine"
      className="flex flex-col gap-5"
    >
      {/* Tour Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Виртуалды 3D-тур таңдау"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-white/15 bg-white/[0.05] p-1 backdrop-blur-md"
        >
          {WALKABLE_TOURS.map((tour) => {
            const isActive = tour.id === activeTour.id;
            return (
              <button
                key={tour.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectTour(tour.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-500 to-cyan-500 text-white shadow-[0_6px_18px_-6px_rgba(168,85,247,0.7)]'
                    : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <Compass className="h-3.5 w-3.5" />
                <span>{tour.title}</span>
              </button>
            );
          })}
        </div>

        <p className="text-[12.5px] text-slate-400">
          Matterport қозғалтқышы · Залдар арасында еркін жүру
        </p>
      </div>

      {/* Active Matterport 3D Walkthrough Frame */}
      <div
        ref={containerRef}
        className={`glass-panel relative flex flex-col overflow-hidden ${
          isFullscreen ? 'h-screen w-screen rounded-none border-0' : 'w-full'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0d091c]/90 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <p className="font-display text-[14.5px] font-semibold text-white truncate">
              {activeTour.title}
            </p>
            <p className="text-[12px] text-cyan-300/90 truncate">
              {activeTour.tag} · {activeTour.location}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleReload}
              className="btn-spatial-secondary inline-flex h-8.5 items-center gap-1.5 rounded-lg px-3 text-[12px] font-medium whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              title="Қайта жүктеу"
              aria-label="Турды қайта жүктеу"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Қайта жүктеу</span>
            </button>

            <a
              href={activeTour.openUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-spatial-secondary inline-flex h-8.5 items-center gap-1.5 rounded-lg px-3 text-[12px] font-medium whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              title="Бөлек қойындыда ашу"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Бөлек ашу</span>
            </a>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="btn-spatial-primary inline-flex h-8.5 items-center gap-1.5 rounded-lg px-3.5 text-[12px] font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              title={isFullscreen ? 'Толық экраннан шығу' : 'Толық экран'}
              aria-label={isFullscreen ? 'Толық экраннан шығу' : 'Толық экран'}
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {isFullscreen ? 'Кішірейту' : 'Толық экран'}
              </span>
            </button>
          </div>
        </div>

        <div
          className={`relative w-full bg-[#090612] ${
            isFullscreen ? 'flex-1 min-h-0' : 'h-[460px] sm:h-[520px] lg:h-[580px]'
          }`}
        >
          {!isLoaded && (
            <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#090612] px-6 text-center text-white">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500/30 border-t-cyan-400" />
              <div>
                <p className="font-display text-[15px] font-semibold">
                  {activeTour.title} жүктелуде...
                </p>
                <p className="mt-1 text-[12.5px] text-slate-400">
                  Едендегі шеңберлерді басып залдар арасында жүріп, 3D-планды айналдыра аласың.
                </p>
              </div>
            </div>
          )}

          <iframe
            key={`${activeTour.id}-${reloadKey}`}
            src={activeTour.embedUrl}
            title={`${activeTour.title} — виртуалды 3D-тур`}
            onLoad={() => setIsLoaded(true)}
            allow="xr-spatial-tracking *; fullscreen *; gyroscope *; accelerometer *"
            allowFullScreen
            loading="lazy"
            className="h-full w-full border-0"
          />
        </div>

        <div className="border-t border-white/10 bg-[#0d091c]/90 px-4 py-3 text-[12.5px] text-slate-300 sm:px-5">
          {activeTour.description}
        </div>
      </div>

      {/* Comparison: 360° Panorama vs Walkable Virtual Tour */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="glass-panel p-5">
          <div className="flex items-center gap-2 text-white">
            <Globe2 className="h-4 w-4 text-violet-300" />
            <h3 className="font-display text-[15.5px] font-semibold">
              3D панорама (бір нүкте)
            </h3>
          </div>
          <p className="mt-2 text-[13px] leading-[1.6] text-slate-300">
            Бір тұрақты нүктеде тұрып жан-жаққа (360°) айнала қарау. Басқа бөлмеге немесе залға «жүру» мүмкіндігі жоқ.
          </p>
        </div>

        <div className="glass-panel p-5">
          <div className="flex items-center gap-2 text-white">
            <Footprints className="h-4 w-4 text-cyan-300" />
            <h3 className="font-display text-[15.5px] font-semibold">
              Виртуалды тур (қозғалу + 3D-план)
            </h3>
          </div>
          <p className="mt-2 text-[13px] leading-[1.6] text-slate-300">
            Бірнеше нүкте мен залды байланыстырады: едендегі маркерлерді басып жүруге, жақындатуға және ғимараттың 3D-макетін (Dollhouse) көруге болады.
          </p>
        </div>
      </div>

      {/* Additional Kazakhstan Tours */}
      <div className="glass-panel p-5 sm:p-6">
        <div className="mb-4">
          <h2 className="font-display text-[16.5px] font-semibold text-white">
            Қазақстан бойынша қосымша турлар
          </h2>
          <p className="mt-0.5 text-[13px] text-slate-400">
            Бұл ресурстар қауіпсіздік саясатына байланысты бөлек қойындыда ашылады.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {EXTERNAL_KZ_TOURS.map((item) => (
            <a
              key={item.title}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.04] p-4 transition-all hover:border-violet-400/40 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <div>
                <p className="text-[11.5px] font-medium text-cyan-300">{item.location}</p>
                <p className="mt-1 font-display text-[15px] font-semibold text-white">
                  {item.title}
                </p>
                <p className="mt-1 text-[12.5px] leading-[1.55] text-slate-300">
                  {item.description}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-semibold text-violet-300 group-hover:text-white">
                <span>Бөлек қойындыда ашу</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
