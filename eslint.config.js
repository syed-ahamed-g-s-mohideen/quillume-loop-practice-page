import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import { defineConfig } from 'eslint/config';
import cypress from 'eslint-plugin-cypress';
import jsdoc from 'eslint-plugin-jsdoc';
import playwright from 'eslint-plugin-playwright';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import unusedImports from 'eslint-plugin-unused-imports';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/** Hooks and tests, which need a comment as much as a method does. */
const TEST_BLOCKS = 'ExpressionStatement > CallExpression[callee.name=/^(it|before|beforeEach|after|afterEach)$/]';

export default defineConfig(
    { ignores: ['coverage', '.nyc_output', 'playwright-report', 'test-results', 'vendor', 'cypress/{attempts,downloads,results,screenshots}/'] },
    js.configs.recommended,
    { languageOptions: { globals: globals.node } },
    {
        // The page's own script runs in the browser as a plain script, after Bootstrap.
        files: ['index.js'],
        extends: [jsdoc.configs['flat/recommended-error']],
        languageOptions: { sourceType: 'script', globals: { ...globals.browser, bootstrap: 'readonly' } },
    },
    {
        files: ['cypress/{support,tests}/**/*.js'],
        extends: [cypress.configs.recommended, jsdoc.configs['flat/recommended-error']],
    },
    {
        files: ['**/*.js'],
        plugins: {
            '@stylistic': stylistic,
            'simple-import-sort': simpleImportSort,
            'unused-imports': unusedImports,
        },
        rules: {
            '@stylistic/comma-dangle': ['error', 'always-multiline'],
            '@stylistic/indent': ['error', 4, { SwitchCase: 1 }],
            '@stylistic/quotes': ['error', 'single', { avoidEscape: true }],
            '@stylistic/semi': 'error',
            eqeqeq: 'error',
            'prefer-const': 'error',
            'simple-import-sort/imports': 'error',
            'unused-imports/no-unused-imports': 'error',
        },
    },
    {
        // A spec reads as steps. Browser commands belong to page objects and components.
        files: ['cypress/tests/**/*.js'],
        rules: {
            'jsdoc/require-jsdoc': ['error', { contexts: [TEST_BLOCKS] }],
            'no-restricted-globals': ['error', { name: 'cy', message: 'Call a page object or component instead.' }],
        },
    },
    {
        files: ['**/*.ts'],
        extends: [tseslint.configs.recommendedTypeChecked, jsdoc.configs['flat/recommended-typescript-error']],
        languageOptions: { parserOptions: { projectService: true } },
        rules: {
            'jsdoc/require-jsdoc': ['error', { require: { MethodDefinition: true, ClassDeclaration: true } }],
            // The types say what a function returns.
            'jsdoc/require-returns-type': 'off',
        },
    },
    {
        files: ['playwright/tests/**/*.ts'],
        extends: [playwright.configs['flat/recommended']],
        rules: {
            // Page objects hold the checks, in methods named "verify...".
            'playwright/expect-expect': ['error', { assertFunctionPatterns: ['^verify'] }],
            // A skip with a condition and a reason says which browser the check does not apply to.
            'playwright/no-skipped-test': ['warn', { allowConditional: true }],
        },
    },
);
