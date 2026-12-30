// Renders the extension icons and store images from docs/source.
// Needs Chrome (set CHROME_PATH if it's somewhere unusual), and ImageMagick for favicon.ico.
const { execFileSync } = require('child_process');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer-core');

const root = path.join(__dirname, '..');
const chrome = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const IMAGES = [
    ['promo.html', 'docs/Promo.png', 440, 280],
    ['screen-1.html', 'docs/Screen 1.png', 1280, 800],
    ['screen-2.html', 'docs/Screen 2.png', 1280, 800],
    ['screen-3.html', 'docs/Screen 3.png', 1280, 800],
    ...[16, 24, 48, 128].map((size) => ['logo.svg', `icons/icon_${size}.png`, size, size])
];

async function main() {
    const browser = await puppeteer.launch({ executablePath: chrome });
    try {
        const page = await browser.newPage();
        for (const [source, output, width, height] of IMAGES) {
            await page.setViewport({ width, height });
            await page.goto(pathToFileURL(path.join(root, 'docs/source', source)).href);
            await page.evaluate(() => document.fonts.ready.then(() => true));
            await page.screenshot({ path: path.join(root, output), omitBackground: source.endsWith('.svg') });
        }
    } finally {
        await browser.close();
    }
    execFileSync('magick', [
        path.join(root, 'icons/icon_128.png'),
        '-define', 'icon:auto-resize=48,32,16',
        path.join(root, 'icons/favicon.ico')
    ]);
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
