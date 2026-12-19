
import { defineConfig } from 'vitest/config'

export default defineConfig({
  esbuild: {
    jsx: 'automatic',
  },

  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./react-app/src/tests/setup.js'],

    include: [
      'react-app/src/**/*.test.{js,jsx}',
    ],

    clearMocks: true,
    restoreMocks: true,

    env: {
      VITE_API_URL: '/api',
    },
  },
})
