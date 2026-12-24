import {
  AlertCircle,
  Compass,
  ExternalLink,
  Info,
  Maximize2,
  Minimize2,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { type ChangeEvent, useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { detectSoftwareWebGL, toggleElementFullscreen } from '../../utils/webgl';

interface PanoramaScene {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  url: string;
  builtIn: boolean;
}

const BUILTIN_SCENES: PanoramaScene[] = [
  {
    id: 'baiterek-day',
    label: 'Бәйтерек · Күндіз',
    title: 'Астана, Бәйтерек және Нұржол бульвары · 360°',
    subtitle: 'Күндізгі панорама · Қазақстан',
    url: '/src/assets/images/baiterek_360_day_1798137796124.jpg',
    builtIn: true,
  },
  {
    id: 'baiterek-night',
    label: 'Бәйтерек · Түнгі Нұржол',
    title: 'Түнгі Бәйтерек пен Нұржол фонтандары · 360°',
    subtitle: 'Кешкі панорама · Астана',
    url: '/src/assets/images/baiterek_360_night_1798137796204.jpg',
    builtIn: true,
  },
];

interface PanoramaViewer360Props {
  imageUrl?: string;
  title?: string;
  slotId?: string;
}

interface ImageMeta {
  width: number;
  height: number;
  ratio: number;
  isEquirectangularRatio: boolean;
  isLowResolution: boolean;
}

export function PanoramaViewer360({
  imageUrl,
  title,
  slotId = 'slot-spherical-panorama',
}: PanoramaViewer360Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);
  const resetViewRef = useRef<(() => void) | null>(null);
  const zoomByRef = useRef<((deltaFov: number) => void) | null>(null);
  const autoRotateRef = useRef<boolean>(false);

  const [selectedSceneId, setSelectedSceneId] = useState<string>(BUILTIN_SCENES[0].id);
  const [activeImageUrl, setActiveImageUrl] = useState<string>(imageUrl ?? BUILTIN_SCENES[0].url);
  const [activeTitle, setActiveTitle] = useState<string>(title ?? BUILTIN_SCENES[0].title);
  const [isCustomUpload, setIsCustomUpload] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isAutoRotate, setIsAutoRotate] = useState(false);
  const [headingDeg, setHeadingDeg] = useState(0);
  const [imageMeta, setImageMeta] = useState<ImageMeta | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    autoRotateRef.current = isAutoRotate;
  }, [isAutoRotate]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const handleSelectScene = (scene: PanoramaScene) => {
    setSelectedSceneId(scene.id);
    setActiveImageUrl(scene.url);
    setActiveTitle(scene.title);
    setIsCustomUpload(false);
  };

  const handleUploadPanorama = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    const blobUrl = URL.createObjectURL(file);
    objectUrlRef.current = blobUrl;
    setSelectedSceneId('custom');
    setActiveImageUrl(blobUrl);
    setActiveTitle(file.name);
    setIsCustomUpload(true);
  };

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    setIsLoading(true);
    setErrorMessage(null);

    let disposed = false;
    let frameId = 0;
    let autoRotateTimer = 0;
    let renderBusy = false;
    let renderDirty = false;
    let renderer: THREE.WebGLRenderer | null = null;
    let geometry: THREE.SphereGeometry | null = null;
    let material: THREE.MeshBasicMaterial | null = null;
    let texture: THREE.Texture | null = null;
    let resizeObserver: ResizeObserver | null = null;

    // Face dead-center at Baiterek Tower (u = 0.5 on inverted SphereGeometry)
    let lon = 180;
    let lat = 2;
    let fov = 68;
    let isPointerDown = false;
    let startX = 0;
    let startY = 0;
    let startLon = 180;
    let startLat = 2;
    let pinchStartDist = 0;
    let pinchStartFov = 68;

    const target = new THREE.Vector3();

    try {
      const isSoftwareGl = detectSoftwareWebGL();
      const width = host.clientWidth || 640;
      const height = host.clientHeight || 420;

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.touchAction = 'none';

      host.innerHTML = '';
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x161030);

      const camera = new THREE.PerspectiveCamera(fov, width / height, 1, 1100);

      geometry = new THREE.SphereGeometry(500, 64, 42);
      geometry.scale(-1, 1, 1);

      const activeRenderer = renderer;

      const updateHeading = () => {
        const normalized = Math.round(((lon - 180) % 360 + 360) % 360);
        setHeadingDeg(normalized);
      };

      const updateCamera = () => {
        lat = Math.max(-72, Math.min(72, lat));
        const phi = THREE.MathUtils.degToRad(90 - lat);
        const theta = THREE.MathUtils.degToRad(lon);
        target.set(
          500 * Math.sin(phi) * Math.cos(theta),
          500 * Math.cos(phi),
          500 * Math.sin(phi) * Math.sin(theta)
        );
        camera.lookAt(target);
      };

      const afterDraw = (cb: () => void) => {
        const gl = activeRenderer.getContext() as WebGL2RenderingContext;
        if (gl && typeof gl.fenceSync === 'function') {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (disposed) {
              if (sync) gl.deleteSync(sync);
              return;
            }
            const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
            if (state === gl.UNSIGNALED) {
              frameId = window.setTimeout(poll, 5);
            } else {
              if (sync) gl.deleteSync(sync);
              frameId = window.setTimeout(cb, 80);
            }
          };
          frameId = window.setTimeout(poll, 5);
        } else {
          frameId = window.setTimeout(cb, 80);
        }
      };

      const requestRender = () => {
        if (disposed) return;
        if (renderBusy) {
          renderDirty = true;
          return;
        }
        renderBusy = true;
        frameId = window.requestAnimationFrame(() => {
          if (disposed) return;
          renderDirty = false;
          updateCamera();
          activeRenderer.render(scene, camera);
          updateHeading();
          const done = () => {
            renderBusy = false;
            if (!disposed && renderDirty) requestRender();
          };
          if (isSoftwareGl) afterDraw(done);
          else done();
        });
      };

      resetViewRef.current = () => {
        lon = 180;
        lat = 2;
        fov = 68;
        camera.fov = fov;
        camera.updateProjectionMatrix();
        requestRender();
      };

      zoomByRef.current = (deltaFov: number) => {
        fov = THREE.MathUtils.clamp(fov + deltaFov, 36, 92);
        camera.fov = fov;
        camera.updateProjectionMatrix();
        requestRender();
      };

      // Gentle auto-rotation loop when toggled on by student
      autoRotateTimer = window.setInterval(() => {
        if (disposed || isPointerDown || !autoRotateRef.current) return;
        lon += 0.25;
        requestRender();
      }, 45);

      const loader = new THREE.TextureLoader();
      loader.load(
        activeImageUrl,
        (loadedTex) => {
          if (disposed) {
            loadedTex.dispose();
            return;
          }
          const img = loadedTex.image as HTMLImageElement;
          const imgW = img?.naturalWidth || img?.width || 0;
          const imgH = img?.naturalHeight || img?.height || 1;
          const ratio = imgW / imgH;

          const maxTexSize = activeRenderer.capabilities.maxTextureSize || 4096;
          if (imgW > maxTexSize || imgH > maxTexSize) {
            const scale = Math.min(maxTexSize / imgW, maxTexSize / imgH);
            const targetW = Math.floor(imgW * scale);
            const targetH = Math.floor(imgH * scale);
            const resizeCanvas = document.createElement('canvas');
            resizeCanvas.width = targetW;
            resizeCanvas.height = targetH;
            const ctx = resizeCanvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(img, 0, 0, targetW, targetH);
              loadedTex.dispose();
              texture = new THREE.CanvasTexture(resizeCanvas);
            } else {
              texture = loadedTex;
            }
          } else {
            texture = loadedTex;
          }

          texture.colorSpace = THREE.SRGBColorSpace;
          texture.minFilter = THREE.LinearFilter;
          texture.magFilter = THREE.LinearFilter;
          texture.generateMipmaps = false;
          // Use mirrored wrapping on wide panoramas so turning around feels seamless
          texture.wrapS = Math.abs(ratio - 2) < 0.08
            ? THREE.ClampToEdgeWrapping
            : THREE.MirroredRepeatWrapping;
          texture.anisotropy = activeRenderer.capabilities.getMaxAnisotropy();
          texture.needsUpdate = true;

          setImageMeta({
            width: imgW,
            height: imgH,
            ratio,
            isEquirectangularRatio: Math.abs(ratio - 2) < 0.08,
            isLowResolution: imgW < 1500,
          });

          material = new THREE.MeshBasicMaterial({ map: texture });
          const sphere = new THREE.Mesh(geometry!, material);
          scene.add(sphere);

          setIsLoading(false);
          requestRender();
        },
        undefined,
        () => {
          if (disposed) return;
          setErrorMessage('Панорама суретін жүктеу мүмкін болмады. Файл жолын тексеріңіз.');
          setIsLoading(false);
        }
      );

      const dom = renderer.domElement;

      const onPointerDown = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;
        isPointerDown = true;
        startX = e.clientX;
        startY = e.clientY;
        startLon = lon;
        startLat = lat;
        dom.setPointerCapture(e.pointerId);
      };

      const onPointerMove = (e: PointerEvent) => {
        if (!isPointerDown || e.pointerType === 'touch') return;
        const speed = 0.14 * (fov / 75);
        lon = (startX - e.clientX) * speed + startLon;
        lat = (e.clientY - startY) * speed + startLat;
        requestRender();
      };

      const onPointerUp = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;
        isPointerDown = false;
        try {
          dom.releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      };

      const onWheel = (e: WheelEvent) => {
        e.preventDefault();
        fov = THREE.MathUtils.clamp(fov + e.deltaY * 0.04, 36, 92);
        camera.fov = fov;
        camera.updateProjectionMatrix();
        requestRender();
      };

      const getTouchDist = (t1: Touch, t2: Touch) =>
        Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

      const onTouchStart = (e: TouchEvent) => {
        if (e.touches.length === 1) {
          isPointerDown = true;
          startX = e.touches[0].clientX;
          startY = e.touches[0].clientY;
          startLon = lon;
          startLat = lat;
        } else if (e.touches.length === 2) {
          isPointerDown = false;
          pinchStartDist = getTouchDist(e.touches[0], e.touches[1]);
          pinchStartFov = fov;
        }
      };

      const onTouchMove = (e: TouchEvent) => {
        e.preventDefault();
        if (e.touches.length === 1 && isPointerDown) {
          const speed = 0.18 * (fov / 75);
          lon = (startX - e.touches[0].clientX) * speed + startLon;
          lat = (e.touches[0].clientY - startY) * speed + startLat;
          requestRender();
        } else if (e.touches.length === 2 && pinchStartDist > 0) {
          const dist = getTouchDist(e.touches[0], e.touches[1]);
          const scale = pinchStartDist / Math.max(dist, 1);
          fov = THREE.MathUtils.clamp(pinchStartFov * scale, 36, 92);
          camera.fov = fov;
          camera.updateProjectionMatrix();
          requestRender();
        }
      };

      const onTouchEnd = () => {
        isPointerDown = false;
        pinchStartDist = 0;
      };

      dom.addEventListener('pointerdown', onPointerDown);
      dom.addEventListener('pointermove', onPointerMove);
      dom.addEventListener('pointerup', onPointerUp);
      dom.addEventListener('pointercancel', onPointerUp);
      dom.addEventListener('wheel', onWheel, { passive: false });
      dom.addEventListener('touchstart', onTouchStart, { passive: true });
      dom.addEventListener('touchmove', onTouchMove, { passive: false });
      dom.addEventListener('touchend', onTouchEnd);

      const handleResize = () => {
        if (disposed || !host) return;
        const w = host.clientWidth || 1;
        const h = host.clientHeight || 1;
        activeRenderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        requestRender();
      };

      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(host);

      return () => {
        disposed = true;
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
        window.clearInterval(autoRotateTimer);
        resizeObserver?.disconnect();
        dom.removeEventListener('pointerdown', onPointerDown);
        dom.removeEventListener('pointermove', onPointerMove);
        dom.removeEventListener('pointerup', onPointerUp);
        dom.removeEventListener('pointercancel', onPointerUp);
        dom.removeEventListener('wheel', onWheel);
        dom.removeEventListener('touchstart', onTouchStart);
        dom.removeEventListener('touchmove', onTouchMove);
        dom.removeEventListener('touchend', onTouchEnd);
        geometry?.dispose();
        material?.dispose();
        texture?.dispose();
        renderer?.dispose();
        resetViewRef.current = null;
        zoomByRef.current = null;
        if (host) host.innerHTML = '';
      };
    } catch (err) {
      console.error('Panorama WebGL init error:', err);
      setErrorMessage('360° панорама көрінісін іске қосу мүмкін болмады.');
      setIsLoading(false);
    }
  }, [activeImageUrl, retryCount]);

  const handleToggleFullscreen = useCallback(async () => {
    const fs = await toggleElementFullscreen(containerRef.current);
    setIsFullscreen(fs);
  }, []);

  const compassLabel =
    headingDeg < 45 || headingDeg >= 315
      ? 'С (Бәйтерек)'
      : headingDeg < 135
        ? 'Ш'
        : headingDeg < 225
          ? 'О'
          : 'Б';

  return (
    <div className="flex flex-col gap-4">
      {/* Interactive Scene Switcher Above Viewer */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="360° панорама таңдау"
          className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/15 bg-[#1e1740]/80 p-1.5 backdrop-blur-md"
        >
          {BUILTIN_SCENES.map((scene) => {
            const isSelected = selectedSceneId === scene.id;
            const Icon = scene.id === 'baiterek-day' ? Sun : Moon;
            return (
              <button
                key={scene.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectScene(scene)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  isSelected
                    ? scene.id === 'baiterek-day'
                      ? 'bg-gradient-to-r from-amber-500 via-orange-400 to-cyan-500 text-white shadow-[0_6px_20px_-6px_rgba(245,158,11,0.65)]'
                      : 'bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-500 text-white shadow-[0_6px_20px_-6px_rgba(168,85,247,0.75)]'
                    : 'text-slate-200 hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{scene.label}</span>
              </button>
            );
          })}
        </div>

        <p className="inline-flex items-center gap-1.5 text-[12.5px] text-cyan-200">
          <Compass className="h-4 w-4 text-cyan-300" />
          <span>Тікелей сабақ ішінде айналдырып көр!</span>
        </p>
      </div>

      {/* Main 360° Sphere Viewer */}
      <div
        ref={containerRef}
        id={slotId}
        data-three-module="spherical-panorama-viewer"
        className={`relative flex flex-col overflow-hidden rounded-2xl border border-violet-300/25 bg-[#161030] shadow-[0_18px_46px_rgba(7,4,22,0.55)] ${
          isFullscreen ? 'h-screen w-screen rounded-none border-0' : 'w-full'
        }`}
      >
        {/* Top overlay bar (no backdrop-filter over active WebGL) */}
        <div className="pointer-events-none absolute top-3.5 right-3.5 left-3.5 z-20 flex flex-wrap items-start justify-between gap-3">
          <div className="rounded-xl border border-white/20 bg-[rgba(22,16,48,0.82)] px-3.5 py-2 text-white shadow-sm">
            <p className="font-display text-[13.5px] font-semibold leading-tight">
              {activeTitle}
            </p>
            <p className="mt-0.5 font-mono-tabular text-[11px] text-cyan-200">
              Бағыт: {headingDeg}° ({compassLabel})
              {imageMeta ? ` · ${imageMeta.width}×${imageMeta.height} px` : ''}
            </p>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsAutoRotate((v) => !v)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-[12.5px] font-medium shadow-sm transition-colors whitespace-nowrap ${
                isAutoRotate
                  ? 'border-cyan-400/50 bg-cyan-500/25 text-cyan-100'
                  : 'border-white/20 bg-[rgba(26,18,56,0.88)] text-slate-100 hover:border-cyan-400/40 hover:text-cyan-200'
              }`}
              title={isAutoRotate ? 'Автоайналуды тоқтату' : 'Автоайналуды қосу'}
              aria-label={isAutoRotate ? 'Автоайналуды тоқтату' : 'Автоайналуды қосу'}
            >
              {isAutoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{isAutoRotate ? 'Тоқтату' : 'Автоайналу'}</span>
            </button>

            <button
              type="button"
              onClick={() => zoomByRef.current?.(-10)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-[rgba(26,18,56,0.88)] text-slate-100 shadow-sm transition-colors hover:border-cyan-400/40 hover:text-cyan-200"
              title="Жақындату"
              aria-label="Жақындату"
            >
              <ZoomIn className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => zoomByRef.current?.(10)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-[rgba(26,18,56,0.88)] text-slate-100 shadow-sm transition-colors hover:border-cyan-400/40 hover:text-cyan-200"
              title="Алыстату"
              aria-label="Алыстату"
            >
              <ZoomOut className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => resetViewRef.current?.()}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/20 bg-[rgba(26,18,56,0.88)] px-3 text-[12.5px] font-medium text-slate-100 shadow-sm transition-colors hover:border-cyan-400/40 hover:text-cyan-200 whitespace-nowrap"
              title="Бастапқы бұрышқа оралу"
              aria-label="Көру бағытын қалпына келтіру"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Бастапқы</span>
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-[rgba(26,18,56,0.88)] text-slate-100 shadow-sm transition-colors hover:border-cyan-400/40 hover:text-cyan-200"
              title={isFullscreen ? 'Толық экраннан шығу' : 'Толық экран'}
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

        {/* Interactive sphere viewport */}
        <div
          className={`relative w-full ${
            isFullscreen ? 'flex-1 min-h-0' : 'h-[390px] sm:h-[470px] lg:h-[510px]'
          }`}
        >
          <div ref={canvasHostRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

          {isLoading && !errorMessage && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#161030]">
              <div className="flex flex-col items-center gap-2.5 text-slate-200">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-400/35 border-t-cyan-300" />
                <p className="text-[13.5px] font-medium">Бәйтерек панорамасы жүктелуде...</p>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#161030] px-6 text-center text-white">
              <AlertCircle className="h-8 w-8 text-rose-400" />
              <p className="max-w-sm text-[14px] text-slate-200">{errorMessage}</p>
              <button
                type="button"
                onClick={() => setRetryCount((c) => c + 1)}
                className="btn-spatial-primary rounded-xl px-4 py-2 text-[13px] font-semibold"
              >
                Қайта жүктеу
              </button>
            </div>
          )}
        </div>

        {/* Bottom instruction & upload dock */}
        <div className="flex flex-col gap-2.5 border-t border-white/12 bg-[rgba(18,13,41,0.95)] px-4 py-3 text-[12.5px] text-slate-200 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <span>
            Тінтуірмен / саусақпен айналдырыңыз · дөңгелекпен үлкейтіңіз · Бәйтерек дәл алдыңызда!
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/18 bg-white/[0.08] px-3 py-1.5 text-[12px] font-medium text-white transition-colors hover:border-cyan-400/45 hover:bg-white/[0.14] whitespace-nowrap"
            >
              <Upload className="h-3.5 w-3.5 text-cyan-300" />
              <span>Өз 360° фотоңды ашу</span>
            </button>

            <a
              href="https://www.google.com/maps?q=51.1282,71.4305&layer=c&cbll=51.1282,71.4305"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/18 bg-white/[0.08] px-3 py-1.5 text-[12px] font-medium text-white transition-colors hover:border-violet-400/45 hover:bg-white/[0.14] whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5 text-violet-300" />
              <span>Google Street View</span>
            </a>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleUploadPanorama}
            />
          </div>
        </div>
      </div>

      {/* Show ratio note only for user-uploaded mismatched images */}
      {isCustomUpload && imageMeta && !imageMeta.isEquirectangularRatio && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/12 px-4 py-3.5 text-[13.5px] leading-[1.55] text-amber-100">
          <Info className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-300" />
          <p>
            Жүктелген сурет ({imageMeta.width}×{imageMeta.height} px, қатынасы{' '}
            {imageMeta.ratio.toFixed(2)}:1) 2:1 equirectangular форматынан сәл өзгеше, бірақ
            сфералық түрде бейнеленді.
          </p>
        </div>
      )}
    </div>
  );
}
