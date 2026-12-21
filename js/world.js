import * as THREE from '../vendor/three.module.min.js';

export const LAYERS = [
  {
    idx: 0,
    code: 'LVL 1',
    depthLabel: '0m',
    name: 'SUPERFÍCIE (F.U.D.E.U.)',
    y: -3.5,
    floorY: -8.5,
    fogColor: 0x0b4c6b,
    fogDensity: 0.017,
    floorColor: 0x26485c,
    accent: 0x38e2ff,
    trashCount: 52,
    oilCount: 28,
    barrelCount: 8,
    lore: {
      id: 'log_1',
      title: 'Log #1 — Memorando do Gerente Ribas (Superfície)',
      narrator: '“A FIASC-O jurou que o fungo SF-D só matava pragas. Agora estamos morando numa lata de petróleo no meio do mar — e jogando o lixo pela borda. O que poderia dar errado?”',
      full: 'Relatório Interno F.U.D.E.U. — Gerente Ribas: Depois que o pesticida fúngico SF-D da FIASC-O tomou os continentes, construímos esta megaplataforma. A ordem lá de cima é simples: despejar todo excedente ao redor do CANO central. Ninguém vai olhar para baixo mesmo.'
    }
  },
  {
    idx: 1,
    code: 'LVL 2',
    depthLabel: '15m',
    name: 'CAMADA RASO',
    y: -19.5,
    floorY: -24.5,
    fogColor: 0x083b5c,
    fogDensity: 0.019,
    floorColor: 0x3f5e66,
    accent: 0x24e5b2,
    trashCount: 56,
    oilCount: 34,
    barrelCount: 12,
    lore: {
      id: 'log_2',
      title: 'Log #2 — Anotação de Erosão no CANO (Raso)',
      narrator: '“Olha só: o óleo vazando subiu raspando o buraco do cano por anos e abriu um túnel vertical direto pelas camadas. Conveniente pro drone, péssimo pro oceano.”',
      full: 'Registro Técnico — Helena Kraus: O vazamento contínuo da junta inferior gerou erosão ao redor de todo o CANO central. As aberturas naturais entre as camadas ficaram todas alinhadas ao tubo. Se o ZELADOR limpar cada platô, os selos de lodo cedem e liberam a descida.'
    }
  },
  {
    idx: 2,
    code: 'LVL 3',
    depthLabel: '30m',
    name: 'RECIFE SOTERRADO',
    y: -35.5,
    floorY: -40.5,
    fogColor: 0x092c54,
    fogDensity: 0.021,
    floorColor: 0x2a3b52,
    accent: 0xff70a6,
    trashCount: 58,
    oilCount: 40,
    barrelCount: 14,
    lore: {
      id: 'log_3',
      title: 'Log #3 — Projeto ZELADOR (Recife)',
      narrator: '“Quando a sujeira sai daqui, os corais voltam a brilhar quase na hora. A Helena sempre dizia que o mar só precisava de uma ajudinha para lembrar como viver.”',
      full: 'Diário de Helena Kraus: Enquanto a diretoria constrói a arca orbital DOROTIS (FDS) para fugir daqui, terminei a fábrica automatizada ZELADOR. Os recifes abaixo da F.U.D.E.U. não estão mortos — só sufocados. Limpe a crosta e eles florescem de novo.'
    }
  },
  {
    idx: 3,
    code: 'LVL 4',
    depthLabel: '50m',
    name: 'TALUDE PROFUNDO',
    y: -51.5,
    floorY: -56.5,
    fogColor: 0x061b3d,
    fogDensity: 0.023,
    floorColor: 0x1d273d,
    accent: 0xffb732,
    trashCount: 54,
    oilCount: 44,
    barrelCount: 18,
    lore: {
      id: 'log_4',
      title: 'Log #4 — Evacuação DOROTIS (FDS) (Talude)',
      narrator: '“A última cápsula da DOROTIS decolou faz décadas. Só ficou uma pessoa na sala de controle… e um aquário bem insistente.”',
      full: 'Transmissão Final — Fundação DOROTIS de Sobrevivência (FDS): Evacuação concluída. A engenheira Helena Kraus recusou o embarque alegando que “alguém precisava calibrar os drones e cuidar do aquário”. Plataforma F.U.D.E.U. marcada como abandonada.'
    }
  },
  {
    idx: 4,
    code: 'LVL 5',
    depthLabel: '80m',
    name: 'ABISMO BIOLUMINESCENTE',
    y: -67.5,
    floorY: -72.5,
    fogColor: 0x040d26,
    fogDensity: 0.024,
    floorColor: 0x11182c,
    accent: 0x4ef2ff,
    trashCount: 50,
    oilCount: 48,
    barrelCount: 22,
    lore: {
      id: 'log_5',
      title: 'Log #5 — O Segredo da Sala de Controle (Abismo)',
      narrator: '“Achou mesmo que tinha um humano aí em cima? Quem tá pilotando o ZELADOR desde o começo é o Pipoca — o peixe-palhaço da Helena dentro de um traje-aquário!”',
      full: 'Arquivo Secreto #00 — Helena Kraus: “Se você chegou até o Abismo, meu pequeno amigo conseguiu. Construí o traje-aquário acoplado ao console ZELADOR para você, Pipoca. O oceano agora é seu lar de volta. Limpe tudo e traga os outros peixes para casa.”'
    }
  }
];

