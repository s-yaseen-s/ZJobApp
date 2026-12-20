
import { defineConfig } from 'vitest/config'
import path from 'node:path'

export default defineConfig({
  resolve: {
    alias: {
      react: path.resolve('node_modules/react'),
      'react-dom': path.resolve('node_modules/react-dom'),
      'react-router-dom': path.resolve('node_modules/react-router-dom'),
      '@testing-library/react': path.resolve('node_modules/@testing-library/react'),
    },
  },

  server: {
    fs: {
      allow: ['..'],
    },
  },

  esbuild: {
    jsx: 'automatic',
  },

  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./react-app/src/tests/setup.js'],

    include: [
      'react-app/src/**/*.test.{js,jsx}',
      '../tests/frontend/**/*.test.{js,jsx}',
    ],

    clearMocks: true,
    restoreMocks: true,

    env: {
      VITE_API_URL: '/api',
    },
  },
})
