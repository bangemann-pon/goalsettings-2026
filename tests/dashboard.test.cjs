const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');

const html = readFileSync(new URL('../index.html', `file://${__filename}`), 'utf8');
const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
const elements = new Map();
let initialize;
const context = {
    lucide: { createIcons() {} },
    Chart: class { constructor() {} },
    window: { addEventListener(event, callback) { initialize = callback; } },
    document: {
        getElementById(id) {
            if (!elements.has(id)) elements.set(id, {});
            return elements.get(id);
        }
    }
};
const { glanceStats, glancePeriod, glanceSource, work } = runInNewContext(
    `${script}\n({ glanceStats, glancePeriod, glanceSource, work });`,
    context
);
const before = glancePeriod('2025-01-01', '2025-12-31');
const after = glancePeriod('2026-01-01', '2026-12-08');

test('non-overlapping year cohorts match independently refreshed Jira figures', () => {
    assert.deepEqual([before.all.cohort.length, before.all.estimated.length, before.all.sp], [26, 26, 40]);
    assert.deepEqual([after.all.cohort.length, after.all.estimated.length, after.all.sp], [88, 84, 172]);
    assert.equal(before.all.weeks, 365 / 7);
    assert.equal(after.all.weeks, 342 / 7);
    const keys = new Set(before.all.cohort.map(t => t.n));
    assert.ok(after.all.cohort.every(t => !keys.has(t.n)));
    assert.ok(before.all.cohort.every(t => t.date >= '2025-10-01'));
    assert.equal(before.all.spPerWeek.toFixed(2), '0.77');
    assert.equal(after.all.spPerWeek.toFixed(2), '3.52');
});

test('frontend evidence requires the label and Story type, includes dual-label Stories', () => {
    assert.deepEqual([before.frontend.cohort.length, before.frontend.sp], [10, 22]);
    assert.deepEqual([after.frontend.cohort.length, after.frontend.sp], [55, 137]);
    assert.ok(!before.frontend.cohort.some(t => t.n === '5223')); // Story without Frontend label.
    assert.ok(!before.frontend.cohort.some(t => t.n === '5215')); // Frontend Bug.
    assert.ok(after.frontend.cohort.some(t => t.n === '5507')); // Dual-label Story.
    assert.equal(before.frontend.spPerWeek.toFixed(2), '0.42');
    assert.equal(after.frontend.spPerWeek.toFixed(2), '2.80');
    assert.equal(before.frontend.avg.toFixed(2), '2.20');
    assert.equal(after.frontend.avg.toFixed(2), '2.49');
    assert.equal(before.frontend.complexPct, 50);
    assert.equal(after.frontend.complexPct, 40);
});

test('missing estimates do not dilute averages and genuine zero estimates count', () => {
    const result = glanceStats([
        { n: 'estimated', sp: 3 },
        { n: 'true-zero', sp: 0 },
        { n: '5472', sp: 0 }, // Verified missing estimate encoded as zero in the legacy rows.
        { n: 'missing', sp: null }
    ], 1);
    assert.deepEqual([result.cohort.length, result.estimated.length, result.sp, result.avg, result.complexPct], [4, 2, 3, 1.5, 50]);
    assert.equal(glanceStats([{ n: 'missing', sp: null }], 1).avg, null);
    assert.equal(glanceStats([], 1).complexPct, null);
});

test('calendar rates retain inclusive boundaries without removing leave or empty months', () => {
    const first = work.find(t => t.n === '5177');
    const onDay = glancePeriod(first.date, first.date).all;
    assert.ok(onDay.cohort.some(t => t.n === first.n));
    assert.equal(onDay.weeks, 1 / 7);
    assert.equal(glancePeriod('2026-08-01', '2026-08-31').all.weeks, 31 / 7);
    assert.equal(glancePeriod('2026-12-01', '2026-12-08').all.cohort.length, 0);
});

test('backend pools reconcile by year without unsupported 5800 or legacy data mutation', () => {
    assert.deepEqual([before.all.backend.length, after.all.backend.length], [1, 16]);
    assert.equal(before.all.backend[0].n, '5255');
    const source = new URL(glanceSource(after.all.backend)).searchParams.get('jql');
    assert.equal((source.match(/MIXB2C-/g) || []).length, 16);
    assert.ok(source.includes('MIXB2C-5781'));
    assert.ok(source.includes('MIXB2C-5848'));
    assert.ok(!source.includes('MIXB2C-5800'));
    assert.equal(work.filter(t => t.date.startsWith('2026') && t.backend).length, 17);
});

test('single existing summary renders year values and exact cohort source links', () => {
    initialize();
    assert.equal(elements.get('g-fe-a').textContent, '0.42');
    assert.equal(elements.get('g-fe-b').textContent, '2.80');
    assert.equal(elements.get('g-bk').textContent, 16);
    assert.equal(elements.get('kpi-progress-label').textContent, '16 backend contributions resolved in 2026 (goal 7+)');
    assert.equal(elements.get('g-kr1-badge').textContent, 'Snapshot only');
    assert.equal((html.match(/id="tab-glance"/g) || []).length, 1);
    for (const [id, length] of [['g-src-fe-before', 10], ['g-src-fe-after', 55], ['g-src-all-before', 26], ['g-src-all-after', 88], ['g-src-backend-before', 1], ['g-src-backend', 16]]) {
        const jql = new URL(elements.get(id).href).searchParams.get('jql');
        assert.equal((jql.match(/MIXB2C-/g) || []).length, length);
    }
    assert.ok(elements.get('g-showcase').innerHTML.includes('Closed · 2026-07-13'));
    assert.ok(!elements.get('g-showcase').innerHTML.includes('MIXB2C-5800'));
});
