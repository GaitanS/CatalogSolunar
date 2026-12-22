// After npm run build: node scripts/check-guide-scores.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import htmlParser from 'next/dist/compiled/node-html-parser/index.js';

const months = 'februarie martie aprilie mai iunie iulie august septembrie octombrie noiembrie'.split(' ');

function readPage(path) {
    return htmlParser.parse(readFileSync(`.next/server/app/${path}.html`, 'utf8'));
}

function rows(page, heading) {
    const table = page.querySelectorAll('table').find(t => t.querySelector('thead')?.text.includes(heading));
    assert.ok(table, `Missing table: ${heading}`);
    return table.querySelectorAll('tbody tr').map(row => row.querySelectorAll('td').map(cell => cell.text.trim()));
}

const calendars = new Map(months.map(month => [
    month, rows(readPage(`solunar-${month}-2026`), 'Rating'),
]));

for (const [month, calendar] of calendars) {
    const article = readPage(`blog/solunar-${month}-2026-ghid`).querySelector('article');
    const phases = rows(article, 'Scor solunar');
    assert.equal(phases.length, month === 'mai' ? 5 : 4, month);
    for (const [, date, score] of phases) {
        const day = Number(date.match(/\d+/)[0]);
        assert.ok(date.includes(` ${month},`), date);
        assert.equal(score, calendar[day - 1][1], date);
    }

    const summary = article.text.split('Zile cu scor 5/5:')[1].split(` ${month} 2026.`)[0].trim();
    const bestDays = summary.split(/, | și /).flatMap(range => {
        const [start, end = start] = range.split('–').map(Number);
        return Array.from({ length: end - start + 1 }, (_, i) => start + i);
    });
    assert.deepEqual(bestDays, calendar.flatMap((row, i) => row[1] === '5/5' ? [i + 1] : []), month);

    if (month === 'iunie' || month === 'octombrie') {
        const weekends = rows(article, 'Sâmbătă');
        assert.equal(weekends.length, month === 'iunie' ? 4 : 5);
        for (const pair of weekends) {
            for (const [i, cell] of pair.entries()) {
                // October's last Sunday in the table falls on 1 November.
                const [, day, name, score] = cell.match(/^(\d+) (\w+): (\d\/5)$/);
                const [date, rating] = calendars.get(name)[day - 1];
                assert.ok(date.startsWith(i === 0 ? 'sâm' : 'dum'), cell);
                assert.equal(score, rating, cell);
            }
        }
        for (const [date, interval] of rows(article, 'Perioadă majoră')) {
            const day = Number(date.match(/\d+/)[0]);
            assert.ok(calendar[day - 1].slice(3, 5).includes(interval.replace('–', ' - ')), date);
        }
    }
    console.log(`OK ${month} 2026`);
}
