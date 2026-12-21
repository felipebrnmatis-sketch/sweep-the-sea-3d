import * as THREE from '../vendor/three.module.min.js';
import { LAYERS, LAYER_RADIUS, PIPE_RADIUS, SHAFT_HOLE_RADIUS, buildOceanWorld, createDroneViewmodels } from './world.js';
import { unlockAudio, toggleAudio, playClean, playSealBreak, playLoreFound, playBuy } from './audio.js';

// ===================== TOOLS & AUTOMATION CATALOG =====================
const TOOLS = [
  { id: 'vacuum', key: '1', icon: '🌀', name: 'Sugador Mk.I', desc: 'Bocal padrão do drone ZELADOR. Suga plástico, detritos e manchas de óleo.', cost: 0, reach: 7.5, radius: 1.8, power: 1, cd: 0.12, color: 0x38e2ff },
  { id: 'jet', key: '2', icon: '💦', name: 'Jato de Pressão', desc: 'Dissolve manchas espessas de petróleo e limpa grandes trechos de recife.', cost: 85, reach: 10.5, radius: 2.7, power: 2, cd: 0.1, color: 0x6ef2ff },
  { id: 'magnet', key: '3', icon: '🧲', name: 'Trator Magnético', desc: 'Puxa barris tóxicos pesados da FIASC-O e sucatas à distância.', cost: 240, reach: 13.5, radius: 3.3, power: 3, cd: 0.11, color: 0xff6b8b },
  { id: 'vortex', key: '4', icon: '🌪️', name: 'Turbina Vórtice', desc: 'Redemoinho industrial que aspira dezenas de resíduos de uma só vez!', cost: 680, reach: 15, radius: 4.6, power: 4, cd: 0.09, color: 0x24e5b2 },
  { id: 'sonic', key: '5', icon: '⚡', name: 'Purificador Sônico', desc: 'Pulso bio-sônico ZELADOR de longo alcance que limpa camadas inteiras rápido.', cost: 1650, reach: 20, radius: 6.2, power: 6, cd: 0.11, color: 0xc57bff }
];

const AUTOMATION = [
  { id: 'subDrones', icon: '🤖', name: 'Mini-Drone Sugador', desc: 'Submarino autônomo que nada pelas camadas liberadas limpando lixo e óleo.', baseCost: 110, growth: 1.52, max: 8 },
  { id: 'pipePumps', icon: '🛢️', name: 'Bomba de Filtro no CANO', desc: 'Anel purificador acoplado ao CANO central que filtra óleo e gera créditos contínuos.', baseCost: 260, growth: 1.65, max: 5 },
  { id: 'bioDrones', icon: '🛸', name: 'Drone Bio-Sonar', desc: 'Drone rápido que te acompanha até sua camada atual limpando barris pesados!', baseCost: 620, growth: 1.7, max: 6 }
];

const UPGRADES = [
  { id: 'recycle', icon: '♻️', name: 'Reciclador Avançado', desc: '+50% Bio-Créditos obtidos ao reciclar cada lixo, óleo ou barril.', baseCost: 120, growth: 1.8, max: 10 },
  { id: 'thrusters', icon: '🚀', name: 'Propulsores Turbo', desc: 'Aumenta a velocidade de nado 3D e descida/subida pelo CANO.', baseCost: 140, growth: 1.7, max: 6 },
  { id: 'nozzle', icon: '📡', name: 'Amplificador de Bocal', desc: '+25% no alcance e raio de sucção de todas as suas ferramentas.', baseCost: 200, growth: 1.85, max: 6 }
];

// ===================== STATE =====================
const state = {
  money: 0,
  ownedTools: ['vacuum'],
  equippedTool: 'vacuum',
  automation: { subDrones: 0, pipePumps: 0, bioDrones: 0 },
  upgrades: { recycle: 0, thrusters: 0, nozzle: 0 },
  unlockedLayer: 0, // 0..4
  foundLore: [],
  victoryShown: false
};

// ===================== DOM =====================
const viewport = document.getElementById('viewport');
const hud = document.getElementById('hud');
const crosshair = document.getElementById('crosshair');
const targetHint = document.getElementById('target-hint');
const overlayStart = document.getElementById('overlay-start');
const overlayShop = document.getElementById('overlay-shop');
const overlayLore = document.getElementById('overlay-lore');
const overlayVictory = document.getElementById('overlay-victory');

const layerBadge = document.getElementById('layer-badge');
const layerNameEl = document.getElementById('layer-name');
const layerFill = document.getElementById('layer-fill');
const layerPctEl = document.getElementById('layer-pct');
const oceanTotalEl = document.getElementById('ocean-total');
const depthNav = document.getElementById('depth-nav');
const moneyVal = document.getElementById('money-val');
const dronesVal = document.getElementById('drones-val');
const loreVal = document.getElementById('lore-val');
const shopMoney = document.getElementById('shop-money');
const shopGrid = document.getElementById('shop-grid');
const loreList = document.getElementById('lore-list');
const hotbarEl = document.getElementById('hotbar');
const narratorBox = document.getElementById('narrator-box');
const toastFeed = document.getElementById('toast-feed');

const btnEnter = document.getElementById('btn-enter');
const btnShop = document.getElementById('btn-shop');
const btnCloseShop = document.getElementById('btn-close-shop');
const btnLore = document.getElementById('btn-lore');
const btnCloseLore = document.getElementById('btn-close-lore');
const btnSound = document.getElementById('btn-sound');
const btnContinue = document.getElementById('btn-continue');

