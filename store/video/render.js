// Renders the promotional videos: node store/video/render.js [en|fr] [--stills 1,5,12]
// Needs ffmpeg, and the `playwright` package with its Chromium. The extension itself has no dependencies.
const { chromium } = require('playwright');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', '..');
const FPS = 30;
const WORKERS = 4;
const lang = process.argv[2] ?? 'en';
const stillsIndex = process.argv.indexOf('--stills');
const stills = stillsIndex > 0 ? process.argv[stillsIndex + 1].split(',').map(Number) : null;

async function openPage(browser) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, colorScheme: 'light' });
  await page.goto(`file://${path.join(__dirname, 'video.html')}`);
  const locale = JSON.parse(fs.readFileSync(path.join(ROOT, '_locales', lang, 'messages.json'), 'utf8'));
  const css = fs.readFileSync(path.join(ROOT, 'src', 'options.css'), 'utf8');
  await page.evaluate(([l, m, c]) => window.setup(l, m, c), [lang, locale, css]);
  return page;
}

async function main() {
  const frames = fs.mkdtempSync(path.join(os.tmpdir(), `auto-bcc-video-${lang}-`));
  const browsers = await Promise.all(Array.from({ length: stills ? 1 : WORKERS }, () => chromium.launch()));
  const pages = await Promise.all(browsers.map(openPage));
  const times = stills ?? Array.from({ length: Math.round((await pages[0].evaluate(() => window.DURATION)) * FPS) }, (_, i) => i / FPS);
  let next = 0;
  await Promise.all(
    pages.map(async (page) => {
      while (next < times.length) {
        const i = next;
        next += 1;
        await page.evaluate((t) => window.seek(t), times[i]);
        const name = stills ? `still-${times[i]}.jpg` : `${String(i).padStart(5, '0')}.jpg`;
        await page.screenshot({ path: path.join(frames, name), type: 'jpeg', quality: 95 });
      }
    }),
  );
  await Promise.all(browsers.map((browser) => browser.close()));
  if (stills) {
    console.log(frames);
    return;
  }

  const output = path.join(__dirname, `promo-${lang}.mp4`);
  const { status } = spawnSync(
    'ffmpeg',
    ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(frames, '%05d.jpg'),
      '-i', path.join(__dirname, 'music.m4a'), '-map', '0:v', '-map', '1:a',
      '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
      '-c:a', 'copy', '-shortest', '-movflags', '+faststart', output],
    { stdio: 'inherit' },
  );
  fs.rmSync(frames, { recursive: true });
  if (status !== 0) process.exit(1);
  console.log(output);
}

main();
