# Proses gambar kartu biasa untuk web: potong ke bentuk kartu, hapus garis bantu di takik,
# pindahkan takik V ke celah antara logo dan tulisan, latar luar jadi transparan, simpan WebP.
#
# Pakai:  python scripts/proses-kartu-biasa.py [sumber] [hasil]
# Bawaan: assets/kartu/kartu-biasa-sumber.jpg -> public/kartu/kartu-biasa.webp
#
# Angka di bawah diukur dari kartu-biasa-sumber.jpg (1971 x 1297). Kalau file sumber diganti
# (misalnya desain asli beresolusi tinggi), ukur ulang dan samakan dengan KARTU_BIASA di src/card/config.ts.
import sys
from collections import deque
from PIL import Image

SRC = sys.argv[1] if len(sys.argv) > 1 else 'assets/kartu/kartu-biasa-sumber.jpg'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'public/kartu/kartu-biasa.webp'

CARD_BOX = (322, 0, 1673, 1297)  # tepi kiri, atas, kanan, bawah kartu di gambar sumber
NOTCH_SRC_Y = 648                # ujung takik di gambar sumber
NOTCH_NEW_Y = 790                # ujung takik baru: di bawah logo (y 783), di atas tulisan (y 968); lendut gelang 16 cm jatuh di tengah celah
NOTCH_BAND = (498, 798)          # baris yang memuat takik V beserta garis tepinya
SIDE = 70                        # lebar pita tepi kiri/kanan (px, koordinat potongan) yang memuat takik
PLAIN_ROW = 300                  # baris tepi lurus untuk menutup bekas takik lama
PINK = (255, 222, 233)
WEB_WIDTH = 720

src = Image.open(SRC).convert('RGB')
im = src.crop(CARD_BOX)
W, H = im.size
px = im.load()

# 1) Garis abu dan titik putih bantu di dekat takik (bukan bagian desain).
for x0, x1 in [(374 - CARD_BOX[0], 512 - CARD_BOX[0]), (1480 - CARD_BOX[0], 1620 - CARD_BOX[0])]:
    for y in range(NOTCH_SRC_Y - 16, NOTCH_SRC_Y + 16):
        for x in range(x0, x1):
            px[x, y] = PINK

# 2) Pindahkan takik: tutup posisi lama dengan tepi lurus, tempel pita takik di posisi baru.
shift = NOTCH_NEW_Y - NOTCH_SRC_Y
for xs in (range(0, SIDE), range(W - SIDE, W)):
    xa, xb = xs.start, xs.stop
    band = im.crop((xa, NOTCH_BAND[0], xb, NOTCH_BAND[1]))
    plain = im.crop((xa, PLAIN_ROW, xb, PLAIN_ROW + 1))
    for y in range(NOTCH_BAND[0], NOTCH_BAND[1]):
        im.paste(plain, (xa, y))
    im.paste(band, (xa, NOTCH_BAND[0] + shift))

# 3) Latar di luar kartu jadi transparan: flood fill dari tepi gambar, hanya piksel nyaris putih.
rgba = im.convert('RGBA')
p = rgba.load()
seen = bytearray(W * H)
q = deque()
ok = lambda x, y: min(p[x, y][:3]) >= 236
for x in range(W):
    for y in (0, H - 1):
        if ok(x, y): q.append((x, y))
for y in range(H):
    for x in (0, W - 1):
        if ok(x, y): q.append((x, y))
while q:
    x, y = q.popleft()
    i = y * W + x
    if seen[i]: continue
    seen[i] = 1
    p[x, y] = (255, 255, 255, 0)
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        nx, ny = x + dx, y + dy
        if 0 <= nx < W and 0 <= ny < H and not seen[ny * W + nx] and ok(nx, ny):
            q.append((nx, ny))

rgba.resize((WEB_WIDTH, round(WEB_WIDTH * H / W)), Image.LANCZOS).save(OUT, quality=90, method=6)
print(f'{OUT}: kartu {W}x{H}, ujung takik y={NOTCH_NEW_Y} (x kiri={373 - CARD_BOX[0]}, kanan={1621 - CARD_BOX[0]})')
