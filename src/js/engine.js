// Core deterministic game rules, 2D adventure physics, jump/climb/stealth math,
// enemy LOS & AI states, difficulty scaling, scoring, and progression.

export const TILE_SIZE = 48;

export const TILE = {
  FLOOR: '.',
  WALL: '#',
  WATER: '~',          // Water or Chasm (can jump across 1-tile gaps!)
  BRIDGE: '=',         // Solid bridge
  COLLAPSE: 'B',       // Collapsing bridge/floor (cracks & falls shortly after stepping on it)
  QUICKSAND: ',',      // Slow mire / corrosive pool
  SECRET_WALL: '?',    // Secret destructible/hidden wall (press E)
  CRATE_PLATE: 'P',    // Weight pressure plate for push-blocks
  LADDER: 'L',         // Climbable vine wall / stone ladder
  STEALTH: 'S',        // Dense foliage / shadow alcove (hides player from distant enemies)
  HIDDEN_TRAP: 'T',    // Disguised pressure-plate trap (triggers darts/rocks when stepped on)
  EXIT: 'X'            // Chamber exit portal
};

export const DIFFICULTY_CONFIG = {
  easy: {
    id: 'easy',
    label: 'Explorer (Easy)',
    shortLabel: 'Easy',
    maxHealth: 100,
    hearts: 5,
    timeMultiplier: 1.45,
    maxHintsPerLevel: 4,
    enemySpeedMultiplier: 0.72,
    enemyVisionMultiplier: 0.78,
    trapSpeedMultiplier: 0.75,
    collapseDelay: 0.95,
    healingDensity: 'high',
    sightRadiusTiles: 5.5,
    detectorRange: 270,
    sonarRevealDuration: 9.0,
    sonarCooldown: 1.8,
    scoreMultiplier: 0.85,
    noHintBonus: 180,
    description: '100 HP, wider torch & sonar range, slower enemies, generous herbs, and 4 hints.'
  },
  medium: {
    id: 'medium',
    label: 'Archaeologist (Medium)',
    shortLabel: 'Medium',
    maxHealth: 80,
    hearts: 4,
    timeMultiplier: 1.0,
    maxHintsPerLevel: 2,
    enemySpeedMultiplier: 1.0,
    enemyVisionMultiplier: 1.0,
    trapSpeedMultiplier: 1.0,
    collapseDelay: 0.65,
    healingDensity: 'medium',
    sightRadiusTiles: 4.5,
    detectorRange: 225,
    sonarRevealDuration: 6.5,
    sonarCooldown: 2.3,
    scoreMultiplier: 1.0,
    noHintBonus: 250,
    description: '80 HP, balanced patrol AI, standard lantern & sonar range, limited herbs, and 2 hints.'
  },
  hard: {
    id: 'hard',
    label: 'Master Hunter (Hard)',
    shortLabel: 'Hard',
    maxHealth: 60,
    hearts: 3,
    timeMultiplier: 0.78,
    maxHintsPerLevel: 1,
    enemySpeedMultiplier: 1.32,
    enemyVisionMultiplier: 1.28,
    trapSpeedMultiplier: 1.3,
    collapseDelay: 0.45,
    healingDensity: 'low',
    sightRadiusTiles: 3.8,
    detectorRange: 185,
    sonarRevealDuration: 4.2,
    sonarCooldown: 2.9,
    scoreMultiplier: 1.35,
    noHintBonus: 400,
    description: '60 HP, tight torchlight & shorter sonar sweep, alert sentinels, extra hazards, and 1 hint.'
  }
};

