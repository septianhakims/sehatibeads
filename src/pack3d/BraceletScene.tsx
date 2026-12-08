'use client';

// Gelang 3D tergeletak di meja dan berputar pelan; customer bisa menggeser untuk memutar.
// Dipakai di editor lewat tombol "Lihat 3D". Satuan dunia = mm. Dimuat lewat import dinamis.

import { useMemo, useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { findBead } from '@/catalog';
import type { Catalog, Strand } from '@/catalog';
import { frontCenterMm } from '@/card/drape';
import { Bead3D } from './beads3d';
import { hasWebGL } from './webgl';

const cordMat = new THREE.MeshStandardMaterial({ color: '#f3eef0', roughness: 0.35, transparent: true, opacity: 0.85 });

function Studio() {
  return (
    <Environment resolution={256}>
      <Lightformer form="rect" intensity={3.2} position={[0, 80, 20]} scale={[110, 110, 1]} />
      <Lightformer form="rect" intensity={2} position={[-90, 30, 40]} scale={[70, 50, 1]} />
      <Lightformer form="rect" intensity={1.4} position={[90, 20, 60]} scale={[60, 40, 1]} />
      <Lightformer form="ring" intensity={2.5} position={[40, 60, 90]} scale={22} />
      <Lightformer form="rect" color="#fff0f4" intensity={1} position={[0, -60, 0]} scale={[140, 140, 1]} />
    </Environment>
  );
}

// Lingkar gelang = jumlah lebar manik. Bagian depan (menghadap kamera) = pusat hiasan, sama seperti di kartu.
function Ring({ strand, catalog }: { strand: Strand; catalog: Catalog }) {
  const placed = useMemo(() => {
    const beads = strand.items.map(it => findBead(catalog, it.beadId));
    const total = beads.reduce((s, b) => s + b.widthMm, 0);
    const R = total / (2 * Math.PI);
    const center = frontCenterMm(strand, catalog);
    const out: { key: string; bead: (typeof beads)[number]; pos: [number, number, number]; rot: [number, number, number] }[] = [];
    let cum = 0;
    for (let i = 0; i < beads.length; i++) {
      const b = beads[i];
      const mid = cum + b.widthMm / 2;
      cum += b.widthMm;
      const th = Math.PI / 2 - (2 * Math.PI * (mid - center)) / total;
      const h = b.letter ? b.widthMm * 0.46 : b.widthMm / 2;
      out.push({ key: strand.items[i].uid, bead: b, pos: [R * Math.cos(th), h, R * Math.sin(th)], rot: [0, Math.PI / 2 - th, 0] });
    }
    return { out, R };
  }, [strand, catalog]);
  const cord = useMemo(() => {
    const pts = placed.out.map(p => new THREE.Vector3(...p.pos));
    if (pts.length < 2) return null;
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), Math.max(64, pts.length * 6), 0.32, 8, true);
  }, [placed]);
  return (
    <group>
      {placed.out.map(p => <Bead3D key={p.key} bead={p.bead} position={p.pos} rotation={p.rot} />)}
      {cord && <mesh geometry={cord} material={cordMat} />}
    </group>
  );
}

export function BraceletScene({ strand, catalog }: { strand: Strand; catalog: Catalog }) {
  const [supported] = useState(hasWebGL);
  if (!supported) {
    return (
      <div className="flex h-full w-full items-center justify-center px-6 text-center text-sm text-ink/60">
        HP ini belum bisa menampilkan 3D. Coba buka di Chrome terbaru.
      </div>
    );
  }
  // Kamera mundur sesuai besar gelang supaya gelang kecil dan besar sama-sama pas di layar.
  const total = strand.items.reduce((s, it) => s + findBead(catalog, it.beadId).widthMm, 0);
  const R = Math.max(18, total / (2 * Math.PI));
  return (
    <Canvas flat shadows="percentage" dpr={[1, 2]} camera={{ position: [0, R * 2.4, R * 3.4], fov: 34 }}>
      <color attach="background" args={['#FAF7F4']} />
      <Studio />
      <hemisphereLight args={['#ffffff', '#f3dfe4', 0.5]} />
      <directionalLight position={[-40, 90, 60]} intensity={1.4} />
      <Ring strand={strand} catalog={catalog} />
      <ContactShadows position={[0, 0, 0]} scale={R * 6} blur={2.4} opacity={0.5} far={20} resolution={512} color="#5a3540" />
      <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={0.7} minPolarAngle={0.15} maxPolarAngle={1.3} target={[0, 3, 0]} />
    </Canvas>
  );
}
