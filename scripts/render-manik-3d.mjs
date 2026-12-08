// Render gambar tiap manik katalog dari model 3D yang sama dengan animasi kemas (src/pack3d/beads3d.tsx).
// Hasil: public/beads/3d/<id>.webp (latar transparan), dipakai baki manik, gelang 2D, dan kartu.
//
// Pakai:
//   1. Jalankan server dev:   npm run dev
//   2. Di terminal lain:      node scripts/render-manik-3d.mjs [url-server] [folder-hasil]
//      bawaan: http://localhost:3000 dan public/beads/3d
// Butuh Google Chrome atau Chromium. Lokasi lain: set CHROME_PATH.
//
// Jalankan ulang setiap kali manik di katalog berubah (warna, bentuk, manik baru).

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const base = process.argv[2] ?? 'http://localhost:3000';
const outDir = resolve(process.argv[3] ?? 'public/beads/3d');
const PORT = 9351;
const TIMEOUT_MS = 180_000;

const chromePath = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find(p => p && existsSync(p));
if (!chromePath) {
  console.error('Chrome tidak ditemukan. Set CHROME_PATH ke lokasi chrome.');
  process.exit(1);
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), 'render-manik-'));
// SwiftShader: render di CPU, jadi hasilnya sama di komputer mana pun (tanpa bergantung GPU).
const chrome = spawn(chromePath, [
  '--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, 'about:blank',
], { stdio: 'ignore' });

async function main() {
  let ws;
  for (let i = 0; i < 60 && !ws; i++) {
    try {
      const pages = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
      const page = pages.find(p => p.type === 'page');
      if (page) ws = new WebSocket(page.webSocketDebuggerUrl);
    } catch { /* Chrome belum siap */ }
    if (!ws) await sleep(250);
  }
  if (!ws) throw new Error('Tidak bisa terhubung ke Chrome.');
  await new Promise(r => { ws.onopen = r; });

  let id = 0;
  const pending = new Map();
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
  };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const evaluate = async expr => (await send('Runtime.evaluate', { expression: expr, returnByValue: true }))?.result?.value;

  await send('Page.navigate', { url: `${base}/dev/render-manik` });
  const start = Date.now();
  while (!(await evaluate('document.body?.dataset.manikSiap'))) {
    if (Date.now() - start > TIMEOUT_MS) throw new Error(`Halaman render tidak selesai. Server dev sudah jalan di ${base}?`);
    await sleep(500);
  }
  const images = await evaluate('window.__manik');
  mkdirSync(outDir, { recursive: true });
  for (const [beadId, dataUrl] of Object.entries(images)) {
    writeFileSync(join(outDir, `${beadId}.webp`), Buffer.from(dataUrl.split(',')[1], 'base64'));
  }
  console.log(`${Object.keys(images).length} gambar manik ditulis ke ${outDir}`);
  ws.close();
}

try {
  await main();
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  chrome.kill();
  await sleep(500);
  rmSync(profile, { recursive: true, force: true });
}