let activeShopTab = 'tools';
let narratorTimer = null;

function fmtCred(n) {
  if (n >= 1e5) return `⚡ ${(n / 1e3).toFixed(1)}k`;
  return `⚡ ${Math.floor(n).toLocaleString('pt-BR')}`;
}

function toast(msg, color = '#24e5b2') {
  const el = document.createElement('div');
  el.className = 'toast';
  el.style.borderLeftColor = color;
  el.textContent = msg;
  toastFeed.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function showNarrator(text) {
  narratorBox.textContent = text;
  narratorBox.classList.remove('hidden');
  if (narratorTimer) clearTimeout(narratorTimer);
  narratorTimer = setTimeout(() => narratorBox.classList.add('hidden'), 7500);
}

function getTool() {
  return TOOLS.find((t) => t.id === state.equippedTool) || TOOLS[0];
}
function getAutoCost(a) {
  return Math.round(a.baseCost * Math.pow(a.growth, state.automation[a.id] || 0));
}
function getUpgCost(u) {
  return Math.round(u.baseCost * Math.pow(u.growth, state.upgrades[u.id] || 0));
}
function creditMult() {
  return 1 + state.upgrades.recycle * 0.5;
}
function nozzleMult() {
  return 1 + state.upgrades.nozzle * 0.25;
}

// ===================== THREE.JS SCENE =====================
const scene = new THREE.Scene();
scene.background = new THREE.Color(LAYERS[0].fogColor);
scene.fog = new THREE.FogExp2(LAYERS[0].fogColor, LAYERS[0].fogDensity);

const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 120);
camera.rotation.order = 'YXZ';
scene.add(camera);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
viewport.appendChild(renderer.domElement);

const world = buildOceanWorld(scene);
const viewmodels = createDroneViewmodels(camera);

// Suction / Cleaning beam visual
const beamMat = new THREE.MeshBasicMaterial({ color: 0x38e2ff, transparent: true, opacity: 0.6 });
const cleanBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.18, 1, 10), beamMat);
cleanBeam.visible = false;
scene.add(cleanBeam);

// ===================== POLLUTION OBJECTS & COLLECTIBLE LORE =====================
const pollutionGroup = new THREE.Group();
scene.add(pollutionGroup);

const itemsByLayer = [[], [], [], [], []];
const loreCapsules = [];
const fishSchools = [[], [], [], [], []];

const trashGeo = new THREE.DodecahedronGeometry(0.45, 0);
const oilGeo = new THREE.CylinderGeometry(1.0, 1.12, 0.14, 14);
const barrelGeo = new THREE.CylinderGeometry(0.55, 0.55, 1.25, 12);
const loreGeo = new THREE.OctahedronGeometry(0.55, 0);

const matTrashA = new THREE.MeshStandardMaterial({ color: 0xd9e6f0, roughness: 0.65 });
const matTrashB = new THREE.MeshStandardMaterial({ color: 0x4ca6c9, roughness: 0.5 });
const matOil = new THREE.MeshStandardMaterial({ color: 0x141318, roughness: 0.18, metalness: 0.45 });
const matBarrel = new THREE.MeshStandardMaterial({ color: 0xc94228, roughness: 0.5, metalness: 0.35 });
const matLore = new THREE.MeshBasicMaterial({ color: 0xffce3b });

function populateLayers() {
  LAYERS.forEach((layer, idx) => {
    const list = itemsByLayer[idx];

    function randomPos(minR, maxR, yOffset) {
      const a = Math.random() * Math.PI * 2;
      const d = minR + Math.random() * (maxR - minR);
      return { x: Math.cos(a) * d, y: layer.floorY + yOffset, z: Math.sin(a) * d };
    }

    // Floating / settled plastic trash
    for (let i = 0; i < layer.trashCount; i++) {
      const p = randomPos(SHAFT_HOLE_RADIUS + 0.5, LAYER_RADIUS - 0.5, 0.45 + Math.random() * 5.2);
      const m = new THREE.Mesh(trashGeo, i % 2 === 0 ? matTrashA : matTrashB);
      m.position.set(p.x, p.y, p.z);
      m.scale.setScalar(0.75 + Math.random() * 0.6);
      m.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      pollutionGroup.add(m);
      list.push({
        mesh: m,
        layerIdx: idx,
        kind: 'trash',
        hp: 1 + Math.floor(idx / 2),
        val: 6 + idx * 4,
        cleaned: false,
        sucking: false,
        baseY: p.y
      });
    }

    // Thick Oil Slick puddles on seafloor / around pipe
    for (let i = 0; i < layer.oilCount; i++) {
      const p = randomPos(SHAFT_HOLE_RADIUS + 0.6, LAYER_RADIUS - 0.8, 0.08);
      const m = new THREE.Mesh(oilGeo, matOil);
      m.position.set(p.x, p.y, p.z);
      const s = 0.85 + Math.random() * 0.9;
      m.scale.set(s, 1, s);
      pollutionGroup.add(m);
      list.push({
        mesh: m,
        layerIdx: idx,
        kind: 'oil',
        hp: 2 + idx,
        val: 14 + idx * 7,
        cleaned: false,
        sucking: false,
        baseY: p.y
      });
    }

    // Heavy Toxic FIASC-O Barrels
    for (let i = 0; i < layer.barrelCount; i++) {
      const p = randomPos(SHAFT_HOLE_RADIUS + 1.4, LAYER_RADIUS - 1.2, 0.62);
      const m = new THREE.Mesh(barrelGeo, matBarrel);
      m.position.set(p.x, p.y, p.z);
      m.rotation.z = (Math.random() - 0.5) * 0.5;
      pollutionGroup.add(m);
      list.push({
        mesh: m,
        layerIdx: idx,
        kind: 'barrel',
        hp: 3 + idx * 2,
        val: 32 + idx * 14,
        cleaned: false,
        sucking: false,
        baseY: p.y
      });
    }

    // Collectible Optional Lore Capsule near the CANO
    const ang = idx * 1.3 + 0.6;
    const lx = Math.cos(ang) * (PIPE_RADIUS + 3.2);
    const lz = Math.sin(ang) * (PIPE_RADIUS + 3.2);
    const ly = layer.y + 0.2;
    const lm = new THREE.Mesh(loreGeo, matLore);
    lm.position.set(lx, ly, lz);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.8, 0.05, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xffce3b, transparent: true, opacity: 0.75 })
    );
    lm.add(halo);
    pollutionGroup.add(lm);
    loreCapsules.push({
      mesh: lm,
      layerIdx: idx,
      lore: layer.lore,
      collected: false,
      baseY: ly
    });
  });
}

