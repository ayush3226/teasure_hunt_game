import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TILE,
  DIFFICULTY_CONFIG,
  MAPS,
  createInitialState,
  getLevelTimeLimit,
  isLevelUnlocked,
  isMapUnlocked,
  isMapCompleted,
  calculateLevelScore,
  mergeLevelCompletion,
  resolveCircleMovement,
  canPushBlockTo,
  hasLineOfSight,
  canEnemyDetectPlayer,
  traceMirrorBeam,
  tileCenter,
  computeReachableTiles,
  generateBuriedCachesForLevel,
  isEntityBuried,
  getBuriedSignal
} from './engine.js';
import { LEVELS, getLevelById } from './levels.js';

test('3 maps and 30 expanded multi-area adventure levels exist with valid tilemaps', () => {
  assert.equal(MAPS.length, 3);
  assert.equal(LEVELS.length, 30);

  for (const map of MAPS) {
    const mapLevels = LEVELS.filter((l) => l.mapId === map.id);
    assert.equal(mapLevels.length, 10, `Map ${map.id} must have 10 levels`);
  }

  for (const lvl of LEVELS) {
    assert.ok(Array.isArray(lvl.grid) && lvl.grid.length >= 14, `Level ${lvl.id} must have expanded height`);
    const width = lvl.grid[0].length;
    assert.ok(width >= 24, `Level ${lvl.id} must have expanded width >= 24`);
    let exitCount = 0;
    for (const row of lvl.grid) {
      assert.equal(row.length, width, `Level ${lvl.id} grid row length consistent`);
      for (const ch of row) {
        if (ch === TILE.EXIT) exitCount += 1;
      }
    }
    assert.equal(exitCount, 1, `Level ${lvl.id} must have exactly 1 exit tile X`);

    const spawnTile = lvl.grid[lvl.playerStart.row][lvl.playerStart.col];
    assert.equal(spawnTile, TILE.FLOOR, `Level ${lvl.id} playerStart must be on floor '.'`);

    const checkWalkable = (row: number, col: number, label: string) => {
      assert.ok(row >= 0 && row < lvl.grid.length && col >= 0 && col < width, `${label} in bounds`);
      const ch = lvl.grid[row][col];
      assert.notEqual(ch, TILE.WALL, `Level ${lvl.id} ${label} cannot be inside wall`);
      assert.notEqual(ch, TILE.WATER, `Level ${lvl.id} ${label} cannot be inside water`);
    };

    for (const k of lvl.keys || []) checkWalkable(k.row, k.col, `key ${k.id}`);
    for (const c of lvl.coins || []) checkWalkable(c.row, c.col, 'coin');
    for (const h of lvl.herbs || []) checkWalkable(h.row, h.col, 'herb');
    for (const r of lvl.relics || []) checkWalkable(r.row, r.col, `relic ${r.id}`);
    for (const ch of lvl.chests || []) checkWalkable(ch.row, ch.col, `chest ${ch.id}`);
    for (const sw of lvl.switches || []) checkWalkable(sw.row, sw.col, `switch ${sw.id}`);
    for (const b of lvl.pushBlocks || []) checkWalkable(b.row, b.col, `block ${b.id}`);
    for (const p of lvl.pedestals || []) checkWalkable(p.row, p.col, `pedestal ${p.id}`);
    for (const t of lvl.traps || []) checkWalkable(t.row, t.col, `trap ${t.type}`);
    for (const e of lvl.enemies || []) checkWalkable(e.row, e.col, `enemy ${e.type}`);
    if (lvl.mirrorPuzzle) {
      checkWalkable(lvl.mirrorPuzzle.emitter.row, lvl.mirrorPuzzle.emitter.col, 'emitter');
      checkWalkable(lvl.mirrorPuzzle.target.row, lvl.mirrorPuzzle.target.col, 'target');
      for (const m of lvl.mirrorPuzzle.mirrors) checkWalkable(m.row, m.col, `mirror ${m.id}`);
    }
    for (const d of lvl.doors || []) {
      const ch = lvl.grid[d.row][d.col];
      assert.notEqual(ch, TILE.WALL, `Level ${lvl.id} door ${d.id} must sit on doorway tile, not wall`);
    }
  }
});

