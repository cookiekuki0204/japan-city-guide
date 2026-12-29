/**
 * 번역문을 훑어 사람 눈으로는 놓치기 쉬운 자국을 찾는다.
 *
 *  - 일본어 자리에 한글이 남아 있으면 번역이 안 된 것이다.
 *  - 영어 자리에 한글이 남아도 마찬가지.
 *  - 일본어 문장 한가운데에 맨 영어 낱말이 끼어 있으면, 옮기다 만 자리다.
 *    'PayPay' 처럼 고유명사는 정상이므로, 대문자로 시작하지 않는 낱말만 본다.
 */
import { readFileSync, readdirSync } from 'node:fs';

const HANGUL = /[가-힣]/;
/* 일본 글자 사이에 낀 소문자 영어 낱말 — 고유명사와 구분하려고 소문자만 본다 */
const STRAY = /[ぁ-んァ-ヶ一-龯][^\S\n]*\b([a-z]{2,})\b[^\S\n]*[ぁ-んァ-ヶ一-龯。、]/;
/* 번역하지 않고 괄호째 들고 온 자리 */
const PAREN_EN = /\(([A-Z][A-Za-z .&'-]{3,})\)/;

const found = [];
function walk(node, lang, where, file) {
  if (typeof node === 'string') {
    if (lang === 'ja' && HANGUL.test(node)) found.push([file, where, 'ja 에 한글', node]);
    if (lang === 'en' && HANGUL.test(node)) found.push([file, where, 'en 에 한글', node]);
    const m = lang === 'ja' && STRAY.exec(node);
    if (m) found.push([file, where, `ja 에 영어 '${m[1]}'`, node]);
    const p = lang === 'ja' && PAREN_EN.exec(node);
    if (p) found.push([file, where, `ja 에 영어 괄호 '${p[1]}'`, node]);
    return;
  }
  if (Array.isArray(node)) return node.forEach((v, i) => walk(v, lang, `${where}.${i}`, file));
  if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      if (k === 'i18n') {
        for (const l of ['en', 'ja']) if (v?.[l]) walk(v[l], l, `${where}.i18n.${l}`, file);
      } else walk(v, lang, `${where}.${k}`, file);
    }
  }
}

for (const dir of ['season-guides', 'cities', 'neighborhoods']) {
  for (const f of readdirSync(`src/content/${dir}`)) {
    walk(JSON.parse(readFileSync(`src/content/${dir}/${f}`, 'utf8')), null, '', f);
  }
}

for (const [file, where, why, text] of found) {
  console.log(`${file} ${where}\n   ${why}: ${text.slice(0, 90)}`);
}
console.log(found.length ? `\n의심 ${found.length}건` : '\n깨끗합니다');
process.exit(found.length ? 1 : 0);
