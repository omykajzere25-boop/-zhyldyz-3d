import { AlertCircle, Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { create3DPrinter } from '../3d/3d-printer.js';
import { createPanoramicCamera } from '../3d/camera.js';
import { createCone, createCube, createCylinder, createSphere } from '../3d/shapes.js';
import { createVRHeadset } from '../3d/vr-headset.js';
import {
  createContactShadowTexture,
  detectSoftwareWebGL,
  disposeObject3D,
  toggleElementFullscreen,
} from '../../utils/webgl';

export type LabModelId =
  | 'cube'
  | 'sphere'
  | 'cylinder'
  | 'cone'
  | 'camera'
  | 'vr-headset'
  | '3d-printer';

interface ModelPreset {
  id: LabModelId;
  label: string;
  description: string;
  sourceFile: string;
  factory: () => THREE.Object3D;
  disposeMaterials: boolean;
  cameraPos: [number, number, number];
  target: [number, number, number];
  shadowScale: number;
  shadowY: number;
}

const MODEL_PRESETS: ModelPreset[] = [
  {
    id: 'cube',
    label: 'Текше',
    description: 'Алты тең квадрат жақтан тұратын базалық полигондық 3D примитив.',
    sourceFile: 'shapes.js · createCube()',
    factory: createCube,
    disposeMaterials: false,
    cameraPos: [2.1, 1.55, 2.35],
    target: [0, 0.5, 0],
    shadowScale: 2.1,
    shadowY: 0.002,
  },
  {
    id: 'sphere',
    label: 'Сфера',
    description: 'Экватор мен меридиан сызықтарымен белгіленген дөңгелек 3D нысан.',
    sourceFile: 'shapes.js · createSphere()',
    factory: createSphere,
    disposeMaterials: false,
    cameraPos: [2.05, 1.35, 2.25],
    target: [0, 0.5, 0],
    shadowScale: 1.85,
    shadowY: 0.002,
  },
  {
    id: 'cylinder',
    label: 'Цилиндр',
    description: 'Айналу денелеріне жататын, екі дөңгелек табанды геометриялық модель.',
    sourceFile: 'shapes.js · createCylinder()',
    factory: createCylinder,
    disposeMaterials: false,
    cameraPos: [2.1, 1.55, 2.35],
    target: [0, 0.5, 0],
    shadowScale: 1.95,
    shadowY: 0.002,
  },
  {
    id: 'cone',
    label: 'Конус',
    description: 'Төбе нүктесіне түйісетін бүйір бетті классикалық 3D пішін.',
    sourceFile: 'shapes.js · createCone()',
    factory: createCone,
    disposeMaterials: false,
    cameraPos: [2.05, 1.4, 2.3],
    target: [0, 0.48, 0],
    shadowScale: 1.85,
    shadowY: 0.002,
  },
  {
    id: 'camera',
    label: 'Камера',
    description: 'Штатив, панорамалық бас, объектив және артқы экраны бар 3D құрылғы.',
    sourceFile: 'camera.js · createPanoramicCamera()',
    factory: createPanoramicCamera,
    disposeMaterials: true,
    cameraPos: [1.85, 1.65, 2.75],
    target: [0, 0.85, 0],
    shadowScale: 2.3,
    shadowY: 0.002,
  },
  {
    id: 'vr-headset',
    label: 'VR-шлем',
    description: 'Иілген визор, қос линза, бекіткіш бау және артқы реттегіші бар 3D модель.',
    sourceFile: 'vr-headset.js · createVRHeadset()',
    factory: createVRHeadset,
    disposeMaterials: true,
    cameraPos: [1.85, 0.85, 2.45],
    target: [0, 0, 0],
    shadowScale: 2.5,
    shadowY: -0.45,
  },
  {
    id: '3d-printer',
    label: '3D-принтер',
    description: 'Экструдері, баспа үстелі және рамасы бар нақты 3D-принтердің GLB моделі.',
    sourceFile: '3d-printer-light.glb',
    factory: create3DPrinter,
    disposeMaterials: true,
    cameraPos: [2.25, 1.55, 2.55],
    target: [0, 0.65, 0],
    shadowScale: 2.3,
    shadowY: 0.002,
  },
];

interface ViewerRuntime {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  currentObject: THREE.Object3D | null;
  currentDisposeMaterials: boolean;
  loadToken: number;
  shadowMesh: THREE.Mesh;
  requestRender: () => void;
  setActiveModel: (preset: ModelPreset) => void;
  resetCamera: (preset: ModelPreset) => void;
}

interface ModelViewer3DProps {
  initialModel?: LabModelId;
  allowedModels?: LabModelId[];
  compact?: boolean;
  onModelSelect?: (id: LabModelId) => void;
  onUserInteract?: () => void;
}

export function ModelViewer3D({
  initialModel = 'cube',
  allowedModels,
  compact = false,
  onModelSelect,
  onUserInteract,
}: ModelViewer3DProps = {}) {
  const availablePresets = allowedModels
    ? MODEL_PRESETS.filter((m) => allowedModels.includes(m.id))
    : MODEL_PRESETS;
  const resolvedInitial = availablePresets.some((m) => m.id === initialModel)
    ? initialModel
    : availablePresets[0].id;

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const runtimeRef = useRef<ViewerRuntime | null>(null);
  const interactNotifiedRef = useRef(false);

  const [selectedId, setSelectedId] = useState<LabModelId>(resolvedInitial);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const activePreset = availablePresets.find((m) => m.id === selectedId) ?? availablePresets[0];

  // Track fullscreen changes cleanly
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  // Initialize Three.js WebGL scene once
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
    let envRT: THREE.WebGLRenderTarget | null = null;
    let shadowTexture: THREE.CanvasTexture | null = null;
    let shadowGeometry: THREE.PlaneGeometry | null = null;
    let shadowMaterial: THREE.MeshBasicMaterial | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let controls: OrbitControls | null = null;

    try {
      const isSoftwareGl = detectSoftwareWebGL();
      const width = host.clientWidth || 640;
      const height = host.clientHeight || 420;

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.96;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.touchAction = 'none';

      host.innerHTML = '';
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0c081a);

      // Studio environment reflections for metallic/clearcoat materials
      const pmrem = new THREE.PMREMGenerator(renderer);
      envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
      pmrem.dispose();

      // Balanced dark-studio lighting rig with crisp rim separation
      const hemi = new THREE.HemisphereLight(0xf8fafc, 0x3b2a6e, 1.45);
      const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.55);
      keyLight.position.set(-2.5, 4.2, 3.4);
      const rimLight = new THREE.DirectionalLight(0x67e8f9, 1.05);
      rimLight.position.set(3.2, 2.0, -3.0);
      const violetFill = new THREE.DirectionalLight(0xc084fc, 0.75);
      violetFill.position.set(-3.0, 1.4, -2.5);
      scene.add(hemi, keyLight, rimLight, violetFill);

      // Ground contact shadow plane
      shadowTexture = createContactShadowTexture();
      shadowGeometry = new THREE.PlaneGeometry(1, 1);
      shadowMaterial = new THREE.MeshBasicMaterial({
        map: shadowTexture,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      });
      const shadowMesh = new THREE.Mesh(shadowGeometry, shadowMaterial);
      shadowMesh.rotation.x = -Math.PI / 2;
      shadowMesh.renderOrder = -1;
      scene.add(shadowMesh);

      // Subtle violet-obsidian reference grid floor below contact shadow
      const grid = new THREE.GridHelper(6, 12, 0x7c3aed, 0x261a45);
      grid.position.y = -0.004;
      const gridMat = grid.material as THREE.Material;
      gridMat.transparent = true;
      gridMat.opacity = 0.6;
      scene.add(grid);

      const camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 50);

      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.07;
      controls.minDistance = 1.05;
      controls.maxDistance = 8.5;
      controls.enablePan = false;
      controls.maxPolarAngle = Math.PI * 0.92;

      const activeRenderer = renderer;
      const activeControls = controls;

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
          const needsMore = activeControls.update();
          activeRenderer.render(scene, camera);
          const done = () => {
            renderBusy = false;
            if (!disposed && (renderDirty || (activeControls.enableDamping && needsMore))) {
              requestRender();
            }
          };
          if (isSoftwareGl) afterDraw(done);
          else done();
        });
      };

      activeControls.addEventListener('change', requestRender);
      activeControls.addEventListener('start', () => {
        if (!interactNotifiedRef.current && onUserInteract) {
          interactNotifiedRef.current = true;
          onUserInteract();
        }
      });

      const runtime: ViewerRuntime = {
        scene,
        camera,
        controls: activeControls,
        currentObject: null,
        currentDisposeMaterials: false,
        loadToken: 0,
        shadowMesh,
        requestRender,
        resetCamera: (preset: ModelPreset) => {
          camera.position.set(...preset.cameraPos);
          activeControls.target.set(...preset.target);
          camera.zoom = Math.min(1, camera.aspect / 1.05);
          camera.updateProjectionMatrix();
          activeControls.update();
          requestRender();
        },
        setActiveModel: (preset: ModelPreset) => {
          const token = ++runtime.loadToken;
          setIsLoading(true);
          setErrorMessage(null);
          try {
            // Remove and cleanly dispose previous model
            if (runtime.currentObject) {
              scene.remove(runtime.currentObject);
              disposeObject3D(runtime.currentObject, {
                disposeMaterials: runtime.currentDisposeMaterials,
              });
              runtime.currentObject = null;
            }

            const model = preset.factory();
            scene.add(model);
            runtime.currentObject = model;
            runtime.currentDisposeMaterials = preset.disposeMaterials;

            // Ground shadow & grid position for centered models (e.g. VR headset)
            shadowMesh.scale.set(preset.shadowScale, preset.shadowScale, 1);
            shadowMesh.position.y = preset.shadowY;
            grid.position.y = preset.shadowY - 0.006;

            runtime.resetCamera(preset);

            const readyPromise = model.userData?.ready as Promise<unknown> | undefined;
            if (readyPromise && typeof readyPromise.then === 'function') {
              readyPromise
                .then(() => {
                  if (disposed || runtime.loadToken !== token) return;
                  requestRender();
                  setIsLoading(false);
                })
                .catch((err) => {
                  if (disposed || runtime.loadToken !== token) return;
                  console.error('Async model load error:', err);
                  setErrorMessage('3D модельді жүктеу кезінде қате орын алды.');
                  setIsLoading(false);
                });
            } else {
              setIsLoading(false);
            }
          } catch (err) {
            console.error('Model load error:', err);
            setErrorMessage('3D модельді жүктеу кезінде қате орын алды.');
            setIsLoading(false);
          }
        },
      };

      runtimeRef.current = runtime;

      const handleResize = () => {
        if (disposed || !host) return;
        const w = host.clientWidth || 1;
        const h = host.clientHeight || 1;
        activeRenderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.zoom = Math.min(1, camera.aspect / 1.05);
        camera.updateProjectionMatrix();
        requestRender();
      };

      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(host);

      // Load initial model immediately
      const initialPreset =
        MODEL_PRESETS.find((m) => m.id === selectedId) ?? MODEL_PRESETS[0];
      runtime.setActiveModel(initialPreset);
    } catch (err) {
      console.error('WebGL initialization error:', err);
      setErrorMessage(
        'WebGL 3D көрінісін іске қосу мүмкін болмады. Браузерде аппараттық үдетуді тексеріңіз.'
      );
      setIsLoading(false);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver?.disconnect();

      if (runtimeRef.current?.currentObject) {
        runtimeRef.current.scene.remove(runtimeRef.current.currentObject);
        disposeObject3D(runtimeRef.current.currentObject, {
          disposeMaterials: runtimeRef.current.currentDisposeMaterials,
        });
      }
      controls?.dispose();
      shadowTexture?.dispose();
      shadowGeometry?.dispose();
      shadowMaterial?.dispose();
      envRT?.dispose();
      renderer?.dispose();
      runtimeRef.current = null;
      if (host) host.innerHTML = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [retryCount]);

  // Swap model cleanly when user selects another preset
  useEffect(() => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    runtime.setActiveModel(activePreset);
  }, [activePreset]);

  const handleResetCamera = useCallback(() => {
    runtimeRef.current?.resetCamera(activePreset);
  }, [activePreset]);

  const handleToggleFullscreen = useCallback(async () => {
    const fs = await toggleElementFullscreen(containerRef.current);
    setIsFullscreen(fs);
  }, []);

  return (
    <div
      ref={containerRef}
      id="slot-glb-model-viewer"
      data-three-module="glb-model-viewer"
      className={`relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0c081a] shadow-[0_12px_40px_rgba(0,0,0,0.45)] ${
        isFullscreen ? 'h-screen w-screen rounded-none border-0' : 'w-full'
      }`}
    >
      {/* Top minimal overlay HUD (solid/rgba surface — no backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute top-3.5 right-3.5 left-3.5 z-20 flex items-start justify-between gap-3">
        <div className="rounded-xl border border-white/12 bg-[rgba(12,8,26,0.82)] px-3.5 py-2 shadow-sm">
          <p className="font-display text-[14px] font-semibold text-white leading-tight">
            {activePreset.label}
          </p>
          <p className="mt-0.5 text-[11.5px] text-cyan-200/80 font-mono-tabular">
            {activePreset.sourceFile}
          </p>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetCamera}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-[rgba(16,11,34,0.88)] px-3 text-[12.5px] font-medium text-slate-200 shadow-sm transition-colors hover:border-cyan-400/40 hover:bg-[rgba(26,18,52,0.95)] hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap"
            title="Камераны бастапқы күйге келтіру"
            aria-label="Камераны қалпына келтіру"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Қалпына келтіру</span>
          </button>
          <button
            type="button"
            onClick={handleToggleFullscreen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-[rgba(16,11,34,0.88)] text-slate-200 shadow-sm transition-colors hover:border-cyan-400/40 hover:bg-[rgba(26,18,52,0.95)] hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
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

      {/* Interactive WebGL canvas host */}
      <div
        className={`relative w-full ${
          isFullscreen
            ? 'flex-1 min-h-0'
            : compact
              ? 'h-[290px] sm:h-[340px]'
              : 'h-[360px] sm:h-[440px]'
        }`}
      >
        <div ref={canvasHostRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

        {/* Loading indicator */}
        {isLoading && !errorMessage && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#0c081a]">
            <div className="flex flex-col items-center gap-2.5">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-violet-500/30 border-t-cyan-400" />
              <p className="text-[13px] font-medium text-slate-300">
                3D модель жүктелуде...
              </p>
            </div>
          </div>
        )}

        {/* Error state with retry */}
        {errorMessage && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#0c081a] px-6 text-center">
            <AlertCircle className="h-8 w-8 text-rose-400" />
            <p className="max-w-sm text-[14px] font-medium text-slate-200">
              {errorMessage}
            </p>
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

      {/* Unified bottom control dock (solid rgba surface, no backdrop-filter over WebGL) */}
      <div className="border-t border-white/10 bg-[rgba(9,6,22,0.94)] px-4 py-3.5 sm:px-5">
        {availablePresets.length > 1 && (
          <div className="mb-2.5 flex flex-wrap items-center gap-1.5" role="tablist" aria-label="3D модельдерді таңдау">
            {availablePresets.map((preset) => {
              const isSelected = preset.id === selectedId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedId(preset.id);
                    onModelSelect?.(preset.id);
                  }}
                  className={`rounded-xl px-3.5 py-2 text-[13px] font-medium transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    isSelected
                      ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-[0_0_16px_rgba(124,58,237,0.45)]'
                      : 'border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.09] hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] text-slate-300">{activePreset.description}</p>
          <p className="text-[12px] text-slate-400 whitespace-nowrap shrink-0">
            Тінтуір / саусақпен айналдыру · Дөңгелекпен үлкейту
          </p>
        </div>
      </div>
    </div>
  );
}