export const MAPS = [
  {
    id: 1,
    slug: 'jungle',
    title: 'The Forgotten Jungle',
    subtitle: 'Levels 1 – 10',
    theme: {
      floorA: '#16231d',
      floorB: '#1a2a23',
      wallTop: '#263b30',
      wallSide: '#0f1814',
      accent: '#49a078',
      water: '#133440',
      bridge: '#66472b',
      stealth: '#1f422b',
      ladder: '#5a7038',
      fog: 'rgba(10, 17, 14, 0.92)'
    },
    description: 'Sprawling emerald canopy, mossy stone temples, collapsing river bridges, climbing vines, and jungle predators.',
    image: '/src/assets/images/map_jungle_1796879201012.jpg',
    levelStart: 1,
    levelEnd: 10
  },
  {
    id: 2,
    slug: 'desert',
    title: 'The Lost Desert',
    subtitle: 'Levels 11 – 20',
    theme: {
      floorA: '#2b2218',
      floorB: '#33281d',
      wallTop: '#5b4631',
      wallSide: '#231911',
      accent: '#e0a94f',
      water: '#4f3a20',
      bridge: '#735a3c',
      stealth: '#3c2e1f',
      ladder: '#8a6b3e',
      fog: 'rgba(18, 13, 9, 0.92)'
    },
    description: 'Ancient pyramids, shifting sand traps, subterranean tombs, sun-mirror galleries, and relentless tomb stalkers.',
    image: '/src/assets/images/map_desert_1796879202209.jpg',
    levelStart: 11,
    levelEnd: 20
  },
  {
    id: 3,
    slug: 'fortress',
    title: 'The Shadow Fortress',
    subtitle: 'Levels 21 – 30',
    theme: {
      floorA: '#151821',
      floorB: '#1b1e29',
      wallTop: '#2d3345',
      wallSide: '#0c0e14',
      accent: '#c964cf',
      water: '#1e172a',
      bridge: '#43495c',
      stealth: '#1b1d2e',
      ladder: '#5c647d',
      fog: 'rgba(7, 8, 13, 0.94)'
    },
    description: 'Dark underground basalt fortress, sweeping pendulum blades, stealth corridors, and the collapsing Sovereign Vault.',
    image: '/src/assets/images/map_fortress_1796879202890.jpg',
    levelStart: 21,
    levelEnd: 30
  }
];

export const ACHIEVEMENTS_CATALOG = [
  {
    id: 'first_relic',
    title: 'First Discovery',
    description: 'Clear Level 1 and claim your first expedition relic.'
  },
  {
    id: 'jungle_cleared',
    title: 'Jungle Pathfinder',
    description: 'Complete all 10 levels in The Forgotten Jungle.'
  },
  {
    id: 'desert_cleared',
    title: 'Sands of Eternity',
    description: 'Complete all 10 levels in The Lost Desert.'
  },
  {
    id: 'fortress_cleared',
    title: 'Shadow Conqueror',
    description: 'Complete all 10 levels in The Shadow Fortress.'
  },
  {
    id: 'no_hint_streak',
    title: 'Pure Exploration',
    description: 'Solve at least 5 chambers without using a single hint.'
  },
  {
    id: 'collector_15',
    title: 'Curator of Antiquities',
    description: 'Collect 15 or more unique expedition relics.'
  },
  {
    id: 'hard_champion',
    title: 'Iron Resolve',
    description: 'Complete at least 5 levels on Master Hunter (Hard) difficulty.'
  },
  {
    id: 'grand_victory',
    title: 'Keeper of the Mystery',
    description: 'Survive the Vault Collapse and claim the Crown across all 30 levels.'
  }
];

export function getDifficultyConfig(difficulty) {
  return DIFFICULTY_CONFIG[difficulty] || DIFFICULTY_CONFIG.medium;
}

export function getLevelTimeLimit(baseSeconds, difficulty) {
  const cfg = getDifficultyConfig(difficulty);
  return Math.max(45, Math.round(baseSeconds * cfg.timeMultiplier));
}