test('difficulty modes meaningfully scale health, hints, vision, collapse delay, and timers', () => {
  assert.ok(DIFFICULTY_CONFIG.easy.maxHealth > DIFFICULTY_CONFIG.medium.maxHealth);
  assert.ok(DIFFICULTY_CONFIG.medium.maxHealth > DIFFICULTY_CONFIG.hard.maxHealth);

  assert.ok(DIFFICULTY_CONFIG.easy.maxHintsPerLevel > DIFFICULTY_CONFIG.medium.maxHintsPerLevel);
  assert.ok(DIFFICULTY_CONFIG.medium.maxHintsPerLevel > DIFFICULTY_CONFIG.hard.maxHintsPerLevel);

  assert.ok(DIFFICULTY_CONFIG.easy.enemySpeedMultiplier < DIFFICULTY_CONFIG.medium.enemySpeedMultiplier);
  assert.ok(DIFFICULTY_CONFIG.medium.enemySpeedMultiplier < DIFFICULTY_CONFIG.hard.enemySpeedMultiplier);

  assert.ok(DIFFICULTY_CONFIG.easy.enemyVisionMultiplier < DIFFICULTY_CONFIG.hard.enemyVisionMultiplier);
  assert.ok(DIFFICULTY_CONFIG.easy.collapseDelay > DIFFICULTY_CONFIG.hard.collapseDelay);
  assert.ok(DIFFICULTY_CONFIG.easy.sightRadiusTiles > DIFFICULTY_CONFIG.hard.sightRadiusTiles);
  assert.ok(DIFFICULTY_CONFIG.easy.detectorRange > DIFFICULTY_CONFIG.hard.detectorRange);
  assert.ok(DIFFICULTY_CONFIG.easy.sonarRevealDuration > DIFFICULTY_CONFIG.hard.sonarRevealDuration);
  assert.ok(DIFFICULTY_CONFIG.easy.sonarCooldown < DIFFICULTY_CONFIG.hard.sonarCooldown);

  assert.ok(getLevelTimeLimit(100, 'easy') > getLevelTimeLimit(100, 'medium'));
  assert.ok(getLevelTimeLimit(100, 'medium') > getLevelTimeLimit(100, 'hard'));
});

test('jump physics allows leaping 1-tile chasms & collapsed bridges while blocking walls', () => {
  const grid = [
    '#####',
    '#.~.#',
    '#.B.#',
    '#####'
  ];
  const center = tileCenter(1, 1);

  // Grounded cannot step into water '~'
  const blockedGround = resolveCircleMovement(center.x, center.y, 20, 0, 13, grid, new Set(), new Set(), {
    isJumping: false
  });
  assert.equal(blockedGround.x, center.x);

  // Airborne can leap across water '~'
  const airborne = resolveCircleMovement(center.x, center.y, 20, 0, 13, grid, new Set(), new Set(), {
    isJumping: true
  });
  assert.equal(airborne.x, center.x + 20);

  // Collapsed bridge blocks grounded movement, passes when jumping
  const bridgeCenter = tileCenter(2, 1);
  const collapsedSet = new Set(['2,2']);
  const blockedCollapse = resolveCircleMovement(bridgeCenter.x, bridgeCenter.y, 20, 0, 13, grid, new Set(), new Set(), {
    isJumping: false,
    collapsedTiles: collapsedSet
  });
  assert.equal(blockedCollapse.x, bridgeCenter.x);

  const jumpCollapse = resolveCircleMovement(bridgeCenter.x, bridgeCenter.y, 20, 0, 13, grid, new Set(), new Set(), {
    isJumping: true,
    collapsedTiles: collapsedSet
  });
  assert.equal(jumpCollapse.x, bridgeCenter.x + 20);
});

