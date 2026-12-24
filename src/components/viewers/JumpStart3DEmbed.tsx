import { Box, ExternalLink, Maximize2, Minimize2, RotateCw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toggleElementFullscreen } from '../../utils/webgl';

const JUMPSTART_URL = 'https://maxsikorski.github.io/jumpstart-3d/';

interface JumpStart3DEmbedProps {
  compact?: boolean;
  onActivate?: () => void;
}

export function JumpStart3DEmbed({ compact = false, onActivate }: JumpStart3DEmbedProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    onActivate?.();
  }, [onActivate]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    const fs = await toggleElementFullscreen(containerRef.current);
    setIsFullscreen(fs);
  }, []);

  const handleReload = useCallback(() => {
    setIsLoaded(false);
    setReloadKey((prev) => prev + 1);
  }, []);

  const stageHeightClass = isFullscreen
    ? 'flex-1 min-h-0'
    : compact
      ? 'h-[500px] sm:h-[580px]'
      : 'h-[560px] sm:h-[660px] lg:h-[720px]';

  return (
    <div
      ref={containerRef}
      className={`glass-panel relative flex flex-col overflow-hidden ${
        isFullscreen ? 'h-screen w-screen rounded-none border-0' : 'w-full'
      }`}
    >
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0d091c]/90 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-violet-400/30 bg-violet-500/15 text-cyan-300">
            <Box className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-[14px] font-semibold text-white truncate">
              JumpStart 3D — 3D модельдеу конструкторы
            </p>
            <p className="text-[11.5px] text-slate-400 truncate">
              Өз 3D моделіңді құрастырып, STL / STEP / OBJ / 3MF форматында жүктеп алуға болады
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleReload}
            className="btn-spatial-secondary inline-flex h-8.5 items-center gap-1.5 rounded-lg px-3 text-[12px] font-medium whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            aria-label="Конструкторды қайта жүктеу"
            title="Қайта жүктеу"
          >
            <RotateCw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Қайта жүктеу</span>
          </button>

          <a
            href={JUMPSTART_URL}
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
            aria-label={isFullscreen ? 'Толық экраннан шығу' : 'Толық экран'}
            title={isFullscreen ? 'Толық экраннан шығу' : 'Толық экран'}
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

      {/* Embedded JumpStart 3D stage */}
      <div className={`relative w-full bg-[#090612] ${stageHeightClass}`}>
        {!isLoaded && (
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#090612] px-6 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500/30 border-t-cyan-400" />
            <div>
              <p className="font-display text-[15px] font-semibold text-white">
                JumpStart 3D жүктелуде...
              </p>
              <p className="mt-1 text-[12.5px] text-slate-400">
                Алғашқы жүктеу бірнеше секунд алуы мүмкін. Жұмыс істеуге ыңғайлы болу үшін «Толық экран» батырмасын басуға болады.
              </p>
            </div>
          </div>
        )}

        <iframe
          key={reloadKey}
          src={JUMPSTART_URL}
          title="JumpStart 3D — 3D модельдеу конструкторы"
          onLoad={() => setIsLoaded(true)}
          allow="fullscreen; clipboard-read; clipboard-write"
          sandbox="allow-scripts allow-same-origin allow-downloads allow-popups allow-forms allow-modals"
          className="h-full w-full border-0"
        />
      </div>

      {/* Subtle footer note */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#0d091c]/90 px-4 py-2 text-[12px] text-slate-400 sm:px-5">
        <span>Егер конструктор толық ашылмаса, «Бөлек ашу» батырмасын пайдаланыңыз.</span>
        <span className="font-mono-tabular text-[11.5px] text-slate-500">
          maxsikorski.github.io/jumpstart-3d
        </span>
      </div>
    </div>
  );
}