function spawnFishSchool(layerIdx) {
  if (fishSchools[layerIdx].length > 0) return;
  const layer = LAYERS[layerIdx];
  const colors = [0xff8c42, 0x38f2d4, 0xffd23f, 0xff5ca8];
  const fishGeo = new THREE.ConeGeometry(0.22, 0.72, 6);
  fishGeo.rotateX(Math.PI / 2);

  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(fishGeo, new THREE.MeshBasicMaterial({ color: colors[i % colors.length] }));
    const ang = (i / 10) * Math.PI * 2;
    const rad = 6 + Math.random() * 9;
    m.position.set(Math.cos(ang) * rad, layer.y + (Math.random() - 0.5) * 3, Math.sin(ang) * rad);
    scene.add(m);
    fishSchools[layerIdx].push({
      mesh: m,
      ang,
      rad,
      speed: 0.35 + Math.random() * 0.35,
      baseY: m.position.y
    });
  }
}

// ===================== CLEANING & PROGRESSION =====================
function getLayerStats(idx) {
  const list = itemsByLayer[idx];
  let clean = 0;
  for (let i = 0; i < list.length; i++) if (list[i].cleaned) clean++;
  return { clean, total: list.length, pct: list.length ? clean / list.length : 1 };
}

function getOceanPct() {
  let clean = 0;
  let total = 0;
  for (let l = 0; l < LAYERS.length; l++) {
    const s = getLayerStats(l);
    clean += s.clean;
    total += s.total;
  }
  return total ? clean / total : 0;
}

function cleanItem(item, power = 1) {
  if (item.cleaned) return false;
  item.hp -= power;
  item.mesh.scale.multiplyScalar(0.84);
  if (item.hp > 0) {
    playClean(item.kind);
    return true;
  }

  item.cleaned = true;
  item.sucking = true;
  const gain = Math.round(item.val * creditMult());
  state.money += gain;
  playClean(item.kind);

  // Update layer restoration visuals (corals bloom + fish return!)
  const st = getLayerStats(item.layerIdx);
  const corals = world.coralsByLayer[item.layerIdx];
  const gray = new THREE.Color(0x3a3e44);
  corals.forEach((c) => {
    c.mat.color.copy(gray).lerp(c.targetColor, Math.min(1, st.pct * 1.35));
    c.mat.emissive.copy(c.targetColor).multiplyScalar(Math.max(0, st.pct - 0.25) * 0.45);
  });
  if (st.pct >= 0.35) spawnFishSchool(item.layerIdx);

  // Unlock next layer when hitting 70%!
  if (st.pct >= 0.7 && item.layerIdx === state.unlockedLayer) {
    if (item.layerIdx < LAYERS.length - 1) {
      state.unlockedLayer++;
      const seal = world.seals[item.layerIdx];
      if (seal && !seal.open) {
        seal.open = true;
        seal.mesh.visible = false;
        seal.ring.material.color.setHex(0x24e5b2);
      }
      playSealBreak();
      toast(`🔓 SELO DO CANO ROMPIDO! ${LAYERS[state.unlockedLayer].code} (${LAYERS[state.unlockedLayer].name}) liberada!`, '#24e5b2');
      showNarrator(`O selo de erosão ao redor do CANO cedeu! Mergulhe pelo buraco central até ${LAYERS[state.unlockedLayer].name}.`);
      renderDepthNav();
    } else if (!state.victoryShown) {
      state.victoryShown = true;
      playSealBreak();
      openModal('victory');
    }
  }

  return true;
}

function collectLore(cap) {
  if (cap.collected) return;
  cap.collected = true;
  cap.mesh.visible = false;
  if (!state.foundLore.includes(cap.lore.id)) {
    state.foundLore.push(cap.lore.id);
  }
  playLoreFound();
  toast(`📼 ${cap.lore.title}`, '#ffce3b');
  showNarrator(cap.lore.narrator);

  if (state.foundLore.length === LAYERS.length) {
    setTimeout(() => {
      playSealBreak();
      toast('🏆 CONQUISTA STEAM: O Segredo do Aquário (5/5 Logs)!', '#ffce3b');
    }, 1200);
  }
  updateHud();
}

// ===================== 3D AUTONOMOUS ROBOTS & PIPE PUMPS =====================
const autoGroup = new THREE.Group();
scene.add(autoGroup);