export function createInitialState(difficulty = 'medium') {
  const validDiff = DIFFICULTY_CONFIG[difficulty] ? difficulty : 'medium';
  return {
    version: 3,
    hasStarted: false,
    difficulty: validDiff,
    unlockedLevel: 1,
    currentLevelId: 1,
    completedLevels: {},
    inventory: [],
    totalCoins: 0,
    totalScore: 0,
    totalTimeSeconds: 0,
    hintsUsedTotal: 0,
    noHintCount: 0,
    hardCompletedCount: 0,
    achievements: [],
    settings: {
      soundEnabled: true,
      musicEnabled: true,
      sfxVolume: 0.75,
      musicVolume: 0.35
    }
  };
}

export function isLevelUnlocked(state, levelId) {
  if (!state || typeof levelId !== 'number') return false;
  if (levelId < 1 || levelId > 30) return false;
  return levelId <= (state.unlockedLevel || 1);
}

export function isMapUnlocked(state, mapId) {
  const map = MAPS.find((m) => m.id === mapId);
  if (!map) return false;
  return isLevelUnlocked(state, map.levelStart);
}

export function isMapCompleted(state, mapId) {
  const map = MAPS.find((m) => m.id === mapId);
  if (!map || !state || !state.completedLevels) return false;
  for (let id = map.levelStart; id <= map.levelEnd; id += 1) {
    if (!state.completedLevels[id]) return false;
  }
  return true;
}

export function calculateLevelScore({
  basePoints = 300,
  timeRemaining = 0,
  timeLimit = 90,
  hintsUsed = 0,
  coinsCollected = 0,
  cachesDug = 0,
  damageTaken = 0,
  difficulty = 'medium'
}) {
  const cfg = getDifficultyConfig(difficulty);
  const safeLimit = Math.max(1, timeLimit);
  const safeRemain = Math.max(0, Math.min(safeLimit, timeRemaining));
  const timeBonus = Math.round((safeRemain / safeLimit) * 260);
  const coinBonus = Math.max(0, coinsCollected) * 40;
  const cacheBonus = Math.max(0, cachesDug) * 65;
  const hintPenalty = Math.max(0, hintsUsed) * 60;
  const damagePenalty = Math.max(0, damageTaken) * 2;
  const noHintBonus = hintsUsed === 0 ? cfg.noHintBonus : 0;

  const raw = Math.max(120, basePoints + timeBonus + coinBonus + cacheBonus + noHintBonus - hintPenalty - damagePenalty);
  return {
    total: Math.round(raw * cfg.scoreMultiplier),
    basePoints,
    timeBonus,
    coinBonus,
    cacheBonus,
    noHintBonus,
    hintPenalty,
    damagePenalty
  };
}

export function computeAchievements(state) {
  const earned = new Set(state.achievements || []);
  const completed = state.completedLevels || {};

  if (completed[1]) earned.add('first_relic');
  if (isMapCompleted(state, 1)) earned.add('jungle_cleared');
  if (isMapCompleted(state, 2)) earned.add('desert_cleared');
  if (isMapCompleted(state, 3)) earned.add('fortress_cleared');
  if ((state.noHintCount || 0) >= 5) earned.add('no_hint_streak');
  if ((state.inventory || []).length >= 15) earned.add('collector_15');
  if ((state.hardCompletedCount || 0) >= 5) earned.add('hard_champion');
  if (Object.keys(completed).length >= 30 && completed[30]) earned.add('grand_victory');

  return Array.from(earned);
}

