'use client';

// Animasi kemas (spec 7.7): kartu biasa berisi gelang customer turun masuk pouch zip (depan plastik bening,
// belakang holografik), zip menutup dari kiri ke kanan, lalu pouch berputar sekali memamerkan kilapnya.
// Satuan dunia = mm. Dimuat hanya lewat import dinamis (langkah kartu dan /kemas), karena three.js besar.

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import type { Catalog, Strand } from '@/catalog';
import { POUCH } from '@/card/config';
import { CARD_H, CardBody } from './card3d';

const W = POUCH.widthMm;
const H = POUCH.heightMm;
const SEAL = POUCH.sealMm;
const ZIP_Y = H / 2 - POUCH.zipFromTopMm;
const HOLE_Y = H / 2 - POUCH.holeFromTopMm;
const HOLE_R = POUCH.holeRadiusMm;
const BULGE = 13; // gembung badan pouch karena isi
const FLARE_FRONT = 26; // mulut pouch terbuka: bibir depan tertarik ke depan
const FLARE_BACK = 16;
const OPEN_FROM = ZIP_Y - 34;
const SEG_X = 44;
const SEG_Y = 64;

const CARD_START_Y = H / 2 + CARD_H / 2 + 6;
// Kartu berhenti di tengah ruang pouch (antara segel bawah dan zip), bukan di dasar.
const CARD_END_Y = (-H / 2 + SEAL + ZIP_Y) / 2;

// Lini waktu (detik). onDone dipanggil sekali pada T.done.
const T = { open: [0.2, 1.0], descend: [1.5, 3.1], pan: [1.2, 3.3], seal: [3.5, 4.7], spin: [5.0, 7.8], done: 8.0 } as const;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const seg = (t: number, [a, b]: readonly [number, number]) => clamp01((t - a) / (b - a));
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOutBack = (x: number) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
const smooth = (a: number, b: number, x: number) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };

// Kedalaman z satu titik panel. side = +1 depan, -1 belakang. open = seberapa lebar mulut di x ini (0..1).
function panelZ(x: number, y: number, side: 1 | -1, open: number): number {
  const hw = W / 2 - SEAL;
  const u = Math.abs(x) / hw;
  const fx = u >= 1 ? 0 : 1 - Math.pow(u, 6);
  const bottom = -H / 2 + SEAL;
  const top = ZIP_Y - 3;
  let gy = 0;
  if (y > bottom && y < top) {
    const v = (2 * y - (bottom + top)) / (top - bottom);
    gy = 1 - Math.pow(Math.abs(v), 6);
  }
  let z = BULGE * fx * gy;
  if (y > OPEN_FROM && open > 0) {
    const s = (y - OPEN_FROM) / (H / 2 - OPEN_FROM);
    const mouth = Math.max(0, 1 - Math.pow(Math.abs(x) / (W / 2), 3));
    z += open * (side > 0 ? FLARE_FRONT : FLARE_BACK) * s * s * mouth;
  }
  return side * (z + 0.15);
}

// Tekstur film plastik: kerutan lembut + dua rusuk zip (abu-abu = datar). 4 px per mm.
function filmTexture(): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = W * 4; cv.height = H * 4;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, cv.width, cv.height);
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 90; i++) {
    const x = rnd() * cv.width, y = rnd() * cv.height;
    const r = 30 + rnd() * 150;
    const light = rnd() > 0.5;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rnd() * Math.PI);
    ctx.scale(1, 0.25 + rnd() * 0.75); // lonjong = kesan kerutan
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, light ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.22)');
    g.addColorStop(1, 'rgba(128,128,128,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const zipPx = (H / 2 - ZIP_Y) * 4;
  ctx.fillStyle = '#e6e6e6';
  ctx.fillRect(SEAL * 4, zipPx - 7, cv.width - SEAL * 8, 4);
  ctx.fillRect(SEAL * 4, zipPx + 3, cv.width - SEAL * 8, 4);
  const t = new THREE.CanvasTexture(cv);
  t.anisotropy = 4;
  return t;
}

