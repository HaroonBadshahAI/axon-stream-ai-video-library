/* Procedural Mini-Realistic PBR Textures & Crisp 2.5D Diorama Signage/Posters */
window.WorldTex = (() => {
  'use strict';

  const mkCanvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  };

  // Deterministic pseudo-random for crisp repeatable procedural textures
  const hash = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  };

  /** Warm studio oak floorboards: albedo + bump + roughness maps */
  function createWoodFloorMaps() {
    const W = 1024, H = 1024;
    const colC = mkCanvas(W, H), col = colC.getContext('2d');
    const bmpC = mkCanvas(W, H), bmp = bmpC.getContext('2d');
    const rghC = mkCanvas(W, H), rgh = rghC.getContext('2d');

    col.fillStyle = '#8b5e3c';
    col.fillRect(0, 0, W, H);
    bmp.fillStyle = '#808080';
    bmp.fillRect(0, 0, W, H);
    rgh.fillStyle = '#8a8a8a';
    rgh.fillRect(0, 0, W, H);

    const rows = 12;
    const plankH = H / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * plankH;
      const cols = 3;
      const offset = (r % 2) * (W / cols / 2) + (hash(r * 13) - 0.5) * 60;
      for (let c = -1; c <= cols; c++) {
        const x = c * (W / cols) + offset;
        const pw = W / cols;
        const seed = r * 31 + c * 17 + 7;
        const tone = (hash(seed) - 0.5) * 26;
        const baseR = Math.round(166 + tone);
        const baseG = Math.round(118 + tone * 0.82);
        const baseB = Math.round(78 + tone * 0.62);

        col.save();
        col.beginPath();
        col.rect(x + 2, y + 2, pw - 4, plankH - 4);
        col.clip();

        // Warm plank gradient
        const grad = col.createLinearGradient(x, y, x + pw, y + plankH);
        grad.addColorStop(0, `rgb(${baseR + 8},${baseG + 6},${baseB + 4})`);
        grad.addColorStop(0.5, `rgb(${baseR},${baseG},${baseB})`);
        grad.addColorStop(1, `rgb(${baseR - 10},${baseG - 8},${baseB - 5})`);
        col.fillStyle = grad;
        col.fillRect(x, y, pw, plankH);

        // Fine wood grain fibers
        for (let g = 0; g < 38; g++) {
          const gy = y + 3 + (g / 38) * (plankH - 6);
          const alpha = 0.045 + hash(seed + g * 3) * 0.08;
          col.strokeStyle = g % 3 === 0 ? `rgba(60,32,14,${alpha})` : `rgba(225,180,130,${alpha * 0.7})`;
          col.lineWidth = 1 + hash(seed + g) * 1.6;
          col.beginPath();
          col.moveTo(x, gy);
          const wave = (hash(seed + g * 5) - 0.5) * 8;
          col.bezierCurveTo(x + pw * 0.33, gy + wave, x + pw * 0.66, gy - wave, x + pw, gy);
          col.stroke();
        }
        col.restore();

        // Plank bevel groove in bump + dark seam in albedo
        col.strokeStyle = 'rgba(42,22,10,0.58)';
        col.lineWidth = 3;
        col.strokeRect(x + 1, y + 1, pw - 2, plankH - 2);

        bmp.fillStyle = `rgb(${128 + Math.round(tone * 0.4)},${128 + Math.round(tone * 0.4)},${128 + Math.round(tone * 0.4)})`;
        bmp.fillRect(x + 3, y + 3, pw - 6, plankH - 6);
        bmp.strokeStyle = '#222222';
        bmp.lineWidth = 4;
        bmp.strokeRect(x + 1, y + 1, pw - 2, plankH - 2);

        const rv = 115 + Math.round(hash(seed + 99) * 48);
        rgh.fillStyle = `rgb(${rv},${rv},${rv})`;
        rgh.fillRect(x + 2, y + 2, pw - 4, plankH - 4);
        rgh.strokeStyle = '#e8e8e8';
        rgh.lineWidth = 4;
        rgh.strokeRect(x + 1, y + 1, pw - 2, plankH - 2);
      }
    }

    const toTex = (canvas, isColor) => {
      const t = new T3.CanvasTexture(canvas);
      t.wrapS = t.wrapT = T3.RepeatWrapping;
      t.repeat.set(4.5, 4.5);
      t.anisotropy = 8;
      if (isColor) t.colorSpace = T3.SRGBColorSpace;
      t.needsUpdate = true;
      return t;
    };

    return {
      map: toTex(colC, true),
      bumpMap: toTex(bmpC, false),
      roughnessMap: toTex(rghC, false),
    };
  }

  /** Cozy woven studio circular rug texture */
  function createRugTexture() {
    const S = 512;
    const c = mkCanvas(S, S), g = c.getContext('2d');
    const cx = S / 2, cy = S / 2;
    const radGrad = g.createRadialGradient(cx, cy, 10, cx, cy, S * 0.5);
    radGrad.addColorStop(0, '#f7efe3');
    radGrad.addColorStop(0.68, '#efe1ce');
    radGrad.addColorStop(0.84, '#d99058');
    radGrad.addColorStop(0.9, '#f3e7d7');
    radGrad.addColorStop(1, '#c97841');
    g.fillStyle = radGrad;
    g.fillRect(0, 0, S, S);

    // Subtle concentric woven loops
    for (let r = 12; r < S * 0.5; r += 6) {
      g.strokeStyle = r % 12 === 0 ? 'rgba(110,72,42,0.12)' : 'rgba(255,255,255,0.22)';
      g.lineWidth = 2;
      g.setLineDash([5, 4]);
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.stroke();
    }
    g.setLineDash([]);

    // Decorative studio compass markings
    g.strokeStyle = 'rgba(145,86,44,0.22)';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(cx, cy, S * 0.34, 0, Math.PI * 2);
    g.stroke();

    const t = new T3.CanvasTexture(c);
    t.colorSpace = T3.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }

  /** Architectural walnut acoustic slats over dark felt (classic creator studio backdrop) */
  function createAcousticSlatMaps() {
    const W = 512, H = 512;
    const colC = mkCanvas(W, H), col = colC.getContext('2d');
    const bmpC = mkCanvas(W, H), bmp = bmpC.getContext('2d');

    // Recessed charcoal acoustic felt
    col.fillStyle = '#1f1c1a';
    col.fillRect(0, 0, W, H);
    bmp.fillStyle = '#181818';
    bmp.fillRect(0, 0, W, H);

    const slats = 16;
    const sw = W / slats;
    for (let i = 0; i < slats; i++) {
      const x = i * sw;
      const t = (hash(i * 19 + 3) - 0.5) * 18;
      const grad = col.createLinearGradient(x + 4, 0, x + sw - 5, 0);
      grad.addColorStop(0, `rgb(${118 + t},${78 + t * 0.7},${48 + t * 0.5})`);
      grad.addColorStop(0.5, `rgb(${144 + t},${98 + t * 0.7},${62 + t * 0.5})`);
      grad.addColorStop(1, `rgb(${102 + t},${66 + t * 0.7},${40 + t * 0.5})`);
      col.fillStyle = grad;
      col.fillRect(x + 4, 0, sw - 9, H);

      bmp.fillStyle = '#e5e5e5';
      bmp.fillRect(x + 4, 0, sw - 9, H);
    }

    const map = new T3.CanvasTexture(colC);
    map.wrapS = map.wrapT = T3.RepeatWrapping;
    map.repeat.set(5, 1.4);
    map.colorSpace = T3.SRGBColorSpace;
    map.anisotropy = 8;

    const bumpMap = new T3.CanvasTexture(bmpC);
    bumpMap.wrapS = bumpMap.wrapT = T3.RepeatWrapping;
    bumpMap.repeat.set(5, 1.4);

    return { map, bumpMap };
  }

  /** Crisp 2.5D Floating Zone Signboard (glass-acrylic tactile studio badge) */
  function createZoneSignTexture(title, subtitle, accentHex, countText, discovered) {
    const W = 512, H = 192;
    const c = mkCanvas(W, H), g = c.getContext('2d');
    g.clearRect(0, 0, W, H);

    // Drop shadow card
    g.save();
    g.fillStyle = 'rgba(20, 14, 10, 0.28)';
    g.beginPath();
    g.roundRect(14, 20, W - 24, H - 30, 32);
    g.fill();
    g.restore();

    // Main warm ivory/dark tactile card
    g.fillStyle = '#fffaf4';
    g.beginPath();
    g.roundRect(10, 10, W - 24, H - 30, 32);
    g.fill();

    // Accent left pill bar
    g.fillStyle = accentHex;
    g.beginPath();
    g.roundRect(10, 10, 26, H - 30, [32, 0, 0, 32]);
    g.fill();

    // Crisp ink border
    g.strokeStyle = '#1d1510';
    g.lineWidth = 6;
    g.beginPath();
    g.roundRect(10, 10, W - 24, H - 30, 32);
    g.stroke();

    // Count pill on right (measure first so title never overlaps it)
    g.font = '800 24px Archivo, system-ui, sans-serif';
    const badgeW = Math.max(122, g.measureText(countText).width + 36);
    const maxTitleW = W - 54 - badgeW - 48;

    // Title (auto-clamped to fit cleanly left of badge)
    g.fillStyle = '#17110d';
    g.font = '850 38px Archivo, system-ui, sans-serif';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText(title, 52, 68, maxTitleW);

    // Subtitle
    g.fillStyle = '#6b5b4e';
    g.font = '600 22px Archivo, system-ui, sans-serif';
    g.fillText(subtitle, 52, 118, maxTitleW);

    g.fillStyle = discovered ? accentHex : '#f0e4d7';
    g.beginPath();
    g.roundRect(W - 34 - badgeW, 38, badgeW, 52, 18);
    g.fill();
    g.strokeStyle = '#17110d';
    g.lineWidth = 3.5;
    g.stroke();

    g.fillStyle = '#17110d';
    g.font = '800 24px Archivo, system-ui, sans-serif';
    g.textAlign = 'center';
    g.fillText(countText, W - 34 - badgeW / 2, 65);

    // Small discovered star indicator
    if (discovered) {
      g.fillStyle = '#16a34a';
      g.beginPath();
      g.arc(W - 44, 128, 8, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#166534';
      g.font = '700 20px Archivo, system-ui, sans-serif';
      g.textAlign = 'right';
      g.fillText('Visited', W - 60, 129);
    }

    const tex = new T3.CanvasTexture(c);
    tex.colorSpace = T3.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }

  /** Crisp 2.5D Floating Video Poster Card (displays real uploaded thumbnail or styled studio poster) */
  function createVideoCardTexture(video, accentHex, onLoaded) {
    const W = 384, H = 560;
    const c = mkCanvas(W, H), g = c.getContext('2d');
    const tex = new T3.CanvasTexture(c);
    tex.colorSpace = T3.SRGBColorSpace;
    tex.anisotropy = 8;

    const drawCard = (img) => {
      g.clearRect(0, 0, W, H);
      // Polaroid/gallery frame body
      g.fillStyle = '#fff9f2';
      g.beginPath();
      g.roundRect(6, 6, W - 12, H - 12, 28);
      g.fill();
      g.strokeStyle = '#17110d';
      g.lineWidth = 8;
      g.stroke();

      // Media window
      const mx = 22, my = 22, mw = W - 44, mh = 365;
      g.save();
      g.beginPath();
      g.roundRect(mx, my, mw, mh, 18);
      g.clip();

      if (img) {
        const sc = Math.max(mw / img.width, mh / img.height);
        const dw = img.width * sc, dh = img.height * sc;
        g.drawImage(img, mx + (mw - dw) / 2, my + (mh - dh) / 2, dw, dh);
      } else {
        const bg = g.createLinearGradient(mx, my, mx + mw, my + mh);
        bg.addColorStop(0, accentHex);
        bg.addColorStop(1, '#1e1714');
        g.fillStyle = bg;
        g.fillRect(mx, my, mw, mh);

        // Stylized film pattern
        g.fillStyle = 'rgba(255,255,255,0.14)';
        for (let i = 0; i < 6; i++) {
          g.beginPath();
          g.arc(mx + 60 + i * 54, my + 85 + (i % 2) * 140, 42, 0, Math.PI * 2);
          g.fill();
        }
        g.fillStyle = '#ffffff';
        g.font = '800 30px Archivo, system-ui, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(video ? (video.format || 'Shorts') : '+ New Video', W / 2, my + mh * 0.44);
        if (!video) {
          g.font = '600 22px Archivo, system-ui, sans-serif';
          g.fillStyle = 'rgba(255,255,255,0.85)';
          g.fillText('Click or press E', W / 2, my + mh * 0.56);
        }
      }

      // Play icon badge if video file is attached
      if (video && video.video) {
        g.fillStyle = 'rgba(23,17,13,0.72)';
        g.beginPath();
        g.arc(W / 2, my + mh / 2, 42, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.moveTo(W / 2 - 12, my + mh / 2 - 18);
        g.lineTo(W / 2 + 20, my + mh / 2);
        g.lineTo(W / 2 - 12, my + mh / 2 + 18);
        g.closePath();
        g.fill();
      }
      g.restore();

      // Media border
      g.strokeStyle = '#17110d';
      g.lineWidth = 4;
      g.beginPath();
      g.roundRect(mx, my, mw, mh, 18);
      g.stroke();

      // Status pill
      const ready = Boolean(video && video.video);
      g.fillStyle = video ? (ready ? '#16a34a' : accentHex) : '#17110d';
      g.beginPath();
      g.roundRect(24, 404, 154, 34, 10);
      g.fill();
      g.fillStyle = ready || !video ? '#ffffff' : '#17110d';
      g.font = '800 18px Archivo, system-ui, sans-serif';
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText(video ? (ready ? '● VIDEO READY' : '● SCRIPT') : '+ ADD IDEA', 36, 422);

      // Title (wrapped 2 lines max)
      g.fillStyle = '#17110d';
      g.font = '850 26px Archivo, system-ui, sans-serif';
      const title = video ? (video.title || 'Untitled video') : 'Create in this zone';
      const words = title.split(/\s+/);
      let line1 = '', line2 = '';
      for (const w of words) {
        const test = line1 ? line1 + ' ' + w : w;
        if (g.measureText(test).width < W - 52) line1 = test;
        else {
          const test2 = line2 ? line2 + ' ' + w : w;
          if (g.measureText(test2).width < W - 64) line2 = test2;
          else {
            if (!line2.endsWith('…')) line2 += '…';
            break;
          }
        }
      }
      g.fillText(line1, 24, 470);
      if (line2) g.fillText(line2, 24, 504);

      tex.needsUpdate = true;
      onLoaded?.();
    };

    drawCard(null);

    if (video && (video.thumb || video.poster)) {
      const src = video.thumb || video.poster;
      const url = /^(https?:|blob:|data:|\/)/i.test(src) ? src : '/_blob/' + encodeURIComponent(src);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => drawCard(img);
      img.src = url;
    }

    return tex;
  }

  /** Animated studio monitor screen generator (returns { tex, update(t) }) */
  function createLiveScreen(kind, accentHex) {
    const W = 256, H = 160;
    const c = mkCanvas(W, H), g = c.getContext('2d');
    const tex = new T3.CanvasTexture(c);
    tex.colorSpace = T3.SRGBColorSpace;

    const update = (t) => {
      g.fillStyle = '#11131d';
      g.fillRect(0, 0, W, H);

      if (kind === 'claude') {
        // AI prompt waveform & chat blocks
        g.fillStyle = '#1d1930';
        g.fillRect(10, 10, W - 20, 26);
        g.fillStyle = accentHex;
        g.fillRect(18, 18, 66, 10);
        for (let i = 0; i < 4; i++) {
          const bw = 90 + Math.sin(t * 2.2 + i * 1.3) * 48;
          g.fillStyle = i % 2 === 0 ? accentHex : '#38bdf8';
          g.globalAlpha = 0.78;
          g.fillRect(18, 48 + i * 24, bw, 12);
        }
        g.globalAlpha = 1;
        // Blinking cursor
        if (Math.floor(t * 3) % 2 === 0) {
          g.fillStyle = '#fff';
          g.fillRect(18, 142, 10, 8);
        }
      } else if (kind === 'timeline') {
        // Video editing timeline tracks
        const colors = ['#ffc94a', '#ff7b54', '#4fdcc8', '#b79cff'];
        for (let r = 0; r < 4; r++) {
          g.fillStyle = '#1f2336';
          g.fillRect(10, 18 + r * 32, W - 20, 22);
          for (let b = 0; b < 3; b++) {
            g.fillStyle = colors[(r + b) % 4];
            g.fillRect(18 + b * 76 + ((r * 19) % 24), 21 + r * 32, 54, 16);
          }
        }
        // Moving playhead
        const px = 14 + ((t * 58) % (W - 28));
        g.fillStyle = '#ff4d4d';
        g.fillRect(px, 8, 3, H - 16);
      } else if (kind === 'arcade') {
        // Retro neon synthwave / breakout screen
        const gr = g.createLinearGradient(0, 0, 0, H);
        gr.addColorStop(0, '#130b2e');
        gr.addColorStop(1, '#09342a');
        g.fillStyle = gr;
        g.fillRect(0, 0, W, H);
        // Bricks
        const cols = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff'];
        for (let r = 0; r < 4; r++) {
          g.fillStyle = cols[r];
          for (let k = 0; k < 7; k++) {
            g.fillRect(16 + k * 32, 18 + r * 14, 26, 9);
          }
        }
        // Moving paddle & ball
        const padX = W / 2 + Math.sin(t * 2.4) * 70 - 26;
        g.fillStyle = '#7fe08f';
        g.fillRect(padX, H - 22, 52, 8);
        const bx = W / 2 + Math.sin(t * 3.1) * 95;
        const by = 86 + Math.abs(Math.sin(t * 4.2)) * 46;
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(bx, by, 6, 0, Math.PI * 2);
        g.fill();
      } else {
        // Oscilloscope synth wave
        g.strokeStyle = 'rgba(79,220,200,0.22)';
        g.lineWidth = 1;
        for (let y = 20; y < H; y += 28) {
          g.beginPath();
          g.moveTo(0, y);
          g.lineTo(W, y);
          g.stroke();
        }
        g.strokeStyle = accentHex;
        g.lineWidth = 4;
        g.beginPath();
        for (let x = 0; x < W; x += 6) {
          const y = H / 2 + Math.sin(x * 0.055 + t * 5.2) * 34 + Math.cos(x * 0.11 - t * 3.1) * 14;
          x === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
        }
        g.stroke();
      }

      tex.needsUpdate = true;
    };

    update(0);
    return { tex, update };
  }

  // 2D smooth value noise + fBm helper (periodic for seamless tiling)
  const tileNoise2D = (x, y, period, seed = 0) => {
    const px = ((x % period) + period) % period;
    const py = ((y % period) + period) % period;
    const x0 = Math.floor(px), y0 = Math.floor(py);
    const x1 = (x0 + 1) % period, y1 = (y0 + 1) % period;
    const fx = px - x0, fy = py - y0;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const h = (ix, iy) => hash(ix * 37.17 + iy * 91.73 + seed * 13.37);
    const a = h(x0, y0), b = h(x1, y0), c = h(x0, y1), d = h(x1, y1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };

  const tileFbm = (u, v, basePeriod, octaves, seed) => {
    let sum = 0, amp = 0.5, freq = basePeriod, norm = 0;
    for (let o = 0; o < octaves; o++) {
      sum += amp * tileNoise2D(u * freq, v * freq, freq, seed + o * 19);
      norm += amp;
      amp *= 0.5;
      freq *= 2;
    }
    return sum / norm;
  };

  /** 02 Procedural terrain micro-detail maps: seamless rock/moss/snow grain (albedo multiplier + bump + roughness) */
  function createTerrainDetailMaps() {
    const S = 512;
    const colC = mkCanvas(S, S), colCtx = colC.getContext('2d');
    const bmpC = mkCanvas(S, S), bmpCtx = bmpC.getContext('2d');
    const rghC = mkCanvas(S, S), rghCtx = rghC.getContext('2d');
    const colImg = colCtx.createImageData(S, S);
    const bmpImg = bmpCtx.createImageData(S, S);
    const rghImg = rghCtx.createImageData(S, S);

    for (let y = 0; y < S; y++) {
      const v = y / S;
      for (let x = 0; x < S; x++) {
        const u = x / S;
        const n1 = tileFbm(u, v, 8, 4, 3);
        const strata = tileFbm(u * 0.5, v * 2.0 + n1 * 0.14, 8, 3, 29);
        const micro = tileFbm(u, v, 32, 2, 71);
        const crack = Math.abs(tileFbm(u, v, 12, 3, 103) - 0.5) * 2.0;
        const crackDark = crack < 0.14 ? 0.72 + (crack / 0.14) * 0.28 : 1.0;

        // Neutral bright multiplier around ~215..255 so vertex colors carry biome hues cleanly
        const shade = (0.76 + n1 * 0.22 + strata * 0.14 + (micro - 0.5) * 0.12) * crackDark;
        const idx = (y * S + x) * 4;
        const cVal = Math.max(120, Math.min(255, Math.round(shade * 228)));
        colImg.data[idx] = cVal;
        colImg.data[idx + 1] = Math.min(255, Math.round(cVal * 0.995));
        colImg.data[idx + 2] = Math.min(255, Math.round(cVal * 0.97));
        colImg.data[idx + 3] = 255;

        const bVal = Math.max(0, Math.min(255, Math.round((n1 * 0.45 + strata * 0.35 + micro * 0.2) * crackDark * 255)));
        bmpImg.data[idx] = bmpImg.data[idx + 1] = bmpImg.data[idx + 2] = bVal;
        bmpImg.data[idx + 3] = 255;

        const rVal = Math.max(110, Math.min(248, Math.round((0.55 + (1 - strata) * 0.3 + micro * 0.15) * 255)));
        rghImg.data[idx] = rghImg.data[idx + 1] = rghImg.data[idx + 2] = rVal;
        rghImg.data[idx + 3] = 255;
      }
    }
    colCtx.putImageData(colImg, 0, 0);
    bmpCtx.putImageData(bmpImg, 0, 0);
    rghCtx.putImageData(rghImg, 0, 0);

    const setup = (c, isColor) => {
      const t = new T3.CanvasTexture(c);
      t.wrapS = t.wrapT = T3.RepeatWrapping;
      t.repeat.set(9, 7);
      t.anisotropy = 4;
      if (isColor) t.colorSpace = T3.SRGBColorSpace;
      return t;
    };
    return {
      map: setup(colC, true),
      bumpMap: setup(bmpC, false),
      roughnessMap: setup(rghC, false),
    };
  }

  /** 03 Alpha-cut pine branch & needle cluster texture */
  function createPineBranchTexture() {
    const S = 512;
    const c = mkCanvas(S, S);
    const g = c.getContext('2d');
    g.clearRect(0, 0, S, S);

    // Central woody branch tapering upward
    g.strokeStyle = '#4e3522';
    g.lineCap = 'round';
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(S * 0.5, S * 0.96);
    g.quadraticCurveTo(S * 0.49, S * 0.5, S * 0.5, S * 0.08);
    g.stroke();

    // Layered pine boughs radiating outward
    const boughs = 11;
    for (let i = 0; i < boughs; i++) {
      const t = i / (boughs - 1);
      const y = S * (0.86 - t * 0.74);
      const span = S * (0.43 * (1 - t * 0.74) + 0.05);
      for (const dir of [-1, 1]) {
        const endX = S * 0.5 + dir * span * (0.9 + hash(i * 11 + dir) * 0.16);
        const endY = y + S * (0.06 - t * 0.09);

        // Sub-twig
        g.strokeStyle = '#4b3320';
        g.lineWidth = Math.max(3, 8 * (1 - t * 0.65));
        g.beginPath();
        g.moveTo(S * 0.5, y);
        g.quadraticCurveTo(S * 0.5 + dir * span * 0.5, y - 6, endX, endY);
        g.stroke();

        // Dense pine needle fans along each bough
        const steps = 22;
        for (let s = 0; s <= steps; s++) {
          const u = s / steps;
          const bx = S * 0.5 + (endX - S * 0.5) * u;
          const by = y + (endY - y) * u - Math.sin(u * Math.PI) * 5;
          const needleCount = 5;
          for (let n = 0; n < needleCount; n++) {
            const seed = i * 197 + s * 23 + n * 7 + (dir > 0 ? 500 : 0);
            const ang = (dir > 0 ? 0 : Math.PI) + (hash(seed) - 0.5) * 1.9 - dir * 0.25;
            const len = (18 + hash(seed + 3) * 26) * (1 - t * 0.35) * (0.55 + (1 - u) * 0.45);
            const shade = hash(seed + 5);
            const r = Math.round(32 + shade * 38 + t * 18);
            const gr = Math.round(78 + shade * 58 + t * 28);
            const b = Math.round(42 + shade * 24);
            g.strokeStyle = `rgb(${r},${gr},${b})`;
            g.lineWidth = 2.6 + hash(seed + 9) * 1.8;
            g.beginPath();
            g.moveTo(bx, by);
            g.lineTo(bx + Math.cos(ang) * len, by + Math.sin(ang) * len);
            g.stroke();
          }
        }
      }
    }

    // Crown apex needles
    for (let k = 0; k < 28; k++) {
      const ang = -Math.PI * 0.5 + (hash(k * 17) - 0.5) * 1.5;
      const len = 18 + hash(k * 23) * 28;
      g.strokeStyle = k % 2 === 0 ? '#4d8f4a' : '#356b38';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(S * 0.5, S * 0.12);
      g.lineTo(S * 0.5 + Math.cos(ang) * len, S * 0.12 + Math.sin(ang) * len);
      g.stroke();
    }

    const tex = new T3.CanvasTexture(c);
    tex.colorSpace = T3.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  /** 03 Alpha-cut broadleaf cluster texture for deciduous alpine trees & potted plants */
  function createLeafClusterTexture() {
    const S = 512;
    const c = mkCanvas(S, S);
    const g = c.getContext('2d');
    g.clearRect(0, 0, S, S);

    // Fine branching twigs
    g.strokeStyle = '#5a3d28';
    g.lineCap = 'round';
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(S * 0.5, S * 0.94);
    g.quadraticCurveTo(S * 0.48, S * 0.55, S * 0.52, S * 0.18);
    g.stroke();

    const drawLeaf = (cx, cy, ang, len, wid, hueShift) => {
      g.save();
      g.translate(cx, cy);
      g.rotate(ang);
      const grad = g.createLinearGradient(0, 0, len, 0);
      grad.addColorStop(0, `rgb(${Math.round(52 + hueShift * 26)},${Math.round(112 + hueShift * 34)},${Math.round(48 + hueShift * 14)})`);
      grad.addColorStop(1, `rgb(${Math.round(92 + hueShift * 44)},${Math.round(158 + hueShift * 38)},${Math.round(64 + hueShift * 20)})`);
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(len * 0.3, -wid, len * 0.78, -wid * 0.75, len, 0);
      g.bezierCurveTo(len * 0.78, wid * 0.75, len * 0.3, wid, 0, 0);
      g.fill();
      g.strokeStyle = 'rgba(210,240,160,0.38)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(3, 0);
      g.lineTo(len * 0.88, 0);
      g.stroke();
      g.restore();
    };

    for (let i = 0; i < 64; i++) {
      const a = hash(i * 19 + 3) * Math.PI * 2;
      const rad = Math.sqrt(hash(i * 31 + 7)) * S * 0.34;
      const cx = S * 0.5 + Math.cos(a) * rad;
      const cy = S * 0.46 + Math.sin(a) * rad * 0.95;
      const len = 38 + hash(i * 13) * 44;
      const wid = len * (0.36 + hash(i * 29) * 0.14);
      const ang = Math.atan2(cy - S * 0.55, cx - S * 0.5) + (hash(i * 41) - 0.5) * 0.9;
      drawLeaf(cx, cy, ang, len, wid, hash(i * 53));
    }

    const tex = new T3.CanvasTexture(c);
    tex.colorSpace = T3.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  /** 03/04 Alpha-cut grass tuft clump texture */
  function createGrassBladeTexture() {
    const S = 256;
    const c = mkCanvas(S, S);
    const g = c.getContext('2d');
    g.clearRect(0, 0, S, S);

    const blades = 17;
    for (let i = 0; i < blades; i++) {
      const t = i / (blades - 1);
      const bx = S * (0.14 + t * 0.72) + (hash(i * 11) - 0.5) * 14;
      const h = S * (0.48 + hash(i * 17) * 0.46);
      const lean = (t - 0.5) * 72 + (hash(i * 23) - 0.5) * 34;
      const w = 7 + hash(i * 31) * 7;

      const grad = g.createLinearGradient(bx, S, bx + lean, S - h);
      grad.addColorStop(0, '#2a5628');
      grad.addColorStop(0.55, '#4c8e3c');
      grad.addColorStop(1, '#98c958');
      g.fillStyle = grad;

      g.beginPath();
      g.moveTo(bx - w * 0.5, S);
      g.quadraticCurveTo(bx + lean * 0.35 - w * 0.3, S - h * 0.55, bx + lean, S - h);
      g.quadraticCurveTo(bx + lean * 0.35 + w * 0.3, S - h * 0.55, bx + w * 0.5, S);
      g.closePath();
      g.fill();
    }

    const tex = new T3.CanvasTexture(c);
    tex.colorSpace = T3.SRGBColorSpace;
    return tex;
  }

  /** 03/04/06 Alpha-cut wildflower sprite (bright petals tinted per instance via InstancedMesh color) */
  function createFlowerTexture() {
    const S = 256;
    const c = mkCanvas(S, S);
    const g = c.getContext('2d');
    g.clearRect(0, 0, S, S);

    // Stem + basal leaves
    g.strokeStyle = '#477f38';
    g.lineWidth = 8;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(S * 0.5, S * 0.98);
    g.quadraticCurveTo(S * 0.45, S * 0.68, S * 0.5, S * 0.42);
    g.stroke();

    // Small stem leaves
    g.fillStyle = '#5da045';
    for (const dir of [-1, 1]) {
      g.beginPath();
      g.ellipse(S * 0.5 + dir * 24, S * 0.74, 24, 9, dir * 0.45, 0, Math.PI * 2);
      g.fill();
    }

    // Bright flower petals (tinted by instanceColor)
    const drawBloom = (cx, cy, r, petals) => {
      for (let p = 0; p < petals; p++) {
        const a = (p / petals) * Math.PI * 2;
        g.save();
        g.translate(cx, cy);
        g.rotate(a);
        const grad = g.createLinearGradient(0, 0, r * 1.45, 0);
        grad.addColorStop(0, '#fff7e8');
        grad.addColorStop(0.55, '#ffffff');
        grad.addColorStop(1, '#f0f0f0');
        g.fillStyle = grad;
        g.beginPath();
        g.ellipse(r * 0.72, 0, r * 0.72, r * 0.42, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      g.fillStyle = '#ffd24c';
      g.beginPath();
      g.arc(cx, cy, r * 0.36, 0, Math.PI * 2);
      g.fill();
    };

    drawBloom(S * 0.5, S * 0.36, 36, 6);
    drawBloom(S * 0.28, S * 0.52, 22, 5);
    drawBloom(S * 0.72, S * 0.5, 22, 5);

    const tex = new T3.CanvasTexture(c);
    tex.colorSpace = T3.SRGBColorSpace;
    return tex;
  }

  /** 08 Seamless tileable tangent-space water ripple normal map */
  function createWaterNormalMap() {
    const S = 512;
    const c = mkCanvas(S, S);
    const g = c.getContext('2d');
    const img = g.createImageData(S, S);
    const PI2 = Math.PI * 2;

    // Periodic analytic wave set (integer frequencies => 100% seamless tiling)
    const waves = [
      { fx: 2, fy: 3, amp: 0.32, ph: 0.4 },
      { fx: -4, fy: 2, amp: 0.26, ph: 1.9 },
      { fx: 5, fy: -5, amp: 0.20, ph: 3.1 },
      { fx: -7, fy: -3, amp: 0.15, ph: 0.8 },
      { fx: 9, fy: 6, amp: 0.11, ph: 4.2 },
      { fx: -11, fy: 8, amp: 0.08, ph: 2.3 },
      { fx: 14, fy: -10, amp: 0.06, ph: 5.1 },
      { fx: -6, fy: 15, amp: 0.05, ph: 1.2 },
    ];

    const strength = 0.22;
    for (let y = 0; y < S; y++) {
      const v = y / S;
      for (let x = 0; x < S; x++) {
        const u = x / S;
        let dhdu = 0, dhdv = 0;
        for (let i = 0; i < waves.length; i++) {
          const w = waves[i];
          const arg = PI2 * (w.fx * u + w.fy * v) + w.ph;
          const dc = Math.cos(arg) * w.amp;
          dhdu += dc * w.fx;
          dhdv += dc * w.fy;
        }
        let nx = -dhdu * strength;
        let ny = -dhdv * strength;
        let nz = 1.0;
        const inv = 1 / Math.hypot(nx, ny, nz);
        nx *= inv;
        ny *= inv;
        nz *= inv;

        const idx = (y * S + x) * 4;
        img.data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
        img.data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        img.data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
        img.data[idx + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);

    const tex = new T3.CanvasTexture(c);
    tex.wrapS = tex.wrapT = T3.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }

  /** 10 Soft radial optical glow texture for emissive lamps, lanterns & windows */
  function createGlowSpriteTexture() {
    const S = 128;
    const c = mkCanvas(S, S);
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    grad.addColorStop(0, 'rgba(255,250,235,1)');
    grad.addColorStop(0.25, 'rgba(255,210,130,0.68)');
    grad.addColorStop(0.6, 'rgba(255,155,70,0.18)');
    grad.addColorStop(1, 'rgba(255,120,40,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, S, S);
    const tex = new T3.CanvasTexture(c);
    tex.colorSpace = T3.SRGBColorSpace;
    return tex;
  }

  return {
    createWoodFloorMaps,
    createRugTexture,
    createAcousticSlatMaps,
    createZoneSignTexture,
    createVideoCardTexture,
    createLiveScreen,
    createTerrainDetailMaps,
    createPineBranchTexture,
    createLeafClusterTexture,
    createGrassBladeTexture,
    createFlowerTexture,
    createWaterNormalMap,
    createGlowSpriteTexture,
  };
})();
