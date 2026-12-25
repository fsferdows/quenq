/* ============================================================================
   onlinegames.stream Arcade Controller — CrazyGames Architecture
   Fast immediate above-the-fold render + lazy 1,600+ catalog pagination
   ============================================================================ */

const DEFAULT_FALLBACK_COLORS = [
  '#1d2b64 0%, #f8cdda 100%',
  '#134e5e 0%, #71b280 100%',
  '#42275a 0%, #734b6d 100%',
  '#0f2027 0%, #2c5364 100%',
  '#373b44 0%, #4286f4 100%',
  '#8e2de2 0%, #4a00e0 100%'
];

const CURATED_BENTO = [
  {
    id: 'gta-5',
    name: 'GTA V — WebGPU Edition',
    subtitle: 'Full Los Santos Engine · Zero-Lag Turbo',
    genre: 'action',
    thumb: '/apps/gta-5/preview.jpg',
    nativeAppUrl: '/apps/gta-5/',
    requiresIsolation: true,
    badge: 'WEBGPU 60 FPS',
    slotClass: 'is-hero-left'
  },
  {
    id: 'moto-x3m',
    name: 'Moto X3M',
    subtitle: 'Stunt Bike',
    genre: 'racing',
    thumb: 'https://imgs.crazygames.com/games/moto-x3m/cover_16x9-1700625476572.png?metadata=none&quality=85&width=540&resizer=covers',
    embedUrl: '/api/proxy/?cg=moto-x3m'
  },
  {
    id: 'subway-surfers',
    name: 'Subway Surfers',
    subtitle: 'Endless Runner',
    genre: 'arcade',
    thumb: '/images/thumbnails/subway-surfers.jpg',
    embedUrl: '/api/proxy/?cg=bus-and-subway-runner'
  },
  {
    id: 'slope',
    name: 'Slope',
    subtitle: 'Neon Speed',
    genre: 'racing',
    thumb: '/images/thumbnails/slope.jpg',
    embedUrl: '/apps/slope/'
  },
  {
    id: 'smash-karts',
    name: 'Smash Karts',
    subtitle: '3D Battle Kart',
    genre: 'multiplayer',
    thumb: 'https://imgs.crazygames.com/smash-karts_16x9/20261106171644/smash-karts_16x9-cover.png?metadata=none&quality=85&width=540&resizer=covers',
    embedUrl: '/api/proxy/?cg=smash-karts'
  },
  {
    id: 'san-andreas',
    name: 'GTA: San Andreas',
    subtitle: 'Los Santos & CJ · Full Browser Port',
    genre: 'action',
    thumb: '/apps/san-andreas/preview.jpg',
    nativeAppUrl: '/apps/san-andreas/',
    requiresIsolation: true,
    badge: 'CLASSIC HIT',
    slotClass: 'is-hero-right'
  }
];

const GTA_ROCKSTAR_COLLECTION = [
  { id: 'gta-5', name: 'GTA V WebGPU', genre: 'action', thumb: '/apps/gta-5/preview.jpg', nativeAppUrl: '/apps/gta-5/', requiresIsolation: true, badge: 'TURBO', embedUrl: '/apps/gta-5/' },
  { id: 'san-andreas', name: 'GTA: San Andreas', genre: 'action', thumb: '/apps/san-andreas/preview.jpg', nativeAppUrl: '/apps/san-andreas/', requiresIsolation: true, embedUrl: '/apps/san-andreas/' },
  { id: 'vice-city', name: 'GTA: Vice City', genre: 'action', thumb: '/apps/vice-city/preview.jpg', nativeAppUrl: '/apps/vice-city/', embedUrl: '/apps/vice-city/app/?max_fps=30&lite=1' },
  { id: 'gta-3', name: 'GTA III', genre: 'action', thumb: '/apps/gta-3/preview.jpg', nativeAppUrl: '/apps/gta-3/', embedUrl: '/apps/gta-3/app/?lite=1' },
  { id: 'gta-4', name: 'GTA IV: Liberty City', genre: 'action', thumb: '/images/thumbnails/gta-4.jpg', nativeAppUrl: '/apps/gta-4/', embedUrl: '/api/proxy/?cg=gangster-contract-mafia-wars' },
  { id: 'gta-advance', name: 'GTA Advance', genre: 'action', thumb: '/images/thumbnails/gta-advance.jpg', nativeAppUrl: '/apps/gta-advance/', embedUrl: '/api/proxy/?cg=gangsters' },
  { id: 'gta-1', name: 'GTA 1 Classic', genre: 'arcade', thumb: '/images/thumbnails/gta-1.jpg', nativeAppUrl: '/apps/gta-1/', requiresIsolation: true, embedUrl: '/apps/gta-1/' },
  { id: 'gta-2', name: 'GTA 2 Classic', genre: 'arcade', thumb: '/images/thumbnails/gta-2.jpg', nativeAppUrl: '/apps/gta-2/', requiresIsolation: true, embedUrl: '/apps/gta-2/' },
  { id: 'bully', name: 'Bully (Canis Canem)', genre: 'action', thumb: '/images/thumbnails/bully.jpg', nativeAppUrl: '/apps/bully/', embedUrl: '/api/proxy/?cg=gangsters-squad' },
  { id: 'midnight-club', name: 'Midnight Club Racing', genre: 'racing', thumb: '/images/thumbnails/midnight-club.jpg', nativeAppUrl: '/apps/midnight-club/', embedUrl: '/api/proxy/?cg=free-rally-vice' },
  { id: 'max-payne', name: 'Max Payne Noir', genre: 'shooting', thumb: '/images/thumbnails/max-payne.jpg', nativeAppUrl: '/apps/max-payne/', embedUrl: '/api/proxy/?cg=time-shooter-3-swat' },
  { id: 'red-dead', name: 'Red Dead Wild West', genre: 'shooting', thumb: '/images/thumbnails/red-dead.jpg', nativeAppUrl: '/apps/red-dead/', embedUrl: '/api/proxy/?cg=western-shooter-battle-gun-duel' }
];

