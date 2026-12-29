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

  // ==================== 10 ACTIVE RENDER TECHNIQUES REGISTRY ====================
  const FX_LIST = [
    { id: 'displacement', num: '01', name: 'Displacement', desc: 'Smooth hills become realistic jagged mountains & rugged terrain.' },
    { id: 'proceduralTextures', num: '02', name: 'Procedural textures', desc: 'Generates detailed rock, moss, snow & oak materials algorithmically.' },
    { id: 'alphaCutFoliage', num: '03', name: 'Alpha-cut foliage', desc: 'Detailed pine needles, branches, grass & petals via transparency masks.' },
    { id: 'instancing', num: '04', name: 'Instancing', desc: 'Renders 1,600+ trees, grass blades & wildflowers efficiently on GPU.' },
    { id: 'softShadows', num: '05', name: 'Soft shadows', desc: 'Natural PCF soft shadows from mountains, cliffs, trees & studio.' },
    { id: 'subsurfaceScattering', num: '06', name: 'Subsurface scattering', desc: 'Golden sunlight transmitting through leaves, needles & petals.' },
    { id: 'planarReflection', num: '07', name: 'Planar reflection', desc: 'Live mirrored camera reflection across the alpine lake surface.' },
    { id: 'animatedNormals', num: '08', name: 'Animated normals', desc: 'Scrolling dual-layer water normal ripples & dynamic reflections.' },
    { id: 'volumetricFog', num: '09', name: 'Volumetric fog', desc: 'Atmospheric depth, drifting golden-hour mist & sun shafts.' },
    { id: 'emissiveBloom', num: '10', name: 'Emissive + bloom', desc: 'HDR emissive windows, lanterns & multi-pass optical bloom glow.' },
  ];

  const fxState = {};
  FX_LIST.forEach((f) => { fxState[f.id] = true; });
  try {
    const savedFx = JSON.parse(localStorage.getItem('axon_fx_v1') || 'null');
    if (savedFx && typeof savedFx === 'object') {
      FX_LIST.forEach((f) => {
        if (typeof savedFx[f.id] === 'boolean') fxState[f.id] = savedFx[f.id];
      });
    }
  } catch {}

  const emissiveRegistry = []; // { mat, onIntensity, offIntensity, onColor?, offColor? }
  const glowSprites = [];
  const volumetricMeshes = [];
  const registerEmissive = (mat, onIntensity = 2.4, offIntensity = 0.06, onColor = null, offColor = null) => {
    emissiveRegistry.push({ mat, onIntensity, offIntensity, onColor, offColor });
    return mat;
  };

  // ==================== RENDERER & CINEMATIC GOLDEN-HOUR LIGHTING ====================
  const r = new T3.WebGLRenderer({ canvas: cv, alpha: false, antialias: true, powerPreference: 'high-performance' });
  const glCtx = r.getContext();
  const dbgExt = glCtx ? glCtx.getExtension('WEBGL_debug_renderer_info') : null;
  const gpuRenderer = dbgExt ? String(glCtx.getParameter(dbgExt.UNMASKED_RENDERER_WEBGL) || '') : '';
  const isSoftwareGPU = /swiftshader|llvmpipe|software|mesa|basic render/i.test(gpuRenderer);

  r.shadowMap.enabled = true;
  r.shadowMap.type = T3.PCFSoftShadowMap;
  r.shadowMap.autoUpdate = false;
  r.shadowMap.needsUpdate = true;
  r.toneMapping = T3.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.06;
  r.outputColorSpace = T3.SRGBColorSpace;

  const scene = new T3.Scene();
  const bgColFog = new T3.Color('#3b2a22');
  const bgColClear = new T3.Color('#4a6e96');
  scene.background = bgColFog.clone();
  const activeFog = new T3.FogExp2('#4b3529', 0.0145);
  scene.fog = activeFog;

  const cam = new T3.PerspectiveCamera(30, 1, 0.5, 160);
  const pm = new T3.PMREMGenerator(r);
  scene.environment = pm.fromScene(new T3.RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.46;
  pm.dispose();

  // Golden-hour key sunlight casting soft shadows over mountains, trees & studio
  const sun = new T3.DirectionalLight('#ffdca8', 2.65);
  sun.position.set(17, 15.5, 11);
  sun.castShadow = true;
  const shadowRes = isSoftwareGPU ? 1024 : 1536;
  sun.shadow.mapSize.set(shadowRes, shadowRes);
  sun.shadow.radius = 3.0;
  Object.assign(sun.shadow.camera, { left: -27, right: 27, top: 24, bottom: -22, near: 2, far: 74 });
  sun.shadow.bias = -0.00045;
  sun.shadow.normalBias = 0.045;
  scene.add(sun);

  const hemi = new T3.HemisphereLight('#ffe9cc', '#2e3a42', 0.78);
  scene.add(hemi);

  const rimLight = new T3.DirectionalLight('#9ec5ff', 0.58);
  rimLight.position.set(-14, 10, -14);
  scene.add(rimLight);

  // Dynamic zone mood accent light that glides smoothly to active station
  const moodLight = new T3.PointLight('#ff8a1f', 2.8, 13, 1.6);
  moodLight.position.set(0, 3.8, 0.5);
  scene.add(moodLight);

  // 06 Subsurface Scattering shared uniforms & shader hook (works with Mesh & InstancedMesh!)
  const sssUniforms = {
    uSssStrength: { value: 1.0 },
    uSunDir: { value: sun.position.clone().normalize() },
  };
  const applySSS = (mat, tintHex = '#b9f55b', boost = 1.0) => {
    const sssColor = new T3.Color(tintHex);
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uSssStrength = sssUniforms.uSssStrength;
      shader.uniforms.uSunDir = sssUniforms.uSunDir;
      shader.uniforms.uSssColor = { value: sssColor };
      shader.uniforms.uSssBoost = { value: boost };
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>
varying vec3 vSssWorldPos;
varying vec3 vSssWorldNorm;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
vec4 sssWp = vec4(transformed, 1.0);
vec3 sssWn = objectNormal;
#ifdef USE_INSTANCING
  sssWp = instanceMatrix * sssWp;
  sssWn = mat3(instanceMatrix) * sssWn;
#endif
vSssWorldPos = (modelMatrix * sssWp).xyz;
vSssWorldNorm = normalize(mat3(modelMatrix) * sssWn);`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
uniform float uSssStrength;
uniform vec3 uSunDir;
uniform vec3 uSssColor;
uniform float uSssBoost;
varying vec3 vSssWorldPos;
varying vec3 vSssWorldNorm;`)
        .replace('#include <dithering_fragment>', `if (uSssStrength > 0.001) {
  vec3 sView = normalize(cameraPosition - vSssWorldPos);
  vec3 sNorm = normalize(vSssWorldNorm);
  vec3 sHalf = normalize(uSunDir + sNorm * 0.42);
  float backLit = pow(clamp(dot(sView, -sHalf), 0.0, 1.0), 2.2);
  float wrap = clamp((dot(sNorm, uSunDir) + 0.65) / 1.65, 0.0, 1.0);
  float rim = pow(1.0 - abs(dot(sNorm, sView)), 2.0);
  gl_FragColor.rgb += diffuseColor.rgb * uSssColor * (backLit * 1.15 + wrap * 0.42 + rim * 0.25) * uSssBoost * uSssStrength;
}
#include <dithering_fragment>`);
    };
    mat.customProgramCacheKey = () => `sss_${tintHex}_${boost}`;
    return mat;
  };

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
    leaf: applySSS(new T3.MeshStandardMaterial({ color: '#327a4d', roughness: 0.56, metalness: 0.02, side: T3.DoubleSide }), '#c2ff6b', 1.15),
    leafBright: applySSS(new T3.MeshStandardMaterial({ color: '#479b64', roughness: 0.52, metalness: 0.02, side: T3.DoubleSide }), '#d8ff72', 1.3),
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
  const WATER_Y = -0.44;
  const world = new T3.Group();
  scene.add(world);

  // Sculpted wooden diorama lakeside deck slab (warm oak top + beveled walnut rim)
  const floorTop = mkMesh(new T3.CylinderGeometry(FLOOR_R, FLOOR_R + 0.14, 0.42, 72), MAT.floor, {
    at: [0, -0.21, 0],
    cast: true,
    receive: true,
  });
  floorTop.name = 'walkableFloor';
  world.add(floorTop);

  // Decorative walnut outer trim ring
  const trimRing = mkMesh(new T3.TorusGeometry(FLOOR_R + 0.02, 0.16, 14, 72), MAT.walnut, {
    at: [0, -0.04, 0],
    rot: [Math.PI / 2, 0, 0],
    cast: true,
  });
  world.add(trimRing);

  // Stone foundation pier skirt descending cleanly into the alpine lake
  const stonePier = mkMesh(
    new T3.CylinderGeometry(FLOOR_R + 0.12, FLOOR_R + 0.85, 1.35, 48),
    new T3.MeshStandardMaterial({ color: '#4a4742', roughness: 0.88, metalness: 0.05 }),
    { at: [0, -0.92, 0], cast: false, receive: true }
  );
  world.add(stonePier);

  // Central woven studio rug
  const rug = mkMesh(
    new T3.CylinderGeometry(3.05, 3.08, 0.028, 64),
    new T3.MeshStandardMaterial({ map: rugTex, roughness: 0.92, metalness: 0 }),
    { at: [0, 0.014, 0.55], cast: false, receive: true }
  );
  world.add(rug);

  // Curved architectural studio diorama back wall (semi-arc framing the alpine peaks beyond)
  const wallGroup = new T3.Group();
  world.add(wallGroup);

  const wallArcLen = Math.PI * 1.06;
  const wallStart = Math.PI - wallArcLen / 2;
  const wallR = FLOOR_R - 0.35;

  // Inner acoustic slat wall
  const innerWallGeo = new T3.CylinderGeometry(wallR, wallR, 4.1, 48, 1, true, wallStart, wallArcLen);
  const innerWall = mkMesh(innerWallGeo, MAT.acoustics, { at: [0, 2.05, 0], cast: false, receive: true });
  innerWall.material.side = T3.BackSide;
  wallGroup.add(innerWall);

  // Outer warm plaster shell & top cornice cap
  const outerWallGeo = new T3.CylinderGeometry(wallR + 0.32, wallR + 0.32, 4.2, 48, 1, true, wallStart, wallArcLen);
  const outerWall = mkMesh(outerWallGeo, MAT.creamPlaster, { at: [0, 2.1, 0], cast: true, receive: true });
  wallGroup.add(outerWall);

  // Baseboard molding + upper warm emissive LED cove strip along the curved wall
  const covePts = [];
  for (let i = 0; i <= 36; i++) {
    const a = wallStart + (i / 36) * wallArcLen;
    covePts.push(new T3.Vector3(Math.sin(a) * (wallR - 0.06), 3.9, Math.cos(a) * (wallR - 0.06)));
  }
  const coveMat = registerEmissive(
    new T3.MeshStandardMaterial({ color: '#ffdfad', emissive: '#ffbe66', emissiveIntensity: 2.3, roughness: 0.2 }),
    2.3, 0.08
  );
  const coveTube = mkMesh(
    new T3.TubeGeometry(new T3.CatmullRomCurve3(covePts), 40, 0.055, 8, false),
    coveMat,
    { cast: false, receive: false }
  );
  wallGroup.add(coveTube);

  // Shared shelf LED material (registered for Emissive + bloom toggle)
  const shelfLedMat = registerEmissive(
    new T3.MeshStandardMaterial({ color: '#ffe8bf', emissive: '#ffc977', emissiveIntensity: 2.2, roughness: 0.2 }),
    2.2, 0.05
  );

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
      // Warm emissive LED strip under each shelf
      g.add(mkMesh(new T3.BoxGeometry(1.85, 0.02, 0.032), shelfLedMat, { at: [0, sy - 0.04, 0.16], cast: false }));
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
  wallGroup.add(buildBookshelf(Math.PI - 0.54), buildBookshelf(Math.PI + 0.54));

  // Shared emissive studio window glass material
  const windowGlassMat = registerEmissive(
    new T3.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffcf7d', emissiveIntensity: 2.6, roughness: 0.15 }),
    2.6, 0.12
  );

  // Soft sunlit studio window panels + warm volumetric light shafts
  const buildSunWindow = (angle) => {
    const g = new T3.Group();
    const rPos = wallR - 0.1;
    g.position.set(Math.sin(angle) * rPos, 2.2, Math.cos(angle) * rPos);
    g.rotation.y = angle + Math.PI;
    g.add(
      mkMesh(new T3.RoundedBoxGeometry(1.55, 2.35, 0.14, 2, 0.04), MAT.walnut, { cast: false }),
      mkMesh(new T3.PlaneGeometry(1.36, 2.16), windowGlassMat, { at: [0, 0, 0.08], cast: false, receive: false })
    );
    // Window mullions
    g.add(
      mkMesh(new T3.BoxGeometry(0.06, 2.2, 0.12), MAT.walnut, { at: [0, 0, 0.07], cast: false }),
      mkMesh(new T3.BoxGeometry(1.4, 0.06, 0.12), MAT.walnut, { at: [0, 0.2, 0.07], cast: false })
    );
    // Volumetric sunbeam cone (controlled by 09 Volumetric fog)
    const beamMat = new T3.MeshBasicMaterial({
      color: '#ffd996',
      transparent: true,
      opacity: 0.095,
      blending: T3.AdditiveBlending,
      depthWrite: false,
      side: T3.DoubleSide,
    });
    const beam = mkMesh(new T3.ConeGeometry(1.55, 5.4, 18, 1, true), beamMat, {
      at: [0, -1.4, 2.1],
      rot: [-0.72, 0, 0],
      cast: false,
      receive: false,
    });
    volumetricMeshes.push(beam);
    g.add(beam);
    return g;
  };
  wallGroup.add(buildSunWindow(Math.PI - 1.14), buildSunWindow(Math.PI + 1.14));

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
  const lampShadeMat = registerEmissive(
    new T3.MeshStandardMaterial({ color: '#fff3dc', emissive: '#ffba66', emissiveIntensity: 1.9, roughness: 0.78, side: T3.DoubleSide }),
    1.9, 0.06
  );
  readingCorner.add(
    mkMesh(new T3.CylinderGeometry(0.26, 0.28, 0.06, 24), MAT.brass, { at: [-0.9, 0.03, -0.4] }),
    mkMesh(new T3.CylinderGeometry(0.025, 0.03, 2.15, 12), MAT.brass, { at: [-0.9, 1.1, -0.4] }),
    mkMesh(new T3.LatheGeometry(shadePts, 28), lampShadeMat, { at: [-0.9, 1.95, -0.4], cast: false }),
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

  // ==================== ALPINE LAKE & MOUNTAIN VALLEY (10 RENDER TECHNIQUES) ====================
  const natureGroup = new T3.Group();
  world.add(natureGroup);

  const glowSpriteTex = Tex.createGlowSpriteTexture();
  const addGlowHalo = (parent, x, y, z, scale = 1.4, color = '#ffcf7a', opacity = 0.72) => {
    const spMat = new T3.SpriteMaterial({
      map: glowSpriteTex,
      color,
      transparent: true,
      opacity,
      blending: T3.AdditiveBlending,
      depthWrite: false,
    });
    const sp = new T3.Sprite(spMat);
    sp.position.set(x, y, z);
    sp.scale.set(scale, scale, 1);
    parent.add(sp);
    glowSprites.push(sp);
    return sp;
  };

  // Golden-hour atmospheric sky dome (visible directly & reflected in the alpine lake!)
  const skyUniforms = {
    uSunDir: { value: sun.position.clone().normalize() },
    uFogMix: { value: 1.0 },
  };
  const skyDome = new T3.Mesh(
    new T3.SphereGeometry(96, 32, 20),
    new T3.ShaderMaterial({
      side: T3.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: skyUniforms,
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform float uFogMix;
        varying vec3 vWorldDir;
        void main() {
          vec3 d = normalize(vWorldDir);
          float h = clamp(d.y * 1.4 + 0.08, 0.0, 1.0);
          vec3 fogZenith = vec3(0.08, 0.12, 0.24);
          vec3 fogMid = vec3(0.36, 0.24, 0.26);
          vec3 fogHorizon = vec3(0.95, 0.56, 0.28);
          vec3 clearZenith = vec3(0.11, 0.24, 0.48);
          vec3 clearMid = vec3(0.34, 0.54, 0.78);
          vec3 clearHorizon = vec3(0.68, 0.80, 0.90);

          vec3 zenith = mix(clearZenith, fogZenith, uFogMix);
          vec3 midCol = mix(clearMid, fogMid, uFogMix);
          vec3 horizon = mix(clearHorizon, fogHorizon, uFogMix);

          vec3 col = mix(horizon, midCol, smoothstep(0.0, 0.28, h));
          col = mix(col, zenith, smoothstep(0.22, 0.82, h));

          float sunAmt = max(dot(d, normalize(uSunDir)), 0.0);
          col += vec3(1.4, 0.85, 0.42) * pow(sunAmt, 14.0) * (0.45 + 0.35 * uFogMix);
          col += vec3(2.2, 1.6, 1.0) * pow(sunAmt, 140.0);
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    })
  );
  scene.add(skyDome);

  // ---------- 01 DISPLACEMENT & 02 PROCEDURAL TEXTURES (ALPINE MOUNTAINS & SHORES) ----------
  const noise2 = (x, z) => {
    const ix = Math.floor(x), iz = Math.floor(z);
    const fx = x - ix, fz = z - iz;
    const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
    const h = (a, b) => rnd(a * 12.9898 + b * 78.233);
    const v00 = h(ix, iz), v10 = h(ix + 1, iz), v01 = h(ix, iz + 1), v11 = h(ix + 1, iz + 1);
    return v00 + (v10 - v00) * ux + (v01 - v00) * uz + (v00 - v10 - v01 + v11) * ux * uz;
  };
  const fbm2 = (x, z, oct = 4) => {
    let s = 0, a = 0.5, f = 1, n = 0;
    for (let i = 0; i < oct; i++) {
      s += a * noise2(x * f, z * f);
      n += a;
      a *= 0.5;
      f *= 2.04;
    }
    return s / n;
  };
  const ridged2 = (x, z, oct = 4) => {
    let s = 0, a = 0.55, f = 1, n = 0;
    for (let i = 0; i < oct; i++) {
      const v = 1 - Math.abs(noise2(x * f + i * 7.1, z * f - i * 4.3) * 2 - 1);
      s += a * v * v;
      n += a;
      a *= 0.48;
      f *= 2.1;
    }
    return s / n;
  };

  // Sculpted alpine amphitheater + left/right shoreline peninsulas + central lake basin
  const PEAKS = [
    { x: -21.5, z: -15.5, h: 7.4, rx: 9.2, rz: 7.4 },
    { x: -10.5, z: -20.5, h: 10.2, rx: 9.0, rz: 8.2 },
    { x: 0.8, z: -23.0, h: 11.4, rx: 10.2, rz: 8.6 },
    { x: 12.2, z: -20.0, h: 9.8, rx: 9.2, rz: 8.0 },
    { x: 22.0, z: -15.0, h: 7.2, rx: 8.8, rz: 7.4 },
    // Midground rocky/mossy lakeside headlands clearly visible flanking the studio!
    { x: -16.8, z: -1.8, h: 3.1, rx: 6.2, rz: 7.5 },
    { x: -15.2, z: 5.5, h: 1.55, rx: 4.8, rz: 4.6 },
    { x: 16.8, z: -1.5, h: 3.2, rx: 6.2, rz: 7.4 },
    { x: 15.6, z: 5.2, h: 1.45, rx: 4.6, rz: 4.5 },
  ];

  const sampleTerrainHeight = (x, z, displaced) => {
    // Keep lake basin clear around circular studio deck & open foreground reflection cove
    const distStudio = Math.hypot(x, z);
    const studioClear = Math.max(0, Math.min(1, (distStudio - 11.4) / 3.2));
    // Open foreground water channel so reflections shine across front & lower flanks
    const frontCove = z > 1.5 ? Math.exp(-Math.pow(x / 12.2, 2) - Math.pow((z - 12.0) / 11.5, 2)) : 0;

    let env = 0;
    for (let i = 0; i < PEAKS.length; i++) {
      const p = PEAKS[i];
      const dx = (x - p.x) / p.rx;
      const dz = (z - p.z) / p.rz;
      const g = Math.exp(-(dx * dx + dz * dz));
      env = Math.max(env, p.h * g);
    }
    // Gentle back curtain ridge linking the peaks
    if (z < -12.5) {
      const backRamp = Math.min(1, (-12.5 - z) / 14.0);
      env = Math.max(env, backRamp * 3.8);
    }

    const landMask = Math.max(0, studioClear * (1 - frontCove * 0.92));
    const smoothH = -1.65 + env * landMask;
    if (!displaced) {
      // Smooth undisplaced hills (gently rounded envelope, no rugged rock displacement)
      return -1.65 + (env * 0.66) * landMask;
    }

    // Rugged multi-octave alpine displacement (crags, gullies, sharp ridges, rocky shores)
    const ridge = ridged2(x * 0.085, z * 0.085, 4);
    const detail = fbm2(x * 0.21 + 11.3, z * 0.21 - 5.7, 3) - 0.5;
    const mountainFactor = Math.min(1, env / 4.5);
    const disp = (ridge * 3.15 * mountainFactor + detail * 1.45 * Math.min(1, env / 1.4)) * landMask;
    return smoothH + disp;
  };

  const TERRAIN_W = 84, TERRAIN_D = 64, TERRAIN_CX = 0, TERRAIN_CZ = -6;
  const terrainGeo = new T3.PlaneGeometry(TERRAIN_W, TERRAIN_D, 84, 64);
  terrainGeo.rotateX(-Math.PI / 2);
  terrainGeo.translate(TERRAIN_CX, 0, TERRAIN_CZ);

  const posAttr = terrainGeo.attributes.position;
  const vCount = posAttr.count;
  const dispPositions = new Float32Array(vCount * 3);
  const flatPositions = new Float32Array(vCount * 3);
  const dispColors = new Float32Array(vCount * 3);
  const flatColors = new Float32Array(vCount * 3);

  const cPebble = new T3.Color('#474239');
  const cShore = new T3.Color('#666a47');
  const cMoss = new T3.Color('#4d7c39');
  const cMossBright = new T3.Color('#6c9646');
  const cRock = new T3.Color('#69635d');
  const cRockDark = new T3.Color('#4b4744');
  const cSnow = new T3.Color('#f4f7fc');
  const tmpCol = new T3.Color();

  const bakeTerrainState = (displaced, outPos, outCol) => {
    for (let i = 0; i < vCount; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const y = sampleTerrainHeight(x, z, displaced);
      outPos[i * 3] = x;
      outPos[i * 3 + 1] = y;
      outPos[i * 3 + 2] = z;
    }
    posAttr.array.set(outPos);
    terrainGeo.computeVertexNormals();
    const normAttr = terrainGeo.attributes.normal;

    for (let i = 0; i < vCount; i++) {
      const x = outPos[i * 3];
      const y = outPos[i * 3 + 1];
      const z = outPos[i * 3 + 2];
      const ny = normAttr.getY(i);
      const nVar = fbm2(x * 0.25, z * 0.25, 3);

      // Algorithmic rock / moss / snow biome blending driven by height + slope + noise
      if (y < WATER_Y + 0.16) {
        tmpCol.copy(cPebble).lerp(cShore, Math.max(0, (y - (WATER_Y - 0.5)) / 0.66));
      } else {
        tmpCol.copy(cMoss).lerp(cMossBright, nVar);
        // Steep cliffs & rocky outcrops become striated granite
        const slopeRock = Math.max(0, Math.min(1, (0.86 - ny) / 0.26));
        const altRock = Math.max(0, Math.min(1, (y - 2.3 + (nVar - 0.5) * 1.1) / 2.2));
        const rockMix = Math.max(slopeRock, altRock * 0.92);
        const rTone = cRockDark.clone().lerp(cRock, nVar);
        tmpCol.lerp(rTone, rockMix);

        // Snow caps on upper peaks & ridges (less snow on sheer vertical rock faces)
        const snowLine = (displaced ? 4.4 : 3.2) + (nVar - 0.5) * 1.15;
        const snowAmt = Math.max(0, Math.min(1, (y - snowLine) / 1.45)) * Math.max(0.25, Math.min(1, (ny - 0.42) / 0.35));
        tmpCol.lerp(cSnow, snowAmt);
      }

      outCol[i * 3] = tmpCol.r;
      outCol[i * 3 + 1] = tmpCol.g;
      outCol[i * 3 + 2] = tmpCol.b;
    }
  };

  bakeTerrainState(false, flatPositions, flatColors);
  bakeTerrainState(true, dispPositions, dispColors);

  const terrainColorAttr = new T3.BufferAttribute(new Float32Array(dispColors), 3);
  terrainGeo.setAttribute('color', terrainColorAttr);

  const terrainMaps = Tex.createTerrainDetailMaps();
  const terrainMat = new T3.MeshStandardMaterial({
    color: '#ffffff',
    vertexColors: true,
    map: terrainMaps.map,
    bumpMap: terrainMaps.bumpMap,
    bumpScale: 0.26,
    roughnessMap: terrainMaps.roughnessMap,
    roughness: 0.9,
    metalness: 0.03,
  });
  const terrainMesh = mkMesh(terrainGeo, terrainMat, { cast: true, receive: true });
  natureGroup.add(terrainMesh);

  // ---------- 03 ALPHA-CUT FOLIAGE + 04 INSTANCING + 06 SUBSURFACE SCATTERING ----------
  const createCrossedPlanes = (w, h, planes = 3, yOffset = 0) => {
    const positions = [], normals = [], uvs = [], indices = [];
    for (let p = 0; p < planes; p++) {
      const a = (p / planes) * Math.PI;
      const ca = Math.cos(a), sa = Math.sin(a);
      const hw = w * 0.5;
      const base = p * 4;
      positions.push(
        -hw * ca, yOffset, -hw * sa,
        hw * ca, yOffset, hw * sa,
        hw * ca, yOffset + h, hw * sa,
        -hw * ca, yOffset + h, -hw * sa
      );
      for (let k = 0; k < 4; k++) normals.push(-sa, 0.32, ca);
      uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    const geo = new T3.BufferGeometry();
    geo.setAttribute('position', new T3.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new T3.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new T3.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  };

  const pineTex = Tex.createPineBranchTexture();
  const leafTex = Tex.createLeafClusterTexture();
  const grassTex = Tex.createGrassBladeTexture();
  const flowerTex = Tex.createFlowerTexture();

  // Materials with real alpha-cutout + backlit Subsurface Scattering
  const trunkMat = new T3.MeshStandardMaterial({ color: '#4d3524', roughness: 0.92, metalness: 0.0 });
  const pineAlphaMat = applySSS(
    new T3.MeshStandardMaterial({ map: pineTex, alphaTest: 0.42, side: T3.DoubleSide, roughness: 0.72, metalness: 0.0 }),
    '#aef55c', 1.15
  );
  const pineDepthMat = new T3.MeshDepthMaterial({ depthPacking: T3.RGBADepthPacking, map: pineTex, alphaTest: 0.42 });
  const pineSolidMat = applySSS(
    new T3.MeshStandardMaterial({ color: '#2e5c35', roughness: 0.86, metalness: 0.0 }),
    '#8fd952', 0.9
  );

  const leafAlphaMat = applySSS(
    new T3.MeshStandardMaterial({ map: leafTex, alphaTest: 0.42, side: T3.DoubleSide, roughness: 0.66, metalness: 0.0 }),
    '#d0ff6e', 1.25
  );
  const leafDepthMat = new T3.MeshDepthMaterial({ depthPacking: T3.RGBADepthPacking, map: leafTex, alphaTest: 0.42 });
  const leafSolidMat = applySSS(
    new T3.MeshStandardMaterial({ color: '#4e8842', roughness: 0.82, metalness: 0.0 }),
    '#c0f264', 0.9
  );

  const grassMat = applySSS(
    new T3.MeshStandardMaterial({ map: grassTex, alphaTest: 0.38, side: T3.DoubleSide, roughness: 0.78, metalness: 0.0 }),
    '#d4ff68', 1.35
  );
  const flowerMat = applySSS(
    new T3.MeshStandardMaterial({ map: flowerTex, alphaTest: 0.38, side: T3.DoubleSide, roughness: 0.62, metalness: 0.0 }),
    '#fff1b5', 1.6
  );

  // Deterministic placement generator across alpine shores & mountain slopes
  const pickLandSpots = (targetCount, seedBase, minY, maxY, minR, maxR, minScale, maxScale) => {
    const out = [];
    for (let i = 0; i < targetCount * 9 && out.length < targetCount; i++) {
      const s = seedBase + i * 31.7;
      // Bias slightly toward visible midground left/right peninsulas & back slopes
      const x = (rnd(s) * 2 - 1) * 32;
      const z = -26 + rnd(s + 3.1) * 36;
      const rStudio = Math.hypot(x, z);
      if (rStudio < minR || rStudio > maxR) continue;
      const y = sampleTerrainHeight(x, z, true);
      if (y < minY || y > maxY) continue;
      out.push({
        x,
        z,
        rotY: rnd(s + 7.3) * Math.PI * 2,
        scale: minScale + rnd(s + 11.9) * (maxScale - minScale),
        tint: rnd(s + 17.5),
      });
    }
    return out;
  };

  // Hero foreground/midground pine trees on left & right peninsulas so they're always prominent
  const heroPines = [
    { x: -13.6, z: 3.4, rotY: 0.4, scale: 1.18, tint: 0.5 },
    { x: -15.4, z: 0.6, rotY: 1.2, scale: 1.35, tint: 0.6 },
    { x: -14.2, z: -3.2, rotY: 2.1, scale: 1.28, tint: 0.4 },
    { x: -12.6, z: -6.8, rotY: 0.8, scale: 1.42, tint: 0.7 },
    { x: 13.8, z: 3.2, rotY: 1.9, scale: 1.22, tint: 0.5 },
    { x: 15.2, z: 0.1, rotY: 0.3, scale: 1.38, tint: 0.65 },
    { x: 14.0, z: -3.6, rotY: 2.8, scale: 1.32, tint: 0.45 },
    { x: 12.8, z: -6.9, rotY: 1.1, scale: 1.44, tint: 0.6 },
    { x: -7.6, z: -13.2, rotY: 0.5, scale: 1.48, tint: 0.55 },
    { x: 7.4, z: -13.0, rotY: 2.4, scale: 1.45, tint: 0.5 },
  ];
  const pineSpots = heroPines.concat(pickLandSpots(150, 101, WATER_Y + 0.35, 4.4, 11.4, 34, 0.72, 1.55));
  const leafSpots = [
    { x: -13.2, z: 5.4, rotY: 0.6, scale: 1.12, tint: 0.7 },
    { x: 13.4, z: 4.9, rotY: 1.8, scale: 1.08, tint: 0.8 },
    { x: -17.0, z: 2.4, rotY: 2.5, scale: 1.22, tint: 0.5 },
  ].concat(pickLandSpots(29, 709, WATER_Y + 0.35, 2.8, 11.6, 28, 0.75, 1.3));
  const grassSpots = pickLandSpots(1000, 1801, WATER_Y + 0.2, 3.1, 11.1, 29, 0.68, 1.42);
  const flowerSpots = pickLandSpots(420, 4201, WATER_Y + 0.25, 2.55, 11.1, 25, 0.76, 1.38);

  const PINE_FULL = pineSpots.length, PINE_LOW = 10;
  const LEAF_FULL = leafSpots.length, LEAF_LOW = 3;
  const GRASS_FULL = grassSpots.length, GRASS_LOW = 24;
  const FLOWER_FULL = flowerSpots.length, FLOWER_LOW = 14;
  const TOTAL_INSTANCES_FULL = PINE_FULL + LEAF_FULL + GRASS_FULL + FLOWER_FULL;
  const TOTAL_INSTANCES_LOW = PINE_LOW + LEAF_LOW + GRASS_LOW + FLOWER_LOW;

  const pineTrunkGeo = new T3.CylinderGeometry(0.05, 0.14, 1.0, 6);
  pineTrunkGeo.translate(0, 0.5, 0);
  const pineTrunksInst = new T3.InstancedMesh(pineTrunkGeo, trunkMat, PINE_FULL);
  pineTrunksInst.castShadow = true;
  pineTrunksInst.receiveShadow = true;

  const pineAlphaInst = new T3.InstancedMesh(createCrossedPlanes(1.95, 2.85, 3, 0.4), pineAlphaMat, PINE_FULL);
  pineAlphaInst.castShadow = true;
  pineAlphaInst.receiveShadow = true;
  pineAlphaInst.customDepthMaterial = pineDepthMat;

  const pineSolidGeo = new T3.ConeGeometry(0.92, 2.65, 7);
  pineSolidGeo.translate(0, 1.75, 0);
  const pineSolidInst = new T3.InstancedMesh(pineSolidGeo, pineSolidMat, PINE_FULL);
  pineSolidInst.castShadow = true;
  pineSolidInst.receiveShadow = true;

  const leafTrunkGeo = new T3.CylinderGeometry(0.06, 0.13, 1.1, 6);
  leafTrunkGeo.translate(0, 0.55, 0);
  const leafTrunksInst = new T3.InstancedMesh(leafTrunkGeo, trunkMat, LEAF_FULL);
  leafTrunksInst.castShadow = true;
  leafTrunksInst.receiveShadow = true;

  const leafAlphaInst = new T3.InstancedMesh(createCrossedPlanes(2.15, 2.25, 3, 0.72), leafAlphaMat, LEAF_FULL);
  leafAlphaInst.castShadow = true;
  leafAlphaInst.receiveShadow = true;
  leafAlphaInst.customDepthMaterial = leafDepthMat;

  const leafSolidGeo = new T3.IcosahedronGeometry(0.95, 0);
  leafSolidGeo.translate(0, 1.75, 0);
  const leafSolidInst = new T3.InstancedMesh(leafSolidGeo, leafSolidMat, LEAF_FULL);
  leafSolidInst.castShadow = true;
  leafSolidInst.receiveShadow = true;

  const grassInst = new T3.InstancedMesh(createCrossedPlanes(0.68, 0.52, 2, 0), grassMat, GRASS_FULL);
  grassInst.castShadow = false;
  grassInst.receiveShadow = true;

  const flowerInst = new T3.InstancedMesh(createCrossedPlanes(0.45, 0.48, 2, 0), flowerMat, FLOWER_FULL);
  flowerInst.castShadow = false;
  flowerInst.receiveShadow = true;

  const flowerPalette = ['#ffd54f', '#ff7062', '#c8a2ff', '#7ed4ff', '#fff7e6', '#ff9ec7'];
  const instDummy = new T3.Object3D();
  const instColor = new T3.Color();

  // Assign natural color variations per instance once
  pineSpots.forEach((s, i) => {
    instColor.setHSL(0.31 + (s.tint - 0.5) * 0.06, 0.34, 0.84 + (s.tint - 0.5) * 0.24);
    pineAlphaInst.setColorAt(i, instColor);
    pineSolidInst.setColorAt(i, instColor);
  });
  leafSpots.forEach((s, i) => {
    instColor.setHSL(0.24 + (s.tint - 0.5) * 0.12, 0.45, 0.88 + (s.tint - 0.5) * 0.2);
    leafAlphaInst.setColorAt(i, instColor);
    leafSolidInst.setColorAt(i, instColor);
  });
  grassSpots.forEach((s, i) => {
    instColor.setHSL(0.25 + (s.tint - 0.5) * 0.07, 0.38, 0.86 + (s.tint - 0.5) * 0.24);
    grassInst.setColorAt(i, instColor);
  });
  flowerSpots.forEach((s, i) => {
    instColor.set(flowerPalette[i % flowerPalette.length]);
    flowerInst.setColorAt(i, instColor);
  });
  [pineAlphaInst, pineSolidInst, leafAlphaInst, leafSolidInst, grassInst, flowerInst].forEach((m) => {
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });

  natureGroup.add(pineTrunksInst, pineAlphaInst, pineSolidInst, leafTrunksInst, leafAlphaInst, leafSolidInst, grassInst, flowerInst);

  // Lakeside brass lanterns (deck edge) + 2 glowing alpine lookout cabins on the headlands
  const lanternBulbMat = registerEmissive(
    new T3.MeshStandardMaterial({ color: '#fff4d4', emissive: '#ffae42', emissiveIntensity: 3.2, roughness: 0.12 }),
    3.2, 0.06
  );
  const cabinWinMat = registerEmissive(
    new T3.MeshStandardMaterial({ color: '#ffefc7', emissive: '#ffb347', emissiveIntensity: 3.1, roughness: 0.15 }),
    3.1, 0.08
  );

  // 6 warm lakeside brass post lanterns rimming the wooden studio deck
  const lanternAngles = [-1.15, -0.68, -0.24, 0.24, 0.68, 1.15];
  lanternAngles.forEach((ang) => {
    const lg = new T3.Group();
    const lr = FLOOR_R - 0.24;
    lg.position.set(Math.sin(ang) * lr, 0, Math.cos(ang) * lr);
    lg.add(
      mkMesh(new T3.CylinderGeometry(0.08, 0.12, 0.12, 10), MAT.darkSteel, { at: [0, 0.06, 0] }),
      mkMesh(new T3.CylinderGeometry(0.035, 0.045, 0.72, 10), MAT.darkSteel, { at: [0, 0.44, 0] }),
      mkMesh(new T3.CylinderGeometry(0.11, 0.09, 0.22, 6), lanternBulbMat, { at: [0, 0.88, 0], cast: false }),
      mkMesh(new T3.ConeGeometry(0.16, 0.12, 6), MAT.brass, { at: [0, 1.04, 0] })
    );
    addGlowHalo(lg, 0, 0.88, 0, 1.25, '#ffc966', 0.65);
    world.add(lg);
  });

  // 2 miniature alpine timber lookout cabins perched on left & right rocky peninsulas
  const cabinDefs = [
    { x: -15.4, z: 2.3, rotY: 0.72, scale: 0.92 },
    { x: 15.3, z: 1.9, rotY: -0.78, scale: 0.88 },
  ];
  const cabins = cabinDefs.map((def) => {
    const cg = new T3.Group();
    cg.rotation.y = def.rotY;
    cg.scale.setScalar(def.scale);
    const roofMat = new T3.MeshStandardMaterial({ color: '#5b3326', roughness: 0.82 });
    const cabinWood = new T3.MeshStandardMaterial({ color: '#7a4f30', roughness: 0.78 });
    cg.add(
      mkMesh(new T3.BoxGeometry(1.65, 1.15, 1.4), cabinWood, { at: [0, 0.58, 0] }),
      mkMesh(new T3.ConeGeometry(1.42, 0.95, 4), roofMat, { at: [0, 1.62, 0], rot: [0, Math.PI / 4, 0] }),
      mkMesh(new T3.BoxGeometry(0.24, 0.65, 0.24), new T3.MeshStandardMaterial({ color: '#58524d', roughness: 0.9 }), { at: [0.42, 1.68, -0.25] }),
      // Glowing golden cabin windows facing the lake & camera
      mkMesh(new T3.PlaneGeometry(0.42, 0.42), cabinWinMat, { at: [-0.36, 0.64, 0.71], cast: false, receive: false }),
      mkMesh(new T3.PlaneGeometry(0.42, 0.42), cabinWinMat, { at: [0.36, 0.64, 0.71], cast: false, receive: false }),
      mkMesh(new T3.PlaneGeometry(0.38, 0.42), cabinWinMat, { at: [0.835, 0.64, 0], rot: [0, Math.PI / 2, 0], cast: false, receive: false }),
      mkMesh(new T3.PlaneGeometry(0.38, 0.42), cabinWinMat, { at: [-0.835, 0.64, 0], rot: [0, -Math.PI / 2, 0], cast: false, receive: false })
    );
    addGlowHalo(cg, 0, 0.7, 0.95, 2.0, '#ffba52', 0.62);
    natureGroup.add(cg);
    return { group: cg, def };
  });

  // Snap all instanced trees, grass, wildflowers & alpine cabins onto the live terrain height
  const updateNatureHeights = (displaced) => {
    const placeSet = (spots, meshes, sinkY = 0.08) => {
      for (let i = 0; i < spots.length; i++) {
        const s = spots[i];
        const y = sampleTerrainHeight(s.x, s.z, displaced);
        instDummy.position.set(s.x, y - sinkY, s.z);
        instDummy.rotation.set(0, s.rotY, 0);
        instDummy.scale.setScalar(s.scale);
        instDummy.updateMatrix();
        for (let m = 0; m < meshes.length; m++) meshes[m].setMatrixAt(i, instDummy.matrix);
      }
      for (let m = 0; m < meshes.length; m++) meshes[m].instanceMatrix.needsUpdate = true;
    };
    placeSet(pineSpots, [pineTrunksInst, pineAlphaInst, pineSolidInst], 0.14);
    placeSet(leafSpots, [leafTrunksInst, leafAlphaInst, leafSolidInst], 0.12);
    placeSet(grassSpots, [grassInst], 0.05);
    placeSet(flowerSpots, [flowerInst], 0.04);
    cabins.forEach(({ group, def }) => {
      const y = Math.max(WATER_Y + 0.25, sampleTerrainHeight(def.x, def.z, displaced));
      group.position.set(def.x, y - 0.12, def.z);
    });
  };
  updateNatureHeights(fxState.displacement);

  // ---------- 07 PLANAR REFLECTION + 08 ANIMATED NORMALS (ALPINE LAKE) ----------
  const reflRes = isSoftwareGPU ? 256 : 384;
  const reflectRT = new T3.WebGLRenderTarget(reflRes, reflRes, {
    minFilter: T3.LinearFilter,
    magFilter: T3.LinearFilter,
  });
  let reflectDirty = true;
  let frameCounter = 0;
  const reflectCam = new T3.PerspectiveCamera(30, 1, 0.5, 160);
  const waterClipPlane = new T3.Plane(new T3.Vector3(0, 1, 0), -WATER_Y + 0.03);
  const biasMatrix = new T3.Matrix4().set(
    0.5, 0.0, 0.0, 0.5,
    0.0, 0.5, 0.0, 0.5,
    0.0, 0.0, 0.5, 0.5,
    0.0, 0.0, 0.0, 1.0
  );
  const waterNormalTex = Tex.createWaterNormalMap();
  const waterUniforms = {
    uReflectTex: { value: reflectRT.texture },
    uNormalMap: { value: waterNormalTex },
    uTextureMatrix: { value: new T3.Matrix4() },
    uTime: { value: 0 },
    uReflectStrength: { value: 1.0 },
    uRippleStrength: { value: 1.0 },
    uFogStrength: { value: 1.0 },
    uSunDir: { value: sun.position.clone().normalize() },
    uFogColor: { value: activeFog.color.clone() },
    uFogDensity: { value: activeFog.density },
  };
  const waterMat = new T3.ShaderMaterial({
    uniforms: waterUniforms,
    vertexShader: `
      uniform mat4 uTextureMatrix;
      varying vec4 vReflectUv;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vReflectUv = uTextureMatrix * wp;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform sampler2D uReflectTex;
      uniform sampler2D uNormalMap;
      uniform float uTime;
      uniform float uReflectStrength;
      uniform float uRippleStrength;
      uniform float uFogStrength;
      uniform vec3 uSunDir;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      varying vec4 vReflectUv;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      void main() {
        vec2 uv1 = vWorldPos.xz * 0.115 + vec2(uTime * 0.038, uTime * 0.024);
        vec2 uv2 = vWorldPos.xz * 0.195 + vec2(-uTime * 0.031, uTime * 0.043);
        vec3 n1 = texture2D(uNormalMap, uv1).xyz * 2.0 - 1.0;
        vec3 n2 = texture2D(uNormalMap, uv2).xyz * 2.0 - 1.0;
        vec2 ripple = (n1.xy + n2.xy) * 0.5 * uRippleStrength;
        vec3 N = normalize(vec3(ripple.x * 0.65, 1.0, ripple.y * 0.65));

        vec3 V = normalize(cameraPosition - vWorldPos);
        float NoV = max(dot(N, V), 0.0);
        float fresnel = 0.16 + 0.84 * pow(1.0 - NoV, 3.2);

        float deckDist = length(vWorldPos.xz);
        float shallow = 1.0 - smoothstep(10.0, 14.5, deckDist);
        vec3 deepCol = vec3(0.055, 0.145, 0.21);
        vec3 shallowCol = vec3(0.12, 0.30, 0.34);
        vec3 baseWater = mix(deepCol, shallowCol, shallow * 0.72);

        vec2 projUv = vReflectUv.xy / max(vReflectUv.w, 0.0001);
        projUv += ripple * 0.032;
        projUv = clamp(projUv, vec2(0.002), vec2(0.998));
        vec3 reflCol = texture2D(uReflectTex, projUv).rgb;

        vec3 skyFallback = mix(vec3(0.18, 0.27, 0.36), vec3(0.42, 0.35, 0.30), uFogStrength);
        vec3 envRefl = mix(skyFallback, reflCol, uReflectStrength);

        vec3 col = mix(baseWater, envRefl, fresnel * (0.28 + 0.72 * uReflectStrength));

        vec3 L = normalize(uSunDir);
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), mix(180.0, 68.0, uRippleStrength));
        col += vec3(1.55, 1.15, 0.72) * spec * (0.35 + 0.85 * uRippleStrength);

        float foamWave = sin(uTime * 2.2 + vWorldPos.x * 1.4 + vWorldPos.z * 1.4) * 0.08 * uRippleStrength;
        float foam = (1.0 - smoothstep(10.25, 11.15 + foamWave, deckDist)) * 0.22;
        col = mix(col, vec3(0.76, 0.84, 0.88), foam);

        if (uFogStrength > 0.001) {
          float dist = length(cameraPosition - vWorldPos);
          float fogF = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
          col = mix(col, uFogColor, clamp(fogF, 0.0, 0.85) * uFogStrength);
        }

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const waterMesh = new T3.Mesh(new T3.PlaneGeometry(96, 78), waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.set(0, WATER_Y, -4);
  waterMesh.receiveShadow = false;
  natureGroup.add(waterMesh);

  // ---------- 09 VOLUMETRIC FOG & GOLDEN-HOUR MIST LAYERS + SUN SHAFTS ----------
  const mistTex = Tex.createMistNoiseTexture();
  const mistUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0.36 },
    uNoiseTex: { value: mistTex },
  };
  const mistMat = new T3.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T3.DoubleSide,
    uniforms: mistUniforms,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWp;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWp = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform sampler2D uNoiseTex;
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vWp;
      void main() {
        vec2 drift = vec2(uTime * 0.012, -uTime * 0.006);
        float n1 = texture2D(uNoiseTex, vWp.xz * 0.025 + drift).r;
        float n2 = texture2D(uNoiseTex, vWp.xz * 0.052 - drift * 1.4).r;
        float n = n1 * 0.68 + n2 * 0.32;
        float rDeck = length(vWp.xz);
        float clearStudio = smoothstep(9.2, 14.2, rDeck);
        float edgeFade = 1.0 - smoothstep(0.32, 0.5, length(vUv - 0.5));
        float alpha = smoothstep(0.32, 0.76, n) * clearStudio * edgeFade * uOpacity;
        vec3 mistCol = mix(vec3(0.95, 0.68, 0.42), vec3(1.15, 0.85, 0.55), smoothstep(-8.0, 18.0, vWp.x));
        gl_FragColor = vec4(mistCol, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  [0.35, 2.05].forEach((my, idx) => {
    const plane = new T3.Mesh(new T3.PlaneGeometry(74, 54), mistMat);
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(0, my, -8 - idx * 3.0);
    plane.renderOrder = 2;
    natureGroup.add(plane);
    volumetricMeshes.push(plane);
  });

  // Diagonal alpine golden-hour volumetric sun shafts streaming past the peaks
  const shaftMat = new T3.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T3.AdditiveBlending,
    side: T3.DoubleSide,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float beam = exp(-pow((vUv.x - 0.5) * 3.4, 2.0));
        float vFade = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.65, 1.0, vUv.y));
        float shimmer = 0.88 + 0.12 * sin(uTime * 0.9 + vUv.x * 8.0);
        gl_FragColor = vec4(1.0, 0.78, 0.46, beam * vFade * shimmer * 0.13);
      }
    `,
  });
  [
    { at: [-6.5, 6.4, -14.5], rot: [0.1, 0.15, 0.48], sc: [8.5, 18, 1] },
    { at: [5.5, 6.8, -15.5], rot: [0.1, -0.1, 0.45], sc: [9.5, 19, 1] },
    { at: [14.5, 5.2, -9.0], rot: [0.12, -0.25, 0.48], sc: [7.5, 16, 1] },
  ].forEach((s) => {
    const sh = new T3.Mesh(new T3.PlaneGeometry(1, 1), shaftMat);
    sh.position.set(...s.at);
    sh.rotation.set(...s.rot);
    sh.scale.set(...s.sc);
    sh.renderOrder = 3;
    natureGroup.add(sh);
    volumetricMeshes.push(sh);
  });

  // ---------- 10 EMISSIVE + REAL MULTI-PASS OPTICAL BLOOM PIPELINE ----------
  const supportsHalfFloat = r.capabilities.isWebGL2
    && (r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float'));
  const rtType = supportsHalfFloat ? T3.HalfFloatType : T3.UnsignedByteType;
  const sceneRT = new T3.WebGLRenderTarget(1, 1, {
    type: rtType,
    minFilter: T3.LinearFilter,
    magFilter: T3.LinearFilter,
  });
  const bloomRT_A = new T3.WebGLRenderTarget(1, 1, {
    type: rtType,
    minFilter: T3.LinearFilter,
    magFilter: T3.LinearFilter,
    depthBuffer: false,
  });
  const bloomRT_B = new T3.WebGLRenderTarget(1, 1, {
    type: rtType,
    minFilter: T3.LinearFilter,
    magFilter: T3.LinearFilter,
    depthBuffer: false,
  });

  const postCam = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const postQuadGeo = new T3.PlaneGeometry(2, 2);

  const brightBlurHMat = new T3.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tScene: { value: sceneRT.texture },
      uTexel: { value: new T3.Vector2(1 / 256, 1 / 256) },
      uThreshold: { value: supportsHalfFloat ? 0.92 : 0.78 },
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }`,
    fragmentShader: `
      uniform sampler2D tScene;
      uniform vec2 uTexel;
      uniform float uThreshold;
      varying vec2 vUv;
      vec3 bright(vec3 c) {
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        float soft = smoothstep(uThreshold * 0.72, uThreshold * 1.45, l);
        return c * soft;
      }
      void main() {
        vec2 o1 = vec2(uTexel.x * 1.45, 0.0);
        vec2 o2 = vec2(uTexel.x * 3.35, 0.0);
        vec3 sum = bright(texture2D(tScene, vUv).rgb) * 0.294;
        sum += (bright(texture2D(tScene, vUv + o1).rgb) + bright(texture2D(tScene, vUv - o1).rgb)) * 0.265;
        sum += (bright(texture2D(tScene, vUv + o2).rgb) + bright(texture2D(tScene, vUv - o2).rgb)) * 0.088;
        gl_FragColor = vec4(sum, 1.0);
      }
    `,
  });

  const blurVMat = new T3.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tBloom: { value: bloomRT_A.texture },
      uTexel: { value: new T3.Vector2(1 / 256, 1 / 256) },
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }`,
    fragmentShader: `
      uniform sampler2D tBloom;
      uniform vec2 uTexel;
      varying vec2 vUv;
      void main() {
        vec2 o1 = vec2(0.0, uTexel.y * 1.45);
        vec2 o2 = vec2(0.0, uTexel.y * 3.35);
        vec3 sum = texture2D(tBloom, vUv).rgb * 0.294;
        sum += (texture2D(tBloom, vUv + o1).rgb + texture2D(tBloom, vUv - o1).rgb) * 0.265;
        sum += (texture2D(tBloom, vUv + o2).rgb + texture2D(tBloom, vUv - o2).rgb) * 0.088;
        gl_FragColor = vec4(sum, 1.0);
      }
    `,
  });

  const compositeMat = new T3.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tScene: { value: sceneRT.texture },
      tBloom: { value: bloomRT_B.texture },
      uBloomStrength: { value: 0.72 },
      uExposure: { value: r.toneMappingExposure },
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }`,
    fragmentShader: `
      uniform sampler2D tScene;
      uniform sampler2D tBloom;
      uniform float uBloomStrength;
      uniform float uExposure;
      varying vec2 vUv;
      vec3 acesFilm(vec3 x) {
        const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
        return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
      }
      void main() {
        vec3 hdr = texture2D(tScene, vUv).rgb + texture2D(tBloom, vUv).rgb * uBloomStrength;
        vec3 mapped = acesFilm(hdr * uExposure);
        vec3 srgb = pow(mapped, vec3(1.0 / 2.2));
        gl_FragColor = vec4(srgb, 1.0);
      }
    `,
  });

  const postSceneBrightH = new T3.Scene();
  postSceneBrightH.add(new T3.Mesh(postQuadGeo, brightBlurHMat));
  const postSceneBlurV = new T3.Scene();
  postSceneBlurV.add(new T3.Mesh(postQuadGeo, blurVMat));
  const postSceneComposite = new T3.Scene();
  postSceneComposite.add(new T3.Mesh(postQuadGeo, compositeMat));

  // ---------- APPLY / TOGGLE ALL 10 TECHNIQUES ----------
  const applyFX = (key) => {
    const on = Boolean(fxState[key]);
    reflectDirty = true;
    if (key === 'displacement') {
      terrainGeo.attributes.position.array.set(on ? dispPositions : flatPositions);
      terrainGeo.attributes.position.needsUpdate = true;
      terrainGeo.computeVertexNormals();
      terrainColorAttr.array.set(on ? dispColors : flatColors);
      terrainColorAttr.needsUpdate = true;
      updateNatureHeights(on);
      r.shadowMap.needsUpdate = true;
    } else if (key === 'proceduralTextures') {
      terrainMat.vertexColors = on;
      terrainMat.color.set(on ? '#ffffff' : '#96918b');
      terrainMat.map = on ? terrainMaps.map : null;
      terrainMat.bumpMap = on ? terrainMaps.bumpMap : null;
      terrainMat.roughnessMap = on ? terrainMaps.roughnessMap : null;
      terrainMat.needsUpdate = true;

      MAT.floor.map = on ? woodMaps.map : null;
      MAT.floor.bumpMap = on ? woodMaps.bumpMap : null;
      MAT.floor.roughnessMap = on ? woodMaps.roughnessMap : null;
      MAT.floor.color.set(on ? '#ffffff' : '#a87c54');
      MAT.floor.needsUpdate = true;

      MAT.acoustics.map = on ? slatMaps.map : null;
      MAT.acoustics.bumpMap = on ? slatMaps.bumpMap : null;
      MAT.acoustics.color.set(on ? '#ffffff' : '#8b5e3c');
      MAT.acoustics.needsUpdate = true;
    } else if (key === 'alphaCutFoliage') {
      pineAlphaInst.visible = on;
      pineSolidInst.visible = !on;
      leafAlphaInst.visible = on;
      leafSolidInst.visible = !on;
      grassMat.map = on ? grassTex : null;
      grassMat.alphaTest = on ? 0.38 : 0.0;
      grassMat.color.set(on ? '#ffffff' : '#4a7c38');
      grassMat.needsUpdate = true;
      flowerMat.map = on ? flowerTex : null;
      flowerMat.alphaTest = on ? 0.38 : 0.0;
      flowerMat.needsUpdate = true;
      r.shadowMap.needsUpdate = true;
    } else if (key === 'instancing') {
      pineTrunksInst.count = pineAlphaInst.count = pineSolidInst.count = on ? PINE_FULL : PINE_LOW;
      leafTrunksInst.count = leafAlphaInst.count = leafSolidInst.count = on ? LEAF_FULL : LEAF_LOW;
      grassInst.count = on ? GRASS_FULL : GRASS_LOW;
      flowerInst.count = on ? FLOWER_FULL : FLOWER_LOW;
      r.shadowMap.needsUpdate = true;
    } else if (key === 'softShadows') {
      r.shadowMap.enabled = on;
      sun.castShadow = on;
      r.shadowMap.autoUpdate = false;
      r.shadowMap.needsUpdate = true;
      scene.traverse((obj) => {
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => { if (m && m.isMaterial) m.needsUpdate = true; });
        }
      });
    } else if (key === 'subsurfaceScattering') {
      sssUniforms.uSssStrength.value = on ? 1.0 : 0.0;
    } else if (key === 'planarReflection') {
      waterUniforms.uReflectStrength.value = on ? 1.0 : 0.0;
    } else if (key === 'animatedNormals') {
      waterUniforms.uRippleStrength.value = on ? 1.0 : 0.0;
    } else if (key === 'volumetricFog') {
      scene.fog = on ? activeFog : null;
      scene.background.copy(on ? bgColFog : bgColClear);
      skyUniforms.uFogMix.value = on ? 1.0 : 0.0;
      waterUniforms.uFogStrength.value = on ? 1.0 : 0.0;
      volumetricMeshes.forEach((m) => { m.visible = on; });
      hemi.color.set(on ? '#ffe9cc' : '#e6f2ff');
      sun.color.set(on ? '#ffdca8' : '#fff7eb');
    } else if (key === 'emissiveBloom') {
      emissiveRegistry.forEach((entry) => {
        if ('emissiveIntensity' in entry.mat) {
          entry.mat.emissiveIntensity = on ? entry.onIntensity : entry.offIntensity;
        }
      });
      glowSprites.forEach((sp) => { sp.visible = on; });
    }
  };

  const persistFX = () => {
    try { localStorage.setItem('axon_fx_v1', JSON.stringify(fxState)); } catch {}
  };

  const applyAllFX = () => {
    FX_LIST.forEach((f) => applyFX(f.id));
  };

  // Planar reflection pass helper (only invoked when 07 Planar reflection is ON)
  const reflectLook = new T3.Vector3();
  const renderPlanarReflection = () => {
    reflectCam.fov = cam.fov;
    reflectCam.aspect = cam.aspect;
    reflectCam.near = cam.near;
    reflectCam.far = cam.far;
    if (cam.view && cam.view.enabled) {
      reflectCam.setViewOffset(
        cam.view.fullWidth, cam.view.fullHeight,
        cam.view.offsetX, cam.view.offsetY,
        cam.view.width, cam.view.height
      );
    } else {
      reflectCam.clearViewOffset();
    }
    reflectCam.position.set(cam.position.x, 2 * WATER_Y - cam.position.y, cam.position.z);
    reflectLook.set(camTarget.x, 2 * WATER_Y - camTarget.y, camTarget.z);
    reflectCam.up.set(0, 1, 0);
    reflectCam.lookAt(reflectLook);
    reflectCam.updateMatrixWorld();
    reflectCam.updateProjectionMatrix();

    waterUniforms.uTextureMatrix.value
      .copy(biasMatrix)
      .multiply(reflectCam.projectionMatrix)
      .multiply(reflectCam.matrixWorldInverse);

    // Hide lake surface + tiny blades + fog planes during reflection pass for crispness & speed
    waterMesh.visible = false;
    const prevGrass = grassInst.visible;
    const prevFlower = flowerInst.visible;
    grassInst.visible = false;
    flowerInst.visible = false;
    const prevVol = volumetricMeshes.map((m) => m.visible);
    volumetricMeshes.forEach((m) => { m.visible = false; });

    const prevTarget = r.getRenderTarget();
    r.clippingPlanes = [waterClipPlane];
    r.setRenderTarget(reflectRT);
    r.clear();
    r.render(scene, reflectCam);
    r.setRenderTarget(prevTarget);
    r.clippingPlanes = [];

    waterMesh.visible = true;
    grassInst.visible = prevGrass;
    flowerInst.visible = prevFlower;
    volumetricMeshes.forEach((m, i) => { m.visible = prevVol[i]; });
  };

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

  let scenicMode = false;
  const fxListeners = new Set();
  const notifyFx = () => {
    const snap = { ...fxState };
    fxListeners.forEach((fn) => { try { fn(snap); } catch {} });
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
    setScenic: (on) => {
      scenicMode = Boolean(on);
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
    fx: {
      list: FX_LIST,
      state: fxState,
      set: (id, on) => {
        if (!(id in fxState)) return false;
        fxState[id] = Boolean(on);
        applyFX(id);
        persistFX();
        notifyFx();
        kick();
        return fxState[id];
      },
      setAll: (on) => {
        const val = Boolean(on);
        FX_LIST.forEach((f) => { fxState[f.id] = val; });
        applyAllFX();
        persistFX();
        notifyFx();
        kick();
      },
      onChange: (fn) => {
        if (typeof fn === 'function') fxListeners.add(fn);
        return () => fxListeners.delete(fn);
      },
      stats: () => ({
        activeCount: FX_LIST.filter((f) => fxState[f.id]).length,
        totalCount: FX_LIST.length,
        instances: fxState.instancing ? TOTAL_INSTANCES_FULL : TOTAL_INSTANCES_LOW,
        halfFloatBloom: supportsHalfFloat,
        scenic: scenicMode,
      }),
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
      camYawTgt = Math.max(-1.45, Math.min(1.45, drag.yaw - dx * 0.0042));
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

  // Camera & post-processing render target sizing
  const size = () => {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, isSoftwareGPU ? 1 : 1.5);
    r.setPixelRatio(dpr);
    r.setSize(w, h, false);

    const pw = Math.max(1, Math.floor(w * dpr));
    const ph = Math.max(1, Math.floor(h * dpr));
    sceneRT.setSize(pw, ph);
    const bw = Math.min(256, Math.max(64, Math.floor(pw / 4)));
    const bh = Math.min(256, Math.max(64, Math.floor(ph / 4)));
    bloomRT_A.setSize(bw, bh);
    bloomRT_B.setSize(bw, bh);
    brightBlurHMat.uniforms.uTexel.value.set(1 / bw, 1 / bh);
    blurVMat.uniforms.uTexel.value.set(1 / bw, 1 / bh);

    cam.aspect = w / h;
    const wide = w > 760;
    cam.fov = scenicMode ? 35 : expandedMode ? 33 : wide ? 31 : 38;
    if (wide && !expandedMode && !scenicMode) cam.setViewOffset(w, h, -w * 0.11, 0, w, h);
    else cam.clearViewOffset();
    cam.updateProjectionMatrix();
    reflectDirty = true;
    kick();
  };

  // ==================== MAIN ANIMATION & GAME LOOP ====================
  const camTarget = new T3.Vector3(0, 1.35, -0.6);
  const desiredCamPos = new T3.Vector3(0, 11.4, 24.4);
  cam.position.copy(desiredCamPos);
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

    // 3. Animate mini-realistic studio props, water normals, volumetric mist & 2.5D signs
    if (!still) {
      if (fxState.animatedNormals) waterUniforms.uTime.value = q;
      if (fxState.volumetricFog) {
        mistUniforms.uTime.value = q;
        shaftMat.uniforms.uTime.value = q;
      }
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
    const followX = scenicMode ? 0 : player.position.x * 0.5;
    const followZ = scenicMode ? -2.2 : player.position.z * 0.42 - 0.8;
    const camDist = scenicMode ? 31.0 : expandedMode ? 22.8 : 25.0;
    const camElev = scenicMode ? 10.0 : expandedMode ? 10.6 : 11.4;
    const parallaxYaw = camYaw + mx * 0.055;

    desiredCamPos.set(
      followX + Math.sin(parallaxYaw) * camDist,
      camElev - my * 0.45,
      followZ + Math.cos(parallaxYaw) * camDist
    );
    cam.position.lerp(desiredCamPos, Math.min(1, dt * 5));
    camTarget.lerp(new T3.Vector3(followX, scenicMode ? 1.85 : 1.35, followZ), Math.min(1, dt * 6));
    cam.lookAt(camTarget);
    cam.updateMatrixWorld();

    // 5. Lazy shadow map update (re-render shadows when explorer moves or periodically)
    frameCounter++;
    if (fxState.softShadows && (speed > 0.08 || pJumpY > 0.005 || frameCounter % (isSoftwareGPU ? 12 : 4) === 0)) {
      r.shadowMap.needsUpdate = true;
    }

    // 6. Render planar reflection pass (07 Planar reflection, throttled for high FPS)
    const reflEvery = isSoftwareGPU ? 5 : 2;
    if (fxState.planarReflection && (reflectDirty || frameCounter % reflEvery === 0)) {
      renderPlanarReflection();
      reflectDirty = false;
    }

    // 7. Render scene + optional multi-pass optical HDR bloom (10 Emissive + bloom)
    if (fxState.emissiveBloom) {
      r.setRenderTarget(sceneRT);
      r.clear();
      r.render(scene, cam);

      r.setRenderTarget(bloomRT_A);
      r.render(postSceneBrightH, postCam);

      r.setRenderTarget(bloomRT_B);
      r.render(postSceneBlurV, postCam);

      r.setRenderTarget(null);
      const prevTM = r.toneMapping;
      r.toneMapping = T3.NoToneMapping;
      r.render(postSceneComposite, postCam);
      r.toneMapping = prevTM;
    } else {
      r.setRenderTarget(null);
      r.render(scene, cam);
    }
  };

  let raf = 0;
  let paceTimer = 0;
  const scheduleNext = (delayMs = 0) => {
    if (!seen || document.hidden || raf || paceTimer) return;
    if (delayMs > 0) {
      paceTimer = setTimeout(() => {
        paceTimer = 0;
        if (seen && !document.hidden && !raf) raf = requestAnimationFrame(loop);
      }, delayMs);
    } else {
      raf = requestAnimationFrame(loop);
    }
  };
  const loop = (n) => {
    raf = 0;
    const t0 = performance.now();
    draw(n);
    const elapsed = performance.now() - t0;
    // Yield breathing room on software/slow GPUs so UI clicks & compositor never starve
    const delay = isSoftwareGPU ? Math.max(40, Math.min(110, Math.round(elapsed * 0.9))) : (elapsed > 30 ? 18 : 0);
    scheduleNext(delay);
  };
  const kick = () => {
    if (paceTimer) { clearTimeout(paceTimer); paceTimer = 0; }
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

  // Initial population & apply all 10 FX states
  rebuildVideoGallery(window.LIB.getVideos ? window.LIB.getVideos() : []);
  applyAllFX();
  size();
  kick();
  window.dispatchEvent(new CustomEvent('world-fx-ready'));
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
