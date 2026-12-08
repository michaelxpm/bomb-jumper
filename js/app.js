(function (root) {
  'use strict';

  const BA = (root.BombArcade = root.BombArcade || {});
  BA.games = BA.games || {};

  const GAME_ORDER = [
    'fuseline',
    'implodeExplode',
    'beatblast',
    'upblast',
    'handleWithBoom'
  ];

  const LOGICAL_W = 960;
  const LOGICAL_H = 540;
  const FIXED_DT = 1 / 60;

  // DOM References
  const hubView = document.getElementById('hub-view');
  const hubGrid = document.getElementById('hub-grid');
  const hubStatsEl = document.getElementById('hub-stats');
  const hubSoundBtn = document.getElementById('hub-sound-btn');

  const stageView = document.getElementById('stage-view');
  const backHubBtn = document.getElementById('back-hub-btn');
  const stageBadgeEl = document.getElementById('stage-badge');
  const stageTitleEl = document.getElementById('stage-title');
  const levelPillsEl = document.getElementById('level-pills');
  const hudPillsEl = document.getElementById('hud-pills');
  const controlsBtn = document.getElementById('controls-btn');
  const restartBtn = document.getElementById('restart-btn');
  const stageSoundBtn = document.getElementById('stage-sound-btn');
  const stageControlsBar = document.getElementById('stage-controls-bar');

  const canvasFrame = document.getElementById('canvas-frame');
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  // Modals
  const controlsModal = document.getElementById('controls-modal');
  const controlsModalTitle = document.getElementById('controls-modal-title');
  const controlsModalDesc = document.getElementById('controls-modal-desc');
  const controlsModalList = document.getElementById('controls-modal-list');
  const closeControlsBtn = document.getElementById('close-controls-btn');
  const resumePlayBtn = document.getElementById('resume-play-btn');

  const victoryModal = document.getElementById('victory-modal');
  const victoryStarsEl = document.getElementById('victory-stars');
  const victoryTitleEl = document.getElementById('victory-title');
  const victorySubEl = document.getElementById('victory-subtitle');
  const victoryStatsEl = document.getElementById('victory-stats');
  const victoryHubBtn = document.getElementById('victory-hub-btn');
  const victoryReplayBtn = document.getElementById('victory-replay-btn');
  const victoryNextBtn = document.getElementById('victory-next-btn');

  const gameoverModal = document.getElementById('gameover-modal');
  const gameoverTitleEl = document.getElementById('gameover-title');
  const gameoverSubEl = document.getElementById('gameover-subtitle');
  const gameoverStatsEl = document.getElementById('gameover-stats');
  const gameoverHubBtn = document.getElementById('gameover-hub-btn');
  const gameoverRetryBtn = document.getElementById('gameover-retry-btn');

  const passwordModal = document.getElementById('password-modal');
  const passwordModalTitle = document.getElementById('password-modal-title');
  const passwordModalDesc = document.getElementById('password-modal-desc');
  const passwordForm = document.getElementById('password-form');
  const passwordInput = document.getElementById('password-input');
  const passwordError = document.getElementById('password-error');
  const passwordCancelBtn = document.getElementById('password-cancel-btn');
  const passwordCloseBtn = document.getElementById('password-close-btn');

  // State
  let activeGameDef = null;
  let activeGame = null;
  let currentLevelIdx = 0;
  let modalOpen = null; // 'controls' | 'victory' | 'gameover' | 'password' | null
  let lastHudSignature = '';
  let previewEntries = [];
  let pendingPasswordCfg = null;

  // Input state owned centrally
  const keysDown = new Set();
  const pointer = {
    x: LOGICAL_W * 0.5,
    y: LOGICAL_H * 0.5,
    down: false,
    rightDown: false
  };

  function setupCanvasHiDPI() {
    const dpr = Math.min(2, root.devicePixelRatio || 1);
    const targetW = Math.round(LOGICAL_W * dpr);
    const targetH = Math.round(LOGICAL_H * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function updateSoundButtons() {
    const muted = BA.Audio.isMuted();
    if (hubSoundBtn) {
      hubSoundBtn.querySelector('.sound-icon').textContent = muted ? '🔇' : '🔊';
      hubSoundBtn.querySelector('.sound-label').textContent = muted ? 'Muted' : 'Sound On';
    }
    if (stageSoundBtn) {
      stageSoundBtn.textContent = muted ? '🔇' : '🔊';
    }
  }

  function toggleSound() {
    BA.Audio.unlock();
    BA.Audio.setMuted(!BA.Audio.isMuted());
    updateSoundButtons();
    if (!BA.Audio.isMuted()) BA.Audio.playUiClick();
  }

  function renderHubStats() {
    const stats = BA.Storage.getTotalStats();
    hubStatsEl.innerHTML = `
      <div class="stat-pill">Levels: <strong>${stats.totalClears}/${stats.totalLevels}</strong></div>
      <div class="stat-pill">Stars: <strong>★ ${stats.totalStars}/${stats.maxStars}</strong></div>
      <div class="stat-pill">Upblast Best: <strong>${stats.upblastBestAlt}m</strong></div>
    `;
  }

  function formatGameProgress(gameDef) {
    const prog = BA.Storage.getGameProgress(gameDef.id);
    if (gameDef.id === 'upblast') {
      const alt = prog.bestAltitude || 0;
      const score = prog.bestScore || 0;
      return alt > 0 ? `Best: ${alt}m · ${score} pts` : 'Endless Arcade Run';
    }
    const total = gameDef.levelNames ? gameDef.levelNames.length : 0;
    let cleared = 0;
    let stars = 0;
    const levels = prog.levels || {};
    for (let i = 0; i < total; i++) {
      const e = levels[String(i)];
      if (e && e.cleared) {
        cleared += 1;
        stars += e.stars || 0;
      }
    }
    return `Cleared ${cleared}/${total} · ★ ${stars}/${total * 3}`;
  }

  function buildHub() {
    hubGrid.innerHTML = '';
    previewEntries = [];

    GAME_ORDER.forEach((gid, index) => {
      const def = BA.games[gid];
      if (!def) return;

      const card = document.createElement('article');
      card.className = 'game-card';
      card.style.setProperty('--card-accent', def.accent || '#ff8c2b');
      card.style.setProperty('--card-glow', def.glow || 'rgba(255, 140, 43, 0.38)');

      const previewWrap = document.createElement('div');
      previewWrap.className = 'card-preview-wrap';

      const prevCanvas = document.createElement('canvas');
      prevCanvas.className = 'card-preview-canvas';
      const dpr = Math.min(2, root.devicePixelRatio || 1);
      prevCanvas.width = Math.round(360 * dpr);
      prevCanvas.height = Math.round(155 * dpr);
      const pCtx = prevCanvas.getContext('2d');
      pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const genreTag = document.createElement('span');
      genreTag.className = 'card-genre-tag';
      genreTag.textContent = def.genre;

      const numTag = document.createElement('span');
      numTag.className = 'card-number-tag';
      numTag.textContent = `0${index + 1}`;

      previewWrap.append(prevCanvas, genreTag, numTag);

      const body = document.createElement('div');
      body.className = 'card-body';

      const titleRow = document.createElement('div');
      titleRow.className = 'card-title-row';
      const h3 = document.createElement('h3');
      h3.className = 'card-title';
      h3.textContent = def.title;
      const sub = document.createElement('span');
      sub.className = 'card-subtitle';
      sub.textContent = def.subtitle;
      titleRow.append(h3, sub);

      const hook = document.createElement('p');
      hook.className = 'card-hook';
      hook.textContent = def.hook;

      const footer = document.createElement('div');
      footer.className = 'card-footer';
      const prog = document.createElement('span');
      prog.className = 'card-progress';
      prog.textContent = formatGameProgress(def);

      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'card-play-btn';
      playBtn.textContent = 'Play →';
      playBtn.addEventListener('click', () => {
        BA.Audio.unlock();
        BA.Audio.playUiClick();
        launchGame(gid);
      });

      footer.append(prog, playBtn);
      body.append(titleRow, hook, footer);
      card.append(previewWrap, body);
      hubGrid.appendChild(card);

      previewEntries.push({
        def,
        canvas: prevCanvas,
        ctx: pCtx,
        w: 360,
        h: 155
      });
    });

    renderHubStats();
  }

  function closeAllModals() {
    modalOpen = null;
    pendingPasswordCfg = null;
    controlsModal.classList.add('hidden');
    victoryModal.classList.add('hidden');
    gameoverModal.classList.add('hidden');
    if (passwordModal) passwordModal.classList.add('hidden');
  }

  function closePasswordModal() {
    if (passwordModal) passwordModal.classList.add('hidden');
    if (modalOpen === 'password') modalOpen = null;
    pendingPasswordCfg = null;
    if (activeGame && activeGame.resume) activeGame.resume();
  }

  function openControlsModal() {
    if (!activeGameDef) return;
    modalOpen = 'controls';
    if (activeGame && activeGame.pause) activeGame.pause();
    controlsModalTitle.textContent = `${activeGameDef.title} — Controls`;
    controlsModalDesc.textContent = activeGameDef.hook;
    controlsModalList.innerHTML = '';
    for (const c of activeGameDef.controls) {
      const row = document.createElement('div');
      row.className = 'control-row';
      const spanAction = document.createElement('span');
      spanAction.textContent = c.action;
      const spanKey = document.createElement('span');
      spanKey.className = 'keycap';
      spanKey.textContent = c.keys;
      row.append(spanAction, spanKey);
      controlsModalList.appendChild(row);
    }
    controlsModal.classList.remove('hidden');
  }

  function resumeFromControls() {
    controlsModal.classList.add('hidden');
    modalOpen = null;
    if (activeGame && activeGame.resume) activeGame.resume();
  }

  function renderLevelPills() {
    levelPillsEl.innerHTML = '';
    if (!activeGameDef || !activeGameDef.levelNames || activeGameDef.levelNames.length === 0) {
      return;
    }
    const prog = BA.Storage.getGameProgress(activeGameDef.id);
    const levels = prog.levels || {};

    activeGameDef.levelNames.forEach((name, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const entry = levels[String(idx)];
      const isActive = idx === currentLevelIdx;
      const isCleared = Boolean(entry && entry.cleared);
      btn.className = `lvl-pill${isActive ? ' active' : ''}${isCleared ? ' cleared' : ''}`;
      btn.title = `${idx + 1}. ${name}`;
      btn.textContent = isCleared && !isActive ? `${idx + 1}✓` : `${idx + 1}`;
      btn.addEventListener('click', () => {
        BA.Audio.unlock();
        BA.Audio.playUiClick();
        startGameLevel(idx);
      });
      levelPillsEl.appendChild(btn);
    });
  }

  function renderBottomControlsBar() {
    stageControlsBar.innerHTML = '';
    if (!activeGameDef) return;
    for (const c of activeGameDef.controls) {
      const item = document.createElement('div');
      item.className = 'ctrl-hint-item';
      const k = document.createElement('span');
      k.className = 'keycap';
      k.textContent = c.keys;
      const t = document.createElement('span');
      t.textContent = c.action;
      item.append(k, t);
      stageControlsBar.appendChild(item);
    }
  }

  function applyHudState(pills) {
    if (!Array.isArray(pills)) return;
    const sig = JSON.stringify(pills);
    if (sig === lastHudSignature) return;
    lastHudSignature = sig;
    hudPillsEl.innerHTML = '';
    for (const p of pills) {
      const el = document.createElement(p.onClick ? 'button' : 'span');
      if (p.onClick) {
        el.type = 'button';
        el.addEventListener('click', () => {
          BA.Audio.unlock();
          p.onClick();
        });
      }
      el.className = `hud-pill${p.tone ? ' ' + p.tone : ''}${p.onClick ? ' clickable' : ''}`;
      el.textContent = p.text;
      if (p.title) el.title = p.title;
      hudPillsEl.appendChild(el);
    }
  }

  function startGameLevel(idx) {
    if (!activeGame) return;
    currentLevelIdx = idx;
    closeAllModals();
    lastHudSignature = '';
    activeGame.startLevel(idx);
    renderLevelPills();
    if (activeGame.getHudState) {
      applyHudState(activeGame.getHudState());
    }
  }

  function createGameApi() {
    return {
      width: LOGICAL_W,
      height: LOGICAL_H,
      storage: BA.Storage,
      audio: BA.Audio,
      fx: BA.FX,
      physics: BA.Physics,
      isKeyDown(code) {
        return keysDown.has(code);
      },
      getPointer() {
        return {
          x: pointer.x,
          y: pointer.y,
          down: pointer.down,
          rightDown: pointer.rightDown
        };
      },
      setHud(pills) {
        applyHudState(pills);
      },
      completeLevel(info) {
        if (!activeGameDef) return;
        const lvl = typeof info.levelIdx === 'number' ? info.levelIdx : currentLevelIdx;
        const rating = info.rank || info.stars || 3;
        BA.Storage.saveLevelResult(activeGameDef.id, lvl, rating);
        renderLevelPills();
        BA.Audio.playWin();

        modalOpen = 'victory';
        if (info.rank) {
          victoryStarsEl.textContent = `RANK ${info.rank}`;
        } else {
          const s = Math.min(3, Math.max(1, info.stars || 3));
          victoryStarsEl.textContent = '★'.repeat(s) + '☆'.repeat(3 - s);
        }
        victoryTitleEl.textContent = info.title || 'Stage Cleared!';
        victorySubEl.textContent = info.subtitle || '';
        victoryStatsEl.innerHTML = '';
        if (Array.isArray(info.stats)) {
          for (const st of info.stats) {
            const pill = document.createElement('span');
            pill.className = 'stat-pill';
            pill.innerHTML = `${st.label}: <strong>${st.value}</strong>`;
            victoryStatsEl.appendChild(pill);
          }
        }
        const totalLevels = activeGameDef.levelNames ? activeGameDef.levelNames.length : 0;
        const hasNext = typeof info.hasNext === 'boolean' ? info.hasNext : lvl + 1 < totalLevels;
        victoryNextBtn.classList.toggle('hidden', !hasNext);
        victoryModal.classList.remove('hidden');
      },
      gameOver(info) {
        BA.Audio.playFail();
        modalOpen = 'gameover';
        gameoverTitleEl.textContent = info.title || 'Run Ended';
        gameoverSubEl.textContent = info.subtitle || '';
        gameoverStatsEl.innerHTML = '';
        if (Array.isArray(info.stats)) {
          for (const st of info.stats) {
            const pill = document.createElement('span');
            pill.className = 'stat-pill';
            pill.innerHTML = `${st.label}: <strong>${st.value}</strong>`;
            gameoverStatsEl.appendChild(pill);
          }
        }
        gameoverModal.classList.remove('hidden');
      },
      requestPassword(cfg) {
        if (!passwordModal) return;
        modalOpen = 'password';
        pendingPasswordCfg = cfg;
        if (activeGame && activeGame.pause) activeGame.pause();
        passwordModalTitle.textContent = (cfg && cfg.title) || 'Enter Password';
        passwordModalDesc.textContent = (cfg && cfg.description) || '';
        passwordInput.value = '';
        passwordError.classList.add('hidden');
        passwordModal.classList.remove('hidden');
        setTimeout(() => {
          passwordInput.focus();
        }, 20);
      }
    };
  }

  function launchGame(gameId) {
    const def = BA.games[gameId];
    if (!def) return;

    if (activeGame && activeGame.destroy) {
      activeGame.destroy();
    }
    activeGameDef = def;
    currentLevelIdx = 0;
    lastHudSignature = '';
    closeAllModals();
    keysDown.clear();
    pointer.down = false;
    pointer.rightDown = false;

    document.documentElement.style.setProperty('--accent', def.accent || '#ff8c2b');
    canvasFrame.style.borderColor = def.accent || 'rgba(255,255,255,0.22)';
    stageBadgeEl.textContent = def.badge || def.genre;
    stageBadgeEl.style.color = def.accent || '#ff8c2b';
    stageBadgeEl.style.borderColor = def.accent || 'rgba(255, 140, 43, 0.35)';
    stageTitleEl.textContent = def.title;

    hubView.classList.add('hidden');
    hubView.setAttribute('aria-hidden', 'true');
    stageView.classList.remove('hidden');
    stageView.setAttribute('aria-hidden', 'false');

    setupCanvasHiDPI();
    activeGame = def.create(createGameApi());
    renderBottomControlsBar();
    startGameLevel(0);
  }

  function returnToHub() {
    if (activeGame && activeGame.destroy) {
      activeGame.destroy();
    }
    activeGame = null;
    activeGameDef = null;
    closeAllModals();
    keysDown.clear();
    pointer.down = false;
    pointer.rightDown = false;

    stageView.classList.add('hidden');
    stageView.setAttribute('aria-hidden', 'true');
    hubView.classList.remove('hidden');
    hubView.setAttribute('aria-hidden', 'false');

    buildHub();
  }

  // Pointer mapping to exact 960x540 logical space
  function mapClientToCanvas(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / Math.max(1, rect.width)) * LOGICAL_W;
    const y = ((clientY - rect.top) / Math.max(1, rect.height)) * LOGICAL_H;
    return {
      x: BA.Physics.clamp(x, 0, LOGICAL_W),
      y: BA.Physics.clamp(y, 0, LOGICAL_H)
    };
  }

  // Centralized input listeners
  root.addEventListener('keydown', (e) => {
    if (!activeGame) return;

    const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
      if (e.code === 'Escape' && modalOpen === 'password') {
        closePasswordModal();
      }
      return;
    }

    const blockedCodes = ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
    if (blockedCodes.includes(e.code)) {
      e.preventDefault();
    }

    BA.Audio.unlock();

    if (e.code === 'KeyM') {
      toggleSound();
      return;
    }

    if (e.code === 'Escape') {
      if (modalOpen === 'controls') {
        resumeFromControls();
      } else if (modalOpen === 'password') {
        closePasswordModal();
      } else if (!modalOpen) {
        openControlsModal();
      }
      return;
    }

    if (e.code === 'KeyR' && !e.repeat) {
      if (modalOpen === 'victory' || modalOpen === 'gameover' || !modalOpen) {
        closeAllModals();
        activeGame.restart();
        return;
      }
    }

    if (e.code === 'Enter' && modalOpen === 'victory') {
      const totalLevels = activeGameDef && activeGameDef.levelNames ? activeGameDef.levelNames.length : 0;
      if (currentLevelIdx + 1 < totalLevels) {
        startGameLevel(currentLevelIdx + 1);
      }
      return;
    }

    if (modalOpen) return;

    if (!keysDown.has(e.code)) {
      keysDown.add(e.code);
      if (activeGame.onKeyDown) activeGame.onKeyDown(e.code, e);
    }
  });

  root.addEventListener('keyup', (e) => {
    keysDown.delete(e.code);
    if (activeGame && activeGame.onKeyUp) {
      activeGame.onKeyUp(e.code, e);
    }
  });

  root.addEventListener('blur', () => {
    keysDown.clear();
    pointer.down = false;
    pointer.rightDown = false;
  });

  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (!activeGame || modalOpen) return;
    BA.Audio.unlock();
    const pos = mapClientToCanvas(e.clientX, e.clientY);
    pointer.x = pos.x;
    pointer.y = pos.y;
    if (e.button === 2) pointer.rightDown = true;
    else pointer.down = true;
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    }
    if (activeGame.onPointerDown) {
      activeGame.onPointerDown(pos.x, pos.y, e.button, e);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const pos = mapClientToCanvas(e.clientX, e.clientY);
    pointer.x = pos.x;
    pointer.y = pos.y;
    if (activeGame && !modalOpen && activeGame.onPointerMove) {
      activeGame.onPointerMove(pos.x, pos.y, e);
    }
  });

  canvas.addEventListener('pointerup', (e) => {
    const pos = mapClientToCanvas(e.clientX, e.clientY);
    pointer.x = pos.x;
    pointer.y = pos.y;
    if (e.button === 2) pointer.rightDown = false;
    else pointer.down = false;
    if (activeGame && !modalOpen && activeGame.onPointerUp) {
      activeGame.onPointerUp(pos.x, pos.y, e.button, e);
    }
  });

  root.addEventListener('resize', () => {
    if (activeGame) setupCanvasHiDPI();
  });

  // Button bindings
  hubSoundBtn.addEventListener('click', toggleSound);
  stageSoundBtn.addEventListener('click', toggleSound);
  backHubBtn.addEventListener('click', () => {
    BA.Audio.playUiClick();
    returnToHub();
  });
  controlsBtn.addEventListener('click', () => {
    BA.Audio.playUiClick();
    if (modalOpen === 'controls') resumeFromControls();
    else openControlsModal();
  });
  closeControlsBtn.addEventListener('click', resumeFromControls);
  resumePlayBtn.addEventListener('click', resumeFromControls);
  restartBtn.addEventListener('click', () => {
    if (!activeGame) return;
    BA.Audio.unlock();
    BA.Audio.playUiClick();
    closeAllModals();
    activeGame.restart();
  });

  victoryHubBtn.addEventListener('click', () => {
    BA.Audio.playUiClick();
    returnToHub();
  });
  victoryReplayBtn.addEventListener('click', () => {
    if (!activeGame) return;
    BA.Audio.playUiClick();
    closeAllModals();
    activeGame.restart();
  });
  victoryNextBtn.addEventListener('click', () => {
    BA.Audio.playUiClick();
    startGameLevel(currentLevelIdx + 1);
  });

  gameoverHubBtn.addEventListener('click', () => {
    BA.Audio.playUiClick();
    returnToHub();
  });
  gameoverRetryBtn.addEventListener('click', () => {
    if (!activeGame) return;
    BA.Audio.playUiClick();
    closeAllModals();
    activeGame.restart();
  });

  if (passwordCancelBtn) {
    passwordCancelBtn.addEventListener('click', () => {
      BA.Audio.playUiClick();
      closePasswordModal();
    });
  }
  if (passwordCloseBtn) {
    passwordCloseBtn.addEventListener('click', () => {
      BA.Audio.playUiClick();
      closePasswordModal();
    });
  }
  if (passwordForm) {
    passwordForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!pendingPasswordCfg) return;
      const entered = (passwordInput.value || '').trim();
      const expected = String(pendingPasswordCfg.expected || '');
      if (entered === expected) {
        const cb = pendingPasswordCfg.onSuccess;
        BA.Audio.playUiClick();
        closePasswordModal();
        if (typeof cb === 'function') cb();
      } else {
        BA.Audio.playFail();
        passwordError.classList.remove('hidden');
        passwordInput.select();
        passwordInput.focus();
      }
    });
  }

  // Main Fixed-Timestep Loop + Hub Preview Loop
  let lastTime = performance.now();
  let accumulator = 0;

  function frame(now) {
    const rawDt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    const tSec = now / 1000;

    if (activeGame) {
      if (!modalOpen) {
        accumulator += rawDt;
        let substeps = 0;
        while (accumulator >= FIXED_DT && substeps < 5) {
          activeGame.update(FIXED_DT);
          accumulator -= FIXED_DT;
          substeps++;
        }
        if (activeGame.getHudState) {
          applyHudState(activeGame.getHudState());
        }
      } else {
        accumulator = 0;
      }

      setupCanvasHiDPI();
      ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
      activeGame.render(ctx);
    } else {
      // Animate hub preview cards smoothly
      for (const entry of previewEntries) {
        if (entry.def.renderPreview) {
          entry.ctx.clearRect(0, 0, entry.w, entry.h);
          entry.def.renderPreview(entry.ctx, entry.w, entry.h, tSec);
        }
      }
    }

    root.requestAnimationFrame(frame);
  }

  // Expose minimal debug/navigation hook
  BA.App = {
    launchGame,
    returnToHub,
    getActiveGameId() {
      return activeGameDef ? activeGameDef.id : null;
    },
    getRegisteredGames() {
      return Object.keys(BA.games);
    }
  };

  // Boot once DOM & scripts are loaded
  updateSoundButtons();
  buildHub();
  root.requestAnimationFrame(frame);
})(typeof window !== 'undefined' ? window : globalThis);
