/* Axon Stream AI — High-Quality Mini-Realistic 2.5D + 3D Interactive Library Exploration Game */
{
const cv = document.getElementById('cv');
const stageEl = document.getElementById('stage');
const promptBtn = document.getElementById('interactPrompt');
const exploreBadge = document.getElementById('exploreBadge');
const { CATS, setCat } = window.LIB;

const ZONE_META = [
  { cat: 'All videos', sub: 'Central Studio Hub', pos: [0, 0, 0.55], rotY: 0, lookAt: [0, 0, 0.55] },
  { cat: 'Claude', sub: 'AI Research Desk', pos: [-6.1, 0, -2.0], rotY: 0.92, lookAt: [-6.1, 0, -2.0] },
  { cat: 'GitHub', sub: 'Code & Server Vault', pos: [-3.5, 0, -5.1], rotY: 0.45, lookAt: [-3.5, 0, -5.1] },
  { cat: 'AI tools', sub: 'Synth & Bot Lab', pos: [0.0, 0, -5.8], rotY: 0.0, lookAt: [0.0, 0, -5.8] },
  { cat: 'YouTube growth', sub: 'Analytics Control Wall', pos: [3.5, 0, -5.1], rotY: -0.45, lookAt: [3.5, 0, -5.1] },
  { cat: 'Video animation', sub: 'Cinema Director Bay', pos: [6.1, 0, -2.0], rotY: -0.92, lookAt: [6.1, 0, -2.0] },
  { cat: 'Gaming', sub: 'Neon Arcade Lounge', pos: [5.0, 0, 2.85], rotY: -0.78, lookAt: [5.0, 0, 2.85] },
];

const run = () => {
  K.toy();
  const { pos, logo3, logoRun, blink, INK } = K;
  const Tex = window.WorldTex;

  // ==================== RENDERER & CINEMATIC STUDIO LIGHTING ====================
  const r = new T3.WebGLRenderer({ canvas: cv, alpha: false, antialias: true, powerPreference: 'high-performance' });
  r.shadowMap.enabled = true;
  r.shadowMap.type = T3.PCFSoftShadowMap;
  r.toneMapping = T3.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.08;
  r.outputColorSpace = T3.SRGBColorSpace;

  const scene = new T3.Scene();
  const bgCol = new T3.Color('#201915');
  scene.background = bgCol;
  scene.fog = new T3.FogExp2('#201915', 0.018);

  const cam = new T3.PerspectiveCamera(27, 1, 0.5, 110);
  const pm = new T3.PMREMGenerator(r);
  scene.environment = pm.fromScene(new T3.RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.52;
  pm.dispose();

  // Warm key sunlight through studio windows + cool fill + warm bounce
  const sun = new T3.DirectionalLight('#ffecd2', 2.4);
  sun.position.set(11, 18, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 2, far: 48 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.035;
  scene.add(sun);

  const hemi = new T3.HemisphereLight('#fff5eb', '#3b2820', 0.72);
  scene.add(hemi);

  const rimLight = new T3.DirectionalLight('#9ec5ff', 0.55);
  rimLight.position.set(-10, 9, -11);
  scene.add(rimLight);

  // Dynamic zone mood accent light that glides smoothly to active station
  const moodLight = new T3.PointLight('#ff8a1f', 2.8, 13, 1.6);
  moodLight.position.set(0, 3.8, 0.5);
  scene.add(moodLight);

  // ==================== SHARED PBR MATERIALS ====================
  const woodMaps = Tex.createWoodFloorMaps();
  const slatMaps = Tex.createAcousticSlatMaps();
  const rugTex = Tex.createRugTexture();

  const MAT = {
    floor: new T3.MeshStandardMaterial({
      map: woodMaps.map,
      bumpMap: woodMaps.bumpMap,
      bumpScale: 0.035,
      roughnessMap: woodMaps.roughnessMap,
      roughness: 0.62,
      metalness: 0.04,
    }),
    walnut: new T3.MeshStandardMaterial({ color: '#5c3a24', roughness: 0.52, metalness: 0.05 }),
    oak: new T3.MeshStandardMaterial({ color: '#b57c4a', roughness: 0.56, metalness: 0.04 }),
    darkSteel: new T3.MeshStandardMaterial({ color: '#242730', roughness: 0.34, metalness: 0.78 }),
    brushedAlu: new T3.MeshStandardMaterial({ color: '#c8cfd9', roughness: 0.28, metalness: 0.86 }),
    brass: new T3.MeshStandardMaterial({ color: '#e0a94c', roughness: 0.24, metalness: 0.88 }),
    porcelain: new T3.MeshPhysicalMaterial({ color: '#faf6f0', roughness: 0.18, clearcoat: 0.85, clearcoatRoughness: 0.12 }),
    glass: new T3.MeshPhysicalMaterial({ color: '#cfe8ff', roughness: 0.06, metalness: 0.05, transparent: true, opacity: 0.34, clearcoat: 1 }),
    creamPlaster: new T3.MeshStandardMaterial({ color: '#efe5d8', roughness: 0.86, metalness: 0.0 }),
    darkFabric: new T3.MeshStandardMaterial({ color: '#2c2735', roughness: 0.9, metalness: 0.0 }),
    terracotta: new T3.MeshStandardMaterial({ color: '#c86442', roughness: 0.72, metalness: 0.02 }),
    leaf: new T3.MeshStandardMaterial({ color: '#327a4d', roughness: 0.58, metalness: 0.02, side: T3.DoubleSide }),
    leafBright: new T3.MeshStandardMaterial({ color: '#479b64', roughness: 0.54, metalness: 0.02, side: T3.DoubleSide }),
    acoustics: new T3.MeshStandardMaterial({ map: slatMaps.map, bumpMap: slatMaps.bumpMap, bumpScale: 0.05, roughness: 0.65, metalness: 0.04 }),
  };

  const mkMesh = (geo, mat, opts = {}) => {
    const m = new T3.Mesh(geo, mat);
    m.castShadow = opts.cast !== false;
    m.receiveShadow = opts.receive !== false;
    if (opts.at) m.position.set(...opts.at);
    if (opts.rot) m.rotation.set(...opts.rot);
    if (opts.scale) m.scale.set(...opts.scale);
    return m;
  };

  // ==================== ARCHITECTURAL MINIATURE DIORAMA FLOOR & WALLS ====================
  const FLOOR_R = 10.2;
  const world = new T3.Group();
  scene.add(world);

  // Sculpted wooden diorama base slab (warm oak top + beveled walnut rim)
  const floorTop = mkMesh(new T3.CylinderGeometry(FLOOR_R, FLOOR_R + 0.15, 0.42, 72), MAT.floor, {
    at: [0, -0.21, 0],
    cast: false,
    receive: true,
  });
  floorTop.name = 'walkableFloor';
  world.add(floorTop);

  // Decorative walnut outer trim ring
  const trimRing = mkMesh(new T3.TorusGeometry(FLOOR_R + 0.02, 0.16, 14, 72), MAT.walnut, {
    at: [0, -0.04, 0],
    rot: [Math.PI / 2, 0, 0],
    cast: false,
  });
  world.add(trimRing);

  // Subtle ambient shadow beneath the diorama platform
  const underShadow = mkMesh(
    new T3.CircleGeometry(FLOOR_R + 3.2, 48),
    new T3.MeshBasicMaterial({ color: '#0d0907', transparent: true, opacity: 0.55 }),
    { at: [0, -0.45, 0], rot: [-Math.PI / 2, 0, 0], cast: false, receive: false }
  );
  world.add(underShadow);

  // Central woven studio rug
  const rug = mkMesh(
    new T3.CylinderGeometry(3.05, 3.08, 0.028, 64),
    new T3.MeshStandardMaterial({ map: rugTex, roughness: 0.92, metalness: 0 }),
    { at: [0, 0.014, 0.55], cast: false, receive: true }
  );
  world.add(rug);

  // Curved architectural studio diorama back wall (semi-arc from -145 deg to +145 deg around back -Z)
  const wallGroup = new T3.Group();
  world.add(wallGroup);

  const wallArcLen = Math.PI * 1.16;
  const wallStart = Math.PI - wallArcLen / 2;
  const wallR = FLOOR_R - 0.35;

  // Inner acoustic slat wall
  const innerWallGeo = new T3.CylinderGeometry(wallR, wallR, 4.4, 48, 1, true, wallStart, wallArcLen);
  const innerWall = mkMesh(innerWallGeo, MAT.acoustics, { at: [0, 2.2, 0], cast: false, receive: true });
  innerWall.material.side = T3.BackSide;
  wallGroup.add(innerWall);

  // Outer warm plaster shell & top cornice cap
  const outerWallGeo = new T3.CylinderGeometry(wallR + 0.32, wallR + 0.32, 4.5, 48, 1, true, wallStart, wallArcLen);
  const outerWall = mkMesh(outerWallGeo, MAT.creamPlaster, { at: [0, 2.25, 0], cast: true, receive: true });
  wallGroup.add(outerWall);

  // Baseboard molding + upper warm LED cove strip along the curved wall
  const covePts = [];
  for (let i = 0; i <= 36; i++) {
    const a = wallStart + (i / 36) * wallArcLen;
    covePts.push(new T3.Vector3(Math.sin(a) * (wallR - 0.06), 4.15, Math.cos(a) * (wallR - 0.06)));
  }
  const coveTube = mkMesh(
    new T3.TubeGeometry(new T3.CatmullRomCurve3(covePts), 40, 0.055, 8, false),
    new T3.MeshBasicMaterial({ color: '#ffdfad' }),
    { cast: false, receive: false }
  );
  wallGroup.add(coveTube);

  // Built-in miniature studio bookshelves along the curved wall
  const buildBookshelf = (angle) => {
    const g = new T3.Group();
    const rPos = wallR - 0.42;
    g.position.set(Math.sin(angle) * rPos, 0, Math.cos(angle) * rPos);
    g.rotation.y = angle + Math.PI;

    // Shelf frame (open front: left/right/top/bottom + thin dark back panel so all books & LEDs shine!)
    g.add(
      mkMesh(new T3.BoxGeometry(2.14, 3.16, 0.08), MAT.walnut, { at: [0, 1.58, -0.19] }),
      mkMesh(new T3.BoxGeometry(1.98, 2.98, 0.04), new T3.MeshStandardMaterial({ color: '#2b1c14', roughness: 0.85 }), { at: [0, 1.58, -0.14], cast: false }),
      mkMesh(new T3.RoundedBoxGeometry(0.1, 3.16, 0.46, 1, 0.02), MAT.walnut, { at: [-1.02, 1.58, 0] }),
      mkMesh(new T3.RoundedBoxGeometry(0.1, 3.16, 0.46, 1, 0.02), MAT.walnut, { at: [1.02, 1.58, 0] }),
      mkMesh(new T3.RoundedBoxGeometry(2.18, 0.12, 0.5, 1, 0.02), MAT.walnut, { at: [0, 3.14, 0] }),
      mkMesh(new T3.RoundedBoxGeometry(2.14, 0.14, 0.46, 1, 0.02), MAT.walnut, { at: [0, 0.07, 0] })
    );
    const bookColors = ['#e05d44', '#f0a830', '#4f9fd8', '#7d6ee6', '#3fb38c', '#e6d5c1', '#c94c6e', '#2d3a55'];
    for (let s = 0; s < 4; s++) {
      const sy = 0.48 + s * 0.72;
      g.add(mkMesh(new T3.BoxGeometry(2.02, 0.06, 0.44), MAT.oak, { at: [0, sy, 0.02] }));
      // Warm LED strip under each shelf
      g.add(mkMesh(new T3.BoxGeometry(1.85, 0.018, 0.03), new T3.MeshBasicMaterial({ color: '#ffe5b4' }), { at: [0, sy - 0.04, 0.16], cast: false }));
      // Mini books row
      let bx = -0.84;
      for (let b = 0; b < 11 && bx < 0.76; b++) {
        const bw = 0.08 + rnd(s * 17 + b * 7 + angle * 10) * 0.07;
        const bh = 0.34 + rnd(s * 23 + b * 11) * 0.22;
        const col = bookColors[(s * 5 + b * 3) % bookColors.length];
        const lean = b === 9 ? 0.22 : 0;
        g.add(mkMesh(
          new T3.RoundedBoxGeometry(bw, bh, 0.26, 1, 0.012),
          new T3.MeshStandardMaterial({ color: col, roughness: 0.7 }),
          { at: [bx + bw / 2, sy + 0.03 + bh / 2, 0.06], rot: [0, 0, lean] }
        ));
        bx += bw + 0.025;
      }
    }
    return g;
  };
  wallGroup.add(buildBookshelf(Math.PI - 0.56), buildBookshelf(Math.PI + 0.56));

  // Soft sunlit studio window panels + warm volumetric light shafts
  const buildSunWindow = (angle) => {
    const g = new T3.Group();
    const rPos = wallR - 0.1;
    g.position.set(Math.sin(angle) * rPos, 2.35, Math.cos(angle) * rPos);
    g.rotation.y = angle + Math.PI;
    g.add(
      mkMesh(new T3.RoundedBoxGeometry(1.55, 2.35, 0.14, 2, 0.04), MAT.walnut, { cast: false }),
      mkMesh(new T3.PlaneGeometry(1.36, 2.16), new T3.MeshBasicMaterial({ color: '#fff3d6' }), { at: [0, 0, 0.08], cast: false, receive: false })
    );
    // Window mullions
    g.add(
      mkMesh(new T3.BoxGeometry(0.06, 2.2, 0.12), MAT.walnut, { at: [0, 0, 0.07], cast: false }),
      mkMesh(new T3.BoxGeometry(1.4, 0.06, 0.12), MAT.walnut, { at: [0, 0.2, 0.07], cast: false })
    );
    // Subtle volumetric sunbeam cone
    const beamMat = new T3.MeshBasicMaterial({
      color: '#ffe8b6',
      transparent: true,
      opacity: 0.065,
      blending: T3.AdditiveBlending,
      depthWrite: false,
      side: T3.DoubleSide,
    });
    const beam = mkMesh(new T3.ConeGeometry(1.45, 5.2, 18, 1, true), beamMat, {
      at: [0, -1.4, 2.1],
      rot: [-0.72, 0, 0],
      cast: false,
      receive: false,
    });
    g.add(beam);
    return g;
  };
  wallGroup.add(buildSunWindow(Math.PI - 1.18), buildSunWindow(Math.PI + 1.18));

  // Helper: Sculpted organic potted studio plant (curved leaves + ceramic planter)
  const buildPlant = (scale = 1) => {
    const g = new T3.Group();
    const potPts = [
      new T3.Vector2(0.0, 0.0),
      new T3.Vector2(0.28, 0.0),
      new T3.Vector2(0.36, 0.42),
      new T3.Vector2(0.33, 0.56),
      new T3.Vector2(0.38, 0.62),
      new T3.Vector2(0.31, 0.62),
      new T3.Vector2(0.29, 0.5),
    ];
    g.add(
      mkMesh(new T3.LatheGeometry(potPts, 24), MAT.terracotta),
      mkMesh(new T3.CircleGeometry(0.3, 18), new T3.MeshStandardMaterial({ color: '#3b2618', roughness: 0.95 }), { at: [0, 0.53, 0], rot: [-Math.PI / 2, 0, 0], cast: false })
    );
    // Organic stem & curved leaves
    const leafShape = new T3.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.22, 0.16, 0.18, 0.45);
    leafShape.quadraticCurveTo(0.06, 0.64, 0, 0.72);
    leafShape.quadraticCurveTo(-0.06, 0.64, -0.18, 0.45);
    leafShape.quadraticCurveTo(-0.22, 0.16, 0, 0);
    const leafGeo = new T3.ShapeGeometry(leafShape, 8);

    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + (i % 2) * 0.25;
      const h = 0.55 + (i % 3) * 0.28;
      const stemCurve = new T3.QuadraticBezierCurve3(
        new T3.Vector3(0, 0.5, 0),
        new T3.Vector3(Math.cos(a) * 0.12, h * 0.82, Math.sin(a) * 0.12),
        new T3.Vector3(Math.cos(a) * 0.34, h + 0.18, Math.sin(a) * 0.34)
      );
      g.add(mkMesh(new T3.TubeGeometry(stemCurve, 10, 0.018, 6, false), MAT.leaf));
      const lf = mkMesh(leafGeo, i % 2 ? MAT.leafBright : MAT.leaf, {
        at: [Math.cos(a) * 0.32, h + 0.16, Math.sin(a) * 0.32],
        rot: [0.65 + (i % 3) * 0.14, -a + Math.PI / 2, 0],
        scale: [0.75 + (i % 2) * 0.25, 0.75 + (i % 2) * 0.25, 1],
      });
      g.add(lf);
    }
    g.scale.setScalar(scale);
    return g;
  };

  world.add(
    pos(buildPlant(1.15), -7.9, 0, 0.8),
    pos(buildPlant(0.95), 7.8, 0, 0.6),
    pos(buildPlant(0.82), -1.8, 0, -7.2),
    pos(buildPlant(0.82), 1.8, 0, -7.2)
  );

  // Cozy Studio Reading Corner at [-5.3, 0, 3.0] (balances the Gaming corner!)
  const readingCorner = new T3.Group();
  readingCorner.position.set(-5.3, 0, 3.0);
  readingCorner.rotation.y = 0.7;
  // Sculpted floor lamp with warm fabric shade
  const shadePts = [new T3.Vector2(0.42, 0), new T3.Vector2(0.32, 0.48), new T3.Vector2(0.24, 0.5)];
  readingCorner.add(
    mkMesh(new T3.CylinderGeometry(0.26, 0.28, 0.06, 24), MAT.brass, { at: [-0.9, 0.03, -0.4] }),
    mkMesh(new T3.CylinderGeometry(0.025, 0.03, 2.15, 12), MAT.brass, { at: [-0.9, 1.1, -0.4] }),
    mkMesh(
      new T3.LatheGeometry(shadePts, 28),
      new T3.MeshStandardMaterial({ color: '#fff3dc', emissive: '#ffba66', emissiveIntensity: 0.65, roughness: 0.85, side: T3.DoubleSide }),
      { at: [-0.9, 1.95, -0.4], cast: false }
    ),
    // Cozy leather pouf ottoman
    mkMesh(new T3.CylinderGeometry(0.58, 0.54, 0.42, 28), new T3.MeshStandardMaterial({ color: '#a85a3a', roughness: 0.68 }), { at: [0.15, 0.21, 0.1] }),
    mkMesh(new T3.TorusGeometry(0.56, 0.04, 10, 28), new T3.MeshStandardMaterial({ color: '#8f482c', roughness: 0.72 }), { at: [0.15, 0.4, 0.1], rot: [Math.PI / 2, 0, 0] }),
    // Mini side table + stacked art books
    mkMesh(new T3.CylinderGeometry(0.42, 0.42, 0.05, 24), MAT.oak, { at: [-0.35, 0.56, -0.3] }),
    mkMesh(new T3.CylinderGeometry(0.04, 0.05, 0.56, 12), MAT.darkSteel, { at: [-0.35, 0.28, -0.3] }),
    mkMesh(new T3.RoundedBoxGeometry(0.36, 0.07, 0.26, 1, 0.015), new T3.MeshStandardMaterial({ color: '#3b6ea5', roughness: 0.65 }), { at: [-0.35, 0.62, -0.3], rot: [0, 0.2, 0] }),
    mkMesh(new T3.RoundedBoxGeometry(0.32, 0.06, 0.23, 1, 0.015), new T3.MeshStandardMaterial({ color: '#e59a3a', roughness: 0.65 }), { at: [-0.35, 0.685, -0.3], rot: [0, -0.35, 0] })
  );
  const readingLight = new T3.PointLight('#ffca80', 1.4, 6, 1.8);
  readingLight.position.set(-0.9, 1.9, -0.4);
  readingCorner.add(readingLight);
  world.add(readingCorner);

  // ==================== 7 HIGH-CRAFT MINI-REALISTIC STUDIO STATIONS ====================
  const liveScreens = [];
  const stationClickables = [];
  const stationAnim = {};
  const zoneRings = [];
  const zoneSigns = [];
  const discoveredZones = new Set([0]);

  const makeZonePedestal = (idx, accentHex, radius = 1.48) => {
    const g = new T3.Group();
    const meta = ZONE_META[idx];
    g.position.set(...meta.pos);

    // Subtle circular inlay ring on the wooden floor
    const ringMat = new T3.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: idx === 0 ? 0.65 : 0.24,
      side: T3.DoubleSide,
    });
    const ringMesh = mkMesh(new T3.RingGeometry(radius - 0.09, radius, 48), ringMat, {
      at: [0, 0.022, 0],
      rot: [-Math.PI / 2, 0, 0],
      cast: false,
      receive: false,
    });
    g.add(ringMesh);
    zoneRings[idx] = { mesh: ringMesh, mat: ringMat, baseR: radius };

    // 2.5D Floating Tactile Zone Signboard
    const signTex = Tex.createZoneSignTexture(meta.cat, meta.sub, accentHex, '0 videos', idx === 0);
    const signMat = new T3.MeshBasicMaterial({ map: signTex, transparent: true, depthWrite: false });
    const signMesh = new T3.Mesh(new T3.PlaneGeometry(2.35, 0.88), signMat);
    signMesh.position.set(0, idx === 0 ? 3.25 : 2.95, 0);
    signMesh.userData = { zoneIdx: idx, isStation: true };
    g.add(signMesh);
    zoneSigns[idx] = { mesh: signMesh, mat: signMat, baseY: signMesh.position.y };

    world.add(g);
    return g;
  };

  // --- ZONE 0: ALL VIDEOS (Central Axon Stream AI Holographic Pedestal) ---
  {
    const g = makeZonePedestal(0, CATS[0][1], 2.25);
    const ped = new T3.Group();
    ped.add(
      mkMesh(new T3.CylinderGeometry(0.88, 1.02, 0.28, 36), MAT.walnut, { at: [0, 0.14, 0] }),
      mkMesh(new T3.CylinderGeometry(0.76, 0.84, 0.14, 36), MAT.brass, { at: [0, 0.35, 0] }),
      mkMesh(new T3.TorusGeometry(0.82, 0.025, 10, 48), new T3.MeshBasicMaterial({ color: '#ff9d3b' }), { at: [0, 0.43, 0], rot: [Math.PI / 2, 0, 0], cast: false })
    );
    const logoHolder = new T3.Group();
    logoHolder.position.set(0, 1.32, 0);
    logoHolder.scale.setScalar(0.32);
    const L = logo3();
    logoHolder.add(L);
    ped.add(logoHolder);
    g.add(ped);
    ped.traverse((o) => { o.userData.zoneIdx = 0; o.userData.isStation = true; });
    stationClickables.push(ped, zoneSigns[0].mesh);
    stationAnim.logo = L;
    stationAnim.logoHolder = logoHolder;
  }

  // --- ZONE 1: CLAUDE (Walnut AI Research Desk + Ultrawide Monitor + Warm Lamp + Coffee Steam) ---
  {
    const g = makeZonePedestal(1, CATS[1][1], 1.72);
    const desk = new T3.Group();
    desk.rotation.y = ZONE_META[1].rotY;

    // Walnut desktop + curved metal hairpin legs
    desk.add(mkMesh(new T3.RoundedBoxGeometry(2.35, 0.1, 1.12, 2, 0.03), MAT.walnut, { at: [0, 0.92, 0] }));
    for (const [lx, lz] of [[-1.02, -0.44], [1.02, -0.44], [-1.02, 0.44], [1.02, 0.44]]) {
      desk.add(mkMesh(new T3.CylinderGeometry(0.032, 0.022, 0.9, 10), MAT.darkSteel, { at: [lx, 0.45, lz] }));
    }
    // Ultrawide studio monitor with live animated prompt screen
    const claudeScreen = Tex.createLiveScreen('claude', CATS[1][1]);
    liveScreens.push(claudeScreen);
    desk.add(
      mkMesh(new T3.CylinderGeometry(0.18, 0.22, 0.04, 20), MAT.brushedAlu, { at: [0, 0.99, -0.22] }),
      mkMesh(new T3.RoundedBoxGeometry(0.08, 0.42, 0.06, 2, 0.02), MAT.brushedAlu, { at: [0, 1.2, -0.26] }),
      mkMesh(new T3.RoundedBoxGeometry(1.42, 0.78, 0.07, 2, 0.03), MAT.darkSteel, { at: [0, 1.56, -0.2] }),
      mkMesh(new T3.PlaneGeometry(1.32, 0.68), new T3.MeshBasicMaterial({ map: claudeScreen.tex }), { at: [0, 1.56, -0.16], cast: false })
    );
    // Mechanical keyboard + mouse pad + mouse
    desk.add(
      mkMesh(new T3.RoundedBoxGeometry(0.76, 0.035, 0.26, 1, 0.012), MAT.porcelain, { at: [-0.08, 0.99, 0.18] }),
      mkMesh(new T3.CapsuleGeometry(0.04, 0.05, 6, 12), MAT.porcelain, { at: [0.5, 0.99, 0.2], rot: [Math.PI / 2, 0, 0] })
    );
    // Articulated brass architect lamp
    desk.add(
      mkMesh(new T3.CylinderGeometry(0.14, 0.16, 0.04, 18), MAT.brass, { at: [-0.88, 0.99, -0.2] }),
      mkMesh(new T3.CylinderGeometry(0.018, 0.018, 0.56, 8), MAT.brass, { at: [-0.88, 1.26, -0.22], rot: [0.18, 0, -0.25] }),
      mkMesh(new T3.ConeGeometry(0.18, 0.24, 20), MAT.darkSteel, { at: [-0.74, 1.58, -0.14], rot: [0.2, 0, -0.5] }),
      mkMesh(new T3.SphereGeometry(0.075, 14, 12), new T3.MeshBasicMaterial({ color: '#ffe8b6' }), { at: [-0.71, 1.5, -0.12], cast: false })
    );
    // Ceramic mug + stacked notebooks + steam particles
    desk.add(
      mkMesh(new T3.CylinderGeometry(0.085, 0.075, 0.18, 18), MAT.terracotta, { at: [0.85, 1.06, 0.14] }),
      mkMesh(new T3.TorusGeometry(0.055, 0.016, 8, 16), MAT.terracotta, { at: [0.94, 1.06, 0.14] }),
      mkMesh(new T3.RoundedBoxGeometry(0.38, 0.05, 0.28, 1, 0.01), new T3.MeshStandardMaterial({ color: '#b79cff', roughness: 0.7 }), { at: [-0.82, 1.0, 0.22], rot: [0, 0.18, 0] })
    );
    const steam = [];
    for (let i = 0; i < 4; i++) {
      const sp = mkMesh(
        new T3.SphereGeometry(0.045, 8, 8),
        new T3.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35 }),
        { at: [0.85, 1.22 + i * 0.14, 0.14], cast: false }
      );
      desk.add(sp);
      steam.push(sp);
    }
    stationAnim.steam = steam;

    // Mini creator chair tucked slightly forward
    desk.add(
      mkMesh(new T3.CylinderGeometry(0.04, 0.04, 0.44, 10), MAT.darkSteel, { at: [0, 0.26, 0.82] }),
      mkMesh(new T3.RoundedBoxGeometry(0.62, 0.1, 0.56, 2, 0.04), MAT.darkFabric, { at: [0, 0.52, 0.82] }),
      mkMesh(new T3.RoundedBoxGeometry(0.58, 0.64, 0.1, 2, 0.04), MAT.darkFabric, { at: [0, 0.88, 1.06] })
    );

    g.add(desk);
    desk.traverse((o) => { o.userData.zoneIdx = 1; o.userData.isStation = true; });
    stationClickables.push(desk, zoneSigns[1].mesh);
  }

  // --- ZONE 2: GITHUB (Glass-Front Server Vault + Blinking LEDs + Branching Commit Sculpture) ---
  {
    const g = makeZonePedestal(2, CATS[2][1], 1.62);
    const vault = new T3.Group();
    vault.rotation.y = ZONE_META[2].rotY;

    // Brushed steel server cabinet + glass front door
    vault.add(
      mkMesh(new T3.RoundedBoxGeometry(1.38, 2.22, 1.02, 2, 0.05), MAT.darkSteel, { at: [0, 1.11, 0] }),
      mkMesh(new T3.PlaneGeometry(1.16, 1.98), MAT.glass, { at: [0, 1.11, 0.52], cast: false })
    );
    // Server rack blades + animated LED dots
    const leds = [];
    for (let u = 0; u < 6; u++) {
      const uy = 0.36 + u * 0.31;
      vault.add(mkMesh(new T3.RoundedBoxGeometry(1.14, 0.22, 0.08, 1, 0.02), new T3.MeshStandardMaterial({ color: '#181c28', roughness: 0.4, metalness: 0.7 }), { at: [0, uy, 0.46] }));
      for (let j = 0; j < 4; j++) {
        const lm = new T3.MeshBasicMaterial({ color: j % 2 === 0 ? '#7db4ff' : '#38f5b8' });
        const dot = mkMesh(new T3.SphereGeometry(0.026, 8, 8), lm, { at: [-0.36 + j * 0.14, uy, 0.51], cast: false });
        vault.add(dot);
        leds.push({ mat: lm, seed: u * 7 + j * 3 });
      }
    }
    stationAnim.leds = leds;

    // Glowing holographic 3D Git commit branch sculpture on top of the rack
    const branchPts = [new T3.Vector3(-0.35, 2.26, 0), new T3.Vector3(-0.35, 2.65, 0), new T3.Vector3(0.15, 2.88, 0.12), new T3.Vector3(0.35, 3.05, 0)];
    vault.add(
      mkMesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(branchPts), 18, 0.032, 8, false), new T3.MeshBasicMaterial({ color: '#7db4ff' }), { cast: false }),
      mkMesh(new T3.SphereGeometry(0.09, 14, 12), new T3.MeshBasicMaterial({ color: '#a8d1ff' }), { at: [-0.35, 2.42, 0], cast: false }),
      mkMesh(new T3.SphereGeometry(0.09, 14, 12), new T3.MeshBasicMaterial({ color: '#7db4ff' }), { at: [0.12, 2.86, 0.11], cast: false }),
      mkMesh(new T3.SphereGeometry(0.11, 14, 12), new T3.MeshBasicMaterial({ color: '#38f5b8' }), { at: [0.35, 3.05, 0], cast: false })
    );
    // Side repo binder crate
    vault.add(
      mkMesh(new T3.RoundedBoxGeometry(0.68, 0.52, 0.58, 2, 0.04), MAT.oak, { at: [1.08, 0.26, 0.14] }),
      mkMesh(new T3.RoundedBoxGeometry(0.12, 0.42, 0.44, 1, 0.015), new T3.MeshStandardMaterial({ color: '#7db4ff', roughness: 0.6 }), { at: [0.92, 0.42, 0.14] }),
      mkMesh(new T3.RoundedBoxGeometry(0.12, 0.44, 0.44, 1, 0.015), new T3.MeshStandardMaterial({ color: '#f5b841', roughness: 0.6 }), { at: [1.08, 0.44, 0.14] })
    );

    g.add(vault);
    vault.traverse((o) => { o.userData.zoneIdx = 2; o.userData.isStation = true; });
    stationClickables.push(vault, zoneSigns[2].mesh);
  }

  // --- ZONE 3: AI TOOLS (Synth Lab Workbench + Sleek Porcelain Companion Bot + Oscilloscope) ---
  {
    const g = makeZonePedestal(3, CATS[3][1], 1.72);
    const lab = new T3.Group();

    // Steel & oak robotics bench
    lab.add(mkMesh(new T3.RoundedBoxGeometry(2.3, 0.12, 1.1, 2, 0.03), MAT.oak, { at: [0, 0.88, 0] }));
    for (const [lx, lz] of [[-1.0, -0.44], [1.0, -0.44], [-1.0, 0.44], [1.0, 0.44]]) {
      lab.add(mkMesh(new T3.RoundedBoxGeometry(0.08, 0.88, 0.08, 1, 0.02), MAT.darkSteel, { at: [lx, 0.44, lz] }));
    }

    // Mini-realistic Porcelain & Titanium Companion Bot (LatheGeometry sculpted body + glass visor)
    const bot = new T3.Group();
    bot.position.set(0.05, 0.94, 0.05);
    const torsoPts = [
      new T3.Vector2(0.0, 0.0),
      new T3.Vector2(0.24, 0.02),
      new T3.Vector2(0.32, 0.25),
      new T3.Vector2(0.28, 0.54),
      new T3.Vector2(0.15, 0.62),
      new T3.Vector2(0.0, 0.62),
    ];
    bot.add(
      mkMesh(new T3.LatheGeometry(torsoPts, 28), MAT.porcelain),
      mkMesh(new T3.TorusGeometry(0.34, 0.028, 10, 32), new T3.MeshBasicMaterial({ color: '#4fdcc8' }), { at: [0, 0.22, 0], rot: [Math.PI / 2, 0, 0], cast: false })
    );
    const botHead = new T3.Group();
    botHead.position.set(0, 0.96, 0);
    botHead.add(
      mkMesh(new T3.SphereGeometry(0.36, 28, 22), MAT.porcelain, { scale: [1.12, 0.88, 0.95] }),
      mkMesh(new T3.SphereGeometry(0.31, 24, 18), new T3.MeshPhysicalMaterial({ color: '#101826', roughness: 0.08, clearcoat: 1 }), { at: [0, 0.0, 0.1], scale: [1.05, 0.62, 0.72] }),
      mkMesh(new T3.CylinderGeometry(0.022, 0.022, 0.22, 8), MAT.brass, { at: [0, 0.38, 0] }),
      mkMesh(new T3.SphereGeometry(0.06, 12, 10), new T3.MeshBasicMaterial({ color: '#4fdcc8' }), { at: [0, 0.51, 0], cast: false })
    );
    const botEyes = [];
    for (const s of [-1, 1]) {
      const eye = mkMesh(new T3.CapsuleGeometry(0.036, 0.055, 6, 10), new T3.MeshBasicMaterial({ color: '#6fffe9' }), { at: [s * 0.12, 0.01, 0.34], cast: false });
      botHead.add(eye);
      botEyes.push(eye);
    }
    bot.add(botHead);
    // Floating sculpted hands
    const botArmL = mkMesh(new T3.CapsuleGeometry(0.075, 0.22, 8, 14), MAT.brushedAlu, { at: [-0.42, 0.38, 0.06], rot: [0, 0, 0.35] });
    const botArmR = mkMesh(new T3.CapsuleGeometry(0.075, 0.22, 8, 14), MAT.brushedAlu, { at: [0.42, 0.38, 0.06], rot: [0, 0, -0.35] });
    bot.add(botArmL, botArmR);
    lab.add(bot);
    stationAnim.bot = { root: bot, head: botHead, armR: botArmR, eyes: botEyes };

    // Live Oscilloscope display + glass cloche dome
    const synthScreen = Tex.createLiveScreen('synth', CATS[3][1]);
    liveScreens.push(synthScreen);
    lab.add(
      mkMesh(new T3.RoundedBoxGeometry(0.72, 0.52, 0.28, 2, 0.03), MAT.darkSteel, { at: [-0.74, 1.2, -0.14], rot: [0, 0.25, 0] }),
      mkMesh(new T3.PlaneGeometry(0.6, 0.38), new T3.MeshBasicMaterial({ map: synthScreen.tex }), { at: [-0.71, 1.2, 0.01], rot: [0, 0.25, 0], cast: false }),
      mkMesh(new T3.CylinderGeometry(0.24, 0.26, 0.06, 24), MAT.walnut, { at: [0.78, 0.97, -0.05] }),
      mkMesh(new T3.SphereGeometry(0.21, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.65), MAT.glass, { at: [0.78, 1.12, -0.05], cast: false }),
      mkMesh(new T3.OctahedronGeometry(0.09, 0), new T3.MeshBasicMaterial({ color: '#4fdcc8' }), { at: [0.78, 1.14, -0.05], cast: false })
    );

    g.add(lab);
    lab.traverse((o) => { o.userData.zoneIdx = 3; o.userData.isStation = true; });
    stationClickables.push(lab, zoneSigns[3].mesh);
  }

  // --- ZONE 4: YOUTUBE GROWTH (Gold Play Button Wall + Glowing 3D Bar Console + Ring Light) ---
  {
    const g = makeZonePedestal(4, CATS[4][1], 1.66);
    const yt = new T3.Group();
    yt.rotation.y = ZONE_META[4].rotY;

    // Dark slate console + 5 translucent glowing growth bars
    yt.add(mkMesh(new T3.RoundedBoxGeometry(1.78, 0.72, 0.9, 2, 0.05), MAT.darkSteel, { at: [0, 0.36, 0] }));
    const barCols = ['#ff6b6b', '#ff8f8f', '#ffb36b', '#ffd166', '#4fdcc8'];
    const ytBars = [];
    for (let i = 0; i < 5; i++) {
      const bGeo = new T3.RoundedBoxGeometry(0.22, 1.0, 0.22, 2, 0.03);
      bGeo.translate(0, 0.5, 0);
      const bMat = new T3.MeshPhysicalMaterial({
        color: barCols[i],
        emissive: barCols[i],
        emissiveIntensity: 0.35,
        roughness: 0.2,
        clearcoat: 0.9,
      });
      const bar = mkMesh(bGeo, bMat, { at: [-0.6 + i * 0.3, 0.72, 0.08] });
      yt.add(bar);
      ytBars.push(bar);
    }
    stationAnim.ytBars = ytBars;

    // Walnut Display Stand with Framed Gold Play Button Plaque
    yt.add(
      mkMesh(new T3.RoundedBoxGeometry(1.22, 1.56, 0.14, 2, 0.04), MAT.walnut, { at: [0, 1.48, -0.34] }),
      mkMesh(new T3.RoundedBoxGeometry(0.92, 0.66, 0.08, 2, 0.08), MAT.brass, { at: [0, 1.72, -0.25] }),
      mkMesh(new T3.ConeGeometry(0.18, 0.26, 3), MAT.porcelain, { at: [0.02, 1.72, -0.18], rot: [0, 0, -Math.PI / 2] })
    );

    // Creator Ring Light on Aluminum Tripod
    const ringTripod = new T3.Group();
    ringTripod.position.set(1.16, 0, 0.26);
    ringTripod.rotation.y = -0.5;
    ringTripod.add(
      mkMesh(new T3.CylinderGeometry(0.026, 0.032, 1.65, 10), MAT.darkSteel, { at: [0, 0.92, 0] }),
      mkMesh(new T3.TorusGeometry(0.36, 0.042, 14, 36), new T3.MeshBasicMaterial({ color: '#fff8ee' }), { at: [0, 2.02, 0], cast: false }),
      mkMesh(new T3.TorusGeometry(0.36, 0.055, 10, 36), MAT.darkSteel, { at: [0, 2.02, -0.02] })
    );
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      ringTripod.add(mkMesh(new T3.CylinderGeometry(0.018, 0.018, 0.56, 8), MAT.darkSteel, { at: [Math.cos(a) * 0.18, 0.22, Math.sin(a) * 0.18], rot: [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5] }));
    }
    yt.add(ringTripod);

    g.add(yt);
    yt.traverse((o) => { o.userData.zoneIdx = 4; o.userData.isStation = true; });
    stationClickables.push(yt, zoneSigns[4].mesh);
  }

  // --- ZONE 5: VIDEO ANIMATION (Cinema Camera on Tripod + Articulated Clapperboard + Timeline Monitor) ---
  {
    const g = makeZonePedestal(5, CATS[5][1], 1.72);
    const cine = new T3.Group();
    cine.rotation.y = ZONE_META[5].rotY;

    // Cinema Camera Tripod
    const camRig = new T3.Group();
    camRig.position.set(-0.35, 0, 0.1);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + 0.4;
      camRig.add(mkMesh(new T3.CylinderGeometry(0.028, 0.02, 1.28, 8), MAT.brushedAlu, { at: [Math.cos(a) * 0.28, 0.58, Math.sin(a) * 0.28], rot: [Math.sin(a) * 0.38, 0, -Math.cos(a) * 0.38] }));
    }
    // Cinema Camera Body + Dual Film Reels + Multi-ring Coated Glass Lens
    const camBody = new T3.Group();
    camBody.position.set(0, 1.32, 0);
    camBody.add(
      mkMesh(new T3.RoundedBoxGeometry(0.56, 0.46, 0.88, 2, 0.05), MAT.darkSteel),
      mkMesh(new T3.CylinderGeometry(0.18, 0.2, 0.34, 24), MAT.brushedAlu, { at: [0, 0, 0.56], rot: [Math.PI / 2, 0, 0] }),
      mkMesh(new T3.CylinderGeometry(0.15, 0.15, 0.04, 24), new T3.MeshPhysicalMaterial({ color: '#38bdf8', roughness: 0.05, metalness: 0.2, clearcoat: 1 }), { at: [0, 0, 0.74], rot: [Math.PI / 2, 0, 0] }),
      mkMesh(new T3.SphereGeometry(0.04, 10, 8), new T3.MeshBasicMaterial({ color: '#ff3b3b' }), { at: [0.22, 0.16, 0.44], cast: false })
    );
    const reel1 = mkMesh(new T3.CylinderGeometry(0.24, 0.24, 0.09, 24), MAT.brass, { at: [0, 0.42, -0.22], rot: [0, 0, Math.PI / 2] });
    const reel2 = mkMesh(new T3.CylinderGeometry(0.24, 0.24, 0.09, 24), MAT.brass, { at: [0, 0.42, 0.24], rot: [0, 0, Math.PI / 2] });
    camBody.add(reel1, reel2);
    // Warm subtle projector lens cone
    camBody.add(mkMesh(
      new T3.ConeGeometry(0.68, 2.2, 20, 1, true),
      new T3.MeshBasicMaterial({ color: '#ffdf8c', transparent: true, opacity: 0.09, blending: T3.AdditiveBlending, depthWrite: false, side: T3.DoubleSide }),
      { at: [0, 0, 1.82], rot: [-Math.PI / 2, 0, 0], cast: false }
    ));
    camRig.add(camBody);
    cine.add(camRig);

    // Director's Clapperboard on Oak Stool + Live Timeline Monitor
    const tlScreen = Tex.createLiveScreen('timeline', CATS[5][1]);
    liveScreens.push(tlScreen);
    cine.add(
      mkMesh(new T3.RoundedBoxGeometry(1.05, 0.72, 0.62, 2, 0.04), MAT.walnut, { at: [0.68, 0.36, -0.1] }),
      mkMesh(new T3.RoundedBoxGeometry(0.96, 0.56, 0.06, 2, 0.02), MAT.darkSteel, { at: [0.68, 1.06, -0.24] }),
      mkMesh(new T3.PlaneGeometry(0.88, 0.48), new T3.MeshBasicMaterial({ map: tlScreen.tex }), { at: [0.68, 1.06, -0.2], cast: false })
    );
    const clapper = new T3.Group();
    clapper.position.set(0.68, 0.74, 0.14);
    clapper.add(mkMesh(new T3.RoundedBoxGeometry(0.58, 0.4, 0.05, 1, 0.015), MAT.darkSteel, { at: [0, 0.2, 0] }));
    const clapArm = new T3.Group();
    clapArm.position.set(-0.29, 0.42, 0);
    clapArm.add(mkMesh(new T3.RoundedBoxGeometry(0.58, 0.09, 0.055, 1, 0.012), MAT.porcelain, { at: [0.29, 0, 0] }));
    for (let s = 0; s < 4; s++) {
      clapArm.add(mkMesh(new T3.BoxGeometry(0.07, 0.095, 0.06), MAT.darkSteel, { at: [0.09 + s * 0.14, 0, 0] }));
    }
    clapper.add(clapArm);
    cine.add(clapper);
    stationAnim.cine = { reel1, reel2, clapArm, camBody, clapBoost: 0 };

    g.add(cine);
    cine.traverse((o) => { o.userData.zoneIdx = 5; o.userData.isStation = true; });
    stationClickables.push(cine, zoneSigns[5].mesh);
  }

  // --- ZONE 6: GAMING (Retro-Modern Wood & Neon Arcade Cabinet + Pro Controller Cushion) ---
  {
    const g = makeZonePedestal(6, CATS[6][1], 1.66);
    const arc = new T3.Group();
    arc.rotation.y = ZONE_META[6].rotY;

    // Arcade Cabinet Body (oak sides + charcoal chassis + glowing marquee + live breakout CRT)
    const arcScreen = Tex.createLiveScreen('arcade', CATS[6][1]);
    liveScreens.push(arcScreen);
    arc.add(
      mkMesh(new T3.RoundedBoxGeometry(1.18, 2.15, 0.92, 2, 0.05), MAT.darkSteel, { at: [0, 1.075, 0] }),
      mkMesh(new T3.RoundedBoxGeometry(0.09, 2.18, 0.98, 2, 0.03), MAT.oak, { at: [-0.6, 1.09, 0.02] }),
      mkMesh(new T3.RoundedBoxGeometry(0.09, 2.18, 0.98, 2, 0.03), MAT.oak, { at: [0.6, 1.09, 0.02] }),
      // Control deck
      mkMesh(new T3.RoundedBoxGeometry(1.14, 0.14, 0.42, 2, 0.03), new T3.MeshStandardMaterial({ color: '#1a2421', roughness: 0.45 }), { at: [0, 0.96, 0.56], rot: [0.16, 0, 0] }),
      // CRT Screen
      mkMesh(new T3.PlaneGeometry(0.96, 0.64), new T3.MeshBasicMaterial({ map: arcScreen.tex }), { at: [0, 1.44, 0.47], rot: [-0.14, 0, 0], cast: false }),
      // Illuminated Marquee header
      mkMesh(new T3.RoundedBoxGeometry(1.06, 0.24, 0.14, 1, 0.02), new T3.MeshBasicMaterial({ color: '#7fe08f' }), { at: [0, 2.0, 0.46], cast: false }),
      // Joystick & colorful buttons
      mkMesh(new T3.CylinderGeometry(0.02, 0.02, 0.14, 8), MAT.brushedAlu, { at: [-0.28, 1.08, 0.58] }),
      mkMesh(new T3.SphereGeometry(0.055, 14, 12), new T3.MeshPhysicalMaterial({ color: '#ff4757', roughness: 0.15, clearcoat: 1 }), { at: [-0.28, 1.16, 0.58] }),
      mkMesh(new T3.CylinderGeometry(0.042, 0.042, 0.04, 14), new T3.MeshBasicMaterial({ color: '#ffd93d' }), { at: [0.12, 1.04, 0.6] }),
      mkMesh(new T3.CylinderGeometry(0.042, 0.042, 0.04, 14), new T3.MeshBasicMaterial({ color: '#4fdcc8' }), { at: [0.25, 1.04, 0.56] }),
      mkMesh(new T3.CylinderGeometry(0.042, 0.042, 0.04, 14), new T3.MeshBasicMaterial({ color: '#ff6b6b' }), { at: [0.38, 1.04, 0.6] })
    );
    // Velvet ottoman + sculpted controller
    arc.add(
      mkMesh(new T3.CylinderGeometry(0.42, 0.38, 0.44, 24), new T3.MeshStandardMaterial({ color: '#1f4d3a', roughness: 0.85 }), { at: [-1.05, 0.22, 0.34] }),
      mkMesh(new T3.RoundedBoxGeometry(0.46, 0.12, 0.24, 2, 0.05), MAT.porcelain, { at: [-1.05, 0.5, 0.34], rot: [0.2, 0.4, 0] }),
      mkMesh(new T3.SphereGeometry(0.11, 14, 12), MAT.porcelain, { at: [-1.22, 0.48, 0.38], scale: [0.9, 0.65, 1.3] }),
      mkMesh(new T3.SphereGeometry(0.11, 14, 12), MAT.porcelain, { at: [-0.88, 0.48, 0.3], scale: [0.9, 0.65, 1.3] })
    );

    g.add(arc);
    arc.traverse((o) => { o.userData.zoneIdx = 6; o.userData.isStation = true; });
    stationClickables.push(arc, zoneSigns[6].mesh);
  }

  // ==================== 2.5D + 3D LIVE FLOATING VIDEO GALLERY STANDS ====================
  const videoGalleryGroup = new T3.Group();
  world.add(videoGalleryGroup);
  let videoCardObjects = []; // { group, mesh, video, zoneIdx, worldPos, baseY, phase }

  const rebuildVideoGallery = (videos = []) => {
    // Clean up old gallery objects and textures
    for (const item of videoCardObjects) {
      item.tex?.dispose();
      item.mat?.dispose();
    }
    videoCardObjects = [];
    while (videoGalleryGroup.children.length) {
      videoGalleryGroup.remove(videoGalleryGroup.children[0]);
    }

    // Update zone signboard counts
    CATS.forEach(([catName, accent], idx) => {
      const count = idx === 0
        ? videos.length
        : videos.filter((v) => Array.isArray(v.categories) && v.categories.includes(catName)).length;
      const label = `${count} ${count === 1 ? 'video' : 'videos'}`;
      const oldMap = zoneSigns[idx].mat.map;
      zoneSigns[idx].mat.map = Tex.createZoneSignTexture(catName, ZONE_META[idx].sub, accent, label, discoveredZones.has(idx));
      zoneSigns[idx].mat.needsUpdate = true;
      oldMap?.dispose();
    });

    // Place up to 3 real 2.5D video cards per category zone (or 1 inviting "+ Add Idea" card if zone is empty)
    const cardGeo = new T3.PlaneGeometry(0.96, 1.4);
    const frameGeo = new T3.RoundedBoxGeometry(1.02, 1.46, 0.055, 2, 0.04);

    for (let z = 1; z < ZONE_META.length; z++) {
      const [catName, accent] = CATS[z];
      const matching = videos.filter((v) => Array.isArray(v.categories) && v.categories.includes(catName)).slice(0, 3);
      const entries = matching.length > 0 ? matching : [null];
      const center = ZONE_META[z].pos;
      const baseAngle = Math.atan2(-center[0], -center[2]);

      entries.forEach((vid, j) => {
        const spread = entries.length === 1 ? 0 : (j - (entries.length - 1) / 2) * 0.62;
        const dist = 2.02;
        const a = baseAngle + spread;
        const wx = center[0] + Math.sin(a) * dist;
        const wz = center[2] + Math.cos(a) * dist;

        const holder = new T3.Group();
        holder.position.set(wx, 0, wz);

        // Slender brushed-brass display stand
        holder.add(
          mkMesh(new T3.CylinderGeometry(0.18, 0.22, 0.04, 18), MAT.brass, { at: [0, 0.02, 0] }),
          mkMesh(new T3.CylinderGeometry(0.022, 0.022, 0.72, 10), MAT.darkSteel, { at: [0, 0.38, 0] })
        );

        const cardGroup = new T3.Group();
        cardGroup.position.set(0, 1.38, 0);

        const tex = Tex.createVideoCardTexture(vid, accent, () => kick());
        const mat = new T3.MeshBasicMaterial({ map: tex, transparent: true });
        const frame = mkMesh(frameGeo, MAT.darkSteel, { at: [0, 0, -0.032] });
        const face = new T3.Mesh(cardGeo, mat);
        face.position.z = 0.006;

        cardGroup.add(frame, face);
        holder.add(cardGroup);
        videoGalleryGroup.add(holder);

        const meta = {
          group: cardGroup,
          holder,
          mesh: face,
          mat,
          tex,
          video: vid,
          zoneIdx: z,
          worldPos: new T3.Vector3(wx, 0, wz),
          baseY: 1.38,
          phase: z * 1.1 + j * 1.7,
        };
        face.userData = { isVideoCard: true, cardMeta: meta };
        frame.userData = { isVideoCard: true, cardMeta: meta };
        videoCardObjects.push(meta);
      });
    }
    kick();
  };

  // ==================== PLAYABLE MINI-REALISTIC EXPLORER AVATAR ====================
  const player = new T3.Group();
  player.position.set(0, 0, 2.75);
  world.add(player);

  const pBody = new T3.Group();
  player.add(pBody);

  // Soft ground shadow disc under explorer
  const pShadow = mkMesh(
    new T3.CircleGeometry(0.52, 24),
    new T3.MeshBasicMaterial({ color: '#140c07', transparent: true, opacity: 0.34 }),
    { at: [0, 0.025, 0], rot: [-Math.PI / 2, 0, 0], cast: false, receive: false }
  );
  player.add(pShadow);

  const skinMat = new T3.MeshPhysicalMaterial({ color: '#eab696', roughness: 0.48, clearcoat: 0.15 });
  const hoodieMat = new T3.MeshStandardMaterial({ color: '#ff7a24', roughness: 0.78 });
  const pantsMat = new T3.MeshStandardMaterial({ color: '#263147', roughness: 0.82 });
  const hairMat = new T3.MeshStandardMaterial({ color: '#261a14', roughness: 0.72 });
  const shoeMat = new T3.MeshPhysicalMaterial({ color: '#fff8f0', roughness: 0.25, clearcoat: 0.65 });

  // Sculpted hoodie torso (LatheGeometry — organic miniature coat, not a box!)
  const coatPts = [
    new T3.Vector2(0.0, 0.0),
    new T3.Vector2(0.28, 0.02),
    new T3.Vector2(0.32, 0.14),
    new T3.Vector2(0.27, 0.56),
    new T3.Vector2(0.14, 0.68),
    new T3.Vector2(0.0, 0.68),
  ];
  pBody.add(
    mkMesh(new T3.LatheGeometry(coatPts, 24), hoodieMat, { at: [0, 0.52, 0] }),
    mkMesh(new T3.TorusGeometry(0.18, 0.065, 10, 24), new T3.MeshStandardMaterial({ color: '#e86814', roughness: 0.82 }), { at: [0, 1.18, -0.02], rot: [1.4, 0, 0] }),
    // Tiny backpack
    mkMesh(new T3.RoundedBoxGeometry(0.36, 0.42, 0.18, 2, 0.07), MAT.darkSteel, { at: [0, 0.88, -0.25] }),
    mkMesh(new T3.RoundedBoxGeometry(0.26, 0.14, 0.05, 1, 0.02), MAT.brass, { at: [0, 0.8, -0.35] })
  );

  // Head + Hair + Studio Headphones + Expressive Eyes
  const pHead = new T3.Group();
  pHead.position.set(0, 1.24, 0);
  pHead.add(
    mkMesh(new T3.SphereGeometry(0.34, 28, 22), skinMat, { at: [0, 0.3, 0], scale: [1, 1.03, 0.95] }),
    // Soft sculpted hair cap + fringe
    mkMesh(new T3.SphereGeometry(0.365, 24, 18, 0, Math.PI * 2, 0, 1.65), hairMat, { at: [0, 0.34, -0.03], rot: [-0.22, 0, 0] }),
    mkMesh(new T3.SphereGeometry(0.16, 14, 12), hairMat, { at: [-0.14, 0.52, 0.2], scale: [1.1, 0.72, 0.8] }),
    mkMesh(new T3.SphereGeometry(0.18, 14, 12), hairMat, { at: [0.06, 0.55, 0.22], scale: [1.2, 0.68, 0.8] }),
    // Studio headphones
    mkMesh(new T3.TorusGeometry(0.38, 0.036, 10, 32, Math.PI), MAT.porcelain, { at: [0, 0.34, 0] }),
    mkMesh(new T3.CylinderGeometry(0.11, 0.11, 0.09, 18), MAT.brass, { at: [-0.38, 0.3, 0], rot: [0, 0, Math.PI / 2] }),
    mkMesh(new T3.CylinderGeometry(0.11, 0.11, 0.09, 18), MAT.brass, { at: [0.38, 0.3, 0], rot: [0, 0, Math.PI / 2] })
  );
  const pEyes = [];
  for (const s of [-1, 1]) {
    const e = new T3.Group();
    e.position.set(s * 0.115, 0.3, 0.3);
    e.add(
      mkMesh(new T3.SphereGeometry(0.044, 12, 10), new T3.MeshPhysicalMaterial({ color: '#14121a', roughness: 0.1, clearcoat: 1 }), { cast: false }),
      mkMesh(new T3.SphereGeometry(0.015, 8, 8), new T3.MeshBasicMaterial({ color: '#ffffff' }), { at: [0.015, 0.015, 0.036], cast: false })
    );
    pHead.add(e);
    pEyes.push(e);
  }
  pBody.add(pHead);

  // Arms & Legs with pivot joints
  const mkLimb = (len, rad, mat, endMat, isFoot) => {
    const j = new T3.Group();
    j.add(mkMesh(new T3.CapsuleGeometry(rad, len, 6, 12), mat, { at: [0, -len / 2 - rad * 0.4, 0] }));
    const tip = mkMesh(new T3.SphereGeometry(isFoot ? 0.105 : 0.075, 14, 10), endMat, {
      at: [0, -len - rad * 0.5, isFoot ? 0.05 : 0],
      scale: isFoot ? [0.88, 0.65, 1.45] : [1, 1, 1],
    });
    j.add(tip);
    return j;
  };
  const pArmL = mkLimb(0.28, 0.072, hoodieMat, skinMat, false);
  pArmL.position.set(-0.31, 1.06, 0);
  const pArmR = mkLimb(0.28, 0.072, hoodieMat, skinMat, false);
  pArmR.position.set(0.31, 1.06, 0);
  pBody.add(pArmL, pArmR);

  const pLegL = mkLimb(0.28, 0.088, pantsMat, shoeMat, true);
  pLegL.position.set(-0.14, 0.52, 0);
  const pLegR = mkLimb(0.28, 0.088, pantsMat, shoeMat, true);
  pLegR.position.set(0.14, 0.52, 0);
  player.add(pLegL, pLegR);

  // ==================== INTERACTIVE FLOOR MARKER, SPARKS & ATMOSPHERIC DUST ====================
  // Click-to-walk glowing ripple ring
  const navMarker = mkMesh(
    new T3.RingGeometry(0.22, 0.34, 32),
    new T3.MeshBasicMaterial({ color: '#ffcf70', transparent: true, opacity: 0, side: T3.DoubleSide }),
    { at: [0, 0.03, 0], rot: [-Math.PI / 2, 0, 0], cast: false, receive: false }
  );
  world.add(navMarker);

  // Floating warm atmospheric dust motes
  const dustCount = 90;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const a = rnd(i * 3) * Math.PI * 2;
    const rad = Math.sqrt(rnd(i * 7 + 1)) * (FLOOR_R - 1);
    dustPos[i * 3] = Math.sin(a) * rad;
    dustPos[i * 3 + 1] = 0.6 + rnd(i * 11 + 2) * 4.6;
    dustPos[i * 3 + 2] = Math.cos(a) * rad;
  }
  const dustGeo = new T3.BufferGeometry();
  dustGeo.setAttribute('position', new T3.BufferAttribute(dustPos, 3));
  const dustPts = new T3.Points(
    dustGeo,
    new T3.PointsMaterial({ color: '#ffe5b4', size: 0.09, transparent: true, opacity: 0.45, depthWrite: false, blending: T3.AdditiveBlending })
  );
  world.add(dustPts);

  // Celebratory sparks & footstep puffs pool
  const sparks = [];
  const sparkGeo = new T3.SphereGeometry(0.065, 8, 8);
  const spawnBurst = (x, y, z, colorHex, count = 12, speed = 2.6) => {
    for (let i = 0; i < count; i++) {
      const m = new T3.Mesh(sparkGeo, new T3.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.95 }));
      m.position.set(x, y, z);
      const a = Math.random() * Math.PI * 2;
      const spd = (0.4 + Math.random() * 0.8) * speed;
      world.add(m);
      sparks.push({ mesh: m, vx: Math.cos(a) * spd, vy: 1.4 + Math.random() * 2.2, vz: Math.sin(a) * spd, life: 0.75 + Math.random() * 0.35, age: 0 });
    }
  };

  // ==================== GAMEPLAY STATE, CONTROLS & CAMERA ====================
  const keys = new Set();
  let curZone = 0;
  let walkTarget = null; // THREE.Vector3 | null
  let pendingCard = null; // cardMeta to open on arrival
  let pVel = new T3.Vector3();
  let pFacing = 0;
  let pJumpY = 0;
  let pJumpV = 0;
  let walkCycle = 0;
  let stepTimer = 0;
  let camYaw = 0;
  let camYawTgt = 0;
  let drag = null;
  let mx = 0, my = 0;
  let nearestAction = null; // { label, run }
  let seen = true;
  let lastTs = 0;
  let expandedMode = false;
  const calm = matchMedia('(prefers-reduced-motion:reduce)');

  const updateExploreHud = () => {
    if (exploreBadge) {
      exploreBadge.textContent = `Explored ${discoveredZones.size}/${ZONE_META.length}`;
    }
  };
  updateExploreHud();

  const triggerZoneDiscover = (idx, syncUi = true) => {
    if (idx === curZone && discoveredZones.has(idx)) return;
    curZone = idx;
    const isNew = !discoveredZones.has(idx);
    discoveredZones.add(idx);
    updateExploreHud();
    if (isNew) {
      const p = ZONE_META[idx].pos;
      spawnBurst(p[0], 1.2, p[2], CATS[idx][1], 18, 3.2);
      // Refresh signboard badge to show Visited dot
      const videos = window.LIB.getVideos ? window.LIB.getVideos() : [];
      const count = idx === 0
        ? videos.length
        : videos.filter((v) => Array.isArray(v.categories) && v.categories.includes(CATS[idx][0])).length;
      const oldMap = zoneSigns[idx].mat.map;
      zoneSigns[idx].mat.map = Tex.createZoneSignTexture(CATS[idx][0], ZONE_META[idx].sub, CATS[idx][1], `${count} ${count === 1 ? 'video' : 'videos'}`, true);
      zoneSigns[idx].mat.needsUpdate = true;
      oldMap?.dispose();
    }
    if (idx === 5 && stationAnim.cine) stationAnim.cine.clapBoost = 1.0;
    if (syncUi) setCat(CATS[idx][0], true);
  };

  // Walk explorer smoothly to any category zone when chips or arrows are clicked
  const walkToZone = (idx) => {
    const z = ZONE_META[Math.max(0, Math.min(ZONE_META.length - 1, idx))];
    const ang = Math.atan2(-z.pos[0], -z.pos[2]);
    const stopDist = idx === 0 ? 2.1 : 2.35;
    walkTarget = new T3.Vector3(
      z.pos[0] + Math.sin(ang) * stopDist,
      0,
      z.pos[2] + Math.cos(ang) * stopDist
    );
    pendingCard = null;
    navMarker.position.set(walkTarget.x, 0.03, walkTarget.z);
    navMarker.material.color.set(CATS[idx][1]);
    navMarker.material.opacity = 0.85;
    triggerZoneDiscover(idx, false);
    kick();
  };

  window.turnTo = walkToZone;
  window.WORLD = {
    turnTo: walkToZone,
    syncVideos: rebuildVideoGallery,
    setExpanded: (on) => {
      expandedMode = Boolean(on);
      size();
      kick();
    },
    jump: () => {
      if (pJumpY <= 0.001) {
        pJumpV = 5.4;
        spawnBurst(player.position.x, 0.1, player.position.z, '#f3dfc1', 6, 1.4);
        kick();
      }
    },
    interact: () => {
      if (nearestAction) nearestAction.run();
    },
  };

  // Keyboard controls (WASD / Arrows when dialog is closed & not typing)
  const isTyping = (el) => el && /INPUT|TEXTAREA|SELECT/.test(el.tagName);
  addEventListener('keydown', (e) => {
    if (document.getElementById('dlg')?.open || isTyping(e.target)) return;
    const k = e.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      keys.add(k);
      walkTarget = null;
      pendingCard = null;
      if (expandedMode || k.startsWith('arrow')) e.preventDefault();
      kick();
    } else if (k === ' ') {
      e.preventDefault();
      window.WORLD.jump();
    } else if (k === 'e' || k === 'enter') {
      if (nearestAction) {
        e.preventDefault();
        nearestAction.run();
      }
    }
  });
  addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  addEventListener('blur', () => keys.clear());

  if (promptBtn) {
    promptBtn.onclick = () => {
      if (nearestAction) nearestAction.run();
    };
  }

  // Raycast clicking (click floor to walk, click video card to open, click station to visit)
  const ray = new T3.Raycaster();
  const pt = new T3.Vector2();
  cv.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, yaw: camYawTgt, moved: 0 };
    cv.setPointerCapture(e.pointerId);
    kick();
  });
  stageEl.addEventListener('pointermove', (e) => {
    const b = cv.getBoundingClientRect();
    mx = ((e.clientX - b.left) / b.width) * 2 - 1;
    my = 1 - ((e.clientY - b.top) / b.height) * 2;
    if (drag) {
      const dx = e.clientX - drag.x;
      drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(e.clientY - drag.y));
      camYawTgt = Math.max(-0.95, Math.min(0.95, drag.yaw - dx * 0.0042));
      kick();
    }
  });
  const onPointerUp = (e) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (e.type !== 'pointerup' || d.moved >= 10) return;

    const b = cv.getBoundingClientRect();
    pt.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2);
    ray.setFromCamera(pt, cam);

    // 1. Check 2.5D video gallery cards first
    const cardHits = ray.intersectObjects(videoGalleryGroup.children, true);
    if (cardHits.length && cardHits[0].object.userData?.isVideoCard) {
      const meta = cardHits[0].object.userData.cardMeta;
      const dist = player.position.distanceTo(meta.worldPos);
      if (dist < 2.6) {
        if (meta.video) window.LIB.openVideo?.(meta.video.id);
        else window.LIB.openAddForCat?.(CATS[meta.zoneIdx][0]);
      } else {
        walkTarget = meta.worldPos.clone();
        pendingCard = meta;
        navMarker.position.set(walkTarget.x, 0.03, walkTarget.z);
        navMarker.material.color.set(CATS[meta.zoneIdx][1]);
        navMarker.material.opacity = 0.9;
      }
      kick();
      return;
    }

    // 2. Check themed studio stations / signboards
    const stHits = ray.intersectObjects(stationClickables, true);
    if (stHits.length) {
      let obj = stHits[0].object;
      while (obj && obj.userData.zoneIdx === undefined) obj = obj.parent;
      if (obj && obj.userData.zoneIdx !== undefined) {
        const zIdx = obj.userData.zoneIdx;
        setCat(CATS[zIdx][0], false);
        spawnBurst(ZONE_META[zIdx].pos[0], 1.1, ZONE_META[zIdx].pos[2], CATS[zIdx][1], 10, 2.2);
        kick();
        return;
      }
    }

    // 3. Click anywhere on the wooden studio floor to walk there
    const flHits = ray.intersectObject(floorTop, false);
    if (flHits.length) {
      const hitP = flHits[0].point;
      const len = Math.hypot(hitP.x, hitP.z);
      const maxR = FLOOR_R - 1.05;
      const tx = len > maxR ? (hitP.x / len) * maxR : hitP.x;
      const tz = len > maxR ? (hitP.z / len) * maxR : hitP.z;
      walkTarget = new T3.Vector3(tx, 0, tz);
      pendingCard = null;
      navMarker.position.set(tx, 0.03, tz);
      navMarker.material.color.set('#ffcf70');
      navMarker.material.opacity = 0.95;
      kick();
    }
  };
  cv.addEventListener('pointerup', onPointerUp);
  cv.addEventListener('pointercancel', onPointerUp);

  // Camera sizing
  const size = () => {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    r.setSize(w, h, false);
    cam.aspect = w / h;
    const wide = w > 760;
    cam.fov = expandedMode ? 29 : wide ? 26 : 34;
    if (wide && !expandedMode) cam.setViewOffset(w, h, -w * 0.13, 0, w, h);
    else cam.clearViewOffset();
    cam.updateProjectionMatrix();
    kick();
  };

  // ==================== MAIN ANIMATION & GAME LOOP ====================
  const camTarget = new T3.Vector3(0, 1.3, 0);
  const desiredCamPos = new T3.Vector3();
  const desiredMoodCol = new T3.Color(CATS[0][1]);
  let screenTick = 0;

  const draw = (now) => {
    const still = calm.matches;
    const q = still ? 2 : now / 1000;
    const dt = Math.min(0.05, (now - lastTs) / 1000 || 0.016);
    lastTs = now;

    // 1. Explorer movement (Keyboard WASD/Arrows OR Click-to-Walk)
    let moveX = 0, moveZ = 0;
    if (keys.has('w') || keys.has('arrowup')) moveZ -= 1;
    if (keys.has('s') || keys.has('arrowdown')) moveZ += 1;
    if (keys.has('a') || keys.has('arrowleft')) moveX -= 1;
    if (keys.has('d') || keys.has('arrowright')) moveX += 1;

    if (moveX || moveZ) {
      // Rotate keyboard input by camera yaw so W always walks "up" on screen
      const len = Math.hypot(moveX, moveZ);
      const nx = moveX / len, nz = moveZ / len;
      const cos = Math.cos(camYaw), sin = Math.sin(camYaw);
      const wx = nx * cos + nz * sin;
      const wz = -nx * sin + nz * cos;
      pVel.x += (wx * 4.6 - pVel.x) * Math.min(1, dt * 11);
      pVel.z += (wz * 4.6 - pVel.z) * Math.min(1, dt * 11);
    } else if (walkTarget) {
      const dx = walkTarget.x - player.position.x;
      const dz = walkTarget.z - player.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.35) {
        walkTarget = null;
        if (pendingCard) {
          const card = pendingCard;
          pendingCard = null;
          if (card.video) window.LIB.openVideo?.(card.video.id);
          else window.LIB.openAddForCat?.(CATS[card.zoneIdx][0]);
        }
      } else {
        const spd = Math.min(4.8, dist * 3.4);
        pVel.x += ((dx / dist) * spd - pVel.x) * Math.min(1, dt * 10);
        pVel.z += ((dz / dist) * spd - pVel.z) * Math.min(1, dt * 10);
      }
    } else {
      pVel.x *= Math.exp(-10 * dt);
      pVel.z *= Math.exp(-10 * dt);
    }

    player.position.x += pVel.x * dt;
    player.position.z += pVel.z * dt;

    // Keep explorer comfortably inside the circular wooden studio diorama
    const pr = Math.hypot(player.position.x, player.position.z);
    const maxWalkR = FLOOR_R - 1.1;
    if (pr > maxWalkR) {
      player.position.x = (player.position.x / pr) * maxWalkR;
      player.position.z = (player.position.z / pr) * maxWalkR;
    }

    // Jump physics + squash & stretch
    if (pJumpY > 0 || pJumpV > 0) {
      pJumpY += pJumpV * dt;
      pJumpV -= 17.5 * dt;
      if (pJumpY <= 0) {
        pJumpY = 0;
        pJumpV = 0;
        spawnBurst(player.position.x, 0.08, player.position.z, '#e8d2b8', 5, 1.2);
      }
    }
    pBody.position.y = pJumpY;
    const speed = Math.hypot(pVel.x, pVel.z);

    if (speed > 0.15) {
      const targetAngle = Math.atan2(pVel.x, pVel.z);
      let diff = targetAngle - pFacing;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      pFacing += diff * Math.min(1, dt * 12);
      walkCycle += dt * (4.5 + speed * 2.1);
      stepTimer += dt * speed;
      if (stepTimer > 1.8 && pJumpY <= 0.01) {
        stepTimer = 0;
        spawnBurst(player.position.x, 0.06, player.position.z, '#e5cfb4', 2, 0.65);
      }
    } else {
      walkCycle += dt * 1.4;
    }
    player.rotation.y = pFacing;

    // Expressive limb walk/idle animation
    const moving = Math.min(1, speed / 3.2);
    const stride = Math.sin(walkCycle);
    pLegL.rotation.x = stride * 0.68 * moving;
    pLegR.rotation.x = -stride * 0.68 * moving;
    pArmL.rotation.x = -stride * 0.58 * moving;
    pArmR.rotation.x = stride * 0.58 * moving;
    pArmL.rotation.z = 0.16 + Math.sin(q * 2.4) * 0.04;
    pArmR.rotation.z = -0.16 - Math.sin(q * 2.4) * 0.04;
    pBody.position.y = pJumpY + (moving > 0.1 ? Math.abs(stride) * 0.09 * moving : Math.sin(q * 2.6) * 0.025);
    pBody.rotation.x = moving * 0.1;
    pShadow.scale.setScalar(Math.max(0.55, 1 - pJumpY * 0.25));
    const bScale = blink(q, 0.3);
    pEyes.forEach((e) => { e.scale.y = bScale; });

    // Destination ripple decay
    if (navMarker.material.opacity > 0.01) {
      navMarker.scale.setScalar(1 + Math.sin(q * 8) * 0.12);
      if (!walkTarget) navMarker.material.opacity = Math.max(0, navMarker.material.opacity - dt * 2.6);
    }

    // 2. Proximity zone detection & interactive prompt
    let closestZone = -1, closestZoneDist = 3.15;
    for (let i = 0; i < ZONE_META.length; i++) {
      const zp = ZONE_META[i].pos;
      const d = Math.hypot(player.position.x - zp[0], player.position.z - zp[2]);
      if (d < closestZoneDist) {
        closestZoneDist = d;
        closestZone = i;
      }
    }
    if (closestZone >= 0 && closestZone !== curZone && speed > 0.1) {
      triggerZoneDiscover(closestZone, true);
    }

    // Check closest 2.5D video card for contextual [E] prompt
    let closestCard = null, closestCardDist = 2.45;
    for (const item of videoCardObjects) {
      const d = player.position.distanceTo(item.worldPos);
      const near = d < 2.45;
      const targetScale = near ? 1.14 : 1.0;
      item.group.scale.lerp(new T3.Vector3(targetScale, targetScale, targetScale), Math.min(1, dt * 8));
      item.group.position.y = item.baseY + (still ? 0 : Math.sin(q * 2.2 + item.phase) * 0.06) + (near ? 0.12 : 0);
      // 2.5D hybrid look: cards gently face the camera for effortless readability!
      item.group.lookAt(cam.position.x, item.group.position.y, cam.position.z);
      if (d < closestCardDist) {
        closestCardDist = d;
        closestCard = item;
      }
    }

    if (closestCard) {
      const title = closestCard.video ? (closestCard.video.title || 'Untitled video') : `Add video in ${CATS[closestCard.zoneIdx][0]}`;
      nearestAction = {
        label: closestCard.video ? `[E] Open "${title.slice(0, 26)}${title.length > 26 ? '…' : ''}"` : `[E] ${title}`,
        run: () => {
          if (closestCard.video) window.LIB.openVideo?.(closestCard.video.id);
          else window.LIB.openAddForCat?.(CATS[closestCard.zoneIdx][0]);
        },
      };
    } else if (closestZone > 0) {
      nearestAction = {
        label: `[E] Add video in ${CATS[closestZone][0]}`,
        run: () => window.LIB.openAddForCat?.(CATS[closestZone][0]),
      };
    } else {
      nearestAction = null;
    }

    if (promptBtn) {
      if (nearestAction) {
        promptBtn.textContent = nearestAction.label;
        promptBtn.hidden = false;
      } else {
        promptBtn.hidden = true;
      }
    }

    // 3. Animate mini-realistic studio props & 2.5D signs
    if (!still) {
      if (stationAnim.logo && stationAnim.logoHolder) {
        logoRun(stationAnim.logo, 30, 0, []);
        stationAnim.logoHolder.position.y = 1.28 + Math.sin(q * 2.1) * 0.08;
        stationAnim.logoHolder.rotation.y = Math.sin(q * 0.85) * 0.45;
      }
      if (stationAnim.steam) {
        stationAnim.steam.forEach((sp, idx) => {
          const u = (q * 0.48 + idx * 0.25) % 1;
          sp.position.y = 1.18 + u * 0.56;
          sp.position.x = 0.85 + Math.sin(q * 2.2 + idx) * 0.05;
          sp.material.opacity = Math.sin(u * Math.PI) * 0.34;
          sp.scale.setScalar(0.6 + u * 0.9);
        });
      }
      if (stationAnim.leds) {
        stationAnim.leds.forEach((l) => {
          const on = Math.sin(q * (4 + (l.seed % 5)) + l.seed * 2.1) > -0.15;
          l.mat.color.setHex(on ? (l.seed % 2 === 0 ? 0x7db4ff : 0x38f5b8) : 0x1e2c3a);
        });
      }
      if (stationAnim.bot) {
        const b = stationAnim.bot;
        b.root.position.y = 0.96 + Math.sin(q * 2.8) * 0.05;
        b.head.rotation.y = Math.sin(q * 1.4) * 0.32;
        b.armR.rotation.z = curZone === 3 ? -1.8 + Math.sin(q * 9) * 0.35 : -0.35 - Math.sin(q * 2.5) * 0.08;
        const eb = blink(q, 1.5);
        b.eyes.forEach((e) => { e.scale.y = eb; });
      }
      if (stationAnim.ytBars) {
        stationAnim.ytBars.forEach((bar, i) => {
          const base = 0.35 + i * 0.22;
          bar.scale.y = base + (curZone === 4 ? 0.22 : 0.08) * Math.sin(q * 2.8 - i * 0.65);
        });
      }
      if (stationAnim.cine) {
        const c = stationAnim.cine;
        c.reel1.rotation.x = q * 2.6;
        c.reel2.rotation.x = q * 2.6;
        c.clapBoost = Math.max(0, c.clapBoost - dt * 1.4);
        c.clapArm.rotation.z = (curZone === 5 || c.clapBoost > 0) ? Math.max(0, Math.sin(q * 6.5)) * 0.58 : 0.16;
      }
      // Refresh live animated screens at ~15fps to keep CPU super light
      screenTick += dt;
      if (screenTick > 0.07) {
        screenTick = 0;
        liveScreens.forEach((sc) => sc.update(q));
      }
    }

    // 2.5D floating zone signs always face camera cleanly & gently bob
    zoneSigns.forEach((s, idx) => {
      s.mesh.position.y = s.baseY + (still ? 0 : Math.sin(q * 1.8 + idx) * 0.07);
      s.mesh.lookAt(cam.position.x, s.mesh.position.y, cam.position.z);
      const ring = zoneRings[idx];
      const active = idx === curZone;
      ring.mat.opacity += ((active ? 0.85 : 0.22) - ring.mat.opacity) * Math.min(1, dt * 6);
      const sc = active ? 1 + Math.sin(q * 4) * 0.035 : 1;
      ring.mesh.scale.setScalar(sc);
    });

    // Update celebratory sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.age += dt;
      if (s.age >= s.life) {
        world.remove(s.mesh);
        s.mesh.material.dispose();
        sparks.splice(i, 1);
      } else {
        s.mesh.position.x += s.vx * dt;
        s.mesh.position.y += s.vy * dt;
        s.mesh.position.z += s.vz * dt;
        s.vy -= 5.8 * dt;
        const p = 1 - s.age / s.life;
        s.mesh.scale.setScalar(p);
        s.mesh.material.opacity = p;
      }
    }

    // Float atmospheric dust slowly
    if (!still) {
      dustPts.rotation.y = q * 0.025;
      dustPts.position.y = Math.sin(q * 0.6) * 0.14;
    }

    // 4. Smooth mood light + 2.5D telephoto miniature follow camera
    const activeZ = ZONE_META[curZone];
    desiredMoodCol.set(CATS[curZone][1]);
    moodLight.color.lerp(desiredMoodCol, Math.min(1, dt * 4));
    moodLight.position.lerp(new T3.Vector3(activeZ.pos[0], 3.4, activeZ.pos[2]), Math.min(1, dt * 3));

    camYaw += (camYawTgt - camYaw) * Math.min(1, dt * 7);
    const followX = player.position.x * 0.52;
    const followZ = player.position.z * 0.45 - 0.6;
    const camDist = expandedMode ? 20.5 : 22.8;
    const camElev = expandedMode ? 11.2 : 12.2;
    const parallaxYaw = camYaw + mx * 0.06;

    desiredCamPos.set(
      followX + Math.sin(parallaxYaw) * camDist,
      camElev - my * 0.45,
      followZ + Math.cos(parallaxYaw) * camDist
    );
    cam.position.lerp(desiredCamPos, Math.min(1, dt * 5));
    camTarget.lerp(new T3.Vector3(followX, 1.25, followZ), Math.min(1, dt * 6));
    cam.lookAt(camTarget);

    r.render(scene, cam);
  };

  let raf = 0;
  const loop = (n) => {
    raf = 0;
    draw(n);
    if (seen && !document.hidden) raf = requestAnimationFrame(loop);
  };
  const kick = () => {
    if (!raf && seen) raf = requestAnimationFrame(loop);
  };

  const sizer = new ResizeObserver(size);
  sizer.observe(cv);
  const eye = new IntersectionObserver((e) => {
    seen = e[0].isIntersecting;
    kick();
  });
  eye.observe(cv);
  document.addEventListener('visibilitychange', kick);

  // Initial population with whatever videos are already loaded
  rebuildVideoGallery(window.LIB.getVideos ? window.LIB.getVideos() : []);
  size();
  kick();
};

const fail = () => {
  cv.hidden = true;
  document.getElementById('flat').hidden = false;
};

Promise.race([
  document.fonts.load('900 40px HeadF').catch(() => {}),
  new Promise((k) => setTimeout(k, 2200)),
]).then(() => {
  try {
    run();
  } catch (e) {
    console.error(e);
    fail();
  }
});
}
