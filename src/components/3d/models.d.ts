import type * as THREE from 'three';

declare module './shapes.js' {
  export function createCube(): THREE.Mesh;
  export function createSphere(): THREE.Mesh;
  export function createCylinder(): THREE.Mesh;
  export function createCone(): THREE.Mesh;
  export function createShapes(): THREE.Group;
}

declare module './camera.js' {
  export function createPanoramicCamera(): THREE.Group;
}

declare module './vr-headset.js' {
  export function createVRHeadset(): THREE.Group;
}

declare module './3d-printer.js' {
  export function create3DPrinter(url?: string): THREE.Group;
}
