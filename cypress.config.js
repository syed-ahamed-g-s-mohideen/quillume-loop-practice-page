import createBundler from '@bahmutov/cypress-esbuild-preprocessor';
import codeCoverageTask from '@cypress/code-coverage/task';
import { plugin as cypressGrepPlugin } from '@cypress/grep/plugin';
import { defineConfig } from 'cypress';

const isCoverageEnabled = process.env.ENABLE_COVERAGE === 'true';

export default defineConfig({
    viewportWidth: 1366,
    viewportHeight: 768,
    defaultCommandTimeout: 10000,
    video: false,
    watchForFileChanges: false,
    reporter: 'mocha-junit-reporter',
    reporterOptions: { mochaFile: 'cypress/results/junit/[hash].xml' },
    expose: { grepOmitFiltered: true, coverage: isCoverageEnabled },
    e2e: {
        baseUrl: 'http://127.0.0.1:4173',
        specPattern: 'cypress/tests/**/*_spec.js',
        /**
         * Adds the bundler, the log task, coverage when asked for and tag filtering.
         * @param {(action: string, handler: unknown) => void} on - Registers what runs in Cypress's Node process.
         * @param {object} config - The resolved settings.
         * @returns {object} The settings, as the plugins left them.
         */
        setupNodeEvents(on, config) {
            on('file:preprocessor', createBundler({ tsconfig: 'jsconfig.json' }));
            on('task', {
                /**
                 * Prints a test's message in the terminal.
                 * @param {string} message - What to print.
                 * @returns {null} Nothing, as Cypress asks of a task.
                 */
                log(message) {
                    console.log(message);
                    return null;
                },
            });
            if (isCoverageEnabled) codeCoverageTask(on, config);
            cypressGrepPlugin(config);
            return config;
        },
    },
});
