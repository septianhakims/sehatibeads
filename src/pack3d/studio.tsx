'use client';

// Cahaya studio putih untuk manik: dipakai gelang 3D di editor dan render gambar manik (public/beads/3d),
// supaya manik terlihat sama di mana pun.

import { Environment, Lightformer } from '@react-three/drei';

export function Studio() {
  return (
    <>
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3.2} position={[0, 80, 20]} scale={[110, 110, 1]} />
        <Lightformer form="rect" intensity={2} position={[-90, 30, 40]} scale={[70, 50, 1]} />
        <Lightformer form="rect" intensity={1.4} position={[90, 20, 60]} scale={[60, 40, 1]} />
        <Lightformer form="ring" intensity={2.5} position={[40, 60, 90]} scale={22} />
        <Lightformer form="rect" color="#fff0f4" intensity={1} position={[0, -60, 0]} scale={[140, 140, 1]} />
      </Environment>
      <hemisphereLight args={['#ffffff', '#f3dfe4', 0.5]} />
      <directionalLight position={[-40, 90, 60]} intensity={1.4} />
    </>
  );
}
