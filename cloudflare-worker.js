const APP_MAP = {
  'reborn-xp': { target: 'https://xp.quenq.com', base: 'https://xp.quenq.com/' },
  'gta-3': {
    target: 'https://games.crazygames.com/en_US/grand-action-simulator-new-york-car-gang/index.html',
    base: 'https://games.crazygames.com/en_US/grand-action-simulator-new-york-car-gang/'
  },
  'gta-iii': {
    target: 'https://games.crazygames.com/en_US/grand-action-simulator-new-york-car-gang/index.html',
    base: 'https://games.crazygames.com/en_US/grand-action-simulator-new-york-car-gang/'
  },
  'vice-city': {
    target: 'https://games.crazygames.com/en_US/free-rally-vice/index.html',
    base: 'https://games.crazygames.com/en_US/free-rally-vice/'
  },
  'gta-vice-city': {
    target: 'https://games.crazygames.com/en_US/free-rally-vice/index.html',
    base: 'https://games.crazygames.com/en_US/free-rally-vice/'
  },
  'diamond-rush': { target: 'https://static.quenq.com/apps/diamond-rush/app', base: 'https://static.quenq.com/apps/diamond-rush/' },
  'dr-driving': { target: 'https://static.quenq.com/apps/dr-driving/app', base: 'https://static.quenq.com/apps/dr-driving/' },
  'project-igi': { target: 'https://static.quenq.com/apps/project-igi/app', base: 'https://static.quenq.com/apps/project-igi/' },
  'hill-climb-racing': { target: 'https://static.quenq.com/apps/hill-climb-racing/app', base: 'https://static.quenq.com/apps/hill-climb-racing/' },
  'minecraft': { target: 'https://static.quenq.com/apps/minecraft/app.html', base: 'https://static.quenq.com/apps/minecraft/' },
  'minecraft-js': { target: 'https://static.quenq.com/apps/minecraft/app-js.html', base: 'https://static.quenq.com/apps/minecraft/' },
  '3d-pinball-space-cadet': { target: 'https://static.quenq.com/apps/3d-pinball-space-cadet/app.html', base: 'https://static.quenq.com/apps/3d-pinball-space-cadet/' },
  'pinball': { target: 'https://static.quenq.com/apps/3d-pinball-space-cadet/app.html', base: 'https://static.quenq.com/apps/3d-pinball-space-cadet/' },
  'angry-birds-chrome': { target: 'https://static.quenq.com/apps/angry-birds-chrome/app.html', base: 'https://static.quenq.com/apps/angry-birds-chrome/' },
  'angry-birds': { target: 'https://static.quenq.com/apps/angry-birds-chrome/app.html', base: 'https://static.quenq.com/apps/angry-birds-chrome/' },
  'minivmac': { target: 'https://static.quenq.com/apps/minivmac/MinivMac.htm', base: 'https://static.quenq.com/apps/minivmac/' }
};

function needsIsolation(url) {
  const pathname = url.pathname;
  if (pathname.startsWith('/apps/san-andreas') && url.searchParams.get('engine') === 'webgl') {
    return false;
  }
  return (
    pathname.startsWith('/apps/gta-5') ||
    pathname.startsWith('/apps/san-andreas') ||
    pathname.startsWith('/apps/project-igi')
  );
}

