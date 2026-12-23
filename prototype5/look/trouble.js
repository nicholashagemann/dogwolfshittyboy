// Says in plain words what went wrong, instead of leaving a page blank. A plain script, loaded before the page's own, so it still works when that one does not load.
(() => {
  const LOST = 'Part of this page did not load. Reload the page. If it stays like this, the program that serves these pages has probably stopped.';
  const SURFACE = 'Your browser did not give this page a surface to draw on, so the pictures are missing. Restart the browser, or open the page in another one.';
  let said = false;
  const say = text => {
    if (said) return; said = true;
    const note = document.createElement('p'); note.id = 'trouble'; note.setAttribute('role', 'alert'); note.textContent = text;
    note.style.cssText = 'position:fixed;z-index:9999;top:12px;left:12px;right:12px;margin:0 auto;max-width:640px;box-sizing:border-box;padding:14px 18px;background:#fff4d6;color:#2a1a10;border:2px solid #a8402c;border-radius:6px;font:600 17px/1.4 system-ui,sans-serif;text-align:left';
    (document.body || document.documentElement).append(note);
  };
  const failed = error => {
    const text = String(error?.message ?? error);
    if (/ResizeObserver/.test(text) || ['NotAllowedError', 'AbortError'].includes(error?.name)) return; // a refused copy button is not a broken page
    say(/import|module|export named/i.test(text) ? LOST : `This page stopped while drawing. Reload it, or try another browser. The browser says: ${text}`);
  };
  addEventListener('error', event => { if (event.target?.tagName === 'SCRIPT') say(LOST); else if (event instanceof ErrorEvent) failed(event.error ?? event.message); }, true);
  addEventListener('unhandledrejection', event => failed(event.reason));
  for (const Canvas of [globalThis.HTMLCanvasElement, globalThis.OffscreenCanvas]) {
    if (!Canvas) continue;
    const get = Canvas.prototype.getContext;
    Canvas.prototype.getContext = function (...asked) { const got = get.apply(this, asked); if (!got && asked[0] === '2d') say(SURFACE); return got; };
  }
})();