// Lubang gantung bulat di tengah atas: hitam = dibuang (alphaTest).
function holeTexture(): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = W * 4; cv.height = H * 4;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc((W / 2) * 4, (H / 2 - HOLE_Y) * 4, HOLE_R * 4, 0, Math.PI * 2);
  ctx.fill();
  return new THREE.CanvasTexture(cv);
}

function glowTexture(): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = 64; cv.height = 64;
  const ctx = cv.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,240,248,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Studio dengan lampu berwarna lembut: memberi pantulan pelangi pada film holo.
function HoloStudio() {
  return (
    <Environment resolution={256}>
      <color attach="background" args={['#8d8589']} />
      <Lightformer form="rect" intensity={3} position={[0, 80, 20]} scale={[110, 110, 1]} />
      <Lightformer form="rect" intensity={1.6} position={[-90, 30, 40]} scale={[70, 50, 1]} />
      <Lightformer form="ring" intensity={2.5} position={[40, 60, 90]} scale={22} />
      <Lightformer form="rect" color="#ffb3d6" intensity={2.4} position={[-80, 0, 70]} scale={[40, 100, 1]} />
      <Lightformer form="rect" color="#a6e9ff" intensity={2.4} position={[80, -10, 70]} scale={[40, 100, 1]} />
      <Lightformer form="rect" color="#d9c4ff" intensity={1.8} position={[0, -50, 80]} scale={[130, 30, 1]} />
      <Lightformer form="rect" color="#fff0f4" intensity={1} position={[0, -60, 0]} scale={[140, 140, 1]} />
    </Environment>
  );
}

