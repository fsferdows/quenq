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
          'var options = {"forceEmbeddedExternally":false,"disableEmbedding":false,"androidFriendly":true,"iosFriendly":true,"chromebookFriendly":true,"safariFriendly":true,"iosAppFriendly":true,"androidAppFriendly":true,"tabletFriendly":true,"mobileFriendly":true,"showAdOnExternal":"DEFAULT","gameLink":"#","categoryLink":"#",'
        );

      const cgOverride = `
      <script>
        (function() {
          try { Object.defineProperty(document, 'referrer', { get: function() { return 'https://www.crazygames.com/'; }, configurable: true }); } catch(e) {}
          if (window.czyVariables) window.czyVariables.forceEmbeddedExternally = false;
          var _cg = null;
          try {
            Object.defineProperty(window, 'Crazygames', {
              configurable: true, enumerable: true,
              get: function() { return _cg; },
              set: function(val) {
                _cg = val;
                if (val && val.load) {
                  var rawLoad = val.load;
                  val.load = function(opts) {
                    if (opts) {
                      opts.disableEmbedding = false;
                      opts.forceEmbeddedExternally = false;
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
              if (/continue offline/i.test(btns[i].textContent || '')) {
                btns[i].click();
                clearInterval(__apsTimer);
                break;
              }
            }
          }, 300);
          setTimeout(function() { clearInterval(__apsTimer); }, 30000);
          window.addEventListener('message', function(ev) {
            var d = ev && ev.data;
            if (!d || d.type !== 'og-key') return;
            var nested = document.querySelectorAll('iframe');
            for (var j = 0; j < nested.length; j++) {
              try { if (nested[j].contentWindow) nested[j].contentWindow.postMessage(d, '*'); } catch(_) {}
            }
            var init = { key: d.key, code: d.code || d.key, keyCode: d.keyCode || 0, which: d.keyCode || 0, charCode: d.eventType === 'keypress' ? (d.keyCode || 0) : 0, bubbles: true, cancelable: true };
            var cvs = document.querySelector('canvas');
            if (d.eventType === 'keydown' && cvs && document.activeElement !== cvs) { try { cvs.focus({ preventScroll: true }); } catch(_) {} }
            var targets = [cvs, document.activeElement, document.body, document, window];
            for (var i = 0; i < targets.length; i++) {
              var t = targets[i];
              if (!t || typeof t.dispatchEvent !== 'function') continue;
              try { t.dispatchEvent(new KeyboardEvent(d.eventType, init)); } catch(_) {}
            }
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

    // Apply universal anti-external-redirect lock to ALL proxied embeds so users stay on onlinegames.stream
    const navLock = `
      <script>
        (function() {
          try {
            var isExternalUrl = function(u) {
              if (typeof u !== 'string' || !u) return false;
              if (u.startsWith('/') || u.startsWith('#') || u.startsWith('blob:') || u.startsWith('data:')) return false;
              try {
                var parsed = new URL(u, window.location.href);
                if (parsed.hostname === window.location.hostname || parsed.hostname.endsWith('.onlinegames.stream')) return false;
                return parsed.protocol === 'http:' || parsed.protocol === 'https:';
              } catch(_) { return false; }
            };
            var origReplace = window.location.replace;
            window.location.replace = function(u) { if (!isExternalUrl(u)) return origReplace.apply(this, arguments); };
            var origAssign = window.location.assign;
            window.location.assign = function(u) { if (!isExternalUrl(u)) return origAssign.apply(this, arguments); };
            var origOpen = window.open;
            window.open = function(u) { return isExternalUrl(u) ? null : origOpen.apply(this, arguments); };
            document.addEventListener('click', function(ev) {
              var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
              if (a && isExternalUrl(a.getAttribute('href'))) {
                ev.preventDefault();
                ev.stopPropagation();
              }
            }, true);
          } catch(e) {}
        })();
      </script>`;
    html = html.replace(/<meta[^>]*http-equiv=["']refresh["'][^>]*>/gi, '');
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
