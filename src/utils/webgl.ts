import * as THREE from 'three';

/**
 * Detect software WebGL (SwiftShader, llvmpipe, WARP) from the GPU renderer string
 * so pixel ratio, shadows, and damping scale gracefully without changing scene content.
 */
export function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

/**
 * Safely dispose geometries, textures, and optionally materials inside a Three.js Object3D tree.
 * Set disposeMaterials=false for objects that share module-level materials (e.g., shapes.js).
 */
export function disposeObject3D(
  object: THREE.Object3D,
  options: { disposeMaterials?: boolean } = {}
): void {
  const { disposeMaterials = true } = options;
  const disposedGeometries = new Set<THREE.BufferGeometry>();
  const disposedMaterials = new Set<THREE.Material>();

  object.traverse((child) => {
    const mesh = child as THREE.Mesh & THREE.LineSegments & THREE.LineLoop;
    if (mesh.geometry && !disposedGeometries.has(mesh.geometry)) {
      disposedGeometries.add(mesh.geometry);
      mesh.geometry.dispose();
    }

    if (disposeMaterials && mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        if (disposedMaterials.has(mat)) continue;
        disposedMaterials.add(mat);
        const stdMat = mat as THREE.MeshStandardMaterial;
        stdMat.map?.dispose();
        stdMat.normalMap?.dispose();
        stdMat.roughnessMap?.dispose();
        stdMat.metalnessMap?.dispose();
        stdMat.emissiveMap?.dispose();
        mat.dispose();
      }
    }
  });
}

/**
 * Create a soft radial contact shadow texture for grounding 3D models cleanly on the stage.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.04,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, 'rgba(15, 45, 75, 0.28)');
    grad.addColorStop(0.55, 'rgba(15, 45, 75, 0.11)');
    grad.addColorStop(1, 'rgba(15, 45, 75, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export async function toggleElementFullscreen(element: HTMLElement | null): Promise<boolean> {
  if (!element) return false;
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return false;
    }
    if (element.requestFullscreen) {
      await element.requestFullscreen();
      return true;
    }
  } catch {
    return Boolean(document.fullscreenElement);
  }
  return false;
}