const subDroneObjs = [];
const pipePumpObjs = [];
const bioDroneObjs = [];

function syncAutomation3D() {
  // 1. Yellow Autonomous Sub-Drones
  while (subDroneObjs.length < state.automation.subDrones) {
    const g = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0xffc824, metalness: 0.4, roughness: 0.35 })
    );
    hull.scale.set(1, 0.8, 1.3);
    const lens = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0x38e2ff })
    );
    lens.position.z = 0.55;
    g.add(hull, lens);
    const lIdx = subDroneObjs.length % (state.unlockedLayer + 1);
    g.position.set(7, LAYERS[lIdx].y, 7);
    autoGroup.add(g);
    subDroneObjs.push({ mesh: g, target: null, cd: 0.3 });
  }

  // 2. Central CANO Filter Pump Rings
  while (pipePumpObjs.length < state.automation.pipePumps) {
    const idx = pipePumpObjs.length;
    const layer = LAYERS[Math.min(idx, LAYERS.length - 1)];
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(PIPE_RADIUS + 0.55, 0.28, 10, 28),
      new THREE.MeshStandardMaterial({ color: 0x24e5b2, emissive: 0x0c6b52, metalness: 0.5, roughness: 0.3 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = layer.y - 1.5;
    autoGroup.add(ring);
    pipePumpObjs.push({ mesh: ring, layerIdx: idx, timer: 1.0 });
  }

  // 3. Fast Bio-Sonar Drones following current depth
  while (bioDroneObjs.length < state.automation.bioDrones) {
    const g = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.48, 1),
      new THREE.MeshStandardMaterial({ color: 0x24e5b2, emissive: 0x09473a, metalness: 0.6, roughness: 0.25 })
    );
    g.add(core);
    g.position.set(-7, player.y, -7);
    autoGroup.add(g);
    bioDroneObjs.push({ mesh: g, target: null, cd: 0.25 });
  }
}

function findPollutionInLayer(layerIdx, preferHeavy = false) {
  const list = itemsByLayer[layerIdx] || [];
  if (preferHeavy) {
    const heavy = list.find((i) => !i.cleaned && i.kind !== 'trash');
    if (heavy) return heavy;
  }
  return list.find((i) => !i.cleaned) || null;
}

function updateAutomation(dt, time) {
  const curLayer = getCurrentLayerIdx();

  // Sub-drones clean across unlocked layers (prioritizing lowest unlocked or current)
  subDroneObjs.forEach((d, i) => {
    if (!d.target || d.target.cleaned) {
      d.target =
        findPollutionInLayer(curLayer, false) ||
        findPollutionInLayer(state.unlockedLayer, false) ||
        findPollutionInLayer(i % (state.unlockedLayer + 1), false);
    }
    if (!d.target) return;
    const tp = d.target.mesh.position;
    const dir = tp.clone().sub(d.mesh.position);
    const dist = dir.length();
    if (dist > 1.2) {
      d.mesh.position.addScaledVector(dir.normalize(), 6.8 * dt);
      d.mesh.lookAt(tp);
    } else {
      d.cd -= dt;
      if (d.cd <= 0) {
        d.cd = 0.35;
        cleanItem(d.target, 2);
      }
    }
  });

  // Central CANO Filter Pumps scrub nearby oil & generate passive Bio-Credits
  pipePumpObjs.forEach((p) => {
    p.mesh.rotation.z += dt * 1.4;
    p.timer -= dt;
    if (p.timer <= 0) {
      p.timer = 1.6;
      const targetLayer = Math.min(p.layerIdx, state.unlockedLayer);
      const item = findPollutionInLayer(targetLayer, true);
      if (item) cleanItem(item, 2);
      else state.money += Math.round(12 * creditMult());
    }
  });

  // Bio-Sonar Drones track player's current depth & clean heavy barrels/oil fast!
  bioDroneObjs.forEach((d, idx) => {
    d.mesh.rotation.y += dt * 3;
    if (!d.target || d.target.cleaned || d.target.layerIdx !== curLayer) {
      d.target = findPollutionInLayer(curLayer, true);
    }
    if (!d.target) {
      // Orbit player smoothly when layer is clean
      const a = time * 1.8 + idx * 1.2;
      const goal = new THREE.Vector3(player.x + Math.cos(a) * 3.5, player.y + 1.2, player.z + Math.sin(a) * 3.5);
      d.mesh.position.lerp(goal, dt * 3);
      return;
    }
    const tp = d.target.mesh.position;
    const dir = tp.clone().sub(d.mesh.position);
    if (dir.length() > 1.4) {
      d.mesh.position.addScaledVector(dir.normalize(), 10.5 * dt);
    } else {
      d.cd -= dt;
      if (d.cd <= 0) {
        d.cd = 0.25;
        cleanItem(d.target, 3);
      }
    }
  });
}

// ===================== PLAYER 3D SWIMMING CONTROLLER =====================
const player = {
  x: 0,
  y: LAYERS[0].y + 1.0,
  z: 8.5,
  yaw: 0,
  pitch: -0.15,
  useCd: 0,
  beamTimer: 0
};

const keys = {};
let isPlaying = false;
let modalOpen = null; // null | 'shop' | 'lore' | 'victory'
let mouseDown = false;
let draggingLook = false;
let lastMX = 0;
let lastMY = 0;

function tryPointerLock() {
  try {
    const res = renderer.domElement.requestPointerLock?.();
    if (res && typeof res.catch === 'function') res.catch(() => {});
  } catch (_) {}
}

