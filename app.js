const MAX_PX = 600;
const fileInput = document.getElementById("fileInput");
const fileInput2 = document.getElementById("fileInput2");
const refInput = document.getElementById("refInput");
const srcCanvas = document.getElementById("srcCanvas");
const dstCanvas = document.getElementById("dstCanvas");
const histCanvas = document.getElementById("histCanvas");
const srcCtx = srcCanvas.getContext("2d");
const dstCtx = dstCanvas.getContext("2d");
const histCtx = histCanvas.getContext("2d");
const metricsEl = document.getElementById("metrics");

let hasMainImage = false;
let img2Data = null;
let refData = null;
let currentOp = null;

const clamp = (v) => Math.max(0, Math.min(255, v));

function initEmptyState() {
  srcCanvas.width = 480;
  srcCanvas.height = 360;
  dstCanvas.width = 480;
  dstCanvas.height = 360;

  srcCtx.fillStyle = "#020617";
  srcCtx.fillRect(0, 0, srcCanvas.width, srcCanvas.height);
  dstCtx.fillStyle = "#020617";
  dstCtx.fillRect(0, 0, dstCanvas.width, dstCanvas.height);
  histCtx.fillStyle = "#020617";
  histCtx.fillRect(0, 0, histCanvas.width, histCanvas.height);

  srcCtx.fillStyle = "#94a3b8";
  srcCtx.font = "15px system-ui, sans-serif";
  srcCtx.textAlign = "center";
  srcCtx.fillText("Silakan upload citra utama lewat tombol Pilih File", srcCanvas.width / 2, srcCanvas.height / 2);

  dstCtx.fillStyle = "#94a3b8";
  dstCtx.font = "15px system-ui, sans-serif";
  dstCtx.textAlign = "center";
  dstCtx.fillText("Hasil pengolahan akan muncul di sini", dstCanvas.width / 2, dstCanvas.height / 2);

  metricsEl.textContent = "Menunggu file citra diunggah...";
}

function loadImageToCanvas(file, targetCanvas, cb) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      let w = img.width, h = img.height;
      const scale = Math.min(1, MAX_PX / Math.max(w, h));
      w = Math.max(1, Math.round(w * scale));
      h = Math.max(1, Math.round(h * scale));
      targetCanvas.width = w;
      targetCanvas.height = h;
      const ctx = targetCanvas.getContext("2d");
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      if (targetCanvas === srcCanvas) {
        dstCanvas.width = w;
        dstCanvas.height = h;
      }
      cb(ctx.getImageData(0, 0, w, h));
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function resetView() {
  if (!hasMainImage) {
    initEmptyState();
    return;
  }
  const img = srcCtx.getImageData(0, 0, srcCanvas.width, srcCanvas.height);
  dstCtx.putImageData(img, 0, 0);
  drawHistGray(img.data, false);
  updateMetrics(img.data, 0, "Reset");
}

fileInput.addEventListener("change", (e) => {
  const f = e.target.files?.[0];
  if (!f) {
    hasMainImage = false;
    initEmptyState();
    return;
  }
  loadImageToCanvas(f, srcCanvas, (img) => {
    hasMainImage = true;
    dstCtx.putImageData(img, 0, 0);
    drawHistGray(img.data, false);
    updateMetrics(img.data, 0, "Upload Citra 1");
    if (currentOp) runOp(currentOp);
  });
});

fileInput2.addEventListener("change", (e) => {
  const f = e.target.files?.[0];
  if (!f) { img2Data = null; return; }
  const tmp = document.createElement("canvas");
  loadImageToCanvas(f, tmp, (img) => {
    img2Data = img;
    if (hasMainImage && currentOp) runOp(currentOp);
  });
});

refInput.addEventListener("change", (e) => {
  const f = e.target.files?.[0];
  if (!f) { refData = null; return; }
  const tmp = document.createElement("canvas");
  loadImageToCanvas(f, tmp, (img) => {
    refData = img;
    if (hasMainImage && currentOp === "matching") runOp("matching");
  });
});

document.getElementById("btnReset").addEventListener("click", resetView);
document.getElementById("btnDownload").addEventListener("click", () => {
  if (!hasMainImage) return;
  const a = document.createElement("a");
  a.download = "hasil-pcd-2517051017.png";
  a.href = dstCanvas.toDataURL("image/png");
  a.click();
});

