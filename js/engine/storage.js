(function (root) {
  'use strict';

  const STORAGE_KEY = 'bomb_jumper_arcade_v1';

  const DEFAULT_STATE = {
    muted: false,
    games: {
      fuseline: { levels: {} },
      implodeExplode: { levels: {} },
      beatblast: { levels: {} },
      upblast: { bestAltitude: 0, bestScore: 0, runs: 0 },
      handleWithBoom: { levels: {} }
    }
  };

  function cloneDefault() {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  function loadState() {
    try {
      const raw = root.localStorage ? root.localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return cloneDefault();
      const parsed = JSON.parse(raw);
      const base = cloneDefault();
      if (typeof parsed.muted === 'boolean') base.muted = parsed.muted;
      if (parsed.games && typeof parsed.games === 'object') {
        for (const key of Object.keys(base.games)) {
          if (parsed.games[key] && typeof parsed.games[key] === 'object') {
            base.games[key] = Object.assign({}, base.games[key], parsed.games[key]);
          }
        }
      }
      return base;
    } catch (_) {
      return cloneDefault();
    }
  }

  let cache = loadState();

  function saveState() {
    try {
      if (root.localStorage) {
        root.localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
      }
    } catch (_) {
      // Ignore storage quota or restricted file:// localStorage errors gracefully
    }
  }

  const RANK_ORDER = { B: 1, A: 2, S: 3 };

  const Storage = {
    getState() {
      return cache;
    },

    isMuted() {
      return Boolean(cache.muted);
    },

    setMuted(muted) {
      cache.muted = Boolean(muted);
      saveState();
    },

    getGameProgress(gameId) {
      return cache.games[gameId] || {};
    },

    saveLevelResult(gameId, levelIdx, rating) {
      if (!cache.games[gameId]) {
        cache.games[gameId] = { levels: {} };
      }
      if (!cache.games[gameId].levels) {
        cache.games[gameId].levels = {};
      }
      const key = String(levelIdx);
      const prev = cache.games[gameId].levels[key] || { cleared: false, stars: 0, rank: null };
      let stars = prev.stars || 0;
      let rank = prev.rank || null;

      if (typeof rating === 'number') {
        stars = Math.max(stars, Math.min(3, Math.max(1, Math.round(rating))));
      } else if (typeof rating === 'string' && RANK_ORDER[rating]) {
        const prevScore = RANK_ORDER[rank] || 0;
        if (RANK_ORDER[rating] >= prevScore) {
          rank = rating;
        }
        stars = Math.max(stars, RANK_ORDER[rating]);
      }

      cache.games[gameId].levels[key] = {
        cleared: true,
        stars,
        rank
      };
      saveState();
      return cache.games[gameId].levels[key];
    },

    saveUpblastRecord(altitude, score) {
      const g = cache.games.upblast || { bestAltitude: 0, bestScore: 0, runs: 0 };
      g.runs = (g.runs || 0) + 1;
      const isNewBestAlt = altitude > (g.bestAltitude || 0);
      if (isNewBestAlt) g.bestAltitude = Math.round(altitude);
      if (score > (g.bestScore || 0)) g.bestScore = Math.round(score);
      cache.games.upblast = g;
      saveState();
      return { record: g, isNewBestAlt };
    },

    getTotalStats() {
      const fallbackCounts = {
        fuseline: 10,
        implodeExplode: 6,
        beatblast: 5,
        handleWithBoom: 6
      };
      const gamesReg = (root.BombArcade && root.BombArcade.games) || {};
      const levelCounts = {};
      for (const [gid, fallback] of Object.entries(fallbackCounts)) {
        const def = gamesReg[gid];
        levelCounts[gid] =
          def && Array.isArray(def.levelNames) && def.levelNames.length > 0
            ? def.levelNames.length
            : fallback;
      }
      let totalClears = 0;
      let totalLevels = 0;
      let totalStars = 0;
      let maxStars = 0;

      for (const [gid, count] of Object.entries(levelCounts)) {
        totalLevels += count;
        maxStars += count * 3;
        const levels = (cache.games[gid] && cache.games[gid].levels) || {};
        for (let i = 0; i < count; i++) {
          const entry = levels[String(i)];
          if (entry && entry.cleared) {
            totalClears += 1;
            totalStars += entry.stars || 0;
          }
        }
      }

      const up = cache.games.upblast || { bestAltitude: 0, bestScore: 0 };
      return {
        totalClears,
        totalLevels,
        totalStars,
        maxStars,
        upblastBestAlt: up.bestAltitude || 0,
        upblastBestScore: up.bestScore || 0
      };
    }
  };

  root.BombArcade = root.BombArcade || {};
  root.BombArcade.Storage = Storage;
})(typeof window !== 'undefined' ? window : globalThis);
