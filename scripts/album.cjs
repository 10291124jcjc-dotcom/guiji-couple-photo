'use strict';

// node album.cjs <pairs.json> <out.html>
// {"title":"要是那时候就认识你","pairs":[{"scene":"海边","before":"01.jpg","after":"02.png"}]}
const fs = require('node:fs');
const path = require('node:path');
const { TextDecoder } = require('node:util');

const defaultTitle = '要是那时候就认识你';
const formats = new Map([
  ['.png', 'image/png'], ['.jpeg', 'image/jpeg'],
  ['.jpg', 'image/jpeg'], ['.webp', 'image/webp'],
]);
const pngSignature = Buffer.from('89504e470d0a1a0a', 'hex');

function escapeHtml(text) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return text.replace(/[&<>"']/g, char => entities[char]);
}

function label(value, fallback, field) {
  if (value == null) return fallback;
  if (typeof value !== 'string') throw new Error(field + ' 必须是文字。');
  return value.trim() || fallback;
}

function imagePath(dir, name, field) {
  if (typeof name !== 'string' || !name.trim() || path.win32.isAbsolute(name) ||
      /^[a-z][a-z\d+.-]*:/i.test(name.trim()) || name.includes('\0')) {
    throw new Error(field + ' 请填写相对于清单所在目录的本地图片路径。');
  }
  const type = formats.get(path.extname(name).toLowerCase());
  if (!type) throw new Error(field + ' 无法识别图片格式 ' + name + '，支持 PNG、JPG、JPEG 和 WebP。');
  return { file: path.resolve(dir, name), type, field };
}

function readManifest(filename) {
  const raw = fs.readFileSync(filename);
  const dir = path.dirname(path.resolve(filename));
  let data;
  try {
    // 默认忽略开头的 UTF-8 BOM，同时拒绝损坏的 UTF-8 字节。
    data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(raw));
  } catch (error) {
    throw new Error('清单须为 UTF-8 JSON。' + error.message);
  }
  if (!Array.isArray(data?.pairs) || !data.pairs.length) {
    throw new Error('清单中的 pairs 必须是至少含一组照片的数组。');
  }
  const title = label(data.title, defaultTitle, 'title');
  const pairs = data.pairs.map((pair, i) => {
    const group = '第 ' + (i + 1) + ' 组';
    return {
      scene: label(pair?.scene, group, group + ' scene'),
      before: imagePath(dir, pair?.before, group + ' before'),
      after: imagePath(dir, pair?.after, group + ' after'),
    };
  });
  return { title, pairs };
}

// 只检验格式标识与扩展名是否匹配，不解码、转码或修改原文件。
function detectType(bytes) {
  if (bytes.subarray(0, 8).equals(pngSignature) && bytes.toString('latin1', 12, 16) === 'IHDR') {
    return 'image/png';
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff && bytes.length > 4) {
    return 'image/jpeg';
  }
  if (bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP' &&
      ['VP8 ', 'VP8L', 'VP8X'].includes(bytes.toString('latin1', 12, 16))) {
    return 'image/webp';
  }
  return null;
}

function readBase64({ file, type, field }) {
  let bytes;
  try {
    if (!fs.statSync(file).isFile()) throw new Error('路径没有指向普通文件。');
    bytes = fs.readFileSync(file);
  } catch (error) {
    throw new Error(field + ' 无法读取 ' + file + '。' + error.message);
  }
  if (detectType(bytes) !== type) {
    throw new Error(field + ' 的文件头无法识别或与扩展名不符。请检查 ' + file);
  }
  return bytes.toString('base64');
}

