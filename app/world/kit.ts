import * as THREE from "three";

const materials = new Map<string, THREE.MeshLambertMaterial>();
export function paint(color: string) {
  let material = materials.get(color);
  if (!material) materials.set(color, material = new THREE.MeshLambertMaterial({ color }));
  return material;
}
/** Materials that change while the page runs must not be shared. */
export const ownPaint = (color: string, options: THREE.MeshLambertMaterialParameters = {}) => new THREE.MeshLambertMaterial({ color, ...options });
export const clearPaint = () => { materials.forEach(material => material.dispose()); materials.clear(); };

type Paint = string | THREE.Material;
export function mesh(parent: THREE.Object3D, geometry: THREE.BufferGeometry, color: Paint, x = 0, y = 0, z = 0) {
  const part = new THREE.Mesh(geometry, typeof color === "string" ? paint(color) : color);
  part.position.set(x, y, z);
  part.castShadow = part.receiveShadow = true;
  parent.add(part);
  return part;
}
export const box = (parent: THREE.Object3D, color: Paint, w: number, h: number, d: number, x = 0, y = 0, z = 0) =>
  mesh(parent, new THREE.BoxGeometry(w, h, d), color, x, y, z);
export const cylinder = (parent: THREE.Object3D, color: Paint, r: number, h: number, x = 0, y = 0, z = 0, top = r) =>
  mesh(parent, new THREE.CylinderGeometry(top, r, h, 28), color, x, y, z);
export const ball = (parent: THREE.Object3D, color: Paint, r: number, x = 0, y = 0, z = 0) =>
  mesh(parent, new THREE.SphereGeometry(r, 28, 18), color, x, y, z);
export function group(parent: THREE.Object3D, x = 0, y = 0, z = 0) {
  const part = new THREE.Group();
  part.position.set(x, y, z);
  parent.add(part);
  return part;
}

export function picture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return new THREE.MeshLambertMaterial({ map });
}
