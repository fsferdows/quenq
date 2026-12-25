const https = require('https');
const http = require('http');
const { URL } = require('url');

const APP_MAP = {
  'reborn-xp': {
    target: 'https://xp.quenq.com',
    base: 'https://xp.quenq.com/'
  },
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
  'diamond-rush': {
    target: 'https://static.quenq.com/apps/diamond-rush/app',
    base: 'https://static.quenq.com/apps/diamond-rush/'
  },
  'dr-driving': {
    target: 'https://static.quenq.com/apps/dr-driving/app',
    base: 'https://static.quenq.com/apps/dr-driving/'
  },
  'project-igi': {
    target: 'https://static.quenq.com/apps/project-igi/app',
    base: 'https://static.quenq.com/apps/project-igi/'
  },
  'hill-climb-racing': {
    target: 'https://static.quenq.com/apps/hill-climb-racing/app',
    base: 'https://static.quenq.com/apps/hill-climb-racing/'
  },
  'minecraft': {
    target: 'https://static.quenq.com/apps/minecraft/app.html',
    base: 'https://static.quenq.com/apps/minecraft/'
  },
  'minecraft-js': {
    target: 'https://static.quenq.com/apps/minecraft/app-js.html',
    base: 'https://static.quenq.com/apps/minecraft/'
  },
  '3d-pinball-space-cadet': {
    target: 'https://static.quenq.com/apps/3d-pinball-space-cadet/app.html',
    base: 'https://static.quenq.com/apps/3d-pinball-space-cadet/'
  },
  'pinball': {
    target: 'https://static.quenq.com/apps/3d-pinball-space-cadet/app.html',
    base: 'https://static.quenq.com/apps/3d-pinball-space-cadet/'
  },
  'angry-birds-chrome': {
    target: 'https://static.quenq.com/apps/angry-birds-chrome/app.html',
    base: 'https://static.quenq.com/apps/angry-birds-chrome/'
  },
  'angry-birds': {
    target: 'https://static.quenq.com/apps/angry-birds-chrome/app.html',
    base: 'https://static.quenq.com/apps/angry-birds-chrome/'
  },
  'minivmac': {
    target: 'https://static.quenq.com/apps/minivmac/MinivMac.htm',
    base: 'https://static.quenq.com/apps/minivmac/'
  }
};

function fetchWithRedirect(targetUrl, headers, maxRedirects = 3) {
  return new Promise((resolve, reject) => {
    if (maxRedirects < 0) {
      return reject(new Error('Too many redirects'));
    }

    const parsed = new URL(targetUrl);
    const client = parsed.protocol === 'https:' ? https : http;

    const req = client.get(targetUrl, { headers }, (res) => {
      if ([301, 302, 307, 308].includes(res.statusCode) && res.headers.location) {
        const nextUrl = new URL(res.headers.location, targetUrl).href;
        return resolve(fetchWithRedirect(nextUrl, headers, maxRedirects - 1));
      }

      const chunks = [];
      res.on('data', chunk => { chunks.push(chunk); });
      res.on('end', () => {
        resolve({ statusCode: res.statusCode, headers: res.headers, data: Buffer.concat(chunks), finalUrl: targetUrl });
      });
    });

    req.on('error', reject);
  });
}