function getCurrentLayerIdx() {
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < LAYERS.length; i++) {
    const d = Math.abs(player.y - LAYERS[i].y);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return best;
}

function teleportToLayer(idx) {
  if (idx > state.unlockedLayer) return;
  player.x = 0;
  player.z = PIPE_RADIUS + 4.8;
  player.y = LAYERS[idx].y + 0.8;
  toast(`🤿 Elevador do CANO → ${LAYERS[idx].code}: ${LAYERS[idx].name}`, '#38e2ff');
  renderDepthNav();
}

function equipTool(id) {
  if (!state.ownedTools.includes(id)) return;
  state.equippedTool = id;
  Object.entries(viewmodels.models).forEach(([k, m]) => (m.visible = k === id));
  renderHotbar();
}

const raycaster = new THREE.Raycaster();

function useTool() {
  if (player.useCd > 0) return;
  const tool = getTool();
  player.useCd = tool.cd;

  const reach = tool.reach * nozzleMult();
  const radius = tool.radius * nozzleMult();
  const curLayer = getCurrentLayerIdx();

  // Compute aim point in 3D space
  raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);

  // Check if aiming at a Lore Capsule first!
  const loreMeshes = loreCapsules.filter((c) => !c.collected).map((c) => c.mesh);
  const loreHits = raycaster.intersectObjects(loreMeshes, true);
  if (loreHits.length > 0 && loreHits[0].distance <= reach + 2) {
    const cap = loreCapsules.find((c) => c.mesh === loreHits[0].object || c.mesh === loreHits[0].object.parent);
    if (cap) collectLore(cap);
  }

  // Check direct hit on pollution items in current & neighboring layers
  const candidates = [];
  for (let l = Math.max(0, curLayer - 1); l <= Math.min(LAYERS.length - 1, curLayer + 1); l++) {
    itemsByLayer[l].forEach((it) => {
      if (!it.cleaned) candidates.push(it);
    });
  }

  const aimDir = raycaster.ray.direction;
  const origin = camera.position;
  let aimPoint = origin.clone().addScaledVector(aimDir, Math.min(reach, 8));

  let closest = null;
  let bestDist = reach;
  for (let i = 0; i < candidates.length; i++) {
    const it = candidates[i];
    const toItem = it.mesh.position.clone().sub(origin);
    const proj = toItem.dot(aimDir);
    if (proj < 0.5 || proj > reach) continue;
    const perp = toItem.sub(aimDir.clone().multiplyScalar(proj)).length();
    if (perp <= radius && proj < bestDist) {
      bestDist = proj;
      closest = it;
    }
  }

  if (closest) {
    aimPoint = closest.mesh.position.clone();
  }

  // Clean all items within tool radius of aimPoint!
  let cleanedAny = false;
  for (let i = 0; i < candidates.length; i++) {
    const it = candidates[i];
    if (!it.cleaned && it.mesh.position.distanceTo(aimPoint) <= radius) {
      if (cleanItem(it, tool.power)) cleanedAny = true;
    }
  }

  // Show glowing underwater suction/purifier beam
  const start = new THREE.Vector3(0.32, -0.24, -0.75).applyMatrix4(camera.matrixWorld);
  const mid = start.clone().add(aimPoint).multiplyScalar(0.5);
  beamMat.color.setHex(tool.color);
  cleanBeam.position.copy(mid);
  cleanBeam.scale.set(1, Math.max(0.3, start.distanceTo(aimPoint)), 1);
  cleanBeam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), aimPoint.clone().sub(start).normalize());
  cleanBeam.visible = true;
  player.beamTimer = 0.09;

  if (!cleanedAny) {
    playClean('trash');
  }
}

