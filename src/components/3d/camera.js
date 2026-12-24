// 3D LAB — панорамная камера на штативе. Origin: пол под центром штатива, объектив смотрит в +Z.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function createPanoramicCamera() {
  const mat = (color, roughness, metalness, extra = {}) =>
    new THREE.MeshPhysicalMaterial({ color, roughness, metalness, ...extra });
  const white = mat(0xf2f5f7, 0.3, 0.05, { clearcoat: 0.6 });
  const silver = mat(0xc9d1d9, 0.4, 0.85);
  const ice = mat(0xcfe8f7, 0.25, 0.2, { clearcoat: 1 });
  const dark = mat(0x17313f, 0.15, 0.3, { clearcoat: 1 });
  const cyan = mat(0x22d3ee, 0.3, 0.1, { emissive: 0x22d3ee, emissiveIntensity: 0.6 });
  const glass = mat(0x14b8a6, 0.03, 0.2, { clearcoat: 1, transparent: true, opacity: 0.55, depthWrite: false });

  const group = new THREE.Group();
  group.name = 'panoramicCamera';

  const add = (name, geometry, material, x = 0, y = 0, z = 0, parent = group) => {
    const m = new THREE.Mesh(geometry, material);
    m.name = name;
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const cyl = (r, h, r2 = r) => new THREE.CylinderGeometry(r, r2, h, 40);
  const box = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 4, r);

  // цилиндр между двумя точками (для ножек)
  const rod = (a, b, r, material) => {
    const dir = b.clone().sub(a);
    const m = add('leg', cyl(r, dir.length()), material);
    m.position.copy(a).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  };

  // штатив
  const hubY = 0.98;
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3; // одна ножка спереди
    const top = new THREE.Vector3(Math.sin(a) * 0.05, hubY, Math.cos(a) * 0.05);
    const foot = new THREE.Vector3(Math.sin(a) * 0.5, 0.035, Math.cos(a) * 0.5);
    const mid = top.clone().lerp(foot, 0.55);
    rod(top, mid, 0.024, silver);
    rod(mid, foot, 0.017, silver);
    add('clamp', new THREE.SphereGeometry(0.031, 24, 16), ice, mid.x, mid.y, mid.z);
    add('foot', new THREE.SphereGeometry(0.035, 24, 16), dark, foot.x, foot.y, foot.z);
  }
  add('hub', cyl(0.085, 0.08), white, 0, hubY);
  add('column', cyl(0.028, 0.2), silver, 0, 1.11);
  add('panHead', cyl(0.095, 0.05), white, 0, 1.225);
  add('panRing', new THREE.TorusGeometry(0.096, 0.007, 12, 48), cyan, 0, 1.225).rotation.x = Math.PI / 2;

  // корпус
  add('body', box(0.56, 0.34, 0.22, 0.05), white, 0, 1.42);
  add('grip', box(0.11, 0.32, 0.25, 0.04), ice, -0.225, 1.42);
  add('topPlate', box(0.22, 0.05, 0.16, 0.02), silver, 0.02, 1.6);

  // объектив: части вдоль оси Z
  const lens = (name, geometry, material, z) => add(name, geometry, material, 0.04, 1.42, z);
  const tube = (name, r, h, material, z) => {
    lens(name, cyl(r, h), material, z).rotation.x = Math.PI / 2;
  };
  tube('lensBase', 0.145, 0.06, silver, 0.135);
  tube('lensBarrel', 0.125, 0.08, white, 0.2);
  tube('lensFront', 0.11, 0.03, dark, 0.245);
  lens('lensRim', new THREE.TorusGeometry(0.11, 0.014, 16, 64), silver, 0.262);
  lens('lensRing', new THREE.TorusGeometry(0.135, 0.006, 12, 64), cyan, 0.168);
  const dome = new THREE.SphereGeometry(0.096, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  dome.rotateX(Math.PI / 2);
  dome.scale(1, 1, 0.45);
  lens('lensGlass', dome, glass, 0.262);

  // экран и кнопки сзади и сверху
  add('screenFrame', box(0.33, 0.23, 0.014, 0.006), silver, 0.05, 1.42, -0.112);
  add('screen', box(0.3, 0.2, 0.012, 0.005), dark, 0.05, 1.42, -0.118);
  [1.49, 1.42, 1.35].forEach((y, i) =>
    add('button', cyl(0.022, 0.02), i ? silver : cyan, -0.18, y, -0.128).rotation.x = Math.PI / 2);
  add('shutter', cyl(0.033, 0.035), silver, -0.19, 1.6);
  add('shutterTop', cyl(0.022, 0.012), cyan, -0.19, 1.622);
  add('dial', cyl(0.045, 0.035), ice, 0.19, 1.6);

  return group;
}
