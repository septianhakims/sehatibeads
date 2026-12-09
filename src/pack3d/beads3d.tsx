'use client';

// Manik 3D untuk three.js (animasi kemas). Satuan dunia = mm.
// Bentuk dari data katalog: huruf = kubus berhuruf, hati/bintang/ikan = bentuk timbul, lainnya = bola.

import { useMemo } from 'react';
import * as THREE from 'three';
import type { Bead } from '@/catalog';

// Permukaan manik. [Usulan Claude] Semua manik memakai 'mutiara' (satin) sampai ada data bahan per manik.
export type Finish = 'mutiara' | 'kaca' | 'doff';

// Noise halus untuk bump: permukaan manik asli tidak sempurna mulus.
let noiseTex: THREE.Texture | null = null;
function noise(): THREE.Texture {
  if (noiseTex) return noiseTex;
  const n = 128;
  const cv = document.createElement('canvas');
  cv.width = n; cv.height = n;
  const ctx = cv.getContext('2d')!;
  const img = ctx.createImageData(n, n);
  for (let i = 0; i < n * n; i++) {
    const v = 110 + Math.random() * 40;
    img.data.set([v, v, v, 255], i * 4);
  }
  ctx.putImageData(img, 0, 0);
  ctx.filter = 'blur(1px)';
  ctx.drawImage(cv, 0, 0);
  noiseTex = new THREE.CanvasTexture(cv);
  noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping;
  noiseTex.repeat.set(2, 2);
  return noiseTex;
}

const matCache = new Map<string, THREE.Material>();
export function beadMaterial(tone: string, finish: Finish): THREE.Material {
  const key = `${finish}:${tone}`;
  const hit = matCache.get(key);
  if (hit) return hit;
  const color = new THREE.Color(tone);
  let m: THREE.Material;
  if (finish === 'kaca') {
    m = new THREE.MeshPhysicalMaterial({
      color, transmission: 0.92, thickness: 4, roughness: 0.06, ior: 1.5,
      attenuationColor: color, attenuationDistance: 5, clearcoat: 1, clearcoatRoughness: 0.05,
    });
  } else if (finish === 'doff') {
    m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, bumpMap: noise(), bumpScale: 0.6 });
  } else {
    // Mutiara: kilap satin (sheen + clearcoat lembut) dan sedikit pelangi di tepi (iridescence).
    m = new THREE.MeshPhysicalMaterial({
      color, roughness: 0.26, metalness: 0,
      sheen: 1, sheenColor: color.clone().lerp(new THREE.Color('#ffffff'), 0.6), sheenRoughness: 0.35,
      clearcoat: 0.7, clearcoatRoughness: 0.22,
      iridescence: 0.35, iridescenceIOR: 1.35, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 480,
      bumpMap: noise(), bumpScale: 0.15,
    });
  }
  matCache.set(key, m);
  return m;
}

const letterCache = new Map<string, THREE.Material[]>();
function letterMaterials(letter: string): THREE.Material[] {
  const hit = letterCache.get(letter);
  if (hit) return hit;
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 128;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#4A3A3F';
  ctx.font = '600 84px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, 64, 70);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const face = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.2, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.12 });
  const side = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.2, emissive: '#ffffff', emissiveIntensity: 0.12 });
  // urutan muka BoxGeometry: +x, -x, +y, -y, +z, -z — huruf di depan (+z) dan belakang (-z)
  const mats = [side, side, side, side, face, face];
  letterCache.set(letter, mats);
  return mats;
}