function updatePlayer(dt, time) {
  if (!isPlaying || modalOpen) return;

  const speed = 7.6 + state.upgrades.thrusters * 1.4;
  let fwd = 0;
  let right = 0;
  let up = 0;
  if (keys['KeyW']) fwd += 1;
  if (keys['KeyS']) fwd -= 1;
  if (keys['KeyD']) right += 1;
  if (keys['KeyA']) right -= 1;
  if (keys['Space']) up += 1;
  if (keys['ShiftLeft'] || keys['ShiftRight'] || keys['ControlLeft']) up -= 1;

  // Arrow keys rotate camera smoothly as Pointer Lock fallback
  if (keys['ArrowLeft']) player.yaw += 2.2 * dt;
  if (keys['ArrowRight']) player.yaw -= 2.2 * dt;
  if (keys['ArrowUp']) player.pitch = Math.min(1.25, player.pitch + 1.5 * dt);
  if (keys['ArrowDown']) player.pitch = Math.max(-1.25, player.pitch - 1.5 * dt);

  const sinY = Math.sin(player.yaw);
  const cosY = Math.cos(player.yaw);
  const moveX = (-sinY * fwd + cosY * right) * speed * dt;
  const moveZ = (-cosY * fwd - sinY * right) * speed * dt;
  const moveY = up * speed * 0.85 * dt;

  let nx = player.x + moveX;
  let nz = player.z + moveZ;
  let ny = player.y + moveY;

  // Keep outside the solid central CANO and inside the ocean cavern walls
  const radial = Math.hypot(nx, nz);
  if (radial < PIPE_RADIUS + 0.95) {
    const push = (PIPE_RADIUS + 0.95) / Math.max(0.01, radial);
    nx *= push;
    nz *= push;
  }
  if (radial > LAYER_RADIUS + 1.0) {
    const clamp = (LAYER_RADIUS + 1.0) / radial;
    nx *= clamp;
    nz *= clamp;
  }

  // Vertical floor/seal collisions: you can ONLY pass down through the eroded shaft around the CANO (radial < SHAFT_HOLE_RADIUS) AND only if that seal is open!
  ny = Math.min(1.0, Math.max(-71.2, ny));
  for (let i = 0; i < LAYERS.length - 1; i++) {
    const fy = LAYERS[i].floorY;
    const seal = world.seals[i];
    const inShaft = Math.hypot(nx, nz) < SHAFT_HOLE_RADIUS - 0.3;
    const canPass = inShaft && seal.open;
    if (!canPass && player.y >= fy + 0.5 && ny < fy + 0.8) {
      ny = fy + 0.8;
    }
    if (!canPass && player.y <= fy - 0.5 && ny > fy - 0.8) {
      ny = fy - 0.8;
    }
  }

  player.x = nx;
  player.y = ny;
  player.z = nz;

  camera.position.set(player.x, player.y + Math.sin(time * 2.2) * 0.06, player.z);
  camera.rotation.y = player.yaw;
  camera.rotation.x = player.pitch;

  // Auto-collect Lore Capsules when swimming right up to them!
  loreCapsules.forEach((c) => {
    if (!c.collected && c.mesh.position.distanceTo(camera.position) < 2.6) {
      collectLore(c);
    }
  });

  // Smooth depth-based underwater fog color transition
  const curLayerIdx = getCurrentLayerIdx();
  const targetFog = new THREE.Color(LAYERS[curLayerIdx].fogColor);
  scene.fog.color.lerp(targetFog, dt * 3);
  scene.background.lerp(targetFog, dt * 3);

  // Tool cooldown & beam
  if (player.useCd > 0) player.useCd -= dt;
  if (player.beamTimer > 0) {
    player.beamTimer -= dt;
    if (player.beamTimer <= 0) cleanBeam.visible = false;
  }
  if (mouseDown) useTool();

  // Crosshair proximity hint
  const curStats = getLayerStats(curLayerIdx);
  const seal = world.seals[curLayerIdx];
  if (seal && !seal.open && Math.hypot(player.x, player.z) < SHAFT_HOLE_RADIUS + 1.2 && Math.abs(player.y - seal.y) < 3.5) {
    targetHint.textContent = `🔒 Selo de Erosão no CANO — Limpe 70% da camada (${Math.round(curStats.pct * 100)}%) para descer!`;
    targetHint.classList.remove('hidden');
  } else {
    targetHint.classList.add('hidden');
  }
}

// ===================== UI RENDERING =====================
function renderHotbar() {
  hotbarEl.innerHTML = '';
  TOOLS.forEach((t) => {
    const owned = state.ownedTools.includes(t.id);
    const active = state.equippedTool === t.id;
    const el = document.createElement('div');
    el.className = `hb-slot ${active ? 'active' : ''} ${owned ? '' : 'locked'}`;
    el.innerHTML = `<span class="hb-key">${t.key}</span><span class="hb-icon">${t.icon}</span><span class="hb-name">${t.name.split(' ')[0]}</span>`;
    el.addEventListener('click', () => {
      if (owned) equipTool(t.id);
      else openModal('shop');
    });
    hotbarEl.appendChild(el);
  });
}

function renderDepthNav() {
  const cur = getCurrentLayerIdx();
  depthNav.innerHTML = '';
  LAYERS.forEach((l, idx) => {
    const unlocked = idx <= state.unlockedLayer;
    const btn = document.createElement('button');
    btn.className = `depth-btn ${unlocked ? 'unlocked' : 'locked'} ${idx === cur ? 'current' : ''}`;
    btn.textContent = unlocked ? `${l.code}` : `🔒${idx + 1}`;
    btn.title = unlocked ? `Ir pelo CANO até ${l.name}` : `Limpe 70% da camada anterior`;
    btn.addEventListener('click', () => {
      if (unlocked) teleportToLayer(idx);
    });
    depthNav.appendChild(btn);
  });
}