const FEATURED_HITS = [
  { id: 'gta-5', name: 'GTA V WebGPU', genre: 'action', thumb: '/apps/gta-5/preview.jpg', nativeAppUrl: '/apps/gta-5/', requiresIsolation: true, badge: 'NEW', embedUrl: '/apps/gta-5/' },
  { id: 'minecraft', name: 'Minecraft Browser', genre: 'adventure', thumb: '/apps/minecraft/og.jpg', nativeAppUrl: '/apps/minecraft/', embedUrl: '/apps/minecraft/app-js.html' },
  { id: 'moto-x3m', name: 'Moto X3M', genre: 'racing', thumb: 'https://imgs.crazygames.com/games/moto-x3m/cover_16x9-1700625476572.png?metadata=none&quality=85&width=540&resizer=covers', embedUrl: '/api/proxy/?cg=moto-x3m' },
  { id: 'dr-driving', name: 'Dr. Driving', genre: 'driving', thumb: '/apps/dr-driving/og.jpg', nativeAppUrl: '/apps/dr-driving/', embedUrl: '/apps/dr-driving/app/' },
  { id: 'hill-climb-racing', name: 'Hill Climb Racing', genre: 'racing', thumb: '/apps/hill-climb-racing/og.jpg', nativeAppUrl: '/apps/hill-climb-racing/', embedUrl: '/apps/hill-climb-racing/app/' },
  { id: 'angry-birds-chrome', name: 'Angry Birds Chrome', genre: 'arcade', thumb: '/apps/angry-birds-chrome/og.jpg', nativeAppUrl: '/apps/angry-birds-chrome/', embedUrl: '/apps/angry-birds-chrome/app.html' },
  { id: 'diamond-rush', name: 'Diamond Rush', genre: 'puzzle', thumb: '/apps/diamond-rush/og.jpg', nativeAppUrl: '/apps/diamond-rush/', embedUrl: '/apps/diamond-rush/app.html' },
  { id: 'crossy-road', name: 'Crossy Road', genre: 'arcade', thumb: '/images/thumbnails/crossy-road.jpg', nativeAppUrl: '/apps/crossy-road/', embedUrl: '/apps/crossy-road/' },
  { id: 'flappy-bird', name: 'Flappy Bird', genre: 'arcade', thumb: '/images/thumbnails/flappy-bird.jpg', nativeAppUrl: '/apps/flappy-bird/', embedUrl: '/apps/flappy-bird/app/' },
  { id: '3d-pinball-space-cadet', name: '3D Pinball Space Cadet', genre: 'arcade', thumb: '/apps/3d-pinball-space-cadet/og.jpg', nativeAppUrl: '/apps/3d-pinball-space-cadet/', embedUrl: '/apps/3d-pinball-space-cadet/app.html' }
];

const RACING_CLASSICS = [
  { id: 'moto-x3m', name: 'Moto X3M', genre: 'racing', thumb: 'https://imgs.crazygames.com/games/moto-x3m/cover_16x9-1700625476572.png?metadata=none&quality=85&width=540&resizer=covers', embedUrl: '/api/proxy/?cg=moto-x3m' },
  { id: 'dr-driving', name: 'Dr. Driving', genre: 'driving', thumb: '/apps/dr-driving/og.jpg', nativeAppUrl: '/apps/dr-driving/', embedUrl: '/apps/dr-driving/app/' },
  { id: 'hill-climb-racing', name: 'Hill Climb Racing', genre: 'racing', thumb: '/apps/hill-climb-racing/og.jpg', nativeAppUrl: '/apps/hill-climb-racing/', embedUrl: '/apps/hill-climb-racing/app/' },
  { id: 'slope', name: 'Slope', genre: 'racing', thumb: '/images/thumbnails/slope.jpg', nativeAppUrl: '/apps/slope/', embedUrl: '/apps/slope/' },
  { id: 'drift-hunters', name: 'Drift Hunters', genre: 'driving', thumb: 'https://imgs.crazygames.com/games/drift-hunters/cover-1656950639575.png?metadata=none&quality=85&width=540&resizer=covers', embedUrl: '/api/proxy/?cg=drift-hunters' },
  { id: 'madalin-stunt-cars-2', name: 'Madalin Stunt Cars 2', genre: 'driving', thumb: 'https://imgs.crazygames.com/games/madalin-stunt-cars-2/cover_16x9-1695113654654.png?metadata=none&quality=85&width=540&resizer=covers', embedUrl: '/api/proxy/?cg=madalin-stunt-cars-2' },
  { id: 'smash-karts', name: 'Smash Karts', genre: 'racing', thumb: 'https://imgs.crazygames.com/smash-karts_16x9/20261106171644/smash-karts_16x9-cover.png?metadata=none&quality=85&width=540&resizer=covers', embedUrl: '/api/proxy/?cg=smash-karts' }
];

