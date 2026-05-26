import { registerRootComponent } from 'expo';
import App from './App';

// Catch crashes before React mounts (web only)
if (typeof window !== 'undefined') {
  window.onerror = (msg, _src, _line, _col, error) => {
    document.body.innerHTML = `<div style="color:#ef4444;padding:24px;font-family:monospace;white-space:pre-wrap;background:#0f0a1e;min-height:100vh"><b>Crash (onerror):</b>\n${msg}\n\n${error?.stack ?? ''}</div>`;
  };
  window.onunhandledrejection = (event: PromiseRejectionEvent) => {
    const r = event.reason;
    document.body.innerHTML = `<div style="color:#ef4444;padding:24px;font-family:monospace;white-space:pre-wrap;background:#0f0a1e;min-height:100vh"><b>Crash (unhandledrejection):</b>\n${r?.message ?? String(r)}\n\n${r?.stack ?? ''}</div>`;
  };
}

registerRootComponent(App);
