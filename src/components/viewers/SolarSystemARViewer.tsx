import '@google/model-viewer';
import {
  AlertCircle,
  Info,
  Maximize2,
  Minimize2,
  RefreshCw,
  RotateCcw,
  Smartphone,
  Upload,
} from 'lucide-react';
import { type ChangeEvent, useCallback, useEffect, useRef, useState } from 'react';
import type { ModelViewerElement } from '../../types/model-viewer';
import { toggleElementFullscreen } from '../../utils/webgl';

const DEFAULT_MODEL_URL = '/assets/models/3d-printer-light.glb';
const DEFAULT_MODEL_NAME = '3d-printer-light.glb';

type AssetStatus = 'ready' | 'error';

export function SolarSystemARViewer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<ModelViewerElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);

  const [assetStatus, setAssetStatus] = useState<AssetStatus>('ready');
  const [modelSrc, setModelSrc] = useState<string>(DEFAULT_MODEL_URL);
  const [modelLabel, setModelLabel] = useState<string>(DEFAULT_MODEL_NAME);
  const [isCustomFile, setIsCustomFile] = useState(false);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [arFeedback, setArFeedback] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const resetToDefaultModel = useCallback(() => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setModelSrc(DEFAULT_MODEL_URL);
    setModelLabel(DEFAULT_MODEL_NAME);
    setIsCustomFile(false);
    setAssetStatus('ready');
    setIsModelLoaded(false);
    setArFeedback(null);
    setRetryCount((c) => c + 1);
  }, []);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  // Attach official model-viewer lifecycle events (and handle already-cached loads)
  useEffect(() => {
    const el = viewerRef.current;
    if (!el || !modelSrc) return;

    const onLoad = () => {
      setIsModelLoaded(true);
      setAssetStatus('ready');
    };
    const onError = () => {
      setIsModelLoaded(false);
      setAssetStatus('error');
    };

    if (el.loaded) {
      onLoad();
    } else {
      setIsModelLoaded(false);
    }

    el.addEventListener('load', onLoad);
    el.addEventListener('error', onError);
    return () => {
      el.removeEventListener('load', onLoad);
      el.removeEventListener('error', onError);
    };
  }, [modelSrc, retryCount]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const handleLocalFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    const blobUrl = URL.createObjectURL(file);
    objectUrlRef.current = blobUrl;
    setModelSrc(blobUrl);
    setModelLabel(file.name);
    setIsCustomFile(true);
    setAssetStatus('ready');
    setIsModelLoaded(false);
    setArFeedback(null);
  };

  const handleActivateAR = async () => {
    const el = viewerRef.current;
    if (!el || !modelSrc) {
      setArFeedback(
        `AR режимін іске қосу үшін алдымен ${DEFAULT_MODEL_NAME} файлы жүктелуі қажет.`
      );
      return;
    }

    if (el.canActivateAR && typeof el.activateAR === 'function') {
      try {
        setArFeedback(null);
        await el.activateAR();
      } catch {
        setArFeedback(
          'Бұл құрылғыда нақты AR сессиясын іске қосу мүмкін болмады. Қалыпты 3D көрініс қолжетімді.'
        );
      }
    } else {
      setArFeedback(
        'Бұл құрылғы немесе браузер AR режимін (WebXR / Scene Viewer / Quick Look) қолдамайды. Қазір кәдімгі 3D қарау режимі жұмыс істеп тұр — нақты AR үшін ARCore/ARKit қолдайтын смартфоннан ашыңыз.'
      );
    }
  };

  const handleResetView = () => {
    const el = viewerRef.current;
    if (!el) return;
    el.cameraOrbit = '0deg 75deg auto';
    el.cameraTarget = 'auto auto auto';
    el.fieldOfView = 'auto';
    el.jumpCameraToGoal?.();
  };

  const handleToggleFullscreen = useCallback(async () => {
    const fs = await toggleElementFullscreen(containerRef.current);
    setIsFullscreen(fs);
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <div
        ref={containerRef}
        className={`relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0d091c] shadow-[0_12px_40px_rgba(0,0,0,0.45)] ${
          isFullscreen ? 'h-screen w-screen rounded-none border-0' : 'w-full'
        }`}
      >
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#090616]/90 px-4 py-3 sm:px-5">
          <div>
            <p className="font-display text-[14.5px] font-semibold text-white">
              3D-принтер · Google &lt;model-viewer&gt;
            </p>
            <p className="font-mono-tabular text-[11.5px] text-slate-400">
              {modelSrc ? modelLabel : DEFAULT_MODEL_URL}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {modelSrc && (
              <button
                type="button"
                onClick={handleResetView}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.06] px-3 text-[12.5px] font-medium text-slate-200 transition-colors hover:border-cyan-400/40 hover:bg-white/[0.1] hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap"
                aria-label="Камераны қалпына келтіру"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Қалпына келтіру</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-white/[0.06] text-slate-200 transition-colors hover:border-cyan-400/40 hover:bg-white/[0.1] hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              aria-label={isFullscreen ? 'Толық экраннан шығу' : 'Толық экран'}
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Viewer Stage */}
        <div
          className={`relative w-full bg-[radial-gradient(circle_at_50%_40%,rgba(124,58,237,0.16),rgba(13,9,28,1)_70%)] ${
            isFullscreen ? 'flex-1 min-h-0' : 'h-[360px] sm:h-[440px]'
          }`}
        >
          {assetStatus === 'error' && (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center">
              <AlertCircle className="h-8 w-8 text-rose-400" />
              <p className="max-w-sm text-[14px] font-medium text-slate-200">
                3D модельді оқу кезінде қате шықты. Қайта жүктеп көріңіз немесе басқа .glb / .gltf файлын таңдаңыз.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={resetToDefaultModel}
                  className="btn-spatial-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-semibold"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Қайта жүктеу</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-spatial-secondary rounded-xl px-4 py-2 text-[13px] font-medium"
                >
                  Басқа GLB таңдау
                </button>
              </div>
            </div>
          )}

          {modelSrc && assetStatus !== 'error' && (
            <>
              <model-viewer
                key={`${modelSrc}-${retryCount}`}
                ref={viewerRef}
                src={modelSrc}
                alt="3D-принтердің үш өлшемді моделі"
                ar
                ar-modes="webxr scene-viewer quick-look"
                ar-scale="auto"
                camera-controls
                touch-action="pan-y"
                shadow-intensity="0.8"
                exposure="1.1"
                loading="eager"
                style={{ width: '100%', height: '100%', backgroundColor: 'transparent' }}
              />
              {!isModelLoaded && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0d091c]/85">
                  <div className="flex flex-col items-center gap-2 text-slate-300">
                    <div className="h-7 w-7 animate-spin rounded-full border-2 border-violet-500/30 border-t-cyan-400" />
                    <p className="text-[13px] font-medium">3D модель жүктелуде...</p>
                  </div>
                </div>
              )}
            </>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept=".glb,.gltf"
            className="hidden"
            onChange={handleLocalFileUpload}
          />
        </div>

        {/* Bottom action dock */}
        <div className="flex flex-col gap-3 border-t border-white/10 bg-[#090616]/90 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleActivateAR}
              className="btn-spatial-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13.5px] font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <Smartphone className="h-4 w-4" />
              <span>AR режимінде көру</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-spatial-secondary inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-[13px] font-medium whitespace-nowrap"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Басқа GLB</span>
            </button>

            {isCustomFile && (
              <button
                type="button"
                onClick={resetToDefaultModel}
                className="btn-spatial-secondary inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-[13px] font-medium whitespace-nowrap"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>3D-принтерге оралу</span>
              </button>
            )}
          </div>

          <p className="text-[12.5px] text-slate-400">
            WebXR / Scene Viewer / Quick Look · 3D қарау қосалқы режим ретінде
          </p>
        </div>
      </div>

      {/* AR availability feedback banner (honest Kazakh message) */}
      {arFeedback && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-cyan-400/25 bg-cyan-500/10 px-4 py-3.5 text-[13.5px] leading-[1.55] text-cyan-100"
        >
          <Info className="mt-0.5 h-4.5 w-4.5 shrink-0 text-cyan-300" />
          <p>{arFeedback}</p>
        </div>
      )}

      {/* Brief VR vs AR educational comparison */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="glass-panel p-5">
          <h3 className="font-display text-[16px] font-semibold text-white">
            VR — Виртуалды шындық
          </h3>
          <p className="mt-2 text-[13.5px] leading-[1.6] text-slate-300">
            Қолданушыны толықтай цифрлық 3D ортаға енгізеді. Арнайы VR-шлем (мысалы, «3D модельдеу» бөліміндегі VR-шлем моделі) қолданылады.
          </p>
        </div>
        <div className="glass-panel p-5">
          <h3 className="font-display text-[16px] font-semibold text-white">
            AR — Толықтырылған шындық
          </h3>
          <p className="mt-2 text-[13.5px] leading-[1.6] text-slate-300">
            Нақты қоршаған ортаның үстіне 3D нысандарды (мысалы, 3D-принтер моделін) смартфон немесе планшет камерасы арқылы орналастырады.
          </p>
        </div>
      </div>
    </div>
  );
}
