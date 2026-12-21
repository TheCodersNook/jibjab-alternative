// In-browser MP4 export: Canvas 2D → WebCodecs (H.264 + AAC) → MP4 muxer.
// No server, no upload, no watermark. Works in current Chrome, Edge and Safari.
import { Muxer, ArrayBufferTarget } from 'mp4-muxer';
import { renderFrame } from '../render/engine.js';

const SAMPLE_RATE = 48000;
const AUDIO_CHUNK = 1024;

export function getExportSupport() {
  const hasVideo = typeof window !== 'undefined' && 'VideoEncoder' in window && 'VideoFrame' in window;
  const hasAudio = typeof window !== 'undefined' && 'AudioEncoder' in window && 'AudioData' in window;
  return { supported: hasVideo && hasAudio, hasVideo, hasAudio };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function waitForQueue(encoder, limit) {
  if (encoder.encodeQueueSize <= limit) return Promise.resolve();
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      encoder.removeEventListener('dequeue', onDequeue);
      resolve();
    };
    const onDequeue = () => {
      if (encoder.encodeQueueSize <= limit) finish();
    };
    encoder.addEventListener('dequeue', onDequeue);
    setTimeout(finish, 60);
  });
}

async function pickVideoConfig(width, height, fps) {
  // Flat cartoon art compresses well: ~2.3 Mbps at 720p keeps a 24 s clip around 7 MB for easy sharing.
  const bitrate = Math.round(Math.max(1_800_000, Math.min(4_200_000, width * height * fps * 0.085)));
  const codecs = ['avc1.420028', 'avc1.4d0028', 'avc1.640028', 'avc1.42001f', 'avc1.4d401f'];
  for (const codec of codecs) {
    const config = { codec, width, height, bitrate, framerate: fps, avc: { format: 'avc' } };
    try {
      const result = await VideoEncoder.isConfigSupported(config);
      if (result && result.supported) return { ...config, ...(result.config || {}), avc: { format: 'avc' } };
    } catch {
      /* try the next codec */
    }
  }
  return null;
}

// AAC is the most compatible audio track for MP4, so try it first. Some Chromium builds
// (for example Linux without proprietary codecs) report AAC as supported but fail on the
// first real encode, so probe with one tiny frame and fall back to Opus-in-MP4 if needed.
const AUDIO_CANDIDATES = [
  { muxerCodec: 'aac', probe: { codec: 'mp4a.40.2', sampleRate: SAMPLE_RATE, numberOfChannels: 2, bitrate: 160000 } },
  { muxerCodec: 'opus', probe: { codec: 'opus', sampleRate: SAMPLE_RATE, numberOfChannels: 2, bitrate: 128000 } },
];
const PROBE_AUDIO = new Float32Array(AUDIO_CHUNK * 2);

async function probeAudioConfig(config) {
  if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') return null;
  let supported = null;
  try {
    supported = await AudioEncoder.isConfigSupported(config);
  } catch {
    return null;
  }
  if (!supported || !supported.supported) return null;
  const finalConfig = { ...config, ...(supported.config || {}) };
  return new Promise((resolve) => {
    let settled = false;
    let enc = null;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      try {
        if (enc && enc.state !== 'closed') enc.close();
      } catch {
        /* noop */
      }
      resolve(ok ? finalConfig : null);
    };
    try {
      enc = new AudioEncoder({ output: () => {}, error: () => finish(false) });
      enc.configure(finalConfig);
      const frame = new AudioData({
        format: 'f32-planar',
        sampleRate: SAMPLE_RATE,
        numberOfFrames: AUDIO_CHUNK,
        numberOfChannels: 2,
        timestamp: 0,
        data: PROBE_AUDIO,
      });
      enc.encode(frame);
      frame.close();
      enc.flush().then(() => finish(true)).catch(() => finish(false));
    } catch {
      finish(false);
    }
  });
}

let audioPickPromise = null;

// Cached result: { muxerCodec: 'aac' | 'opus', config } or null when no audio encoder works.
export function getAudioExportMode() {
  if (!audioPickPromise) {
    audioPickPromise = (async () => {
      for (const candidate of AUDIO_CANDIDATES) {
        const config = await probeAudioConfig(candidate.probe);
        if (config) return { muxerCodec: candidate.muxerCodec, config };
      }
      return null;
    })().catch(() => null);
  }
  return audioPickPromise;
}