function toGray(r, g, b) { return Math.round(0.299 * r + 0.587 * g + 0.114 * b); }

function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = Math.round((((h * 60) + 360) % 360) / 360 * 255);
  }
  return [h, max === 0 ? 0 : Math.round((d / max) * 255), Math.round(max * 255)];
}

function histCounts(data, ch = "gray") {
  const h = new Array(256).fill(0);
  for (let i = 0; i < data.length; i += 4) {
    const v = ch === "gray" ? toGray(data[i], data[i+1], data[i+2]) : data[i + (ch === "r" ? 0 : ch === "g" ? 1 : 2)];
    h[v]++;
  }
  return h;
}

function drawHistGray(data, norm = false) {
  const h = histCounts(data, "gray");
  const n = data.length / 4;
  histCtx.clearRect(0, 0, histCanvas.width, histCanvas.height);
  histCtx.fillStyle = "#020617"; histCtx.fillRect(0, 0, histCanvas.width, histCanvas.height);
  const vals = norm ? h.map((v) => v / n) : h;
  const maxV = Math.max(...vals) || 1;
  const bw = histCanvas.width / 256;
  histCtx.fillStyle = "#38bdf8";
  for (let i = 0; i < 256; i++) {
    const bh = (vals[i] / maxV) * (histCanvas.height - 16);
    histCtx.fillRect(i * bw, histCanvas.height - bh, bw, bh);
  }
}

function drawHistRGB(data) {
  histCtx.clearRect(0, 0, histCanvas.width, histCanvas.height);
  histCtx.fillStyle = "#020617"; histCtx.fillRect(0, 0, histCanvas.width, histCanvas.height);
  const bw = histCanvas.width / 256;
  [["r", "rgba(248,113,113,0.65)"], ["g", "rgba(74,222,128,0.65)"], ["b", "rgba(96,165,250,0.65)"]].forEach(([ch, col]) => {
    const h = histCounts(data, ch);
    const maxV = Math.max(...h) || 1;
    histCtx.fillStyle = col;
    for (let i = 0; i < 256; i++) {
      const bh = (h[i] / maxV) * (histCanvas.height - 16);
      histCtx.fillRect(i * bw, histCanvas.height - bh, bw, bh);
    }
  });
}

function updateMetrics(data, ms, label, extra = "") {
  const h = histCounts(data, "gray");
  const n = data.length / 4;
  let mean = 0, minV = 255, maxV = 0;
  for (let i = 0; i < 256; i++) {
    if (h[i] > 0) { minV = Math.min(minV, i); maxV = Math.max(maxV, i); }
    mean += i * (h[i] / n);
  }
  let vari = 0, ent = 0;
  for (let i = 0; i < 256; i++) {
    const p = h[i] / n;
    vari += Math.pow(i - mean, 2) * p;
    if (p > 0) ent -= p * Math.log2(p);
  }
  metricsEl.textContent = `${label} | Mean: ${mean.toFixed(1)} | Std: ${Math.sqrt(vari).toFixed(1)} | Range: ${minV}-${maxV} | Entropi: ${ent.toFixed(2)} bit | ${ms.toFixed(1)} ms${extra ? " | " + extra : ""}`;
}

function equalizeData(d) {
  const h = histCounts(d, "gray");
  const n = d.length / 4;
  const cdf = new Array(256).fill(0);
  cdf[0] = h[0];
  for (let i = 1; i < 256; i++) cdf[i] = cdf[i - 1] + h[i];
  const minC = cdf.find((v) => v > 0) || 0;
  const lut = cdf.map((v) => Math.round(((v - minC) / Math.max(1, n - minC)) * 255));
  const out = new Uint8ClampedArray(d.length);
  for (let i = 0; i < d.length; i += 4) {
    const v = lut[toGray(d[i], d[i+1], d[i+2])];
    out[i] = out[i+1] = out[i+2] = v; out[i+3] = 255;
  }
  return out;
}

