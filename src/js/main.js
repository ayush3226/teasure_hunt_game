// Main Vanilla JS controller for Treasure Hunt – The Lost Mystery (2D Top-Down Adventure)

import {
  MAPS,
  ACHIEVEMENTS_CATALOG,
  getDifficultyConfig,
  getLevelTimeLimit,
  isLevelUnlocked,
  isMapUnlocked,
  calculateLevelScore,
  mergeLevelCompletion,
  createInitialState
} from './engine.js';
import { getLevelById, getLevelsByMap } from './levels.js';
import { loadProgress, saveProgress, clearProgress, hasSavedProgress } from './storage.js';
import { soundEngine } from './audio.js';
import { createAdventureWorld } from './puzzles.js';

let gameState = loadProgress();
let activeScreen = 'title';
let backScreen = 'title';
let selectedMapId = 1;
let pendingDifficulty = gameState.difficulty || 'medium';

// Active level runtime state
let currentLevel = null;
let worldCtrl = null;
let timerInterval = null;
let timeLimit = 120;
let timeRemaining = 120;
let hintsRemaining = 2;
let hintsUsed = 0;
let isPaused = false;
let isLevelFinished = false;

const $ = (id) => document.getElementById(id);

const screens = {
  title: $('screen-title'),
  difficulty: $('screen-difficulty'),
  map: $('screen-map'),
  play: $('screen-play'),
  howto: $('screen-howto'),
  settings: $('screen-settings'),
  victory: $('screen-victory')
};

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function setBodyState(stateVal) {
  document.body.dataset.state = stateVal;
}

function showScreen(name) {
  if (activeScreen !== 'howto' && activeScreen !== 'settings') {
    backScreen = activeScreen;
  }
  activeScreen = name;

  Object.entries(screens).forEach(([key, node]) => {
    if (!node) return;
    if (key === name) {
      node.hidden = false;
      node.classList.add('is-active');
    } else {
      node.hidden = true;
      node.classList.remove('is-active');
    }
  });

  if (name !== 'play') {
    stopTimer();
    if (worldCtrl) {
      worldCtrl.cleanup();
      worldCtrl = null;
    }
  }

  if (name === 'title') setBodyState('title');
  else if (name === 'play') setBodyState(isPaused ? 'paused' : isLevelFinished ? 'gameover' : 'playing');
  else if (name === 'victory') setBodyState('gameover');
  else setBodyState('title');

  window.scrollTo(0, 0);
}

function syncAudioUi() {
  soundEngine.configure(gameState.settings);
  const on = gameState.settings.soundEnabled;
  const musicOn = gameState.settings.musicEnabled;

  const titleBtn = $('btn-title-sound');
  if (titleBtn) {
    titleBtn.textContent = `Sound: ${on ? 'On' : 'Off'}`;
    titleBtn.setAttribute('aria-pressed', String(on));
  }

  const hudSoundBtn = $('btn-hud-sound');
  if (hudSoundBtn) {
    hudSoundBtn.classList.toggle('is-muted', !on);
    hudSoundBtn.setAttribute('aria-pressed', String(on));
  }

  const soundWaves = $('icon-sound-waves');
  if (soundWaves) soundWaves.style.display = on ? 'block' : 'none';

  const setSound = $('setting-sound-toggle');
  if (setSound) {
    setSound.textContent = `Sound: ${on ? 'On' : 'Off'}`;
    setSound.setAttribute('aria-pressed', String(on));
  }

  const setMusic = $('setting-music-toggle');
  if (setMusic) {
    setMusic.textContent = `Music: ${musicOn ? 'On' : 'Off'}`;
    setMusic.setAttribute('aria-pressed', String(musicOn));
  }

  const sfxRange = $('setting-sfx-volume');
  if (sfxRange) sfxRange.value = String(Math.round((gameState.settings.sfxVolume ?? 0.75) * 100));

  const musRange = $('setting-music-volume');
  if (musRange) musRange.value = String(Math.round((gameState.settings.musicVolume ?? 0.35) * 100));
}