export async function exportMP4({ state, audioBuffer, fps = 30, onProgress = () => {}, signal = null }) {
  const support = getExportSupport();
  if (!support.supported) {
    const err = new Error('This browser cannot encode MP4 directly. Open the site in a current version of Chrome, Edge or Safari.');
    err.code = 'UNSUPPORTED';
    throw err;
  }
  const { W, H, duration } = state;
  if (!audioBuffer) throw new Error('No audio is ready for export.');

  const videoConfig = await pickVideoConfig(W, H, fps);
  if (!videoConfig) {
    const err = new Error('H.264 video encoding is not available in this browser. Try Chrome, Edge or Safari.');
    err.code = 'UNSUPPORTED_VIDEO';
    throw err;
  }
  const audioPick = await getAudioExportMode();
  if (!audioPick) {
    const err = new Error('No working audio encoder (AAC or Opus) was found in this browser. Try Chrome, Edge or Safari.');
    err.code = 'UNSUPPORTED_AUDIO';
    throw err;
  }

  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: { codec: 'avc', width: W, height: H, frameRate: fps },
    audio: { codec: audioPick.muxerCodec, numberOfChannels: 2, sampleRate: SAMPLE_RATE },
    fastStart: 'in-memory',
    firstTimestampBehavior: 'offset',
  });

  let encoderError = null;
  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (e) => {
      encoderError = e || new Error('Video encoder failed');
    },
  });
  const audioEncoder = new AudioEncoder({
    output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
    error: (e) => {
      encoderError = e || new Error('Audio encoder failed');
    },
  });
  videoEncoder.configure(videoConfig);
  audioEncoder.configure(audioPick.config);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Copy audio to planar chunks (stereo, 48 kHz, exactly `duration` long).
  const totalSamples = Math.ceil(duration * SAMPLE_RATE);
  const leftSrc = audioBuffer.getChannelData(0);
  const rightSrc = audioBuffer.numberOfChannels > 1 ? audioBuffer.getChannelData(1) : leftSrc;
  const totalAudioChunks = Math.ceil(totalSamples / AUDIO_CHUNK);
  let audioChunkIndex = 0;

  const feedAudio = async (untilChunk) => {
    while (audioChunkIndex < Math.min(untilChunk, totalAudioChunks)) {
      const start = audioChunkIndex * AUDIO_CHUNK;
      const planar = new Float32Array(AUDIO_CHUNK * 2);
      const left = planar.subarray(0, AUDIO_CHUNK);
      const right = planar.subarray(AUDIO_CHUNK);
      const count = Math.min(AUDIO_CHUNK, Math.max(0, totalSamples - start));
      if (count > 0) {
        left.set(leftSrc.subarray(start, start + count));
        right.set(rightSrc.subarray(start, start + count));
      }
      const data = new AudioData({
        format: 'f32-planar',
        sampleRate: SAMPLE_RATE,
        numberOfFrames: AUDIO_CHUNK,
        numberOfChannels: 2,
        timestamp: Math.round((start / SAMPLE_RATE) * 1e6),
        data: planar,
      });
      audioEncoder.encode(data);
      data.close();
      audioChunkIndex++;
      if (audioEncoder.encodeQueueSize > 24) await waitForQueue(audioEncoder, 8);
      if (encoderError) throw encoderError;
    }
  };

  const frames = Math.ceil(duration * fps);
  const frameDurationUs = Math.round(1e6 / fps);
  let lastYield = performance.now();

  try {
    // Warm up fonts/painters with a first frame.
    renderFrame(ctx, state, 0);
    await feedAudio(Math.ceil(1.0 * SAMPLE_RATE / AUDIO_CHUNK));

    for (let i = 0; i < frames; i++) {
      if (signal?.aborted) throw new DOMException('Export cancelled', 'AbortError');
      if (encoderError) throw encoderError;

      const t = i / fps;
      renderFrame(ctx, state, Math.min(1, t / duration));

      const frame = new VideoFrame(canvas, {
        timestamp: Math.round((i * 1e6) / fps),
        duration: frameDurationUs,
      });
      videoEncoder.encode(frame, { keyFrame: i % (fps * 2) === 0 });
      frame.close();

      // Keep the audio track roughly in step with the video.
      const feedTo = Math.ceil(((i + 1) / fps) * SAMPLE_RATE / AUDIO_CHUNK) + 1;
      await feedAudio(feedTo);

      if (videoEncoder.encodeQueueSize > 5) await waitForQueue(videoEncoder, 3);

      const now = performance.now();
      if (now - lastYield > 40) {
        onProgress({ phase: 'render', frame: i + 1, total: frames, percent: ((i + 1) / frames) * 88 });
        await sleep(0);
        lastYield = now;
      }
    }

    await feedAudio(totalAudioChunks);
    onProgress({ phase: 'flush', percent: 91 });
    await videoEncoder.flush();
    await audioEncoder.flush();
    if (encoderError) throw encoderError;

    onProgress({ phase: 'mux', percent: 97 });
    muxer.finalize();
    const buffer = target.buffer;
    const blob = new Blob([buffer], { type: 'video/mp4' });
    onProgress({ phase: 'done', percent: 100 });
    return { blob, width: W, height: H, duration, fps, frames, bytes: blob.size, audioCodec: audioPick.muxerCodec };
  } finally {
    try {
      if (videoEncoder.state !== 'closed') videoEncoder.close();
    } catch {
      /* noop */
    }
    try {
      if (audioEncoder.state !== 'closed') audioEncoder.close();
    } catch {
      /* noop */
    }
  }
}

export function slugify(str) {
  return String(str)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'video';
}

export function exportFilename(state) {
  const stamp = new Date().toISOString().slice(0, 10);
  return `jibjab-alt_${slugify(state.template.title)}_${slugify(state.to)}_${stamp}.mp4`;
}
