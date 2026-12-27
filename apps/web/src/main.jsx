import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import './styles/liquidGlass.css'
import './i18n/config.js'
import { initSecurityShield } from './utils/security'
import { installApiAuthInterceptor } from './services/api/core/authInterceptor'
import { installClientMonitoring } from './utils/clientMonitoring'
import { initSentryMonitoring } from './utils/sentryMonitoring'
import { startBrandColorCycle } from './lib/brandColorCycle'
import { liquidPress } from './lib/liquidGlass/LiquidPressEngine'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from './lib/queryClient'
import { purgeRetiredData } from './lib/purgeRetiredData'
import { startMascots } from './mascots/index.js'

// donate.hugowishpax.studio chỉ là địa chỉ ngắn: API không nhận origin này (CORS),
// nên luôn đưa về trang ủng hộ trên www. vercel.json cũng chuyển hướng ở tầng CDN.
if (window.location.hostname === 'donate.hugowishpax.studio') {
  window.location.replace('https://www.hugowishpax.studio/donate')
}

// Dynamic import 404 auto-healing: when a new build deployment replaces hashed JS chunks,
// Vite fires 'vite:preload-error'. Automatically reload the window to fetch new manifest.
window.addEventListener('vite:preload-error', (event) => {
  event.preventDefault();
  const lastReload = sessionStorage.getItem('hugo_chunk_404_reload');
  const now = Date.now();
  if (!lastReload || now - parseInt(lastReload, 10) > 8000) {
    sessionStorage.setItem('hugo_chunk_404_reload', String(now));
    window.location.reload();
  }
});

purgeRetiredData();

// Kích hoạt khiên bảo mật chống F12/Hacker
initSecurityShield();

// Gắn member token vào mọi request API — phải chạy trước khi App render
// để không có fetch nào lọt qua trước lúc patch.
installApiAuthInterceptor();
initSentryMonitoring();
installClientMonitoring();
startBrandColorCycle();
// Cảm giác bấm kính kiểu iOS cho mọi nút — một bộ máy duy nhất ở gốc tài liệu.
liquidPress.start();

if (import.meta.env.DEV && 'serviceWorker' in navigator) {
  // Dev should always load fresh Vite modules instead of any previously cached PWA assets.
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    registrations.forEach((registration) => {
      registration.unregister().catch(() => {});
    });
  });
}

const renderApp = () => {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </React.StrictMode>,
  )
}

// Route components already wait for their language pack in App.lazyRoute.
// Mount the shell immediately so a large translation file never blocks the
// first paint; the eager core bundle covers the navbar/footer shown meanwhile.
renderApp()
// 12 nhân vật: phim mở đầu ở trang chủ (một lần), rồi một bạn đi cùng ở mọi trang. Không vào khung nhúng và trang quản trị.
if (window.self === window.top && !/^\/admin(\/|$)/.test(window.location.pathname)) {
  startMascots('studio', { film: /^\/((vi|en|zh)\/?)?$/.test(window.location.pathname) })
}
// Báo cho "gác khởi động" trong index.html biết bundle đã chạy tới đây.
window.__hugoBooted = true
try { sessionStorage.removeItem('hugo_boot_retry') } catch { /* ignore */ }
