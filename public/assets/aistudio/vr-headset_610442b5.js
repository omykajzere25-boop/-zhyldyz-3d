// 3D LAB — VR-шлем. Центр модели в (0,0,0), лицевая панель смотрит в +Z.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function createVRHeadset() {
  const mat = (color, roughness, metalness, extra = {}) =>
    new THREE.MeshPhysicalMaterial({ color, roughness, metalness, ...extra });
  const white = mat(0xf2f5f7, 0.28, 0.05, { clearcoat: 0.8 });
  const silver = mat(0xc9d1d9, 0.35, 0.85);
  const ice = mat(0xbfe0f4, 0.35, 0.15, { clearcoat: 0.5 });
  const dark = mat(0x17313f, 0.25, 0.2);
  const foam = mat(0x52697a, 0.95, 0);
  const cyan = mat(0x22d3ee, 0.3, 0.1, { emissive: 0x22d3ee, emissiveIntensity: 0.6 });
  const glass = mat(0x14b8a6, 0.04, 0.35, { clearcoat: 1, transparent: true, opacity: 0.6, depthWrite: false });

  const group = new THREE.Group();
  group.name = 'vrHeadset';
  const model = new THREE.Group();
  group.add(model);

  const add = (name, geometry, material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geometry, material);
    m.name = name;
    m.position.set(x, y, z);
    model.add(m);
    return m;
  };

  // изгиб вокруг лица: края уходят назад
  const bend = (g, z = 0) => {
    g.translate(0, 0, z);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - 0.38 * p.getX(i) ** 2);
    g.computeVertexNormals();
    return g;
  };
  const slab = (w, h, d, r, z) => {
    // густая сетка, чтобы изгиб получился плавным
    const g = new THREE.BoxGeometry(w, h, d, 40, 16, d > 0.1 ? 10 : 3);
    const p = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
    const inner = new THREE.Vector3(w / 2 - r, h / 2 - r, d / 2 - r);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      c.copy(v).clamp(inner.clone().negate(), inner);
      v.sub(c).setLength(r).add(c);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    return bend(g, z);
  };

  add('shell', slab(1.16, 0.56, 0.34, 0.15, 0.08), white);
  add('frontRim', slab(1.06, 0.47, 0.05, 0.024, 0.248), silver);
  add('visorBase', slab(1.0, 0.41, 0.04, 0.019, 0.266), dark);
  add('visorGlass', slab(0.98, 0.39, 0.04, 0.019, 0.285), glass);
  add('accent', slab(0.42, 0.014, 0.014, 0.006, 0.312), cyan, 0, -0.14);
  add('innerPlate', slab(1.0, 0.43, 0.03, 0.014, -0.095), dark);

  // мягкая накладка: трубка по контуру лица
  const contour = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const q = (t) => Math.sign(t) * Math.abs(t) ** 0.5; // суперэллипс
    const x = 0.47 * q(Math.cos(a));
    contour.push(new THREE.Vector3(x, 0.2 * q(Math.sin(a)), -0.15 - 0.38 * x * x));
  }
  add('facePad', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(contour, true), 128, 0.065, 16, true), foam);

  for (const x of [-0.2, 0.2]) {
    const z = -0.125 - 0.38 * x * x;
    add('lensHousing', new THREE.CylinderGeometry(0.13, 0.13, 0.04, 48), silver, x, 0, z).rotation.x = Math.PI / 2;
    add('lensRing', new THREE.TorusGeometry(0.115, 0.012, 16, 48), cyan, x, 0, z - 0.024);
    const dome = new THREE.SphereGeometry(0.105, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    dome.rotateX(-Math.PI / 2);
    dome.scale(1, 1, 0.35);
    add('lens', dome, glass, x, 0, z - 0.022);
  }

  // лента: брусок, изогнутый по кривой в плоскости XZ
  const strap = (points, height, thickness, material, y = 0) => {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, y, z)));
    const g = new THREE.BoxGeometry(1, height, thickness, 96, 1, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = THREE.MathUtils.clamp(p.getX(i) + 0.5, 0, 1);
      const c = curve.getPointAt(u), t = curve.getTangentAt(u), o = p.getZ(i);
      p.setXYZ(i, c.x - t.z * o, c.y + p.getY(i), c.z + t.x * o);
    }
    g.computeVertexNormals();
    add('strap', g, material);
  };
  for (const s of [-1, 1]) {
    strap([[0.55 * s, -0.06], [0.63 * s, -0.35], [0.56 * s, -0.72], [0.34 * s, -0.95], [0.13 * s, -1.02]],
      0.14, 0.04, ice);
    add('pivot', new THREE.CylinderGeometry(0.105, 0.105, 0.07, 40), silver, 0.575 * s, 0, -0.08).rotation.z = Math.PI / 2;
    add('pivotCap', new THREE.TorusGeometry(0.065, 0.01, 12, 40), cyan, 0.613 * s, 0, -0.08).rotation.y = Math.PI / 2;
    add('buckle', new RoundedBoxGeometry(0.08, 0.18, 0.13, 4, 0.025), white, 0.615 * s, 0, -0.47);
  }
  add('backPad', new RoundedBoxGeometry(0.34, 0.26, 0.09, 4, 0.04), white, 0, 0, -1.03);
  add('dial', new THREE.CylinderGeometry(0.075, 0.075, 0.05, 40), silver, 0, 0, -1.09).rotation.x = Math.PI / 2;
  add('dialRing', new THREE.TorusGeometry(0.045, 0.008, 12, 40), cyan, 0, 0, -1.118);

  // центрируем по габаритам
  model.position.sub(new THREE.Box3().setFromObject(model, true).getCenter(new THREE.Vector3()));
  return group;
}
