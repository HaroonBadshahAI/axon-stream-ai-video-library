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

  return {
    createWoodFloorMaps,
    createRugTexture,
    createAcousticSlatMaps,
    createZoneSignTexture,
    createVideoCardTexture,
    createLiveScreen,
  };
})();
