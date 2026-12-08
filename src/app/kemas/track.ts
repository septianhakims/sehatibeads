// Jalur gelang yang mengikuti cubitan jari di video kemas (public/video/kemas.mp4, 5,1 detik).
// x/y = titik atas-tengah gelang (titik cubitan) dalam persen bingkai video.
// tiltX = kemiringan 3D gelang: ~72° rebah di meja, ~10° menggantung menghadap kamera.
// Angka diukur manual dari frame video. Kalau videonya diganti, ukur ulang di sini.
export interface Keyframe { t: number; x: number; y: number; tiltX: number; rotate: number }
export interface Pose {
  x: number; y: number;
  tiltX: number;   // rotateX, derajat
  tiltY: number;   // rotateY, derajat: gelang berputar pelan saat menggantung
  rotate: number;  // rotateZ, derajat: ayunan bandul
  lift: number;    // 0 = di meja, 1 = terangkat penuh
}

export const RING_WIDTH_PCT = 23; // lebar gelang relatif lebar video
export const PINCH_T = 3.3;       // detik jari mulai mengangkat
const LIFTED_T = 4.1;

export const KEYFRAMES: Keyframe[] = [
  { t: 0, x: 48.5, y: 82.5, tiltX: 72, rotate: 0 },
  { t: PINCH_T, x: 48.5, y: 82.5, tiltX: 72, rotate: 0 }, // jari menjepit tepi belakang gelang
  { t: 3.7, x: 47.5, y: 74, tiltX: 38, rotate: -3 },
  { t: LIFTED_T, x: 46, y: 63, tiltX: 14, rotate: 2 },
  { t: 4.6, x: 48, y: 42, tiltX: 10, rotate: -1 },
  { t: 5.1, x: 62, y: 19, tiltX: 10, rotate: 1 },
];

function clamp01(v: number) { return Math.min(1, Math.max(0, v)); }

export function keyframeAt(t: number): Keyframe {
  const first = KEYFRAMES[0];
  const last = KEYFRAMES[KEYFRAMES.length - 1];
  if (t <= first.t) return { ...first, t };
  if (t >= last.t) return { ...last, t };
  const i = KEYFRAMES.findIndex(k => k.t > t);
  const a = KEYFRAMES[i - 1];
  const b = KEYFRAMES[i];
  const f = (t - a.t) / (b.t - a.t);
  const lerp = (p: number, q: number) => p + (q - p) * f;
  return { t, x: lerp(a.x, b.x), y: lerp(a.y, b.y), tiltX: lerp(a.tiltX, b.tiltX), rotate: lerp(a.rotate, b.rotate) };
}

// Setelah dicubit: ayunan bandul teredam (rotateZ) dan puntiran pelan (rotateY)
// supaya gelang terbaca sebagai benda 3D yang tergantung, bukan stiker datar.
export function poseAt(t: number): Pose {
  const k = keyframeAt(t);
  const s = Math.max(0, t - PINCH_T);
  const swing = s > 0 ? 7 * Math.exp(-1.6 * s) * Math.sin(8 * s) : 0;
  const twist = s > 0 ? 28 * Math.sin(2.4 * s) : 0;
  return {
    x: k.x,
    y: k.y,
    tiltX: k.tiltX,
    tiltY: twist,
    rotate: k.rotate + swing,
    lift: clamp01((t - PINCH_T) / (LIFTED_T - PINCH_T)),
  };
}
