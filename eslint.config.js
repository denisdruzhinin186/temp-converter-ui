import js from '@eslint/js';
import globals from 'globals';

export default [
  // папку сборки не проверяем
  { ignores: ['dist/'] },
  js.configs.recommended,
  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      // точки с запятой обязательны
      semi: ['error', 'always'],
      // кавычки только одинарные
      quotes: ['error', 'single'],
    },
  },
];