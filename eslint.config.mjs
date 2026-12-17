import next from 'eslint-config-next/core-web-vitals';
import tseslint from 'typescript-eslint';

// eslint-config-next 16 ships a native flat config (array), so we spread it
// directly instead of going through the legacy FlatCompat shim. The
// core-web-vitals entry already bundles next/typescript.
const eslintConfig = [
  ...next,
  {
    // Scope our type-aware overrides to TS sources only — running
    // consistent-type-imports (which needs type information) over plain JS
    // config files like this one would error.
    files: ['**/*.{ts,tsx}'],
    plugins: { '@typescript-eslint': tseslint.plugin },
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': 'warn',
    },
  },
  {
    ignores: ['out/**', '.next/**', 'node_modules/**', 'scripts/**'],
  },
];

export default eslintConfig;
