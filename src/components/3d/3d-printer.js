// 3D LAB — 3D-принтер. Origin: центр основания (y = 0).
// Файл 3d-printer-light.glb должен лежать рядом с этим модулем.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export function create3DPrinter(url = new URL('./3d-printer-light.glb', import.meta.url).href) {
  const group = new THREE.Group();
  group.name = 'printer3D';

  // группа возвращается сразу, модель появляется в ней после загрузки
  group.userData.ready = new GLTFLoader().loadAsync(url).then(({ scene: model }) => {
    const box = new THREE.Box3().setFromObject(model, true);
    const size = box.getSize(new THREE.Vector3());
    const scale = 1.4 / Math.max(size.x, size.y, size.z);
    const center = box.getCenter(new THREE.Vector3());
    model.scale.multiplyScalar(scale);
    model.position.sub(new THREE.Vector3(center.x, box.min.y, center.z).multiplyScalar(scale));
    group.add(model);
    return group;
  });
  group.userData.ready.catch((e) => console.error('3D-принтер не загрузился:', e));

  return group;
}