const ACTION_CLASSICS = [
  { id: 'project-igi', name: 'Project I.G.I.', genre: 'shooting', thumb: '/apps/project-igi/og.jpg', nativeAppUrl: '/apps/project-igi/', requiresIsolation: true, embedUrl: '/apps/project-igi/' },
  { id: 'doom', name: 'DOOM (1993)', genre: 'shooting', thumb: '/images/thumbnails/doom.jpg', nativeAppUrl: '/apps/doom/', embedUrl: '/apps/doom/' },
  { id: 'shellshockersio', name: 'Shell Shockers', genre: 'shooting', thumb: 'https://imgs.crazygames.com/shellshockersio_16x9/20261109184759/shellshockersio_16x9-cover.png?metadata=none&quality=85&width=540&resizer=covers', embedUrl: '/api/proxy/?cg=shellshockersio' },
  { id: 'stick-war', name: 'Stick War', genre: 'action', thumb: 'https://imgs.crazygames.com/games/stick-war/cover-1659084995039.jpg?metadata=none&quality=85&width=540&resizer=covers', embedUrl: '/api/proxy/?cg=stick-war' },
  { id: 'warfare-1917', name: 'Warfare 1917', genre: 'action', thumb: 'https://imgs.crazygames.com/games/warfare-1917/cover_16x9-1746684708324.png?metadata=none&quality=85&width=540&resizer=covers', embedUrl: '/api/proxy/?cg=warfare-1917' },
  { id: 'geometry-dash', name: 'Geometry Dash', genre: 'action', thumb: '/images/thumbnails/geometry-dash.jpg', embedUrl: '/api/proxy/?cg=geometry-dash-online' }
];

const FLASH_CLASSICS = [
  { id: 'happy-wheels', name: 'Happy Wheels', genre: 'flash', thumb: 'https://imgs.crazygames.com/games/happy-wheels/cover-1688034516340.png?metadata=none&quality=85&width=540&resizer=covers', embedUrl: '/api/proxy/?cg=happy-wheels' },
  { id: 'bloons-tower-defense-4', name: 'Bloons TD 4', genre: 'flash', thumb: 'https://imgs.crazygames.com/games/bloons-tower-defense-4/cover-1688039016364.png?metadata=none&quality=85&width=540&resizer=covers', embedUrl: '/api/proxy/?cg=bloons-tower-defense-4' },
  { id: 'age-of-war', name: 'Age of War', genre: 'flash', thumb: 'https://imgs.crazygames.com/ageofwar.png?metadata=none&quality=85&width=540&resizer=covers', embedUrl: '/api/proxy/?cg=age-of-war' },
  { id: 'bloxorz', name: 'Bloxorz', genre: 'flash', thumb: 'https://imgs.crazygames.com/games/bloxorz/cover-1669373098527.png?metadata=none&quality=85&width=540&resizer=covers', embedUrl: '/api/proxy/?cg=bloxorz' },
  { id: 'hobo', name: 'Hobo', genre: 'flash', thumb: 'https://imgs.crazygames.com/hobo.png?metadata=none&quality=85&width=540&resizer=covers', embedUrl: '/api/proxy/?cg=hobo' },
  { id: 'cut-the-rope', name: 'Cut The Rope', genre: 'puzzle', thumb: '/images/thumbnails/cut-the-rope.jpg', embedUrl: '/api/proxy/?cg=cut-the-rope-ebx' },
  { id: 'bad-ice-cream', name: 'Bad Ice-Cream', genre: 'flash', thumb: '/images/thumbnails/bad-ice-cream.jpg', embedUrl: '/apps/bad-ice-cream/' },
  { id: 'cookie-clicker', name: 'Cookie Clicker', genre: 'arcade', thumb: '/images/thumbnails/cookie-clicker.jpg', embedUrl: '/apps/cookie-clicker/' },
  { id: '2048', name: '2048', genre: 'puzzle', thumb: 'https://imgs.crazygames.com/games/2048/cover_16x9-1707828856995.png?metadata=none&quality=85&width=540&resizer=covers', nativeAppUrl: '/apps/2048/', embedUrl: '/apps/2048/' }
];

const STANDALONE_PLAYABLE_MAP = {
  'reborn-xp': '/apps/reborn-xp/app/',
  'minecraft': '/apps/minecraft/app-js.html',
  'vice-city': '/apps/vice-city/app/?max_fps=30&lite=1',
  'gta-vice-city': '/apps/vice-city/app/?max_fps=30&lite=1',
  'san-andreas': '/apps/san-andreas/',
  'gta-san-andreas': '/apps/san-andreas/',
  'gta-3': '/apps/gta-3/app/?lite=1',
  'gta-iii': '/apps/gta-3/app/?lite=1',
  'gta-5': '/apps/gta-5/',
  'gta-v': '/apps/gta-5/',
  'gta-4': '/api/proxy/?cg=gangster-contract-mafia-wars',
  'gta-iv': '/api/proxy/?cg=gangster-contract-mafia-wars',
  'gta-advance': '/api/proxy/?cg=gangsters',
  'bully': '/api/proxy/?cg=gangsters-squad',
  'max-payne': '/api/proxy/?cg=time-shooter-3-swat',
  'midnight-club': '/api/proxy/?cg=free-rally-vice',
  'red-dead': '/api/proxy/?cg=western-shooter-battle-gun-duel',
  'dr-driving': '/apps/dr-driving/app/',
  'hill-climb-racing': '/apps/hill-climb-racing/app/',
  'diamond-rush': '/apps/diamond-rush/app.html',
  'project-igi': '/apps/project-igi/',
  'angry-birds-chrome': '/apps/angry-birds-chrome/app.html',
  '3d-pinball-space-cadet': '/apps/3d-pinball-space-cadet/app.html',
  'minivmac': '/apps/minivmac/app.html',
  '2048': '/apps/2048/',
  'doom': '/apps/doom/',
  'flappy-bird': '/apps/flappy-bird/app/',
  'slope': '/apps/slope/',
  'crossy-road': '/apps/crossy-road/',
  'cookie-clicker': '/apps/cookie-clicker/',
  'doodle-jump': '/apps/doodle-jump/',
  'bad-ice-cream': '/apps/bad-ice-cream/'
};

