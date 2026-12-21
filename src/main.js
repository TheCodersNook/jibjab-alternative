import './styles.css';
import {
  TEMPLATES, TEMPLATE_BY_ID, CATEGORIES, FORMATS, DEMO_CAST,
  TREND_SIGNALS, TREND_SOURCES, VIDEO_DURATION,
} from './data/templates.js';
import { renderFrame, makeFrameState, personalText, cleanName, cleanPS } from './render/engine.js';
import { ensureFonts } from './render/draw.js';
import { getBuiltInTrack } from './audio/tracks.js';
import { Player, decodeAudioFile, renderAudioForExport } from './audio/audio.js';
import { exportMP4, getExportSupport, getAudioExportMode, exportFilename } from './export/mp4.js';
import { detectFaces, makeFaceCrop } from './face/detect.js';

// ───────────────────────────── DOM shortcuts ─────────────────────────────
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const byId = (id) => document.getElementById(id);

const homeView = byId('home-view');
const studioView = byId('studio-view');
const siteNav = byId('site-nav');
const menuToggle = byId('menu-toggle');
const toastRegion = byId('toast-region');

const heroCanvas = byId('hero-canvas');
const templateFilters = byId('template-filters');
const templateGrid = byId('template-grid');
const trendList = byId('trend-list');
const sourceChips = byId('source-chips');
const creditList = byId('credit-list');

const stageShell = byId('stage-shell');
const stageCanvas = byId('stage-canvas');
const stageCtx = stageCanvas.getContext('2d', { alpha: false });
const stageStatus = byId('stage-status');
const stageStatusText = byId('stage-status-text');
const stageFormatTag = byId('stage-format-tag');
const btnRestart = byId('btn-restart');
const btnPlay = byId('btn-play');
const playIcon = byId('play-icon');
const timeline = byId('timeline');
const timeCurrent = byId('time-current');
const timeTotal = byId('time-total');
const nowPlaying = byId('now-playing');
const btnMute = byId('btn-mute');
const btnLoop = byId('btn-loop');
const lyricStrip = byId('lyric-strip');

const castGrid = byId('cast-grid');
const castHint = byId('cast-hint');
const btnDemoCast = byId('btn-demo-cast');
const songList = byId('song-list');
const customAudioBox = byId('custom-audio-box');
const btnUploadAudio = byId('btn-upload-audio');
const inputTo = byId('input-to');
const inputFrom = byId('input-from');
const inputPs = byId('input-ps');
const formatOptions = byId('format-options');
const exportSummary = byId('export-summary');
const btnOpenExport = byId('btn-open-export');
const btnReset = byId('btn-reset');
const saveState = byId('save-state');

const faceFileInput = byId('face-file-input');
const btnGroupPhoto = byId('btn-group-photo');
const groupFileInput = byId('group-file-input');
const facesDialog = byId('faces-dialog');
const facesCanvas = byId('faces-canvas');
const facesLead = byId('faces-lead');
const facesLoading = byId('faces-loading');
const facesLoadingText = byId('faces-loading-text');
const facesNow = byId('faces-now');
const facesNowRole = byId('faces-now-role');
const facesRoles = byId('faces-roles');
const facesPhotoHint = byId('faces-photo-hint');
const facesRepick = byId('faces-repick');
const facesManual = byId('faces-manual');
const facesCancel = byId('faces-cancel');
const facesApply = byId('faces-apply');
const audioFileInput = byId('audio-file-input');
const cropDialog = byId('crop-dialog');
const cropCanvas = byId('crop-canvas');
const cropZoom = byId('crop-zoom');
const cropZoomValue = byId('crop-zoom-value');
const cropCancel = byId('crop-cancel');
const cropApply = byId('crop-apply');
const cameraDialog = byId('camera-dialog');
const cameraVideo = byId('camera-video');
const cameraLead = byId('camera-lead');
const cameraCancel = byId('camera-cancel');
const cameraSnap = byId('camera-snap');
const exportDialog = byId('export-dialog');
const exportClose = byId('export-close');
const exportPosterCanvas = byId('export-poster-canvas');
const exportFormatChip = byId('export-format-chip');
const exportFactCast = byId('export-fact-cast');
const exportFactSong = byId('export-fact-song');
const exportFactAudio = byId('export-fact-audio');
const exportFactFormat = byId('export-fact-format');
const exportFactLength = byId('export-fact-length');
const exportSupportNote = byId('export-support-note');
const btnStartExport = byId('btn-start-export');
const exportProgressBar = byId('export-progress-bar');
const exportProgressFill = byId('export-progress-fill');
const exportProgressText = byId('export-progress-text');
const btnCancelExport = byId('btn-cancel-export');
const exportVideo = byId('export-video');
const exportDoneCopy = byId('export-done-copy');
const btnDownloadExport = byId('btn-download-export');
const exportSizeLabel = byId('export-size-label');
const btnShareExport = byId('btn-share-export');
const btnCopyCaption = byId('btn-copy-caption');
const shareSms = byId('share-sms');
const shareEmail = byId('share-email');
const shareWhatsapp = byId('share-whatsapp');
const btnExportAgain = byId('btn-export-again');

// ───────────────────────────── Constants & state ─────────────────────────────
const STORAGE_KEY = 'carolcrew:v1';
const LEGACY_STORAGE_KEYS = ['jibjab-alt:v1'];
const MAX_IMAGE_BYTES = 16 * 1024 * 1024;
const MAX_AUDIO_BYTES = 25 * 1024 * 1024;
const DEFAULT_DURATION = VIDEO_DURATION || 24;
const reduceMotion = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const defaultCast = () => DEMO_CAST.map((d) => ({ src: d.src }));

const state = {
  templateId: 'disco',
  to: '',
  from: '',
  ps: '',
  formatId: 'landscape',
  cast: defaultCast(),
  track: 'builtin', // 'builtin' | 'custom'
  audio: null, // { name, buffer, duration }
};

let view = 'home';
let activeFilter = 'all';
let step = 'cast';
let loadedTrackKey = null;

const currentTemplate = () => TEMPLATE_BY_ID[state.templateId] || TEMPLATES[0];

function getNames() {
  return {
    to: cleanName(state.to, 'Bestie', 22),
    from: cleanName(state.from, 'Your Secret Santa', 24),
    ps: cleanPS(state.ps),
  };
}

function getTrackKey() {
  return state.track === 'custom' && state.audio ? 'custom' : state.templateId;
}

function getDuration() {
  if (getTrackKey() === 'custom' && state.audio) return state.audio.duration;
  return DEFAULT_DURATION;
}

// ───────────────────────────── Small helpers ─────────────────────────────
function clamp(v, lo = 0, hi = 1) {
  return Math.max(lo, Math.min(hi, v));
}

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec + 1e-6));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function formatSeconds(sec) {
  const rounded = Math.round(sec * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function toast(message, isError = false) {
  const el = document.createElement('div');
  el.className = `toast${isError ? ' is-error' : ''}`;
  el.setAttribute('role', isError ? 'alert' : 'status');
  el.textContent = `${isError ? '⚠️ ' : ''}${message}`;
  toastRegion.appendChild(el);
  while (toastRegion.children.length > 3) toastRegion.firstElementChild.remove();
  setTimeout(() => {
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 240);
  }, isError ? 4400 : 2900);
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* try the legacy path below */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

// ───────────────────────────── Image loading ─────────────────────────────
const imageCache = new Map();
const loadedImages = new Map(); // cast index → HTMLImageElement
const demoImgs = new Map(); // demo id → HTMLImageElement
let castLoadToken = 0;

function loadImage(src) {
  if (!imageCache.has(src)) {
    const p = new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Could not load image'));
      img.src = src;
    });
    // Allow a retry if a single load fails.
    p.catch(() => imageCache.delete(src));
    imageCache.set(src, p);
  }
  return imageCache.get(src);
}

async function preloadDemoImages() {
  await Promise.allSettled(DEMO_CAST.map(async (d) => {
    try {
      const img = await loadImage(d.src);
      demoImgs.set(d.id, img);
    } catch {
      demoImgs.set(d.id, null);
    }
  }));
}

function demoCastImages(count) {
  return DEMO_CAST.slice(0, count).map((d) => demoImgs.get(d.id) || null);
}

function ensureCastForTemplate() {
  const need = currentTemplate().castCount;
  if (!Array.isArray(state.cast) || state.cast.length === 0) state.cast = defaultCast();
  while (state.cast.length < need) {
    const d = DEMO_CAST[state.cast.length % DEMO_CAST.length];
    state.cast.push({ src: d.src });
  }
}

async function preloadCastImages() {
  const token = ++castLoadToken;
  const t = currentTemplate();
  const jobs = [];
  for (let i = 0; i < t.castCount; i++) {
    const entry = state.cast[i];
    if (!entry || !entry.src) {
      jobs.push(Promise.resolve({ i, img: null }));
      continue;
    }
    jobs.push(loadImage(entry.src).then((img) => ({ i, img })).catch(() => ({ i, img: null })));
  }
  loadedImages.clear();
  const results = await Promise.all(jobs);
  if (token !== castLoadToken) return false;
  for (const r of results) if (r.img) loadedImages.set(r.i, r.img);
  return true;
}

function getCastImages() {
  const t = currentTemplate();
  const imgs = [];
  for (let i = 0; i < t.castCount; i++) imgs.push(loadedImages.get(i) || null);
  return imgs;
}

// ───────────────────────────── Persistence ─────────────────────────────
let saveTimer = 0;

function setSaveStatus(text, warn = false) {
  saveState.innerHTML = '<span aria-hidden="true">●</span> ';
  saveState.append(document.createTextNode(text));
  saveState.classList.toggle('is-warn', warn);
}

function persistState() {
  const payload = {
    v: 1,
    templateId: state.templateId,
    to: state.to,
    from: state.from,
    ps: state.ps,
    formatId: state.formatId,
    cast: state.cast.slice(0, 5).map((c) => ({ src: c.src })),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    setSaveStatus('Saved on this device');
  } catch {
    setSaveStatus('Not saved — storage is full', true);
  }
}

function scheduleSave() {
  setSaveStatus('Saving…');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(persistState, 350);
}