test('enemy line-of-sight and stealth alcoves hide player accurately', () => {
  const grid = [
    '#######',
    '#..#..#',
    '#.....#',
    '#######'
  ];
  const ePos = tileCenter(1, 1);
  const pBehindWall = tileCenter(1, 5);
  assert.equal(hasLineOfSight(ePos.x, ePos.y, pBehindWall.x, pBehindWall.y, grid), false);

  const eOpen = tileCenter(2, 1);
  const pOpen = tileCenter(2, 4); // 144px away
  assert.equal(
    canEnemyDetectPlayer({
      enemyX: eOpen.x,
      enemyY: eOpen.y,
      playerX: pOpen.x,
      playerY: pOpen.y,
      visionRadius: 190,
      playerInStealth: false,
      grid
    }),
    true
  );

  assert.equal(
    canEnemyDetectPlayer({
      enemyX: eOpen.x,
      enemyY: eOpen.y,
      playerX: pOpen.x,
      playerY: pOpen.y,
      visionRadius: 190,
      playerInStealth: true,
      grid
    }),
    false
  );
});

test('push-block collision prevents pushing into walls, ladders, or collapsed tiles', () => {
  const grid = [
    '######',
    '#.P.L#',
    '#..B.#',
    '######'
  ];
  assert.equal(canPushBlockTo(1, 2, grid, new Set(), new Set()), true);
  assert.equal(canPushBlockTo(0, 2, grid, new Set(), new Set()), false);
  assert.equal(canPushBlockTo(1, 4, grid, new Set(), new Set()), false);
  assert.equal(canPushBlockTo(2, 3, grid, new Set(), new Set(), new Set(['2,3'])), false);
});

test('all mirror levels (12, 20, 26, 30) start unsolved and solve cleanly when rotated', () => {
  const solutions: Record<number, Record<string, 'slash' | 'backslash'>> = {
    12: { m12_1: 'backslash', m12_2: 'slash', m12_3: 'slash', m12_4: 'backslash' },
    20: { m20_1: 'backslash', m20_2: 'slash', m20_3: 'backslash' },
    26: { f26_1: 'slash', f26_2: 'slash', f26_3: 'backslash', f26_4: 'backslash', f26_5: 'slash' },
    30: { m30_1: 'backslash', m30_2: 'slash' }
  };

  for (const id of [12, 20, 26, 30]) {
    const lvl = getLevelById(id)!;
    const mp = lvl.mirrorPuzzle!;
    const initMirrors = mp.mirrors.map((m) => ({ ...m, state: m.initial }));
    const initTrace = traceMirrorBeam(mp.emitter, initMirrors, mp.target, lvl.grid);
    assert.equal(initTrace.hitTarget, false, `Level ${id} mirrors must not start solved`);

    const solvedMirrors = mp.mirrors.map((m) => ({ ...m, state: solutions[id][m.id] }));
    const solvedTrace = traceMirrorBeam(mp.emitter, solvedMirrors, mp.target, lvl.grid);
    assert.equal(solvedTrace.hitTarget, true, `Level ${id} mirrors must hit receptor when aligned`);
  }
});

test('sequential unlocking, scoring, coins, and achievements update accurately', () => {
  let state = createInitialState('hard');
  assert.equal(isLevelUnlocked(state, 1), true);
  assert.equal(isLevelUnlocked(state, 2), false);
  assert.equal(isMapUnlocked(state, 2), false);

  for (let i = 1; i <= 10; i += 1) {
    const lvl = getLevelById(i)!;
    const sc = calculateLevelScore({
      basePoints: lvl.basePoints,
      timeRemaining: 50,
      timeLimit: 100,
      hintsUsed: 0,
      coinsCollected: 2,
      damageTaken: 0,
      difficulty: 'hard'
    });
    assert.ok(sc.noHintBonus > 0);
    state = mergeLevelCompletion(state, lvl, {
      score: sc.total,
      timeTaken: 35,
      hintsUsed: 0,
      coinsCollected: 2,
      difficulty: 'hard'
    });
  }

  assert.equal(isMapCompleted(state, 1), true);
  assert.equal(isMapUnlocked(state, 2), true);
  assert.equal(isLevelUnlocked(state, 11), true);
  assert.equal(state.totalCoins, 20);
  const achs = state.achievements as string[];
  assert.ok(achs.includes('jungle_cleared'));
  assert.ok(achs.includes('hard_champion'));
  assert.ok(achs.includes('no_hint_streak'));
});