const STANDALONE_PAGE_MAP = {
  'gta-5': '/apps/gta-5/',
  'gta-v': '/apps/gta-5/',
  'san-andreas': '/apps/san-andreas/',
  'gta-san-andreas': '/apps/san-andreas/',
  'vice-city': '/apps/vice-city/',
  'gta-3': '/apps/gta-3/',
  'gta-4': '/apps/gta-4/',
  'gta-1': '/apps/gta-1/',
  'gta-2': '/apps/gta-2/',
  'gta-advance': '/apps/gta-advance/',
  'bully': '/apps/bully/',
  'max-payne': '/apps/max-payne/',
  'midnight-club': '/apps/midnight-club/',
  'red-dead': '/apps/red-dead/',
  'project-igi': '/apps/project-igi/',
  'reborn-xp': '/apps/reborn-xp/',
  'minecraft': '/apps/minecraft/',
  'dr-driving': '/apps/dr-driving/',
  'hill-climb-racing': '/apps/hill-climb-racing/',
  'diamond-rush': '/apps/diamond-rush/',
  'angry-birds-chrome': '/apps/angry-birds-chrome/',
  '3d-pinball-space-cadet': '/apps/3d-pinball-space-cadet/',
  'minivmac': '/apps/minivmac/',
  '2048': '/apps/2048/',
  'doom': '/apps/doom/',
  'flappy-bird': '/apps/flappy-bird/',
  'slope': '/apps/slope/'
};

let allGames = [];
let filteredGames = [];
let currentGenre = 'all';
let currentSearch = '';
let currentPage = 1;
const GAMES_PER_PAGE = 60;

let pinnedIds = [];
let recentIds = [];
let currentPlayingGame = null;
let currentGameDirectUrl = '';
let isTheaterOpen = false;

try {
  pinnedIds = JSON.parse(localStorage.getItem('ogs_pinned_games') || '[]');
  recentIds = JSON.parse(localStorage.getItem('ogs_recent_games') || '[]');
} catch (_) {}

function savePinned() {
  try { localStorage.setItem('ogs_pinned_games', JSON.stringify(pinnedIds)); } catch (_) {}
}

function saveRecent(id) {
  if (!id) return;
  recentIds = [id, ...recentIds.filter(x => x !== id)].slice(0, 24);
  try { localStorage.setItem('ogs_recent_games', JSON.stringify(recentIds)); } catch (_) {}
}

function updatePinnedBadge() {
  const el = document.getElementById('pinned-badge-count');
  if (el) el.textContent = String(pinnedIds.length);
}

function resolvePlayerUrl(game) {
  const id = (game.id || '').toLowerCase();
  if (STANDALONE_PLAYABLE_MAP[id]) return STANDALONE_PLAYABLE_MAP[id];

  let targetUrl = game.embedUrl || game.url || '';
  if (targetUrl.startsWith('/apps/') || targetUrl.startsWith('/api/proxy/')) return targetUrl;

  if (targetUrl.includes('games.crazygames.com')) {
    const m = targetUrl.match(/en_US\/([^/]+)\//);
    if (m && m[1]) return `/api/proxy/?cg=${encodeURIComponent(m[1])}`;
    return `/api/proxy/?url=${encodeURIComponent(targetUrl)}`;
  }

  if (game.source === 'crazygames' && game.id) {
    return `/api/proxy/?cg=${encodeURIComponent(game.id)}`;
  }

  return targetUrl || '/apps/reborn-xp/app/';
}

function hashGrad(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return DEFAULT_FALLBACK_COLORS[Math.abs(h) % DEFAULT_FALLBACK_COLORS.length];
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function createGameCard(game) {
  const isPinned = pinnedIds.includes(game.id);
  const genreLabel = String(game.genre || 'arcade').split(',')[0].trim();
  const card = document.createElement('div');
  card.className = 'cg-card';
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');

  const badgeHtml = game.badge
    ? `<span class="cg-card-badge ${game.requiresIsolation ? 'is-hot' : ''}">${escapeHtml(game.badge)}</span>`
    : '';

  const fallback = document.createElement('div');
  fallback.className = 'cg-thumb-fallback';
  fallback.style.background = `linear-gradient(135deg, ${hashGrad(game.name || game.id || 'g')})`;
  fallback.textContent = game.name || 'Game';
  card.appendChild(fallback);

  if (game.thumb) {
    const img = document.createElement('img');
    img.className = 'cg-card-img';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.alt = game.name || 'Game';
    img.addEventListener('load', () => img.classList.add('is-loaded'));
    img.addEventListener('error', () => img.remove());
    img.src = game.thumb;
    card.appendChild(img);
  }

  if (badgeHtml) card.insertAdjacentHTML('beforeend', badgeHtml);

  const pinBtn = document.createElement('button');
  pinBtn.type = 'button';
  pinBtn.className = 'cg-card-pin' + (isPinned ? ' is-pinned' : '');
  pinBtn.title = isPinned ? 'Remove from favorites' : 'Pin to favorites';
  pinBtn.innerHTML = '&#9733;';
  pinBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePin(game.id, pinBtn);
  });
  card.appendChild(pinBtn);

  const overlay = document.createElement('div');
  overlay.className = 'cg-card-overlay';
  overlay.innerHTML = `<div class="cg-card-title">${escapeHtml(game.name)}</div><div class="cg-card-genre">${escapeHtml(genreLabel)}</div>`;
  card.appendChild(overlay);

  const launch = () => launchGame(game);
  card.addEventListener('click', launch);
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      launch();
    }
  });
  return card;
}

