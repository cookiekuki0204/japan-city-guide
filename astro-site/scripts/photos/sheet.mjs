/**
 * 후보 사진을 대조표(contact sheet)로 묶는다.
 * 한 장씩 열어 보는 대신 한 장에 여러 장소를 늘어놓고 눈으로 확인한다.
 * 장소 이름과 후보 번호를 같이 찍어 어느 것을 고를지 바로 말할 수 있게 한다.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import sharp from 'sharp';

const STAGING = '.photo-staging';
const manifest = JSON.parse(readFileSync(`${STAGING}/manifest.json`, 'utf8'));

const THUMB_W = 300;
const THUMB_H = 200;
const LABEL_H = 26;
const COLS = 3;
const ROWS_PER_SHEET = 4;

/* 이미 고른 것은 다시 볼 필요가 없다 — 아직 검수하지 않은 것만 늘어놓는다 */
let picked = {};
try {
  picked = JSON.parse(readFileSync(`${STAGING}/picks.json`, 'utf8'));
} catch {
  /* 아직 고른 것이 없는 첫 회차 */
}
const places = Object.entries(manifest).filter(
  ([ko, v]) => v.candidates?.length && !(ko in picked)
);

function labelSvg(text, width) {
  const safe = text.replace(/[<>&]/g, '');
  return Buffer.from(
    `<svg width="${width}" height="${LABEL_H}">
       <rect width="100%" height="100%" fill="#1a1a1a"/>
       <text x="6" y="18" font-family="sans-serif" font-size="14" fill="#ffffff">${safe}</text>
     </svg>`
  );
}

mkdirSync(`${STAGING}/sheets`, { recursive: true });
const sheetCount = Math.ceil(places.length / ROWS_PER_SHEET);

for (let s = 0; s < sheetCount; s++) {
  const rows = places.slice(s * ROWS_PER_SHEET, (s + 1) * ROWS_PER_SHEET);
  const rowH = THUMB_H + LABEL_H;
  const canvas = sharp({
    create: {
      width: THUMB_W * COLS,
      height: rowH * rows.length,
      channels: 3,
      background: '#000000',
    },
  });

  const layers = [];
  for (const [i, [ko, entry]] of rows.entries()) {
    const top = i * rowH;
    layers.push({ input: labelSvg(`${ko}  (${entry.query})`, THUMB_W * COLS), top, left: 0 });
    for (const [j, c] of entry.candidates.slice(0, COLS).entries()) {
      const thumb = await sharp(c.file)
        .resize(THUMB_W, THUMB_H, { fit: 'cover' })
        .jpeg({ quality: 72 })
        .toBuffer();
      layers.push({ input: thumb, top: top + LABEL_H, left: j * THUMB_W });
      layers.push({
        input: labelSvg(`${j + 1}`, 24),
        top: top + LABEL_H,
        left: j * THUMB_W,
      });
    }
  }

  const out = `${STAGING}/sheets/sheet-${String(s + 1).padStart(2, '0')}.jpg`;
  await canvas.composite(layers).jpeg({ quality: 78 }).toFile(out);
  console.log(out, `— ${rows.map(([k]) => k).join(', ')}`);
}