test('all 30 expanded levels have reachable keys, herbs, objectives, chests, and exits via BFS (with 1-tile chasm jumps)', () => {
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1]
  ];

  for (const lvl of LEVELS) {
    const rows = lvl.grid.length;
    const cols = lvl.grid[0].length;
    const doorSet = new Set((lvl.doors || []).map((d) => `${d.row},${d.col}`));

    const bfs = (respectClosedDoors: boolean) => {
      const visited = new Set<string>();
      const queue: Array<[number, number]> = [[lvl.playerStart.row, lvl.playerStart.col]];
      visited.add(`${lvl.playerStart.row},${lvl.playerStart.col}`);
      while (queue.length > 0) {
        const [r, c] = queue.shift()!;
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
          const ch = lvl.grid[nr][nc];
          const key = `${nr},${nc}`;

          // 1-tile chasm jump check: leap from walkable tile over single WATER tile to walkable tile
          if (ch === TILE.WATER) {
            const jr = nr + dr;
            const jc = nc + dc;
            if (jr >= 0 && jr < rows && jc >= 0 && jc < cols) {
              const jKey = `${jr},${jc}`;
              const jCh = lvl.grid[jr][jc];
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
    };

    const preDoorReachable = bfs(true);
    for (const k of lvl.keys || []) {
      assert.ok(preDoorReachable.has(`${k.row},${k.col}`), `Level ${lvl.id} key ${k.id} must be reachable before locked doors`);
    }

    const fullReachable = bfs(false);
    for (const c of lvl.coins || []) assert.ok(fullReachable.has(`${c.row},${c.col}`), `Level ${lvl.id} coin (${c.row},${c.col}) unreachable`);
    for (const h of lvl.herbs || []) assert.ok(fullReachable.has(`${h.row},${h.col}`), `Level ${lvl.id} herb (${h.row},${h.col}) unreachable`);
    for (const r of lvl.relics || []) assert.ok(fullReachable.has(`${r.row},${r.col}`), `Level ${lvl.id} relic (${r.row},${r.col}) unreachable`);
    for (const ch of lvl.chests || []) assert.ok(fullReachable.has(`${ch.row},${ch.col}`), `Level ${lvl.id} chest ${ch.id} unreachable`);
    for (const sw of lvl.switches || []) assert.ok(fullReachable.has(`${sw.row},${sw.col}`), `Level ${lvl.id} switch ${sw.id} unreachable`);
    for (const p of lvl.pedestals || []) assert.ok(fullReachable.has(`${p.row},${p.col}`), `Level ${lvl.id} pedestal ${p.id} unreachable`);
    for (const pl of lvl.plaques || []) assert.ok(fullReachable.has(`${pl.row},${pl.col}`), `Level ${lvl.id} plaque unreachable`);
    for (const b of lvl.pushBlocks || []) assert.ok(fullReachable.has(`${b.row},${b.col}`), `Level ${lvl.id} block ${b.id} unreachable`);
    if (lvl.mirrorPuzzle) {
      for (const m of lvl.mirrorPuzzle.mirrors) {
        assert.ok(fullReachable.has(`${m.row},${m.col}`), `Level ${lvl.id} mirror ${m.id} unreachable`);
      }
    }

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (lvl.grid[r][c] === TILE.CRATE_PLATE) {
          assert.ok(fullReachable.has(`${r},${c}`), `Level ${lvl.id} plate (${r},${c}) unreachable`);
        }
        if (lvl.grid[r][c] === TILE.EXIT) {
          assert.ok(fullReachable.has(`${r},${c}`), `Level ${lvl.id} exit (${r},${c}) unreachable`);
        }
      }
    }
  }
});

test('scoring rewards coins and penalizes damage taken cleanly', () => {
  const cleanRun = calculateLevelScore({
    basePoints: 300,
    timeRemaining: 60,
    timeLimit: 120,
    hintsUsed: 0,
    coinsCollected: 4,
    damageTaken: 0,
    difficulty: 'medium'
  });
  const damagedRun = calculateLevelScore({
    basePoints: 300,
    timeRemaining: 60,
    timeLimit: 120,
    hintsUsed: 0,
    coinsCollected: 0,
    damageTaken: 40,
    difficulty: 'medium'
  });
  assert.equal(cleanRun.coinBonus, 160);
  assert.equal(damagedRun.damagePenalty, 80);
  assert.ok(cleanRun.total > damagedRun.total);

  const dugRun = calculateLevelScore({
    basePoints: 300,
    timeRemaining: 60,
    timeLimit: 120,
    hintsUsed: 0,
    coinsCollected: 4,
    cachesDug: 3,
    damageTaken: 0,
    difficulty: 'medium'
  });
  assert.equal(dugRun.cacheBonus, 195);
  assert.equal(dugRun.total, cleanRun.total + 195);
});