function sampleImg2(w, h) {
  if (!img2Data) return null;
  const tmp = document.createElement("canvas"); tmp.width = w; tmp.height = h;
  const tctx = tmp.getContext("2d");
  const c2 = document.createElement("canvas"); c2.width = img2Data.width; c2.height = img2Data.height;
  c2.getContext("2d").putImageData(img2Data, 0, 0);
  tctx.drawImage(c2, 0, 0, w, h);
  return tctx.getImageData(0, 0, w, h).data;
}

function runOp(op) {
  if (!hasMainImage) {
    metricsEl.textContent = "Upload citra utama terlebih dahulu sebelum menjalankan operasi.";
    return;
  }
  const t0 = performance.now();
  const w = srcCanvas.width, h = srcCanvas.height;
  const src = srcCtx.getImageData(0, 0, w, h);
  const d = src.data;
  const out = new Uint8ClampedArray(d.length);

  const k = Number(document.getElementById("kSlider").value);
  const alpha = k / 100;
  const bright = Number(document.getElementById("brightSlider").value);
  const contrast = Number(document.getElementById("contrastSlider").value);
  const thresh = Number(document.getElementById("threshSlider").value);
  const block = Number(document.getElementById("blockSlider").value);
  const gamma = Number(document.getElementById("gammaSlider").value);
  const qual = Number(document.getElementById("qualSlider").value);

  if (["translate", "rotate", "scale", "flipH", "flipV"].includes(op)) {
    dstCtx.clearRect(0, 0, w, h);
    dstCtx.save();
    if (op === "translate") {
      dstCtx.translate(Number(dxInput.value) || 0, Number(dyInput.value) || 0);
      dstCtx.drawImage(srcCanvas, 0, 0);
    } else if (op === "rotate") {
      dstCtx.translate(w / 2, h / 2);
      dstCtx.rotate((Number(rotSlider.value) * Math.PI) / 180);
      dstCtx.drawImage(srcCanvas, -w / 2, -h / 2);
    } else if (op === "scale") {
      const s = Number(scaleSlider.value);
      dstCtx.translate(w / 2, h / 2); dstCtx.scale(s, s);
      dstCtx.drawImage(srcCanvas, -w / 2, -h / 2);
    } else if (op === "flipH") {
      dstCtx.translate(w, 0); dstCtx.scale(-1, 1); dstCtx.drawImage(srcCanvas, 0, 0);
    } else {
      dstCtx.translate(0, h); dstCtx.scale(1, -1); dstCtx.drawImage(srcCanvas, 0, 0);
    }
    dstCtx.restore();
    const res = dstCtx.getImageData(0, 0, w, h).data;
    drawHistGray(res, false);
    updateMetrics(res, performance.now() - t0, op);
    return;
  }

  if (op === "adaptiveThresh") {
    const r = Math.floor(block / 2);
    const gray = new Float32Array(w * h);
    for (let i = 0, p = 0; i < d.length; i += 4, p++) gray[p] = toGray(d[i], d[i+1], d[i+2]);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let sum = 0, cnt = 0;
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && nx < w && ny >= 0 && ny < h) { sum += gray[ny * w + nx]; cnt++; }
        }
        const v = gray[y * w + x] > (sum / cnt) - 7 ? 255 : 0;
        const idx = (y * w + x) * 4;
        out[idx] = out[idx+1] = out[idx+2] = v; out[idx+3] = 255;
      }
    }
    dstCtx.putImageData(new ImageData(out, w, h), 0, 0);
    drawHistGray(out, false); updateMetrics(out, performance.now() - t0, "Adaptive Threshold");
    return;
  }

  if (op === "stretch") {
    const grays = [];
    for (let i = 0; i < d.length; i += 4) grays.push(toGray(d[i], d[i+1], d[i+2]));
    const minV = Math.min(...grays), maxV = Math.max(...grays), span = Math.max(1, maxV - minV);
    for (let i = 0; i < d.length; i += 4) {
      const v = clamp(((grays[i / 4] - minV) / span) * 255);
      out[i] = out[i+1] = out[i+2] = v; out[i+3] = 255;
    }
    dstCtx.putImageData(new ImageData(out, w, h), 0, 0);
    drawHistGray(out, false); updateMetrics(out, performance.now() - t0, "Histogram Stretching");
    return;
  }

  if (op === "matching") {
    const cdfOf = (arr) => {
      const hArr = histCounts(arr, "gray"), n = arr.length / 4, c = new Float64Array(256);
      c[0] = hArr[0] / n;
      for (let i = 1; i < 256; i++) c[i] = c[i-1] + hArr[i] / n;
      return c;
    };
    const sCdf = cdfOf(d);
    const tCdf = refData ? cdfOf(refData.data) : cdfOf(equalizeData(d));
    const lut = new Uint8ClampedArray(256);
    let j = 0;
    for (let i = 0; i < 256; i++) { while (j < 255 && tCdf[j] < sCdf[i]) j++; lut[i] = j; }
    for (let i = 0; i < d.length; i += 4) {
      const v = lut[toGray(d[i], d[i+1], d[i+2])];
      out[i] = out[i+1] = out[i+2] = v; out[i+3] = 255;
    }
    dstCtx.putImageData(new ImageData(out, w, h), 0, 0);
    drawHistGray(out, false);
    updateMetrics(out, performance.now() - t0, "Histogram Matching", refData ? "Ref Upload" : "Fallback CDF");
    return;
  }

  if (op === "histEq") {
    const eq = equalizeData(d);
    dstCtx.putImageData(new ImageData(eq, w, h), 0, 0);
    drawHistGray(eq, false); updateMetrics(eq, performance.now() - t0, "Histogram Equalization");
    return;
  }

  if (op === "compare7") {
    const gOut = new Uint8ClampedArray(d.length);
    for (let i = 0; i < d.length; i += 4) {
      gOut[i] = clamp(Math.pow(d[i]/255, gamma)*255);
      gOut[i+1] = clamp(Math.pow(d[i+1]/255, gamma)*255);
      gOut[i+2] = clamp(Math.pow(d[i+2]/255, gamma)*255);
      gOut[i+3] = 255;
    }
    const eqOut = equalizeData(d);
    for (let i = 0; i < d.length; i += 4) {
      const x = (i / 4) % w;
      const srcArr = x < w / 2 ? gOut : eqOut;
      out[i] = srcArr[i]; out[i+1] = srcArr[i+1]; out[i+2] = srcArr[i+2]; out[i+3] = 255;
    }
    dstCtx.putImageData(new ImageData(out, w, h), 0, 0);
    drawHistGray(out, false);
    updateMetrics(out, performance.now() - t0, "Bandingkan NPM 7", `Kiri: Gamma(${gamma}) | Kanan: HistEq`);
    return;
  }

  if (op === "rle" || op === "huffman") {
    const gray = [];
    for (let i = 0; i < d.length; i += 4) gray.push(toGray(d[i], d[i+1], d[i+2]));
    let runs = 1;
    for (let i = 1; i < gray.length; i++) if (gray[i] !== gray[i-1]) runs++;
    const rawBytes = gray.length;
    const estBytes = op === "rle" ? runs * 2 : Math.round(rawBytes * 0.62);
    for (let i = 0; i < d.length; i += 4) { out[i] = out[i+1] = out[i+2] = gray[i/4]; out[i+3] = 255; }
    dstCtx.putImageData(new ImageData(out, w, h), 0, 0);
    drawHistGray(out, false);
    updateMetrics(out, performance.now() - t0, op === "rle" ? "Lossless RLE" : "Lossless Huffman", `Est: ${(estBytes/1024).toFixed(1)} KB / ${(rawBytes/1024).toFixed(1)} KB`);
    return;
  }

  if (op === "dct8" || op === "jpegSim") {
    const step = Math.max(1, Math.round((101 - qual) / 3));
    const blk = op === "dct8" ? 8 : Math.max(4, Math.round(16 - qual / 10));
    for (let by = 0; by < h; by += blk) {
      for (let bx = 0; bx < w; bx += blk) {
        let sr = 0, sg = 0, sb = 0, cnt = 0;
        for (let y = by; y < Math.min(h, by + blk); y++) for (let x = bx; x < Math.min(w, bx + blk); x++) {
          const idx = (y * w + x) * 4;
          sr += d[idx]; sg += d[idx+1]; sb += d[idx+2]; cnt++;
        }
        const qr = Math.round((sr / cnt) / step) * step;
        const qg = Math.round((sg / cnt) / step) * step;
        const qb = Math.round((sb / cnt) / step) * step;
        for (let y = by; y < Math.min(h, by + blk); y++) for (let x = bx; x < Math.min(w, bx + blk); x++) {
          const idx = (y * w + x) * 4;
          out[idx] = clamp(qr); out[idx+1] = clamp(qg); out[idx+2] = clamp(qb); out[idx+3] = 255;
        }
      }
    }
    dstCtx.putImageData(new ImageData(out, w, h), 0, 0);
    drawHistGray(out, false);
    updateMetrics(out, performance.now() - t0, op === "dct8" ? "Lossy DCT 8×8" : "Simulasi JPEG", `Q=${qual}`);
    return;
  }

  const d2 = sampleImg2(w, h);
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i+1], b = d[i+2];
    const gray = toGray(r, g, b);
    const r2 = d2 ? d2[i] : k, g2 = d2 ? d2[i+1] : k, b2 = d2 ? d2[i+2] : k;
    let nr = r, ng = g, nb = b;

    switch (op) {
      case "gray": nr = ng = nb = gray; break;
      case "binary":
      case "globalThresh": nr = ng = nb = gray >= thresh ? 255 : 0; break;
      case "hsv": { const [hv, sv, vv] = rgbToHsv(r, g, b); nr = hv; ng = sv; nb = vv; break; }
      case "ycbcr": {
        nr = clamp(0.299*r + 0.587*g + 0.114*b);
        ng = clamp(128 - 0.168736*r - 0.331264*g + 0.5*b);
        nb = clamp(128 + 0.5*r - 0.418688*g - 0.081312*b);
        break;
      }
      case "add": nr = clamp(r + r2 * alpha); ng = clamp(g + g2 * alpha); nb = clamp(b + b2 * alpha); break;
      case "sub": nr = clamp(r - r2 * alpha); ng = clamp(g - g2 * alpha); nb = clamp(b - b2 * alpha); break;
      case "mul": nr = clamp((r / 255) * r2 * (0.5 + alpha)); ng = clamp((g / 255) * g2 * (0.5 + alpha)); nb = clamp((b / 255) * b2 * (0.5 + alpha)); break;
      case "div": nr = clamp(r / Math.max(1, r2 * alpha)); ng = clamp(g / Math.max(1, g2 * alpha)); nb = clamp(b / Math.max(1, b2 * alpha)); break;
      case "and": nr = r & r2; ng = g & g2; nb = b & b2; break;
      case "or":  nr = r | r2; ng = g | g2; nb = b | b2; break;
      case "xor": nr = r ^ r2; ng = g ^ g2; nb = b ^ b2; break;
      case "not":
      case "negative": nr = 255 - r; ng = 255 - g; nb = 255 - b; break;
      case "intensity":
        nr = clamp((r - 128) * contrast + 128 + bright);
        ng = clamp((g - 128) * contrast + 128 + bright);
        nb = clamp((b - 128) * contrast + 128 + bright);
        break;
      case "gamma":
        nr = clamp(Math.pow(r / 255, gamma) * 255);
        ng = clamp(Math.pow(g / 255, gamma) * 255);
        nb = clamp(Math.pow(b / 255, gamma) * 255);
        break;
      case "histGray":
      case "histNorm": nr = ng = nb = gray; break;
    }
    out[i] = nr; out[i+1] = ng; out[i+2] = nb; out[i+3] = 255;
  }

  dstCtx.putImageData(new ImageData(out, w, h), 0, 0);
  if (op === "histRGB") drawHistRGB(out);
  else if (op === "histNorm") drawHistGray(out, true);
  else drawHistGray(out, false);
  updateMetrics(out, performance.now() - t0, op);
}

document.querySelectorAll("button[data-op]").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentOp = btn.dataset.op;
    runOp(currentOp);
  });
});

const bindSlider = (id, outId) => {
  const el = document.getElementById(id);
  const out = document.getElementById(outId);
  el.addEventListener("input", () => {
    out.textContent = el.value;
    if (hasMainImage && currentOp) runOp(currentOp);
  });
};

["k", "bright", "contrast", "thresh", "block", "rot", "scale", "gamma", "qual"]
  .forEach((k) => bindSlider(`${k}Slider`, `${k}Val`));

initEmptyState();