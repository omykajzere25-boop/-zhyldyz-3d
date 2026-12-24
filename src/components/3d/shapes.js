// 3D LAB — фигуры. Origin: центр основания, высота 1.
import * as THREE from 'three';

const glass = new THREE.MeshPhysicalMaterial({
  color: 0x9fd8f0, roughness: 0.08, metalness: 0.1, clearcoat: 1,
  transparent: true, opacity: 0.55, depthWrite: false
});
const edge = new THREE.LineBasicMaterial({ color: 0x14b8a6 });

function build(name, geometry) {
  geometry.translate(0, 0.5, 0);
  const mesh = new THREE.Mesh(geometry, glass);
  mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 30), edge));
  mesh.name = name;
  return mesh;
}

export const createCube = () => build('cube', new THREE.BoxGeometry(1, 1, 1));
export const createSphere = () => {
  const s = build('sphere', new THREE.SphereGeometry(0.5, 48, 32));
  // у сферы нет рёбер: добавляем экватор и меридиан
  const pts = new THREE.EllipseCurve(0, 0, 0.502, 0.502).getPoints(64);
  const ring = new THREE.BufferGeometry().setFromPoints(pts);
  const equator = new THREE.LineLoop(ring, edge);
  equator.rotation.x = Math.PI / 2;
  const meridian = new THREE.LineLoop(ring, edge);
  equator.position.y = meridian.position.y = 0.5;
  s.add(equator, meridian);
  return s;
};
export const createCylinder = () => build('cylinder', new THREE.CylinderGeometry(0.5, 0.5, 1, 48));
export const createCone = () => build('cone', new THREE.ConeGeometry(0.5, 1, 48));

export function createShapes() {
  const group = new THREE.Group();
  [createCube, createSphere, createCylinder, createCone].forEach((make, i) => {
    const m = make();
    m.position.x = (i - 1.5) * 1.5;
    group.add(m);
  });
  return group;
}
