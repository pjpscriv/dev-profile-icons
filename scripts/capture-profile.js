// Captures the made-up profile used in the store images, into docs/source/captures.
//
// Loads a real profile page with the built extension running, swaps the content for
// a fictional developer, then screenshots it. Run `npm run build` first.
// It depends on the page's current markup, so expect to adjust selectors over time.
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const root = path.join(__dirname, '..');
const out = path.join(root, 'docs/source/captures');
const chrome = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const avatar = fs.readFileSync(path.join(root, 'docs/source/raccoon.svg'), 'utf-8');

const PROFILE = {
    page: 'https://github.com/pjpscriv',
    name: 'Ray Ton',
    username: 'raton-laveur-514',
    bio: 'Passionate about garbage collection',
    location: 'Montréal, Canada',
    website: 'home.page',
    links: [
        'https://stackoverflow.com/users/1/stackunderflow',
        'https://t.me/dotdotdash',
        'https://www.threads.net/@seams.legit',
        'https://observablehq.com/@ilovegraphs'
    ],
    repos: [
        ['bagel-sort', 'A sorting algorithm with a hole in it'],
        ['orange-cones', 'Finds a street without construction'],
        ['winter-mode', 'Dark mode, November to April'],
        ['metro-chime', 'Dou, dou, dou']
    ],
    avatar: 'data:image/svg+xml,' + encodeURIComponent(avatar)
};

// The part of the page shown in screen-1.html, which scales it up by 1.75
const CROP = { x: 10, width: 1152 / 1.75, height: 666 / 1.75, paddingBottom: 21 };

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Runs in the page: replace everything personal with the made-up profile
function fakeProfile(me) {
    const $ = (s, el = document) => el.querySelector(s);
    const $$ = (s, el = document) => [...el.querySelectorAll(s)];
    const hide = (el) => el && el.style.setProperty('display', 'none', 'important');

    // Links, reset to how the page shows them without the extension
    const website = $('li[itemprop=url]');
    const genericIcon = $('svg', website).outerHTML;
    $('a', website).href = `https://${me.website}`;
    $('a', website).textContent = me.website;
    const oldLinks = $$('li[itemprop=social]');
    const list = oldLinks[0].parentElement;
    const template = oldLinks.at(-1);
    oldLinks.forEach((li) => li.remove());
    me.links.forEach((url) => {
        const li = template.cloneNode(true);
        $('svg', li).outerHTML = genericIcon;
        $('a', li).href = url;
        $('a', li).textContent = url;
        list.append(li);
    });

    // Details
    $('.p-name').textContent = me.name;
    $('.p-nickname').textContent = me.username;
    const place = $('li[itemprop=homeLocation]');
    ($('.p-label', place) || $('span', place)).textContent = me.location;
    $$('img.avatar-user').forEach((img) => { img.removeAttribute('srcset'); img.src = me.avatar; });

    // Pinned repositories
    $$('.pinned-item-list-item').forEach((item, i) => {
        if (!me.repos[i]) { return hide(item.closest('li')); }
        $('.repo', item).textContent = me.repos[i][0];
        const description = $('.pinned-item-desc', item);
        if (description) { description.textContent = me.repos[i][1]; }
        $$('a[href*=stargazers]', item).forEach(hide);
    });

    // A busy year of contributions, the same every time
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    $$('.ContributionCalendar-day[data-date]')
        .sort((a, b) => (a.dataset.date < b.dataset.date ? -1 : 1))
        .forEach((day) => {
            const weekend = [0, 6].includes(new Date(day.dataset.date).getUTCDay());
            const value = random() * (weekend ? 0.75 : 1.1);
            day.setAttribute('data-level', [0.12, 0.4, 0.66, 0.88].filter((step) => value >= step).length);
        });
    $('.js-yearly-contributions h2').textContent = '2,048 contributions in the last year';

    // The extension re-runs when the URL changes
    history.pushState({}, '', '?capture');
    document.body.append(document.createElement('i'));
}