function renderShop() {
  shopMoney.textContent = fmtCred(state.money);
  shopGrid.innerHTML = '';

  if (activeShopTab === 'tools') {
    TOOLS.forEach((t) => {
      const owned = state.ownedTools.includes(t.id);
      const eq = state.equippedTool === t.id;
      const canBuy = !owned && state.money >= t.cost;
      const card = document.createElement('div');
      card.className = `shop-card ${eq ? 'equipped' : canBuy ? 'can-buy' : ''}`;
      card.innerHTML = `
        <div class="sc-head">
          <div class="sc-icon">${t.icon}</div>
          <div>
            <div class="sc-title-row"><span class="sc-title">${t.name}</span><span class="sc-badge">Tecla ${t.key}</span></div>
            <div class="sc-desc">${t.desc}</div>
          </div>
        </div>
        <button class="sc-btn ${eq ? 'active' : owned ? 'equip' : canBuy ? 'buy' : ''}" ${!owned && !canBuy ? 'disabled' : ''}>
          ${eq ? '✓ Equipada' : owned ? 'Equipar' : `Comprar • ${fmtCred(t.cost)}`}
        </button>`;
      card.querySelector('button').addEventListener('click', () => {
        unlockAudio();
        if (owned) {
          equipTool(t.id);
          playBuy();
        } else if (state.money >= t.cost) {
          state.money -= t.cost;
          state.ownedTools.push(t.id);
          equipTool(t.id);
          playBuy();
          toast(`🌀 Nova ferramenta: ${t.name}!`, '#38e2ff');
        }
        renderShop();
        updateHud();
      });
      shopGrid.appendChild(card);
    });
  } else if (activeShopTab === 'drones') {
    AUTOMATION.forEach((a) => {
      const count = state.automation[a.id] || 0;
      const maxed = count >= a.max;
      const cost = getAutoCost(a);
      const canBuy = !maxed && state.money >= cost;
      const card = document.createElement('div');
      card.className = `shop-card ${canBuy ? 'can-buy' : ''}`;
      card.innerHTML = `
        <div class="sc-head">
          <div class="sc-icon">${a.icon}</div>
          <div>
            <div class="sc-title-row"><span class="sc-title">${a.name}</span><span class="sc-badge">${count}/${a.max}</span></div>
            <div class="sc-desc">${a.desc}</div>
          </div>
        </div>
        <button class="sc-btn ${maxed ? 'active' : canBuy ? 'buy' : ''}" ${maxed || !canBuy ? 'disabled' : ''}>
          ${maxed ? '✓ Frota Completa' : `Instalar • ${fmtCred(cost)}`}
        </button>`;
      card.querySelector('button').addEventListener('click', () => {
        unlockAudio();
        if (!maxed && state.money >= cost) {
          state.money -= cost;
          state.automation[a.id] = count + 1;
          syncAutomation3D();
          playBuy();
          toast(`🤖 ${a.name} ativado no oceano!`, '#24e5b2');
          renderShop();
          updateHud();
        }
      });
      shopGrid.appendChild(card);
    });
  } else {
    UPGRADES.forEach((u) => {
      const lvl = state.upgrades[u.id] || 0;
      const maxed = lvl >= u.max;
      const cost = getUpgCost(u);
      const canBuy = !maxed && state.money >= cost;
      const card = document.createElement('div');
      card.className = `shop-card ${canBuy ? 'can-buy' : ''}`;
      card.innerHTML = `
        <div class="sc-head">
          <div class="sc-icon">${u.icon}</div>
          <div>
            <div class="sc-title-row"><span class="sc-title">${u.name}</span><span class="sc-badge">Nv ${lvl}/${u.max}</span></div>
            <div class="sc-desc">${u.desc}</div>
          </div>
        </div>
        <button class="sc-btn ${maxed ? 'active' : canBuy ? 'buy' : ''}" ${maxed || !canBuy ? 'disabled' : ''}>
          ${maxed ? '✓ Máximo' : `Melhorar • ${fmtCred(cost)}`}
        </button>`;
      card.querySelector('button').addEventListener('click', () => {
        unlockAudio();
        if (!maxed && state.money >= cost) {
          state.money -= cost;
          state.upgrades[u.id] = lvl + 1;
          playBuy();
          toast(`⚙️ ${u.name} evoluído!`, '#ffce3b');
          renderShop();
          updateHud();
        }
      });
      shopGrid.appendChild(card);
    });
  }
}

function renderLoreJournal() {
  loreList.innerHTML = '';
  LAYERS.forEach((layer) => {
    const found = state.foundLore.includes(layer.lore.id);
    const el = document.createElement('div');
    el.className = `lore-item ${found ? 'found' : 'locked'}`;
    el.innerHTML = found
      ? `<h3>📼 ${layer.lore.title}</h3><p>${layer.lore.full}</p>`
      : `<h3>🔒 Memória Bloqueada (${layer.code} — ${layer.name})</h3><p>Encontre a cápsula dourada flutuando perto do CANO nesta camada.</p>`;
    loreList.appendChild(el);
  });
}

let lastDepthShown = -1;
function updateHud() {
  const curIdx = getCurrentLayerIdx();
  const layer = LAYERS[curIdx];
  const st = getLayerStats(curIdx);
  const pct = Math.round(st.pct * 100);

  layerBadge.textContent = `${layer.code} • ${layer.depthLabel}`;
  layerNameEl.textContent = layer.name;
  layerFill.style.width = `${pct}%`;
  layerPctEl.textContent =
    curIdx < LAYERS.length - 1
      ? st.pct >= 0.7
        ? `Camada: ${pct}% limpa • CANO ABERTO!`
        : `Camada: ${pct}% limpa (70% abre o CANO)`
      : `Abismo: ${pct}% limpo`;
  oceanTotalEl.textContent = `Oceano: ${Math.round(getOceanPct() * 100)}%`;

  moneyVal.textContent = fmtCred(state.money);
  const totalBots = state.automation.subDrones + state.automation.pipePumps + state.automation.bioDrones;
  dronesVal.textContent = String(totalBots);
  loreVal.textContent = `${state.foundLore.length}/5`;

  if (curIdx !== lastDepthShown) {
    lastDepthShown = curIdx;
    renderDepthNav();
  }
}

function openModal(kind) {
  modalOpen = kind;
  mouseDown = false;
  if (document.pointerLockElement) document.exitPointerLock();
  crosshair.classList.add('hidden');
  overlayShop.classList.toggle('hidden', kind !== 'shop');
  overlayLore.classList.toggle('hidden', kind !== 'lore');
  overlayVictory.classList.toggle('hidden', kind !== 'victory');
  if (kind === 'shop') renderShop();
  if (kind === 'lore') renderLoreJournal();
}

function closeModals() {
  modalOpen = null;
  overlayShop.classList.add('hidden');
  overlayLore.classList.add('hidden');
  overlayVictory.classList.add('hidden');
  crosshair.classList.remove('hidden');
  tryPointerLock();
}