function togglePin(gameId, btn) {
  const idx = pinnedIds.indexOf(gameId);
  const next = idx === -1;
  if (next) pinnedIds.unshift(gameId);
  else pinnedIds.splice(idx, 1);
  savePinned();
  updatePinnedBadge();
  if (btn) btn.classList.toggle('is-pinned', next);
  if (currentGenre === 'pinned') renderDynamicShelf();
}

function renderBentoMosaic() {
  const grid = document.getElementById('cg-bento-grid');
  if (!grid) return;
  grid.innerHTML = '';
  for (const item of CURATED_BENTO) {
    const tile = document.createElement('a');
    tile.className = 'cg-bento-tile' + (item.slotClass ? ' ' + item.slotClass : '');
    tile.href = item.nativeAppUrl || '#';
    tile.innerHTML = `
      <img src="${escapeHtml(item.thumb)}" alt="${escapeHtml(item.name)}" loading="eager" decoding="async" />
      ${item.badge ? `<span class="cg-bento-tag">${escapeHtml(item.badge)}</span>` : ''}
      <div class="cg-bento-caption">
        <div class="cg-bento-title">${escapeHtml(item.name)}</div>
        <div class="cg-bento-sub">${escapeHtml(item.subtitle || item.genre)}</div>
      </div>
    `;
    tile.addEventListener('click', (e) => {
      e.preventDefault();
      launchGame(item);
    });
    grid.appendChild(tile);
  }
}

function renderHorizontalRow(containerId, items) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const frag = document.createDocumentFragment();
  for (const g of items) frag.appendChild(createGameCard(g));
  el.innerHTML = '';
  el.appendChild(frag);
}

function launchGame(game) {
  if (!game) return;
  saveRecent(game.id);
  // Apps needing COOP+COEP SharedArrayBuffer (GTA V, San Andreas) must run top-level on all devices.
  if (game.requiresIsolation && game.nativeAppUrl) {
    window.location.href = game.nativeAppUrl;
    return;
  }
  openTheaterModal(game);
}

function openTheaterModal(game) {
  currentPlayingGame = game;
  isTheaterOpen = true;
  document.body.style.overflow = 'hidden';

  const modal = document.getElementById('cg-theater-modal');
  const titleEl = document.getElementById('cg-theater-title');
  const badgeEl = document.getElementById('cg-theater-badge');
  const pinBtn = document.getElementById('cg-theater-pin');
  const loader = document.getElementById('cg-theater-loader');
  const frame = document.getElementById('cg-theater-frame');

  if (titleEl) titleEl.textContent = game.name || 'Playing Game';
  if (badgeEl) badgeEl.textContent = String(game.genre || 'ARCADE').split(',')[0].toUpperCase();
  if (pinBtn) pinBtn.textContent = pinnedIds.includes(game.id) ? 'Pinned' : 'Pin';

  const playUrl = resolvePlayerUrl(game);
  currentGameDirectUrl = STANDALONE_PAGE_MAP[(game.id || '').toLowerCase()] || game.nativeAppUrl || playUrl;

  if (loader) loader.classList.remove('is-done');
  if (frame) {
    if (playUrl.startsWith('/api/proxy/')) {
      frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-downloads allow-modals');
    } else {
      frame.removeAttribute('sandbox');
    }
    frame.onload = () => {
      if (loader) loader.classList.add('is-done');
    };
    frame.src = playUrl;
  }

  const isTouchEnv = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  const hasNativeTouch = /\/apps\/(?:vice-city|gta-3|san-andreas|gta-5|dr-driving|hill-climb-racing|diamond-rush|doom|flappy-bird|2048|slope|crossy-road|doodle-jump|bad-ice-cream|cookie-clicker|project-igi)/i.test(playUrl);
  const gp = document.getElementById('cg-gamepad-overlay');
  if (gp) {
    gp.classList.toggle('is-active', Boolean(isTouchEnv && !hasNativeTouch));
  }

  renderTheaterRecommendations(game);
  if (modal) modal.classList.add('is-open');
}

function setTheaterPseudoFullscreen(enable) {
  const wrap = document.getElementById('cg-theater-player-frame');
  if (!wrap) return;
  const active = typeof enable === 'boolean' ? enable : !wrap.classList.contains('is-pseudo-fullscreen');
  wrap.classList.toggle('is-pseudo-fullscreen', active);
  document.documentElement.classList.toggle('pseudo-fullscreen-active', active);
  document.body.classList.toggle('pseudo-fullscreen-active', active);
  try {
    window.dispatchEvent(new Event('resize'));
    setTimeout(() => window.dispatchEvent(new Event('resize')), 120);
  } catch (_) {}
  if (active) {
    const f = document.getElementById('cg-theater-frame');
    try { if (f) f.focus(); if (f && f.contentWindow) f.contentWindow.focus(); } catch (_) {}
  }
}

function exitTheaterFullscreen() {
  const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
  if (fsEl) {
    if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
    else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
  }
  setTheaterPseudoFullscreen(false);
}

function closeTheaterModal() {
  exitTheaterFullscreen();
  isTheaterOpen = false;
  document.body.style.overflow = '';
  const modal = document.getElementById('cg-theater-modal');
  const frame = document.getElementById('cg-theater-frame');
  const gp = document.getElementById('cg-gamepad-overlay');
  if (modal) modal.classList.remove('is-open');
  if (frame) {
    frame.onload = null;
    frame.src = 'about:blank';
  }
  if (gp) gp.classList.remove('is-active');
}

