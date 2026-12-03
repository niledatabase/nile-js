import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import reactPlugin from 'eslint-plugin-react';
import reactHooksPlugin from 'eslint-plugin-react-hooks';
import importPlugin from 'eslint-plugin-import';
import storybookPlugin from 'eslint-plugin-storybook';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';

export default [
  {
    ignores: [
      '**/dist/**',
      '**/node_modules/**',
      '**/storybook-static/**',
      '**/.next/**',
      '.yarn/**',
      '**/public/**',
      'lib/nile/src/generated/**',
      'apps/nextjs-kitchensink/components/ui/form.tsx',
      'apps/nextjs-kitchensink/components/snippets/**',
      'apps/nextjs-kitchensink/next-env.d.ts',
      '**/*.log',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  reactPlugin.configs.flat.recommended,
  ...storybookPlugin.configs['flat/recommended'],
  {
    files: ['**/*.{js,mjs,cjs,ts,jsx,tsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    plugins: {
      'react-hooks': reactHooksPlugin,
      import: importPlugin,
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
    rules: {
      'no-console': 'error',
      'react/prop-types': 'off',
      'react/react-in-jsx-scope': 'off',
      'react/jsx-key': 'error',
      'react/jsx-curly-brace-presence': ['error', 'never'],
      'react/self-closing-comp': 'error',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      'import/order': [
        'error',
        {
          'newlines-between': 'always',
          groups: ['builtin', 'external', 'parent', 'sibling', 'index'],
        },
      ],
      'import/newline-after-import': 'error',
      'import/prefer-default-export': 'off',
      'linebreak-style': ['error', 'unix'],
    },
  },
  {
    files: [
      '**/*.config.cjs',
      '**/jest.config.js',
      '**/jest.integration.config.js',
      '**/jest.setup.js',
      '**/jest.unit.setup.js',
      'commitlint.config.js',
    ],
    languageOptions: {
      sourceType: 'commonjs',
    },
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
  {
    files: [
      'apps/nextjs-kitchensink/scripts/**/*.{js,mjs}',
      'scripts/**/*.{js,mjs}',
    ],
    rules: {
      'no-console': 'off',
    },
  },
  eslintPluginPrettierRecommended,
];
