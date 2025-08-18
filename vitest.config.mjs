import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: 'src/setupTests.js',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov', 'json-summary'], // <-- lcov + html
      reportsDirectory: 'coverage',
      include: ['src/**/*.{js,jsx,ts,tsx}'],
      exclude: ['**/*.test.*', '**/__tests__/**', 'src/main.jsx', 'src/index.jsx'],
      thresholds: { lines: 70, branches: 60, functions: 70, statements: 70 }
    }
  }
})