function renderTheaterRecommendations(activeGame) {
  const list = document.getElementById('cg-rec-list');
  if (!list) return;
  const pool = [...FEATURED_HITS, ...GTA_ROCKSTAR_COLLECTION, ...RACING_CLASSICS, ...ACTION_CLASSICS];
  const seen = new Set([activeGame.id]);
  const picks = [];
  for (const item of pool) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      picks.push(item);
      if (picks.length >= 12) break;
    }
  }
  list.innerHTML = '';
  for (const g of picks) {
    const row = document.createElement('div');
    row.className = 'cg-rec-card';
    row.innerHTML = `
      <img class="cg-rec-thumb" src="${escapeHtml(g.thumb || '/og.jpg')}" alt="${escapeHtml(g.name)}" loading="lazy" />
      <div class="cg-rec-meta">
        <div class="cg-rec-name">${escapeHtml(g.name)}</div>
        <div class="cg-rec-genre">${escapeHtml(String(g.genre || 'arcade').split(',')[0])}</div>
      </div>
    `;
    row.addEventListener('click', () => launchGame(g));
    list.appendChild(row);
  }
}

function getFilteredList() {
  let list = allGames.length ? allGames : [...FEATURED_HITS, ...GTA_ROCKSTAR_COLLECTION, ...RACING_CLASSICS, ...ACTION_CLASSICS, ...FLASH_CLASSICS];

  if (currentGenre === 'pinned') {
    const map = new Map(list.map(g => [g.id, g]));
    list = pinnedIds.map(id => map.get(id)).filter(Boolean);
  } else if (currentGenre === 'recent') {
    const map = new Map(list.map(g => [g.id, g]));
    list = recentIds.map(id => map.get(id)).filter(Boolean);
  } else if (currentGenre === 'gta') {
    list = [...GTA_ROCKSTAR_COLLECTION, ...list.filter(g => /gta|grand theft|gangster|vice|san andreas/i.test((g.name || '') + ' ' + (g.id || '')))];
  } else if (currentGenre === 'featured') {
    list = [...FEATURED_HITS, ...CURATED_BENTO];
  } else if (currentGenre !== 'all') {
    list = list.filter(g => {
      const genres = String(g.genre || '').toLowerCase();
      return genres.includes(currentGenre) || (currentGenre === 'flash' && g.source === 'flash');
    });
  }

  if (currentSearch) {
    const q = currentSearch.toLowerCase();
    list = list.filter(g =>
      (g.name && g.name.toLowerCase().includes(q)) ||
      (g.id && g.id.toLowerCase().includes(q)) ||
      (g.genre && g.genre.toLowerCase().includes(q))
    );
  }

  // Deduplicate by id preserving order
  const seen = new Set();
  const out = [];
  for (const g of list) {
    if (!g || !g.id || seen.has(g.id)) continue;
    seen.add(g.id);
    out.push(g);
  }
  return out;
}

function renderDynamicShelf() {
  const isFiltered = currentGenre !== 'all' || Boolean(currentSearch);
  const shelf = document.getElementById('cg-dynamic-shelf');
  const homeRows = document.getElementById('cg-home-rows');
  const bento = document.getElementById('cg-bento-section');
  const filteredGrid = document.getElementById('cg-filtered-grid');
  const emptyBox = document.getElementById('cg-filtered-empty');
  const titleEl = document.getElementById('cg-dynamic-title');
  const countEl = document.getElementById('cg-dynamic-count');

  if (!isFiltered) {
    if (shelf) shelf.classList.add('is-hidden');
    if (homeRows) homeRows.classList.remove('is-hidden');
    if (bento) bento.classList.remove('is-hidden');
    return;
  }

  const results = getFilteredList();
  if (shelf) shelf.classList.remove('is-hidden');
  if (homeRows) homeRows.classList.add('is-hidden');
  if (bento) bento.classList.toggle('is-hidden', Boolean(currentSearch) || currentGenre !== 'all');

  if (titleEl) {
    titleEl.textContent = currentSearch
      ? `Results for "${currentSearch}"`
      : currentGenre.charAt(0).toUpperCase() + currentGenre.slice(1) + ' Games';
  }
  if (countEl) countEl.textContent = `${results.length} games`;

  if (filteredGrid) {
    filteredGrid.innerHTML = '';
    const slice = results.slice(0, 120);
    const frag = document.createDocumentFragment();
    for (const g of slice) frag.appendChild(createGameCard(g));
    filteredGrid.appendChild(frag);
  }

  if (emptyBox) emptyBox.classList.toggle('is-hidden', results.length > 0);
}

function renderAllGamesGrid() {
  const grid = document.getElementById('cg-main-grid');
  const counter = document.getElementById('cg-grid-counter');
  const prevBtn = document.getElementById('cg-prev-page');
  const nextBtn = document.getElementById('cg-next-page');
  const pageInfo = document.getElementById('cg-page-info');
  if (!grid) return;

  const list = allGames;
  const totalPages = Math.max(1, Math.ceil(list.length / GAMES_PER_PAGE));
  currentPage = Math.max(1, Math.min(currentPage, totalPages));
  const start = (currentPage - 1) * GAMES_PER_PAGE;
  const slice = list.slice(start, start + GAMES_PER_PAGE);

  const frag = document.createDocumentFragment();
  for (const g of slice) frag.appendChild(createGameCard(g));
  grid.innerHTML = '';
  grid.appendChild(frag);

  if (counter) counter.textContent = `${list.length.toLocaleString()} games ready`;
  if (pageInfo) pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
  if (prevBtn) prevBtn.disabled = currentPage <= 1;
  if (nextBtn) nextBtn.disabled = currentPage >= totalPages;
}

function selectGenre(genre) {
  currentGenre = genre || 'all';
  document.querySelectorAll('[data-genre]').forEach(el => {
    el.classList.toggle('is-active', el.getAttribute('data-genre') === currentGenre);
  });
  if (window.innerWidth <= 900) closeMobileSidebar();
  renderDynamicShelf();
}

