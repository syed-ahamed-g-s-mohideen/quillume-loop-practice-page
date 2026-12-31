/**
 * Plants one bug at a time in the page, runs a suite and notes whether a test failed.
 *
 * node scripts/planted-bugs.js --tool cypress              every bug with Cypress
 * node scripts/planted-bugs.js --tool playwright --part 1/4  a quarter of them, to share the work between machines
 * node scripts/planted-bugs.js --bug half-turn --tool cypress  one bug
 * node scripts/planted-bugs.js --report                    one table from the saved results
 */
import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

const RESULTS_DIR = 'planted-bugs';
const PLAYWRIGHT_REPORT = 'test-results/planted-bug.json';
const TOOLS = ['cypress', 'playwright'];

const { values } = parseArgs({
    options: {
        tool: { type: 'string', default: 'cypress' },
        part: { type: 'string', default: '1/1' },
        bug: { type: 'string' },
        report: { type: 'boolean', default: false },
    },
});
const bugs = JSON.parse(readFileSync('scripts/planted-bugs.json', 'utf8'));

/**
 * Collects the names of the failed tests in one Playwright report.
 * @param {object} suite - The report, or one suite inside it.
 * @param {string[]} [names] - Names found so far.
 * @returns {string[]} The names.
 */
function failedPlaywrightTests(suite, names = []) {
    suite.suites?.forEach((child) => failedPlaywrightTests(child, names));
    suite.specs?.filter((spec) => spec.tests.some((test) => test.status === 'unexpected')).forEach((spec) => names.push(spec.title));
    return names;
}

/**
 * Runs the Cypress suite. A failed spec runs once more, so a test that is only unsteady is not taken for a catch.
 * @returns {{passed: boolean, ran: number, failed: string[]}} Whether it passed, how many tests ran and which failed.
 */
function runCypress() {
    const { status, stdout } = spawnSync(process.execPath, ['cypress/scripts/run.js'], { encoding: 'utf8', maxBuffer: 2 ** 28 });
    const summary = existsSync('cypress/results/summary.json') && JSON.parse(readFileSync('cypress/results/summary.json', 'utf8'));
    if (!summary) throw new Error(`Cypress did not finish:\n${stdout.slice(-3000)}`);
    const names = [...stdout.matchAll(/^Failed: .* > (.*)$/gm)].map((match) => match[1]);
    return { passed: status === 0, ran: summary.attempts[0].tests, failed: summary.stillFailing.length ? [...new Set(names)] : [] };
}

/**
 * Runs the Playwright suite in desktop Chromium and on the phone, up to the first test that fails twice.
 * @returns {{passed: boolean, ran: number, failed: string[]}} Whether it passed, how many tests ran and which failed.
 */
function runPlaywright() {
    rmSync(PLAYWRIGHT_REPORT, { force: true });
    const { status, stderr } = spawnSync('npx', ['playwright', 'test', '--project=chromium', '--project=mobile', '--retries=1', '--max-failures=1', '--trace=off', '--reporter=json'], {
        encoding: 'utf8',
        maxBuffer: 2 ** 28,
        env: { ...process.env, PLAYWRIGHT_JSON_OUTPUT_FILE: PLAYWRIGHT_REPORT },
    });
    if (!existsSync(PLAYWRIGHT_REPORT)) throw new Error(`Playwright did not finish:\n${stderr.slice(-3000)}`);
    const report = JSON.parse(readFileSync(PLAYWRIGHT_REPORT, 'utf8'));
    return { passed: status === 0, ran: report.stats.expected + report.stats.unexpected, failed: failedPlaywrightTests(report) };
}

/**
 * Puts the bug in the page, does the work and puts the page back.
 * @param {object} bug - The bug to plant.
 * @param {string} bug.id - Its short name.
 * @param {string} bug.file - File it goes into.
 * @param {string} bug.find - Text it replaces, which must be there exactly once.
 * @param {string} bug.replace - The broken text.
 * @param {() => object} work - Runs while the bug is in place.
 * @returns {object} What the work returned.
 * @throws {Error} When the text to replace is not there exactly once.
 */
