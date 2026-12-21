// Built-in songs: 24-second MP3 clips cut from public-domain and Creative Commons
// recordings load instantly; if a file is missing or cannot be decoded we fall back
// to the live Web Audio synth.
import { getBuiltInSong, SONG_DURATION } from './songs.js';
import { getAudioContext } from './audio.js';

const SAMPLE_RATE = 48000;
const cache = new Map();

// Copy a decoded song into a clean 48 kHz stereo buffer with the exact song length.
function fitBuffer(raw) {
  const length = Math.ceil(SONG_DURATION * SAMPLE_RATE);
  if (raw.sampleRate !== SAMPLE_RATE || raw.numberOfChannels < 1 || raw.length < length - 128) return null;
  const ctx = getAudioContext();
  const out = ctx.createBuffer(2, length, SAMPLE_RATE);
  const left = out.getChannelData(0);
  const right = out.getChannelData(1);
  const srcL = raw.getChannelData(0);
  const srcR = raw.numberOfChannels > 1 ? raw.getChannelData(1) : srcL;
  const n = Math.min(length, raw.length);
  left.set(srcL.subarray(0, n));
  right.set(srcR.subarray(0, n));
  return out;
}

export function getBuiltInTrack(id) {
  if (!id) return Promise.reject(new Error('Unknown song'));
  if (cache.has(id)) return cache.get(id);
  const p = (async () => {
    try {
      const url = new URL(`./audio/${id}.mp3`, document.baseURI);
      const res = await fetch(url, { cache: 'force-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.arrayBuffer();
      const ctx = getAudioContext();
      const raw = await ctx.decodeAudioData(data);
      const fitted = fitBuffer(raw);
      if (!fitted) throw new Error(`unexpected audio format (${raw.sampleRate} Hz, ${raw.numberOfChannels} ch)`);
      return fitted;
    } catch (err) {
      console.warn(`[audio] Falling back to live synthesis for "${id}"`, err);
      return getBuiltInSong(id);
    }
  })();
  cache.set(id, p);
  p.catch(() => cache.delete(id));
  return p;
}
