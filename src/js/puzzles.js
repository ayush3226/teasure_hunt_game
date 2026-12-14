// Real-time 2D Action-Adventure Engine & Canvas Renderer
// Features: Walk/Sprint (Shift + stamina), Parabolic Jump (Space over chasms & traps),
// Vine Climbing (L), Stealth Alcoves (S), Collapsing Bridges (B), Hidden Pressure Traps (T),
// Telegraphed Falling Rocks, Healing Herbs, 4-State Enemy AI (patrol/alert/chase/search + attack),
// Timed Escape Sequences, Push-Blocks, Mirrors, Switches, Pedestals, Lantern Lighting, and Minimap.

import {
  TILE,
  TILE_SIZE,
  MAPS,
  getDifficultyConfig,
  resolveCircleMovement,
  canPushBlockTo,
  canEnemyDetectPlayer,
  traceMirrorBeam,
  tileCenter,
  generateBuriedCachesForLevel,
  isEntityBuried,
  getBuriedSignal
} from './engine.js';
import { soundEngine } from './audio.js';

const PARTICLE_POOL_SIZE = 128;
const POPUP_POOL_SIZE = 24;

export function createAdventureWorld(canvas, level, difficulty, callbacks) {
  const ctx = canvas.getContext('2d');
  const diffCfg = getDifficultyConfig(difficulty);
  const mapMeta = MAPS.find((m) => m.id === level.mapId) || MAPS[0];
  const theme = mapMeta.theme;

  const rows = level.grid.length;
  const cols = level.grid[0].length;
  const worldW = cols * TILE_SIZE;
  const worldH = rows * TILE_SIZE;

  // Player state
  const startPos = tileCenter(level.playerStart.row, level.playerStart.col);
  const player = {
    x: startPos.x,
    y: startPos.y,
    safeX: startPos.x,
    safeY: startPos.y,
    z: 0,
    vz: 0,
    radius: 13,
    walkSpeed: 165,
    sprintSpeed: 245,
    stamina: 100,
    maxStamina: 100,
    isSprinting: false,
    isClimbing: false,
    inStealth: false,
    facingX: 0,
    facingY: 1,
    walkPhase: 0,
    health: diffCfg.maxHealth,
    maxHealth: diffCfg.maxHealth,
    invulnTimer: 0,
    pushPushTimer: 0,
    damageTaken: 0
  };

  // Mutable level entities
  const coins = (level.coins || []).map((c, idx) => ({
    id: `coin_${idx}`,
    ...tileCenter(c.row, c.col),
    collected: false
  }));

  const herbs = (level.herbs || [])
    .filter((h) => {
      if (difficulty === 'hard' && h.easyOnly) return false;
      if (difficulty === 'medium' && h.easyOnly) return false;
      return true;
    })
    .map((h, idx) => ({
      id: `herb_${idx}`,
      ...tileCenter(h.row, h.col),
      heal: h.heal || 25,
      collected: false
    }));

  const keys = (level.keys || []).map((k) => ({
    ...k,
    ...tileCenter(k.row, k.col),
    collected: false
  }));

  const relics = (level.relics || []).map((r) => {
    const buried = isEntityBuried(level, r, 'relic');
    return {
      ...r,
      ...tileCenter(r.row, r.col),
      buried,
      dug: !buried,
      scanned: false,
      revealTimer: 0,
      collected: false
    };
  });

  const doors = (level.doors || []).map((d) => ({
    ...d,
    ...tileCenter(d.row, d.col),
    unlocked: false
  }));

  const chests = (level.chests || []).map((c) => {
    const buried = isEntityBuried(level, c, 'chest');
    return {
      ...c,
      ...tileCenter(c.row, c.col),
      buried,
      dug: !buried,
      scanned: false,
      revealTimer: 0,
      opened: false,
      openAnim: 0
    };
  });

  const buriedCaches = generateBuriedCachesForLevel(level).map((bc) => ({
    ...bc,
    ...tileCenter(bc.row, bc.col),
    dug: false,
    scanned: false,
    revealTimer: 0
  }));

  const switches = (level.switches || []).map((sw) => ({
    ...sw,
    ...tileCenter(sw.row, sw.col),
    active: Boolean(sw.initialOn)
  }));

  const pushBlocks = (level.pushBlocks || []).map((b) => ({
    ...b,
    ...tileCenter(b.row, b.col),
    drawX: tileCenter(b.row, b.col).x,
    drawY: tileCenter(b.row, b.col).y
  }));

  const pedestals = (level.pedestals || []).map((p) => ({
    ...p,
    ...tileCenter(p.row, p.col),
    currentIndex: 0
  }));

  const plaques = (level.plaques || []).map((pl) => ({
    ...pl,
    ...tileCenter(pl.row, pl.col)
  }));

  const mirrors = level.mirrorPuzzle
    ? level.mirrorPuzzle.mirrors.map((m) => ({
        ...m,
        ...tileCenter(m.row, m.col),
        state: m.initial
      }))
    : [];

  const revealedSecrets = new Set();
  const secretHintTimers = new Map();

  // Fog of War discovery memory grid
  const discovered = new Uint8Array(rows * cols);
  let discoveredCount = 0;
  function revealFogAround(wx, wy, radiusTiles) {
    const centerR = Math.floor(wy / TILE_SIZE);
    const centerC = Math.floor(wx / TILE_SIZE);
    const rRad = Math.ceil(radiusTiles);
    for (let r = Math.max(0, centerR - rRad); r <= Math.min(rows - 1, centerR + rRad); r += 1) {
      for (let c = Math.max(0, centerC - rRad); c <= Math.min(cols - 1, centerC + rRad); c += 1) {
        const d = Math.hypot(c + 0.5 - wx / TILE_SIZE, r + 0.5 - wy / TILE_SIZE);
        if (d <= radiusTiles) {
          const idx = r * cols + c;
          if (discovered[idx] === 0) {
            discovered[idx] = 1;
            discoveredCount += 1;
          }
        }
      }
    }
  }
  const baseSightTiles = level.darkness ? Math.min(diffCfg.sightRadiusTiles, 3.6) : diffCfg.sightRadiusTiles;
  revealFogAround(startPos.x, startPos.y, baseSightTiles);

  // Treasure World Relic Detector / Sonar state
  const sonarWaves = [];
  let sonarCooldownTimer = 0;
  let trapRevealTimer = 0;
  let sonarBeepTimer = 0.4;
  let cachesDug = 0;
  let discoveryBanner = null;
  let lastSignal = { strength: 0, bars: 0, label: 'Silent', nearest: null, distance: Infinity, angle: 0 };

  function getAllBuriedTargets() {
    const list = [];
    for (const bc of buriedCaches) list.push({ ...bc, _ref: bc, targetKind: 'cache' });
    for (const r of relics) if (r.buried) list.push({ ...r, _ref: r, targetKind: 'relic' });
    for (const c of chests) if (c.buried) list.push({ ...c, _ref: c, targetKind: 'chest' });
    return list;
  }

  // Collapsing bridges & hidden pressure traps
  const collapsingMap = new Map(); // "r,c" -> { row, col, state: 'idle'|'shaking'|'collapsed', timer, respawnTimer }
  const hiddenTrapsMap = new Map(); // "r,c" -> { row, col, triggered, cooldown, spikeTimer }
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const ch = level.grid[r][c];
      if (ch === TILE.COLLAPSE) {
        collapsingMap.set(`${r},${c}`, { row: r, col: c, state: 'idle', timer: 0, respawnTimer: 0 });
      } else if (ch === TILE.HIDDEN_TRAP) {
        hiddenTrapsMap.set(`${r},${c}`, { row: r, col: c, triggered: false, cooldown: 0, spikeTimer: 0 });
      }
    }
  }
  const collapsedTiles = new Set();

  // Traps filtered by difficulty
  const traps = (level.traps || [])
    .filter((t) => !t.hardOnly || difficulty === 'hard')
    .map((t, idx) => {
      const start = tileCenter(t.row, t.col);
      const end = t.endRow !== undefined ? tileCenter(t.endRow, t.endCol) : start;
      return {
        id: `trap_${idx}`,
        ...t,
        x: start.x,
        y: start.y,
        startX: start.x,
        startY: start.y,
        endX: end.x,
        endY: end.y,
        dir: 1,
        timer: (idx * 0.55) % (t.period || 2.5),
        active: false,
        warning: false
      };
    });

  // Falling rock danger zones
  const rockZones = [];
  function addRockZone(z, idxOffset = 0) {
    const pos = tileCenter(z.row, z.col);
    rockZones.push({
      ...z,
      x: pos.x,
      y: pos.y,
      pxRadius: (z.radius || 1.25) * TILE_SIZE,
      period: (z.period || 3.6) / diffCfg.trapSpeedMultiplier,
      timer: (idxOffset * 0.8) % (z.period || 3.6),
      state: 'idle', // 'idle' -> 'warning' -> 'impact'
      impactAlpha: 0
    });
  }
  (level.fallingRocks || [])
    .filter((z) => !z.hardOnly || difficulty === 'hard')
    .forEach((z, idx) => addRockZone(z, idx));

  // Enemies filtered by difficulty with 4-state AI
  const enemies = (level.enemies || [])
    .filter((e) => !e.hardOnly || difficulty === 'hard')
    .map((e, idx) => {
      const pos = tileCenter(e.row, e.col);
      const wps = (e.waypoints || [{ row: e.row, col: e.col }]).map((w) => tileCenter(w.row, w.col));
      const baseVision = (e.visionRadius || 190) * diffCfg.enemyVisionMultiplier;
      return {
        id: `enemy_${idx}`,
        ...e,
        x: pos.x,
        y: pos.y,
        homeX: pos.x,
        homeY: pos.y,
        facingX: 1,
        facingY: 0,
        waypoints: wps,
        wpIndex: 1 % wps.length,
        speed: (e.speed || 85) * diffCfg.enemySpeedMultiplier,
        visionRadius: baseVision,
        aiState: 'patrol', // 'patrol' | 'alert' | 'chase' | 'attack' | 'search'
        stateTimer: 0,
        lastSeenX: pos.x,
        lastSeenY: pos.y,
        attackCooldown: 0,
        fireTimer: (idx * 0.7) % (e.firePeriod || 2.4),
        windup: false
      };
    });

  const projectiles = [];

  // Pre-collect plate coordinates & exit coordinates
  const plates = [];
  let exitTile = { row: 1, col: 1 };
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (level.grid[r][c] === TILE.CRATE_PLATE) plates.push({ row: r, col: c });
      if (level.grid[r][c] === TILE.EXIT) exitTile = { row: r, col: c };
    }
  }
  const exitPos = tileCenter(exitTile.row, exitTile.col);

  // Camera state (smooth damped follow)
  let camX = Math.max(0, startPos.x - 400);
  let camY = Math.max(0, startPos.y - 260);
  let camInitialized = false;

  // State tracking
  const collectedKeyIds = new Set();
  const collectedKeyNames = [];
  let coinsCollected = 0;
  let nextExpectedOrder = 1;
  let beamResult = level.mirrorPuzzle
    ? traceMirrorBeam(level.mirrorPuzzle.emitter, mirrors, level.mirrorPuzzle.target, level.grid)
    : { points: [], hitTarget: false };
  let exitUnlocked = false;
  let escapeActive = false;
  let finished = false;
  let paused = false;
  let timeElapsed = 0;
  let hitstopTimer = 0;
  let shakeTrauma = 0;
  let acidTickTimer = 0;

  // Pooled particles (Zero-GC ring buffer)
  const particles = Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 0,
    maxLife: 0.4,
    size: 3,
    color: '#ecc572'
  }));
  let particleCursor = 0;

  function spawnParticles(x, y, count, color, speed = 85) {
    for (let i = 0; i < count; i += 1) {
      const p = particles[particleCursor];
      particleCursor = (particleCursor + 1) % PARTICLE_POOL_SIZE;
      const angle = Math.random() * Math.PI * 2;
      const mag = (0.35 + Math.random() * 0.8) * speed;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * mag;
      p.vy = Math.sin(angle) * mag;
      p.life = 0.35 + Math.random() * 0.32;
      p.maxLife = p.life;
      p.size = 2 + Math.random() * 2.8;
      p.color = color;
    }
  }

  // Pooled floating popups
  const popups = Array.from({ length: POPUP_POOL_SIZE }, () => ({
    active: false,
    x: 0,
    y: 0,
    text: '',
    color: '#ecc572',
    life: 0,
    maxLife: 0.9
  }));
  let popupCursor = 0;

  function spawnPopup(x, y, text, color = '#ecc572') {
    const pp = popups[popupCursor];
    popupCursor = (popupCursor + 1) % POPUP_POOL_SIZE;
    pp.active = true;
    pp.x = x;
    pp.y = y - 16;
    pp.text = text;
    pp.color = color;
    pp.life = 0.95;
    pp.maxLife = 0.95;
  }

  // Input state
  const keysDown = new Set();
  const virtualInput = { dx: 0, dy: 0, sprint: false };

  function clearInputs() {
    keysDown.clear();
    virtualInput.dx = 0;
    virtualInput.dy = 0;
    virtualInput.sprint = false;
  }

  function getBlockedTileSet() {
    const blocked = new Set();
    for (const d of doors) {
      if (!d.unlocked) blocked.add(`${d.row},${d.col}`);
    }
    for (const b of pushBlocks) {
      blocked.add(`${b.row},${b.col}`);
    }
    return blocked;
  }

  function triggerEscapeSequence() {
    if (escapeActive || !level.escapePhase) return;
    escapeActive = true;
    shakeTrauma = Math.max(shakeTrauma, 0.85);
    soundEngine.playAlarm();
    (level.escapePhase.spawnRocks || []).forEach((rz, idx) => addRockZone(rz, idx + 1));
    callbacks.onEscapeStart?.(level.escapePhase);
    callbacks.onMessage?.(level.escapePhase.message, 'error');
    spawnPopup(player.x, player.y, 'ESCAPE!', '#ff7b7b');
  }

  function evaluateObjective() {
    const chestsOk = chests.every((c) => c.opened);
    const switchesOk = switches.every((sw) => sw.active);
    const relicsOk = relics.every((r) => r.collected);
    const platesOk = plates.every((pl) => pushBlocks.some((b) => b.row === pl.row && b.col === pl.col));
    const pedestalsOk = pedestals.every((p) => p.options[p.currentIndex] === p.target);
    const mirrorOk = level.mirrorPuzzle ? beamResult.hitTarget : true;

    let unlocked = false;
    switch (level.unlockRule?.type) {
      case 'chests_all':
        unlocked = chestsOk;
        break;
      case 'switches_all':
      case 'switches_order':
        unlocked = switchesOk;
        break;
      case 'switches_and_chests':
        unlocked = switchesOk && chestsOk;
        break;
      case 'plates_all':
        unlocked = platesOk;
        break;
      case 'plates_and_chests':
        unlocked = platesOk && chestsOk;
        break;
      case 'relics_and_chests':
        unlocked = relicsOk && chestsOk;
        break;
      case 'mirrors_hit':
        unlocked = mirrorOk;
        break;
      case 'pedestals_all':
        unlocked = pedestalsOk;
        break;
      case 'combo_all':
        unlocked = chestsOk && switchesOk && platesOk && mirrorOk && pedestalsOk;
        break;
      default:
        unlocked = chestsOk && switchesOk && platesOk && mirrorOk && pedestalsOk;
    }

    if (unlocked && !exitUnlocked) {
      exitUnlocked = true;
      soundEngine.playUnlock();
      spawnParticles(exitPos.x, exitPos.y, 22, '#38b27b', 120);
      if (level.escapePhase) {
        triggerEscapeSequence();
      } else {
        callbacks.onMessage?.('Exit Gate Unsealed! Reach the glowing portal to clear the chamber.', 'success');
      }
    } else if (!unlocked && exitUnlocked && !escapeActive) {
      exitUnlocked = false;
    }
  }

  let lastHudSignature = '';

  function pushHudState(force = false) {
    const alertCount = enemies.filter((en) => en.aiState === 'chase' || en.aiState === 'attack').length;
    const allBuried = getAllBuriedTargets();
    const totalBuried = allBuried.length;
    const totalDug = allBuried.filter((b) => b.dug).length;
    const roundedStamina = Math.round(player.stamina);
    const cooldownTenths = sonarCooldownTimer > 0.05 ? Math.ceil(sonarCooldownTimer * 10) : 0;
    const sig = `${player.health}|${roundedStamina}|${player.inStealth}|${alertCount > 0}|${escapeActive}|${coinsCollected}|${collectedKeyNames.length}|${exitUnlocked}|${lastSignal.bars}|${lastSignal.label}|${totalDug}|${totalBuried}|${cooldownTenths}`;
    if (!force && sig === lastHudSignature) return;
    lastHudSignature = sig;

    callbacks.onHudUpdate?.({
      health: player.health,
      maxHealth: player.maxHealth,
      stamina: roundedStamina,
      inStealth: player.inStealth,
      alertActive: alertCount > 0,
      escapeActive,
      coins: coinsCollected,
      keys: [...collectedKeyNames],
      exitUnlocked,
      signal: lastSignal,
      cachesDug: totalDug,
      totalBuried,
      sonarCooldown: sonarCooldownTimer,
      sonarMaxCooldown: diffCfg.sonarCooldown
    });
  }

  function damagePlayer(amount, sourceX, sourceY, customMsg = null) {
    if (player.invulnTimer > 0 || finished) return;
    player.health = Math.max(0, player.health - amount);
    player.damageTaken += amount;
    player.invulnTimer = 1.05;
    hitstopTimer = 0.045;
    shakeTrauma = Math.max(shakeTrauma, 0.65);
    soundEngine.playHurt();
    spawnParticles(player.x, player.y, 14, '#e05a5a', 120);
    spawnPopup(player.x, player.y, `-${amount} HP`, '#ff8a8a');

    // Knockback away from hazard if grounded
    if (player.z <= 2) {
      const kx = player.x - sourceX;
      const ky = player.y - sourceY;
      const dist = Math.hypot(kx, ky) || 1;
      const blocked = getBlockedTileSet();
      const res = resolveCircleMovement(
        player.x,
        player.y,
        (kx / dist) * 18,
        (ky / dist) * 18,
        player.radius,
        level.grid,
        blocked,
        revealedSecrets,
        { isJumping: false, collapsedTiles }
      );
      player.x = res.x;
      player.y = res.y;
    }

    pushHudState();
    callbacks.onMessage?.(customMsg || 'Damaged! Watch traps, falling rocks, and enemy sentinels.', 'error');

    if (player.health <= 0) {
      finished = true;
      callbacks.onDefeat?.();
    }
  }

  function tryPushBlock(dirRow, dirCol) {
    if (dirRow === 0 && dirCol === 0) return false;
    const pRow = Math.floor(player.y / TILE_SIZE);
    const pCol = Math.floor(player.x / TILE_SIZE);
    const targetBlock = pushBlocks.find(
      (b) =>
        (b.row === pRow + dirRow && b.col === pCol + dirCol) ||
        Math.hypot(b.x - (player.x + dirCol * 28), b.y - (player.y + dirRow * 28)) < 26
    );
    if (!targetBlock) return false;

    const destR = targetBlock.row + dirRow;
    const destC = targetBlock.col + dirCol;
    const occupied = new Set();
    for (const b of pushBlocks) occupied.add(`${b.row},${b.col}`);
    for (const d of doors) if (!d.unlocked) occupied.add(`${d.row},${d.col}`);

    if (!canPushBlockTo(destR, destC, level.grid, occupied, revealedSecrets, collapsedTiles)) {
      return false;
    }

    targetBlock.row = destR;
    targetBlock.col = destC;
    const nc = tileCenter(destR, destC);
    targetBlock.x = nc.x;
    targetBlock.y = nc.y;
    soundEngine.playPush();
    spawnParticles(nc.x, nc.y, 8, '#c9b48d', 60);
    evaluateObjective();
    pushHudState();
    return true;
  }

  function getNearestInteractable() {
    const range = 58;
    let best = null;
    let bestDist = range;

    const check = (obj, kind, label) => {
      const d = Math.hypot(player.x - obj.x, player.y - obj.y);
      if (d < bestDist) {
        bestDist = d;
        best = { obj, kind, label };
      }
    };

    for (const d of doors) if (!d.unlocked) check(d, 'door', `Unlock ${d.label}`);
    for (const c of chests) {
      if (!c.opened) {
        if (c.buried && !c.dug) {
          check(c, 'dig_chest', 'Excavate Buried Chest');
        } else {
          check(c, 'chest', 'Open Chest');
        }
      }
    }
    for (const r of relics) {
      if (r.buried && !r.dug) check(r, 'dig_relic', `Excavate ${r.name}`);
    }
    for (const bc of buriedCaches) {
      if (!bc.dug) check(bc, 'dig_cache', 'Dig Buried Treasure');
    }
    for (const sw of switches) check(sw, 'switch', sw.label || 'Toggle Switch');
    for (const m of mirrors) check(m, 'mirror', 'Rotate Mirror');
    for (const p of pedestals) check(p, 'pedestal', `Cycle ${p.label}`);
    for (const pl of plaques) check(pl, 'plaque', `Read ${pl.title}`);

    const pRow = Math.floor(player.y / TILE_SIZE);
    const pCol = Math.floor(player.x / TILE_SIZE);
    for (let r = Math.max(0, pRow - 1); r <= Math.min(rows - 1, pRow + 1); r += 1) {
      for (let c = Math.max(0, pCol - 1); c <= Math.min(cols - 1, pCol + 1); c += 1) {
        if (level.grid[r][c] === TILE.SECRET_WALL && !revealedSecrets.has(`${r},${c}`)) {
          const center = tileCenter(r, c);
          const dist = Math.hypot(player.x - center.x, player.y - center.y);
          if (dist < 56 && dist < bestDist) {
            bestDist = dist;
            best = { obj: { row: r, col: c, ...center }, kind: 'secret', label: 'Break Hidden Wall' };
          }
        }
      }
    }

    return best;
  }

  function showDiscovery(title, subtitle) {
    discoveryBanner = { title, subtitle, timer: 3.4 };
    callbacks.onDiscovery?.({ title, subtitle });
  }

  function performScan() {
    if (finished || paused) return;
    if (sonarCooldownTimer > 0) {
      callbacks.onMessage?.(`Relic Sonar recharging (${sonarCooldownTimer.toFixed(1)}s)...`, 'info');
      return;
    }

    sonarCooldownTimer = diffCfg.sonarCooldown;
    const scanReach = diffCfg.detectorRange + 55;
    sonarWaves.push({ x: player.x, y: player.y, radius: 14, maxRadius: scanReach, alpha: 1 });
    soundEngine.playSonarPulse();
    trapRevealTimer = Math.max(trapRevealTimer, 3.8);
    revealFogAround(player.x, player.y, baseSightTiles + 1.4);

    let pingedCount = 0;
    let secretCount = 0;

    const pingTarget = (item) => {
      if (item.dug) return;
      if (Math.hypot(item.x - player.x, item.y - player.y) <= scanReach) {
        item.scanned = true;
        item.revealTimer = diffCfg.sonarRevealDuration;
        pingedCount += 1;
        spawnParticles(item.x, item.y, 8, '#ecc572', 55);
      }
    };

    buriedCaches.forEach(pingTarget);
    relics.forEach((r) => { if (r.buried) pingTarget(r); });
    chests.forEach((c) => { if (c.buried) pingTarget(c); });

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (level.grid[r][c] === TILE.SECRET_WALL && !revealedSecrets.has(`${r},${c}`)) {
          const center = tileCenter(r, c);
          if (Math.hypot(center.x - player.x, center.y - player.y) <= scanReach) {
            secretHintTimers.set(`${r},${c}`, 5.5);
            secretCount += 1;
          }
        }
      }
    }

    if (pingedCount > 0 || secretCount > 0) {
      const parts = [];
      if (pingedCount > 0) parts.push(`${pingedCount} buried treasure ${pingedCount === 1 ? 'site' : 'sites'}`);
      if (secretCount > 0) parts.push(`${secretCount} hollow wall`);
      callbacks.onMessage?.(`Sonar detected ${parts.join(' and ')}! Follow the X marks and press E to excavate.`, 'success');
    } else {
      callbacks.onMessage?.('Sonar sweep clear in immediate range—explore further chambers and scan again.', 'info');
    }
    pushHudState();
  }

  function performInteract() {
    if (finished || paused) return;
    const hit = getNearestInteractable();
    if (!hit) {
      const dr = Math.round(player.facingY);
      const dc = Math.round(player.facingX);
      if (!tryPushBlock(dr, dc)) {
        callbacks.onMessage?.('Use [F] Sonar to locate buried treasures, or move close to chests, levers, doors, or plaques.', 'info');
      }
      return;
    }

    const { obj, kind } = hit;

    if (kind === 'dig_cache') {
      obj.dug = true;
      cachesDug += 1;
      coinsCollected += obj.coins || 3;
      soundEngine.playDig();
      spawnParticles(obj.x, obj.y, 18, '#a37b4b', 110);
      spawnParticles(obj.x, obj.y, 14, '#ecc572', 125);
      spawnPopup(obj.x, obj.y, `+${obj.coins} COINS`, '#ecc572');
      if (obj.kind === 'cartographer') {
        revealFogAround(obj.x, obj.y, 6.8);
        buriedCaches.forEach((bc) => {
          if (!bc.dug && Math.hypot(bc.x - obj.x, bc.y - obj.y) < 340) {
            bc.scanned = true;
            bc.revealTimer = Math.max(bc.revealTimer, 10);
          }
        });
      }
      showDiscovery(`UNEARTHED: ${obj.name}`, `${obj.detail} (+${obj.coins} Coins)`);
      callbacks.onMessage?.(`Excavated ${obj.name}! +${obj.coins} Coins.`, 'success');
      pushHudState();
      return;
    }

    if (kind === 'dig_relic') {
      obj.dug = true;
      obj.collected = true;
      cachesDug += 1;
      soundEngine.playDig();
      spawnParticles(obj.x, obj.y, 20, '#a37b4b', 110);
      spawnParticles(obj.x, obj.y, 16, '#49a078', 120);
      spawnPopup(obj.x, obj.y, 'RELIC UNEARTHED', '#b7f5d8');
      showDiscovery(`RELIC UNEARTHED: ${obj.name}`, 'Excavated from beneath ancient chamber flagstones.');
      callbacks.onMessage?.(`Excavated ${obj.name}!`, 'success');
      evaluateObjective();
      pushHudState();
      return;
    }

    if (kind === 'dig_chest') {
      obj.dug = true;
      cachesDug += 1;
      soundEngine.playDig();
      spawnParticles(obj.x, obj.y, 20, '#9c7849', 115);
      spawnPopup(obj.x, obj.y, 'CHEST UNEARTHED!', '#ecc572');
      showDiscovery('BURIED VAULT CHEST UNEARTHED', 'Press E again to break the ancient chest seal.');
      callbacks.onMessage?.('Buried Treasure Chest unearthed! Press E to open it.', 'success');
      pushHudState();
      return;
    }

    if (kind === 'secret') {
      revealedSecrets.add(`${obj.row},${obj.col}`);
      revealFogAround(obj.x, obj.y, 4.2);
      soundEngine.playUnlock();
      spawnParticles(obj.x, obj.y, 18, '#b8a990', 110);
      spawnPopup(obj.x, obj.y, 'SECRET!', '#ecc572');
      callbacks.onMessage?.('Secret passage uncovered! Explore inside with [F] Sonar.', 'success');
      return;
    }

    if (kind === 'door') {
      if (collectedKeyIds.has(obj.keyId)) {
        obj.unlocked = true;
        soundEngine.playUnlock();
        spawnParticles(obj.x, obj.y, 16, '#ecc572', 95);
        spawnPopup(obj.x, obj.y, 'UNLOCKED', '#38b27b');
        callbacks.onMessage?.(`${obj.label} unlocked!`, 'success');
        evaluateObjective();
        pushHudState();
      } else {
        soundEngine.playError();
        callbacks.onMessage?.(`${obj.label} is locked. Search the realm for its matching key!`, 'error');
      }
      return;
    }

    if (kind === 'chest') {
      obj.opened = true;
      const bonusCoins = obj.coins || 3;
      coinsCollected += bonusCoins;
      soundEngine.playPickup();
      spawnParticles(obj.x, obj.y, 24, '#ecc572', 130);
      spawnPopup(obj.x, obj.y, `+${bonusCoins} COINS`, '#ecc572');
      callbacks.onMessage?.(`Treasure Chest opened! +${bonusCoins} coins${obj.containsRelic ? ' and Chamber Relic secured' : ''}.`, 'success');
      evaluateObjective();
      pushHudState();
      return;
    }

    if (kind === 'switch') {
      if (obj.orderIndex !== undefined) {
        if (obj.active) return;
        if (obj.orderIndex === nextExpectedOrder) {
          obj.active = true;
          nextExpectedOrder += 1;
          soundEngine.playSwitch();
          spawnParticles(obj.x, obj.y, 12, '#38b27b', 80);
          spawnPopup(obj.x, obj.y, `${obj.orderIndex}/${switches.length}`, '#38b27b');
          callbacks.onMessage?.(`${obj.label} activated (${obj.orderIndex}/${switches.length}).`, 'success');
        } else {
          switches.forEach((s) => { s.active = false; });
          nextExpectedOrder = 1;
          soundEngine.playError();
          spawnParticles(obj.x, obj.y, 10, '#e05a5a', 80);
          callbacks.onMessage?.('Wrong sequence! All switches reset—activate in order 1 → 2 → 3...', 'error');
        }
      } else if (Array.isArray(obj.togglesIds)) {
        for (const tid of obj.togglesIds) {
          const targetSw = switches.find((s) => s.id === tid);
          if (targetSw) targetSw.active = !targetSw.active;
        }
        soundEngine.playSwitch();
        spawnParticles(obj.x, obj.y, 10, '#ecc572', 75);
        callbacks.onMessage?.(`${obj.label} toggled linked obelisks.`, 'info');
      } else {
        obj.active = !obj.active;
        soundEngine.playSwitch();
        spawnParticles(obj.x, obj.y, 10, obj.active ? '#38b27b' : '#9aa4b2', 75);
        callbacks.onMessage?.(`${obj.label} ${obj.active ? 'activated' : 'deactivated'}.`, 'info');
      }
      evaluateObjective();
      pushHudState();
      return;
    }

    if (kind === 'mirror') {
      obj.state = obj.state === 'slash' ? 'backslash' : 'slash';
      soundEngine.playSwitch();
      beamResult = traceMirrorBeam(level.mirrorPuzzle.emitter, mirrors, level.mirrorPuzzle.target, level.grid);
      spawnParticles(obj.x, obj.y, 8, '#ecc572', 60);
      if (beamResult.hitTarget) {
        spawnPopup(obj.x, obj.y, 'ALIGNED', '#38b27b');
        callbacks.onMessage?.('Light beam aligned with Crystal Receptor!', 'success');
      } else {
        callbacks.onMessage?.('Mirror rotated. Follow the beam path toward the receptor.', 'info');
      }
      evaluateObjective();
      return;
    }

    if (kind === 'pedestal') {
      obj.currentIndex = (obj.currentIndex + 1) % obj.options.length;
      const chosen = obj.options[obj.currentIndex];
      soundEngine.playSwitch();
      spawnParticles(obj.x, obj.y, 8, '#ecc572', 65);
      callbacks.onMessage?.(`${obj.label} set to ${chosen}.`, 'info');
      evaluateObjective();
      return;
    }

    if (kind === 'plaque') {
      soundEngine.playClick();
      revealFogAround(obj.x, obj.y, 5.2);
      callbacks.onMessage?.(`${obj.title}: ${obj.text}`, 'info');
    }
  }

  function performJump() {
    if (finished || paused) return;
    if (player.z > 0.5) return; // Already mid-air
    player.vz = 335;
    player.z = 1;
    soundEngine.playJump();
    spawnParticles(player.x, player.y + 8, 7, '#b8c2d0', 55);
  }

  // Keyboard bindings
  const onKeyDown = (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }

    if (!e.repeat) {
      if (code === 'KeyE') performInteract();
      if (code === 'KeyF') performScan();
      if (code === 'Space') performJump();
    }
    keysDown.add(code);
  };

  const onKeyUp = (e) => {
    keysDown.delete(e.code);
  };

  const onWindowBlur = () => clearInputs();
  const onVisibilityChange = () => {
    if (document.hidden) clearInputs();
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onWindowBlur);
  document.addEventListener('visibilitychange', onVisibilityChange);

  // Resize canvas crisply
  function resizeCanvas() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = Math.max(300, parent.clientWidth);
    const h = w < 520
      ? Math.max(255, Math.round(w * 0.74))
      : Math.max(400, Math.min(600, Math.round(w * 0.62)));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  const resizeObs = new ResizeObserver(resizeCanvas);
  if (canvas.parentElement) resizeObs.observe(canvas.parentElement);

  // ==================== UPDATE LOOP ====================
  function update(rawDt) {
    const dt = Math.min(rawDt, 0.05);
    if (paused || finished) return;

    timeElapsed += dt;
    if (shakeTrauma > 0) shakeTrauma = Math.max(0, shakeTrauma - dt * 2.1);
    if (escapeActive) {
      shakeTrauma = Math.max(shakeTrauma, 0.14 + Math.abs(Math.sin(timeElapsed * 5)) * 0.12);
    }

    // Update particles & floating popups even during brief hitstop
    for (const p of particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
      }
    }

    for (const pp of popups) {
      if (!pp.active) continue;
      pp.life -= dt;
      pp.y -= 24 * dt;
      if (pp.life <= 0) pp.active = false;
    }

    for (const c of chests) {
      if (c.opened && c.openAnim < 1) c.openAnim = Math.min(1, c.openAnim + dt * 4);
      if (c.revealTimer > 0) c.revealTimer = Math.max(0, c.revealTimer - dt);
    }
    for (const r of relics) {
      if (r.revealTimer > 0) r.revealTimer = Math.max(0, r.revealTimer - dt);
    }
    for (const bc of buriedCaches) {
      if (bc.revealTimer > 0) bc.revealTimer = Math.max(0, bc.revealTimer - dt);
    }
    for (const [sKey, sTime] of secretHintTimers.entries()) {
      if (sTime - dt <= 0) secretHintTimers.delete(sKey);
      else secretHintTimers.set(sKey, sTime - dt);
    }

    if (sonarCooldownTimer > 0) sonarCooldownTimer = Math.max(0, sonarCooldownTimer - dt);
    if (trapRevealTimer > 0) trapRevealTimer = Math.max(0, trapRevealTimer - dt);
    if (discoveryBanner) {
      discoveryBanner.timer -= dt;
      if (discoveryBanner.timer <= 0) discoveryBanner = null;
    }

    for (let i = sonarWaves.length - 1; i >= 0; i -= 1) {
      const w = sonarWaves[i];
      w.radius += 340 * dt;
      w.alpha = Math.max(0, 1 - w.radius / w.maxRadius);
      if (w.radius >= w.maxRadius) sonarWaves.splice(i, 1);
    }

    if (hitstopTimer > 0) {
      hitstopTimer -= dt;
      return;
    }

    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);

    // Jump Z physics
    const wasAirborne = player.z > 0;
    if (wasAirborne) {
      player.z += player.vz * dt;
      player.vz -= 980 * dt;
      if (player.z <= 0) {
        player.z = 0;
        player.vz = 0;
        spawnParticles(player.x, player.y + 8, 5, '#9aa4b2', 45);
      }
    }
    const isJumping = player.z > 2;

    // Movement vector & Sprint Stamina
    let mx = virtualInput.dx;
    let my = virtualInput.dy;
    if (keysDown.has('KeyW') || keysDown.has('ArrowUp')) my -= 1;
    if (keysDown.has('KeyS') || keysDown.has('ArrowDown')) my += 1;
    if (keysDown.has('KeyA') || keysDown.has('ArrowLeft')) mx -= 1;
    if (keysDown.has('KeyD') || keysDown.has('ArrowRight')) mx += 1;

    const wantSprint = virtualInput.sprint || keysDown.has('ShiftLeft') || keysDown.has('ShiftRight');
    const isMoving = mx !== 0 || my !== 0;

    if (wantSprint && isMoving && player.stamina > 2) {
      player.isSprinting = true;
      player.stamina = Math.max(0, player.stamina - 28 * dt);
    } else {
      player.isSprinting = false;
      player.stamina = Math.min(player.maxStamina, player.stamina + (isMoving ? 15 : 24) * dt);
    }

    const curRow = Math.floor(player.y / TILE_SIZE);
    const curCol = Math.floor(player.x / TILE_SIZE);
    const underTile = level.grid[curRow]?.[curCol] || TILE.FLOOR;

    player.isClimbing = !isJumping && underTile === TILE.LADDER;
    player.inStealth = !isJumping && !player.isSprinting && underTile === TILE.STEALTH;
    const onQuicksand = !isJumping && underTile === TILE.QUICKSAND;

    // Record safe respawn ground tile
    if (
      !isJumping &&
      (underTile === TILE.FLOOR ||
        underTile === TILE.BRIDGE ||
        underTile === TILE.STEALTH ||
        underTile === TILE.LADDER ||
        underTile === TILE.CRATE_PLATE ||
        underTile === TILE.EXIT)
    ) {
      const center = tileCenter(curRow, curCol);
      player.safeX = center.x;
      player.safeY = center.y;
    }

    // Check landing over water/chasm or collapsed tile
    if (!isJumping && (underTile === TILE.WATER || (underTile === TILE.COLLAPSE && collapsedTiles.has(`${curRow},${curCol}`)))) {
      spawnParticles(player.x, player.y, 16, '#4fa3d1', 110);
      player.x = player.safeX;
      player.y = player.safeY;
      damagePlayer(15, player.x, player.y, 'Fell into the chasm! Jump (Space) cleanly across 1-tile gaps.');
      return;
    }

    // Corrosive pool / quicksand damage
    if (onQuicksand && level.mapId === 3) {
      acidTickTimer += dt;
      if (acidTickTimer > 0.9) {
        acidTickTimer = 0;
        damagePlayer(10, player.x, player.y, 'Corrosive pools burn! Skirt around or jump over.');
      }
    } else {
      acidTickTimer = 0;
    }

    // Hidden pressure-plate trap trigger
    if (!isJumping && underTile === TILE.HIDDEN_TRAP) {
      const ht = hiddenTrapsMap.get(`${curRow},${curCol}`);
      if (ht && ht.cooldown <= 0) {
        ht.triggered = true;
        ht.spikeTimer = 0.75;
        ht.cooldown = 3.2;
        const tPos = tileCenter(curRow, curCol);
        soundEngine.playSwitch();
        spawnParticles(tPos.x, tPos.y, 12, '#e69c3a', 95);
        damagePlayer(15, tPos.x, tPos.y, 'Hidden pressure trap sprung! Watch for faint floor seams or jump over.');
      }
    }

    // Update hidden traps timers
    for (const ht of hiddenTrapsMap.values()) {
      if (ht.spikeTimer > 0) ht.spikeTimer = Math.max(0, ht.spikeTimer - dt);
      if (ht.cooldown > 0) ht.cooldown = Math.max(0, ht.cooldown - dt);
    }

    // Update collapsing bridges
    for (const [key, cb] of collapsingMap.entries()) {
      const playerOnTile = !isJumping && curRow === cb.row && curCol === cb.col;
      if (cb.state === 'idle' && playerOnTile) {
        cb.state = 'shaking';
        cb.timer = diffCfg.collapseDelay;
      } else if (cb.state === 'shaking') {
        cb.timer -= dt;
        if (cb.timer <= 0) {
          cb.state = 'collapsed';
          cb.respawnTimer = 4.5;
          collapsedTiles.add(key);
          const cp = tileCenter(cb.row, cb.col);
          soundEngine.playCollapse();
          spawnParticles(cp.x, cp.y, 14, '#8b6844', 100);
        }
      } else if (cb.state === 'collapsed') {
        cb.respawnTimer -= dt;
        if (cb.respawnTimer <= 0) {
          cb.state = 'idle';
          collapsedTiles.delete(key);
        }
      }
    }

    // Compute velocity
    let vx = 0;
    let vy = 0;
    if (isMoving) {
      const len = Math.hypot(mx, my);
      const nx = mx / len;
      const ny = my / len;
      player.facingX = nx;
      player.facingY = ny;
      let speed = player.isSprinting ? player.sprintSpeed : player.walkSpeed;
      if (isJumping) speed = Math.max(speed, 195);
      if (onQuicksand) speed *= 0.56;
      if (player.isClimbing) speed *= 0.82;
      vx = nx * speed;
      vy = ny * speed;
      player.walkPhase += dt * (player.isSprinting ? 16 : 11);
    }

    const blocked = getBlockedTileSet();
    const prevX = player.x;
    const prevY = player.y;
    const moved = resolveCircleMovement(
      player.x,
      player.y,
      vx * dt,
      vy * dt,
      player.radius,
      level.grid,
      blocked,
      revealedSecrets,
      { isJumping, collapsedTiles }
    );
    player.x = moved.x;
    player.y = moved.y;
    revealFogAround(player.x, player.y, baseSightTiles);

    // Hot/Cold Relic Detector signal calculation & proximity reveal
    const allBuried = getAllBuriedTargets();
    lastSignal = getBuriedSignal(player.x, player.y, allBuried, diffCfg.detectorRange);
    if (lastSignal.nearest && lastSignal.distance <= 58) {
      lastSignal.nearest._ref.revealTimer = Math.max(lastSignal.nearest._ref.revealTimer, 1.4);
      lastSignal.nearest._ref.scanned = true;
    }
    if (lastSignal.strength >= 0.32) {
      sonarBeepTimer -= dt;
      if (sonarBeepTimer <= 0) {
        sonarBeepTimer = Math.max(0.24, 1.15 - lastSignal.strength * 0.85);
        soundEngine.playSonarPing(lastSignal.strength);
      }
    } else {
      sonarBeepTimer = 0.25;
    }

    // Auto-push blocks when steadily walking into one while grounded
    if (!isJumping && isMoving && Math.hypot(player.x - prevX, player.y - prevY) < 0.25) {
      player.pushPushTimer += dt;
      if (player.pushPushTimer > 0.16) {
        player.pushPushTimer = 0;
        const dr = Math.abs(my) >= Math.abs(mx) ? Math.sign(my) : 0;
        const dc = Math.abs(mx) > Math.abs(my) ? Math.sign(mx) : 0;
        tryPushBlock(dr, dc);
      }
    } else {
      player.pushPushTimer = 0;
    }

    // Smooth visual interpolation for pushed blocks
    for (const b of pushBlocks) {
      b.drawX += (b.x - b.drawX) * Math.min(1, dt * 14);
      b.drawY += (b.y - b.drawY) * Math.min(1, dt * 14);
    }

    // Collect Coins, Healing Herbs, Keys, Surface Relics
    for (const c of coins) {
      if (!c.collected && Math.hypot(player.x - c.x, player.y - c.y) < 25) {
        c.collected = true;
        coinsCollected += 1;
        soundEngine.playPickup();
        spawnParticles(c.x, c.y, 10, '#ecc572', 80);
        spawnPopup(c.x, c.y, '+1', '#ecc572');
        pushHudState();
      }
    }

    for (const h of herbs) {
      if (!h.collected && player.health < player.maxHealth && Math.hypot(player.x - h.x, player.y - h.y) < 26) {
        h.collected = true;
        const gained = Math.min(h.heal, player.maxHealth - player.health);
        player.health += gained;
        soundEngine.playHeal();
        spawnParticles(h.x, h.y, 12, '#38b27b', 85);
        spawnPopup(h.x, h.y, `+${gained} HP`, '#5ce09e');
        callbacks.onMessage?.(`Vitality Herb collected! Restored +${gained} HP.`, 'success');
        pushHudState();
      }
    }

    for (const k of keys) {
      if (!k.collected && Math.hypot(player.x - k.x, player.y - k.y) < 27) {
        k.collected = true;
        collectedKeyIds.add(k.id);
        collectedKeyNames.push(k.name);
        soundEngine.playPickup();
        spawnParticles(k.x, k.y, 14, '#ecc572', 95);
        spawnPopup(k.x, k.y, 'KEY', '#ecc572');
        callbacks.onMessage?.(`Collected ${k.name}! Approach the matching locked door and press E.`, 'success');
        pushHudState();
      }
    }

    for (const r of relics) {
      if (!r.collected && (!r.buried || r.dug) && Math.hypot(player.x - r.x, player.y - r.y) < 27) {
        r.collected = true;
        soundEngine.playPickup();
        spawnParticles(r.x, r.y, 16, '#49a078', 95);
        spawnPopup(r.x, r.y, 'RELIC', '#b7f5d8');
        callbacks.onMessage?.(`Recovered ${r.name}!`, 'success');
        evaluateObjective();
        pushHudState();
      }
    }

    // Auto-unlock door if holding matching key
    for (const d of doors) {
      if (!d.unlocked && collectedKeyIds.has(d.keyId) && Math.hypot(player.x - d.x, player.y - d.y) < 48) {
        d.unlocked = true;
        soundEngine.playUnlock();
        spawnParticles(d.x, d.y, 16, '#ecc572', 95);
        spawnPopup(d.x, d.y, 'OPEN', '#38b27b');
        callbacks.onMessage?.(`${d.label} unlocked!`, 'success');
        evaluateObjective();
        pushHudState();
      }
    }

    // Traps (spikes can be jumped over when z > 8!)
    for (const t of traps) {
      if (t.type === 'spikes') {
        const period = (t.period || 2.5) / diffCfg.trapSpeedMultiplier;
        t.timer = (t.timer + dt) % period;
        const ratio = t.timer / period;
        t.warning = ratio >= 0.45 && ratio < 0.65;
        t.active = ratio >= 0.65;
        if (t.active && player.z < 10 && !player.isClimbing && Math.hypot(player.x - t.x, player.y - t.y) < 20) {
          damagePlayer(20, t.x, t.y);
        }
      } else if (t.type === 'blade') {
        const dx = t.endX - t.startX;
        const dy = t.endY - t.startY;
        const len = Math.hypot(dx, dy) || 1;
        const spd = (t.speed || 100) * diffCfg.trapSpeedMultiplier;
        t.x += (dx / len) * spd * t.dir * dt;
        t.y += (dy / len) * spd * t.dir * dt;
        if (t.dir > 0 && Math.hypot(t.x - t.startX, t.y - t.startY) >= len) {
          t.x = t.endX;
          t.y = t.endY;
          t.dir = -1;
        } else if (t.dir < 0 && Math.hypot(t.x - t.endX, t.y - t.endY) >= len) {
          t.x = t.startX;
          t.y = t.startY;
          t.dir = 1;
        }
        if (player.z < 14 && Math.hypot(player.x - t.x, player.y - t.y) < 21) {
          damagePlayer(20, t.x, t.y);
        }
      }
    }

    // Falling rock zones
    for (const rz of rockZones) {
      rz.timer = (rz.timer + dt) % rz.period;
      if (rz.impactAlpha > 0) rz.impactAlpha = Math.max(0, rz.impactAlpha - dt * 2.2);
      const ratio = rz.timer / rz.period;
      if (ratio >= 0.55 && ratio < 0.88) {
        rz.state = 'warning';
      } else if (ratio >= 0.88) {
        if (rz.state !== 'impact') {
          rz.state = 'impact';
          rz.impactAlpha = 1;
          shakeTrauma = Math.max(shakeTrauma, 0.35);
          soundEngine.playBoulder();
          spawnParticles(rz.x, rz.y, 16, '#9c8c74', 120);
          if (Math.hypot(player.x - rz.x, player.y - rz.y) < rz.pxRadius * 0.72) {
            damagePlayer(22, rz.x, rz.y, 'Struck by falling temple rubble! Dodge dark shadow warnings.');
          }
        }
      } else {
        rz.state = 'idle';
      }
    }

    // 4-State Intelligent Enemy AI
    for (const en of enemies) {
      if (en.type === 'turret') {
        const period = (en.firePeriod || 2.4) / diffCfg.trapSpeedMultiplier;
        en.fireTimer += dt;
        en.windup = en.fireTimer >= period - 0.45;
        if (en.fireTimer >= period) {
          en.fireTimer = 0;
          const dirVec = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] }[en.fireDir || 'E'];
          projectiles.push({
            x: en.x + dirVec[0] * 18,
            y: en.y + dirVec[1] * 18,
            vx: dirVec[0] * 215 * diffCfg.trapSpeedMultiplier,
            vy: dirVec[1] * 215 * diffCfg.trapSpeedMultiplier
          });
        }
        continue;
      }

      if (en.attackCooldown > 0) en.attackCooldown = Math.max(0, en.attackCooldown - dt);

      const seesPlayer = canEnemyDetectPlayer({
        enemyX: en.x,
        enemyY: en.y,
        playerX: player.x,
        playerY: player.y,
        visionRadius: en.visionRadius,
        playerInStealth: player.inStealth,
        grid: level.grid,
        revealedSecrets
      });

      const dPlayer = Math.hypot(player.x - en.x, player.y - en.y);

      if (en.aiState === 'patrol') {
        if (seesPlayer) {
          en.aiState = 'alert';
          en.stateTimer = 0.4;
          en.lastSeenX = player.x;
          en.lastSeenY = player.y;
          soundEngine.playAlert();
        } else if (en.waypoints.length > 1) {
          const target = en.waypoints[en.wpIndex];
          const dx = target.x - en.x;
          const dy = target.y - en.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 4) {
            en.wpIndex = (en.wpIndex + 1) % en.waypoints.length;
          } else {
            en.facingX = dx / dist;
            en.facingY = dy / dist;
            en.x += en.facingX * en.speed * 0.85 * dt;
            en.y += en.facingY * en.speed * 0.85 * dt;
          }
        } else {
          // Return smoothly to guard post if displaced
          const dx = en.homeX - en.x;
          const dy = en.homeY - en.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 4) {
            en.facingX = dx / dist;
            en.facingY = dy / dist;
            const movedEn = resolveCircleMovement(en.x, en.y, en.facingX * en.speed * 0.75 * dt, en.facingY * en.speed * 0.75 * dt, 12, level.grid, blocked, revealedSecrets);
            en.x = movedEn.x;
            en.y = movedEn.y;
          }
        }
      } else if (en.aiState === 'alert') {
        en.stateTimer -= dt;
        const dx = player.x - en.x;
        const dy = player.y - en.y;
        const dist = Math.hypot(dx, dy) || 1;
        en.facingX = dx / dist;
        en.facingY = dy / dist;
        if (en.stateTimer <= 0) {
          en.aiState = 'chase';
        }
      } else if (en.aiState === 'chase') {
        if (seesPlayer) {
          en.lastSeenX = player.x;
          en.lastSeenY = player.y;
        }
        const tx = seesPlayer ? player.x : en.lastSeenX;
        const ty = seesPlayer ? player.y : en.lastSeenY;
        const dx = tx - en.x;
        const dy = ty - en.y;
        const dist = Math.hypot(dx, dy);

        if (dPlayer < 32 && en.attackCooldown <= 0) {
          en.aiState = 'attack';
          en.stateTimer = 0.25;
        } else if (dist > 6) {
          en.facingX = dx / dist;
          en.facingY = dy / dist;
          const chaseSpd = en.speed * 1.15;
          const res = resolveCircleMovement(
            en.x,
            en.y,
            en.facingX * chaseSpd * dt,
            en.facingY * chaseSpd * dt,
            12,
            level.grid,
            blocked,
            revealedSecrets
          );
          en.x = res.x;
          en.y = res.y;
        }

        if (!seesPlayer && dist <= 16) {
          en.aiState = 'search';
          en.stateTimer = 2.0;
        }
      } else if (en.aiState === 'attack') {
        en.stateTimer -= dt;
        if (en.stateTimer <= 0) {
          en.attackCooldown = 1.05;
          if (Math.hypot(player.x - en.x, player.y - en.y) < 34) {
            damagePlayer(20, en.x, en.y, 'Struck by a guardian! Slip into stealth brush (S) or sprint clear.');
          }
          en.aiState = 'chase';
        }
      } else if (en.aiState === 'search') {
        en.stateTimer -= dt;
        if (seesPlayer) {
          en.aiState = 'chase';
          en.lastSeenX = player.x;
          en.lastSeenY = player.y;
        } else if (en.stateTimer <= 0) {
          en.aiState = 'patrol';
        }
      }

      if (dPlayer < 20) {
        damagePlayer(20, en.x, en.y);
      }
    }

    // Update turret projectiles (jumping z > 12 leaps over darts!)
    for (let i = projectiles.length - 1; i >= 0; i -= 1) {
      const pr = projectiles[i];
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      const prR = Math.floor(pr.y / TILE_SIZE);
      const prC = Math.floor(pr.x / TILE_SIZE);
      const ch = level.grid[prR]?.[prC];
      if (!ch || ch === TILE.WALL || (ch === TILE.SECRET_WALL && !revealedSecrets.has(`${prR},${prC}`)) || blocked.has(`${prR},${prC}`)) {
        spawnParticles(pr.x, pr.y, 6, '#e69c3a', 60);
        projectiles.splice(i, 1);
        continue;
      }
      if (player.z < 12 && Math.hypot(player.x - pr.x, player.y - pr.y) < 16) {
        projectiles.splice(i, 1);
        damagePlayer(18, pr.x, pr.y);
      }
    }

    pushHudState();

    // Check Exit Gate win!
    if (exitUnlocked && Math.hypot(player.x - exitPos.x, player.y - exitPos.y) < 24) {
      finished = true;
      callbacks.onComplete?.({
        coinsCollected,
        cachesDug,
        damageTaken: player.damageTaken
      });
    }
  }

  // ==================== RENDER LOOP ====================
  function render() {
    const viewW = canvas.clientWidth || 800;
    const viewH = canvas.clientHeight || 500;

    ctx.fillStyle = '#090c11';
    ctx.fillRect(0, 0, viewW, viewH);

    // Smooth camera scale tailored for multi-area scrolling
    const camScale = viewW >= 640 ? 1.12 : Math.max(0.84, Math.min(1.0, viewW / (TILE_SIZE * 9.5)));
    const scaledViewW = viewW / camScale;
    const scaledViewH = viewH / camScale;

    let targetCamX = worldW <= scaledViewW ? -(scaledViewW - worldW) / 2 : player.x - scaledViewW / 2;
    let targetCamY = worldH <= scaledViewH ? -(scaledViewH - worldH) / 2 : player.y - scaledViewH / 2;
    if (worldW > scaledViewW) targetCamX = Math.max(0, Math.min(worldW - scaledViewW, targetCamX));
    if (worldH > scaledViewH) targetCamY = Math.max(0, Math.min(worldH - scaledViewH, targetCamY));

    if (!camInitialized) {
      camX = targetCamX;
      camY = targetCamY;
      camInitialized = true;
    } else {
      camX += (targetCamX - camX) * 0.16;
      camY += (targetCamY - camY) * 0.16;
    }

    const shakeMag = shakeTrauma * shakeTrauma * 9;
    const sx = shakeMag ? (Math.random() - 0.5) * shakeMag * 2 : 0;
    const sy = shakeMag ? (Math.random() - 0.5) * shakeMag * 2 : 0;

    ctx.save();
    ctx.scale(camScale, camScale);
    ctx.translate(Math.round(-camX + sx), Math.round(-camY + sy));

    // Visible tile bounds optimization
    const minRow = Math.max(0, Math.floor(camY / TILE_SIZE) - 1);
    const maxRow = Math.min(rows - 1, Math.ceil((camY + scaledViewH) / TILE_SIZE) + 1);
    const minCol = Math.max(0, Math.floor(camX / TILE_SIZE) - 1);
    const maxCol = Math.min(cols - 1, Math.ceil((camX + scaledViewW) / TILE_SIZE) + 1);

    // 1. Draw Tiles
    for (let r = minRow; r <= maxRow; r += 1) {
      for (let c = minCol; c <= maxCol; c += 1) {
        const ch = level.grid[r][c];
        const x = c * TILE_SIZE;
        const y = r * TILE_SIZE;
        const key = `${r},${c}`;
        const secretOpen = revealedSecrets.has(key);

        // Base floor checkerboard + weathered masonry detail
        ctx.fillStyle = (r + c) % 2 === 0 ? theme.floorA : theme.floorB;
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.16)';
        ctx.strokeRect(x + 0.5, y + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
        if ((r * 7 + c * 13) % 5 === 0) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
          ctx.fillRect(x + 10, y + 14, 6, 4);
          ctx.fillRect(x + 28, y + 31, 5, 3);
        }

        // Cast drop shadow onto floor immediately south of solid walls
        if (r > 0 && ch !== TILE.WALL && level.grid[r - 1][c] === TILE.WALL) {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
          ctx.fillRect(x, y, TILE_SIZE, 8);
        }

        if (ch === TILE.WALL || (ch === TILE.SECRET_WALL && !secretOpen)) {
          ctx.fillStyle = theme.wallSide;
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = theme.wallTop;
          ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 11);
          ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
          ctx.fillRect(x + 2, y + 18, TILE_SIZE - 4, 2);
          ctx.fillRect(x + TILE_SIZE / 2, y + 2, 2, 16);
          ctx.fillRect(x + 14, y + 20, 2, 17);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
          ctx.fillRect(x + 3, y + 3, TILE_SIZE - 6, 2);

          if (ch === TILE.SECRET_WALL) {
            const hinted = secretHintTimers.has(key);
            const nearSecret = Math.hypot(x + TILE_SIZE / 2 - player.x, y + TILE_SIZE / 2 - player.y) < 74;
            if (hinted || nearSecret) {
              ctx.strokeStyle = hinted ? 'rgba(236, 197, 114, 0.85)' : 'rgba(212, 168, 79, 0.25)';
              ctx.lineWidth = hinted ? 2.2 : 1.2;
              ctx.beginPath();
              ctx.moveTo(x + 12, y + 9);
              ctx.lineTo(x + 25, y + 20);
              ctx.lineTo(x + 17, y + 32);
              ctx.stroke();
              ctx.lineWidth = 1;
            }
          }
        } else if (ch === TILE.WATER) {
          ctx.fillStyle = theme.water;
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = 'rgba(180, 230, 255, 0.2)';
          const wave = Math.sin(timeElapsed * 2.5 + c) * 3;
          ctx.beginPath();
          ctx.moveTo(x + 8, y + 16 + wave);
          ctx.lineTo(x + 38, y + 16 + wave);
          ctx.moveTo(x + 12, y + 32 - wave);
          ctx.lineTo(x + 34, y + 32 - wave);
          ctx.stroke();
        } else if (ch === TILE.BRIDGE) {
          ctx.fillStyle = theme.water;
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = theme.bridge;
          ctx.fillRect(x + 4, y, TILE_SIZE - 8, TILE_SIZE);
          ctx.fillStyle = 'rgba(0,0,0,0.28)';
          for (let p = 6; p < TILE_SIZE; p += 10) {
            ctx.fillRect(x + 4, y + p, TILE_SIZE - 8, 2);
          }
          ctx.fillStyle = 'rgba(212, 168, 79, 0.22)';
          ctx.fillRect(x + 4, y, 3, TILE_SIZE);
          ctx.fillRect(x + TILE_SIZE - 7, y, 3, TILE_SIZE);
        } else if (ch === TILE.COLLAPSE) {
          const cb = collapsingMap.get(key);
          ctx.fillStyle = theme.water;
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          if (!cb || cb.state !== 'collapsed') {
            const jx = cb?.state === 'shaking' ? (Math.random() - 0.5) * 4 : 0;
            const jy = cb?.state === 'shaking' ? (Math.random() - 0.5) * 4 : 0;
            ctx.fillStyle = cb?.state === 'shaking' ? '#9e5d38' : '#7c5c3b';
            ctx.fillRect(x + 5 + jx, y + 4 + jy, TILE_SIZE - 10, TILE_SIZE - 8);
            ctx.strokeStyle = cb?.state === 'shaking' ? '#ffcf70' : '#422c17';
            ctx.strokeRect(x + 5 + jx, y + 4 + jy, TILE_SIZE - 10, TILE_SIZE - 8);
            ctx.beginPath();
            ctx.moveTo(x + 12 + jx, y + 10 + jy);
            ctx.lineTo(x + 28 + jx, y + 26 + jy);
            ctx.lineTo(x + 18 + jx, y + 38 + jy);
            ctx.stroke();
          } else {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
            ctx.strokeRect(x + 6, y + 6, TILE_SIZE - 12, TILE_SIZE - 12);
          }
        } else if (ch === TILE.LADDER) {
          ctx.fillStyle = theme.ladder || '#5a7038';
          ctx.fillRect(x + 10, y + 2, 4, TILE_SIZE - 4);
          ctx.fillRect(x + TILE_SIZE - 14, y + 2, 4, TILE_SIZE - 4);
          ctx.fillStyle = '#c9a66b';
          for (let ry = 8; ry < TILE_SIZE - 4; ry += 10) {
            ctx.fillRect(x + 10, y + ry, TILE_SIZE - 20, 3);
          }
        } else if (ch === TILE.STEALTH) {
          ctx.fillStyle = theme.stealth || '#1f422b';
          ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.fillStyle = 'rgba(73, 160, 120, 0.34)';
          for (let i = 0; i < 4; i += 1) {
            const lx = x + 12 + (i % 2) * 20;
            const ly = y + 14 + Math.floor(i / 2) * 18;
            ctx.beginPath();
            ctx.arc(lx, ly, 9, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.strokeStyle = 'rgba(183, 245, 216, 0.28)';
          ctx.strokeRect(x + 3, y + 3, TILE_SIZE - 6, TILE_SIZE - 6);
        } else if (ch === TILE.HIDDEN_TRAP) {
          const ht = hiddenTrapsMap.get(key);
          const trapExposed = ht?.triggered || trapRevealTimer > 0;
          ctx.strokeStyle = trapExposed ? 'rgba(230, 156, 58, 0.72)' : 'rgba(212, 168, 79, 0.1)';
          ctx.strokeRect(x + 10, y + 10, TILE_SIZE - 20, TILE_SIZE - 20);
          if (ht && ht.spikeTimer > 0) {
            ctx.fillStyle = '#e5e9f0';
            for (let sxOff = 14; sxOff <= 34; sxOff += 10) {
              for (let syOff = 14; syOff <= 34; syOff += 10) {
                ctx.beginPath();
                ctx.arc(x + sxOff, y + syOff, 3.8, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
        } else if (ch === TILE.QUICKSAND) {
          ctx.fillStyle = level.mapId === 3 ? 'rgba(130, 58, 145, 0.44)' : 'rgba(150, 108, 56, 0.45)';
          ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.strokeStyle = level.mapId === 3 ? 'rgba(218, 142, 235, 0.35)' : 'rgba(230, 190, 120, 0.32)';
          ctx.beginPath();
          ctx.arc(x + TILE_SIZE / 2, y + TILE_SIZE / 2, 10 + Math.sin(timeElapsed * 3 + r) * 2, 0, Math.PI * 2);
          ctx.stroke();
        } else if (ch === TILE.CRATE_PLATE) {
          const pressed = pushBlocks.some((b) => b.row === r && b.col === c);
          ctx.fillStyle = pressed ? 'rgba(56, 178, 123, 0.28)' : 'rgba(212, 168, 79, 0.14)';
          ctx.fillRect(x + 7, y + 7, TILE_SIZE - 14, TILE_SIZE - 14);
          ctx.strokeStyle = pressed ? '#38b27b' : '#d4a84f';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 7, y + 7, TILE_SIZE - 14, TILE_SIZE - 14);
          ctx.fillStyle = pressed ? '#b7f5d8' : '#d4a84f';
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('P', x + TILE_SIZE / 2, y + TILE_SIZE / 2 + 4);
          ctx.lineWidth = 1;
        } else if (ch === TILE.EXIT) {
          const cxTile = x + TILE_SIZE / 2;
          const cyTile = y + TILE_SIZE / 2;
          ctx.fillStyle = exitUnlocked ? 'rgba(56, 178, 123, 0.34)' : 'rgba(120, 130, 145, 0.16)';
          ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
          ctx.strokeStyle = exitUnlocked ? '#38b27b' : '#6f7987';
          ctx.lineWidth = 2.5;
          ctx.strokeRect(x + 5, y + 5, TILE_SIZE - 10, TILE_SIZE - 10);
          if (exitUnlocked) {
            ctx.beginPath();
            ctx.arc(cxTile, cyTile, 13 + Math.sin(timeElapsed * 4) * 2, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(183, 245, 216, 0.72)';
            ctx.stroke();
          }
          ctx.lineWidth = 1;
          ctx.fillStyle = exitUnlocked ? '#e9fff4' : '#9aa4b2';
          ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(exitUnlocked ? 'EXIT' : 'SEALED', cxTile, cyTile + 3);
        }
      }
    }

    // 2. Falling Rock Danger Telegraphs
    for (const rz of rockZones) {
      if (rz.state === 'warning') {
        const pulse = 0.55 + Math.sin(timeElapsed * 18) * 0.25;
        ctx.fillStyle = `rgba(224, 90, 90, ${0.18 * pulse})`;
        ctx.beginPath();
        ctx.arc(rz.x, rz.y, rz.pxRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ff8a8a';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.lineWidth = 1;
        // Falling boulder shadow shrinking as it nears impact
        const prog = (rz.timer / rz.period - 0.55) / 0.33;
        ctx.fillStyle = 'rgba(15, 10, 8, 0.6)';
        ctx.beginPath();
        ctx.arc(rz.x, rz.y, Math.max(8, 28 * (1 - prog * 0.45)), 0, Math.PI * 2);
        ctx.fill();
      } else if (rz.impactAlpha > 0) {
        ctx.fillStyle = `rgba(212, 168, 79, ${rz.impactAlpha * 0.35})`;
        ctx.beginPath();
        ctx.arc(rz.x, rz.y, rz.pxRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Floor Spikes & Sweeping Blades
    for (const t of traps) {
      if (t.type === 'spikes') {
        ctx.fillStyle = '#10141b';
        ctx.fillRect(t.x - 16, t.y - 16, 32, 32);
        if (t.warning) {
          ctx.strokeStyle = '#e69c3a';
          ctx.strokeRect(t.x - 16, t.y - 16, 32, 32);
        }
        for (let sxOff = -10; sxOff <= 10; sxOff += 10) {
          for (let syOff = -10; syOff <= 10; syOff += 10) {
            ctx.fillStyle = t.active ? '#e5e9f0' : t.warning ? '#e69c3a' : '#3a4250';
            ctx.beginPath();
            ctx.arc(t.x + sxOff, t.y + syOff, t.active ? 4.2 : 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (t.type === 'blade') {
        ctx.strokeStyle = 'rgba(255,255,255,0.14)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(t.startX, t.startY);
        ctx.lineTo(t.endX, t.endY);
        ctx.stroke();
        ctx.lineWidth = 1;

        ctx.save();
        ctx.translate(t.x, t.y);
        ctx.rotate(timeElapsed * 9);
        ctx.fillStyle = '#c8d2e0';
        ctx.beginPath();
        for (let i = 0; i < 8; i += 1) {
          const ang = (i * Math.PI) / 4;
          const rad = i % 2 === 0 ? 15 : 8;
          if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // 4. Mirror Beam & Mirrors
    if (level.mirrorPuzzle && beamResult.points.length >= 2) {
      const em = tileCenter(level.mirrorPuzzle.emitter.row, level.mirrorPuzzle.emitter.col);
      const tg = tileCenter(level.mirrorPuzzle.target.row, level.mirrorPuzzle.target.col);

      ctx.strokeStyle = beamResult.hitTarget ? 'rgba(56, 178, 123, 0.85)' : 'rgba(236, 197, 114, 0.78)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      beamResult.points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
      ctx.lineWidth = 1;

      ctx.fillStyle = '#e69c3a';
      ctx.beginPath();
      ctx.arc(em.x, em.y, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = beamResult.hitTarget ? '#38b27b' : '#4a5568';
      ctx.beginPath();
      ctx.moveTo(tg.x, tg.y - 13);
      ctx.lineTo(tg.x + 11, tg.y);
      ctx.lineTo(tg.x, tg.y + 13);
      ctx.lineTo(tg.x - 11, tg.y);
      ctx.closePath();
      ctx.fill();
    }

    for (const m of mirrors) {
      ctx.fillStyle = '#252c38';
      ctx.fillRect(m.x - 15, m.y - 15, 30, 30);
      ctx.strokeStyle = '#d4a84f';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      if (m.state === 'slash') {
        ctx.moveTo(m.x - 12, m.y + 12);
        ctx.lineTo(m.x + 12, m.y - 12);
      } else {
        ctx.moveTo(m.x - 12, m.y - 12);
        ctx.lineTo(m.x + 12, m.y + 12);
      }
      ctx.stroke();
      ctx.lineWidth = 1;
    }

    // 5. Plaques, Pedestals, Switches
    for (const pl of plaques) {
      ctx.fillStyle = '#38414f';
      ctx.fillRect(pl.x - 13, pl.y - 13, 26, 26);
      ctx.strokeStyle = '#d4a84f';
      ctx.strokeRect(pl.x - 13, pl.y - 13, 26, 26);
      ctx.fillStyle = '#ecc572';
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('?', pl.x, pl.y + 4);
    }

    for (const ped of pedestals) {
      const cur = ped.options[ped.currentIndex];
      const matched = cur === ped.target;
      ctx.fillStyle = '#202631';
      ctx.beginPath();
      ctx.arc(ped.x, ped.y, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = matched ? '#38b27b' : '#d4a84f';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.fillStyle = matched ? '#b7f5d8' : '#ede8dc';
      ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(cur.slice(0, 6), ped.x, ped.y + 3);
    }

    for (const sw of switches) {
      ctx.fillStyle = sw.active ? 'rgba(56, 178, 123, 0.25)' : 'rgba(212, 168, 79, 0.16)';
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = sw.active ? '#38b27b' : '#d4a84f';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.lineWidth = 1;
      if (sw.orderIndex !== undefined) {
        ctx.fillStyle = '#ede8dc';
        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(String(sw.orderIndex), sw.x, sw.y + 4);
      }
    }

    // 6. Doors, Push Blocks, Chests
    for (const d of doors) {
      if (d.unlocked) continue;
      const x = d.col * TILE_SIZE;
      const y = d.row * TILE_SIZE;
      ctx.fillStyle = '#38271a';
      ctx.fillRect(x + 2, y + 5, TILE_SIZE - 4, TILE_SIZE - 10);
      ctx.fillStyle = '#73583d';
      for (let bx = 8; bx <= TILE_SIZE - 10; bx += 8) {
        ctx.fillRect(x + bx, y + 6, 3, TILE_SIZE - 12);
      }
      ctx.strokeStyle = '#d4a84f';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 2, y + 5, TILE_SIZE - 4, TILE_SIZE - 10);
      ctx.lineWidth = 1;
      ctx.fillStyle = '#1b140d';
      ctx.fillRect(d.x - 7, d.y - 7, 14, 14);
      ctx.strokeStyle = '#ecc572';
      ctx.strokeRect(d.x - 7, d.y - 7, 14, 14);
      ctx.fillStyle = '#ecc572';
      ctx.beginPath();
      ctx.arc(d.x, d.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const b of pushBlocks) {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(b.drawX - 17, b.drawY - 14, 34, 34);
      ctx.fillStyle = '#4e5866';
      ctx.fillRect(b.drawX - 18, b.drawY - 18, 36, 36);
      ctx.fillStyle = '#626e80';
      ctx.fillRect(b.drawX - 15, b.drawY - 15, 30, 26);
      ctx.strokeStyle = '#aab4c2';
      ctx.strokeRect(b.drawX - 18, b.drawY - 18, 36, 36);
      ctx.strokeStyle = 'rgba(212, 168, 79, 0.35)';
      ctx.strokeRect(b.drawX - 10, b.drawY - 10, 20, 16);
    }

    for (const c of chests) {
      if (c.buried && !c.dug) continue;
      const w = c.isGrandChest ? 36 : 30;
      const h = c.isGrandChest ? 26 : 22;
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(c.x - w / 2 + 2, c.y - h / 2 + 4, w, h);
      ctx.fillStyle = c.opened ? '#4b3822' : '#7f5122';
      ctx.fillRect(c.x - w / 2, c.y - h / 2, w, h);
      ctx.fillStyle = '#2d333d';
      ctx.fillRect(c.x - w / 2 + 4, c.y - h / 2, 4, h);
      ctx.fillRect(c.x + w / 2 - 8, c.y - h / 2, 4, h);
      ctx.strokeStyle = c.opened ? '#38b27b' : '#ecc572';
      ctx.lineWidth = 2;
      ctx.strokeRect(c.x - w / 2, c.y - h / 2, w, h);
      ctx.lineWidth = 1;
      if (!c.opened) {
        ctx.fillStyle = '#ecc572';
        ctx.fillRect(c.x - 4, c.y - 3, 8, 7);
      } else {
        ctx.fillStyle = 'rgba(236, 197, 114, 0.55)';
        ctx.fillRect(c.x - w / 2 + 5, c.y - h / 2 + 3, w - 10, 8);
      }
    }

    // 6b. Buried Dig Sites (invisible until scanned with [F] or stepped very close, or dug crater)
    const drawDigSpot = (item, isPriority = false) => {
      if (item.dug) {
        // Excavated earthen pit scar
        ctx.fillStyle = 'rgba(28, 20, 13, 0.65)';
        ctx.beginPath();
        ctx.ellipse(item.x, item.y + 2, 12, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(130, 100, 62, 0.45)';
        ctx.stroke();
        return;
      }
      const dist = Math.hypot(player.x - item.x, player.y - item.y);
      const visible = item.revealTimer > 0 || dist < 56;
      if (!visible) return;

      const pulse = 0.65 + Math.sin(timeElapsed * 7) * 0.35;
      ctx.save();
      ctx.globalAlpha = item.revealTimer > 0 ? Math.min(1, 0.45 + item.revealTimer * 0.25) : 0.9;
      ctx.fillStyle = 'rgba(120, 88, 48, 0.42)';
      ctx.beginPath();
      ctx.ellipse(item.x, item.y + 2, 14, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isPriority ? `rgba(92, 224, 158, ${pulse})` : `rgba(236, 197, 114, ${pulse})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(item.x - 7, item.y - 6);
      ctx.lineTo(item.x + 7, item.y + 6);
      ctx.moveTo(item.x + 7, item.y - 6);
      ctx.lineTo(item.x - 7, item.y + 6);
      ctx.stroke();

      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(item.x, item.y, 14 + (1 - pulse) * 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };

    for (const bc of buriedCaches) drawDigSpot(bc, false);
    for (const r of relics) if (r.buried) drawDigSpot(r, true);
    for (const c of chests) if (c.buried) drawDigSpot(c, true);

    // 7. Coins, Healing Herbs, Keys, Surface Relics
    const bob = Math.sin(timeElapsed * 4) * 2.5;
    for (const c of coins) {
      if (c.collected) continue;
      ctx.fillStyle = 'rgba(236, 197, 114, 0.18)';
      ctx.beginPath();
      ctx.arc(c.x, c.y + bob, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ecc572';
      ctx.beginPath();
      ctx.arc(c.x, c.y + bob, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#926c21';
      ctx.stroke();
    }

    for (const h of herbs) {
      if (h.collected) continue;
      ctx.fillStyle = 'rgba(56, 178, 123, 0.22)';
      ctx.beginPath();
      ctx.arc(h.x, h.y + bob, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38b27b';
      ctx.fillRect(h.x - 3, h.y - 8 + bob, 6, 16);
      ctx.fillRect(h.x - 8, h.y - 3 + bob, 16, 6);
    }

    for (const k of keys) {
      if (k.collected) continue;
      ctx.strokeStyle = '#ecc572';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(k.x - 5, k.y + bob, 5, 0, Math.PI * 2);
      ctx.moveTo(k.x, k.y + bob);
      ctx.lineTo(k.x + 11, k.y + bob);
      ctx.lineTo(k.x + 11, k.y + 4 + bob);
      ctx.stroke();
      ctx.lineWidth = 1;
    }

    for (const r of relics) {
      if (r.collected || (r.buried && !r.dug)) continue;
      ctx.fillStyle = '#49a078';
      ctx.beginPath();
      ctx.moveTo(r.x, r.y - 10 + bob);
      ctx.lineTo(r.x + 9, r.y + bob);
      ctx.lineTo(r.x, r.y + 10 + bob);
      ctx.lineTo(r.x - 9, r.y + bob);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#b7f5d8';
      ctx.stroke();
    }

    // 8. Enemies (with vision aura & AI state badge ? / !)
    for (const en of enemies) {
      if (en.type === 'turret') {
        ctx.fillStyle = '#333b48';
        ctx.fillRect(en.x - 14, en.y - 14, 28, 28);
        ctx.strokeStyle = en.windup ? '#e69c3a' : '#7b8799';
        ctx.lineWidth = 2;
        ctx.strokeRect(en.x - 14, en.y - 14, 28, 28);
        ctx.lineWidth = 1;
        ctx.fillStyle = en.windup ? '#ffcf70' : '#9aa4b2';
        ctx.beginPath();
        ctx.arc(en.x, en.y, 6, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }

      // Faint perception circle for chasing/alert states
      if (en.aiState === 'chase' || en.aiState === 'attack') {
        ctx.strokeStyle = 'rgba(224, 90, 90, 0.45)';
        ctx.beginPath();
        ctx.arc(en.x, en.y, 20, 0, Math.PI * 2);
        ctx.stroke();
      } else if (en.aiState === 'alert' || en.aiState === 'search') {
        ctx.strokeStyle = 'rgba(230, 156, 58, 0.45)';
        ctx.beginPath();
        ctx.arc(en.x, en.y, 18, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (en.type === 'patrol') {
        ctx.fillStyle = en.aiState === 'chase' ? '#c93434' : '#9b3535';
        ctx.beginPath();
        ctx.arc(en.x, en.y, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffb4b4';
        ctx.stroke();
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(en.x - 5 + en.facingX * 3, en.y - 3 + en.facingY * 3, 3, 3);
        ctx.fillRect(en.x + 2 + en.facingX * 3, en.y - 3 + en.facingY * 3, 3, 3);
      } else {
        ctx.fillStyle = en.aiState === 'chase' || en.aiState === 'attack' ? '#d94862' : '#7b3e6e';
        ctx.beginPath();
        ctx.moveTo(en.x, en.y - 13);
        ctx.lineTo(en.x + 12, en.y + 9);
        ctx.lineTo(en.x - 12, en.y + 9);
        ctx.closePath();
        ctx.fill();
      }

      if (en.aiState === 'alert' || en.aiState === 'search') {
        ctx.fillStyle = '#ecc572';
        ctx.font = '700 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('?', en.x, en.y - 18);
      } else if (en.aiState === 'chase' || en.aiState === 'attack') {
        ctx.fillStyle = '#ff7b7b';
        ctx.font = '700 14px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('!', en.x, en.y - 18);
      }
    }

    for (const pr of projectiles) {
      ctx.fillStyle = '#ffcf70';
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 9. Player Character (with Z jump elevation, ground shadow, stealth cloak, climb pose)
    const blinkHide = player.invulnTimer > 0 && Math.floor(player.invulnTimer * 16) % 2 === 0;
    if (!blinkHide) {
      // Ground shadow (scales down slightly as player jumps higher!)
      const shadowScale = Math.max(0.55, 1 - player.z / 90);
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      ctx.beginPath();
      ctx.ellipse(player.x, player.y + 11, 13 * shadowScale, 6.5 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(player.x, player.y - player.z * 0.55);
      if (player.inStealth) {
        ctx.globalAlpha = 0.52;
      }
      const stepBob = player.z > 2 ? 0 : Math.sin(player.walkPhase) * 1.7;
      const bodyScale = 1 + player.z * 0.004;
      ctx.scale(bodyScale, bodyScale);

      // Backpack
      ctx.fillStyle = '#6e4726';
      ctx.beginPath();
      ctx.arc(-player.facingX * 7, -player.facingY * 7 + stepBob, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2d1c0d';
      ctx.stroke();

      // Adventurer coat
      ctx.fillStyle = player.isClimbing ? '#325a4c' : '#284559';
      ctx.beginPath();
      ctx.arc(0, stepBob, 12.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = player.inStealth ? '#49a078' : '#d4a84f';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.lineWidth = 1;

      // Hat
      ctx.fillStyle = '#8b5e34';
      ctx.beginPath();
      ctx.arc(player.facingX * 2, player.facingY * 2 + stepBob, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d4a84f';
      ctx.beginPath();
      ctx.arc(player.facingX * 2.5, player.facingY * 2.5 + stepBob, 5.2, 0, Math.PI * 2);
      ctx.fill();

      // Held brass lantern
      const lx = player.facingX * 12 - player.facingY * 6;
      const ly = player.facingY * 12 + player.facingX * 6 + stepBob;
      ctx.fillStyle = 'rgba(255, 207, 112, 0.25)';
      ctx.beginPath();
      ctx.arc(lx, ly, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffcf70';
      ctx.beginPath();
      ctx.arc(lx, ly, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // 10. Pooled Particles & Floating Popups
    for (const p of particles) {
      if (!p.active) continue;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (const pp of popups) {
      if (!pp.active) continue;
      ctx.globalAlpha = Math.max(0, pp.life / pp.maxLife);
      ctx.fillStyle = pp.color;
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(pp.text, pp.x, pp.y);
    }
    ctx.globalAlpha = 1;

    // 10b. Expanding Sonar Waves & Directional Relic Bearing Arc
    for (const w of sonarWaves) {
      ctx.strokeStyle = `rgba(236, 197, 114, ${w.alpha * 0.8})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = `rgba(92, 224, 158, ${w.alpha * 0.45})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(w.x, w.y, Math.max(4, w.radius - 14), 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1;
    }

    if (lastSignal.strength > 0 && !finished) {
      const arcColor =
        lastSignal.bars === 5
          ? 'rgba(92, 224, 158, 0.92)'
          : lastSignal.bars >= 3
            ? 'rgba(236, 197, 114, 0.85)'
            : 'rgba(154, 164, 178, 0.58)';
      ctx.strokeStyle = arcColor;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(player.x, player.y, 24, lastSignal.angle - 0.42, lastSignal.angle + 0.42);
      ctx.stroke();
      const tipX = player.x + Math.cos(lastSignal.angle) * 28;
      const tipY = player.y + Math.sin(lastSignal.angle) * 28;
      ctx.fillStyle = arcColor;
      ctx.beginPath();
      ctx.arc(tipX, tipY, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1;
    }

    // 11. Cartographer's Fog of War & Darkness Lantern Shroud
    for (let r = minRow; r <= maxRow; r += 1) {
      for (let c = minCol; c <= maxCol; c += 1) {
        const x = c * TILE_SIZE;
        const y = r * TILE_SIZE;
        const isDisc = discovered[r * cols + c] === 1;
        const distTiles = Math.hypot(c + 0.5 - player.x / TILE_SIZE, r + 0.5 - player.y / TILE_SIZE);

        if (!isDisc) {
          ctx.fillStyle = 'rgba(7, 9, 14, 0.95)';
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          if ((r + c) % 3 === 0) {
            ctx.strokeStyle = 'rgba(212, 168, 79, 0.06)';
            ctx.strokeRect(x + 8, y + 8, TILE_SIZE - 16, TILE_SIZE - 16);
          }
        } else if (distTiles > baseSightTiles) {
          const dimAlpha = level.darkness
            ? Math.min(0.84, 0.52 + (distTiles - baseSightTiles) * 0.14)
            : Math.min(0.56, 0.28 + (distTiles - baseSightTiles) * 0.08);
          ctx.fillStyle = `rgba(7, 10, 15, ${dimAlpha.toFixed(2)})`;
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        }
      }
    }

    if (level.darkness) {
      const grad = ctx.createRadialGradient(player.x, player.y, 48, player.x, player.y, 190);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      grad.addColorStop(0.68, 'rgba(7, 9, 13, 0.55)');
      grad.addColorStop(1, 'rgba(6, 8, 12, 0.88)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, worldW, worldH);
    }

    // 12. Context-Sensitive Interact Prompt
    const near = getNearestInteractable();
    if (near && !finished) {
      const promptText = `[E] ${near.label}`;
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      const tw = ctx.measureText(promptText).width + 18;
      const px = Math.max(tw / 2 + 4, Math.min(worldW - tw / 2 - 4, near.obj.x));
      const py = Math.max(24, near.obj.y - 28);
      ctx.fillStyle = 'rgba(11, 14, 19, 0.92)';
      ctx.fillRect(px - tw / 2, py - 14, tw, 22);
      ctx.strokeStyle = '#d4a84f';
      ctx.strokeRect(px - tw / 2, py - 14, tw, 22);
      ctx.fillStyle = '#ecc572';
      ctx.textAlign = 'center';
      ctx.fillText(promptText, px, py + 1);
    }

    ctx.restore();

    // 12b. Archaeological Discovery Toast Banner (screen space)
    if (discoveryBanner) {
      const bAlpha = Math.min(1, discoveryBanner.timer * 1.6);
      ctx.save();
      ctx.globalAlpha = bAlpha;
      const bw = Math.min(viewW - 150, 390);
      if (bw > 170) {
        ctx.fillStyle = 'rgba(13, 18, 26, 0.94)';
        ctx.fillRect(14, 14, bw, 52);
        ctx.strokeStyle = '#d4a84f';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(14, 14, bw, 52);
        ctx.fillStyle = '#ecc572';
        ctx.font = '700 12px "Cinzel", Georgia, serif';
        ctx.textAlign = 'left';
        ctx.fillText(discoveryBanner.title, 26, 35, bw - 24);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(discoveryBanner.subtitle, 26, 54, bw - 24);
      }
      ctx.restore();
    }

    // 13. Cartographer Corner Minimap (Fog of War + Scanned Dig Sites only!)
    const mmCell = viewW >= 640 ? 4 : 3;
    const mmW = cols * mmCell;
    const mmH = rows * mmCell;
    const mmX = viewW - mmW - 12;
    const mmY = 12;

    ctx.save();
    ctx.fillStyle = 'rgba(7, 10, 15, 0.88)';
    ctx.fillRect(mmX - 4, mmY - 4, mmW + 8, mmH + 8);
    ctx.strokeStyle = 'rgba(212, 168, 79, 0.45)';
    ctx.strokeRect(mmX - 4, mmY - 4, mmW + 8, mmH + 8);

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (discovered[r * cols + c] === 0) {
          ctx.fillStyle = '#070a0f';
          ctx.fillRect(mmX + c * mmCell, mmY + r * mmCell, mmCell, mmCell);
          continue;
        }
        const ch = level.grid[r][c];
        if (ch === TILE.WALL || (ch === TILE.SECRET_WALL && !revealedSecrets.has(`${r},${c}`))) {
          ctx.fillStyle = '#333b48';
        } else if (ch === TILE.WATER) {
          ctx.fillStyle = '#1d4a5e';
        } else if (ch === TILE.EXIT) {
          ctx.fillStyle = exitUnlocked ? '#38b27b' : '#9aa4b2';
        } else if (ch === TILE.STEALTH) {
          ctx.fillStyle = '#29573b';
        } else {
          ctx.fillStyle = '#18202b';
        }
        ctx.fillRect(mmX + c * mmCell, mmY + r * mmCell, mmCell, mmCell);
      }
    }

    // Discovered surface objectives + Scanned buried dig sites on minimap
    for (const c of chests) {
      if (!c.opened && discovered[c.row * cols + c.col] === 1 && (!c.buried || c.dug || c.scanned)) {
        ctx.fillStyle = c.buried && !c.dug ? '#5ce09e' : '#ecc572';
        ctx.fillRect(mmX + c.col * mmCell, mmY + c.row * mmCell, mmCell, mmCell);
      }
    }
    for (const k of keys) {
      if (!k.collected && discovered[k.row * cols + k.col] === 1) {
        ctx.fillStyle = '#ffcf70';
        ctx.fillRect(mmX + k.col * mmCell, mmY + k.row * mmCell, mmCell, mmCell);
      }
    }
    for (const r of relics) {
      if (!r.collected && (!r.buried || r.dug || r.scanned)) {
        ctx.fillStyle = '#49a078';
        ctx.fillRect(mmX + r.col * mmCell, mmY + r.row * mmCell, mmCell, mmCell);
      }
    }
    for (const bc of buriedCaches) {
      if (!bc.dug && bc.scanned) {
        ctx.fillStyle = '#ecc572';
        ctx.fillRect(mmX + bc.col * mmCell, mmY + bc.row * mmCell, mmCell, mmCell);
      }
    }

    // Player dot on minimap
    const pCellX = mmX + (player.x / TILE_SIZE) * mmCell;
    const pCellY = mmY + (player.y / TILE_SIZE) * mmCell;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(pCellX, pCellY, Math.max(2.2, mmCell * 0.65), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Main animation loop
  let rafId = null;
  let lastTs = performance.now();

  function frame(now) {
    const rawDt = (now - lastTs) / 1000;
    lastTs = now;
    if (!paused) {
      update(rawDt);
      render();
      rafId = requestAnimationFrame(frame);
    } else {
      rafId = null;
    }
  }

  pushHudState();
  evaluateObjective();
  render();
  rafId = requestAnimationFrame(frame);

  return {
    setPaused(val) {
      paused = val;
      if (val) {
        clearInputs();
      } else {
        lastTs = performance.now();
        if (!rafId) rafId = requestAnimationFrame(frame);
      }
    },
    setVirtualDir(dx, dy) {
      virtualInput.dx = dx;
      virtualInput.dy = dy;
    },
    setVirtualSprint(active) {
      virtualInput.sprint = Boolean(active);
    },
    triggerInteract: performInteract,
    triggerScan: performScan,
    triggerJump: performJump,
    getSnapshot() {
      const allBuried = getAllBuriedTargets();
      return {
        playerX: player.x,
        playerY: player.y,
        playerZ: player.z,
        stamina: Math.round(player.stamina),
        inStealth: player.inStealth,
        escapeActive,
        health: player.health,
        coins: coinsCollected,
        cachesDug: allBuried.filter((b) => b.dug).length,
        totalBuried: allBuried.length,
        discoveredTilesCount: discoveredCount,
        sonarCooldown: Number(sonarCooldownTimer.toFixed(2)),
        signalLabel: lastSignal.label,
        signalBars: lastSignal.bars,
        keys: [...collectedKeyNames],
        exitUnlocked
      };
    },
    cleanup() {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    }
  };
}
