(function (global) {
  "use strict";

  const PROGRESS_VERSION = 1;

  function createEmptyProgress() {
    return { solvedStages: [], completed: false };
  }

  function toTotalStages(value) {
    const total = Number(value);
    return Number.isInteger(total) && total > 0 ? total : 0;
  }

  /**
   * Keeps only the contiguous prefix of solved stages, starting at stage 1.
   * This protects the game against corrupted or outdated stored data.
   */
  function sanitizeProgress(rawProgress, totalStages) {
    const total = toTotalStages(totalStages);
    const source =
      rawProgress && Array.isArray(rawProgress.solvedStages)
        ? rawProgress.solvedStages
        : [];

    const validStages = new Set();
    for (const value of source) {
      const stage = Number(value);
      if (Number.isInteger(stage) && stage >= 1 && stage <= total) {
        validStages.add(stage);
      }
    }

    const solvedStages = [];
    for (let stage = 1; stage <= total; stage += 1) {
      if (!validStages.has(stage)) {
        break;
      }
      solvedStages.push(stage);
    }

    return {
      solvedStages,
      completed: total > 0 && solvedStages.length === total
    };
  }

  function getNextStage(progress, totalStages) {
    const total = toTotalStages(totalStages);
    const clean = sanitizeProgress(progress, total);
    for (let stage = 1; stage <= total; stage += 1) {
      if (!clean.solvedStages.includes(stage)) {
        return stage;
      }
    }
    return null;
  }

  function recordSolved(progress, stage, totalStages) {
    const total = toTotalStages(totalStages);
    const clean = sanitizeProgress(progress, total);
    const nextStage = getNextStage(clean, total);

    if (nextStage === null || nextStage !== Number(stage)) {
      return clean;
    }

    const solvedStages = clean.solvedStages.concat(nextStage);
    return {
      solvedStages,
      completed: solvedStages.length === total
    };
  }

  function isStageSolved(progress, stage, totalStages) {
    return sanitizeProgress(progress, totalStages).solvedStages.includes(Number(stage));
  }

  function stageState(progress, stage, totalStages, playable) {
    const clean = sanitizeProgress(progress, totalStages);
    if (clean.solvedStages.includes(Number(stage))) {
      return "fired";
    }
    if (!playable) {
      return "locked";
    }
    return getNextStage(clean, totalStages) === Number(stage) ? "ready" : "locked";
  }

  /**
   * Normalizes free-text answers: case-insensitive, whitespace-tolerant,
   * punctuation-insensitive and tolerant of German umlauts / sharp s.
   */
  function normalizeText(value) {
    return String(value == null ? "" : value)
      .trim()
      .toLowerCase()
      .replace(/ä/g, "ae")
      .replace(/ö/g, "oe")
      .replace(/ü/g, "ue")
      .replace(/ß/g, "ss")
      .replace(/[.,!?;:'"„“”()\[\]{}\-\/]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function checkAnswer(stage, answer) {
    if (!stage) {
      return false;
    }

    if (stage.type === "mc") {
      if (answer === null || answer === undefined) {
        return false;
      }
      const raw = String(answer).trim();
      if (!raw) {
        return false;
      }
      const selectedIndex = Number(raw);
      return (
        Number.isInteger(selectedIndex) &&
        selectedIndex === Number(stage.correctIndex)
      );
    }

    if (stage.type === "text") {
      const given = normalizeText(answer);
      if (!given) {
        return false;
      }
      const accepted = [stage.answer]
        .concat(Array.isArray(stage.acceptedAnswers) ? stage.acceptedAnswers : [])
        .map(normalizeText)
        .filter(Boolean);
      return accepted.includes(given);
    }

    return false;
  }

  /**
   * Countdown gate. When disabled, every date is playable.
   * When enabled, only 31 December and 1 January (local device time) are playable.
   */
  function isPlayableDate(now, countdownEnabled) {
    if (!countdownEnabled) {
      return true;
    }
    const date = now instanceof Date ? now : new Date(now);
    if (Number.isNaN(date.getTime())) {
      return false;
    }
    const isNewYearsEve = date.getMonth() === 11 && date.getDate() === 31;
    const isNewYearsDay = date.getMonth() === 0 && date.getDate() === 1;
    return isNewYearsEve || isNewYearsDay;
  }

  function serializeProgress(progress) {
    return JSON.stringify({
      version: PROGRESS_VERSION,
      solvedStages: Array.isArray(progress && progress.solvedStages)
        ? progress.solvedStages
        : [],
      completed: Boolean(progress && progress.completed)
    });
  }

  function parseProgress(rawProgress, totalStages) {
    if (!rawProgress) {
      return createEmptyProgress();
    }

    if (Array.isArray(rawProgress)) {
      return sanitizeProgress({ solvedStages: rawProgress }, totalStages);
    }

    try {
      const parsed =
        typeof rawProgress === "string" ? JSON.parse(rawProgress) : rawProgress;
      if (Array.isArray(parsed)) {
        return sanitizeProgress({ solvedStages: parsed }, totalStages);
      }
      return sanitizeProgress(parsed, totalStages);
    } catch (error) {
      return createEmptyProgress();
    }
  }

  const api = {
    PROGRESS_VERSION,
    createEmptyProgress,
    sanitizeProgress,
    getNextStage,
    recordSolved,
    isStageSolved,
    stageState,
    normalizeText,
    checkAnswer,
    isPlayableDate,
    serializeProgress,
    parseProgress
  };

  global.SylvesterLogic = api;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
