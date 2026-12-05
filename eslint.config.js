import reactHooks from 'eslint-plugin-react-hooks';
import htmlacademy from 'eslint-config-htmlacademy/react-typescript';

export default [
  {ignores: ['dist/**', 'coverage/**']},
  ...htmlacademy,
  reactHooks.configs.flat.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      // Align with CRITERIA.md Б21/Б22 (kebab-case for all TS/TSX files, e.g. offer-card.tsx and main.tsx)
      'check-file/filename-naming-convention': ['error', {
        '**/*.{js,ts,jsx,tsx}': 'KEBAB_CASE',
      }, {ignoreMiddleExtensions: true}],
    },
  },
];