// 分段写入，避免把所有照片的 Base64 合并成单个超长字符串。
function* renderAlbum({ title, pairs }) {
  const heading = escapeHtml(title);
  const photos = pairs.flatMap(pair => [pair.before, pair.after]);
  const total = String(photos.length).padStart(2, '0');
  const tabs = pairs.map(({ scene }, i) =>
    `<button type="button"${i ? '' : ' aria-current="page"'}>${escapeHtml(scene)}</button>`
  ).join('\n    ');

  yield `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f8f6f1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<title>${heading}</title>
<style>
:root {
  color-scheme: light;
  --paper: #f8f6f1;
  --ink: #302b29;
  --quiet: #716961;
  --wine: #91473f;
  --line: #dcd6cc;
  --margin: clamp(10px, 3.3vw, 52px);
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
  color: var(--ink);
  background: var(--paper);
}
* { box-sizing: border-box }
body {
  margin: 0;
  height: 100vh;
  height: 100dvh;
  min-height: 290px;
  padding: env(safe-area-inset-top) max(var(--margin), env(safe-area-inset-right))
    env(safe-area-inset-bottom) max(var(--margin), env(safe-area-inset-left));
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  grid-template-columns: minmax(0, 1fr);
}
button {
  appearance: none;
  font: inherit;
  color: inherit;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
button:focus-visible { outline: 2px solid var(--wine); outline-offset: -2px }
svg {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.35;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex: none;
}
header, h1, .edition, .turn, .turn button, nav { display: flex; align-items: center }
header {
  width: min(100%, 1040px);
  margin: auto;
  justify-content: space-between;
  gap: 10px;
  min-height: clamp(54px, 8.3vh, 90px);
}
h1 {
  margin: 0;
  min-width: 0;
  gap: clamp(8px, 1vw, 16px);
  font: 500 clamp(18px, 2.2vw, 26px)/1.4 "Songti SC", "STSong", "SimSun", serif;
  letter-spacing: .065em;
  white-space: nowrap;
}
h1 span { overflow: hidden; text-overflow: ellipsis }
h1 svg { width: 1.85em; color: var(--wine); stroke-width: 1.55 }
.edition { flex: none; gap: clamp(10px, 1.8vw, 28px); color: var(--quiet) }
small { font-size: 11px; letter-spacing: .1em; white-space: nowrap }
.folio {
  display: flex;
  gap: .52em;
  align-items: baseline;
  font: 14px/1 Georgia, "Times New Roman", serif;
  font-variant-numeric: tabular-nums;
}
.folio b { font-size: 1.38em; color: var(--wine); font-weight: 400 }
.folio i { font-size: .95em; color: #a89c8f; font-style: normal }
main { position: relative; min-height: 0 }
#page {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  touch-action: pan-y pinch-zoom;
  user-select: none;
  -webkit-user-select: none;
}
#page img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center;
  pointer-events: none;
}
[hidden] { display: none !important }
.status {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
footer { padding: clamp(5px, 1.2vh, 16px) 0 clamp(5px, 1.4vh, 16px) }
.turn { justify-content: center; gap: clamp(14px, 4vw, 48px) }
.turn button {
  justify-content: center;
  min-width: 48px;
  min-height: 44px;
}
#compare {
  gap: 9px;
  width: 114px;
  color: var(--wine);
  font-size: 14px;
  letter-spacing: .08em;
}
nav {
  position: relative;
  min-width: 0;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: thin;
  scrollbar-color: var(--line) transparent;
  margin: 4px auto 0;
  width: min(100%, 520px);
  border-top: 1px solid var(--line);
  justify-content: space-between;
}
nav button {
  flex: 1 0 auto;
  min-width: 44px;
  padding: 0 8px;
  position: relative;
  color: var(--quiet);
  font-size: 13px;
  letter-spacing: .08em;
  line-height: 44px;
  white-space: nowrap;
}
nav button[aria-current] { color: var(--wine); font-weight: 500 }
nav button[aria-current]::before {
  content: "";
  position: absolute;
  top: 0;
  height: 2px;
  left: 20%;
  right: 20%;
  background: var(--wine);
}
@media (hover: hover) {
  .turn button:hover, nav button:hover { color: var(--wine) }
  #compare:hover { color: var(--ink) }
}
@media (max-width: 480px) {
  .edition { gap: 12px }
  .folio { font-size: 12px }
  small { font-size: 10px; letter-spacing: .045em }
  h1 { letter-spacing: .025em; gap: 6px }
  h1 svg { width: 1.55em }
  nav button { letter-spacing: 0; font-size: 12px }
}
@media (max-width: 370px) {
  h1 svg { display: none }
  h1 { font-size: 16px }
  .edition { gap: 7px }
}
@media (max-height: 540px) and (min-width: 560px) {
  header { min-height: 40px }
  h1 { font-size: 17px }
  footer {
    padding: 2px 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: clamp(14px, 4vw, 54px);
  }
  .turn { gap: 0 }
  nav { margin: 0; max-width: 440px }
}
</style>
</head>
<body>
<header>
  <h1>
    <svg viewBox="0 0 58 28" aria-hidden="true"><path d="M1 17C9 22 29 14 24 6C19-1 6 13 13 20C22 29 36 1 44 6C54 13 36 29 33 20C30 11 49 9 57 12"/></svg>
    <span title="${heading}">${heading}</span>
  </h1>
  <div class="edition">
    <small>AI 合成影集</small>
    <span class="folio" aria-hidden="true"><b id="number">01</b><i>/</i>${total}</span>
  </div>
</header>
<main>
  <button type="button" id="page" aria-label="下一张">
`;
  for (const [i, photo] of photos.entries()) {
    const data = readBase64(photo);
    yield `    <img${i ? ' hidden' : ''} src="data:${photo.type};base64,${data}" alt="" draggable="false" decoding="sync">\n`;
  }
  yield `  </button>
  <span id="status" class="status" role="status" aria-atomic="true"></span>
</main>
<footer>
  <div class="turn">
    <button type="button" id="prev" aria-label="上一张" title="上一张（←）" aria-keyshortcuts="ArrowLeft">
      <svg width="31" height="22" viewBox="0 0 31 22" aria-hidden="true"><path d="M10 4L3 11L10 18M3 11H28"/></svg>
    </button>
    <button type="button" id="compare" title="同组对照（C）" aria-keyshortcuts="c">
      <svg width="21" height="21" viewBox="0 0 21 21" aria-hidden="true"><path d="M5 15H2V2H15V5"/><rect x="6" y="6" width="13" height="13" rx="1"/></svg>
      <span id="label">看合照</span>
    </button>
    <button type="button" id="next" aria-label="下一张" title="下一张（→）" aria-keyshortcuts="ArrowRight">
      <svg width="31" height="22" viewBox="0 0 31 22" aria-hidden="true"><path d="M21 4L28 11L21 18M28 11H3"/></svg>
    </button>
  </div>
  <nav aria-label="选择场景">
    ${tabs}
  </nav>
</footer>
<script>
'use strict';
const byId = id => document.getElementById(id);
const page = byId('page');
const photos = Array.from(page.querySelectorAll('img'));
const nav = document.querySelector('nav');
const tabs = Array.from(nav.querySelectorAll('button'));
let index = 0;

function show(target) {
  photos[index].hidden = true;
  tabs[Math.floor(index / 2)].removeAttribute('aria-current');
  index = (target + photos.length) % photos.length;
  photos[index].hidden = false;
  const scene = Math.floor(index / 2);
  const together = index % 2 === 1;
  const active = tabs[scene];
  active.setAttribute('aria-current', 'page');
  if (active.offsetLeft < nav.scrollLeft ||
      active.offsetLeft + active.offsetWidth > nav.scrollLeft + nav.clientWidth) {
    nav.scrollLeft = active.offsetLeft - Math.max(0, (nav.clientWidth - active.offsetWidth) / 2);
  }
  byId('label').textContent = together ? '看单人照' : '看合照';
  byId('number').textContent = String(index + 1).padStart(2, '0');
  const caption = active.textContent + '，' + (together ? '合照' : '单人照');
  byId('status').textContent = '第' + (index + 1) + '张，共' + photos.length + '张，' + caption;
  page.setAttribute('aria-label', caption + '，点击翻到下一张');

  // 提前解码同组和相邻照片。切换时只更改可见性，照片始终共用同一个画框。
  for (const i of new Set([index ^ 1, (index + 1) % photos.length, (index + photos.length - 1) % photos.length])) {
    if (photos[i].decode) photos[i].decode().catch(() => {});
  }
}

const next = () => show(index + 1);
const prev = () => show(index - 1);
const compare = () => show(index ^ 1);
byId('prev').addEventListener('click', prev);
byId('next').addEventListener('click', next);
byId('compare').addEventListener('click', compare);
tabs.forEach((tab, i) => tab.addEventListener('click', () => show(i * 2)));
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
  switch (event.key) {
    case 'ArrowLeft': prev(); break;
    case 'ArrowRight': next(); break;
    case 'Home': show(0); break;
    case 'End': show(photos.length - 1); break;
    case 'c': case 'C': compare(); break;
    case ' ':
      if (event.target.tagName === 'BUTTON') return;
      next();
      break;
    default: return;
  }
  event.preventDefault();
});

let start = null;
let moved = false;
page.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) {
    start = null;
    moved = true;
    return;
  }
  moved = false;
  start = { id: event.pointerId, x: event.clientX, y: event.clientY };
  page.setPointerCapture(event.pointerId);
});
page.addEventListener('pointercancel', () => { start = null; moved = true; });
page.addEventListener('pointerup', event => {
  if (!start || event.pointerId !== start.id) return;
  const dx = event.clientX - start.x;
  const dy = event.clientY - start.y;
  start = null;
  moved = Math.max(Math.abs(dx), Math.abs(dy)) > 12;
  if (Math.abs(dx) >= 32 && Math.abs(dx) > Math.abs(dy) * 1.25) {
    if (dx < 0) next();
    else prev();
  }
});
page.addEventListener('click', event => {
  if (!moved || event.detail === 0) next();
  moved = false;
});
show(0);
</script>
</body>
</html>
`;
}

function writeAlbum(output, album) {
  // 排他新建。已有文件和符号链接均不覆盖，失败时仅清理本次新建的输出。
  const fd = fs.openSync(output, 'wx');
  let complete = false;
  try {
    for (const part of renderAlbum(album)) fs.writeFileSync(fd, part, 'utf8');
    complete = true;
  } finally {
    fs.closeSync(fd);
    if (!complete) fs.unlinkSync(output);
  }
}

function main(args) {
  if (args.length !== 2 || !/\.html?$/i.test(args[1])) {
    throw new Error('用法为 node album.cjs <pairs.json> <输出.html>');
  }
  const [manifest, output] = args;
  const album = readManifest(manifest);
  writeAlbum(output, album);
  console.log('已写入 ' + album.pairs.length * 2 + ' 张照片，文件位于 ' + path.resolve(output));
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.code === 'EEXIST' ? '输出文件已存在，请换一个文件名。' : error.message);
    process.exitCode = 1;
  }
}