function loadState() {
  try {
    let stored = localStorage.getItem(STORAGE_KEY);
    for (const legacyKey of LEGACY_STORAGE_KEYS) {
      if (stored) break;
      stored = localStorage.getItem(legacyKey);
    }
    const raw = JSON.parse(stored || 'null');
    if (!raw || typeof raw !== 'object') return;
    if (TEMPLATE_BY_ID[raw.templateId]) state.templateId = raw.templateId;
    if (FORMATS[raw.formatId]) state.formatId = raw.formatId;
    if (typeof raw.to === 'string') state.to = raw.to.slice(0, 22);
    if (typeof raw.from === 'string') state.from = raw.from.slice(0, 24);
    if (typeof raw.ps === 'string') state.ps = raw.ps.slice(0, 72);
    if (Array.isArray(raw.cast)) {
      const cast = raw.cast
        .filter((c) => c && typeof c.src === 'string' && (c.src.startsWith('data:image/') || c.src.startsWith('./demo/')))
        .slice(0, 5)
        .map((c) => ({ src: c.src }));
      if (cast.length) state.cast = cast;
    }
  } catch {
    /* start fresh when storage is unavailable or corrupt */
  }
}

// ───────────────────────────── Navigation & menu ─────────────────────────────
function closeMenu() {
  siteNav.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open menu');
}

function setView(next) {
  view = next === 'studio' ? 'studio' : 'home';
  homeView.hidden = view !== 'home';
  studioView.hidden = view !== 'studio';
  document.body.dataset.view = view;
  document.title = view === 'studio'
    ? 'CarolCrew Studio — Make your carol video'
    : 'CarolCrew — Put your faces in classic Christmas carols';
}

function openStudio(templateId = null) {
  closeMenu();
  const valid = templateId && TEMPLATE_BY_ID[templateId] ? templateId : null;
  const target = valid ? `#studio/${valid}` : '#studio';
  if (location.hash === target) route();
  else location.hash = target;
}

function randomTemplateId(exclude = null) {
  const pool = TEMPLATES.filter((t) => t.id !== exclude);
  return pool[Math.floor(Math.random() * pool.length)].id;
}

