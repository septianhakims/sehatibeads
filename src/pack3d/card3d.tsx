'use client';

// Kartu biasa 3D dengan gelang customer dililit lewat dua takik samping (sama seperti pratinjau 2D, spec 7.6).
// Satuan dunia = mm; pusat grup = pusat kartu, depan kartu menghadap +z.

import { useMemo } from 'react';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';
import { findBead } from '@/catalog';
import type { Catalog, Strand } from '@/catalog';
import { KARTU_BIASA as K } from '@/card/config';
import { coupleOffsets, drapeFront, frontCenterMm } from '@/card/drape';
import type { DrapedBead } from '@/card/drape';
import { Bead3D, cordMaterial } from './beads3d';

export const CARD_W = K.widthMm;
export const CARD_H = K.widthMm * K.aspect;
const CARD_T = 0.8;
const NOTCH_LX = (K.notchLeft.x - 0.5) * CARD_W;
const NOTCH_RX = (K.notchRight.x - 0.5) * CARD_W;
const NOTCH_Y = (0.5 - K.notchLeft.y) * CARD_H; // terhadap pusat kartu
const CHORD = NOTCH_RX - NOTCH_LX;

export type SwingRef = React.RefObject<THREE.Group | null>;

// Separuh gelang (depan atau belakang) dalam koordinat takik: x dari pusat kartu, y ke atas dari ujung takik, z keluar kartu.
function Half({ beads, catalog, x0, x1, y0, cordColor }: {
  beads: DrapedBead[]; catalog: Catalog; x0: number; x1: number; y0: number; cordColor?: string;
}) {
  const parts = useMemo(() => beads.map(b => {
    const bead = findBead(catalog, b.beadId);
    const r = bead.letter ? bead.widthMm * 0.46 : bead.widthMm / 2;
    return { key: b.uid, bead, pos: [x0 + b.x, y0 - b.y, r] as [number, number, number], rot: [0, 0, (-b.rotationDeg * Math.PI) / 180] as [number, number, number] };
  }), [beads, catalog, x0, y0]);
  const cord = useMemo(() => {
    const pts = [new THREE.Vector3(x0, y0, 0.6), ...parts.map(p => new THREE.Vector3(p.pos[0], p.pos[1], p.pos[2] * 0.9)), new THREE.Vector3(x1, y0, 0.6)];
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(64, pts.length * 6), 0.32, 8, false);
  }, [parts, x0, x1, y0]);
  return (
    <group>
      {parts.map(p => <Bead3D key={p.key} bead={p.bead} position={p.pos} rotation={p.rot} />)}
      <mesh geometry={cord} material={cordMaterial(cordColor)} />
    </group>
  );
}

// Kartu (depan + belakang) dengan satu gelang, atau dua gelang couple di takik yang sama.
// frontSwing/backSwing: grup yang diputar pada sumbu takik supaya gelang bisa berayun.
export function CardBody({ strands, catalog, frontSwing, backSwing }: {
  strands: Strand[]; catalog: Catalog; frontSwing: SwingRef; backSwing: SwingRef;
}) {
  // colorSpace sRGB diatur fiber saat dipasang sebagai map; anisotropi diatur saat dimuat.
  const tex = useTexture(K.image, t => { (Array.isArray(t) ? t : [t]).forEach(x => { x.anisotropy = 8; }); });
  const backTex = useMemo(() => {
    // Sisi belakang: siluet pink dengan bentuk kartu yang sama, tanpa logo.
    const img = tex.image as HTMLImageElement;
    const cv = document.createElement('canvas');
    cv.width = img.width; cv.height = img.height;
    const ctx = cv.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = '#FDDDE8';
    ctx.fillRect(0, 0, cv.width, cv.height);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [tex]);

  const halves = useMemo(() => {
    const offsets = coupleOffsets(strands, catalog, K.notchSlope);
    return strands.map((strand, i) => {
      const { dx, dy } = offsets[i];
      const total = strand.items.reduce((s, it) => s + findBead(catalog, it.beadId).widthMm, 0);
      const chord = CHORD + 2 * dx;
      return {
        x0: NOTCH_LX - dx, x1: NOTCH_RX + dx, y0: -dy,
        cordColor: catalog.cords.find(c => c.id === strand.cordId)?.swatch,
        front: drapeFront(strand, catalog, chord, K.sagMm).beads,
        // Separuh belakang = sisi seberang dari bagian depan.
        back: drapeFront(strand, catalog, chord, K.sagMm, frontCenterMm(strand, catalog) + total / 2).beads,
      };
    });
  }, [strands, catalog]);

  return (
    <group>
      <mesh position={[0, 0, CARD_T / 2]} receiveShadow castShadow>
        <planeGeometry args={[CARD_W, CARD_H]} />
        {/* emissive = warna cetak tetap asli; sisa cahaya memberi bayangan dan kilap kertas */}
        <meshStandardMaterial map={tex} color="#4a4a4a" emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.82} alphaTest={0.5} roughness={0.75} />
      </mesh>
      <mesh position={[0, 0, -CARD_T / 2]} rotation-y={Math.PI} receiveShadow castShadow>
        <planeGeometry args={[CARD_W, CARD_H]} />
        <meshStandardMaterial map={backTex} color="#4a4a4a" emissiveMap={backTex} emissive="#ffffff" emissiveIntensity={0.82} alphaTest={0.5} roughness={0.8} />
      </mesh>
      <group position={[0, NOTCH_Y, CARD_T / 2]}>
        <group ref={frontSwing}>
          {halves.map((h, i) => <Half key={i} beads={h.front} catalog={catalog} x0={h.x0} x1={h.x1} y0={h.y0} cordColor={h.cordColor} />)}
        </group>
      </group>
      {/* belakang: grup diputar 180°, jadi kiri-kanan tertukar (takik hampir simetris) */}
      <group position={[0, NOTCH_Y, -CARD_T / 2]} rotation-y={Math.PI}>
        <group ref={backSwing}>
          {halves.map((h, i) => <Half key={i} beads={h.back} catalog={catalog} x0={-h.x1} x1={-h.x0} y0={h.y0} cordColor={h.cordColor} />)}
        </group>
      </group>
    </group>
  );
}