export function mergeLevelCompletion(prevState, level, result) {
  const next = structuredClone(prevState);
  next.hasStarted = true;
  const prevRecord = next.completedLevels[level.id];

  const bestScore = prevRecord ? Math.max(prevRecord.score, result.score) : result.score;
  next.completedLevels[level.id] = {
    score: bestScore,
    lastScore: result.score,
    timeTaken: result.timeTaken,
    hintsUsed: result.hintsUsed,
    coinsCollected: result.coinsCollected || 0,
    difficulty: result.difficulty,
    completedAt: Date.now()
  };

  if (level.id >= next.unlockedLevel && level.id < 30) {
    next.unlockedLevel = level.id + 1;
  }
  next.currentLevelId = Math.min(30, level.id < 30 ? level.id + 1 : 30);

  if (level.reward && !next.inventory.some((item) => item.id === level.reward.id)) {
    next.inventory.push({
      ...level.reward,
      levelId: level.id,
      mapId: level.mapId
    });
  }

  next.totalCoins = (prevState.totalCoins || 0) + (result.coinsCollected || 0);
  next.totalScore = Object.values(next.completedLevels).reduce((sum, rec) => sum + (rec.score || 0), 0);
  next.totalTimeSeconds = (prevState.totalTimeSeconds || 0) + (result.timeTaken || 0);
  next.hintsUsedTotal = (prevState.hintsUsedTotal || 0) + (result.hintsUsed || 0);
  next.noHintCount = Object.values(next.completedLevels).filter((rec) => rec.hintsUsed === 0).length;
  next.hardCompletedCount = Object.values(next.completedLevels).filter((rec) => rec.difficulty === 'hard').length;
  next.achievements = computeAchievements(next);

  return next;
}

// ==================== 2D ADVENTURE PHYSICS, JUMP, STEALTH & LOS ====================

export function isSolidTile(char, secretRevealed = false, isJumping = false, isCollapsed = false) {
  if (char === TILE.WALL) return true;
  if (char === TILE.SECRET_WALL && !secretRevealed) return true;
  // When airborne (jumping), the player can cross 1-tile water/chasm & collapsed gaps!
  if (!isJumping) {
    if (char === TILE.WATER) return true;
    if (char === TILE.COLLAPSE && isCollapsed) return true;
  }
  return false;
}

export function checkGridRectCollision(
  x,
  y,
  radius,
  grid,
  extraBlockedTiles = new Set(),
  revealedSecrets = new Set(),
  options = {}
) {
  const { isJumping = false, collapsedTiles = new Set() } = options;
  const leftCol = Math.floor((x - radius) / TILE_SIZE);
  const rightCol = Math.floor((x + radius) / TILE_SIZE);
  const topRow = Math.floor((y - radius) / TILE_SIZE);
  const bottomRow = Math.floor((y + radius) / TILE_SIZE);

  for (let r = topRow; r <= bottomRow; r += 1) {
    if (r < 0 || r >= grid.length) return true;
    const rowStr = grid[r];
    for (let c = leftCol; c <= rightCol; c += 1) {
      if (c < 0 || c >= rowStr.length) return true;
      const key = `${r},${c}`;
      if (extraBlockedTiles.has(key)) return true;
      const ch = rowStr[c];
      if (isSolidTile(ch, revealedSecrets.has(key), isJumping, collapsedTiles.has(key))) {
        return true;
      }
    }
  }
  return false;
}

export function resolveCircleMovement(
  x,
  y,
  dx,
  dy,
  radius,
  grid,
  extraBlockedTiles = new Set(),
  revealedSecrets = new Set(),
  options = {}
) {
  let nx = x + dx;
  let ny = y;
  if (checkGridRectCollision(nx, ny, radius, grid, extraBlockedTiles, revealedSecrets, options)) {
    nx = x;
  }
  ny = y + dy;
  if (checkGridRectCollision(nx, ny, radius, grid, extraBlockedTiles, revealedSecrets, options)) {
    ny = y;
  }
  return { x: nx, y: ny };
}

export function tileCenter(row, col) {
  return {
    x: col * TILE_SIZE + TILE_SIZE / 2,
    y: row * TILE_SIZE + TILE_SIZE / 2
  };
}

export function canPushBlockTo(targetRow, targetCol, grid, occupiedKeys, revealedSecrets, collapsedTiles = new Set()) {
  if (targetRow < 0 || targetRow >= grid.length) return false;
  if (targetCol < 0 || targetCol >= grid[0].length) return false;
  const key = `${targetRow},${targetCol}`;
  if (occupiedKeys.has(key)) return false;
  const ch = grid[targetRow][targetCol];
  if (ch === TILE.WALL || ch === TILE.WATER || ch === TILE.EXIT || ch === TILE.LADDER) return false;
  if (ch === TILE.COLLAPSE && collapsedTiles.has(key)) return false;
  if (ch === TILE.SECRET_WALL && !revealedSecrets.has(key)) return false;
  return true;
}