function route() {
  const hash = location.hash || '';
  const studioMatch = hash.match(/^#studio(?:\/([A-Za-z0-9_-]+))?/);
  if (studioMatch) {
    setView('studio');
    closeMenu();
    stopHeroLoop();
    window.scrollTo(0, 0);
    const id = studioMatch[1] && TEMPLATE_BY_ID[studioMatch[1]] ? studioMatch[1] : null;
    if (id && id !== state.templateId) setTemplate(id);
    syncTrack();
    scheduleTrackWarmup();
    preloadCastImages().then((ok) => {
      if (ok) requestStagePaint(true);
    });
    requestStagePaint(true);
    return;
  }

  setView('home');
  closeMenu();
  if (player.playing) player.pause();
  startHeroLoop();
  const targetId = hash.replace(/^#/, '');
  requestAnimationFrame(() => {
    if (targetId && targetId !== 'top') {
      const el = byId(targetId);
      if (el) {
        el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
}

// ───────────────────────────── Hero preview loop ─────────────────────────────
let heroCtx = null;
let heroState = null;
let heroRaf = 0;
let heroInView = true;

if (typeof IntersectionObserver === 'function') {
  const heroVisualEl = document.querySelector('.hero-visual');
  if (heroVisualEl) {
    new IntersectionObserver((entries) => {
      heroInView = entries.some((e) => e.isIntersecting);
    }, { threshold: 0.04 }).observe(heroVisualEl);
  }
}

function buildHeroState() {
  const t = TEMPLATE_BY_ID.disco || TEMPLATES[0];
  heroState = makeFrameState({
    template: t,
    images: demoCastImages(t.castCount),
    to: 'Bestie',
    from: 'Your Secret Santa',
    ps: '',
    format: { id: 'landscape', width: 1280, height: 720 },
  });
  heroState.duration = DEFAULT_DURATION;
  heroState.preview = true;
}

function paintHero(u) {
  if (!heroCtx || !heroState) return;
  renderFrame(heroCtx, heroState, u);
}

function stopHeroLoop() {
  if (heroRaf) cancelAnimationFrame(heroRaf);
  heroRaf = 0;
}

function startHeroLoop() {
  if (view !== 'home' || !heroState || !heroCtx) return;
  if (reduceMotion) {
    paintHero(heroState.template.posterAt ?? 0.56);
    return;
  }
  if (heroRaf) return;
  const startAt = performance.now();
  let lastPaint = 0;
  const tick = (now) => {
    if (view !== 'home') {
      heroRaf = 0;
      return;
    }
    // Cap the hero loop at ~30 fps, and skip painting while the tab or hero is off-screen.
    if (!document.hidden && heroInView && now - lastPaint >= 32) {
      lastPaint = now;
      const u = (((now - startAt) / 1000) % DEFAULT_DURATION) / DEFAULT_DURATION;
      paintHero(u);
    }
    heroRaf = requestAnimationFrame(tick);
  };
  heroRaf = requestAnimationFrame(tick);
}

// ───────────────────────────── Home: template gallery ─────────────────────────────
function buildTemplateCards() {
  templateGrid.innerHTML = '';
  for (const t of TEMPLATES) {
    const article = document.createElement('article');
    article.className = 'template-card';
    article.dataset.category = t.category;
    article.dataset.template = t.id;
    article.innerHTML = `
      <div class="template-open">
        <div class="card-poster">
          <canvas width="1280" height="720" role="img" aria-label="${t.title} preview with the demo cast"></canvas>
        </div>
        <div class="card-body">
          <div class="card-pills">
            <span class="card-badge">${t.badge}</span>
            <span class="card-faces">${t.castCount} ${t.castCount === 1 ? 'face' : 'faces'}</span>
            <span class="card-duration">0:24</span>
          </div>
          <div class="card-title-row">
            <h3>${t.title}</h3>
          </div>
          <p class="card-tagline">${t.tagline}</p>
          <div class="card-meta">
            <span class="card-trend">${t.trendTag}</span>
            <span>${t.categoryLabel}</span>
            <span>${t.songSubtitle}</span>
          </div>
          <button class="card-cta" type="button" aria-label="Make ${t.title} with my faces">
            <span>Put my faces in it</span><span aria-hidden="true">→</span>
          </button>
        </div>
      </div>`;
    article.style.setProperty('--accent', t.accent);
    article.addEventListener('click', () => openStudio(t.id));
    templateGrid.appendChild(article);

    const canvas = $('canvas', article);
    const ctx = canvas.getContext('2d', { alpha: false });
    const posterState = makeFrameState({
      template: t,
      images: demoCastImages(t.castCount),
      to: 'Bestie',
      from: 'Your Secret Santa',
      ps: '',
      format: { id: 'landscape', width: 1280, height: 720 },
    });
    posterState.duration = DEFAULT_DURATION;
    posterState.preview = true;
    renderFrame(ctx, posterState, t.posterAt);
  }
}

function applyFilter(filterId) {
  activeFilter = CATEGORIES.some((c) => c.id === filterId) ? filterId : 'all';
  for (const chip of $$('.filter-chip', templateFilters)) {
    const on = chip.dataset.filter === activeFilter;
    chip.classList.toggle('is-active', on);
    chip.setAttribute('aria-pressed', String(on));
  }
  for (const card of $$('.template-card', templateGrid)) {
    card.hidden = activeFilter !== 'all' && card.dataset.category !== activeFilter;
  }
}

function buildFilters() {
  templateFilters.innerHTML = '';
  for (const cat of CATEGORIES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `filter-chip${cat.id === activeFilter ? ' is-active' : ''}`;
    btn.dataset.filter = cat.id;
    btn.setAttribute('aria-pressed', String(cat.id === activeFilter));
    btn.textContent = cat.label;
    templateFilters.appendChild(btn);
  }
}

// ───────────────────────────── Home: carol history ─────────────────────────────
const TREND_TONES = {
  festive: '#FF8FB5',
  funk: '#D7FF3F',
  piano: '#B69CFF',
  sax: '#FFB057',
  disco: '#55E6FF',
};

function renderTrends() {
  trendList.innerHTML = '';
  TREND_SIGNALS.forEach((sig, i) => {
    const mapped = TEMPLATE_BY_ID[sig.mappedTo];
    if (!mapped) return;
    const card = document.createElement('article');
    card.className = 'trend-card';
    card.style.setProperty('--tone', TREND_TONES[sig.id] || '#D7FF3F');
    card.innerHTML = `
      <div class="trend-rank" aria-hidden="true">${String(i + 1).padStart(2, '0')}</div>
      <div class="trend-card-body">
        <div class="trend-card-head">
          <h3>${sig.icon} ${sig.title}</h3>
          <span class="trend-tag">${mapped.categoryLabel}</span>
        </div>
        <p class="trend-signal"></p>
        <div class="trend-foot">
          <span class="trend-source"></span>
          <button class="trend-use" type="button" data-open-studio="${mapped.id}">Open this carol: ${mapped.title} <span aria-hidden="true">→</span></button>
        </div>
      </div>`;
    $('.trend-signal', card).textContent = sig.signal;
    $('.trend-source', card).textContent = `Source: ${sig.source}`;
    trendList.appendChild(card);
  });
}

function renderTrendSources() {
  sourceChips.innerHTML = '';
  for (const src of TREND_SOURCES) {
    const a = document.createElement('a');
    a.className = 'source-chip';
    a.href = src.url;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = `${src.label} ↗`;
    sourceChips.appendChild(a);
  }
  renderRecordingCredits();
}

function renderRecordingCredits() {
  creditList.innerHTML = '';
  for (const t of TEMPLATES) {
    const r = t.recording;
    const li = document.createElement('li');
    li.className = 'credit-item';

    const line = document.createElement('p');
    line.className = 'credit-line';
    line.append(document.createTextNode(r.attribution));
    if (r.licenseUrl) {
      const licenseLink = document.createElement('a');
      licenseLink.href = r.licenseUrl;
      licenseLink.target = '_blank';
      licenseLink.rel = 'noopener';
      licenseLink.textContent = r.licenseUrl;
      line.append(licenseLink);
    }

    const meta = document.createElement('p');
    meta.className = 'credit-meta';
    const source = document.createElement('a');
    source.href = r.sourceUrl;
    source.target = '_blank';
    source.rel = 'noopener';
    source.textContent = `Source: ${r.sourceNote} ↗`;
    meta.append(source, document.createTextNode(` · Edited for this project: ${r.editNote}`));

    li.append(line, meta);
    creditList.appendChild(li);
  }
}

// ───────────────────────────── Studio: cast panel ─────────────────────────────
function renderCast() {
  const t = currentTemplate();
  const count = t.castCount;
  castGrid.innerHTML = '';
  castGrid.dataset.count = String(count);
  for (let i = 0; i < count; i++) {
    const entry = state.cast[i] || { src: DEMO_CAST[i % DEMO_CAST.length].src };
    const slot = document.createElement('div');
    slot.className = 'cast-slot';

    const role = document.createElement('span');
    role.className = 'cast-role';
    role.textContent = t.roles[i] || `Guest ${i + 1}`;

    const photoBtn = document.createElement('button');
    photoBtn.type = 'button';
    photoBtn.className = 'cast-photo-btn';
    photoBtn.dataset.castUpload = String(i);
    photoBtn.setAttribute('aria-label', `Change photo for ${t.roles[i] || `guest ${i + 1}`}`);
    const img = document.createElement('img');
    img.src = entry.src;
    img.alt = `${t.roles[i] || 'Cast member'} face`;
    img.draggable = false;
    const overlay = document.createElement('span');
    overlay.className = 'cast-photo-overlay';
    overlay.textContent = 'Change photo';
    photoBtn.append(img, overlay);

    const actions = document.createElement('div');
    actions.className = 'cast-slot-actions';
    const upBtn = document.createElement('button');
    upBtn.type = 'button';
    upBtn.className = 'cast-mini-btn';
    upBtn.dataset.castUpload = String(i);
    upBtn.textContent = 'Upload';
    const camBtn = document.createElement('button');
    camBtn.type = 'button';
    camBtn.className = 'cast-mini-btn';
    camBtn.dataset.castCamera = String(i);
    camBtn.textContent = 'Selfie';
    actions.append(upBtn, camBtn);

    slot.append(role, photoBtn, actions);
    castGrid.appendChild(slot);
  }
  castHint.textContent = `${t.title} needs ${count === 1 ? '1 face' : `${count} faces`}. Tap a photo to swap it, try “Find faces” with one group shot, or keep the demo cast.`;
}

// ───────────────────────────── Studio: song list ─────────────────────────────
function renderSongList() {
  const t = currentTemplate();
  songList.innerHTML = '';
  for (const song of TEMPLATES) {
    const active = getTrackKey() === song.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `song-option${active ? ' is-active' : ''}`;
    btn.dataset.song = `builtin:${song.id}`;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(active));
    btn.innerHTML = `
      <span class="song-emoji" style="background:${song.accent}" aria-hidden="true">${song.emoji}</span>
      <span class="song-info"><strong></strong><small></small></span>
      <span class="song-tag">${song.categoryLabel}</span>
      <span class="song-check" aria-hidden="true">✓</span>`;
    $('strong', btn).textContent = song.title;
    $('small', btn).textContent = `${song.recording.short} · ${song.recording.license}`;
    songList.appendChild(btn);
  }

  if (state.audio) {
    const active = getTrackKey() === 'custom';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `song-option is-custom${active ? ' is-active' : ''}`;
    btn.dataset.song = 'custom';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(active));
    btn.innerHTML = `
      <span class="song-emoji" style="background:#38D6FF" aria-hidden="true">🎧</span>
      <span class="song-info"><strong></strong><small></small></span>
      <span class="song-tag">Your track</span>
      <span class="song-check" aria-hidden="true">✓</span>`;
    $('strong', btn).textContent = state.audio.name;
    $('small', btn).textContent = `Uploaded audio · ${formatSeconds(state.audio.duration)} sec`;
    songList.appendChild(btn);
  }
  // Keep the selected song visible inside the scrollable list.
  const activeEl = $('.song-option.is-active', songList);
  if (activeEl && typeof activeEl.scrollIntoView === 'function') {
    activeEl.scrollIntoView({ block: 'nearest' });
  }
  void t;
}

function updateCustomAudioBox() {
  const strong = $('.custom-audio-copy strong', customAudioBox);
  const span = $('.custom-audio-copy span', customAudioBox);
  if (state.audio) {
    strong.textContent = 'Your track is ready';
    span.textContent = `“${state.audio.name}” · ${formatSeconds(state.audio.duration)} sec · pick it in the list above`;
    btnUploadAudio.textContent = 'Replace audio';
  } else {
    strong.textContent = 'Got your own track?';
    span.textContent = 'Upload audio you have the rights to. We use 8–30 seconds.';
    btnUploadAudio.textContent = 'Upload audio';
  }
}

// ───────────────────────────── Studio: lyrics & transport labels ─────────────────────────────
let activeLyric = -1;

function buildLyricChips() {
  const t = currentTemplate();
  const names = getNames();
  const dur = getDuration();
  lyricStrip.innerHTML = '';
  activeLyric = -1;
  t.lines.forEach((line, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lyric-chip';
    btn.dataset.lyricIndex = String(i);
    btn.title = `Jump to ${fmtTime(line.at * dur)}`;
    const time = document.createElement('span');
    time.className = 'lyric-chip-time';
    time.textContent = fmtTime(line.at * dur);
    const text = document.createElement('span');
    text.className = 'lyric-chip-text';
    text.textContent = personalText(line.text, names);
    btn.append(time, text);
    lyricStrip.appendChild(btn);
  });
}

function updateLyricTexts() {
  const t = currentTemplate();
  const names = getNames();
  const chips = lyricStrip.children;
  for (let i = 0; i < chips.length; i++) {
    const line = t.lines[i];
    const textEl = $('.lyric-chip-text', chips[i]);
    if (line && textEl) textEl.textContent = personalText(line.text, names);
  }
}

function updateActiveLyric(tSec) {
  const lines = currentTemplate().lines;
  const u = clamp(tSec / getDuration(), 0, 1);
  let idx = -1;
  if (u >= lines[0].at) {
    for (let i = 0; i < lines.length; i++) if (u >= lines[i].at) idx = i;
  }
  if (idx === activeLyric) return;
  activeLyric = idx;
  const chips = lyricStrip.children;
  for (let i = 0; i < chips.length; i++) {
    const on = i === idx;
    chips[i].classList.toggle('is-active', on);
    if (on) {
      chips[i].setAttribute('aria-current', 'true');
      if (view === 'studio') {
        lyricStrip.scrollTo({
          left: Math.max(0, chips[i].offsetLeft - (lyricStrip.clientWidth - chips[i].offsetWidth) / 2),
          behavior: reduceMotion ? 'auto' : 'smooth',
        });
      }
    } else {
      chips[i].removeAttribute('aria-current');
    }
  }
}

function updateNowPlaying() {
  const t = currentTemplate();
  if (getTrackKey() === 'custom' && state.audio) {
    nowPlaying.textContent = `🎧 ${state.audio.name} · your track`;
  } else {
    nowPlaying.textContent = `${t.emoji} ${t.title} · ${t.recording.license}`;
  }
}

// ───────────────────────────── Studio: format & summary ─────────────────────────────
const FORMAT_SHAPE = {
  landscape: 'width:36px;height:21px',
  portrait: 'width:16px;height:28px',
  square: 'width:27px;height:27px',
};
const FORMAT_SHORT = {
  landscape: 'YouTube · email',
  portrait: 'TikTok · Reels',
  square: 'Feed posts',
};

function renderFormatOptions() {
  formatOptions.innerHTML = '';
  for (const fmt of Object.values(FORMATS)) {
    const active = state.formatId === fmt.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `format-option${active ? ' is-active' : ''}`;
    btn.dataset.format = fmt.id;
    btn.setAttribute('aria-pressed', String(active));
    btn.title = `${fmt.label} ${fmt.ratio} · ${fmt.hint}`;
    btn.innerHTML = `
      <span class="format-shape" style="${FORMAT_SHAPE[fmt.id] || ''}" aria-hidden="true"></span>
      <strong>${fmt.label} ${fmt.ratio}</strong>
      <small>${FORMAT_SHORT[fmt.id] || fmt.hint}</small>`;
    formatOptions.appendChild(btn);
  }
}

function applyFormatToStage() {
  const f = FORMATS[state.formatId] || FORMATS.landscape;
  stageShell.dataset.format = f.id;
  stageCanvas.width = f.width;
  stageCanvas.height = f.height;
  stageFormatTag.textContent = `${f.ratio} · ${f.width}×${f.height}`;
}

function setFormat(id) {
  if (!FORMATS[id]) return;
  state.formatId = id;
  applyFormatToStage();
  renderFormatOptions();
  updateExportSummary();
  requestStagePaint(true);
  scheduleSave();
}

function updateExportSummary() {
  const t = currentTemplate();
  const names = getNames();
  const f = FORMATS[state.formatId] || FORMATS.landscape;
  const dur = getDuration();
  const custom = getTrackKey() === 'custom' && state.audio;
  const rows = [
    ['Starring', `${t.castCount} ${t.castCount === 1 ? 'face' : 'faces'} · for ${names.to}`],
    ['Carol', t.title],
    ['Sound', custom ? `Your upload · ${state.audio.name}` : `${t.songSubtitle} · ${t.recording.license}`],
    ['MP4', `${f.ratio} · ${f.width}×${f.height} · 30 fps`],
    ['Length', `${formatSeconds(dur)} sec`],
  ];
  exportSummary.innerHTML = '';
  for (const [label, value] of rows) {
    const row = document.createElement('div');
    row.className = 'export-summary-row';
    const a = document.createElement('span');
    a.textContent = label;
    const b = document.createElement('span');
    b.textContent = value;
    row.append(a, b);
    exportSummary.appendChild(row);
  }
  updateExportFacts();
}

function updateExportFacts() {
  const t = currentTemplate();
  const names = getNames();
  const f = FORMATS[state.formatId] || FORMATS.landscape;
  const dur = getDuration();
  const custom = getTrackKey() === 'custom' && state.audio;
  exportFormatChip.textContent = f.ratio;
  exportFactCast.textContent = `${t.castCount} ${t.castCount === 1 ? 'face' : 'faces'} · ${names.to}`;
  exportFactSong.textContent = t.title;
  exportFactAudio.textContent = custom ? `Your upload · ${state.audio.name}` : `${t.recording.license} recording`;
  exportFactFormat.textContent = `${f.ratio} · ${f.width}×${f.height} · 30 fps`;
  exportFactLength.textContent = `${formatSeconds(dur)} seconds`;
}

// ───────────────────────────── Studio: steps & template switch ─────────────────────────────
const STEP_ORDER = ['cast', 'song', 'details'];

function setStep(next) {
  if (!STEP_ORDER.includes(next)) return;
  step = next;
  for (const tab of $$('.step-tab', studioView)) {
    const on = tab.dataset.step === step;
    tab.classList.toggle('is-active', on);
    tab.setAttribute('aria-selected', String(on));
    tab.classList.toggle('is-done', STEP_ORDER.indexOf(tab.dataset.step) < STEP_ORDER.indexOf(step));
    tab.tabIndex = on ? 0 : -1;
  }
  for (const panel of $$('.control-panel', studioView)) {
    panel.hidden = panel.dataset.step !== step;
  }
}

function updateFieldsFromState() {
  inputTo.value = state.to;
  inputFrom.value = state.from;
  inputPs.value = state.ps;
}

function setTemplate(id) {
  const t = TEMPLATE_BY_ID[id];
  if (!t) return;
  state.templateId = id;
  state.track = 'builtin';
  if (view === 'studio' && location.hash.startsWith('#studio')) {
    const target = `#studio/${id}`;
    if (location.hash !== target) history.replaceState(null, '', target);
  }
  ensureCastForTemplate();
  renderCast();
  renderSongList();
  updateCustomAudioBox();
  buildLyricChips();
  updateNowPlaying();
  updateExportSummary();
  preloadCastImages().then((ok) => {
    if (ok) requestStagePaint(true);
  });
  syncTrack();
  scheduleSave();
}

// ───────────────────────────── Studio: stage & playback ─────────────────────────────
let playhead = 0;
let stageRaf = 0;
let lastPaintAt = 0;
let audioToken = 0;
let audioPromise = null;
let trackWarmTimer = 0;

const player = new Player();

// Once the studio is open and idle, quietly load the other carols so switching is instant.
function scheduleTrackWarmup() {
  clearTimeout(trackWarmTimer);
  trackWarmTimer = setTimeout(() => {
    if (view !== 'studio') return;
    for (const song of TEMPLATES) {
      if (song.id === getTrackKey()) continue;
      getBuiltInTrack(song.id).catch(() => {});
    }
  }, 1400);
}

function setStageLoading(text, show = true) {
  stageStatus.hidden = !show;
  if (show && text) stageStatusText.textContent = text;
}

function paintStage(t = playhead) {
  lastPaintAt = performance.now();
  const dur = getDuration();
  const u = clamp(t / dur, 0, 1);
  const fmt = FORMATS[state.formatId] || FORMATS.landscape;
  const fs = makeFrameState({
    template: currentTemplate(),
    images: getCastImages(),
    to: state.to,
    from: state.from,
    ps: state.ps,
    format: fmt,
  });
  fs.duration = dur;
  renderFrame(stageCtx, fs, u);
}

function requestStagePaint(force = false) {
  if (view !== 'studio') return;
  if (force) {
    if (stageRaf) cancelAnimationFrame(stageRaf);
    stageRaf = 0;
    paintStage(playhead);
    return;
  }
  if (stageRaf) return;
  stageRaf = requestAnimationFrame(() => {
    stageRaf = 0;
    paintStage(playhead);
  });
}

function updateTimelineUI(t) {
  const dur = Math.max(0.1, getDuration());
  const ct = clamp(t, 0, dur);
  timeline.max = String(dur);
  timeline.value = String(ct);
  timeline.style.setProperty('--fill', `${(ct / dur) * 100}%`);
  timeCurrent.textContent = fmtTime(ct);
  timeTotal.textContent = fmtTime(dur);
}

player.onTick = (t, isPlaying) => {
  playhead = clamp(t, 0, getDuration());
  updateTimelineUI(playhead);
  updateActiveLyric(playhead);
  if (isPlaying) {
    if (performance.now() - lastPaintAt >= 28) requestStagePaint();
  } else {
    requestStagePaint(true);
  }
};

player.onState = () => {
  const playing = player.playing;
  playIcon.innerHTML = playing
    ? '<span class="pause-bars"><i></i><i></i></span>'
    : '<span class="play-tri"></span>';
  btnPlay.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
  btnPlay.title = playing ? 'Pause' : 'Play';
  btnPlay.classList.remove('is-loading');
  btnMute.classList.toggle('is-muted', player.muted);
  btnMute.setAttribute('aria-pressed', String(player.muted));
  btnMute.setAttribute('aria-label', player.muted ? 'Unmute preview' : 'Mute preview');
  btnMute.title = player.muted ? 'Unmute preview' : 'Mute preview';
  btnLoop.classList.toggle('is-active', player.loop);
  btnLoop.setAttribute('aria-pressed', String(player.loop));
  updateTimelineUI(playhead);
  updateNowPlaying();
};

function jumpTo(t) {
  const dur = getDuration();
  const target = clamp(Number.isFinite(t) ? t : 0, 0, dur);
  if (player.buffer) player.seek(target);
  playhead = target;
  updateTimelineUI(target);
  updateActiveLyric(target);
  requestStagePaint(true);
}

async function handlePlayPause() {
  if (player.playing) {
    player.pause();
    return;
  }
  if (!player.buffer) {
    if (audioPromise) {
      setStageLoading('Getting the audio ready…', true);
      try {
        await audioPromise;
      } catch {
        /* selectTrack reports its own errors */
      }
    }
    if (!player.buffer) return;
  }
  try {
    await player.play();
  } catch (err) {
    console.error(err);
    toast('Playback could not start. Tap play again.', true);
  }
}

// Load the audio for the selected track (built-in recording or the uploaded clip).
function selectTrack() {
  const myToken = ++audioToken;
  player.pause();
  player.setBuffer(null, getDuration());
  playhead = 0;
  activeLyric = -1;
  updateTimelineUI(0);
  updateActiveLyric(0);
  updateNowPlaying();
  paintStage(0);

  const key = getTrackKey();
  const t = currentTemplate();

  if (key === 'custom') {
    if (state.audio && state.audio.buffer) {
      player.setBuffer(state.audio.buffer, state.audio.duration);
      setStageLoading(null, false);
      audioPromise = Promise.resolve();
    } else {
      setStageLoading(null, false);
      audioPromise = Promise.resolve();
    }
    return audioPromise;
  }

  setStageLoading(`Loading “${t.title}”…`, true);
  audioPromise = (async () => {
    const buffer = await getBuiltInTrack(t.id);
    if (myToken !== audioToken) return;
    playhead = 0;
    player.setBuffer(buffer, DEFAULT_DURATION);
  })()
    .catch((err) => {
      if (myToken !== audioToken) return;
      console.error(err);
      loadedTrackKey = null;
      toast(`Couldn't load the audio for “${t.title}”. Tap the song again to retry.`, true);
    })
    .finally(() => {
      if (myToken === audioToken) setStageLoading(null, false);
    });
  return audioPromise;
}

function syncTrack(force = false) {
  const key = getTrackKey();
  if (!force && loadedTrackKey === key && player.buffer) {
    updateNowPlaying();
    return;
  }
  loadedTrackKey = key;
  selectTrack();
}

function selectCustomTrack() {
  if (!state.audio) return;
  if (state.track === 'custom' && loadedTrackKey === 'custom' && player.buffer) return;
  state.track = 'custom';
  renderSongList();
  updateCustomAudioBox();
  updateNowPlaying();
  updateExportSummary();
  buildLyricChips();
  syncTrack();
}

async function handleAudioFile(file) {
  if (!file) return;
  const looksAudio = file.type.startsWith('audio/') || /\.(mp3|wav|m4a|aac|ogg|oga|opus|flac|webm|aiff?)$/i.test(file.name);
  if (!looksAudio) {
    toast('Pick an audio file like MP3, WAV or M4A.', true);
    return;
  }
  if (file.size > MAX_AUDIO_BYTES) {
    toast('That audio file is over 25 MB. Try a shorter clip.', true);
    return;
  }

  const myToken = ++audioToken;
  player.pause();
  setStageLoading('Decoding your track…', true);

  try {
    const raw = await decodeAudioFile(file);
    if (myToken !== audioToken) return;
    if (raw.duration < 8) {
      setStageLoading(null, false);
      toast('That clip is shorter than 8 seconds. Pick something at least 8 seconds long.', true);
      if (!player.buffer) syncTrack(true);
      return;
    }
    const duration = Math.min(30, raw.duration);
    const prepared = await renderAudioForExport(raw, duration);
    if (myToken !== audioToken) return;

    const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').trim() || 'My track';
    state.audio = { name: baseName.slice(0, 60), buffer: prepared, duration };
    state.track = 'custom';
    loadedTrackKey = 'custom';
    player.setBuffer(prepared, duration);
    playhead = 0;
    activeLyric = -1;
    setStageLoading(null, false);
    audioPromise = Promise.resolve();
    renderSongList();
    updateCustomAudioBox();
    buildLyricChips();
    updateTimelineUI(0);
    updateActiveLyric(0);
    updateNowPlaying();
    updateExportSummary();
    requestStagePaint(true);
    setStep('song');
    const trimmed = raw.duration > 30 ? ' (trimmed to 30s)' : '';
    toast(`“${state.audio.name}” loaded · ${formatSeconds(duration)} sec${trimmed} 🎧`);
  } catch (err) {
    if (myToken !== audioToken) return;
    console.error(err);
    setStageLoading(null, false);
    toast("Couldn't decode that audio file. Try MP3, M4A or WAV.", true);
    if (!player.buffer) syncTrack(true);
  }
}

// ───────────────────────────── Cast photos: upload + cropper ─────────────────────────────
let fileTargetIndex = 0;
const cropStage = cropCanvas.parentElement;
const cropCtx = cropCanvas.getContext('2d');
const CROP_SIZE = 320;
let cropState = null;

function setCastPhoto(index, dataUrl, message) {
  state.cast[index] = { src: dataUrl };
  renderCast();
  preloadCastImages().then((ok) => {
    if (ok) requestStagePaint(true);
  });
  scheduleSave();
  toast(message);
}

function setCastPhotos(updates, message) {
  for (const [index, dataUrl] of updates) state.cast[index] = { src: dataUrl };
  renderCast();
  preloadCastImages().then((ok) => {
    if (ok) requestStagePaint(true);
  });
  scheduleSave();
  toast(message);
}

async function handleFaceFile(file, index) {
  if (!file) return;
  if (file.type && !file.type.startsWith('image/')) {
    toast('Pick a JPG, PNG or WebP photo.', true);
    return;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    toast('That photo is over 16 MB. Try a smaller one.', true);
    return;
  }
  try {
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('read failed'));
      reader.readAsDataURL(file);
    });
    const img = await new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => reject(new Error('decode failed'));
      im.src = dataUrl;
    });
    openCropDialog(img, index);
  } catch (err) {
    console.error(err);
    toast("Couldn't open that photo. Try a JPG or PNG.", true);
  }
}