function withBug({ id, file, find, replace }, work) {
    const original = readFileSync(file, 'utf8');
    if (original.split(find).length !== 2) throw new Error(`${id}: its text must be in ${file} exactly once.`);
    try {
        writeFileSync(file, original.replace(find, () => replace));
        return work();
    } finally {
        writeFileSync(file, original);
    }
}

/**
 * Runs the suite without a bug, then once for each bug of this part.
 * @throws {Error} When the suite fails without a bug, or a run fails with no failed test.
 */
function runPart() {
    const run = { cypress: runCypress, playwright: runPlaywright }[values.tool];
    const [part, parts] = values.part.split('/').map(Number);
    const chosen = values.bug ? bugs.filter(({ id }) => id === values.bug) : bugs.filter((_, index) => index % parts === part - 1);
    if (!run || !chosen.length) throw new Error('No such tool, part or bug.');

    // A suite that fails without a bug would seem to catch everything
    const clean = run();
    if (!clean.passed || !clean.ran) throw new Error(`The suite must pass before a bug is planted. Failed: ${clean.failed.join(', ') || 'no test ran'}`);
    console.log(`Without a bug: ${clean.ran} tests pass\n`);

    const results = chosen.map((bug) => {
        const { passed, failed } = withBug(bug, run);
        if (!passed && !failed.length) throw new Error(`${bug.id}: the run failed, but no test did.`);
        console.log(`${failed.length ? 'caught' : 'MISSED'}  ${bug.id}${failed.length ? `, by "${failed[0]}"` : ''}`);
        return { id: bug.id, tool: values.tool, failed };
    });
    mkdirSync(RESULTS_DIR, { recursive: true });
    writeFileSync(`${RESULTS_DIR}/${values.tool}-${part}.json`, JSON.stringify(results, null, 2));
}

/**
 * Writes one table from all saved parts. Fails when a bug got past both suites, or when one was not tried.
 */
function report() {
    const results = globSync(`${RESULTS_DIR}/**/*.json`).flatMap((file) => JSON.parse(readFileSync(file, 'utf8')));
    /**
     * Finds the saved result of one bug with one tool.
     * @param {string} id - Name of the bug.
     * @param {string} tool - Name of the tool.
     * @returns {object|undefined} The result, if it was tried.
     */
    const find = (id, tool) => results.find((result) => result.id === id && result.tool === tool);
    /**
     * Writes one cell of the table.
     * @param {object} [result] - Saved result.
     * @returns {string} The first failed test, or why there is none.
     */
    const cell = (result) => (result ? result.failed[0] ?? '**missed**' : 'not tried');
    /**
     * Counts the bugs a tool caught.
     * @param {string} tool - Name of the tool.
     * @returns {number} How many.
     */
    const caught = (tool) => bugs.filter(({ id }) => find(id, tool)?.failed.length).length;
    const lines = [
        `Cypress caught ${caught('cypress')} of ${bugs.length} planted bugs, Playwright ${caught('playwright')}.`,
        '',
        '| Planted bug | Cypress test that failed | Playwright test that failed |',
        '| --- | --- | --- |',
        ...bugs.map(({ id, bug }) => `| ${bug} | ${TOOLS.map((tool) => cell(find(id, tool))).join(' | ')} |`),
    ];
    console.log(lines.join('\n'));
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join('\n')}\n`);

    const untried = bugs.filter(({ id }) => TOOLS.some((tool) => !find(id, tool)));
    const missed = bugs.filter(({ id }) => TOOLS.every((tool) => !find(id, tool)?.failed.length));
    if (untried.length) console.log(`\nNot tried with both: ${untried.map(({ id }) => id).join(', ')}`);
    if (missed.length) console.log(`\nMissed by both: ${missed.map(({ id }) => id).join(', ')}`);
    process.exitCode = untried.length || missed.length ? 1 : 0;
}

if (values.report) report();
else runPart();
