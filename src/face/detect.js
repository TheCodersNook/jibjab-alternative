// Local face detection for group photos. Everything runs in the browser:
// MediaPipe Tasks Vision (Apache-2.0) + BlazeFace models served from /mediapipe/.

const ASSET_DIR = 'mediapipe/';
const MODELS = [
  'blaze_face_short_range.tflite',
  'blaze_face_full_range.tflite',
];
const WORK_MAX = 1280;

let detectorsPromise = null;

function assetBase() {
  return new URL(ASSET_DIR, document.baseURI).href;
}

async function loadDetectors() {
  const tasks = await import('@mediapipe/tasks-vision');
  const base = assetBase();
  const fileset = await tasks.FilesetResolver.forVisionTasks(base);
  const options = (model) => ({
    baseOptions: { modelAssetPath: base + model, delegate: 'CPU' },
    runningMode: 'IMAGE',
    minDetectionConfidence: 0.45,
    minSuppressionThreshold: 0.3,
  });
  const detectors = [];
  for (const model of MODELS) {
    try {
      detectors.push(await tasks.FaceDetector.createFromOptions(fileset, options(model)));
    } catch (err) {
      console.warn(`Face detector "${model}" failed to start`, err);
    }
  }
  if (!detectors.length) throw new Error('Face detector could not start');
  return detectors;
}

function getDetectors() {
  if (!detectorsPromise) {
    detectorsPromise = loadDetectors().catch((err) => {
      detectorsPromise = null;
      throw err;
    });
  }
  return detectorsPromise;
}

function iou(a, b) {
  const x1 = Math.max(a.x, b.x);
  const y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + a.w, b.x + b.w);
  const y2 = Math.min(a.y + a.h, b.y + b.h);
  const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  const union = a.w * a.h + b.w * b.h - inter;
  return union > 0 ? inter / union : 0;
}

const cx = (f) => f.x + f.w / 2;
const cy = (f) => f.y + f.h / 2;

// Left-to-right within loose rows, top rows first.
function sortReadingOrder(faces) {
  if (faces.length < 2) return faces;
  const heights = faces.map((f) => f.h).sort((a, b) => a - b);
  const median = heights[Math.floor(heights.length / 2)];
  const rowTol = median * 0.6;
  const sorted = faces.slice().sort((a, b) => cy(a) - cy(b));
  const rows = [];
  for (const f of sorted) {
    const row = rows.find((r) => Math.abs(cy(f) - r.y) <= rowTol);
    if (row) {
      row.items.push(f);
      row.y = row.items.reduce((s, it) => s + cy(it), 0) / row.items.length;
    } else {
      rows.push({ y: cy(f), items: [f] });
    }
  }
  rows.sort((a, b) => a.y - b.y);
  return rows.flatMap((r) => r.items.sort((a, b) => cx(a) - cx(b)));
}

/**
 * Find faces in one photo. Returns boxes in original image pixels:
 * [{ x, y, w, h, score, kp: [{x,y}] }], ordered left-to-right / top-to-bottom.
 */
export async function detectFaces(img) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) throw new Error('Image has no size');

  const scale = Math.min(1, WORK_MAX / Math.max(iw, ih));
  const work = document.createElement('canvas');
  work.width = Math.max(1, Math.round(iw * scale));
  work.height = Math.max(1, Math.round(ih * scale));
  const wctx = work.getContext('2d');
  wctx.imageSmoothingEnabled = true;
  wctx.imageSmoothingQuality = 'high';
  wctx.drawImage(img, 0, 0, work.width, work.height);

  const detectors = await getDetectors();
  const candidates = [];
  for (const detector of detectors) {
    let result;
    try {
      result = detector.detect(work);
    } catch (err) {
      console.warn('Face detection pass failed', err);
      continue;
    }
    for (const d of result?.detections || []) {
      const b = d.boundingBox;
      if (!b || !(b.width > 0) || !(b.height > 0)) continue;
      const box = {
        x: b.originX / work.width,
        y: b.originY / work.height,
        w: b.width / work.width,
        h: b.height / work.height,
        score: d.categories?.[0]?.score ?? 0,
        kp: (d.keypoints || []).map((k) => ({ x: k.x, y: k.y })),
      };
      // Ignore tiny background faces and low-confidence noise.
      if (box.w < 0.035 || box.h < 0.045 || box.score < 0.3) continue;
      // Keep the box inside the frame.
      box.x = Math.max(0, Math.min(1 - box.w, box.x));
      box.y = Math.max(0, Math.min(1 - box.h, box.y));
      candidates.push(box);
    }
  }

  // Merge overlapping detections from the two models, keeping the confident one.
  candidates.sort((a, b) => b.score * Math.sqrt(b.w * b.h) - a.score * Math.sqrt(a.w * a.h));
  const kept = [];
  for (const c of candidates) {
    if (!kept.some((k) => iou(k, c) > 0.35)) kept.push(c);
  }

  return sortReadingOrder(kept).map((f) => ({
    x: f.x * iw,
    y: f.y * ih,
    w: f.w * iw,
    h: f.h * ih,
    score: f.score,
    kp: f.kp,
  }));
}

/**
 * Square source rectangle that centres on the face with a little headroom.
 * The square is clamped so it never reaches outside the photo.
 */
export function faceCropRect(face, imgW, imgH, margin = 1.42) {
  const side = Math.max(8, Math.min(Math.max(face.w, face.h) * margin, imgW, imgH));
  let centerX = face.x + face.w / 2;
  let centerY = face.y + face.h / 2;
  // Nudge the crop using the eye and mouth keypoints when available so the
  // eyes sit just above centre like a good avatar crop.
  const kp = face.kp;
  if (Array.isArray(kp) && kp.length >= 4) {
    const ex = (kp[0].x + kp[1].x) / 2;
    const ey = (kp[0].y + kp[1].y) / 2;
    const mx = kp[3].x;
    const my = kp[3].y;
    if ([ex, ey, mx, my].every(Number.isFinite)) {
      const px = ((ex + mx) / 2) * imgW;
      const py = ((ey + my) / 2 + (my - ey) * 0.12) * imgH;
      if (Math.abs(px - centerX) < face.w * 0.35 && Math.abs(py - centerY) < face.h * 0.35) {
        centerX = px;
        centerY = py;
      }
    }
  }
  const half = side / 2;
  const sx = imgW <= side ? 0 : Math.max(0, Math.min(imgW - side, centerX - half));
  const sy = imgH <= side ? 0 : Math.max(0, Math.min(imgH - side, centerY - half));
  return { sx, sy, side };
}

/** Crop one detected face into a 512×512 JPEG data URL for the cast slots. */
export function makeFaceCrop(img, face, size = 512, quality = 0.9) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const { sx, sy, side } = faceCropRect(face, iw, ih);
  const out = document.createElement('canvas');
  out.width = size;
  out.height = size;
  const c = out.getContext('2d');
  c.fillStyle = '#2a1a48';
  c.fillRect(0, 0, size, size);
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  c.drawImage(img, sx, sy, side, side, 0, 0, size, size);
  return out.toDataURL('image/jpeg', quality);
}