function closeMobileSidebar() {
  const sb = document.getElementById('cg-sidebar');
  const bd = document.getElementById('cg-sidebar-backdrop');
  if (sb) sb.classList.remove('mobile-open');
  if (bd) bd.classList.remove('is-visible');
}

function wireControls() {
  const sbToggle = document.getElementById('sidebar-toggle-btn');
  const sbClose = document.getElementById('cg-sidebar-close-btn');
  const bd = document.getElementById('cg-sidebar-backdrop');
  const sb = document.getElementById('cg-sidebar');

  if (sbToggle) {
    sbToggle.addEventListener('click', () => {
      if (window.innerWidth <= 900) {
        const opening = !sb.classList.contains('mobile-open');
        sb.classList.toggle('mobile-open', opening);
        if (bd) bd.classList.toggle('is-visible', opening);
      } else {
        document.body.classList.toggle('rail-expanded');
      }
    });
  }
  if (sbClose) sbClose.addEventListener('click', closeMobileSidebar);
  if (bd) bd.addEventListener('click', closeMobileSidebar);

  document.querySelectorAll('[data-genre]').forEach(btn => {
    btn.addEventListener('click', () => selectGenre(btn.getAttribute('data-genre')));
  });
  document.querySelectorAll('[data-jump-genre]').forEach(btn => {
    btn.addEventListener('click', () => {
      selectGenre(btn.getAttribute('data-jump-genre'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  // Search
  const searchInput = document.getElementById('cg-search-input');
  const searchClear = document.getElementById('cg-search-clear');
  const mobileSearchBtn = document.getElementById('mobile-search-toggle');
  const searchWrap = document.getElementById('cg-header-search-wrap');

  let searchTimer = null;
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const val = searchInput.value.trim();
      if (searchClear) searchClear.classList.toggle('is-visible', Boolean(val));
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        currentSearch = val;
        renderDynamicShelf();
      }, 80);
    });
  }
  if (searchClear) {
    searchClear.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      currentSearch = '';
      searchClear.classList.remove('is-visible');
      renderDynamicShelf();
    });
  }
  if (mobileSearchBtn && searchWrap) {
    mobileSearchBtn.addEventListener('click', () => {
      searchWrap.classList.toggle('mobile-search-active');
      if (searchWrap.classList.contains('mobile-search-active') && searchInput) searchInput.focus();
    });
  }

  const resetBtn = document.getElementById('cg-reset-filter-btn');
  const clearEmptyBtn = document.getElementById('cg-clear-empty-btn');
  const resetAll = () => {
    if (searchInput) searchInput.value = '';
    currentSearch = '';
    if (searchClear) searchClear.classList.remove('is-visible');
    selectGenre('all');
  };
  if (resetBtn) resetBtn.addEventListener('click', resetAll);
  if (clearEmptyBtn) clearEmptyBtn.addEventListener('click', resetAll);

  const pinnedBtn = document.getElementById('nav-pinned-btn');
  if (pinnedBtn) pinnedBtn.addEventListener('click', () => selectGenre('pinned'));

  // Carousel prev/next arrows
  document.querySelectorAll('.cg-track-arrow').forEach(btn => {
    btn.addEventListener('click', () => {
      const dir = parseInt(btn.getAttribute('data-scroll') || '1', 10);
      const track = btn.parentElement.querySelector('.cg-slider-track');
      if (track) track.scrollBy({ left: dir * 680, behavior: 'smooth' });
    });
  });

  // Pagination
  const prevPage = document.getElementById('cg-prev-page');
  const nextPage = document.getElementById('cg-next-page');
  if (prevPage) {
    prevPage.addEventListener('click', () => {
      if (currentPage > 1) {
        currentPage--;
        renderAllGamesGrid();
        document.getElementById('cg-explore-section')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }
  if (nextPage) {
    nextPage.addEventListener('click', () => {
      currentPage++;
      renderAllGamesGrid();
      document.getElementById('cg-explore-section')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // Theater actions
  document.getElementById('cg-theater-close')?.addEventListener('click', closeTheaterModal);
  document.getElementById('cg-theater-reload')?.addEventListener('click', () => {
    const f = document.getElementById('cg-theater-frame');
    if (f && f.src) f.src = f.src;
  });
  document.getElementById('cg-theater-external')?.addEventListener('click', () => {
    if (currentGameDirectUrl) window.location.href = currentGameDirectUrl;
  });
  document.getElementById('cg-pseudo-exit')?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    exitTheaterFullscreen();
  });
  document.getElementById('cg-theater-fullscreen')?.addEventListener('click', () => {
    const wrap = document.getElementById('cg-theater-player-frame');
    if (!wrap) return;
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      exitTheaterFullscreen();
      return;
    }
    if (wrap.classList.contains('is-pseudo-fullscreen')) {
      setTheaterPseudoFullscreen(false);
      return;
    }
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const req = !isIOS && (document.fullscreenEnabled || document.webkitFullscreenEnabled) && (wrap.requestFullscreen || wrap.webkitRequestFullscreen);
    if (req) {
      try {
        let promise;
        if (wrap.requestFullscreen) {
          try { promise = wrap.requestFullscreen({ navigationUI: 'hide' }); }
          catch (_) { promise = wrap.requestFullscreen(); }
        } else {
          promise = req.call(wrap);
        }
        if (promise && typeof promise.then === 'function') {
          promise.then(() => {
            window.dispatchEvent(new Event('resize'));
            const f = document.getElementById('cg-theater-frame');
            try { if (f) f.focus(); if (f && f.contentWindow) f.contentWindow.focus(); } catch (_) {}
          }).catch(() => setTheaterPseudoFullscreen(true));
        }
      } catch (_) {
        setTheaterPseudoFullscreen(true);
      }
    } else {
      setTheaterPseudoFullscreen(true);
    }
  });
  document.getElementById('cg-theater-pin')?.addEventListener('click', () => {
    if (!currentPlayingGame) return;
    togglePin(currentPlayingGame.id, null);
    const btn = document.getElementById('cg-theater-pin');
    if (btn) btn.textContent = pinnedIds.includes(currentPlayingGame.id) ? 'Pinned' : 'Pin';
  });
  document.getElementById('cg-gamepad-toggle')?.addEventListener('click', () => {
    document.getElementById('cg-gamepad-overlay')?.classList.toggle('is-active');
  });

  document.querySelectorAll('.cg-pad-btn').forEach(btn => {
    const sendKey = (type) => {
      btn.classList.toggle('is-pressed', type === 'keydown');
      const key = btn.getAttribute('data-key');
      const code = parseInt(btn.getAttribute('data-code') || '0', 10);
      const f = document.getElementById('cg-theater-frame');
      const normCode = key === ' ' ? 'Space' : key.length === 1 && /[a-z]/i.test(key) ? 'Key' + key.toUpperCase() : key;
      try {
        if (f && f.contentWindow) {
          const fSrc = f.getAttribute('src') || '';
          if (btn.getAttribute('data-mouse') === '1') {
            f.contentWindow.postMessage({ type: 'og-mouse', eventType: type === 'keydown' ? 'mousedown' : 'mouseup', button: 0 }, '*');
          }
          if (fSrc.includes('/api/proxy/')) {
            if (type === 'keydown') f.contentWindow.focus();
            f.contentWindow.postMessage({ type: 'og-key', eventType: type, key, code: normCode, keyCode: code }, '*');
            return;
          }
          const evInit = { key, code: normCode, keyCode: code, which: code, charCode: type === 'keypress' ? code : 0, bubbles: true, cancelable: true };
          try {
            const iDoc = f.contentDocument;
            if (iDoc) {
              const cvs = iDoc.querySelector('canvas');
              if (type === 'keydown' && cvs && iDoc.activeElement !== cvs) { try { cvs.focus({ preventScroll: true }); } catch (_) {} }
              const target = cvs || iDoc.activeElement || iDoc.body || iDoc;
              target.dispatchEvent(new KeyboardEvent(type, evInit));
              return;
            }
          } catch (_) {}
          f.contentWindow.postMessage({ type: 'og-key', eventType: type, key, code: normCode, keyCode: code }, '*');
        }
      } catch (_) {}
    };
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); sendKey('keydown'); });
    btn.addEventListener('pointerup', (e) => { e.preventDefault(); sendKey('keyup'); });
    btn.addEventListener('pointerleave', () => sendKey('keyup'));
    btn.addEventListener('pointercancel', () => sendKey('keyup'));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const wrap = document.getElementById('cg-theater-player-frame');
      if (wrap && wrap.classList.contains('is-pseudo-fullscreen')) {
        exitTheaterFullscreen();
        return;
      }
      if (isTheaterOpen) closeTheaterModal();
    }
    if (e.key === '/' && document.activeElement !== searchInput && !isTheaterOpen) {
      e.preventDefault();
      searchInput?.focus();
    }
  });
}