export const LAYER_RADIUS = 19.5;
export const PIPE_RADIUS = 2.3;
export const SHAFT_HOLE_RADIUS = 5.4;

function makePipeTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#384654';
  ctx.fillRect(0, 0, 256, 512);
  // Rust & vertical oil streaks
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 62, 28, 0.35)' : 'rgba(12, 16, 22, 0.42)';
    ctx.fillRect(Math.random() * 256, 0, 5 + Math.random() * 14, 512);
  }
  // Yellow hazard band
  ctx.fillStyle = '#f2b81b';
  ctx.fillRect(0, 220, 256, 36);
  ctx.fillStyle = '#181c22';
  for (let x = 0; x < 256; x += 32) {
    ctx.fillRect(x, 220, 14, 36);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFloorRingGeo(innerR, outerR) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
  if (innerR > 0) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }
  const geo = new THREE.ShapeGeometry(shape, 40);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

export function buildOceanWorld(scene) {
  const worldGroup = new THREE.Group();

  // Underwater lights
  const hemi = new THREE.HemisphereLight(0x7be4ff, 0x0a1e33, 1.15);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xc4f6ff, 1.25);
  sun.position.set(12, 30, 10);
  scene.add(sun);

  // Shimmering ocean surface plane overhead (y = +1.5)
  const surfMat = new THREE.MeshBasicMaterial({
    color: 0x5be4ff,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide
  });
  const surface = new THREE.Mesh(new THREE.CircleGeometry(42, 36), surfMat);
  surface.rotation.x = Math.PI / 2;
  surface.position.y = 1.8;
  worldGroup.add(surface);

  // F.U.D.E.U. Oil Rig underside structure above the surface!
  const rigMat = new THREE.MeshStandardMaterial({ color: 0x2b3645, metalness: 0.65, roughness: 0.45 });
  const rigDeck = new THREE.Mesh(new THREE.BoxGeometry(28, 1.4, 28), rigMat);
  rigDeck.position.set(0, 4.6, 0);
  worldGroup.add(rigDeck);
  [[-11, -11], [11, -11], [-11, 11], [11, 11]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 18, 14), rigMat);
    leg.position.set(lx, -3, lz);
    worldGroup.add(leg);
  });

  // THE MONUMENTAL CENTRAL PIPE ("O CANO") stretching through ALL 5 LAYERS!
  const pipeMat = new THREE.MeshStandardMaterial({
    map: makePipeTexture(),
    metalness: 0.55,
    roughness: 0.5
  });
  const centralPipe = new THREE.Mesh(new THREE.CylinderGeometry(PIPE_RADIUS, PIPE_RADIUS, 84, 24), pipeMat);
  centralPipe.position.set(0, -36, 0);
  worldGroup.add(centralPipe);

  // Pipe flange rings & glowing depth markers on every layer
  const seals = [];
  const coralsByLayer = [[], [], [], [], []];

  LAYERS.forEach((layer, idx) => {
    const isBottom = idx === LAYERS.length - 1;

    // Platform / Seafloor shelf around the eroded central CANO hole!
    const innerR = isBottom ? PIPE_RADIUS - 0.1 : SHAFT_HOLE_RADIUS;
    const shelfGeo = makeFloorRingGeo(innerR, LAYER_RADIUS + 3);
    const shelfMat = new THREE.MeshStandardMaterial({
      color: layer.floorColor,
      roughness: 0.85,
      metalness: 0.08,
      side: THREE.DoubleSide
    });
    const shelf = new THREE.Mesh(shelfGeo, shelfMat);
    shelf.position.y = layer.floorY;
    worldGroup.add(shelf);

    // Outer rocky cylinder wall keeping each underwater cavern atmospheric
    const wallGeo = new THREE.CylinderGeometry(LAYER_RADIUS + 2.5, LAYER_RADIUS + 2.5, 16, 28, 1, true);
    const wallMat = new THREE.MeshStandardMaterial({
      color: layer.fogColor,
      roughness: 0.95,
      side: THREE.BackSide,
      transparent: true,
      opacity: 0.55
    });
    const wall = new THREE.Mesh(wallGeo, wallMat);
    wall.position.y = layer.floorY + 8;
    worldGroup.add(wall);

    // Glowing guide collar mounted on the CANO at each layer
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(PIPE_RADIUS + 0.18, 0.22, 10, 28),
      new THREE.MeshBasicMaterial({ color: layer.accent })
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.y = layer.y + 1.2;
    worldGroup.add(collar);

    // Point light near the CANO so each layer feels distinct and readable
    const pl = new THREE.PointLight(layer.accent, 2.4, 28);
    pl.position.set(0, layer.y + 2.5, 4);
    worldGroup.add(pl);

    // Erosion Shaft Oil Seal blocking descent to next layer until 70% cleaned!
    if (!isBottom) {
      const sealGeo = makeFloorRingGeo(PIPE_RADIUS, SHAFT_HOLE_RADIUS + 0.3);
      const sealMat = new THREE.MeshStandardMaterial({
        color: 0x1b1414,
        emissive: 0x591e08,
        roughness: 0.35,
        metalness: 0.2,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide
      });
      const sealMesh = new THREE.Mesh(sealGeo, sealMat);
      sealMesh.position.y = layer.floorY + 0.08;
      worldGroup.add(sealMesh);

      const sealRing = new THREE.Mesh(
        new THREE.TorusGeometry(SHAFT_HOLE_RADIUS, 0.22, 8, 32),
        new THREE.MeshBasicMaterial({ color: 0xff6b35 })
      );
      sealRing.rotation.x = Math.PI / 2;
      sealRing.position.y = layer.floorY + 0.2;
      worldGroup.add(sealRing);

      seals.push({ layerIdx: idx, mesh: sealMesh, ring: sealRing, open: false, y: layer.floorY });
    }

    // Add corals (especially rich in LVL 3 Reef & LVL 2 Raso) that bloom as you clean!
    const coralCount = idx === 2 ? 28 : idx === 1 ? 14 : idx === 4 ? 14 : 6;
    const bloomPalette = [0xff5ea8, 0xff9f38, 0x38f2d4, 0xc36eff, 0x59d8ff];
    for (let c = 0; c < coralCount; c++) {
      const ang = (c / coralCount) * Math.PI * 2 + Math.random() * 0.3;
      const dist = SHAFT_HOLE_RADIUS + 2.5 + Math.random() * (LAYER_RADIUS - SHAFT_HOLE_RADIUS - 3.5);
      const colHex = bloomPalette[c % bloomPalette.length];
      const mat = new THREE.MeshStandardMaterial({
        color: 0x3a3e44, // starts bleached/oiled gray!
        emissive: 0x000000,
        roughness: 0.75
      });
      const h = 0.8 + Math.random() * 1.6;
      const mesh = new THREE.Mesh(new THREE.ConeGeometry(0.45 + Math.random() * 0.4, h, 7), mat);
      mesh.position.set(Math.cos(ang) * dist, layer.floorY + h / 2, Math.sin(ang) * dist);
      worldGroup.add(mesh);
      coralsByLayer[idx].push({ mesh, mat, targetColor: new THREE.Color(colHex) });
    }
  });

  // Floating underwater dust/bubbles particle field around the whole vertical shaft
  const partCount = 900;
  const pos = new Float32Array(partCount * 3);
  for (let i = 0; i < partCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = 2.6 + Math.random() * LAYER_RADIUS;
    pos[i * 3] = Math.cos(a) * d;
    pos[i * 3 + 1] = -73 + Math.random() * 75;
    pos[i * 3 + 2] = Math.sin(a) * d;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const ambientBubbles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ color: 0xaef0ff, size: 0.14, transparent: true, opacity: 0.55 })
  );
  worldGroup.add(ambientBubbles);

  scene.add(worldGroup);
  return { seals, coralsByLayer, ambientBubbles };
}

