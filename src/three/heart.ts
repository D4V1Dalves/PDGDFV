import * as THREE from 'three';

// Contorno clássico do coração (curva paramétrica), normalizado para ~2 unidades de altura
export function heartPoints(steps = 160): THREE.Vector2[] {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts.push(new THREE.Vector2(x / 16, y / 16));
  }
  return pts;
}

export type HeartData = {
  geometry: THREE.ExtrudeGeometry;
  outline: THREE.Vector2[];
  offset: THREE.Vector3;
  depth: number;
};

export function buildHeart(): HeartData {
  const outline = heartPoints();
  const shape = new THREE.Shape(outline);
  const depth = 0.42;
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.32,
    bevelSize: 0.22,
    bevelSegments: 14,
    curveSegments: 96,
  });
  geometry.computeBoundingBox();
  const offset = new THREE.Vector3();
  geometry.boundingBox!.getCenter(offset);
  geometry.translate(-offset.x, -offset.y, -offset.z);
  geometry.computeVertexNormals();
  return { geometry, outline, offset, depth };
}

function insidePolygon(x: number, y: number, poly: THREE.Vector2[]) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

// Pontos aleatórios dentro do volume do coração: os cristais nascem com a forma dele
export function sampleInsideHeart(count: number, data: HeartData, rng = Math.random) {
  const out: THREE.Vector3[] = [];
  const box = new THREE.Box2().setFromPoints(data.outline);
  const halfDepth = data.depth / 2 + 0.3;
  while (out.length < count) {
    const x = box.min.x + rng() * (box.max.x - box.min.x);
    const y = box.min.y + rng() * (box.max.y - box.min.y);
    if (!insidePolygon(x, y, data.outline)) continue;
    const z = (rng() * 2 - 1) * halfDepth;
    out.push(new THREE.Vector3(x - data.offset.x, y - data.offset.y, z));
  }
  return out;
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export { FASES } from './fases';