function Packing({ strands, catalog, onDone }: { strands: Strand[]; catalog: Catalog; onDone?: () => void }) {
  const film = useMemo(() => filmTexture(), []);
  const hole = useMemo(() => holeTexture(), []);
  const glow = useMemo(() => glowTexture(), []);

  const pouch = useRef<THREE.Group>(null);
  const card = useRef<THREE.Group>(null);
  const frontPanel = useRef<THREE.Mesh>(null);
  const backPanel = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Sprite>(null);
  const frontSwing = useRef<THREE.Group>(null);
  const backSwing = useRef<THREE.Group>(null);
  const t0 = useRef<number | null>(null);
  const shapeKey = useRef('');
  const done = useRef(false);

  useFrame(state => {
    const now = state.clock.elapsedTime;
    if (t0.current === null) t0.current = now;
    const t = now - t0.current;

    // Mulut pouch: terbuka (sedikit memantul), lalu zip menutup dari kiri ke kanan.
    const mouth = easeOutBack(seg(t, T.open));
    const p = easeInOut(seg(t, T.seal));
    const sealX = -W / 2 - 15 + p * (W + 30);
    const openAt = (x: number) => mouth * smooth(sealX - 12, sealX + 12, x);

    const key = `${mouth.toFixed(3)}:${sealX.toFixed(2)}`;
    if (key !== shapeKey.current) {
      shapeKey.current = key;
      for (const [mesh, side] of [[frontPanel.current, 1], [backPanel.current, -1]] as const) {
        if (!mesh) continue;
        const pos = mesh.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i), y = pos.getY(i);
          pos.setZ(i, panelZ(x, y, side, openAt(x)));
        }
        pos.needsUpdate = true;
        mesh.geometry.computeVertexNormals();
      }
    }

    if (glowRef.current) {
      glowRef.current.position.set(sealX, ZIP_Y, panelZ(sealX, ZIP_Y, 1, openAt(sealX)) + 1.2);
      (glowRef.current.material as THREE.SpriteMaterial).opacity = 0.9 * Math.sin(Math.PI * p);
    }

    // Kartu turun masuk pouch; gelang berayun saat diangkat dan saat kartu berhenti.
    const d = easeInOut(seg(t, T.descend));
    if (card.current) {
      card.current.position.y = CARD_START_Y + (CARD_END_Y - CARD_START_Y) * d + 1.2 * Math.sin(2 * t) * (1 - d);
      card.current.rotation.z = 0.05 * Math.exp(-t / 1.2) * Math.sin(3 * t) * (1 - d);
    }
    const ts = t - T.descend[1];
    const phi = 0.55 * Math.exp(-t / 0.8) * Math.abs(Math.cos(5.2 * t))
      + (ts > 0 ? 0.28 * Math.exp(-ts / 0.45) * Math.abs(Math.sin(7 * ts)) : 0);
    if (frontSwing.current) frontSwing.current.rotation.x = -phi;
    if (backSwing.current) backSwing.current.rotation.x = -phi * 0.7;

    // Pouch berputar sekali memamerkan sisi holo, lalu bergoyang pelan.
    if (pouch.current) {
      const spin = 2 * Math.PI * easeInOut(seg(t, T.spin));
      const sway = t > T.spin[1] ? 0.22 * Math.sin(0.9 * (t - T.spin[1])) : 0;
      pouch.current.rotation.y = spin + sway;
    }

    // Kamera mengikuti kartu turun ke pouch.
    const lookY = 100 * (1 - easeInOut(seg(t, T.pan)));
    state.camera.position.set(0, lookY + 8, 330);
    state.camera.lookAt(0, lookY, 0);

    if (!done.current && t >= T.done) {
      done.current = true;
      onDone?.();
    }
  });

  return (
    <group ref={pouch}>
      <mesh ref={backPanel} frustumCulled={false} receiveShadow>
        <planeGeometry args={[W, H, SEG_X, SEG_Y]} />
        {/* film holo: logam tipis berlapis pelangi (iridescence), tebal lapisan mengikuti kerutan */}
        <meshPhysicalMaterial
          color="#e4e6ee" metalness={1} roughness={0.2}
          iridescence={1} iridescenceIOR={1.8} iridescenceThicknessMinimum={150} iridescenceThicknessMaximum={950}
          iridescenceThicknessMap={film} bumpMap={film} bumpScale={1.2}
          alphaMap={hole} alphaTest={0.5} side={THREE.DoubleSide}
        />
      </mesh>
      <group ref={card} position={[0, CARD_START_Y, 0]}>
        <CardBody strands={strands} catalog={catalog} frontSwing={frontSwing} backSwing={backSwing} />
      </group>
      <mesh ref={frontPanel} frustumCulled={false}>
        <planeGeometry args={[W, H, SEG_X, SEG_Y]} />
        {/* plastik bening: hanya pantulan yang DITAMBAHKAN di atas isi pouch.
            Bukan transmission: transmission merender isi ke tekstur yang dihaluskan, jadi kartu terlihat buram. */}
        <meshPhysicalMaterial
          color="#000000" metalness={0} roughness={0.05} ior={1.45} specularIntensity={0.3}
          bumpMap={film} bumpScale={0.35} alphaMap={hole} alphaTest={0.5}
          transparent depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide}
        />
      </mesh>
      <sprite ref={glowRef} scale={[16, 16, 1]}>
        <spriteMaterial map={glow} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
}

// Cek WebGL sebelum membuat Canvas. Jangan pakai prop `fallback` Canvas untuk ini: fallback selalu dipasang
// di dalam <canvas> (browser hanya tidak menampilkannya), jadi efeknya ikut jalan walau WebGL ada.
function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') ?? c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function PackScene({ strands, catalog, onDone, onUnsupported }: {
  strands: Strand[]; catalog: Catalog; onDone?: () => void; onUnsupported?: () => void;
}) {
  const [supported] = useState(hasWebGL);
  useEffect(() => {
    if (!supported) onUnsupported?.();
  }, [supported, onUnsupported]);
  if (!supported) return null;

  return (
    <Canvas flat shadows="percentage" dpr={[1, 2]} camera={{ position: [0, 100, 330], fov: 32 }}>
      <color attach="background" args={['#F6EFEC']} />
      <HoloStudio />
      <hemisphereLight args={['#ffffff', '#f3dfe4', 0.45]} />
      <directionalLight
        position={[40, 70, 140]}
        intensity={0.9}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-110}
        shadow-camera-right={110}
        shadow-camera-top={200}
        shadow-camera-bottom={-110}
        shadow-camera-near={1}
        shadow-camera-far={500}
        shadow-bias={-0.0004}
      />
      <Suspense fallback={null}>
        <Packing strands={strands} catalog={catalog} onDone={onDone} />
      </Suspense>
    </Canvas>
  );
}