// Bentuk timbul menghadap +z; geometrinya dinormalkan ke lebar 1 lalu diskalakan ke lebar manik.
function heartShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, -0.9);
  s.bezierCurveTo(-0.15, -0.65, -1, -0.25, -1, 0.25);
  s.bezierCurveTo(-1, 0.7, -0.55, 0.95, -0.25, 0.95);
  s.bezierCurveTo(-0.1, 0.95, 0, 0.82, 0, 0.7);
  s.bezierCurveTo(0, 0.82, 0.1, 0.95, 0.25, 0.95);
  s.bezierCurveTo(0.55, 0.95, 1, 0.7, 1, 0.25);
  s.bezierCurveTo(1, -0.25, 0.15, -0.65, 0, -0.9);
  return s;
}
function starShape(): THREE.Shape {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.45 : 1;
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    if (i === 0) s.moveTo(r * Math.cos(a), r * Math.sin(a)); else s.lineTo(r * Math.cos(a), r * Math.sin(a));
  }
  s.closePath();
  return s;
}
function fishShape(): THREE.Shape {
  // Badan lonjong menghadap kiri, ekor segitiga di kanan.
  const s = new THREE.Shape();
  s.moveTo(-1, 0);
  s.bezierCurveTo(-0.8, 0.5, 0.1, 0.55, 0.45, 0.1);
  s.lineTo(1, 0.45);
  s.lineTo(0.85, 0);
  s.lineTo(1, -0.45);
  s.lineTo(0.45, -0.1);
  s.bezierCurveTo(0.1, -0.55, -0.8, -0.5, -1, 0);
  return s;
}
const SHAPES: Record<string, () => THREE.Shape> = { hati: heartShape, bintang: starShape, ikan: fishShape };
const shapeCache = new Map<string, THREE.ExtrudeGeometry>();
function shapeGeometry(id: string): THREE.ExtrudeGeometry | null {
  const make = SHAPES[id];
  if (!make) return null;
  const hit = shapeCache.get(id);
  if (hit) return hit;
  const g = new THREE.ExtrudeGeometry(make(), { depth: 0.5, bevelEnabled: true, bevelThickness: 0.18, bevelSize: 0.12, bevelSegments: 6, curveSegments: 24 });
  g.center();
  // Skala ke lebar 1 (termasuk bevel), jadi di Bead3D cukup dikali lebar manik.
  g.computeBoundingBox();
  const size = new THREE.Vector3();
  g.boundingBox!.getSize(size);
  const k = 1 / Math.max(size.x, size.y);
  g.scale(k, k, k);
  shapeCache.set(id, g);
  return g;
}

const shapeMatCache = new Map<string, THREE.Material>();
function shapeMaterial(tone: string): THREE.Material {
  const hit = shapeMatCache.get(tone);
  if (hit) return hit;
  const m = new THREE.MeshPhysicalMaterial({ color: tone, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08 });
  shapeMatCache.set(tone, m);
  return m;
}

// Bahan tabung tali, warnanya ikut tali gelang (penting untuk gelang yang punya tali kosong).
const cordMatCache = new Map<string, THREE.Material>();
export function cordMaterial(color = '#f3eef0'): THREE.Material {
  const hit = cordMatCache.get(color);
  if (hit) return hit;
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.35, transparent: true, opacity: 0.85 });
  cordMatCache.set(color, m);
  return m;
}

// Satu manik. Sumbu lokal: x = arah tali (tangen), z = menghadap keluar/penonton, y = atas.
export function Bead3D({ bead, finish = 'mutiara', position, rotation }: {
  bead: Bead; finish?: Finish; position: [number, number, number]; rotation: [number, number, number];
}) {
  const w = bead.widthMm;
  const node = useMemo(() => {
    if (bead.category === 'tali') return null; // tali kosong: cukup tabung tali yang lewat di situ
    if (bead.letter) {
      return (
        <mesh castShadow receiveShadow material={letterMaterials(bead.letter)}>
          <boxGeometry args={[w * 0.92, w * 0.92, w * 0.92]} />
        </mesh>
      );
    }
    const shape = shapeGeometry(bead.id);
    if (shape) {
      return <mesh castShadow geometry={shape} material={shapeMaterial(bead.tone)} scale={w} />;
    }
    return (
      <mesh castShadow receiveShadow material={beadMaterial(bead.tone, bead.layer === 'hiasan' ? 'mutiara' : finish)}>
        <sphereGeometry args={[w / 2, 40, 24]} />
      </mesh>
    );
  }, [bead, finish, w]);
  return <group position={position} rotation={rotation}>{node}</group>;
}