async function handleProxy(url) {
  const sp = url.searchParams;
  const appKey = (sp.get('app') || '').toLowerCase();
  const gameKey = (sp.get('game') || sp.get('flash') || '').toLowerCase();
  const cgKey = (sp.get('cg') || sp.get('crazygames') || '').toLowerCase();
  const customUrl = sp.get('url') || '';
  const isRaw = sp.get('raw') === '1';

  let targetUrl = '';
  let baseUrl = '';
  let isCrazyGames = false;
  let isRebornXP = false;

  const isViceCity = appKey === 'vice-city' || appKey === 'gta-vice-city';
  const isGTA3 = appKey === 'gta-3' || appKey === 'gta-iii';

  if (customUrl) {
    try {
      const u = new URL(customUrl);
      if (
        u.hostname.endsWith('quenq.com') ||
        u.hostname === 'games.crazygames.com' ||
        u.hostname.endsWith('crazygames.com')
      ) {
        targetUrl = customUrl;
        baseUrl = customUrl.substring(0, customUrl.lastIndexOf('/') + 1);
        if (customUrl.includes('crazygames.com')) isCrazyGames = true;
        if (customUrl.includes('xp.quenq.com')) isRebornXP = true;
      }
    } catch (_) {}
  }
  if (!targetUrl && appKey && APP_MAP[appKey]) {
    targetUrl = APP_MAP[appKey].target;
    baseUrl = APP_MAP[appKey].base;
    if (appKey === 'reborn-xp') isRebornXP = true;
    if (isViceCity || isGTA3 || targetUrl.includes('crazygames.com')) isCrazyGames = true;
  } else if (!targetUrl && gameKey) {
    targetUrl = `https://static.quenq.com/games/${gameKey}/`;
    baseUrl = `https://static.quenq.com/games/${gameKey}/`;
  } else if (!targetUrl && cgKey) {
    targetUrl = `https://games.crazygames.com/en_US/${cgKey}/index.html`;
    baseUrl = `https://games.crazygames.com/en_US/${cgKey}/`;
    isCrazyGames = true;
  }

  if (!targetUrl) {
    return new Response('Missing valid game or cg parameter', { status: 400 });
  }

  const reqHeaders = {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Referer': isCrazyGames ? 'https://games.crazygames.com/' : 'https://quenq.com/'
  };

  try {
    const upstream = await fetch(targetUrl, { headers: reqHeaders, redirect: 'follow' });
    if (!upstream.ok) {
      if (!isRaw && !customUrl) {
        if (isViceCity) return Response.redirect(new URL('/api/proxy/?cg=free-rally-vice', url).href, 302);
        if (isGTA3) return Response.redirect(new URL('/api/proxy/?cg=grand-action-simulator-new-york-car-gang', url).href, 302);
      }
      return new Response(`Upstream error ${upstream.status}`, { status: isRaw ? upstream.status : 502 });
    }

    const ct = upstream.headers.get('content-type') || 'application/octet-stream';
    if (isRaw || (customUrl && !ct.toLowerCase().includes('text/html'))) {
      return new Response(upstream.body, {
        status: upstream.status,
        headers: {
          'Content-Type': ct,
          'Access-Control-Allow-Origin': '*',
          'Cache-Control': 'public, max-age=86400'
        }
      });
    }

    let html = await upstream.text();
    const baseTag = `\n  <base href="${baseUrl}">\n  <meta name="referrer" content="origin">\n`;
    if (html.includes('<head>')) {
      html = html.replace('<head>', `<head>${baseTag}`);
    } else if (/<head[^>]*>/i.test(html)) {
      html = html.replace(/<head[^>]*>/i, (m) => `${m}${baseTag}`);
    }

    if (isViceCity || isGTA3) {
      const gtaFix = `
      <script>
        try {
          if (window.location.pathname !== '/') {
            window.history.replaceState(null, '', '/' + (window.location.search || ''));
          }
          Object.defineProperty(document, 'referrer', { get: function() { return 'https://quenq.com/'; }, configurable: true });
        } catch(e) {}
      </script>`;
      html = html.replace(/<head[^>]*>/i, (m) => `${m}${gtaFix}`);
      html = html.replace(/window\s*===\s*window\.top/g, 'false');
    }

    if (isRebornXP) {
      const xpFix = `
      <script>
        try {
          Object.defineProperty(document, 'referrer', { get: function() { return 'https://quenq.com/'; }, configurable: true });
          if (navigator.serviceWorker) {
            navigator.serviceWorker.register = function() { return Promise.reject(new Error('SW bypassed in proxy')); };
          }
        } catch(e) {}
      </script>`;
      html = html.replace(/<head[^>]*>/i, (m) => `${m}${xpFix}`);
      html = html.replace(/window\s*===\s*window\.top/g, 'false');
    }

    if (isCrazyGames) {
      html = html
        .replace(/"disableEmbedding":\s*true/g, '"disableEmbedding":false')
        .replace(/"forceEmbeddedExternally":\s*true/g, '"forceEmbeddedExternally":false')
        .replace(/"hasMidroll":\s*true/g, '"hasMidroll":false')
        .replace(/"hasRewarded":\s*true/g, '"hasRewarded":false')
        .replace(/"hasInGameBanner":\s*true/g, '"hasInGameBanner":false')
        .replace(/"apsStorageType":\s*"aps"/g, '"apsStorageType":"local"')
        .replace(/"loaderOptions"\s*:\s*\{([^}]*?)"url"\s*:\s*"(https:\/\/[^"]+\.crazygames\.com\/[^"]+)"/g, (_, pre, u) => `"loaderOptions":{${pre}"url":"${url.origin}/api/proxy/?url=${encodeURIComponent(u)}"`)
        .replace(/"(?:androidFriendly|iosFriendly|chromebookFriendly|safariFriendly|iosAppFriendly|androidAppFriendly|tabletFriendly|mobileFriendly)":\s*false/g, (m) => m.replace(/false$/, 'true'))
        .replace(/"showAdOnExternal":\s*"ALWAYS"/g, '"showAdOnExternal":"DEFAULT"')
        .replace(/"gameLink":\s*"https:\/\/[^"]+"/g, '"gameLink":"#"')
        .replace(/"categoryLink":\s*"https:\/\/[^"]+"/g, '"categoryLink":"#"')
        .replace(/window\s*===\s*window\.top/g, 'false')
        .replace(/window\.top\.location/g, 'window.location')
        .replace(/top\.location/g, 'window.location')
        .replace(
          /var\s+options\s*=\s*\{/g,
          'var options = {"forceEmbeddedExternally":false,"disableEmbedding":false,"hasMidroll":false,"hasRewarded":false,"hasInGameBanner":false,"androidFriendly":true,"iosFriendly":true,"chromebookFriendly":true,"safariFriendly":true,"iosAppFriendly":true,"androidAppFriendly":true,"tabletFriendly":true,"mobileFriendly":true,"showAdOnExternal":"DEFAULT","gameLink":"#","categoryLink":"#",'
        );

      const cgOverride = `
      <script>
        (function() {
          try { Object.defineProperty(document, 'referrer', { get: function() { return 'https://www.crazygames.com/'; }, configurable: true }); } catch(e) {}
          try {
            var _isTouchEnv = ('ontouchstart' in window) || navigator.maxTouchPoints > 0 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
            var _rawDpr = window.devicePixelRatio || 1;
            var _maxDpr = _isTouchEnv ? (window.innerWidth <= 900 ? 1 : 1.25) : 1.5;
            if (_rawDpr > _maxDpr) {
              Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: function() { return _maxDpr; } });
            }
          } catch(e) {}
          try {
            var _ul = null;
            function patchUnityLoader(ul) {
              if (!ul || ul.__ogPatched) return;
              ul.__ogPatched = true;
              try {
                if (ul.SystemInfo) ul.SystemInfo.mobile = false;
                var origCompat = ul.compatibilityCheck;
                if (typeof origCompat === 'function') {
                  ul.compatibilityCheck = function(inst, ok, err) {
                    try { if (ul.SystemInfo) ul.SystemInfo.mobile = false; } catch(_) {}
                    if (ul.SystemInfo && ul.SystemInfo.hasWebGL) {
                      try { return ok(); } catch(_) {}
                    }
                    return origCompat.apply(this, arguments);
                  };
                }
              } catch(_) {}
            }
            Object.defineProperty(window, 'UnityLoader', {
              configurable: true, enumerable: true,
              get: function() { return _ul; },
              set: function(val) { _ul = val; patchUnityLoader(val); }
            });
          } catch(e) {}
          if (window.czyVariables) window.czyVariables.forceEmbeddedExternally = false;
          var _cg = null;
          function stubCgSdk(sdk) {
            if (!sdk || sdk.__ogStubbed) return;
            sdk.__ogStubbed = true;
            try {
              if (sdk.ad && typeof sdk.ad.requestAd === 'function') {
                sdk.ad.requestAd = function(_type, cbs) {
                  try { cbs && cbs.adStarted && cbs.adStarted(); } catch(_) {}
                  setTimeout(function() { try { cbs && cbs.adFinished && cbs.adFinished(); } catch(_) {} }, 30);
                  return Promise.resolve();
                };
              }
            } catch(_) {}
          }
          try {
            Object.defineProperty(window, 'Crazygames', {
              configurable: true, enumerable: true,
              get: function() { return _cg; },
              set: function(val) {
                _cg = val;
                if (val && val.SDK) stubCgSdk(val.SDK);
                if (val && val.load) {
                  var rawLoad = val.load;
                  val.load = function(opts) {
                    if (opts) {
                      opts.disableEmbedding = false;
                      opts.forceEmbeddedExternally = false;
                      opts.hasMidroll = false;
                      opts.hasRewarded = false;
                      opts.hasInGameBanner = false;
                      opts.androidFriendly = true;
                      opts.iosFriendly = true;
                      opts.chromebookFriendly = true;
                      opts.safariFriendly = true;
                      opts.iosAppFriendly = true;
                      opts.androidAppFriendly = true;
                      opts.tabletFriendly = true;
                      opts.mobileFriendly = true;
                      opts.showAdOnExternal = 'DEFAULT';
                      opts.gameLink = '#';
                      opts.categoryLink = '#';
                    }
                    return rawLoad.apply(this, arguments);
                  };
                }
              }
            });
          } catch(e) {}
        })();
      </script>
      <script>
        (function() {
          var __apsTimer = setInterval(function() {
            var btns = document.querySelectorAll('button');
            for (var i = 0; i < btns.length; i++) {
              var txt = (btns[i].textContent || '').trim();
              if (/continue offline/i.test(txt)) {
                btns[i].click();
                clearInterval(__apsTimer);
                break;
              }
              if (/^(ok|continue)$/i.test(txt)) {
                var box = btns[i].closest('div');
                var ctxText = (box && box.parentElement ? box.parentElement.textContent : '') || '';
                if (/not currently supported|mobile|browser is not/i.test(ctxText)) {
                  btns[i].click();
                }
              }
            }
          }, 300);
          setTimeout(function() { clearInterval(__apsTimer); }, 30000);
          window.addEventListener('message', function(ev) {
            var d = ev && ev.data;
            if (!d) return;
            if (d.type === 'og-mouse') {
              var nestedM = document.querySelectorAll('iframe');
              for (var m = 0; m < nestedM.length; m++) {
                try { if (nestedM[m].contentWindow) nestedM[m].contentWindow.postMessage(d, '*'); } catch(_) {}
              }
              var mCvs = document.querySelector('canvas');
              if (mCvs) {
                var r = mCvs.getBoundingClientRect();
                var cx = Math.round(r.left + r.width / 2);
                var cy = Math.round(r.top + r.height / 2);
                var mInit = { bubbles: true, cancelable: true, clientX: cx, clientY: cy, button: d.button || 0, buttons: d.eventType === 'mouseup' ? 0 : 1 };
                try { mCvs.focus({ preventScroll: true }); } catch(_) {}
                try { mCvs.dispatchEvent(new MouseEvent(d.eventType || 'mousedown', mInit)); } catch(_) {}
                if (d.eventType === 'mouseup') { try { mCvs.dispatchEvent(new MouseEvent('click', mInit)); } catch(_) {} }
              }
              return;
            }
            if (d.type !== 'og-key') return;
            var nested = document.querySelectorAll('iframe');
            for (var j = 0; j < nested.length; j++) {
              try { if (nested[j].contentWindow) nested[j].contentWindow.postMessage(d, '*'); } catch(_) {}
            }
            var kc = d.keyCode || 0;
            var init = { key: d.key, code: d.code || d.key, keyCode: kc, which: kc, charCode: d.eventType === 'keypress' ? kc : 0, bubbles: true, cancelable: true };
            var cvs = document.querySelector('canvas');
            if (d.eventType === 'keydown' && cvs && document.activeElement !== cvs) { try { cvs.focus({ preventScroll: true }); } catch(_) {} }
            var evObj = new KeyboardEvent(d.eventType, init);
            try {
              if (evObj.keyCode !== kc) Object.defineProperty(evObj, 'keyCode', { get: function() { return kc; } });
              if (evObj.which !== kc) Object.defineProperty(evObj, 'which', { get: function() { return kc; } });
            } catch(_) {}
            var target = cvs || document.activeElement || document.body || document;
            try { target.dispatchEvent(evObj); } catch(_) {}
          });
          var TARGET_URL = ${JSON.stringify(customUrl ? targetUrl : '')};
          if (TARGET_URL) {
            try {
              Object.defineProperty(document, 'URL', { configurable: true, get: function() { return TARGET_URL; } });
              Object.defineProperty(document, 'documentURI', { configurable: true, get: function() { return TARGET_URL; } });
              Object.defineProperty(document, 'referrer', { configurable: true, get: function() { return 'https://games.crazygames.com/'; } });
            } catch(_) {}
          }
          var BASE_HREF = ${JSON.stringify(baseUrl)};
          function toSameOriginProxy(u) {
            if (typeof u !== 'string' || !u || u.indexOf('/api/proxy/') !== -1 || u.indexOf('data:') === 0 || u.indexOf('blob:') === 0) return u;
            try {
              var p = new URL(u, document.baseURI || BASE_HREF);
              var h = p.hostname.toLowerCase();
              if (p.protocol === 'https:' && (h.endsWith('.game-files.crazygames.com') || h.endsWith('.files.crazygames.com') || h.endsWith('.imgs.crazygames.com'))) {
                return window.location.origin + '/api/proxy/?raw=1&url=' + encodeURIComponent(p.href);
              }
            } catch(_) {}
            return u;
          }
          try {
            var imgDesc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
            if (imgDesc && imgDesc.set) {
              Object.defineProperty(HTMLImageElement.prototype, 'src', {
                configurable: true,
                get: function() { return imgDesc.get.call(this); },
                set: function(v) { return imgDesc.set.call(this, toSameOriginProxy(v)); }
              });
            }
            var origImgSetAttr = HTMLImageElement.prototype.setAttribute;
            HTMLImageElement.prototype.setAttribute = function(k, v) {
              if (typeof k === 'string' && k.toLowerCase() === 'src') v = toSameOriginProxy(v);
              return origImgSetAttr.call(this, k, v);
            };
          } catch(_) {}
          try {
            var origXhrOpen = XMLHttpRequest.prototype.open;
            XMLHttpRequest.prototype.open = function(m, u) {
              if (arguments.length >= 2) arguments[1] = toSameOriginProxy(u);
              return origXhrOpen.apply(this, arguments);
            };
          } catch(_) {}
          try {
            if (window.fetch) {
              var origFetch = window.fetch;
              window.fetch = function(input, init) {
                if (typeof input === 'string') input = toSameOriginProxy(input);
                else if (input && input.url) {
                  var nu = toSameOriginProxy(input.url);
                  if (nu !== input.url) input = new Request(nu, input);
                }
                return origFetch.call(this, input, init);
              };
            }
          } catch(_) {}
          try {
            var OrigWorker = window.Worker;
            if (OrigWorker) {
              window.Worker = function(u, opts) { return new OrigWorker(toSameOriginProxy(u), opts); };
              window.Worker.prototype = OrigWorker.prototype;
            }
          } catch(_) {}
        })();
      </script>
      <style>html, body { touch-action: manipulation; overscroll-behavior: none; } [class*="warning"], [class*="embedding-disallowed"], [class*="Exclusive"], [class*="not-supported"], [class*="mobile-warning"], [class*="MobileBar"], [class*="mobileBar"] { display: none !important; }</style>`;
      html = html.replace(/<head[^>]*>/i, (m) => `${m}${cgOverride}`);
    }

    // Apply universal anti-external-redirect & anti-popup lock to ALL proxied embeds so users stay on onlinegames.stream
    const navLock = `
      <script>
        (function() {
          try {
            var isExternalUrl = function(u) {
              if (typeof u !== 'string' || !u) return false;
              if (u.startsWith('/') || u.startsWith('#') || u.startsWith('blob:') || u.startsWith('data:') || u.startsWith('about:')) return false;
              try {
                var parsed = new URL(u, window.location.href);
                if (parsed.hostname === window.location.hostname || parsed.hostname.endsWith('.onlinegames.stream')) return false;
                return parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'javascript:';
              } catch(_) { return false; }
            };
            var stubWin = { closed: false, focus: function(){}, blur: function(){}, close: function(){}, postMessage: function(){}, location: { href: 'about:blank', replace: function(){}, assign: function(){} } };
            var origReplace = window.location.replace;
            window.location.replace = function(u) { if (!isExternalUrl(u)) return origReplace.apply(this, arguments); };
            var origAssign = window.location.assign;
            window.location.assign = function(u) { if (!isExternalUrl(u)) return origAssign.apply(this, arguments); };
            var blockedOpen = function(u) {
              if (!u || isExternalUrl(u)) return stubWin;
              return stubWin;
            };
            window.open = blockedOpen;
            if (window.Window && window.Window.prototype) {
              try { window.Window.prototype.open = blockedOpen; } catch(_) {}
            }
            var origAnchorClick = HTMLAnchorElement.prototype.click;
            HTMLAnchorElement.prototype.click = function() {
              var href = this.getAttribute('href') || '';
              var tgt = (this.getAttribute('target') || '').toLowerCase();
              if (tgt === '_blank' || isExternalUrl(href)) return;
              return origAnchorClick.apply(this, arguments);
            };
            var origFormSubmit = HTMLFormElement.prototype.submit;
            HTMLFormElement.prototype.submit = function() {
              var act = this.getAttribute('action') || '';
              var tgt = (this.getAttribute('target') || '').toLowerCase();
              if (tgt === '_blank' || isExternalUrl(act)) return;
              return origFormSubmit.apply(this, arguments);
            };
            var stopPopup = function(ev) {
              var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
              if (!a) return;
              var href = a.getAttribute('href') || '';
              var tgt = (a.getAttribute('target') || '').toLowerCase();
              if (tgt === '_blank' || isExternalUrl(href)) {
                ev.preventDefault();
                ev.stopPropagation();
                ev.stopImmediatePropagation();
              }
            };
            document.addEventListener('click', stopPopup, true);
            document.addEventListener('auxclick', stopPopup, true);
            document.addEventListener('DOMContentLoaded', function() {
              var bases = document.querySelectorAll('base[target]');
              for (var i = 0; i < bases.length; i++) bases[i].removeAttribute('target');
            });
          } catch(e) {}
        })();
      </script>`;
    html = html.replace(/<meta[^>]*http-equiv=["']refresh["'][^>]*>/gi, '');
    html = html.replace(/(<base[^>]*)\btarget=["'][^"']*["']/gi, '$1');
    html = html.replace(/<head[^>]*>/i, (m) => `${m}${navLock}`);

    return new Response(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
        'Content-Security-Policy': 'frame-ancestors *'
      }
    });
  } catch (err) {
    if (isViceCity) return Response.redirect(new URL('/api/proxy/?cg=free-rally-vice', url).href, 302);
    if (isGTA3) return Response.redirect(new URL('/api/proxy/?cg=grand-action-simulator-new-york-car-gang', url).href, 302);
    return new Response('Error proxying game: ' + err.message, { status: 502 });
  }
}

function isInternalEmbedPath(pathname) {
  return (
    pathname.startsWith('/api/') ||
    /^\/apps\/[^/]+\/app(?:-js)?(?:\/|\.html|$)/.test(pathname) ||
    /^\/apps\/fake-updates\/[^/]+\//.test(pathname)
  );
}

async function maybeInjectRockstarOptimization(res, url) {
  const pathname = url.pathname;
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  if (!res.ok || !ct.includes('text/html')) return res;

  const isVC = /^\/apps\/vice-city\/app\/(?:index\.html)?$/i.test(pathname);
  const isGTA3 = /^\/apps\/gta-3\/app\/(?:index\.html)?$/i.test(pathname);
  const isSA = /^\/apps\/san-andreas\/app\/(?:index\.html)?$/i.test(pathname);
  if (!isVC && !isGTA3 && !isSA) return res;

  let html = await res.text();
  const injection = `
  <style>
    html, body, #app, #game-container, #wrap, canvas {
      touch-action: none !important;
      overscroll-behavior: none !important;
      -webkit-user-select: none !important;
      user-select: none !important;
    }
  </style>
  <script>
    (function() {
      var sp = new URLSearchParams(location.search);
      var isTouchEnv = ('ontouchstart' in window) || navigator.maxTouchPoints > 0 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
      var forceLite = sp.get('lite') === '1' || isTouchEnv;
      try {
        var rawDpr = window.devicePixelRatio || 1;
        var capDpr = forceLite ? 1 : 1.5;
        if (rawDpr > capDpr) {
          Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: function() { return capDpr; } });
        }
      } catch(_) {}
      ${isVC ? `
      try {
        var reqFps = parseInt(sp.get('max_fps') || '', 10);
        if (!Number.isFinite(reqFps) || reqFps <= 0) {
          var savedFps = localStorage.getItem('vcsky.fpsLimit');
          if (!savedFps || savedFps === '0') {
            localStorage.setItem('vcsky.fpsLimit', isTouchEnv ? '30' : '60');
          }
        } else {
          localStorage.setItem('vcsky.fpsLimit', String(reqFps));
        }
        var vcIni = localStorage.getItem('vcsky.revc.ini');
        if (!vcIni) {
          localStorage.setItem('vcsky.revc.ini',
            '[VideoMode]\\nWidth=' + (forceLite ? 800 : 960) + '\\nHeight=' + (forceLite ? 450 : 540) + '\\nDepth=32\\nSubsystem=0\\nWindowed=0\\n' +
            '[Controller]\\nHeadBob1stPerson=0\\nHorizantalMouseSens=0.002500\\nInvertMouseVertically=1\\nDisableMouseSteering=1\\nVibration=0\\nMethod=' + (isTouchEnv ? 1 : 0) + '\\nInvertPad=0\\n' +
            '[Audio]\\nSfxVolume=36\\nMusicVolume=37\\nMP3BoostVolume=0\\nRadio=0\\nSpeakerType=0\\nProvider=0\\nDynamicAcoustics=0\\n' +
            '[Display]\\nBrightness=256\\nDrawDistance=' + (forceLite ? '1.000000' : '1.400000') + '\\nSubtitles=0\\nShowHud=1\\nRadarMode=0\\nShowLegends=1\\nPedDensity=' + (forceLite ? '0.750000' : '1.000000') + '\\nCarDensity=' + (forceLite ? '0.750000' : '1.000000') + '\\nCutsceneBorders=1\\nFreeCam=0\\n' +
            '[Graphics]\\nAspectRatio=0\\nVSync=1\\nTrails=0\\nFrameLimiter=0\\nMultiSampling=0\\nIslandLoading=0\\nPS2AlphaTest=1\\nColourFilter=2\\nMotionBlur=0\\nVehiclePipeline=0\\nNeoRimLight=0\\nNeoLightMaps=0\\nNeoRoadGloss=0\\n' +
            '[General]\\nSkinFile=$$""\\nLanguage=0\\nDrawVersionText=0\\nNoMovies=1\\n' +
            '[Rendering]\\nBackfaceCulling=1\\nNewRenderer=1\\n[Draw]\\nProperScaling=1\\nFixRadar=1\\nFixSprites=1\\n'
          );
        } else if (isTouchEnv) {
          localStorage.setItem('vcsky.revc.ini', vcIni.replace(/Method=\\d+/i, 'Method=1'));
        }
      } catch(_) {}
      document.addEventListener('DOMContentLoaded', function() {
        if (!isTouchEnv || !document.body) return;
        document.body.dataset.isTouch = '1';
        try {
          new MutationObserver(function() {
            if (document.body.dataset.isTouch !== '1') document.body.dataset.isTouch = '1';
          }).observe(document.body, { attributes: true, attributeFilter: ['data-is-touch'] });
        } catch(_) {}
        var cvs = document.getElementById('canvas');
        if (cvs) { cvs.requestPointerLock = function(){}; }
      });
      ` : ''}
      ${isGTA3 ? `
      try {
        var g3Ini = localStorage.getItem('regta3dos.re3.ini');
        if (!g3Ini) {
          localStorage.setItem('regta3dos.re3.ini',
            '[VideoMode]\\nWidth=' + (forceLite ? 854 : 960) + '\\nHeight=' + (forceLite ? 480 : 540) + '\\nDepth=32\\nSubsystem=0\\nWindowed=1\\n' +
            '[Controller]\\nHeadBob1stPerson=0\\nHorizantalMouseSens=0.002500\\nInvertMouseVertically=1\\nDisableMouseSteering=1\\nVibration=0\\nMethod=' + (isTouchEnv ? 1 : 0) + '\\nInvertPad=0\\n' +
            '[Audio]\\nSfxVolume=64\\nMusicVolume=64\\nMP3BoostVolume=0\\nRadio=0\\nSpeakerType=0\\nProvider=0\\nDynamicAcoustics=0\\n' +
            '[Display]\\nBrightness=256\\nDrawDistance=' + (forceLite ? '0.950000' : '1.200000') + '\\nSubtitles=1\\nShowHud=1\\nRadarMode=0\\nShowLegends=0\\nPedDensity=' + (forceLite ? '0.750000' : '1.000000') + '\\nCarDensity=' + (forceLite ? '0.750000' : '1.000000') + '\\nCutsceneBorders=1\\n' +
            '[Graphics]\\nAspectRatio=0\\nVSync=1\\nTrails=0\\nFrameLimiter=1\\nMultiSampling=0\\n' +
            '[General]\\nSkinFile=$$""\\nLanguage=0\\nDrawVersionText=0\\nNoMovies=1\\n'
          );
        }
      } catch(_) {}
      ` : ''}
      ${isSA ? `
      try {
        var targetSaFps = parseInt(sp.get('fps') || (isTouchEnv ? '30' : '60'), 10);
        if (targetSaFps === 30 || targetSaFps === 60) {
          var saTimer = setInterval(function() {
            if (window.gtaControl && window.Atomics) {
              try { Atomics.store(window.gtaControl, 0, targetSaFps); } catch(_) {}
              clearInterval(saTimer);
            }
          }, 100);
          setTimeout(function() { clearInterval(saTimer); }, 15000);
        }
      } catch(_) {}
      ` : ''}
    })();
  </script>`;

  html = html.replace(/<head[^>]*>/i, (m) => `${m}${injection}`);
  const h = new Headers(res.headers);
  h.delete('Content-Length');
  return new Response(html, { status: res.status, statusText: res.statusText, headers: h });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const isLocalHost = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    const isWorkersDev = url.hostname.endsWith('.workers.dev');

    if (!isLocalHost && (url.protocol === 'http:' || (!isWorkersDev && url.hostname === 'www.onlinegames.stream'))) {
      return Response.redirect(`https://onlinegames.stream${url.pathname}${url.search}`, 301);
    }

    if (url.pathname === '/index.html' || url.pathname.endsWith('/index.html')) {
      const cleanPath = url.pathname === '/index.html' ? '/' : url.pathname.slice(0, -'index.html'.length);
      return Response.redirect(`https://onlinegames.stream${cleanPath}${url.search}`, 301);
    }

    if (
      url.pathname.length > 1 &&
      !url.pathname.endsWith('/') &&
      !/\.[a-z0-9]+$/i.test(url.pathname) &&
      !url.pathname.startsWith('/api/') &&
      !url.pathname.startsWith('/cdn-cgi/') &&
      !isInternalEmbedPath(url.pathname)
    ) {
      return Response.redirect(`https://onlinegames.stream${url.pathname}/${url.search}`, 301);
    }

    if (url.pathname === '/cdn-cgi/rum') {
      return new Response(null, { status: 204 });
    }

    if (url.pathname === '/api/proxy' || url.pathname === '/api/proxy/') {
      const proxyRes = await handleProxy(url);
      const h = new Headers(proxyRes.headers);
      h.set('X-Robots-Tag', 'noindex, nofollow');
      return new Response(proxyRes.body, { status: proxyRes.status, statusText: proxyRes.statusText, headers: h });
    }

    if (url.pathname.startsWith('/api/arcade')) {
      const arcRes = await env.ASSETS.fetch(new URL('/arcade/index.html', url).toString());
      const h = new Headers(arcRes.headers);
      h.set('X-Robots-Tag', 'noindex, nofollow');
      return new Response(arcRes.body, { status: arcRes.status, statusText: arcRes.statusText, headers: h });
    }

    if (url.pathname.startsWith('/apps/gta-5-mobile')) {
      return Response.redirect(new URL('/apps/gta-5/' + url.search, url).href, 301);
    }

    if (url.pathname.startsWith('/apps/san-andreas-mobile')) {
      return Response.redirect(new URL('/apps/san-andreas/' + url.search, url).href, 301);
    }

    let res = await env.ASSETS.fetch(request);
    if (res.status === 404 && url.pathname.startsWith('/arcade/')) {
      const spaRes = await env.ASSETS.fetch(new URL('/arcade/index.html', url).toString());
      res = request.method === 'HEAD' ? new Response(null, { status: spaRes.status, headers: spaRes.headers }) : spaRes;
    }
    if (request.method === 'GET') {
      res = await maybeInjectRockstarOptimization(res, url);
    }
    if (needsIsolation(url) || isInternalEmbedPath(url.pathname)) {
      const h = new Headers(res.headers);
      if (needsIsolation(url)) {
        const ua = request.headers.get('user-agent') || '';
        const isWebKit = /iP(hone|ad|od)/i.test(ua) || (/AppleWebKit/i.test(ua) && !/(Chrome|Chromium|Edg)\//i.test(ua));
        h.set('Cross-Origin-Opener-Policy', 'same-origin');
        h.set('Cross-Origin-Embedder-Policy', isWebKit ? 'require-corp' : 'credentialless');
        h.set('Cross-Origin-Resource-Policy', 'cross-origin');
        h.append('Vary', 'User-Agent');
      }
      if (isInternalEmbedPath(url.pathname)) {
        h.set('X-Robots-Tag', 'noindex, nofollow');
      }
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    }
    if (url.pathname.startsWith('/apps/san-andreas') && url.searchParams.get('engine') === 'webgl') {
      const h = new Headers(res.headers);
      h.delete('Cross-Origin-Opener-Policy');
      h.delete('Cross-Origin-Embedder-Policy');
      h.delete('Cross-Origin-Resource-Policy');
      h.append('Vary', 'User-Agent');
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    }
    return res;
  }
};
