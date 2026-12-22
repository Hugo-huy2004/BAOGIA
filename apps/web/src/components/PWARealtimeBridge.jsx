import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { clearMemberSession, getMemberSession, getMemberToken } from '../services/api/core/authSession';
import { webPushHelper } from '../utils/webPushHelper';

const apiBase = import.meta.env.VITE_API_URL || '/api';

function realtimeUrl() {
  const apiUrl = new URL(apiBase, window.location.origin);
  const protocol = apiUrl.protocol === 'https:' ? 'wss:' : 'ws:';
  const basePath = apiUrl.pathname.replace(/\/api\/?$/, '').replace(/\/$/, '');
  return `${protocol}//${apiUrl.host}${basePath}/ws`;
}

export default function PWARealtimeBridge() {
  useLocation(); // Re-evaluate the stored member session after login/logout navigation.
  const session = getMemberSession();
  const email = session?.email;
  const token = session?.token;
  const retryTimer = useRef(null);
  const retryCount = useRef(0);

  useEffect(() => {
    if (!email) return undefined;

    let socket;
    let disposed = false;
    let probing = false;

    let stableTimer = null;
    const connect = async () => {
      if (disposed) return;
      window.clearTimeout(retryTimer.current);
      if (socket && socket.readyState <= WebSocket.OPEN) return;
      if (navigator.onLine === false || !getMemberToken()) return;
      if (probing) return;
      probing = true;
      try {
        const health = await fetch(`${apiBase}/health`, { credentials: 'omit', cache: 'no-store' });
        if (!health.ok) { scheduleReconnect(); return; }
      } catch {
        scheduleReconnect();
        return;
      } finally {
        probing = false;
      }
      if (disposed || socket) return;
      let connection;
      try {
        connection = new WebSocket(realtimeUrl());
        socket = connection;
      } catch (error) {
        console.warn("WebSocket initialization error:", error);
        scheduleReconnect();
        return;
      }

      connection.addEventListener('open', () => {
        if (disposed || socket !== connection) { connection.close(); return; }
        stableTimer = window.setTimeout(() => { retryCount.current = 0; }, 4000);
      });
      connection.addEventListener('message', (event) => {
        if (disposed || socket !== connection) return;
        try {
          const data = JSON.parse(event.data);

          if (data.type === 'bio_status_update') {
            window.dispatchEvent(new CustomEvent('hugo:bio-update', { detail: data }));
            return;
          }

          if (data.type === 'member_account_deleted') {
            window.dispatchEvent(new CustomEvent('hugo:member-account-deleted'));
            return;
          }

        } catch {}
      });
      connection.addEventListener('error', () => {
        // Suppress console spam on server 503 / network downtime
      });
      connection.addEventListener('close', (event) => {
        if (stableTimer) { window.clearTimeout(stableTimer); stableTimer = null; }
        if (disposed || socket !== connection) return;
        socket = null;
        if (event.code === 4001) {
          if (getMemberToken() === token) clearMemberSession();
          return;
        }
        scheduleReconnect();
      });
    };

    const scheduleReconnect = () => {
      window.clearTimeout(retryTimer.current);
      const ceiling = Math.min(60000, 1000 * (2 ** Math.min(6, retryCount.current++)));
      retryTimer.current = window.setTimeout(connect, Math.random() * ceiling);
    };

    connect();

    // Cho phép mọi component gửi qua socket dùng chung.
    const handleRealtimeSend = (e) => {
      try { if (socket && socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(e.detail)); } catch {}
    };
    window.addEventListener('hugo:realtime-send', handleRealtimeSend);

    const handleResume = () => {
      if (document.visibilityState === 'visible') connect();
    };
    const handleOnline = () => {
      if (!socket || socket.readyState > WebSocket.OPEN) connect();
    };
    document.addEventListener('visibilitychange', handleResume);
    window.addEventListener('online', handleOnline);
    const handlePushMessage = (event) => {
      if (event.data?.type !== 'HUGO_PUSH') return;
      window.dispatchEvent(new CustomEvent('hugo:notification', { detail: event.data.payload }));
    };
    navigator.serviceWorker?.addEventListener('message', handlePushMessage);

    // Always subscribe silently when permission is already granted.
    if (webPushHelper.isSupported() && Notification.permission === 'granted') {
      webPushHelper.registerAndSubscribe(email).catch(() => {});
    }

    return () => {
      disposed = true;
      window.clearTimeout(retryTimer.current);
      if (stableTimer) window.clearTimeout(stableTimer);
      window.removeEventListener('hugo:realtime-send', handleRealtimeSend);
      // Let a pending handshake finish, then close it. Calling close() while
      // CONNECTING can produce a browser warning during StrictMode remounts.
      if (socket && socket.readyState === WebSocket.CONNECTING) {
        const pending = socket;
        pending.addEventListener('open', () => pending.close(), { once: true });
      } else if (socket) socket.close();
      document.removeEventListener('visibilitychange', handleResume);
      window.removeEventListener('online', handleOnline);
      navigator.serviceWorker?.removeEventListener('message', handlePushMessage);
    };
  }, [email, token]);

  return null;
}
