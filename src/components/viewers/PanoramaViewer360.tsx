import { AlertCircle, Info, Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { detectSoftwareWebGL, toggleElementFullscreen } from '../../utils/webgl';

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
  imageUrl = '/assets/panoramas/museum.jpg',
  title = 'Тарих мұражайы · 360° панорама',
  slotId = 'slot-spherical-panorama',
}: PanoramaViewer360Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const resetViewRef = useRef<(() => void) | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [imageMeta, setImageMeta] = useState<ImageMeta | null>(null);
  const [retryCount, setRetryCount] = useState(0);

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
    let renderBusy = false;
    let renderDirty = false;
    let renderer: THREE.WebGLRenderer | null = null;
    let geometry: THREE.SphereGeometry | null = null;
    let material: THREE.MeshBasicMaterial | null = null;
    let texture: THREE.Texture | null = null;
    let resizeObserver: ResizeObserver | null = null;

    // Camera spherical view angles
    let lon = 180;
    let lat = 0;
    let fov = 72;
    let isPointerDown = false;
    let startX = 0;
    let startY = 0;
    let startLon = 180;
    let startLat = 0;
    let pinchStartDist = 0;
    let pinchStartFov = 72;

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
      scene.background = new THREE.Color(0x0f1f33);

      const camera = new THREE.PerspectiveCamera(fov, width / height, 1, 1100);

      geometry = new THREE.SphereGeometry(500, 60, 40);
      geometry.scale(-1, 1, 1);

      const activeRenderer = renderer;

      const updateCamera = () => {
        lat = Math.max(-85, Math.min(85, lat));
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
        lat = 0;
        fov = 72;
        camera.fov = fov;
        camera.updateProjectionMatrix();
        requestRender();
      };

      // Load panorama image and inspect resolution/ratio honestly
      const loader = new THREE.TextureLoader();
      loader.load(
        imageUrl,
        (loadedTex) => {
          if (disposed) {
            loadedTex.dispose();
            return;
          }
          const img = loadedTex.image as HTMLImageElement;
          const imgW = img?.naturalWidth || img?.width || 0;
          const imgH = img?.naturalHeight || img?.height || 1;
          const ratio = imgW / imgH;

          // Safely fit within device GPU MAX_TEXTURE_SIZE (e.g. 4096 on mobile / software WebGL)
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

      // Pointer & Touch controls for 360° look + zoom
      const dom = renderer.domElement;

      const onPointerDown = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return; // Handled by touch listeners for pinch support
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
        fov = THREE.MathUtils.clamp(fov + e.deltaY * 0.04, 35, 95);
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
          fov = THREE.MathUtils.clamp(pinchStartFov * scale, 35, 95);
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
        if (host) host.innerHTML = '';
      };
    } catch (err) {
      console.error('Panorama WebGL init error:', err);
      setErrorMessage('360° панорама көрінісін іске қосу мүмкін болмады.');
      setIsLoading(false);
    }
  }, [imageUrl, retryCount]);

  const handleToggleFullscreen = useCallback(async () => {
    const fs = await toggleElementFullscreen(containerRef.current);
    setIsFullscreen(fs);
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div
        ref={containerRef}
        id={slotId}
        data-three-module="spherical-panorama-viewer"
        className={`relative flex flex-col overflow-hidden rounded-[24px] border border-sky-200/80 bg-[#0f1f33] shadow-[0_20px_50px_-24px_rgba(14,116,174,0.24)] ${
          isFullscreen ? 'h-screen w-screen rounded-none border-0' : 'w-full'
        }`}
      >
        {/* Top overlay bar (no backdrop-filter over active WebGL) */}
        <div className="pointer-events-none absolute top-3.5 right-3.5 left-3.5 z-20 flex items-start justify-between gap-3">
          <div className="rounded-xl border border-white/25 bg-[rgba(15,31,51,0.78)] px-3.5 py-2 text-white shadow-sm">
            <p className="font-display text-[13.5px] font-semibold leading-tight">
              {title}
            </p>
            {imageMeta && (
              <p className="mt-0.5 font-mono-tabular text-[11px] text-sky-200">
                {imageMeta.width}×{imageMeta.height} px · пропорция {imageMeta.ratio.toFixed(2)}:1
              </p>
            )}
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => resetViewRef.current?.()}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/30 bg-[rgba(255,255,255,0.92)] px-3 text-[12.5px] font-medium text-slate-800 shadow-sm transition-colors hover:bg-white hover:text-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 whitespace-nowrap"
              title="Бастапқы бұрышқа оралу"
              aria-label="Көру бағытын қалпына келтіру"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Қалпына келтіру</span>
            </button>
            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/30 bg-[rgba(255,255,255,0.92)] text-slate-800 shadow-sm transition-colors hover:bg-white hover:text-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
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
          className={`relative w-full ${isFullscreen ? 'flex-1 min-h-0' : 'h-[360px] sm:h-[440px]'}`}
        >
          <div ref={canvasHostRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

          {isLoading && !errorMessage && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#0f1f33]">
              <div className="flex flex-col items-center gap-2.5 text-sky-100">
                <div className="h-7 w-7 animate-spin rounded-full border-2 border-sky-300/40 border-t-sky-300" />
                <p className="text-[13px] font-medium">Панорама жүктелуде...</p>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#0f1f33] px-6 text-center text-white">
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

        {/* Bottom instruction bar */}
        <div className="flex flex-col gap-1 border-t border-white/10 bg-[rgba(15,31,51,0.92)] px-4 py-3 text-[12.5px] text-sky-100/90 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <span>Тінтуірмен немесе саусақпен сүйреп жан-жаққа қараңыз</span>
          <span className="text-sky-200/80 whitespace-nowrap">
            Дөңгелек / қысу арқылы жақындату
          </span>
        </div>
      </div>

      {/* Honest resolution & aspect-ratio note in Kazakh */}
      {imageMeta && (imageMeta.isLowResolution || !imageMeta.isEquirectangularRatio) && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200/90 bg-amber-50/80 px-4 py-3.5 text-[13.5px] leading-[1.55] text-amber-950">
          <Info className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">
              {imageMeta.isEquirectangularRatio
                ? 'Алдын ала қарау ажыратымдылығы төмен'
                : 'Сурет пропорциясы толық 360°×180° equirectangular форматына сәйкес емес'}
            </p>
            <p className="mt-1 text-amber-900/90">
              Қазіргі файл ({imageMeta.width}×{imageMeta.height} px, қатынасы{' '}
              {imageMeta.ratio.toFixed(2)}:1) сфераның ішкі бетінде нақты 360° проекциясымен
              көрсетілген. Жоғары сапалы көрініс үшін кейінірек{' '}
              <code className="font-mono-tabular text-[12.5px] rounded bg-amber-100 px-1.5 py-0.5">
                public/assets/panoramas/museum.jpg
              </code>{' '}
              файлын кемінде 4096×2048 px (2:1) панорамаға ауыстырыңыз.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