// Runs in the page: tighten the layout for the zoomed in screenshot, and return the area to capture
function zoomLayout(me, crop) {
    const $ = (s, el = document) => el.querySelector(s);
    const $$ = (s, el = document) => [...el.querySelectorAll(s)];
    const set = (el, styles) => Object.entries(styles).forEach(([k, v]) => el.style.setProperty(k, v, 'important'));
    const hide = (el) => el && set(el, { display: 'none' });
    const box = (el) => el.getBoundingClientRect();

    hide($('article.markdown-body').closest('.Box') || $('article.markdown-body').closest('.mt-4'));
    $$('h2').filter((h) => /Achievements/.test(h.textContent)).forEach((h) => hide(h.closest('.border-top')));
    $$('a, button, summary').filter((el) => /Block or report/.test(el.textContent))
        .forEach((el) => hide(el.closest('.border-top') || el));
    $$('a, button, input').filter((el) => (el.textContent.trim() || el.value) === 'Follow')
        .forEach((el) => hide(el.closest('.mb-3') || el.closest('form') || el));
    $$('a[href*="tab=followers"]').forEach((el) => hide(el.closest('.mb-3') || el.parentElement));

    // Drop the organisations and activity overview below the contribution chart
    const contributions = $('.js-yearly-contributions');
    for (let el = $('.ContributionCalendar-day').closest('table'); el !== contributions; el = el.parentElement) {
        for (let next = el.nextElementSibling; next; next = next.nextElementSibling) {
            if (/Activity overview|@\w/.test(next.textContent)) { hide(next); }
        }
    }

    // Pinned repositories go below the chart
    const pinned = $('.js-pinned-items-reorder-container');
    const pinnedSection = pinned.closest('.mt-4') || pinned;
    contributions.parentElement.append(pinnedSection);
    set(pinnedSection, { 'margin-top': '28px' });

    // Picture, name and bio
    const names = $('.vcard-names-container');
    const header = names.parentElement;
    const picture = $('img.avatar-user', header);
    set(header, { display: 'block', 'margin-bottom': '8px' });
    set([...header.children].find((el) => el.contains(picture)), { width: '216px', margin: '0 0 4px' });
    for (let el = header; el && !el.matches('main'); el = el.parentElement) {
        if (parseFloat(getComputedStyle(el).marginTop) < 0) { set(el, { 'margin-top': '0' }); }
    }
    set(names, { padding: '0', margin: '0', position: 'static' });
    let bio = $('.user-profile-bio');
    if (!bio) {
        bio = document.createElement('div');
        bio.className = 'p-note user-profile-bio';
        header.after(bio);
    }
    bio.removeAttribute('hidden');
    bio.textContent = me.bio;
    set(bio, { display: 'block', margin: '0 0 14px', 'font-size': '16px' });
    set(names, { 'margin-top': `${box(picture).bottom + 8 - box($('.p-name')).top}px` });
    set(bio, { 'margin-top': `${box($('.p-nickname')).bottom + 10 - box(bio).top}px` });

    // Leave room for the circle drawn around the links
    const links = $$('li[itemprop=social]');
    set(links[0], { 'margin-top': '12px' });

    $$('body *').filter((el) => box(el).width > 1100)
        .forEach((el) => set(el, { 'border-color': 'transparent', 'box-shadow': 'none' }));

    // Line the chart up with the top of the captured area
    const top = box(links.at(-1)).bottom + crop.paddingBottom - crop.height;
    const section = contributions.closest('.mt-4') || contributions;
    const margin = parseFloat(getComputedStyle(section).marginTop);
    set(section, { 'margin-top': `${margin + top + 26 - box($('h2', contributions)).top}px` });

    return { x: crop.x, y: top, width: crop.width, height: crop.height };
}

async function capture(withExtension) {
    const browser = await puppeteer.launch({ executablePath: chrome, pipe: true, enableExtensions: true });
    try {
        if (withExtension) { await browser.installExtension(path.join(root, 'dist/chrome')); }
        const page = await browser.newPage();
        await page.setViewport({ width: 1280, height: 1000, deviceScaleFactor: 3 });
        await page.goto(PROFILE.page, { waitUntil: 'load', timeout: 40000 });
        await wait(2000);
        await page.addStyleTag({ content: `
            header, .js-header-wrapper, footer, .UnderlineNav, .js-profile-tab-count-container,
            .user-status-container, .user-status-circle-badge-container, #js-contribution-activity,
            .js-profile-timeline-year-list, #year-list-container,
            [itemprop=worksFor], [itemprop=localTime] { display: none !important }` });
        await page.evaluate(fakeProfile, PROFILE);
        await wait(1500);

        const shootLinks = async (name, hidden) => {
            const style = await page.addStyleTag({ content: `${hidden} { display: none !important }` });
            const list = await page.$('ul.vcard-details');
            await list.screenshot({ path: path.join(out, name) });
            await style.evaluate((el) => el.remove());
        };

        if (!withExtension) {
            await shootLinks('links-before.png', '[itemprop=homeLocation], [itemprop=url]');
            return;
        }
        await shootLinks('links-after.png', '[itemprop=homeLocation], [itemprop=url]');
        await shootLinks('links-with-website.png', '[itemprop=homeLocation]');
        const clip = await page.evaluate(zoomLayout, PROFILE, CROP);
        await page.evaluate(() => scrollTo(0, 0));
        await page.screenshot({ path: path.join(out, 'profile.png'), clip });
    } finally {
        await browser.close();
    }
}

fs.mkdirSync(out, { recursive: true });
Promise.all([capture(false), capture(true)])
    .then(() => console.log(`Captured to ${out}`))
    .catch((error) => { console.error(error); process.exitCode = 1; });
