// Cek WebGL sebelum membuat Canvas. Jangan pakai prop `fallback` Canvas untuk ini: fallback selalu dipasang
// di dalam <canvas> (browser hanya tidak menampilkannya), jadi efeknya ikut jalan walau WebGL ada.
export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') ?? c.getContext('webgl'));
  } catch {
    return false;
  }
}
