import { spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { appendFileSync, existsSync, globSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';

import cypress from 'cypress';
import httpServer from 'http-server';
import { createInstrumenter } from 'istanbul-lib-instrument';

const ATTEMPTS_DIR = 'cypress/attempts';
const OUTPUT_DIRS = [ATTEMPTS_DIR, 'cypress/results', 'cypress/screenshots', '.nyc_output', 'coverage'];
const SPEC_PATTERN = 'cypress/tests/**/*_spec.js';

const { values } = parseArgs({
    options: {
        tag: { type: 'string' },
        spec: { type: 'string' },
        open: { type: 'boolean', default: false },
        coverage: { type: 'boolean', default: false },
        reruns: { type: 'string', default: '1' },
    },
});

/**
 * Serves a copy of index.js that counts what runs.
 * @returns {(request: import('node:http').IncomingMessage, response: import('node:http').ServerResponse) => void}
 * The step.
 */
function serveInstrumentedScript() {
    const code = createInstrumenter({ produceSourceMap: false }).instrumentSync(readFileSync('index.js', 'utf8'), resolve('index.js'));
    return (request, response) => {
        if (request.url.split('?')[0] !== '/index.js') {
            response.emit('next');
            return;
        }
        response.setHeader('Content-Type', 'text/javascript; charset=utf-8');
        response.end(code);
    };
}

/**
 * Checks coverage against the limits in `.nycrc.json`.
 * @returns {number} 1 when below a limit.
 */
function checkCoverage() {
    return spawnSync(process.execPath, ['node_modules/nyc/bin/nyc.js', 'check-coverage'], { stdio: 'inherit' }).status ?? 1;
}

/**
 * Keeps an attempt's reports before the next run deletes them.
 * @param {number} attempt - Its number, 0 for the first run.
 */
function keepEvidence(attempt) {
    const target = `${ATTEMPTS_DIR}/attempt-${attempt}`;
    mkdirSync(target, { recursive: true });
    for (const [from, to] of [['cypress/results/junit', 'junit'], ['cypress/screenshots', 'screenshots']]) {
        if (existsSync(from)) renameSync(from, `${target}/${to}`);
    }
}

/**
 * Lists the specs holding a tagged test.
 * @param {string} tag - Tag, e.g. `@smoke`.
 * @returns {string} Spec paths separated by commas.
 */
function specsWithTag(tag) {
    const name = `TEST_TAG_${tag.replace('@', '').toUpperCase()}`;
    return globSync(SPEC_PATTERN).filter((file) => readFileSync(file, 'utf8').includes(name)).join(',');
}

/**
 * Runs Cypress once.
 * @param {string} [spec] - Comma separated specs, or all.
 * @returns {Promise<{tests: number, passed: number, failed: string[]}>} Counts and failed specs.
 */
async function runOnce(spec) {
    const results = await cypress.run({ spec, expose: values.tag ? { grepTags: values.tag } : {} });
    if (results.status === 'failed') throw new Error(results.message);
    // Logged too, to save a download
    results.runs.flatMap((run) => run.tests).filter((test) => test.state === 'failed')
        .forEach((test) => console.log(`\nFailed: ${test.title.join(' > ')}\n${test.displayError}`));
    return {
        tests: results.totalTests,
        passed: results.totalPassed,
        failed: results.runs.filter((run) => run.stats.failures > 0).map((run) => run.spec.relative.replaceAll('\\', '/')),
    };
}

/**
 * Runs the specs, reruns the failed ones and writes the summary.
 * @returns {Promise<number>} 1 when a spec still fails.
 */
async function runWithReruns() {
    OUTPUT_DIRS.forEach((directory) => rmSync(directory, { recursive: true, force: true }));
    const specs = values.spec ?? (values.tag ? specsWithTag(values.tag) : undefined);
    if (specs === '') throw new Error(`No spec has a test tagged ${values.tag}.`);
    const attempts = [await runOnce(specs)];
    if (attempts[0].tests === 0) throw new Error('No test matched the tag or spec.');

    // Only failed specs rerun, and a later pass is reported as flaky.
    while (attempts.at(-1).failed.length && attempts.length <= Number(values.reruns)) {
        keepEvidence(attempts.length - 1);
        attempts.push(await runOnce(attempts.at(-1).failed.join(',')));
    }

    const stillFailing = attempts.at(-1).failed;
    const flaky = attempts[0].failed.filter((spec) => !stillFailing.includes(spec));
    mkdirSync('cypress/results', { recursive: true });
    writeFileSync('cypress/results/summary.json', JSON.stringify({ tag: values.tag ?? 'all', attempts, flaky, stillFailing }, null, 2));

    console.log(`\nFirst run: ${attempts[0].passed} of ${attempts[0].tests} tests passed`);
    if (flaky.length) {
        console.log(`Passed only on a rerun (flaky): ${flaky.join(', ')}`);
        console.log(`::warning title=Flaky Cypress specs::Passed only on a rerun: ${flaky.join(', ')}`);
        if (process.env.GITHUB_STEP_SUMMARY) {
            const list = flaky.map((spec) => `- \`${spec}\``).join('\n');
            appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Flaky Cypress specs\n\nPassed only on a rerun:\n\n${list}\n`);
        }
    }
    if (stillFailing.length) {
        console.log(`Still failing: ${stillFailing.join(', ')}`);
        return 1;
    }
    return values.coverage ? checkCoverage() : 0;
}

/**
 * Opens the Cypress app and waits until it is closed.
 * @returns {Promise<number>} The exit code.
 */
async function openCypress() {
    await cypress.open({ testingType: 'e2e' });
    return 0;
}

// Read by the Cypress config.
process.env.ENABLE_COVERAGE = String(values.coverage);
const site = httpServer.createServer({ root: '.', cache: -1, before: values.coverage ? [serveInstrumentedScript()] : [] });
site.listen(4173, '127.0.0.1');
await once(site.server, 'listening');
// A run that ends early counts as failed.
process.exitCode = 1;
try {
    process.exitCode = values.open ? await openCypress() : await runWithReruns();
} finally {
    site.close();
}
