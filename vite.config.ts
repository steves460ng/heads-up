/** 개발 서버, 빌드, 테스트의 설정 */
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { offline } from './pwa/plugin.ts'

export default defineConfig({
  // 상대 경로라서 GitHub Pages의 어떤 하위 경로에서도 동작한다.
  base: './',
  plugins: [react(), offline()],
  test: { include: ['tests/**/*.test.{ts,tsx}'] },
})
