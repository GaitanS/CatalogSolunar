// Run after a production build: node scripts/check-site-quality.mjs https://calendarsolunar.ro
import assert from 'node:assert/strict';

const base = new URL(process.argv[2] || 'http://127.0.0.1:3500');
const publisher = 'pub-4509784482094331';

async function read(path) {
    const response = await fetch(new URL(path, base), { redirect: 'manual', signal: AbortSignal.timeout(15000) });
    assert.equal(response.status, 200, `${path}: HTTP ${response.status}`);
    const html = await response.text();
    if (path === '/ads.txt') {
        assert.match(response.headers.get('content-type') ?? '', /^text\/plain\b/i);
        assert.ok(html.includes(`google.com, ${publisher}, DIRECT, f08c47fec0942fa0`));
        return html;
    }
    assert.ok(html.includes('google-adsense-account') && html.includes('ca-' + publisher), path + ': ownership meta');
    assert.equal(html.match(/<h1\b/g)?.length, 1, path + ': single heading');
    return html;
}

await read('/ads.txt');
const pages = [
    ['/', true, 'Planifică următoarele 14 zile'],
    ['/azi', true, 'Prognoză meteo'],
    ['/solunar-ianuarie-2027', true, 'Ianuarie'],
    ['/blog/ce-este-calendarul-solunar', true, '93 min'],
    ['/blog/solunar-decembrie-2026-ghid', true, '110 min'],
    ['/blog', false, 'Ghiduri de pescuit'],
    ['/despre', false, 'Cum calculăm orele de pescuit'],
    ['/contact', false, 'contact@calendarsolunar.ro'],
    ['/bucuresti', false, 'București'],
    ['/?lat=46.7712&lng=23.6236&loc=Cluj-Napoca', false, 'Cluj-Napoca'],
    ['/prognoza?de=06:30&pana=08:30&weekend=1&lumina=1', false, 'Compară zilele'],
    ['/prognoza?de=18:00&pana=06:00', false, 'ora de final după ora de început'],
];

for (const [path, allowAd, expected] of pages) {
    const html = await read(path);
    assert.ok(html.includes(expected), path + ': expected ' + expected);
    assert.equal(html.includes('adsbygoogle.js'), allowAd, path + ': ad script placement');
    if (path.startsWith('/blog/')) {
        const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1];
        assert.ok(article && !article.includes(']('), path + ': raw Markdown');
    }
    console.log('OK', path);
}
console.log('Production smoke checks passed. This does not test AdSense approval or consent settings.');
