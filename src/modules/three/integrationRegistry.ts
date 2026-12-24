import type { ThreeIntegrationKind } from '../../types/lesson';

/**
 * Future Three.js module lifecycle contract.
 * Part 01 defines the architecture only — actual WebGL/Three.js viewers
 * will register their implementations here in subsequent parts.
 */
export interface ThreeViewerMountOptions {
  container: HTMLElement;
  assetUrl?: string;
  onReady?: () => void;
  onError?: (error: Error) => void;
}

export interface ThreeViewerInstance {
  resize: () => void;
  resetCamera: () => void;
  dispose: () => void;
}

export type ThreeViewerFactory = (
  options: ThreeViewerMountOptions
) => Promise<ThreeViewerInstance> | ThreeViewerInstance;

export interface ThreeModuleDescriptor {
  kind: ThreeIntegrationKind;
  slotId: string;
  modulePath: string;
  title: string;
  expectedAssets: string;
}

export const THREE_MODULE_SLOTS: Record<ThreeIntegrationKind, ThreeModuleDescriptor> = {
  'glb-model-viewer': {
    kind: 'glb-model-viewer',
    slotId: 'slot-glb-model-viewer',
    modulePath: 'src/modules/three/viewers/glbModelViewer.ts',
    title: 'GLB 3D Model Viewer',
    expectedAssets: '.glb / .gltf үш өлшемді модель файлдары',
  },
  'spherical-panorama-viewer': {
    kind: 'spherical-panorama-viewer',
    slotId: 'slot-spherical-panorama',
    modulePath: 'src/modules/three/viewers/sphericalPanoramaViewer.ts',
    title: '360° Spherical Panorama Viewer',
    expectedAssets: 'Эквидистантты 360° панорама кескіндері (2:1)',
  },
  'virtual-tour-engine': {
    kind: 'virtual-tour-engine',
    slotId: 'slot-virtual-tour',
    modulePath: 'src/modules/three/viewers/virtualTourEngine.ts',
    title: 'Interactive Virtual Tour',
    expectedAssets: 'Сахналар графы мен өтпе нүктелері (hotspot JSON)',
  },
};

const registry = new Map<ThreeIntegrationKind, ThreeViewerFactory>();

export function registerThreeViewer(
  kind: ThreeIntegrationKind,
  factory: ThreeViewerFactory
): void {
  registry.set(kind, factory);
}

export function getRegisteredThreeViewer(
  kind: ThreeIntegrationKind
): ThreeViewerFactory | undefined {
  return registry.get(kind);
}

export function isThreeViewerReady(kind: ThreeIntegrationKind): boolean {
  return registry.has(kind);
}
