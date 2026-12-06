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

function needsIsolation(pathname) {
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

  let targetUrl = '';
  let baseUrl = '';
  let isCrazyGames = false;
  let isRebornXP = false;

  const isViceCity = appKey === 'vice-city' || appKey === 'gta-vice-city';
  const isGTA3 = appKey === 'gta-3' || appKey === 'gta-iii';

  if (appKey && APP_MAP[appKey]) {
    targetUrl = APP_MAP[appKey].target;
    baseUrl = APP_MAP[appKey].base;
    if (appKey === 'reborn-xp') isRebornXP = true;
    if (isViceCity || isGTA3 || targetUrl.includes('crazygames.com')) isCrazyGames = true;
  } else if (gameKey) {
    targetUrl = `https://static.quenq.com/games/${gameKey}/`;
    baseUrl = `https://static.quenq.com/games/${gameKey}/`;
  } else if (cgKey) {
    targetUrl = `https://games.crazygames.com/en_US/${cgKey}/index.html`;
    baseUrl = `https://games.crazygames.com/en_US/${cgKey}/`;
    isCrazyGames = true;
  } else if (customUrl) {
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
      if (isViceCity) return Response.redirect(new URL('/api/proxy/?cg=free-rally-vice', url).href, 302);
      if (isGTA3) return Response.redirect(new URL('/api/proxy/?cg=grand-action-simulator-new-york-car-gang', url).href, 302);
      return new Response(`Upstream error ${upstream.status}`, { status: 502 });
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
        .replace(/"showAdOnExternal":\s*"ALWAYS"/g, '"showAdOnExternal":"DEFAULT"')
        .replace(/"gameLink":\s*"https:\/\/[^"]+"/g, '"gameLink":"#"')
        .replace(/"categoryLink":\s*"https:\/\/[^"]+"/g, '"categoryLink":"#"')
        .replace(/window\s*===\s*window\.top/g, 'false')
        .replace(/window\.top\.location/g, 'window.location')
        .replace(/top\.location/g, 'window.location')
        .replace(
          /var\s+options\s*=\s*\{/g,
          'var options = {"forceEmbeddedExternally":false,"disableEmbedding":false,"showAdOnExternal":"DEFAULT","gameLink":"#","categoryLink":"#",'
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
      <style>[class*="warning"], [class*="embedding-disallowed"], [class*="Exclusive"] { display: none !important; }</style>`;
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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/proxy' || url.pathname === '/api/proxy/') {
      return handleProxy(url);
    }

    if (url.pathname.startsWith('/api/arcade')) {
      return env.ASSETS.fetch(new Request(new URL('/arcade/', url).toString(), request));
    }

    const res = await env.ASSETS.fetch(request);
    if (needsIsolation(url.pathname)) {
      const h = new Headers(res.headers);
      h.set('Cross-Origin-Opener-Policy', 'same-origin');
      h.set('Cross-Origin-Embedder-Policy', 'credentialless');
      h.set('Cross-Origin-Resource-Policy', 'cross-origin');
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    }
    return res;
  }
};