// Raycast line-of-sight between two world points; blocked by walls or unrevealed secret walls.
export function hasLineOfSight(x1, y1, x2, y2, grid, revealedSecrets = new Set()) {
  const dist = Math.hypot(x2 - x1, y2 - y1);
  if (dist < 1) return true;
  const steps = Math.ceil(dist / 14);
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t;
    const r = Math.floor(py / TILE_SIZE);
    const c = Math.floor(px / TILE_SIZE);
    if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length) return false;
    const ch = grid[r][c];
    if (ch === TILE.WALL) return false;
    if (ch === TILE.SECRET_WALL && !revealedSecrets.has(`${r},${c}`)) return false;
  }
  return true;
}

// Deterministic enemy detection check accounting for stealth hiding spots and line-of-sight.
export function canEnemyDetectPlayer({
  enemyX,
  enemyY,
  playerX,
  playerY,
  visionRadius,
  playerInStealth,
  grid,
  revealedSecrets = new Set()
}) {
  const dist = Math.hypot(playerX - enemyX, playerY - enemyY);
  const effectiveRadius = playerInStealth ? Math.min(44, visionRadius * 0.25) : visionRadius;
  if (dist > effectiveRadius) return false;
  return hasLineOfSight(enemyX, enemyY, playerX, playerY, grid, revealedSecrets);
}

// Grid raycaster for rotatable mirror beams in 2D chambers
export function traceMirrorBeam(emitter, mirrors, target, grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const deltas = {
    N: { dr: -1, dc: 0 },
    E: { dr: 0, dc: 1 },
    S: { dr: 1, dc: 0 },
    W: { dr: 0, dc: -1 }
  };
  const reflectSlash = { N: 'E', E: 'N', S: 'W', W: 'S' };
  const reflectBackslash = { N: 'W', W: 'N', S: 'E', E: 'S' };

  const mirrorMap = new Map();
  for (const m of mirrors) {
    mirrorMap.set(`${m.row},${m.col}`, m);
  }

  let r = emitter.row;
  let c = emitter.col;
  let dir = emitter.dir;
  const points = [tileCenter(r, c)];
  const visited = new Set();
  let hitTarget = false;

  for (let step = 0; step < rows * cols * 4; step += 1) {
    const vKey = `${r},${c},${dir}`;
    if (visited.has(vKey)) break;
    visited.add(vKey);

    if (r === target.row && c === target.col) {
      hitTarget = true;
      break;
    }

    const mirror = mirrorMap.get(`${r},${c}`);
    if (mirror && step > 0) {
      dir = mirror.state === 'slash' ? reflectSlash[dir] : reflectBackslash[dir];
      points.push(tileCenter(r, c));
    }

    const d = deltas[dir];
    const nr = r + d.dr;
    const nc = c + d.dc;
    if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) break;
    if (grid[nr][nc] === TILE.WALL) {
      points.push({
        x: (c + 0.5 + d.dc * 0.45) * TILE_SIZE,
        y: (r + 0.5 + d.dr * 0.45) * TILE_SIZE
      });
      break;
    }
    r = nr;
    c = nc;
  }

  if (hitTarget) {
    points.push(tileCenter(target.row, target.col));
  } else {
    const last = tileCenter(r, c);
    const prev = points[points.length - 1];
    if (!prev || prev.x !== last.x || prev.y !== last.y) {
      points.push(last);
    }
  }

  return { points, hitTarget };
}

// ==================== TREASURE WORLD: BURIED CACHES & RELIC SONAR ====================

