// Jalur gelang yang mengikuti cubitan jari di video kemas (public/video/kemas.mp4, 5,1 detik).
// x/y = titik atas-tengah gelang dalam persen bingkai video; scaleY 0,3 = rebah di meja, 1 = menggantung.
// Angka diukur manual dari frame video. Kalau videonya diganti, ukur ulang di sini.
export interface Pose { x: number; y: number; scaleY: number; rotate: number }
export interface Keyframe extends Pose { t: number }

export const RING_WIDTH_PCT = 23; // lebar gelang relatif lebar video

export const KEYFRAMES: Keyframe[] = [
  { t: 0, x: 48.5, y: 82.5, scaleY: 0.3, rotate: 0 },
  { t: 3.3, x: 48.5, y: 82.5, scaleY: 0.3, rotate: 0 }, // jari menjepit tepi belakang gelang
  { t: 3.7, x: 47.5, y: 74, scaleY: 0.75, rotate: -4 },
  { t: 4.1, x: 46, y: 63, scaleY: 1, rotate: 3 },
  { t: 4.6, x: 48, y: 42, scaleY: 1, rotate: -2 },
  { t: 5.1, x: 62, y: 19, scaleY: 1, rotate: 2 },
];

export function poseAt(t: number): Pose {
  const first = KEYFRAMES[0];
  const last = KEYFRAMES[KEYFRAMES.length - 1];
  const pick = (k: Keyframe): Pose => ({ x: k.x, y: k.y, scaleY: k.scaleY, rotate: k.rotate });
  if (t <= first.t) return pick(first);
  if (t >= last.t) return pick(last);
  const i = KEYFRAMES.findIndex(k => k.t > t);
  const a = KEYFRAMES[i - 1];
  const b = KEYFRAMES[i];
  const f = (t - a.t) / (b.t - a.t);
  const lerp = (p: number, q: number) => p + (q - p) * f;
  return { x: lerp(a.x, b.x), y: lerp(a.y, b.y), scaleY: lerp(a.scaleY, b.scaleY), rotate: lerp(a.rotate, b.rotate) };
}