function renderTitleScreen() {
  const canContinue = hasSavedProgress(gameState);
  const contBtn = $('btn-continue-game');
  contBtn.disabled = !canContinue;

  const summary = $('title-saved-summary');
  if (canContinue) {
    const cleared = Object.keys(gameState.completedLevels || {}).length;
    const diffCfg = getDifficultyConfig(gameState.difficulty);
    summary.hidden = false;
    summary.textContent = `Saved Expedition: ${diffCfg.shortLabel} · ${cleared}/30 Chambers · Score ${gameState.totalScore} · Coins ${gameState.totalCoins || 0}`;
  } else {
    summary.hidden = true;
  }
  syncAudioUi();
}

function renderDifficultyScreen() {
  const cards = document.querySelectorAll('#difficulty-grid .difficulty-card');
  cards.forEach((card) => {
    const isSel = card.dataset.difficulty === pendingDifficulty;
    card.classList.toggle('is-selected', isSel);
    card.setAttribute('aria-checked', String(isSel));
  });
}

function renderInventoryList(container, items) {
  container.innerHTML = '';
  if (!items || items.length === 0) {
    const p = document.createElement('p');
    p.className = 'empty-note';
    p.textContent = 'No relics collected yet. Complete chambers to fill your satchel.';
    container.appendChild(p);
    return;
  }
  items.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'inventory-item';
    card.innerHTML = `
      <div class="inventory-item__top">
        <span class="inventory-item__name">${item.name}</span>
        <span class="inventory-item__cat">${item.category}</span>
      </div>
      <p class="inventory-item__desc">${item.description}</p>
    `;
    container.appendChild(card);
  });
}

