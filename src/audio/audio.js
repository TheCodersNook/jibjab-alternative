// Playback, custom audio decoding, and audio preparation for export.
import { getBuiltInSong, SONG_DURATION } from './songs.js';

let sharedCtx = null;

export function getAudioContext() {
  if (!sharedCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    try {
      sharedCtx = new AC({ sampleRate: 48000, latencyHint: 'interactive' });
    } catch {
      sharedCtx = new AC();
    }
  }
  return sharedCtx;
}

export async function decodeAudioFile(file) {
  const data = await file.arrayBuffer();
  const ctx = getAudioContext();
  const buffer = await new Promise((resolve, reject) => {
    const p = ctx.decodeAudioData(data.slice(0), resolve, reject);
    if (p && typeof p.then === 'function') p.then(resolve).catch(reject);
  });
  if (!buffer || !buffer.length) throw new Error('empty audio');
  return buffer;
}

export async function renderAudioForExport(buffer, duration) {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const sr = 48000;
  const offline = new OAC(2, Math.ceil(duration * sr), sr);
  const src = offline.createBufferSource();
  src.buffer = buffer;
  const g = offline.createGain();
  const fadeOut = Math.min(0.7, duration * 0.15);
  g.gain.setValueAtTime(0.0001, 0);
  g.gain.linearRampToValueAtTime(1, 0.04);
  g.gain.setValueAtTime(1, Math.max(0.05, duration - fadeOut));
  g.gain.linearRampToValueAtTime(0.0001, duration);
  src.connect(g);
  g.connect(offline.destination);
  src.start(0);
  src.stop(duration);
  return offline.startRendering();
}

// Returns a 48 kHz stereo buffer trimmed/padded to exactly `duration` (unless it already is).
export async function getTrackAudio(track) {
  if (!track) throw new Error('No track selected');
  if (track.type === 'custom') {
    if (!track.buffer) throw new Error('Uploaded audio is still loading');
    const prepared = await renderAudioForExport(track.buffer, track.duration);
    return { buffer: prepared, duration: track.duration };
  }
  const raw = await getBuiltInSong(track.id);
  if (raw.sampleRate === 48000 && raw.numberOfChannels === 2 && raw.length === Math.ceil(SONG_DURATION * 48000)) {
    return { buffer: raw, duration: SONG_DURATION };
  }
  const prepared = await renderAudioForExport(raw, SONG_DURATION);
  return { buffer: prepared, duration: SONG_DURATION };
}

// Lightweight audio player with pause, seek, loop, and mute.
export class Player {
  constructor() {
    this.ac = null;
    this.source = null;
    this.gain = null;
    this.buffer = null;
    this.duration = 24;
    this.offset = 0;
    this.startedAt = 0;
    this.startedOffset = 0;
    this.playing = false;
    this.muted = false;
    this.loop = false;
    this.onTick = null;
    this.onState = null;
    this._raf = 0;
    this._token = 0;
  }

  ensureContext() {
    if (!this.ac) this.ac = getAudioContext();
    return this.ac;
  }

  setBuffer(buffer, duration) {
    this.stop();
    this.buffer = buffer;
    this.duration = duration;
    this.offset = 0;
    this.onState?.();
  }

  getTime() {
    if (!this.playing || !this.ac) return this.offset;
    const t = this.startedOffset + (this.ac.currentTime - this.startedAt);
    return Math.max(0, Math.min(this.duration, t));
  }

  _detach() {
    if (this.source) {
      this.source.onended = null;
      try {
        this.source.stop();
      } catch {
        /* already stopped */
      }
      try {
        this.source.disconnect();
      } catch {
        /* noop */
      }
      this.source = null;
    }
    if (this.gain) {
      try {
        this.gain.disconnect();
      } catch {
        /* noop */
      }
      this.gain = null;
    }
  }

  async play(from = null) {
    if (!this.buffer) return;
    const ac = this.ensureContext();
    if (ac.state === 'suspended') {
      try {
        await ac.resume();
      } catch {
        /* resume may need a gesture; the caller is a gesture */
      }
    }
    const token = ++this._token;
    if (this.playing) {
      this.offset = this.getTime();
      cancelAnimationFrame(this._raf);
      this._detach();
      this.playing = false;
    }
    let start = from == null ? this.offset : from;
    if (!Number.isFinite(start) || start >= this.duration - 0.03) start = 0;
    start = Math.max(0, Math.min(this.duration - 0.01, start));

    const src = ac.createBufferSource();
    src.buffer = this.buffer;
    const gain = ac.createGain();
    gain.gain.value = this.muted ? 0 : 1;
    src.connect(gain);
    gain.connect(ac.destination);
    this.source = src;
    this.gain = gain;
    this.startedOffset = start;
    this.offset = start;
    this.startedAt = ac.currentTime;
    let naturalEnd = true;
    src.onended = () => {
      if (!naturalEnd || token !== this._token) return;
      this.playing = false;
      this.source = null;
      this.offset = this.duration;
      cancelAnimationFrame(this._raf);
      if (this.loop) {
        this.play(0);
      } else {
        this.onTick?.(this.duration, false);
        this.onState?.();
      }
    };
    // Mark synthetic stops so onended does not look like a natural end.
    this._markStop = () => {
      naturalEnd = false;
    };
    src.start(0, start);
    this.playing = true;
    const tickFn = () => {
      if (!this.playing || token !== this._token) return;
      const t = this.getTime();
      this.onTick?.(t, true);
      if (t >= this.duration - 0.01) return;
      this._raf = requestAnimationFrame(tickFn);
    };
    this._raf = requestAnimationFrame(tickFn);
    this.onState?.();
  }

  pause() {
    if (!this.playing) return;
    this.offset = this.getTime();
    this._token++;
    this._markStop?.();
    cancelAnimationFrame(this._raf);
    this._detach();
    this.playing = false;
    this.onTick?.(this.offset, false);
    this.onState?.();
  }

  stop() {
    this._token++;
    this._markStop?.();
    cancelAnimationFrame(this._raf);
    this._detach();
    this.playing = false;
    this.offset = 0;
  }

  toggle() {
    if (this.playing) this.pause();
    else this.play();
  }

  seek(t) {
    const target = Math.max(0, Math.min(this.duration, t));
    if (this.playing) {
      this.pause();
      this.offset = target;
      this.play(target);
    } else {
      this.offset = target;
      this.onTick?.(target, false);
    }
  }

  setMuted(muted) {
    this.muted = !!muted;
    if (this.gain && this.ac) {
      this.gain.gain.setTargetAtTime(this.muted ? 0 : 1, this.ac.currentTime, 0.015);
    }
    this.onState?.();
  }
}
