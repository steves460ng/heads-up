import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // 상대 경로라서 GitHub Pages의 어떤 하위 경로에서도 동작한다.
  base: './',
  plugins: [react()],
  test: { include: ['tests/**/*.test.{ts,tsx}'] },
})