module.exports = async (req, res) => {
  let query = req.query || {};
  if (Object.keys(query).length === 0 && req.url && req.url.includes('?')) {
    try {
      const parsedUrl = new URL(req.url, 'https://onlinegames.stream');
      query = Object.fromEntries(parsedUrl.searchParams.entries());
    } catch (_) {}
  }
  let targetUrl = '';
  let baseUrl = '';
  let isCrazyGames = false;
  let isRebornXP = false;

  const appKey = (query.app || '').toLowerCase();
  const gameKey = (query.game || query.flash || '').toLowerCase();
  const cgKey = (query.cg || query.crazygames || '').toLowerCase();
  const customUrl = query.url || '';
  const isRaw = query.raw === '1';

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

  // Fallback default
  if (!targetUrl) {
    targetUrl = 'https://xp.quenq.com';
    baseUrl = 'https://xp.quenq.com/';
    isRebornXP = true;
  }

  const reqHeaders = {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
  };

  if (isCrazyGames) {
    reqHeaders['Referer'] = 'https://games.crazygames.com/';
  } else if (isRebornXP) {
    reqHeaders['Referer'] = 'https://quenq.com/';
  }

  try {
    const result = await fetchWithRedirect(targetUrl, reqHeaders);
    const ct = (result.headers && result.headers['content-type']) || 'application/octet-stream';
    if (isRaw || (customUrl && !String(ct).toLowerCase().includes('text/html'))) {
      res.setHeader('Content-Type', ct);
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      if (typeof res.status === 'function') return res.status(result.statusCode || 200).send(result.data);
      res.statusCode = result.statusCode || 200;
      return res.end(result.data);
    }
    let html = result.data.toString('utf8');

    // Inject base href tag so relative assets resolve properly
    const baseTag = `\n  <base href="${baseUrl}">\n  <meta name="referrer" content="origin">\n`;
    if (html.includes('<head>')) {
      html = html.replace('<head>', `<head>${baseTag}`);
    } else if (html.includes('<head ')) {
      html = html.replace(/<head[^>]*>/, `$&${baseTag}`);
    }

    // Vice City & GTA 3 Path Alignment & Origin spoofing
    if (isViceCity || isGTA3) {
      const gtaFix = `
      <script>
        try {
          if (window.location.pathname !== '/') {
            window.history.replaceState(null, '', '/' + (window.location.search || ''));
          }
          Object.defineProperty(document, 'referrer', {
            get: function() { return 'https://quenq.com/'; },
            configurable: true
          });
          try {
            Object.defineProperty(window.location, 'ancestorOrigins', {
              get: function() { return ['https://quenq.com']; },
              configurable: true
            });
          } catch(e) {}
        } catch(e) {}
      </script>`;
      html = html.replace(/<head[^>]*>/, `$&${gtaFix}`);
      html = html.replace(/window\s*===\s*window\.top/g, 'false');
      html = html.replace(/window\.location\.replace\(["']https:\/\/quenq\.com["']\)/g, 'void 0');
    }

    // Reborn XP window === window.top redirect neutralization & referrer spoofing
    if (isRebornXP) {
      const xpFix = `
      <script>
        try {
          Object.defineProperty(document, 'referrer', {
            get: function() { return 'https://quenq.com/'; },
            configurable: true
          });
          try {
            Object.defineProperty(window.location, 'ancestorOrigins', {
              get: function() { return ['https://quenq.com']; },
              configurable: true
            });
          } catch(e) {}
          if (navigator.serviceWorker) {
            navigator.serviceWorker.register = function() {
              return Promise.reject(new Error('SW bypassed in proxy'));
            };
          }
        } catch(e) {}
      </script>`;
      html = html.replace(/<head[^>]*>/, `$&${xpFix}`);
      html = html.replace(/window\s*===\s*window\.top/g, 'false');
      html = html.replace(/window\.location\.replace\(["']https:\/\/quenq\.com[^"']*["']\)/g, 'void 0');
    }

    // CrazyGames embedding unblock, mobile friendliness unlock, ad/redirect suppression & referrer spoofing
    if (isCrazyGames) {
      html = html.replace(/"disableEmbedding":\s*true/g, '"disableEmbedding":false');
      html = html.replace(/"forceEmbeddedExternally":\s*true/g, '"forceEmbeddedExternally":false');
      html = html.replace(/"hasMidroll":\s*true/g, '"hasMidroll":false');
      html = html.replace(/"hasRewarded":\s*true/g, '"hasRewarded":false');
      html = html.replace(/"hasInGameBanner":\s*true/g, '"hasInGameBanner":false');
      html = html.replace(/"apsStorageType":\s*"aps"/g, '"apsStorageType":"local"');
      html = html.replace(/"loaderOptions"\s*:\s*\{([^}]*?)"url"\s*:\s*"(https:\/\/[^"]+\.crazygames\.com\/[^"]+)"/g, (_, pre, u) => `"loaderOptions":{${pre}"url":"/api/proxy/?url=${encodeURIComponent(u)}"`);
      html = html.replace(/"(?:androidFriendly|iosFriendly|chromebookFriendly|safariFriendly|iosAppFriendly|androidAppFriendly|tabletFriendly|mobileFriendly)":\s*false/g, (m) => m.replace(/false$/, 'true'));
      html = html.replace(/"showAdOnExternal":\s*"ALWAYS"/g, '"showAdOnExternal":"DEFAULT"');
      html = html.replace(/"gameLink":\s*"https:\/\/[^"]+"/g, '"gameLink":"#"');
      html = html.replace(/"categoryLink":\s*"https:\/\/[^"]+"/g, '"categoryLink":"#"');
      html = html.replace(/window\s*===\s*window\.top/g, 'false');
      html = html.replace(/window\.top\.location/g, 'window.location');
      html = html.replace(/top\.location/g, 'window.location');
      html = html.replace(
        /var\s+options\s*=\s*\{/g,
        'var options = {"forceEmbeddedExternally":false,"disableEmbedding":false,"hasMidroll":false,"hasRewarded":false,"hasInGameBanner":false,"androidFriendly":true,"iosFriendly":true,"chromebookFriendly":true,"safariFriendly":true,"iosAppFriendly":true,"androidAppFriendly":true,"tabletFriendly":true,"mobileFriendly":true,"showAdOnExternal":"DEFAULT","gameLink":"#","categoryLink":"#",'
      );
      const cgOverride = `
      <script>
        (function() {
          try {
            Object.defineProperty(document, 'referrer', {
              get: function() { return 'https://www.crazygames.com/'; },
              configurable: true
            });
          } catch(e) {}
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
          if (window.czyVariables) {
            window.czyVariables.forceEmbeddedExternally = false;
          }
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
              configurable: true,
              enumerable: true,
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
          window.addEventListener('DOMContentLoaded', function() {
            if (window.options) {
              window.options.disableEmbedding = false;
              window.options.forceEmbeddedExternally = false;
              window.options.androidFriendly = true;
              window.options.iosFriendly = true;
              window.options.chromebookFriendly = true;
              window.options.safariFriendly = true;
              window.options.iosAppFriendly = true;
              window.options.androidAppFriendly = true;
              window.options.tabletFriendly = true;
              window.options.mobileFriendly = true;
              window.options.showAdOnExternal = 'DEFAULT';
              window.options.gameLink = '#';
              window.options.categoryLink = '#';
              window.options.apsStorageType = 'local';
            }
          });
          // Auto-dismiss any upstream APS offline prompt or Unity mobile warning immediately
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
          // Accept virtual gamepad key & mouse messages from parent player shell & forward to nested game-iframe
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
      <style>
        html, body { touch-action: manipulation; overscroll-behavior: none; }
        [class*="warning"], [class*="embedding-disallowed"], [class*="Exclusive"], [class*="not-supported"], [class*="mobile-warning"] {
          display: none !important;
        }
      </style>`;
      html = html.replace(/<head[^>]*>/, `$&${cgOverride}`);
    }

    // Apply universal anti-external-redirect & anti-popup lock to ALL proxied embeds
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
            var blockedOpen = function() { return stubWin; };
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
          } catch(e) {}
        })();
      </script>`;
    html = html.replace(/<meta[^>]*http-equiv=["']refresh["'][^>]*>/gi, '');
    html = html.replace(/(<base[^>]*)\btarget=["'][^"']*["']/gi, '$1');
    html = html.replace(/<head[^>]*>/i, (m) => `${m}${navLock}`);

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
    res.setHeader(
      'Content-Security-Policy',
      "frame-ancestors *"
    );
    res.setHeader('X-Frame-Options', 'ALLOWALL');

    if (typeof res.status === 'function') {
      return res.status(200).send(html);
    }
    res.statusCode = 200;
    return res.end(html);
  } catch (err) {
    if (isViceCity) {
      if (typeof res.redirect === 'function') {
        return res.redirect(302, '/api/proxy/?cg=free-rally-vice');
      }
      res.writeHead(302, { Location: '/api/proxy/?cg=free-rally-vice' });
      return res.end();
    }
    if (isGTA3) {
      if (typeof res.redirect === 'function') {
        return res.redirect(302, '/api/proxy/?cg=grand-action-simulator-new-york-car-gang');
      }
      res.writeHead(302, { Location: '/api/proxy/?cg=grand-action-simulator-new-york-car-gang' });
      return res.end();
    }
    if (typeof res.status === 'function') {
      return res.status(502).send('Error proxying game: ' + err.message);
    }
    res.statusCode = 502;
    return res.end('Error proxying game: ' + err.message);
  }
};
