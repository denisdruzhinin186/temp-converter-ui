import { defineConfig } from 'vitest/config';

export default defineConfig({
  // './' нужно, чтобы сайт работал на GitHub Pages
  // по адресу вида https://имя.github.io/репозиторий/
  base: './',
  test: {
    // имитация браузера в тестах (нужна для localStorage и DOM)
    environment: 'jsdom',
  },
});