test('all 30 levels generate 3 deterministic, reachable, non-overlapping buried caches', () => {
  for (const lvl of LEVELS) {
    const cachesA = generateBuriedCachesForLevel(lvl);
    const cachesB = generateBuriedCachesForLevel(lvl);
    assert.equal(cachesA.length, 3, `Level ${lvl.id} must have 3 buried caches`);
    assert.deepEqual(cachesA, cachesB, `Level ${lvl.id} buried cache placement must be deterministic`);

    const reachable = computeReachableTiles(lvl, false);
    const seenCoords = new Set<string>();
    const blockedCoords = new Set<string>([`${lvl.playerStart.row},${lvl.playerStart.col}`]);
    for (const k of lvl.keys || []) blockedCoords.add(`${k.row},${k.col}`);
    for (const ch of lvl.chests || []) blockedCoords.add(`${ch.row},${ch.col}`);
    for (const r of lvl.relics || []) blockedCoords.add(`${r.row},${r.col}`);
    for (const d of lvl.doors || []) blockedCoords.add(`${d.row},${d.col}`);

    for (const bc of cachesA) {
      const coordKey = `${bc.row},${bc.col}`;
      assert.ok(reachable.has(coordKey), `Level ${lvl.id} buried cache (${coordKey}) must be reachable`);
      assert.equal(lvl.grid[bc.row][bc.col], TILE.FLOOR, `Level ${lvl.id} buried cache must be on floor`);
      assert.equal(blockedCoords.has(coordKey), false, `Level ${lvl.id} buried cache must not overlap key entities`);
      assert.equal(seenCoords.has(coordKey), false, `Level ${lvl.id} buried cache coordinates must be unique`);
      seenCoords.add(coordKey);
    }
  }
});

test('isEntityBuried hides relics and stealth/relic-hunt side chests appropriately', () => {
  assert.equal(isEntityBuried({ missionType: 'key_exit' }, {}, 'relic'), true);
  assert.equal(isEntityBuried({ missionType: 'relic_hunt' }, { isGrandChest: false }, 'chest'), true);
  assert.equal(isEntityBuried({ missionType: 'stealth_heist' }, { isGrandChest: false }, 'chest'), true);
  assert.equal(isEntityBuried({ missionType: 'relic_hunt' }, { isGrandChest: true }, 'chest'), false);
  assert.equal(isEntityBuried({ missionType: 'key_exit' }, { isGrandChest: false }, 'chest'), false);
  assert.equal(isEntityBuried({ missionType: 'key_exit' }, { buried: true }, 'chest'), true);
  assert.equal(isEntityBuried({ missionType: 'relic_hunt' }, { buried: false }, 'relic'), false);
});

test('getBuriedSignal scales proximity bars, labels, bearing angle, and skips dug targets', () => {
  const targets = [
    { x: 100, y: 100, dug: true },
    { x: 300, y: 100, dug: false }
  ];

  const silent = getBuriedSignal(0, 100, targets, 225);
  assert.equal(silent.bars, 0);
  assert.equal(silent.label, 'Silent');
  assert.equal(silent.nearest, null);

  const faint = getBuriedSignal(90, 100, targets, 225); // dist 210
  assert.equal(faint.bars, 1);
  assert.equal(faint.label, 'Faint');
  assert.ok(Math.abs(faint.angle) < 0.01);

  const warm = getBuriedSignal(190, 100, targets, 225); // dist 110
  assert.equal(warm.bars, 3);
  assert.equal(warm.label, 'Warm');

  const hot = getBuriedSignal(230, 100, targets, 225); // dist 70
  assert.equal(hot.bars, 4);
  assert.equal(hot.label, 'Hot!');

  const dig = getBuriedSignal(260, 100, targets, 225); // dist 40 <= 54
  assert.equal(dig.bars, 5);
  assert.equal(dig.label, 'DIG HERE!');
  assert.equal(dig.strength, 1);
});