export function computeReachableTiles(level, respectClosedDoors = false) {
  const rows = level.grid.length;
  const cols = level.grid[0].length;
  const doorSet = new Set((level.doors || []).map((d) => `${d.row},${d.col}`));
  const visited = new Set();
  const queue = [[level.playerStart.row, level.playerStart.col]];
  visited.add(`${level.playerStart.row},${level.playerStart.col}`);
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1]
  ];

  while (queue.length > 0) {
    const [r, c] = queue.shift();
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      const ch = level.grid[nr][nc];
      const key = `${nr},${nc}`;

      if (ch === TILE.WATER) {
        const jr = nr + dr;
        const jc = nc + dc;
        if (jr >= 0 && jr < rows && jc >= 0 && jc < cols) {
          const jKey = `${jr},${jc}`;
          const jCh = level.grid[jr][jc];
          if (
            !visited.has(jKey) &&
            jCh !== TILE.WALL &&
            jCh !== TILE.WATER &&
            (!respectClosedDoors || !doorSet.has(jKey))
          ) {
            visited.add(jKey);
            queue.push([jr, jc]);
          }
        }
        continue;
      }

      if (ch === TILE.WALL) continue;
      if (respectClosedDoors && doorSet.has(key)) continue;
      if (!visited.has(key)) {
        visited.add(key);
        queue.push([nr, nc]);
      }
    }
  }
  return visited;
}

const BURIED_CACHE_CATALOG = {
  1: [
    { name: 'Mossy Doubloon Stash', kind: 'coins', coins: 3, detail: 'Buried Spanish-era expedition coins.' },
    { name: 'Jade Jaguar Idol', kind: 'artifact', coins: 4, detail: 'Carved emerald feline figurine unearthed beneath roots.' },
    { name: 'Surveyor’s Map Tube', kind: 'cartographer', coins: 3, detail: 'Sealed brass cylinder illuminating surrounding ruins.' }
  ],
  2: [
    { name: 'Sunken Electrum Pouch', kind: 'coins', coins: 4, detail: 'Desert-buried royal trade pouch.' },
    { name: 'Pharaoh’s Scarab Brooch', kind: 'artifact', coins: 5, detail: 'Gilded beetle relic concealed below sandstone tiles.' },
    { name: 'Oasis Cartographer Cache', kind: 'cartographer', coins: 3, detail: 'Charts nearby chambers through the sand haze.' }
  ],
  3: [
    { name: 'Shadow Mint Hoard', kind: 'coins', coins: 5, detail: 'Ancient dark-silver coins hidden beneath basalt.' },
    { name: 'Obsidian Signet Relic', kind: 'artifact', coins: 6, detail: 'Engraved guild heirloom dug from crypt ash.' },
    { name: 'Warden’s Sector Ledger', kind: 'cartographer', coins: 4, detail: 'Reveals hidden corridors across the fortress.' }
  ]
};

