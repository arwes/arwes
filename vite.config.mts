import { defineConfig } from 'vitest/config'
import { transformWithEsbuild } from 'vite'

export default defineConfig({
  plugins: [
    {
      name: 'solid-animator-jsx',
      enforce: 'pre',
      async transform(code, id) {
        if (!id.includes('/packages/solid-animator/') || !id.endsWith('.tsx')) {
          return null
        }

        return transformWithEsbuild(code, id, {
          loader: 'tsx',
          jsx: 'automatic',
          jsxImportSource: 'solid-js/h'
        })
      }
    }
  ],
  test: {
    environment: 'jsdom',
    server: {
      deps: {
        inline: ['solid-js']
      }
    },
    setupFiles: ['./vite.setup.mts'],
    include: ['packages/*/src/**/*.test.ts', 'packages/*/src/**/*.test.tsx']
  }
})