// ===================== INPUT =====================
btnEnter.addEventListener('click', () => {
  unlockAudio();
  isPlaying = true;
  overlayStart.classList.add('hidden');
  hud.classList.remove('hidden');
  crosshair.classList.remove('hidden');
  tryPointerLock();
  showNarrator('Sistema ZELADOR online! Limpe 70% da Superfície para romper o selo de erosão ao redor do CANO central e mergulhar para o Raso.');
});

btnShop.addEventListener('click', () => openModal('shop'));
btnCloseShop.addEventListener('click', closeModals);
btnLore.addEventListener('click', () => openModal('lore'));
btnCloseLore.addEventListener('click', closeModals);
btnContinue.addEventListener('click', closeModals);
btnSound.addEventListener('click', () => {
  const on = toggleAudio();
  btnSound.textContent = on ? '🔊' : '🔇';
});

document.querySelectorAll('.tab-btn').forEach((b) => {
  b.addEventListener('click', () => {
    activeShopTab = b.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach((x) => x.classList.toggle('active', x === b));
    renderShop();
  });
});

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (!isPlaying) return;
  if (e.code === 'KeyE' || e.code === 'Tab') {
    e.preventDefault();
    if (modalOpen === 'shop') closeModals();
    else openModal('shop');
  } else if (e.code === 'KeyL') {
    e.preventDefault();
    if (modalOpen === 'lore') closeModals();
    else openModal('lore');
  } else if (e.code === 'Escape' && modalOpen) {
    closeModals();
  } else if (e.code.startsWith('Digit')) {
    const idx = parseInt(e.code.replace('Digit', ''), 10) - 1;
    if (TOOLS[idx]) equipTool(TOOLS[idx].id);
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

renderer.domElement.addEventListener('mousedown', (e) => {
  if (!isPlaying || modalOpen) return;
  unlockAudio();
  if (e.button === 0) {
    if (!document.pointerLockElement) tryPointerLock();
    mouseDown = true;
    useTool();
  } else if (e.button === 2) {
    draggingLook = true;
    lastMX = e.clientX;
    lastMY = e.clientY;
  }
});
window.addEventListener('mouseup', () => {
  mouseDown = false;
  draggingLook = false;
});
window.addEventListener('contextmenu', (e) => {
  if (isPlaying && !modalOpen) e.preventDefault();
});
window.addEventListener('mousemove', (e) => {
  if (!isPlaying || modalOpen) return;
  if (document.pointerLockElement === renderer.domElement) {
    player.yaw -= e.movementX * 0.0023;
    player.pitch = Math.max(-1.25, Math.min(1.25, player.pitch - e.movementY * 0.0023));
  } else if (draggingLook) {
    player.yaw -= (e.clientX - lastMX) * 0.004;
    player.pitch = Math.max(-1.25, Math.min(1.25, player.pitch - (e.clientY - lastMY) * 0.004));
    lastMX = e.clientX;
    lastMY = e.clientY;
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ===================== BOOT & LOOP =====================
populateLayers();
equipTool('vacuum');
renderHotbar();
renderDepthNav();
updateHud();

let last = performance.now();
let hudTick = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const time = now / 1000;

  if (!isPlaying) {
    camera.position.set(Math.cos(time * 0.22) * 12, -2.2, Math.sin(time * 0.22) * 12);
    camera.lookAt(0, -4.5, 0);
  } else {
    updatePlayer(dt, time);
  }

  // Gentle underwater bubble rise
  const pAttr = world.ambientBubbles.geometry.attributes.position;
  for (let i = 0; i < pAttr.count; i++) {
    let y = pAttr.getY(i) + dt * 0.8;
    if (y > 1.5) y = -72;
    pAttr.setY(i, y);
  }
  pAttr.needsUpdate = true;

  // Animate sucked items shrinking smoothly into the nozzle + bobbing lore capsules
  for (let l = 0; l < LAYERS.length; l++) {
    const list = itemsByLayer[l];
    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      if (it.sucking) {
        it.mesh.position.lerp(camera.position, dt * 12);
        it.mesh.scale.multiplyScalar(0.82);
        if (it.mesh.scale.x < 0.05) {
          it.sucking = false;
          it.mesh.visible = false;
        }
      } else if (!it.cleaned && it.kind === 'trash') {
        it.mesh.position.y = it.baseY + Math.sin(time * 1.6 + i) * 0.14;
        it.mesh.rotation.y += dt * 0.4;
      }
    }

    // Swimming restored fish schools!
    fishSchools[l].forEach((f) => {
      f.ang += f.speed * dt;
      const nx = Math.cos(f.ang) * f.rad;
      const nz = Math.sin(f.ang) * f.rad;
      const ny = f.baseY + Math.sin(time * 3 + f.ang) * 0.35;
      f.mesh.lookAt(nx, ny, nz);
      f.mesh.position.set(nx, ny, nz);
    });
  }

  loreCapsules.forEach((c) => {
    if (!c.collected) {
      c.mesh.rotation.y += dt * 1.4;
      c.mesh.position.y = c.baseY + Math.sin(time * 2.5 + c.layerIdx) * 0.25;
    }
  });

  updateAutomation(dt, time);

  hudTick += dt;
  if (hudTick > 0.15) {
    hudTick = 0;
    updateHud();
    if (modalOpen === 'shop') shopMoney.textContent = fmtCred(state.money);
  }

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