function renderAtlasScreen() {
  const diffCfg = getDifficultyConfig(gameState.difficulty);
  const clearedCount = Object.keys(gameState.completedLevels || {}).length;

  $('atlas-diff-label').textContent = diffCfg.label;
  $('atlas-score').textContent = String(gameState.totalScore);
  $('atlas-coins').textContent = String(gameState.totalCoins || 0);
  $('atlas-cleared').textContent = `${clearedCount} / 30`;
  $('atlas-inv-count').textContent = `${gameState.inventory.length} / 30`;

  renderInventoryList($('atlas-inventory-list'), gameState.inventory);

  const tabsWrap = $('map-tabs');
  tabsWrap.innerHTML = '';
  MAPS.forEach((map) => {
    const unlocked = isMapUnlocked(gameState, map.id);
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = `map-tab${selectedMapId === map.id ? ' is-active' : ''}`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-selected', String(selectedMapId === map.id));
    tab.disabled = !unlocked;
    tab.innerHTML = `
      <span class="map-tab__title">${map.title}</span>
      <span class="map-tab__meta">${unlocked ? map.subtitle : 'Locked · Clear prior realm'}</span>
    `;
    tab.addEventListener('click', () => {
      if (!unlocked) return;
      soundEngine.playClick();
      selectedMapId = map.id;
      renderAtlasScreen();
    });
    tabsWrap.appendChild(tab);
  });

  const activeMap = MAPS.find((m) => m.id === selectedMapId) || MAPS[0];
  $('map-banner-img').src = activeMap.image;
  $('map-banner-img').alt = activeMap.title;
  $('map-banner-sub').textContent = activeMap.subtitle;
  $('map-banner-title').textContent = activeMap.title;
  $('map-banner-desc').textContent = activeMap.description;

  const grid = $('levels-grid');
  grid.innerHTML = '';
  const mapLevels = getLevelsByMap(activeMap.id);
  mapLevels.forEach((lvl) => {
    const unlocked = isLevelUnlocked(gameState, lvl.id);
    const record = gameState.completedLevels[lvl.id];
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `level-card${record ? ' is-completed' : ''}${!unlocked ? ' is-locked' : ''}`;
    card.disabled = !unlocked;

    let statusLabel = 'Locked';
    if (record) statusLabel = `Cleared · ${record.score} pts`;
    else if (unlocked) statusLabel = 'Enter Chamber';

    const missionLabels = {
      relic_hunt: 'Relic Hunt',
      map_pieces: 'Map Assembly',
      stealth_heist: 'Stealth Infiltration',
      sanctum_trial: 'Sanctum Trial',
      escape: 'Timed Escape'
    };
    const missionLabel = missionLabels[lvl.missionType] || lvl.unlockRule.type.replace(/_/g, ' ');

    card.innerHTML = `
      <div class="level-card__info">
        <span class="level-card__kicker">Chamber ${lvl.id} · ${missionLabel}</span>
        <span class="level-card__title">${lvl.title}</span>
      </div>
      <span class="level-card__status">${statusLabel}</span>
    `;
    card.addEventListener('click', () => {
      if (!unlocked) return;
      soundEngine.playClick();
      startLevel(lvl.id);
    });
    grid.appendChild(card);
  });
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function updateTimerAndHintsHud() {
  const timerEl = $('hud-timer');
  timerEl.textContent = formatTime(timeRemaining);
  timerEl.classList.toggle('is-warning', timeRemaining <= 25 && timeRemaining > 10);
  timerEl.classList.toggle('is-critical', timeRemaining <= 10);

  $('hud-score').textContent = String(gameState.totalScore);
  const maxHints = getDifficultyConfig(gameState.difficulty).maxHintsPerLevel;
  $('hud-hints').textContent = `${hintsRemaining} / ${maxHints}`;
  $('btn-hint-count').textContent = `(${hintsRemaining})`;
  $('btn-use-hint').disabled = hintsRemaining <= 0 || isLevelFinished;
}

function updateLiveWorldHud({
  health,
  maxHealth,
  stamina = 100,
  inStealth = false,
  alertActive = false,
  escapeActive = false,
  coins,
  keys,
  exitUnlocked,
  signal = { bars: 0, label: 'Silent' },
  cachesDug = 0,
  totalBuried = 3,
  sonarCooldown = 0
}) {
  $('hud-hp-text').textContent = `${health}/${maxHealth}`;
  const pct = Math.max(0, Math.min(100, (health / Math.max(1, maxHealth)) * 100));
  const fill = $('hud-hp-fill');
  fill.style.width = `${pct}%`;
  fill.classList.toggle('is-warning', pct <= 50 && pct > 25);
  fill.classList.toggle('is-critical', pct <= 25);

  const stPct = Math.max(0, Math.min(100, stamina));
  const stText = $('hud-stamina-text');
  const stFill = $('hud-stamina-fill');
  if (stText) stText.textContent = `${stPct}%`;
  if (stFill) stFill.style.width = `${stPct}%`;

  const cue = $('hud-status-cue');
  if (cue) {
    if (escapeActive) {
      cue.hidden = false;
      cue.className = 'hud-status-cue is-escape';
      cue.textContent = 'Collapse Escape!';
    } else if (alertActive) {
      cue.hidden = false;
      cue.className = 'hud-status-cue is-alert';
      cue.textContent = 'Detected!';
    } else if (inStealth) {
      cue.hidden = false;
      cue.className = 'hud-status-cue is-stealth';
      cue.textContent = 'Hidden';
    } else {
      cue.hidden = true;
    }
  }

  // Update Relic Sonar signal meter
  const barNodes = document.querySelectorAll('#detector-bars .signal-bar');
  barNodes.forEach((bar, idx) => {
    bar.classList.toggle('is-lit', idx < signal.bars && signal.bars < 5);
    bar.classList.toggle('is-hot', idx < signal.bars && signal.bars === 5);
  });
  const sigLbl = $('hud-signal-label');
  if (sigLbl) {
    sigLbl.textContent = signal.label;
    sigLbl.classList.toggle('is-warm', signal.bars >= 2 && signal.bars < 5);
    sigLbl.classList.toggle('is-hot', signal.bars === 5);
  }
  const dugEl = $('hud-caches-dug');
  if (dugEl) dugEl.textContent = `${cachesDug} / ${totalBuried}`;

  const scanBtn = $('btn-scan-sonar');
  if (scanBtn) {
    if (sonarCooldown > 0.05) {
      scanBtn.textContent = `Sonar ${sonarCooldown.toFixed(1)}s`;
      scanBtn.disabled = true;
    } else {
      scanBtn.textContent = 'Scan (F)';
      scanBtn.disabled = false;
    }
  }

  $('hud-coins').textContent = String((gameState.totalCoins || 0) + coins);
  $('hud-keys-held').textContent = keys.length ? keys.join(', ') : 'None';

  if (exitUnlocked && currentLevel) {
    $('play-objective').textContent = escapeActive
      ? 'ESCAPE NOW — Sprint and jump to the glowing green EXIT before collapse!'
      : 'Exit Gate UNSEALED — Reach the glowing green EXIT portal!';
  }
}

function startTimer() {
  stopTimer();
  timerInterval = setInterval(() => {
    if (isPaused || isLevelFinished || activeScreen !== 'play') return;
    timeRemaining -= 1;
    updateTimerAndHintsHud();
    if (timeRemaining <= 0) {
      timeRemaining = 0;
      updateTimerAndHintsHud();
      handleLevelFailure('Time expired before the chamber exit was reached.');
    }
  }, 1000);
}

function showMessage(message, kind = 'info') {
  const box = $('puzzle-feedback');
  box.hidden = false;
  box.className = `puzzle-feedback is-${kind}`;
  box.textContent = message;
}

function startLevel(levelId) {
  if (!isLevelUnlocked(gameState, levelId)) return;
  const level = getLevelById(levelId);
  if (!level) return;

  currentLevel = level;
  gameState.currentLevelId = levelId;
  gameState.hasStarted = true;
  saveProgress(gameState);

  const diffCfg = getDifficultyConfig(gameState.difficulty);
  timeLimit = getLevelTimeLimit(level.baseTime, gameState.difficulty);
  timeRemaining = timeLimit;
  hintsRemaining = diffCfg.maxHintsPerLevel;
  hintsUsed = 0;
  isPaused = false;
  isLevelFinished = false;

  $('modal-pause').hidden = true;
  $('modal-result').hidden = true;

  const mapObj = MAPS.find((m) => m.id === level.mapId) || MAPS[0];
  $('hud-map-name').textContent = `${mapObj.title} · ${diffCfg.shortLabel}`;
  $('hud-level-title').textContent = `Level ${level.id} · ${level.title}`;
  $('play-mission').textContent = level.mission;
  $('play-objective').textContent = level.objective;
  $('play-reward-name').textContent = `${level.reward.name} (${level.reward.category})`;

  const timerLbl = $('hud-timer-label');
  if (timerLbl) timerLbl.textContent = 'Timer';

  $('play-clues-list').innerHTML = '';
  $('play-clues-empty').hidden = false;
  $('play-discoveries-list').innerHTML = '';
  $('play-discoveries-empty').hidden = false;
  $('play-dug-badge').textContent = '0';
  $('play-inv-count').textContent = String(gameState.inventory.length);
  renderInventoryList($('play-inventory-list'), gameState.inventory);
  showMessage('Explore the fog, press F for Relic Sonar, follow the compass arc, and press E to excavate buried treasures.', 'info');

  if (worldCtrl) worldCtrl.cleanup();
  showScreen('play');

  const canvas = $('game-canvas');
  worldCtrl = createAdventureWorld(canvas, level, gameState.difficulty, {
    onHudUpdate: updateLiveWorldHud,
    onMessage: showMessage,
    onDiscovery: ({ title, subtitle }) => {
      const list = $('play-discoveries-list');
      const li = document.createElement('li');
      li.textContent = `${title.replace(/^UNEARTHED:\s*|^RELIC UNEARTHED:\s*/, '')} — ${subtitle}`;
      list.appendChild(li);
      $('play-discoveries-empty').hidden = true;
      $('play-dug-badge').textContent = String(list.children.length);
    },
    onEscapeStart: (escapeCfg) => {
      const escSec = Math.max(30, Math.round((escapeCfg?.duration || 45) * diffCfg.timeMultiplier));
      timeRemaining = escSec;
      const lbl = $('hud-timer-label');
      if (lbl) lbl.textContent = 'Escape';
      updateTimerAndHintsHud();
    },
    onComplete: ({ coinsCollected, cachesDug = 0, damageTaken }) => handleLevelWin(coinsCollected, cachesDug, damageTaken),
    onDefeat: () => handleLevelFailure('Your health reached zero from chamber hazards and sentinels.')
  });

  canvas.focus({ preventScroll: true });
  updateTimerAndHintsHud();
  startTimer();
  soundEngine.startMusic();
}

function handleRevealHint() {
  if (!currentLevel || isPaused || isLevelFinished || hintsRemaining <= 0) return;
  const availableHints = currentLevel.hints || [];
  const clueText = availableHints[hintsUsed] || availableHints[availableHints.length - 1] || 'Explore every wing and inspect cracked walls or plaques with E.';

  hintsRemaining -= 1;
  hintsUsed += 1;

  const li = document.createElement('li');
  li.textContent = clueText;
  $('play-clues-list').appendChild(li);
  $('play-clues-empty').hidden = true;

  soundEngine.playHint();
  showMessage(`Hint ${hintsUsed}: ${clueText}`, 'info');
  updateTimerAndHintsHud();
  $('game-canvas').focus({ preventScroll: true });
}

function handleLevelWin(coinsCollected, cachesDug, damageTaken) {
  if (isLevelFinished) return;
  isLevelFinished = true;
  stopTimer();
  if (worldCtrl) worldCtrl.setPaused(true);
  setBodyState('gameover');

  const timeTaken = Math.max(1, timeLimit - timeRemaining);
  const breakdown = calculateLevelScore({
    basePoints: currentLevel.basePoints,
    timeRemaining,
    timeLimit,
    hintsUsed,
    coinsCollected,
    cachesDug,
    damageTaken,
    difficulty: gameState.difficulty
  });

  gameState = mergeLevelCompletion(gameState, currentLevel, {
    score: breakdown.total,
    timeTaken,
    hintsUsed,
    coinsCollected,
    difficulty: gameState.difficulty
  });
  saveProgress(gameState);

  if (currentLevel.id === 30) {
    soundEngine.playVictoryFanfare();
    setTimeout(() => {
      renderVictoryScreen();
      showScreen('victory');
    }, 450);
    return;
  }

  soundEngine.playUnlock();
  openResultModal({
    success: true,
    message: `Chamber ${currentLevel.id} cleared!`,
    score: breakdown.total,
    noHintBonus: breakdown.noHintBonus,
    timeTaken,
    coinsCollected
  });
}

function handleLevelFailure(reason) {
  if (isLevelFinished) return;
  isLevelFinished = true;
  stopTimer();
  if (worldCtrl) worldCtrl.setPaused(true);
  setBodyState('gameover');
  soundEngine.playError();
  openResultModal({
    success: false,
    message: reason,
    score: 0,
    noHintBonus: 0,
    timeTaken: timeLimit - timeRemaining,
    coinsCollected: 0
  });
}

function openResultModal({ success, message, score, noHintBonus, timeTaken, coinsCollected }) {
  const modal = $('modal-result');
  $('result-kicker').textContent = success ? 'Chamber Cleared' : 'Expedition Defeated';
  $('result-title').textContent = success ? `Level ${currentLevel.id} Complete` : 'Chamber Failed';
  $('result-desc').textContent = message;

  const rewardBox = $('result-reward-box');
  if (success && currentLevel.reward) {
    rewardBox.hidden = false;
    $('result-reward-name').textContent = `${currentLevel.reward.name} (${currentLevel.reward.category})`;
    $('result-reward-desc').textContent = currentLevel.reward.description;
  } else {
    rewardBox.hidden = true;
  }

  $('result-score').textContent = String(score);
  $('result-time').textContent = formatTime(timeTaken);
  $('result-hints').textContent = `${coinsCollected} / ${hintsUsed}`;

  const bonusEl = $('result-bonus-note');
  if (success && noHintBonus > 0) {
    bonusEl.hidden = false;
    bonusEl.textContent = `Pure Exploration Bonus: +${noHintBonus} base points for solving without hints!`;
  } else {
    bonusEl.hidden = true;
  }

  const nextBtn = $('btn-result-next');
  nextBtn.hidden = !success || currentLevel.id >= 30;
  if (success && currentLevel.id % 10 === 0 && currentLevel.id < 30) {
    const nextMap = MAPS.find((m) => m.levelStart === currentLevel.id + 1);
    nextBtn.textContent = nextMap ? `Enter ${nextMap.title}` : 'Next Level';
  } else {
    nextBtn.textContent = 'Next Level';
  }

  modal.hidden = false;
}

function renderVictoryScreen() {
  $('victory-total-score').textContent = String(gameState.totalScore);
  $('victory-total-time').textContent = formatTime(gameState.totalTimeSeconds);
  $('victory-relic-count').textContent = `${gameState.inventory.length} / 30 · ${gameState.totalCoins || 0}c`;

  const earnedSet = new Set(gameState.achievements || []);
  const grid = $('victory-achievements-grid');
  grid.innerHTML = '';
  ACHIEVEMENTS_CATALOG.forEach((ach) => {
    const unlocked = earnedSet.has(ach.id);
    const card = document.createElement('div');
    card.className = `achievement-card${unlocked ? ' is-unlocked' : ''}`;
    card.innerHTML = `
      <h4 class="achievement-card__title">${unlocked ? '★ ' : ''}${ach.title}</h4>
      <p class="achievement-card__desc">${ach.description}</p>
    `;
    grid.appendChild(card);
  });
}

function pauseGame() {
  if (activeScreen !== 'play' || isLevelFinished || isPaused) return;
  isPaused = true;
  if (worldCtrl) worldCtrl.setPaused(true);
  setBodyState('paused');
  soundEngine.stopMusic();
  $('modal-pause').hidden = false;
}

function resumeGame() {
  if (!isPaused) return;
  isPaused = false;
  if (worldCtrl) worldCtrl.setPaused(false);
  setBodyState('playing');
  $('modal-pause').hidden = true;
  soundEngine.startMusic();
  $('game-canvas').focus({ preventScroll: true });
}

function toggleMasterSound() {
  gameState.settings.soundEnabled = !gameState.settings.soundEnabled;
  saveProgress(gameState);
  syncAudioUi();
  if (gameState.settings.soundEnabled && activeScreen === 'play' && !isPaused) {
    soundEngine.startMusic();
  }
}

function bindTouchControls() {
  document.querySelectorAll('.dpad-btn').forEach((btn) => {
    const [dx, dy] = (btn.dataset.dir || '0,0').split(',').map(Number);
    const startDir = (e) => {
      e.preventDefault();
      if (worldCtrl) worldCtrl.setVirtualDir(dx, dy);
    };
    const stopDir = () => {
      if (worldCtrl) worldCtrl.setVirtualDir(0, 0);
    };
    btn.addEventListener('pointerdown', startDir);
    btn.addEventListener('pointerup', stopDir);
    btn.addEventListener('pointerleave', stopDir);
    btn.addEventListener('pointercancel', stopDir);
  });

  $('btn-touch-interact').addEventListener('click', () => {
    if (worldCtrl) worldCtrl.triggerInteract();
  });

  const touchScanBtn = $('btn-touch-scan');
  if (touchScanBtn) {
    touchScanBtn.addEventListener('click', () => {
      if (worldCtrl) worldCtrl.triggerScan();
    });
  }

  $('btn-touch-jump').addEventListener('click', () => {
    if (worldCtrl) worldCtrl.triggerJump();
  });

  const sprintBtn = $('btn-touch-sprint');
  if (sprintBtn) {
    const startSprint = (e) => {
      e.preventDefault();
      if (worldCtrl) worldCtrl.setVirtualSprint(true);
    };
    const stopSprint = () => {
      if (worldCtrl) worldCtrl.setVirtualSprint(false);
    };
    sprintBtn.addEventListener('pointerdown', startSprint);
    sprintBtn.addEventListener('pointerup', stopSprint);
    sprintBtn.addEventListener('pointerleave', stopSprint);
    sprintBtn.addEventListener('pointercancel', stopSprint);
  }
}

function bindEvents() {
  $('btn-start-game').addEventListener('click', (e) => {
    e.currentTarget.blur();
    soundEngine.playClick();
    pendingDifficulty = gameState.difficulty || 'medium';
    renderDifficultyScreen();
    showScreen('difficulty');
  });

  $('btn-continue-game').addEventListener('click', () => {
    if (!hasSavedProgress(gameState)) return;
    soundEngine.playClick();
    const targetLvl = Math.min(30, gameState.currentLevelId || gameState.unlockedLevel || 1);
    const lvl = getLevelById(targetLvl);
    selectedMapId = lvl ? lvl.mapId : 1;
    renderAtlasScreen();
    showScreen('map');
  });

  $('btn-how-to-play').addEventListener('click', () => {
    soundEngine.playClick();
    showScreen('howto');
  });

  $('btn-settings').addEventListener('click', () => {
    soundEngine.playClick();
    syncAudioUi();
    showScreen('settings');
  });

  $('btn-title-sound').addEventListener('click', () => {
    toggleMasterSound();
    soundEngine.playClick();
  });

  $('btn-diff-back').addEventListener('click', () => {
    soundEngine.playClick();
    renderTitleScreen();
    showScreen('title');
  });

  document.querySelectorAll('#difficulty-grid .difficulty-card').forEach((card) => {
    card.addEventListener('click', () => {
      soundEngine.playClick();
      pendingDifficulty = card.dataset.difficulty;
      renderDifficultyScreen();
    });
  });

  $('btn-confirm-difficulty').addEventListener('click', () => {
    soundEngine.playClick();
    if (!hasSavedProgress(gameState)) {
      gameState = createInitialState(pendingDifficulty);
    } else {
      gameState.difficulty = pendingDifficulty;
    }
    gameState.hasStarted = true;
    saveProgress(gameState);

    const lvl = getLevelById(Math.min(30, gameState.unlockedLevel || 1));
    selectedMapId = lvl ? lvl.mapId : 1;
    renderAtlasScreen();
    showScreen('map');
  });

  $('btn-map-menu').addEventListener('click', () => {
    soundEngine.playClick();
    renderTitleScreen();
    showScreen('title');
  });
  $('btn-map-howto').addEventListener('click', () => {
    soundEngine.playClick();
    showScreen('howto');
  });
  $('btn-map-settings').addEventListener('click', () => {
    soundEngine.playClick();
    syncAudioUi();
    showScreen('settings');
  });

  $('btn-howto-back').addEventListener('click', () => {
    soundEngine.playClick();
    if (backScreen === 'map') renderAtlasScreen();
    else renderTitleScreen();
    showScreen(backScreen || 'title');
  });

  $('btn-settings-back').addEventListener('click', () => {
    soundEngine.playClick();
    if (backScreen === 'map') renderAtlasScreen();
    else renderTitleScreen();
    showScreen(backScreen || 'title');
  });

  $('setting-sound-toggle').addEventListener('click', () => {
    toggleMasterSound();
    soundEngine.playClick();
  });

  $('setting-music-toggle').addEventListener('click', () => {
    gameState.settings.musicEnabled = !gameState.settings.musicEnabled;
    saveProgress(gameState);
    syncAudioUi();
    soundEngine.playClick();
  });

  $('setting-sfx-volume').addEventListener('input', (e) => {
    gameState.settings.sfxVolume = Number(e.target.value) / 100;
    saveProgress(gameState);
    syncAudioUi();
  });

  $('setting-music-volume').addEventListener('input', (e) => {
    gameState.settings.musicVolume = Number(e.target.value) / 100;
    saveProgress(gameState);
    syncAudioUi();
  });

  $('btn-open-reset-confirm').addEventListener('click', () => {
    soundEngine.playClick();
    $('modal-confirm-reset').hidden = false;
  });

  $('btn-confirm-reset-cancel').addEventListener('click', () => {
    soundEngine.playClick();
    $('modal-confirm-reset').hidden = true;
  });

  $('btn-confirm-reset-yes').addEventListener('click', () => {
    soundEngine.playClick();
    gameState = clearProgress();
    selectedMapId = 1;
    pendingDifficulty = 'medium';
    $('modal-confirm-reset').hidden = true;
    renderTitleScreen();
    showScreen('title');
  });

  $('btn-play-atlas').addEventListener('click', () => {
    soundEngine.playClick();
    soundEngine.stopMusic();
    renderAtlasScreen();
    showScreen('map');
  });

  $('btn-hud-sound').addEventListener('click', (e) => {
    e.currentTarget.blur();
    toggleMasterSound();
  });

  $('btn-hud-restart').addEventListener('click', (e) => {
    e.currentTarget.blur();
    soundEngine.playClick();
    if (currentLevel) startLevel(currentLevel.id);
  });

  $('btn-hud-pause').addEventListener('click', (e) => {
    e.currentTarget.blur();
    soundEngine.playClick();
    pauseGame();
  });

  $('btn-use-hint').addEventListener('click', (e) => {
    e.currentTarget.blur();
    handleRevealHint();
  });

  const scanHudBtn = $('btn-scan-sonar');
  if (scanHudBtn) {
    scanHudBtn.addEventListener('click', (e) => {
      e.currentTarget.blur();
      if (worldCtrl) worldCtrl.triggerScan();
      $('game-canvas').focus({ preventScroll: true });
    });
  }

  $('btn-resume-game').addEventListener('click', () => {
    soundEngine.playClick();
    resumeGame();
  });
  $('btn-pause-restart').addEventListener('click', () => {
    soundEngine.playClick();
    if (currentLevel) startLevel(currentLevel.id);
  });
  $('btn-pause-atlas').addEventListener('click', () => {
    soundEngine.playClick();
    $('modal-pause').hidden = true;
    isPaused = false;
    renderAtlasScreen();
    showScreen('map');
  });
  $('btn-pause-menu').addEventListener('click', () => {
    soundEngine.playClick();
    $('modal-pause').hidden = true;
    isPaused = false;
    renderTitleScreen();
    showScreen('title');
  });

  $('btn-result-next').addEventListener('click', () => {
    soundEngine.playClick();
    $('modal-result').hidden = true;
    if (currentLevel && currentLevel.id < 30) {
      startLevel(currentLevel.id + 1);
    }
  });
  $('btn-result-retry').addEventListener('click', () => {
    soundEngine.playClick();
    $('modal-result').hidden = true;
    if (currentLevel) startLevel(currentLevel.id);
  });
  $('btn-result-atlas').addEventListener('click', () => {
    soundEngine.playClick();
    $('modal-result').hidden = true;
    const nextLvl = getLevelById(Math.min(30, gameState.unlockedLevel || 1));
    selectedMapId = nextLvl ? nextLvl.mapId : 1;
    renderAtlasScreen();
    showScreen('map');
  });

  $('btn-play-again').addEventListener('click', () => {
    soundEngine.playClick();
    gameState = clearProgress();
    selectedMapId = 1;
    pendingDifficulty = 'medium';
    renderDifficultyScreen();
    showScreen('difficulty');
  });

  $('btn-victory-atlas').addEventListener('click', () => {
    soundEngine.playClick();
    renderAtlasScreen();
    showScreen('map');
  });

  bindTouchControls();

  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA';

    if (activeScreen === 'title' && (e.key === 'Enter' || e.key === ' ') && !isTyping) {
      e.preventDefault();
      $('btn-start-game').click();
      return;
    }

    if (activeScreen === 'play') {
      if (e.key === 'Escape' || (e.key.toLowerCase() === 'p' && !isTyping)) {
        e.preventDefault();
        if (isPaused) resumeGame();
        else pauseGame();
      } else if (e.key.toLowerCase() === 'm' && !isTyping) {
        e.preventDefault();
        toggleMasterSound();
      } else if (e.key.toLowerCase() === 'r' && !isTyping && !isPaused) {
        e.preventDefault();
        if (currentLevel) startLevel(currentLevel.id);
      }
    }
  });

  // Expose lightweight read-only snapshot for automated tests without polluting UI
  window.__TREASURE_HUNT_STATE__ = () => ({
    screen: activeScreen,
    levelId: currentLevel ? currentLevel.id : null,
    difficulty: gameState.difficulty,
    world: worldCtrl ? worldCtrl.getSnapshot() : null
  });
}

function init() {
  bindEvents();
  renderTitleScreen();

  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') {
    startLevel(Math.min(30, gameState.unlockedLevel || 1));
  } else {
    showScreen('title');
  }
}

init();