async function loadCatalogs() {
  try {
    const [cgRes, flRes] = await Promise.all([
      fetch('/crazygames-catalog.json').then(r => (r.ok ? r.json() : [])).catch(() => []),
      fetch('/flash-catalog.json').then(r => (r.ok ? r.json() : [])).catch(() => [])
    ]);

    const combined = [
      ...GTA_ROCKSTAR_COLLECTION,
      ...FEATURED_HITS,
      ...flRes,
      ...cgRes
    ];
    const seen = new Set();
    allGames = [];
    for (const g of combined) {
      if (!g || !g.id || seen.has(g.id)) continue;
      seen.add(g.id);
      allGames.push(g);
    }

    renderAllGamesGrid();

    // Handle deep link (?game=..., /arcade/<slug>/, or ?search=...)
    const params = new URLSearchParams(window.location.search);
    const q = params.get('search');
    const pathSlugMatch = /^\/arcade\/([^/]+)\/?$/i.exec(window.location.pathname);
    const rawSlug = (params.get('game') || (pathSlugMatch ? pathSlugMatch[1] : '')).toLowerCase();
    const SLUG_ALIASES = { ducklife: 'duck-life' };
    const gameId = SLUG_ALIASES[rawSlug] || rawSlug;
    if (q) {
      const inp = document.getElementById('cg-search-input');
      if (inp) inp.value = q;
      currentSearch = q;
      renderDynamicShelf();
    }
    if (gameId) {
      const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const target = allGames.find(g => g.id === gameId || norm(g.id) === norm(gameId));
      if (target) launchGame(target);
    }
  } catch (err) {
    console.warn('Catalog load warning:', err);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  updatePinnedBadge();
  // Immediate first-paint of all hero/curated sections (zero wait on 1.7MB JSON)
  renderBentoMosaic();
  renderHorizontalRow('cg-row-featured', FEATURED_HITS);
  renderHorizontalRow('cg-row-gta', GTA_ROCKSTAR_COLLECTION);
  renderHorizontalRow('cg-row-racing', RACING_CLASSICS);
  renderHorizontalRow('cg-row-action', ACTION_CLASSICS);
  renderHorizontalRow('cg-row-flash', FLASH_CLASSICS);
  allGames = [...GTA_ROCKSTAR_COLLECTION, ...FEATURED_HITS, ...RACING_CLASSICS, ...ACTION_CLASSICS, ...FLASH_CLASSICS];
  renderAllGamesGrid();
  wireControls();
  loadCatalogs();
});