function clampCropPan() {
  if (!cropState) return;
  const { img, fit, zoom } = cropState;
  const scale = fit * zoom;
  const maxX = Math.max(0, (img.naturalWidth * scale - CROP_SIZE) / 2);
  const maxY = Math.max(0, (img.naturalHeight * scale - CROP_SIZE) / 2);
  cropState.panX = clamp(cropState.panX, -maxX, maxX);
  cropState.panY = clamp(cropState.panY, -maxY, maxY);
}

function drawCrop() {
  if (!cropState) return;
  const { img, fit, zoom, panX, panY } = cropState;
  const scale = fit * zoom;
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  cropCtx.fillStyle = '#140b28';
  cropCtx.fillRect(0, 0, CROP_SIZE, CROP_SIZE);
  cropCtx.imageSmoothingEnabled = true;
  cropCtx.imageSmoothingQuality = 'high';
  cropCtx.drawImage(img, CROP_SIZE / 2 + panX - w / 2, CROP_SIZE / 2 + panY - h / 2, w, h);
}

function setCropZoom(value) {
  if (!cropState) return;
  cropState.zoom = clamp(value, 1, 3);
  cropZoom.value = String(cropState.zoom);
  cropZoomValue.textContent = `${cropState.zoom.toFixed(1)}×`;
  clampCropPan();
  drawCrop();
}