export function generateBuriedCachesForLevel(level) {
  if (Array.isArray(level.buriedCaches) && level.buriedCaches.length > 0) {
    return level.buriedCaches.map((bc, idx) => ({
      id: bc.id || `buried_${level.id}_${idx}`,
      ...bc
    }));
  }

  const reachable = computeReachableTiles(level, false);
  const occupied = new Set([`${level.playerStart.row},${level.playerStart.col}`]);
  const mark = (r, c) => occupied.add(`${r},${c}`);

  (level.keys || []).forEach((o) => mark(o.row, o.col));
  (level.doors || []).forEach((o) => mark(o.row, o.col));
  (level.chests || []).forEach((o) => mark(o.row, o.col));
  (level.relics || []).forEach((o) => mark(o.row, o.col));
  (level.switches || []).forEach((o) => mark(o.row, o.col));
  (level.pushBlocks || []).forEach((o) => mark(o.row, o.col));
  (level.pedestals || []).forEach((o) => mark(o.row, o.col));
  (level.plaques || []).forEach((o) => mark(o.row, o.col));
  (level.coins || []).forEach((o) => mark(o.row, o.col));
  (level.herbs || []).forEach((o) => mark(o.row, o.col));
  (level.traps || []).forEach((o) => mark(o.row, o.col));
  (level.fallingRocks || []).forEach((o) => mark(o.row, o.col));
  (level.enemies || []).forEach((e) => {
    mark(e.row, e.col);
    (e.waypoints || []).forEach((w) => mark(w.row, w.col));
  });
  if (level.mirrorPuzzle) {
    mark(level.mirrorPuzzle.emitter.row, level.mirrorPuzzle.emitter.col);
    mark(level.mirrorPuzzle.target.row, level.mirrorPuzzle.target.col);
    level.mirrorPuzzle.mirrors.forEach((m) => mark(m.row, m.col));
  }

  const candidates = [];
  for (const key of reachable) {
    if (occupied.has(key)) continue;
    const [r, c] = key.split(',').map(Number);
    if (level.grid[r][c] !== TILE.FLOOR) continue;
    const distFromStart = Math.abs(r - level.playerStart.row) + Math.abs(c - level.playerStart.col);
    if (distFromStart < 4) continue;
    const score = ((r * 73 + c * 139 + level.id * 41) % 997) + distFromStart * 3;
    candidates.push({ row: r, col: c, score });
  }

  candidates.sort((a, b) => b.score - a.score);

  const chosen = [];
  for (const minGap of [6, 4, 2]) {
    for (const cand of candidates) {
      if (chosen.length >= 3) break;
      const tooClose = chosen.some(
        (existing) => Math.abs(existing.row - cand.row) + Math.abs(existing.col - cand.col) < minGap
      );
      if (!tooClose && !chosen.some((ex) => ex.row === cand.row && ex.col === cand.col)) {
        chosen.push(cand);
      }
    }
    if (chosen.length >= 3) break;
  }

  const templates = BURIED_CACHE_CATALOG[level.mapId] || BURIED_CACHE_CATALOG[1];
  return chosen.map((pos, idx) => {
    const tpl = templates[idx % templates.length];
    return {
      id: `buried_${level.id}_${idx + 1}`,
      row: pos.row,
      col: pos.col,
      name: tpl.name,
      kind: tpl.kind,
      coins: tpl.coins,
      detail: tpl.detail
    };
  });
}

export function isEntityBuried(level, entity, kind) {
  if (typeof entity?.buried === 'boolean') return entity.buried;
  if (kind === 'relic') return true;
  if (kind === 'chest' && !entity?.isGrandChest) {
    return level.missionType === 'relic_hunt' || level.missionType === 'stealth_heist';
  }
  return false;
}

export function getBuriedSignal(playerX, playerY, buriedTargets, detectorRange = 225) {
  let nearest = null;
  let minDist = Infinity;

  for (const item of buriedTargets) {
    if (item.dug) continue;
    const d = Math.hypot(item.x - playerX, item.y - playerY);
    if (d < minDist) {
      minDist = d;
      nearest = item;
    }
  }

  if (!nearest || minDist > detectorRange) {
    return {
      strength: 0,
      bars: 0,
      label: 'Silent',
      nearest: null,
      distance: Infinity,
      angle: 0
    };
  }

  const angle = Math.atan2(nearest.y - playerY, nearest.x - playerX);
  if (minDist <= 54) {
    return {
      strength: 1,
      bars: 5,
      label: 'DIG HERE!',
      nearest,
      distance: minDist,
      angle
    };
  }

  const norm = Math.max(0.12, Math.min(0.95, 1 - (minDist - 54) / Math.max(1, detectorRange - 54)));
  let bars = 1;
  let label = 'Faint';
  if (norm >= 0.72) {
    bars = 4;
    label = 'Hot!';
  } else if (norm >= 0.46) {
    bars = 3;
    label = 'Warm';
  } else if (norm >= 0.25) {
    bars = 2;
    label = 'Ping';
  }

  return {
    strength: norm,
    bars,
    label,
    nearest,
    distance: minDist,
    angle
  };
}
