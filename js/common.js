/**
 * onlinegames.stream - Common Site Scripts & Mobile Gamepad Engine
 * Handles global loader, pseudo-fullscreen safeguard, ad mocks,
 * and universal on-screen touch gamepad for mobile/tablet retro gaming.
 */

// Global ad stub so external ad references fail silently
window.adsbygoogle = window.adsbygoogle || [];

// Single authoritative capture-phase safeguard & delegated fullscreen controller
window.__ogFullscreenToggle = null;
window.__ogPseudoExit = null;
document.addEventListener('click', function (e) {
  const fsBtn = e.target.closest('#fullscreen-btn');
  if (fsBtn) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    if (typeof window.__ogFullscreenToggle === 'function') {
      window.__ogFullscreenToggle();
    }
    return;
  }
  const exitBtn = e.target.closest('.pseudo-exit-btn');
  if (exitBtn) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    if (typeof window.__ogPseudoExit === 'function') {
      window.__ogPseudoExit();
    }
    return;
  }
  const btn = e.target.closest('.action-btn[href="#"]');
  if (btn) {
    e.preventDefault();
  }
}, true);

document.addEventListener('DOMContentLoaded', function () {
  // Hide global loader immediately without delay
  const loader = document.getElementById('global-loader');
  if (loader) {
    loader.style.display = 'none';
    loader.classList.add('loader-hidden');
  }

  // Instant Link Prefetching on Hover/Touch for zero latency navigation
  const prefetchedUrls = new Set();
  function prefetchLink(url) {
    if (!url || !url.startsWith('/') || url.startsWith('//') || prefetchedUrls.has(url)) return;
    prefetchedUrls.add(url);
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = url;
    document.head.appendChild(link);
  }

  document.addEventListener('mouseover', function (e) {
    const a = e.target.closest('a[href^="/"]');
    if (a) prefetchLink(a.getAttribute('href'));
  }, { passive: true });

  document.addEventListener('touchstart', function (e) {
    const a = e.target.closest('a[href^="/"]');
    if (a) prefetchLink(a.getAttribute('href'));
  }, { passive: true });

  // Fullscreen & Pseudo-Fullscreen Handler
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isTouchDevice = isIOS || ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

  const fullscreenBtn = document.getElementById('fullscreen-btn');
  const container = document.querySelector('.app-container') || document.querySelector('.game-wrapper');
  const playerControls = document.querySelector('.player-controls');

  if (container) {
    let exitBtn = container.querySelector('.pseudo-exit-btn');
    if (!exitBtn) {
      exitBtn = document.createElement('button');
      exitBtn.className = 'pseudo-exit-btn';
      exitBtn.setAttribute('type', 'button');
      exitBtn.setAttribute('aria-label', 'Exit Fullscreen');
      exitBtn.setAttribute('title', 'Exit Fullscreen');
      exitBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
      container.appendChild(exitBtn);
    }

    function notifyResize() {
      try {
        window.dispatchEvent(new Event('resize'));
        setTimeout(() => window.dispatchEvent(new Event('resize')), 120);
      } catch (_) {}
    }

    function focusGameStage() {
      const iframeEl = container.querySelector('iframe');
      if (iframeEl) {
        try { iframeEl.focus({ preventScroll: true }); } catch (_) {}
        try { if (iframeEl.contentWindow) iframeEl.contentWindow.focus(); } catch (_) {}
        return;
      }
      const cvs = container.querySelector('canvas');
      if (cvs) {
        try { cvs.focus({ preventScroll: true }); } catch (_) {}
      }
    }

    function togglePseudoFullscreen(enable) {
      const active = (typeof enable === 'boolean') ? enable : !container.classList.contains('is-pseudo-fullscreen');
      if (active) {
        container.classList.add('is-pseudo-fullscreen');
        document.documentElement.classList.add('pseudo-fullscreen-active');
        document.body.classList.add('pseudo-fullscreen-active');
      } else {
        container.classList.remove('is-pseudo-fullscreen');
        document.documentElement.classList.remove('pseudo-fullscreen-active');
        document.body.classList.remove('pseudo-fullscreen-active');
      }
      notifyResize();
      if (active) setTimeout(focusGameStage, 60);
    }

    window.__ogPseudoExit = function () {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      }
      togglePseudoFullscreen(false);
    };

    window.__ogFullscreenToggle = function () {
      const fsElement = document.fullscreenElement || document.webkitFullscreenElement;
      if (fsElement) {
        if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        togglePseudoFullscreen(false);
        return;
      }

      if (container.classList.contains('is-pseudo-fullscreen')) {
        togglePseudoFullscreen(false);
        return;
      }

      const target = container;
      if (isIOS || (!document.fullscreenEnabled && !document.webkitFullscreenEnabled)) {
        togglePseudoFullscreen(true);
        return;
      }

      const req = target.requestFullscreen || target.webkitRequestFullscreen || target.msRequestFullscreen;
      if (req) {
        try {
          let promise;
          if (target.requestFullscreen) {
            try { promise = target.requestFullscreen({ navigationUI: 'hide' }); }
            catch (_) { promise = target.requestFullscreen(); }
          } else {
            promise = req.call(target);
          }
          if (promise && typeof promise.then === 'function') {
            promise.then(function () {
              notifyResize();
              setTimeout(focusGameStage, 80);
            }).catch(function () {
              togglePseudoFullscreen(true);
            });
          } else {
            notifyResize();
            setTimeout(focusGameStage, 80);
          }
        } catch (err) {
          togglePseudoFullscreen(true);
        }
      } else {
        togglePseudoFullscreen(true);
      }

      if ('keyboard' in navigator && 'lock' in navigator.keyboard) {
        navigator.keyboard.lock(['Escape']).catch(function () {});
      }
    };

    if (fullscreenBtn && !fullscreenBtn.dataset.ogBound) {
      fullscreenBtn.dataset.ogBound = '1';
    }

    const onFullscreenChange = function () {
      const active = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      if (!active) {
        if ('keyboard' in navigator && 'unlock' in navigator.keyboard) {
          navigator.keyboard.unlock();
        }
      } else {
        setTimeout(focusGameStage, 80);
      }
      notifyResize();
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);
    window.addEventListener('orientationchange', notifyResize);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && container.classList.contains('is-pseudo-fullscreen')) {
        togglePseudoFullscreen(false);
      }
    });

    // ==========================================
    // Universal Mobile Virtual Gamepad Injection
    // ==========================================
    const vpad = document.createElement('div');
    const defaultWasd = /\/apps\/(?:minecraft|bully|gta-4|max-payne|red-dead|midnight-club|gta-advance|gta-san-andreas)(?:\/|$)/i.test(location.pathname);
    let dpadMode = defaultWasd ? 'wasd' : 'arrows';

    vpad.className = 'virtual-gamepad';
    vpad.id = 'virtual-gamepad';
    vpad.innerHTML = `
      <div class="vpad-dpad">
        <button type="button" class="vpad-btn vpad-up" data-key="${defaultWasd ? 'w' : 'ArrowUp'}" data-code="${defaultWasd ? 'KeyW' : 'ArrowUp'}" data-keycode="${defaultWasd ? '87' : '38'}">▲</button>
        <button type="button" class="vpad-btn vpad-left" data-key="${defaultWasd ? 'a' : 'ArrowLeft'}" data-code="${defaultWasd ? 'KeyA' : 'ArrowLeft'}" data-keycode="${defaultWasd ? '65' : '37'}">◀</button>
        <div class="vpad-center"></div>
        <button type="button" class="vpad-btn vpad-right" data-key="${defaultWasd ? 'd' : 'ArrowRight'}" data-code="${defaultWasd ? 'KeyD' : 'ArrowRight'}" data-keycode="${defaultWasd ? '68' : '39'}">▶</button>
        <button type="button" class="vpad-btn vpad-down" data-key="${defaultWasd ? 's' : 'ArrowDown'}" data-code="${defaultWasd ? 'KeyS' : 'ArrowDown'}" data-keycode="${defaultWasd ? '83' : '40'}">▼</button>
      </div>
      <div class="vpad-utility">
        <button type="button" class="vpad-util-btn" id="vpad-mode-btn" title="Switch D-Pad between Arrow Keys and WASD">${defaultWasd ? 'WASD' : 'ARROWS'}</button>
        <button type="button" class="vpad-btn vpad-util-btn" data-key="f" data-code="KeyF" data-keycode="70">F / CAR</button>
        <button type="button" class="vpad-btn vpad-util-btn" data-key="Shift" data-code="ShiftLeft" data-keycode="16">SHIFT</button>
      </div>
      <div class="vpad-actions">
        <button type="button" class="vpad-btn vpad-action-btn vpad-btn-blue" data-mouse="1" data-key="z" data-code="KeyZ" data-keycode="90">FIRE</button>
        <button type="button" class="vpad-btn vpad-action-btn vpad-btn-green" data-key="x" data-code="KeyX" data-keycode="88">X</button>
        <button type="button" class="vpad-btn vpad-action-btn" data-key=" " data-code="Space" data-keycode="32">JUMP</button>
        <button type="button" class="vpad-btn vpad-action-btn vpad-btn-yellow" data-key="Enter" data-code="Enter" data-keycode="13">ACT</button>
      </div>
    `;
    container.appendChild(vpad);

    const modeBtn = document.getElementById('vpad-mode-btn');
    if (modeBtn) {
      const syncMode = () => {
        const isW = dpadMode === 'wasd';
        modeBtn.textContent = isW ? 'WASD' : 'ARROWS';
        const map = isW
          ? { up: ['w', 'KeyW', '87'], down: ['s', 'KeyS', '83'], left: ['a', 'KeyA', '65'], right: ['d', 'KeyD', '68'] }
          : { up: ['ArrowUp', 'ArrowUp', '38'], down: ['ArrowDown', 'ArrowDown', '40'], left: ['ArrowLeft', 'ArrowLeft', '37'], right: ['ArrowRight', 'ArrowRight', '39'] };
        for (const [dir, [k, c, kc]] of Object.entries(map)) {
          const el = vpad.querySelector('.vpad-' + dir);
          if (el) { el.dataset.key = k; el.dataset.code = c; el.dataset.keycode = kc; }
        }
      };
      modeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        dpadMode = dpadMode === 'wasd' ? 'arrows' : 'wasd';
        syncMode();
      });
    }

    // Add Toggle Controls Button in Player Controls
    if (playerControls) {
      let ctrlBtn = document.getElementById('toggle-controls-btn');
      if (!ctrlBtn) {
        ctrlBtn = document.createElement('a');
        ctrlBtn.id = 'toggle-controls-btn';
        ctrlBtn.className = 'action-btn';
        ctrlBtn.href = '#';
        ctrlBtn.innerHTML = `
          <svg viewBox="0 0 24 24"><path d="M17,6H7A6,6 0 0,0 1,12A6,6 0 0,0 7,18H17A6,6 0 0,0 23,12A6,6 0 0,0 17,6M17,16H7A4,4 0 0,1 3,12A4,4 0 0,1 7,8H17A4,4 0 0,1 21,12A4,4 0 0,1 17,16M6,13H8V15H9V13H11V12H9V10H8V12H6V13M15.5,12A1.5,1.5 0 0,1 17,13.5A1.5,1.5 0 0,1 15.5,15A1.5,1.5 0 0,1 14,13.5A1.5,1.5 0 0,1 15.5,12M18.5,9A1.5,1.5 0 0,1 20,10.5A1.5,1.5 0 0,1 18.5,12A1.5,1.5 0 0,1 17,10.5A1.5,1.5 0 0,1 18.5,9Z"></path></svg>
          <span id="controls-btn-text">Controls</span>
        `;
        playerControls.insertBefore(ctrlBtn, playerControls.firstChild);
      }

      ctrlBtn.addEventListener('click', function (e) {
        e.preventDefault();
        vpad.classList.toggle('is-visible');
        ctrlBtn.classList.toggle('active', vpad.classList.contains('is-visible'));
      });

      const iframeEl = container.querySelector('iframe');
      function syncNativeTouchState(overrideNative) {
        const curSrc = (iframeEl && (iframeEl.getAttribute('src') || iframeEl.src)) || '';
        const autoNative = /\/apps\/(?:gta-5|san-andreas|project-igi|gta-3|vice-city|dr-driving|hill-climb-racing|diamond-rush|emulator|doom)(?:\/|\.html|$)/i.test(curSrc);
        const hasNative = (typeof overrideNative === 'boolean')
          ? overrideNative
          : (container.hasAttribute('data-native-touch') ? container.getAttribute('data-native-touch') === 'true' : autoNative);
        if (hasNative) {
          container.setAttribute('data-native-touch', 'true');
          ctrlBtn.style.display = 'none';
          vpad.classList.remove('is-visible');
          ctrlBtn.classList.remove('active');
        } else {
          container.removeAttribute('data-native-touch');
          ctrlBtn.style.display = '';
          if (isTouchDevice && window.innerWidth <= 1280) {
            vpad.classList.add('is-visible');
            ctrlBtn.classList.add('active');
          }
        }
      }
      window.__ogSyncTouchControls = syncNativeTouchState;
      syncNativeTouchState();

      if (window.MutationObserver) {
        new MutationObserver(() => {
          const isNative = container.getAttribute('data-native-touch') === 'true';
          ctrlBtn.style.display = isNative ? 'none' : '';
          if (isNative) {
            vpad.classList.remove('is-visible');
            ctrlBtn.classList.remove('active');
          } else if (isTouchDevice && window.innerWidth <= 1280) {
            vpad.classList.add('is-visible');
            ctrlBtn.classList.add('active');
          }
        }).observe(container, { attributes: true, attributeFilter: ['data-native-touch'] });
      }
    }

    // Synthetic Keyboard & Pointer Dispatcher
    function dispatchSyntheticKey(type, btn) {
      const iframe = container.querySelector('iframe');
      const isMouse = btn.dataset.mouse === '1';
      if (isMouse && iframe && iframe.contentWindow) {
        try {
          iframe.contentWindow.postMessage({ type: 'og-mouse', eventType: type === 'keydown' ? 'mousedown' : 'mouseup', button: 0 }, '*');
        } catch (e) {}
        if (!iframe.getAttribute('src')?.includes('/api/proxy/')) {
          try {
            const iDoc = iframe.contentDocument;
            const iCanvas = iDoc && iDoc.querySelector('canvas');
            if (iCanvas) {
              const r = iCanvas.getBoundingClientRect();
              iCanvas.dispatchEvent(new MouseEvent(type === 'keydown' ? 'mousedown' : 'mouseup', {
                bubbles: true, cancelable: true, clientX: Math.round(r.left + r.width / 2), clientY: Math.round(r.top + r.height / 2), button: 0
              }));
            }
          } catch (_) {}
        }
      }

      const key = btn.dataset.key;
      const code = btn.dataset.code;
      const KEY_CODE_MAP = {
        ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39,
        ' ': 32, Space: 32, Enter: 13, Shift: 16, ShiftLeft: 16,
        Control: 17, ControlLeft: 17, Escape: 27, Tab: 9,
        w: 87, W: 87, a: 65, A: 65, s: 83, S: 83, d: 68, D: 68,
        z: 90, Z: 90, x: 88, X: 88, c: 67, C: 67, e: 69, E: 69, f: 70, F: 70
      };
      const codeNum = parseInt(btn.dataset.keycode, 10) || KEY_CODE_MAP[key] || KEY_CODE_MAP[code] || (key && key.length === 1 ? key.toUpperCase().charCodeAt(0) : 0);
      const normCode = key === ' ' ? 'Space' : code;
      const synthInit = {
        key: key,
        code: normCode,
        keyCode: codeNum,
        which: codeNum,
        charCode: type === 'keypress' ? codeNum : 0,
        bubbles: true,
        cancelable: true,
        composed: true
      };
      const makeKeyEv = () => {
        const evObj = new KeyboardEvent(type, synthInit);
        try {
          if (evObj.keyCode !== codeNum) Object.defineProperty(evObj, 'keyCode', { get: () => codeNum });
          if (evObj.which !== codeNum) Object.defineProperty(evObj, 'which', { get: () => codeNum });
        } catch (_) {}
        return evObj;
      };

      // Dispatch onto local page/canvas if there is no iframe (e.g., gta-1, gta-2)
      if (!iframe) {
        const localCanvas = container.querySelector('canvas') || document.querySelector('canvas');
        if (type === 'keydown' && localCanvas && document.activeElement !== localCanvas) {
          try { localCanvas.focus({ preventScroll: true }); } catch (_) {}
        }
        try { (localCanvas || document).dispatchEvent(makeKeyEv()); } catch (_) {}
        return;
      }

      const iframeSrc = iframe.getAttribute('src') || iframe.src || '';
      if (iframe.contentWindow) {
        if (iframeSrc.includes('/api/proxy/')) {
          try {
            if (type === 'keydown') iframe.contentWindow.focus();
            iframe.contentWindow.postMessage({ type: 'og-key', eventType: type, key, code: normCode, keyCode: codeNum }, '*');
          } catch (e) {}
        } else {
          try {
            const iDoc = iframe.contentDocument;
            if (iDoc) {
              const iCanvas = iDoc.querySelector('canvas');
              if (type === 'keydown' && iCanvas && iDoc.activeElement !== iCanvas) {
                try { iCanvas.focus({ preventScroll: true }); } catch (_) {}
              }
              const target = iCanvas || iDoc.activeElement || iDoc.body || iDoc;
              target.dispatchEvent(makeKeyEv());
            } else {
              iframe.contentWindow.postMessage({ type: 'og-key', eventType: type, key, code: normCode, keyCode: codeNum }, '*');
            }
          } catch (e) {
            try {
              iframe.contentWindow.postMessage({ type: 'og-key', eventType: type, key, code: normCode, keyCode: codeNum }, '*');
            } catch (_) {}
          }
        }
      }
    }

    vpad.querySelectorAll('.vpad-btn').forEach(btn => {
      const start = (e) => {
        e.preventDefault();
        e.stopPropagation();
        btn.classList.add('vpad-active');
        dispatchSyntheticKey('keydown', btn);
      };
      const end = (e) => {
        e.preventDefault();
        e.stopPropagation();
        btn.classList.remove('vpad-active');
        dispatchSyntheticKey('keyup', btn);
      };

      btn.addEventListener('touchstart', start, { passive: false });
      btn.addEventListener('touchend', end, { passive: false });
      btn.addEventListener('touchcancel', end, { passive: false });
      btn.addEventListener('mousedown', start);
      btn.addEventListener('mouseup', end);
      btn.addEventListener('mouseleave', end);
    });
  }

  // Highlight active top nav link and inject floating Apple mobile tab bar (< 900px)
  const pathname = (window.location.pathname || '/').replace(/index\.html$/, '');
  document.querySelectorAll('#nav-H a, #butn-block a').forEach(link => {
    try {
      const href = new URL(link.getAttribute('href'), window.location.origin).pathname.replace(/index\.html$/, '');
      const isCurrent = href === '/' ? pathname === '/' : pathname.startsWith(href);
      if (isCurrent) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
    } catch (_) {}
  });

  if (!document.body.classList.contains('cg-body') && !document.getElementById('og-mobile-tabbar')) {
    const tabs = [
      {
        label: 'Home',
        href: '/',
        match: (p) => p === '/',
        svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>'
      },
      {
        label: 'Arcade',
        href: '/arcade/',
        match: (p) => p.startsWith('/arcade'),
        svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="11" rx="5.5"/><path d="M7 12.5h4M9 10.5v4"/><circle cx="15.5" cy="11.5" r=".8" fill="currentColor"/><circle cx="17.5" cy="13.5" r=".8" fill="currentColor"/></svg>'
      },
      {
        label: 'Apps',
        href: '/apps/',
        match: (p) => p.startsWith('/apps'),
        svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/></svg>'
      },
      {
        label: 'Directory',
        href: '/directory/',
        match: (p) => p.startsWith('/directory'),
        svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="15.5 8.5 13.8 13.8 8.5 15.5 10.2 10.2 15.5 8.5"/></svg>'
      },
      {
        label: 'Archives',
        href: '/archives/',
        match: (p) => p.startsWith('/archives'),
        svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16v4H4z"/><path d="M5 10v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9"/><path d="M10 14h4"/></svg>'
      }
    ];
    const nav = document.createElement('nav');
    nav.id = 'og-mobile-tabbar';
    nav.className = 'og-tabbar';
    nav.setAttribute('aria-label', 'Mobile navigation');
    nav.innerHTML = tabs.map((t) => {
      const active = t.match(pathname);
      return `<a class="og-tab${active ? ' is-active' : ''}" href="${t.href}"${active ? ' aria-current="page"' : ''}>`
        + `<span class="og-tab-icon">${t.svg}</span>`
        + `<span class="og-tab-label">${t.label}</span>`
        + `</a>`;
    }).join('');
    document.body.appendChild(nav);
  }
});