function openCropDialog(img, index) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) {
    toast('That image looks empty. Try another photo.', true);
    return;
  }
  cropState = {
    img, index,
    fit: Math.max(CROP_SIZE / iw, CROP_SIZE / ih),
    zoom: 1, panX: 0, panY: 0,
    dragging: false, pointerId: null,
    startX: 0, startY: 0, startPanX: 0, startPanY: 0,
  };
  cropZoom.value = '1';
  cropZoomValue.textContent = '1.0×';
  drawCrop();
  if (typeof cropDialog.showModal === 'function') cropDialog.showModal();
  else cropDialog.setAttribute('open', '');
}

function cancelCrop() {
  cropState = null;
  if (cropDialog.open) cropDialog.close();
  else cropDialog.removeAttribute('open');
}

function applyCrop() {
  if (!cropState) return;
  const { img, fit, zoom, panX, panY, index } = cropState;
  const scale = fit * zoom;
  const sw = CROP_SIZE / scale;
  const sh = CROP_SIZE / scale;
  const sx = img.naturalWidth / 2 - panX / scale - sw / 2;
  const sy = img.naturalHeight / 2 - panY / scale - sh / 2;
  const out = document.createElement('canvas');
  out.width = 512;
  out.height = 512;
  const c = out.getContext('2d');
  c.fillStyle = '#2a1a48';
  c.fillRect(0, 0, 512, 512);
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  c.drawImage(img, sx, sy, sw, sh, 0, 0, 512, 512);
  const dataUrl = out.toDataURL('image/jpeg', 0.87);
  cropState = null;
  if (cropDialog.open) cropDialog.close();
  setCastPhoto(index, dataUrl, 'Face swapped in ✨');
}

function bindCropDialog() {
  cropZoom.addEventListener('input', () => setCropZoom(parseFloat(cropZoom.value)));
  cropCancel.addEventListener('click', cancelCrop);
  cropApply.addEventListener('click', applyCrop);
  cropDialog.addEventListener('close', () => {
    cropState = null;
  });

  cropCanvas.addEventListener('keydown', (e) => {
    if (!cropState) return;
    const step = e.shiftKey ? 24 : 10;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    cropState.panX += move[0];
    cropState.panY += move[1];
    clampCropPan();
    drawCrop();
  });

  cropStage.addEventListener('pointerdown', (e) => {
    if (!cropState) return;
    e.preventDefault();
    cropState.dragging = true;
    cropState.pointerId = e.pointerId;
    cropState.startX = e.clientX;
    cropState.startY = e.clientY;
    cropState.startPanX = cropState.panX;
    cropState.startPanY = cropState.panY;
    try {
      cropStage.setPointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
  });
  cropStage.addEventListener('pointermove', (e) => {
    if (!cropState || !cropState.dragging || e.pointerId !== cropState.pointerId) return;
    const rect = cropStage.getBoundingClientRect();
    const k = CROP_SIZE / Math.max(1, rect.width);
    cropState.panX = cropState.startPanX + (e.clientX - cropState.startX) * k;
    cropState.panY = cropState.startPanY + (e.clientY - cropState.startY) * k;
    clampCropPan();
    drawCrop();
  });
  const endDrag = (e) => {
    if (!cropState || e.pointerId !== cropState.pointerId) return;
    cropState.dragging = false;
    cropState.pointerId = null;
    try {
      cropStage.releasePointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
  };
  cropStage.addEventListener('pointerup', endDrag);
  cropStage.addEventListener('pointercancel', endDrag);
  cropStage.addEventListener('wheel', (e) => {
    if (!cropState) return;
    e.preventDefault();
    setCropZoom(cropState.zoom + (e.deltaY < 0 ? 0.08 : -0.08));
  }, { passive: false });
}

// ───────────────────────────── Cast photos: group face finder ─────────────────────────────
const FACES_CANVAS_MAX = 720;
let groupPhotoToken = 0;
let groupPhotoState = null;

function decodeImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      const img = new Image();
      img.onload = () => resolve({ dataUrl, img });
      img.onerror = () => reject(new Error('decode failed'));
      img.src = dataUrl;
    };
    reader.onerror = () => reject(new Error('read failed'));
    reader.readAsDataURL(file);
  });
}

function pathRoundRect(g, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  g.beginPath();
  g.moveTo(x + rad, y);
  g.arcTo(x + w, y, x + w, y + h, rad);
  g.arcTo(x + w, y + h, x, y + h, rad);
  g.arcTo(x, y + h, x, y, rad);
  g.arcTo(x, y, x + w, y, rad);
  g.closePath();
}

function drawFacesCanvas() {
  const st = groupPhotoState;
  if (!st) return;
  const g = facesCanvas.getContext('2d');
  const CW = st.canvasW;
  const CH = st.canvasH;
  g.clearRect(0, 0, CW, CH);
  g.fillStyle = '#140b28';
  g.fillRect(0, 0, CW, CH);
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.drawImage(st.img, 0, 0, CW, CH);
  if (!st.faces.length) return;
  const sx = CW / st.iw;
  const sy = CH / st.ih;
  g.textBaseline = 'middle';
  st.faces.forEach((f, i) => {
    const bx = f.x * sx;
    const by = f.y * sy;
    const bw = f.w * sx;
    const bh = f.h * sy;
    const roleIdxs = [];
    st.assignments.forEach((a, r) => { if (a === i) roleIdxs.push(r); });
    const assigned = roleIdxs.length > 0;
    const activeHit = roleIdxs.includes(st.activeRole);
    const pad = Math.max(4, Math.min(8, bw * 0.03));
    const rad = Math.max(10, Math.min(20, bh * 0.12));
    pathRoundRect(g, bx - pad, by - pad, bw + pad * 2, bh + pad * 2, rad);
    if (assigned) {
      g.fillStyle = activeHit ? 'rgba(183,255,60,0.15)' : 'rgba(255,79,163,0.12)';
      g.fill();
    }
    g.lineWidth = activeHit ? 6 : 4;
    g.strokeStyle = activeHit ? '#B7FF3C' : assigned ? '#FF4FA3' : '#FFF6E9';
    g.stroke();

    // Number badge in the top-left corner of the face box.
    const br = Math.max(13, Math.min(19, Math.min(bw, bh) * 0.115));
    const nx = Math.min(CW - br - 3, Math.max(br + 3, bx - pad + br + 3));
    const ny = Math.min(CH - br - 3, Math.max(br + 3, by - pad + br + 3));
    g.beginPath();
    g.arc(nx, ny, br, 0, Math.PI * 2);
    g.fillStyle = activeHit ? '#B7FF3C' : assigned ? '#FF4FA3' : '#0E081C';
    g.fill();
    if (!activeHit && !assigned) {
      g.lineWidth = 2.5;
      g.strokeStyle = 'rgba(255,246,233,0.75)';
      g.stroke();
    }
    g.fillStyle = activeHit || assigned ? '#0E081C' : '#FFF6E9';
    g.font = `800 ${Math.round(br * 1.15)}px system-ui, sans-serif`;
    g.textAlign = 'center';
    g.fillText(String(i + 1), nx, ny + 1);
  });
}

function renderFacesRoles() {
  const st = groupPhotoState;
  if (!st) return;
  const t = currentTemplate();
  facesRoles.innerHTML = '';
  st.assignments.forEach((_, i) => {
    const row = document.createElement('div');
    row.className = 'faces-role';
    row.dataset.faceRole = String(i);
    row.title = 'Click to pick a face from the photo for this role';

    const preview = document.createElement('span');
    preview.className = 'faces-role-preview';
    const pimg = document.createElement('img');
    pimg.alt = '';
    pimg.draggable = false;
    preview.appendChild(pimg);

    const info = document.createElement('span');
    info.className = 'faces-role-info';
    const name = document.createElement('strong');
    name.textContent = t.roles[i] || `Guest ${i + 1}`;
    const status = document.createElement('span');
    status.className = 'faces-role-status';
    info.append(name, status);

    const sel = document.createElement('select');
    sel.className = 'faces-role-select';
    sel.setAttribute('aria-label', `Face for ${t.roles[i] || `guest ${i + 1}`}`);
    const keep = document.createElement('option');
    keep.value = '';
    keep.textContent = 'Keep current';
    sel.appendChild(keep);
    st.faces.forEach((__, k) => {
      const opt = document.createElement('option');
      opt.value = String(k);
      opt.textContent = `Face ${k + 1}`;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', () => {
      assignFace(i, sel.value === '' ? null : Number(sel.value), false);
    });

    row.addEventListener('click', (e) => {
      if (e.target.closest('select')) return;
      setActiveRole(i);
    });
    row.addEventListener('focusin', () => setActiveRole(i));
    row.append(preview, info, sel);
    facesRoles.appendChild(row);
  });
  updateFacesUI();
}

