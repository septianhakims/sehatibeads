'use client';

// Semua manik katalog dalam satu grid, kamera ortografis dari depan (+z), latar transparan.
// Setelah cahaya siap, tiap sel dipotong jadi WebP dan disimpan di window.__manik untuk skrip render.

import { useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrthographicCamera } from '@react-three/drei';
import { getCatalog, isTali } from '@/catalog';
import type { Bead } from '@/catalog';
import { Bead3D } from '@/pack3d/beads3d';
import { Studio } from '@/pack3d/studio';

const CELL = 10;      // satuan dunia per sel
const PX = 160;       // piksel per gambar manik
const FILL = 0.94;    // lebar manik terhadap lebar gambar (sama dengan gambar lama: lingkaran r 30 dari 64)
const COLS = 8;
const WAIT_FRAMES = 30;
// Kubus huruf dimiringkan sedikit supaya sisi dan kedalamannya terlihat (lurus dari depan tampak rata).
const LETTER_TILT: [number, number, number] = [-0.18, 0.22, 0];
const LETTER_FIT = 0.85;

function Capture({ beads, rows }: { beads: Bead[]; rows: number }) {
  const gl = useThree(s => s.gl);
  useEffect(() => {
    let frame = 0;
    let raf = 0;
    const tick = () => {
      if (++frame < WAIT_FRAMES) { raf = requestAnimationFrame(tick); return; }
      const tile = document.createElement('canvas');
      tile.width = PX; tile.height = PX;
      const ctx = tile.getContext('2d')!;
      const out: Record<string, string> = {};
      beads.forEach((b, i) => {
        ctx.clearRect(0, 0, PX, PX);
        ctx.drawImage(gl.domElement, (i % COLS) * PX, Math.floor(i / COLS) * PX, PX, PX, 0, 0, PX, PX);
        out[b.id] = tile.toDataURL('image/webp', 0.92);
      });
      (window as unknown as { __manik?: Record<string, string> }).__manik = out;
      document.body.dataset.manikSiap = String(rows * COLS);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [gl, beads, rows]);
  return null;
}

export default function BakeScene() {
  // Tali kosong tidak punya gambar (digambar sebagai tali), jadi tidak dirender.
  const beads = getCatalog().beads.filter(b => !isTali(b));
  const rows = Math.ceil(beads.length / COLS);
  return (
    <div style={{ width: COLS * PX, height: rows * PX }}>
      <Canvas dpr={1} flat gl={{ preserveDrawingBuffer: true, alpha: true, antialias: true }}>
        <OrthographicCamera makeDefault manual left={0} right={COLS * CELL} top={rows * CELL} bottom={0} near={0.1} far={500} position={[0, 0, 100]} />
        <Studio />
        {beads.map((b, i) => (
          <group
            key={b.id}
            position={[(i % COLS) * CELL + CELL / 2, (rows - 1 - Math.floor(i / COLS)) * CELL + CELL / 2, 0]}
            scale={((CELL * FILL) / b.widthMm) * (b.letter ? LETTER_FIT : 1)}
          >
            <Bead3D bead={b} position={[0, 0, 0]} rotation={b.letter ? LETTER_TILT : [0, 0, 0]} />
          </group>
        ))}
        <Capture beads={beads} rows={rows} />
      </Canvas>
    </div>
  );
}