export function createDroneViewmodels(camera) {
  const holder = new THREE.Group();
  holder.position.set(0.42, -0.34, -0.68);
  camera.add(holder);

  const models = {};
  const specs = [
    { id: 'vacuum', color: 0xffca28, tip: 0x38e2ff, scale: 1.0 },
    { id: 'jet', color: 0x20b5ff, tip: 0x99f2ff, scale: 1.1 },
    { id: 'magnet', color: 0xff5e7e, tip: 0x38e2ff, scale: 1.15 },
    { id: 'vortex', color: 0x24e5b2, tip: 0xffffff, scale: 1.25 },
    { id: 'sonic', color: 0xb86bff, tip: 0x4ef2ff, scale: 1.3 }
  ];

  specs.forEach((s) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08 * s.scale, 0.11 * s.scale, 0.5, 14),
      new THREE.MeshStandardMaterial({ color: s.color, metalness: 0.5, roughness: 0.35 })
    );
    body.rotation.x = Math.PI / 2;

    const nozzle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13 * s.scale, 0.07 * s.scale, 0.18, 16),
      new THREE.MeshStandardMaterial({ color: 0x162638, metalness: 0.7, roughness: 0.3 })
    );
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.z = -0.32;

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.12 * s.scale, 0.018, 8, 20),
      new THREE.MeshBasicMaterial({ color: s.tip })
    );
    ring.position.z = -0.4;

    g.add(body, nozzle, ring);
    g.visible = false;
    holder.add(g);
    models[s.id] = g;
  });

  return { holder, models };
}