function updateFacesUI() {
  const st = groupPhotoState;
  if (!st) return;
  const t = currentTemplate();
  $$('.faces-role', facesRoles).forEach((row, i) => {
    const a = st.assignments[i];
    row.classList.toggle('is-active', i === st.activeRole);
    row.classList.toggle('is-assigned', a != null);
    const img = $('.faces-role-preview img', row);
    const src = a != null && st.crops[a] ? st.crops[a] : (state.cast[i]?.src || DEMO_CAST[i % DEMO_CAST.length].src);
    if (img.getAttribute('src') !== src) img.src = src;
    $('.faces-role-status', row).textContent = a != null ? `Face ${a + 1} will play this role` : 'Keeps the current photo';
    const sel = $('select', row);
    sel.value = a != null ? String(a) : '';
    sel.disabled = st.loading || !st.faces.length;
  });
  facesNowRole.textContent = t.roles[st.activeRole] || `Guest ${st.activeRole + 1}`;
  facesNow.hidden = st.loading || !st.faces.length;
  const picked = st.assignments.filter((a) => a != null).length;
  facesApply.disabled = st.loading || picked === 0;
  facesApply.innerHTML = `Put ${picked === 0 ? 'faces' : picked === 1 ? 'this face' : `${picked} faces`} in the video <span aria-hidden="true">✓</span>`;
  facesCanvas.style.cursor = st.loading || !st.faces.length ? 'default' : 'pointer';
  if (st.loading) {
    facesPhotoHint.textContent = 'Your photo stays on this device.';
  } else if (st.error) {
    facesPhotoHint.textContent = 'Tap “Crop by hand” to frame a face yourself.';
  } else if (!st.faces.length) {
    facesPhotoHint.textContent = 'No faces found. Try “Choose another photo” or crop one face by hand.';
  } else {
    facesPhotoHint.textContent = 'Tap a face to give it to the highlighted role — or use the menus.';
  }
}

function setActiveRole(role) {
  const st = groupPhotoState;
  if (!st || role < 0 || role >= st.assignments.length) return;
  if (st.activeRole === role) return;
  st.activeRole = role;
  updateFacesUI();
  drawFacesCanvas();
}

function assignFace(role, faceIndex, advance) {
  const st = groupPhotoState;
  if (!st) return;
  const count = st.assignments.length;
  if (role < 0 || role >= count) return;
  st.assignments[role] = faceIndex;
  if (advance) st.activeRole = (role + 1) % count;
  updateFacesUI();
  drawFacesCanvas();
}

function showFacesDialog() {
  if (typeof facesDialog.showModal === 'function') {
    if (!facesDialog.open) facesDialog.showModal();
  } else {
    facesDialog.setAttribute('open', '');
  }
}

function closeFacesDialog() {
  groupPhotoToken++;
  groupPhotoState = null;
  if (facesDialog.open) facesDialog.close();
  else facesDialog.removeAttribute('open');
}

async function handleGroupFile(file) {
  if (!file) return;
  if (file.type && !file.type.startsWith('image/')) {
    toast('Pick a JPG, PNG or WebP photo.', true);
    return;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    toast('That photo is over 16 MB. Try a smaller one.', true);
    return;
  }
  const token = ++groupPhotoToken;
  let decoded;
  try {
    decoded = await decodeImageFile(file);
  } catch (err) {
    console.error(err);
    toast("Couldn't open that photo. Try a JPG or PNG.", true);
    return;
  }
  if (token !== groupPhotoToken) return;
  const { img, dataUrl } = decoded;
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) {
    toast('That image looks empty. Try another photo.', true);
    return;
  }
  const scale = Math.min(1, FACES_CANVAS_MAX / Math.max(iw, ih));
  const canvasW = Math.max(1, Math.round(iw * scale));
  const canvasH = Math.max(1, Math.round(ih * scale));
  const rolesCount = currentTemplate().castCount;
  groupPhotoState = {
    img, dataUrl, iw, ih, canvasW, canvasH,
    faces: [], crops: [],
    assignments: Array(rolesCount).fill(null),
    activeRole: 0,
    loading: true, error: false,
  };
  facesCanvas.width = canvasW;
  facesCanvas.height = canvasH;
  facesLoading.hidden = false;
  facesLoadingText.textContent = 'Finding faces… first run loads a small model';
  facesLead.classList.remove('is-error');
  facesLead.textContent = 'Looking for faces… the first run loads the face-finder model (about 4 MB).';
  facesApply.disabled = true;
  renderFacesRoles();
  drawFacesCanvas();
  showFacesDialog();

  try {
    const faces = await detectFaces(img);
    if (token !== groupPhotoToken || !groupPhotoState) return;
    const st = groupPhotoState;
    st.loading = false;
    st.faces = faces;
    st.crops = faces.map((f) => makeFaceCrop(img, f, 512, 0.9));
    const autoCount = Math.min(faces.length, rolesCount);
    for (let i = 0; i < autoCount; i++) st.assignments[i] = i;
    const firstEmpty = st.assignments.findIndex((a) => a === null);
    st.activeRole = firstEmpty >= 0 ? firstEmpty : 0;
    facesLoading.hidden = true;
    if (faces.length === 0) {
      facesLead.textContent = 'No faces found in that photo. Try a clearer group shot — or crop one face by hand.';
    } else if (faces.length > rolesCount) {
      facesLead.textContent = `Found ${faces.length} faces. Pick ${rolesCount} for this carol — tap a face or use the menus to swap who goes where.`;
    } else {
      facesLead.textContent = `Found ${faces.length} ${faces.length === 1 ? 'face' : 'faces'} and auto-zoomed ${faces.length === 1 ? 'it' : 'them'} to fit. Tap a face or use the menus to swap who goes where.`;
    }
    renderFacesRoles();
    drawFacesCanvas();
  } catch (err) {
    console.warn('Face detection unavailable', err);
    if (token !== groupPhotoToken || !groupPhotoState) return;
    const st = groupPhotoState;
    st.loading = false;
    st.error = true;
    facesLoading.hidden = true;
    facesLead.classList.add('is-error');
    facesLead.textContent = "Automatic face finding couldn't start here. You can still crop a face from this photo by hand.";
    renderFacesRoles();
    drawFacesCanvas();
  }
}

function applyGroupFaces() {
  const st = groupPhotoState;
  if (!st || st.loading) return;
  const updates = [];
  st.assignments.forEach((faceIdx, role) => {
    if (faceIdx != null && st.crops[faceIdx]) updates.push([role, st.crops[faceIdx]]);
  });
  if (!updates.length) return;
  closeFacesDialog();
  setCastPhotos(
    updates,
    updates.length === 1 ? 'Face swapped in from the group photo ✨' : `${updates.length} faces swapped in from the group photo ✨`,
  );
}

function manualGroupCrop() {
  const st = groupPhotoState;
  if (!st) return;
  const img = st.img;
  const role = st.activeRole || 0;
  closeFacesDialog();
  openCropDialog(img, role);
}

function bindFacesDialog() {
  facesCancel.addEventListener('click', closeFacesDialog);
  facesApply.addEventListener('click', applyGroupFaces);
  facesManual.addEventListener('click', manualGroupCrop);
  facesRepick.addEventListener('click', () => {
    groupFileInput.value = '';
    groupFileInput.click();
  });
  facesDialog.addEventListener('close', () => {
    groupPhotoToken++;
    groupPhotoState = null;
  });
  facesCanvas.addEventListener('click', (e) => {
    const st = groupPhotoState;
    if (!st || st.loading || !st.faces.length) return;
    const rect = facesCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (e.clientX - rect.left) * (st.canvasW / rect.width);
    const y = (e.clientY - rect.top) * (st.canvasH / rect.height);
    const sx = st.canvasW / st.iw;
    const sy = st.canvasH / st.ih;
    let hit = -1;
    let bestArea = Infinity;
    st.faces.forEach((f, i) => {
      const bx = f.x * sx;
      const by = f.y * sy;
      const bw = f.w * sx;
      const bh = f.h * sy;
      const pad = 6;
      if (x >= bx - pad && x <= bx + bw + pad && y >= by - pad && y <= by + bh + pad) {
        if (bw * bh < bestArea) {
          bestArea = bw * bh;
          hit = i;
        }
      }
    });
    if (hit >= 0) assignFace(st.activeRole, hit, true);
  });
}

// ───────────────────────────── Cast photos: selfie camera ─────────────────────────────
const cameraState = { stream: null, targetIndex: 0 };
let cameraToken = 0;

function stopCameraStream() {
  if (cameraState.stream) {
    for (const track of cameraState.stream.getTracks()) {
      try {
        track.stop();
      } catch {
        /* noop */
      }
    }
    cameraState.stream = null;
  }
  try {
    cameraVideo.pause();
  } catch {
    /* noop */
  }
  cameraVideo.srcObject = null;
  cameraSnap.disabled = true;
}

function closeCamera() {
  cameraToken++;
  stopCameraStream();
  if (cameraDialog.open) cameraDialog.close();
  else cameraDialog.removeAttribute('open');
}

async function openCamera(index) {
  cameraState.targetIndex = index;
  if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
    toast('Camera is not available in this browser. Upload a photo instead.', true);
    return;
  }
  const t = currentTemplate();
  cameraLead.textContent = `Center ${t.roles[index] || 'your face'} in the circle. Good light helps!`;
  cameraSnap.disabled = true;
  if (typeof cameraDialog.showModal === 'function') cameraDialog.showModal();
  else cameraDialog.setAttribute('open', '');

  const myToken = ++cameraToken;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 1280 } },
      audio: false,
    });
    if (myToken !== cameraToken || !cameraDialog.open) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    cameraState.stream = stream;
    cameraVideo.srcObject = stream;
    cameraVideo.muted = true;
    cameraVideo.playsInline = true;
    try {
      await cameraVideo.play();
    } catch {
      /* autoplay may still settle; the snap button stays disabled until frames arrive */
    }
    if (myToken === cameraToken && cameraState.stream === stream) {
      cameraSnap.disabled = !(cameraVideo.videoWidth > 0);
    }
  } catch (err) {
    if (myToken !== cameraToken) return;
    console.warn('Camera unavailable', err);
    closeCamera();
    const insecure = !window.isSecureContext;
    toast(
      insecure
        ? 'Camera needs HTTPS. Open the published site (or upload a photo instead).'
        : 'Camera unavailable here. Check the browser permission, or upload a photo instead.',
      true,
    );
  }
}

