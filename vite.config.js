import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// 公開するときのパス。
// GitHub Pages では「https://ユーザー名.github.io/リポジトリ名/」で公開されるため、
// GitHub Actions でビルドするときに BASE_PATH="/リポジトリ名/" を渡す。
// 手元で動かすときは何も指定しないので「/」になる。
const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  base,
  // CodeMirror を含むので1ファイルが大きめ（約500KB）。自分専用アプリなので警告の基準を上げておく
  build: { chunkSizeWarningLimit: 1000 },
  // コードを動かす Web Worker も ES モジュールとしてビルドする
  worker: { format: 'es' },
  plugins: [
    VitePWA({
      // 新しい版を公開したら、次に開いたときに自動で入れ替わる
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['favicon.ico', 'apple-touch-icon-180x180.png', 'icon.svg'],
      manifest: {
        id: base,
        name: 'スクリプトクエスト',
        short_name: 'スクリプトクエスト',
        description: 'JavaScript と ServiceNow のスクリプトをクエスト形式で学ぶ、自分専用のアプリ',
        lang: 'ja',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#1b1a2e',
        background_color: '#1b1a2e',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // オフラインでも全クエストを使えるように、画面の部品をすべて保存しておく
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}'],
      },
    }),
  ],
  server: {
    // 同じWi-Fiのスマホから開けるようにする
    host: true,
  },
  preview: {
    host: true,
  },
});
