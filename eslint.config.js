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

/**
 * Hooks and tests need comments too.
 */
const TEST_BLOCKS = 'ExpressionStatement > CallExpression[callee.name=/^(it|before|beforeEach|after|afterEach)$/]';

/**
 * The same for Playwright, whose hooks hang off `test`.
 */
const PLAYWRIGHT_BLOCKS = [
    'ExpressionStatement > CallExpression[callee.name="test"]',
    'ExpressionStatement > CallExpression' +
        '[callee.object.name="test"][callee.property.name=/^(before|after)(Each|All)$/]',
];

/**
 * Requires a comment on functions and classes.
 * @param {string[]} [contexts] - Other code that needs one too.
 * @returns {Array} The rule setting.
 */
const requireJsdoc = (contexts = []) => [
    'error',
    {
        require: {
            ArrowFunctionExpression: true,
            ClassDeclaration: true,
            ClassExpression: true,
            FunctionDeclaration: true,
            FunctionExpression: true,
            MethodDefinition: true,
        },
        checkConstructors: true,
        exemptEmptyConstructors: false,
        contexts,
    },
];

/**
 * What a comment must cover.
 */
const JSDOC_RULES = {
    'jsdoc/require-jsdoc': requireJsdoc(),
    'jsdoc/require-description': 'error',
    'jsdoc/require-param': ['error', { checkConstructors: true, checkDestructured: true }],
    'jsdoc/require-param-description': 'error',
    'jsdoc/require-returns': 'error',
    'jsdoc/require-returns-description': 'error',
    'jsdoc/check-param-names': ['error', { checkDestructured: true }],
    'jsdoc/multiline-blocks': ['error', { noSingleLineBlocks: true, singleLineTags: [] }],
};

export default defineConfig(
    { ignores: ['coverage', '.nyc_output', 'playwright-report', 'test-results', 'vendor', 'cypress/{attempts,downloads,results,screenshots}/'] },
    js.configs.recommended,
    { languageOptions: { globals: globals.node } },
    {
        // A plain browser script, loaded after Bootstrap.
        files: ['index.js'],
        languageOptions: { sourceType: 'script', globals: { ...globals.browser, bootstrap: 'readonly' } },
    },
    {
        files: ['cypress/{support,tests}/**/*.js'],
        extends: [cypress.configs.recommended],
    },
    { files: ['**/*.js'], extends: [jsdoc.configs['flat/recommended-error']], rules: JSDOC_RULES },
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
        // Browser commands belong to page objects.
        files: ['cypress/tests/**/*.js'],
        rules: {
            'jsdoc/require-jsdoc': requireJsdoc([TEST_BLOCKS]),
            'no-restricted-globals': ['error', { name: 'cy', message: 'Call a page object or component instead.' }],
        },
    },
    {
        files: ['**/*.ts'],
        extends: [tseslint.configs.recommendedTypeChecked, jsdoc.configs['flat/recommended-typescript-error']],
        languageOptions: { parserOptions: { projectService: true } },
        rules: {
            ...JSDOC_RULES,
            // The types say what a function returns.
            'jsdoc/require-returns-type': 'off',
        },
    },
    {
        files: ['playwright/tests/**/*.ts'],
        extends: [playwright.configs['flat/recommended']],
        rules: {
            'jsdoc/require-jsdoc': requireJsdoc(PLAYWRIGHT_BLOCKS),
            // Checks live in "check..." methods.
            'playwright/expect-expect': ['error', { assertFunctionPatterns: ['^check[A-Z]'] }],
            // A skip with a reason is allowed.
            'playwright/no-skipped-test': ['warn', { allowConditional: true }],
        },
    },
);