function snapCamera() {
  if (!cameraState.stream || !cameraVideo.videoWidth || !cameraVideo.videoHeight) return;
  const vw = cameraVideo.videoWidth;
  const vh = cameraVideo.videoHeight;
  const s = Math.min(vw, vh);
  const sx = (vw - s) / 2;
  const sy = (vh - s) / 2;
  const out = document.createElement('canvas');
  out.width = 512;
  out.height = 512;
  const c = out.getContext('2d');
  // Mirror so the saved selfie matches the mirrored preview.
  c.translate(512, 0);
  c.scale(-1, 1);
  c.drawImage(cameraVideo, sx, sy, s, s, 0, 0, 512, 512);
  const dataUrl = out.toDataURL('image/jpeg', 0.87);
  const index = cameraState.targetIndex;
  closeCamera();
  setCastPhoto(index, dataUrl, 'Selfie secured 📸');
}

function bindCameraDialog() {
  cameraCancel.addEventListener('click', closeCamera);
  cameraSnap.addEventListener('click', snapCamera);
  cameraDialog.addEventListener('close', () => {
    cameraToken++;
    stopCameraStream();
  });
  cameraVideo.addEventListener('loadeddata', () => {
    if (cameraDialog.open && cameraState.stream && cameraVideo.videoWidth > 0) cameraSnap.disabled = false;
  });
}

// ───────────────────────────── Export: setup, render, share ─────────────────────────────
let exporting = false;
let exportAbort = null;
let lastExport = null;

function showExportStep(name) {
  for (const el of $$('[data-export-step]', exportDialog)) {
    el.hidden = el.dataset.exportStep !== name;
  }
}

function updateExportProgress(percent, text) {
  const p = clamp(percent, 0, 100);
  exportProgressFill.style.width = `${p}%`;
  exportProgressBar.setAttribute('aria-valuenow', String(Math.round(p)));
  if (text) exportProgressText.textContent = text;
}

function renderExportPoster() {
  const f = FORMATS[state.formatId] || FORMATS.landscape;
  const dur = getDuration();
  const t = currentTemplate();
  if (exportPosterCanvas.width !== f.width) exportPosterCanvas.width = f.width;
  if (exportPosterCanvas.height !== f.height) exportPosterCanvas.height = f.height;
  const ctx = exportPosterCanvas.getContext('2d', { alpha: false });
  const fs = makeFrameState({
    template: t,
    images: getCastImages(),
    to: state.to,
    from: state.from,
    ps: state.ps,
    format: f,
  });
  fs.duration = dur;
  renderFrame(ctx, fs, t.posterAt ?? 0.56);
}

function closeExportDialog() {
  if (exporting) return;
  try {
    exportVideo.pause();
  } catch {
    /* noop */
  }
  if (exportDialog.open) exportDialog.close();
  else exportDialog.removeAttribute('open');
}

async function openExportDialog() {
  updateExportFacts();
  renderExportPoster();
  const support = getExportSupport();
  showExportStep('setup');
  updateExportProgress(0, 'Warming up the encoder…');
  exportClose.disabled = false;
  exportSupportNote.classList.remove('is-error');
  exportSupportNote.textContent = 'Checking the MP4 encoders in this browser…';
  btnStartExport.disabled = true;
  btnStartExport.innerHTML = '<span class="btn-export-icon" aria-hidden="true">⬇</span> Export MP4';
  if (typeof exportDialog.showModal === 'function') {
    if (!exportDialog.open) exportDialog.showModal();
  } else {
    exportDialog.setAttribute('open', '');
  }
  renderExportPoster();

  if (!support.supported) {
    exportSupportNote.classList.add('is-error');
    exportSupportNote.textContent = "This browser can't encode video or audio directly, so MP4 export is unavailable here. Everything else works — open this site in a current Chrome, Edge or Safari to export.";
    btnStartExport.textContent = 'Export unavailable in this browser';
    return;
  }

  const audioPick = await getAudioExportMode();
  if (!audioPick) {
    exportSupportNote.classList.add('is-error');
    exportSupportNote.textContent = "This browser has no working video/audio encoder for MP4, so export is unavailable here. Everything else works — open this site in a current Chrome, Edge or Safari to export.";
    btnStartExport.textContent = 'Export unavailable in this browser';
    return;
  }
  if (!exportDialog.open) return;
  if (audioPick.muxerCodec === 'opus') {
    exportSupportNote.textContent = '✓ MP4 export works in this browser — H.264 video + Opus audio at 30 fps. This browser has no AAC encoder, so use Chrome, Edge or Safari if you need an AAC track. Tap Export MP4 and keep this tab open while it renders.';
  } else {
    exportSupportNote.textContent = '✓ MP4 export works in this browser — H.264 video + AAC audio at 30 fps. Tap Export MP4 and keep this tab open while it renders (usually 10–40 seconds).';
  }
  btnStartExport.disabled = false;
}

function buildCaption() {
  const t = currentTemplate();
  const names = getNames();
  let caption = t.shareCaption.replaceAll('{to}', names.to).replaceAll('{from}', names.from);
  if (names.ps) caption += `\n\nP.S. ${names.ps}`;
  return caption;
}

function updateShareLinks(caption) {
  const t = currentTemplate();
  const names = getNames();
  shareSms.href = `sms:?&body=${encodeURIComponent(caption)}`;
  shareEmail.href = `mailto:?subject=${encodeURIComponent(`${names.to}'s ${t.title} video 🎬`)}&body=${encodeURIComponent(caption)}`;
  shareWhatsapp.href = `https://wa.me/?text=${encodeURIComponent(caption)}`;
}

function finishExport(result, frameState, fmt, duration) {
  if (lastExport && lastExport.url) URL.revokeObjectURL(lastExport.url);
  const url = URL.createObjectURL(result.blob);
  const t = currentTemplate();
  const names = getNames();
  const filename = exportFilename({ template: t, to: names.to });
  lastExport = { blob: result.blob, url, filename, bytes: result.blob.size };
  exportVideo.src = url;
  exportVideo.load();
  exportSizeLabel.textContent = formatBytes(result.blob.size);
  const audioNote = result.audioCodec === 'opus' ? ' Audio uses Opus because this browser has no AAC encoder.' : '';
  exportDoneCopy.textContent = `“${t.title}” is ready — ${fmt.ratio} · ${formatSeconds(duration)} sec · ${formatBytes(result.blob.size)}. Send it to ${names.to}.${audioNote}`;
  updateShareLinks(buildCaption());
  showExportStep('done');
}

async function startExport() {
  if (exporting) return;
  const support = getExportSupport();
  if (!support.supported) return;

  exporting = true;
  exportAbort = new AbortController();
  const signal = exportAbort.signal;
  exportClose.disabled = true;
  btnCancelExport.disabled = false;
  btnCancelExport.textContent = 'Cancel export';
  showExportStep('progress');
  updateExportProgress(0, 'Mixing the audio track…');

  try {
    player.pause();
    const fmt = FORMATS[state.formatId] || FORMATS.landscape;
    const duration = getDuration();
    const t = currentTemplate();

    await ensureFonts().catch(() => {});
    await preloadCastImages();
    if (signal.aborted) throw new DOMException('Export cancelled', 'AbortError');

    let audioBuffer;
    if (getTrackKey() === 'custom' && state.audio) {
      audioBuffer = state.audio.buffer;
    } else {
      updateExportProgress(2, 'Loading the audio track…');
      audioBuffer = await getBuiltInTrack(t.id);
    }
    if (!audioBuffer) throw new Error('Audio is not ready yet. Wait a second and try the export again.');
    if (signal.aborted) throw new DOMException('Export cancelled', 'AbortError');

    const frameState = makeFrameState({
      template: t,
      images: getCastImages(),
      to: state.to,
      from: state.from,
      ps: state.ps,
      format: fmt,
    });
    frameState.duration = duration;

    const result = await exportMP4({
      state: frameState,
      audioBuffer,
      fps: 30,
      signal,
      onProgress: (info) => {
        if (!exporting) return;
        if (info.phase === 'render') {
          updateExportProgress(info.percent ?? 0, `Rendering frame ${info.frame} of ${info.total}…`);
        } else if (info.phase === 'flush') {
          updateExportProgress(info.percent ?? 90, 'Finishing the video stream…');
        } else if (info.phase === 'mux') {
          updateExportProgress(info.percent ?? 97, 'Packing your MP4…');
        } else if (info.phase === 'done') {
          updateExportProgress(100, 'All done!');
        }
      },
    });
    if (signal.aborted) throw new DOMException('Export cancelled', 'AbortError');
    updateExportProgress(100, 'All done!');
    finishExport(result, frameState, fmt, duration);
  } catch (err) {
    const aborted = (err && err.name === 'AbortError') || signal.aborted;
    if (aborted) {
      toast('Export cancelled.');
    } else {
      console.error('Export failed', err);
      toast(err && err.message ? err.message : 'Export failed unexpectedly. Try again.', true);
    }
    showExportStep('setup');
  } finally {
    exporting = false;
    exportAbort = null;
    exportClose.disabled = false;
    btnCancelExport.disabled = false;
    btnCancelExport.textContent = 'Cancel export';
  }
}

function downloadExport() {
  if (!lastExport) return;
  const a = document.createElement('a');
  a.href = lastExport.url;
  a.download = lastExport.filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

async function shareExport() {
  if (!lastExport) return;
  const t = currentTemplate();
  const caption = buildCaption();
  try {
    const file = new File([lastExport.blob], lastExport.filename, { type: 'video/mp4' });
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: `${t.title} — CarolCrew`, text: caption });
      return;
    }
  } catch (err) {
    if (err && err.name === 'AbortError') return;
    console.warn('Native share unavailable, falling back to download', err);
  }
  downloadExport();
  const copied = await copyText(caption);
  toast(
    copied
      ? 'MP4 downloading + caption copied. Attach it in your favorite app 📲'
      : 'MP4 downloading. Attach it in your favorite app 📲',
  );
}

async function handleCopyCaption() {
  const caption = buildCaption();
  const ok = await copyText(caption);
  if (ok) toast('Caption copied — paste it with your video 📋');
  else window.prompt('Copy your caption:', caption);
}

function bindExportDialog() {
  btnOpenExport.addEventListener('click', openExportDialog);
  btnStartExport.addEventListener('click', startExport);
  btnCancelExport.addEventListener('click', () => {
    if (exporting && exportAbort) {
      btnCancelExport.disabled = true;
      exportProgressText.textContent = 'Cancelling…';
      exportAbort.abort();
    }
  });
  exportDialog.addEventListener('cancel', (e) => {
    if (exporting) e.preventDefault();
  });
  exportDialog.addEventListener('close', () => {
    try {
      exportVideo.pause();
    } catch {
      /* noop */
    }
  });
  exportDialog.addEventListener('click', (e) => {
    if (e.target === exportDialog) closeExportDialog();
  });
  btnDownloadExport.addEventListener('click', () => {
    if (!lastExport) return;
    downloadExport();
    toast('Download started — check your downloads ⬇');
  });
  btnShareExport.addEventListener('click', shareExport);
  btnCopyCaption.addEventListener('click', handleCopyCaption);
  btnExportAgain.addEventListener('click', () => {
    closeExportDialog();
    setStep('song');
    toast('Pick your next carol for another masterpiece 🎬');
  });
}

// ───────────────────────────── Cast helpers & reset ─────────────────────────────
function useDemoCast() {
  state.cast = defaultCast();
  renderCast();
  preloadCastImages().then((ok) => {
    if (ok) requestStagePaint(true);
  });
  scheduleSave();
  toast('Demo cast is back ✨');
}

function resetStudio() {
  cancelCrop();
  closeFacesDialog();
  closeCamera();
  closeExportDialog();
  if (lastExport && lastExport.url) URL.revokeObjectURL(lastExport.url);
  lastExport = null;
  try {
    exportVideo.pause();
  } catch {
    /* noop */
  }
  exportVideo.removeAttribute('src');
  try {
    exportVideo.load();
  } catch {
    /* noop */
  }
  exportSizeLabel.textContent = '';

  audioToken++;
  player.stop();
  player.setBuffer(null, DEFAULT_DURATION);
  loadedTrackKey = null;
  audioPromise = null;
  playhead = 0;
  activeLyric = -1;

  state.templateId = 'disco';
  if (location.hash.startsWith('#studio')) history.replaceState(null, '', '#studio/disco');
  state.to = '';
  state.from = '';
  state.ps = '';
  state.formatId = 'landscape';
  state.track = 'builtin';
  state.audio = null;
  state.cast = defaultCast();
  ensureCastForTemplate();

  applyFormatToStage();
  renderFormatOptions();
  updateFieldsFromState();
  renderCast();
  renderSongList();
  updateCustomAudioBox();
  buildLyricChips();
  updateNowPlaying();
  updateExportSummary();
  setStep('cast');
  setStageLoading(null, false);
  updateTimelineUI(0);
  preloadCastImages().then((ok) => {
    if (ok) requestStagePaint(true);
  });
  syncTrack(true);
  persistState();
  toast('Studio reset — fresh start ✨');
}

// ───────────────────────────── Event bindings ─────────────────────────────
function bindEvents() {
  menuToggle.addEventListener('click', () => {
    const open = !siteNav.classList.contains('is-open');
    siteNav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });

  document.addEventListener('click', (e) => {
    // Mobile menu: close on outside clicks and link clicks.
    if (siteNav.classList.contains('is-open')) {
      if (!e.target.closest('#site-header') || e.target.closest('a')) closeMenu();
    }

    const opener = e.target.closest('[data-open-studio]');
    if (opener) {
      e.preventDefault();
      const id = opener.getAttribute('data-open-studio');
      openStudio(id && TEMPLATE_BY_ID[id] ? id : null);
      return;
    }

    const closer = e.target.closest('[data-close-dialog]');
    if (closer) {
      const id = closer.getAttribute('data-close-dialog');
      if (id === 'crop-dialog') cancelCrop();
      else if (id === 'faces-dialog') closeFacesDialog();
      else if (id === 'camera-dialog') closeCamera();
      else if (id === 'export-dialog') closeExportDialog();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && siteNav.classList.contains('is-open')) closeMenu();
  });

  // Home: filters, template cards, surprise buttons.
  templateFilters.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-filter]');
    if (chip) applyFilter(chip.dataset.filter);
  });
  byId('btn-surprise-home').addEventListener('click', () => openStudio(randomTemplateId(state.templateId)));
  byId('studio-shuffle').addEventListener('click', () => openStudio(randomTemplateId(state.templateId)));
  byId('studio-back').addEventListener('click', () => {
    location.hash = '#top';
  });

  // Studio: step tabs and next buttons.
  for (const tab of $$('.step-tab', studioView)) {
    tab.addEventListener('click', () => setStep(tab.dataset.step));
    tab.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      const tabs = $$('.step-tab', studioView);
      const index = tabs.indexOf(tab);
      const next =
        e.key === 'Home'
          ? 0
          : e.key === 'End'
            ? tabs.length - 1
            : (index + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      e.preventDefault();
      tabs[next].focus();
      setStep(tabs[next].dataset.step);
    });
  }
  studioView.addEventListener('click', (e) => {
    const nextBtn = e.target.closest('.js-next');
    if (nextBtn) setStep(nextBtn.dataset.next);
  });

  // Cast.
  btnDemoCast.addEventListener('click', useDemoCast);
  castGrid.addEventListener('click', (e) => {
    const camBtn = e.target.closest('[data-cast-camera]');
    if (camBtn) {
      openCamera(Number(camBtn.dataset.castCamera) || 0);
      return;
    }
    const upBtn = e.target.closest('[data-cast-upload]');
    if (upBtn) {
      fileTargetIndex = Number(upBtn.dataset.castUpload) || 0;
      faceFileInput.value = '';
      faceFileInput.click();
    }
  });
  faceFileInput.addEventListener('change', () => {
    const file = faceFileInput.files && faceFileInput.files[0];
    faceFileInput.value = '';
    if (file) handleFaceFile(file, fileTargetIndex);
  });
  btnGroupPhoto.addEventListener('click', () => {
    groupFileInput.value = '';
    groupFileInput.click();
  });
  groupFileInput.addEventListener('change', () => {
    const file = groupFileInput.files && groupFileInput.files[0];
    groupFileInput.value = '';
    if (file) handleGroupFile(file);
  });

  // Audio upload.
  btnUploadAudio.addEventListener('click', () => {
    audioFileInput.value = '';
    audioFileInput.click();
  });
  audioFileInput.addEventListener('change', () => {
    const file = audioFileInput.files && audioFileInput.files[0];
    audioFileInput.value = '';
    if (file) handleAudioFile(file);
  });

  // Song list.
  songList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-song]');
    if (!btn) return;
    const value = btn.dataset.song;
    if (value === 'custom') {
      selectCustomTrack();
      return;
    }
    if (value.startsWith('builtin:')) {
      const id = value.slice('builtin:'.length);
      if (TEMPLATE_BY_ID[id]) setTemplate(id);
    }
  });

  // Details fields.
  const bindNameInput = (input, key, max) => {
    input.addEventListener('input', () => {
      state[key] = input.value.slice(0, max);
      updateLyricTexts();
      updateExportSummary();
      requestStagePaint();
      scheduleSave();
    });
  };
  bindNameInput(inputTo, 'to', 22);
  bindNameInput(inputFrom, 'from', 24);
  bindNameInput(inputPs, 'ps', 72);

  // Format.
  formatOptions.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-format]');
    if (btn) setFormat(btn.dataset.format);
  });

  btnReset.addEventListener('click', resetStudio);

  // Transport.
  btnPlay.addEventListener('click', handlePlayPause);
  stageCanvas.addEventListener('click', handlePlayPause);
  btnRestart.addEventListener('click', () => {
    jumpTo(0);
    if (player.playing) {
      player.pause();
      player.play(0);
    }
  });
  btnMute.addEventListener('click', () => player.setMuted(!player.muted));
  btnLoop.addEventListener('click', () => {
    player.loop = !player.loop;
    player.onState?.();
  });
  timeline.addEventListener('input', () => jumpTo(parseFloat(timeline.value)));

  lyricStrip.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-lyric-index]');
    if (!chip) return;
    const line = currentTemplate().lines[Number(chip.dataset.lyricIndex)];
    if (line) jumpTo(line.at * getDuration() + 0.002);
  });

  // Dialog backdrops.
  facesDialog.addEventListener('click', (e) => {
    if (e.target === facesDialog) closeFacesDialog();
  });
  cropDialog.addEventListener('click', (e) => {
    if (e.target === cropDialog) cancelCrop();
  });
  cameraDialog.addEventListener('click', (e) => {
    if (e.target === cameraDialog) closeCamera();
  });
}

// ───────────────────────────── Boot ─────────────────────────────
async function init() {
  loadState();
  ensureCastForTemplate();
  heroCtx = heroCanvas.getContext('2d', { alpha: false });

  buildFilters();
  renderTrends();
  renderTrendSources();
  renderFormatOptions();
  renderCast();
  renderSongList();
  updateCustomAudioBox();
  buildLyricChips();
  updateFieldsFromState();
  applyFormatToStage();
  updateExportSummary();
  setStep('cast');
  updateTimelineUI(0);

  bindEvents();
  bindCropDialog();
  bindFacesDialog();
  bindCameraDialog();
  bindExportDialog();

  window.addEventListener('hashchange', route);
  window.addEventListener('pagehide', () => {
    clearTimeout(saveTimer);
    persistState();
  });

  route();
  updateShareLinks(buildCaption());

  await Promise.allSettled([ensureFonts(), preloadDemoImages(), preloadCastImages()]);
  buildTemplateCards();
  applyFilter('all');
  buildHeroState();
  if (view === 'home') startHeroLoop();
  else paintHero(heroState.template.posterAt ?? 0.56);
  requestStagePaint(true);
}

init();
