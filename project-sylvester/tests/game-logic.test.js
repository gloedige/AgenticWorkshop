const test = require("node:test");
const assert = require("node:assert/strict");

const logic = require("../js/game-logic.js");

const TOTAL = 12;

test("createEmptyProgress returns a clean progress object", () => {
  assert.deepEqual(logic.createEmptyProgress(), {
    solvedStages: [],
    completed: false
  });
});

test("sanitizeProgress keeps only the contiguous prefix", () => {
  assert.deepEqual(logic.sanitizeProgress(null, TOTAL), {
    solvedStages: [],
    completed: false
  });
  assert.deepEqual(logic.sanitizeProgress({ solvedStages: [1, 2, 3] }, TOTAL), {
    solvedStages: [1, 2, 3],
    completed: false
  });
  assert.deepEqual(logic.sanitizeProgress({ solvedStages: [2, 3] }, TOTAL), {
    solvedStages: [],
    completed: false
  });
  assert.deepEqual(logic.sanitizeProgress({ solvedStages: [1, 3] }, TOTAL), {
    solvedStages: [1],
    completed: false
  });
  assert.deepEqual(logic.sanitizeProgress({ solvedStages: [1, 1, 2] }, TOTAL), {
    solvedStages: [1, 2],
    completed: false
  });
  assert.deepEqual(
    logic.sanitizeProgress({ solvedStages: [1, 2, 99] }, TOTAL),
    {
      solvedStages: [1, 2],
      completed: false
    }
  );
});

test("sanitizeProgress marks a fully solved battery as completed", () => {
  const allStages = Array.from({ length: TOTAL }, (_, index) => index + 1);
  assert.deepEqual(logic.sanitizeProgress({ solvedStages: allStages }, TOTAL), {
    solvedStages: allStages,
    completed: true
  });
});

test("getNextStage returns the first unsolved stage", () => {
  assert.equal(logic.getNextStage(logic.createEmptyProgress(), TOTAL), 1);
  assert.equal(logic.getNextStage({ solvedStages: [1] }, TOTAL), 2);
  assert.equal(
    logic.getNextStage({ solvedStages: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }, TOTAL),
    12
  );
  assert.equal(
    logic.getNextStage(
      { solvedStages: Array.from({ length: TOTAL }, (_, index) => index + 1) },
      TOTAL
    ),
    null
  );
});

test("recordSolved only advances through the next stage", () => {
  const empty = logic.createEmptyProgress();

  assert.deepEqual(logic.recordSolved(empty, 2, TOTAL), {
    solvedStages: [],
    completed: false
  });
  assert.deepEqual(logic.recordSolved(empty, 1, TOTAL), {
    solvedStages: [1],
    completed: false
  });
  assert.deepEqual(logic.recordSolved({ solvedStages: [1] }, 3, TOTAL), {
    solvedStages: [1],
    completed: false
  });
  assert.deepEqual(logic.recordSolved({ solvedStages: [1] }, 2, TOTAL), {
    solvedStages: [1, 2],
    completed: false
  });
});

test("solving all stages in order completes the battery", () => {
  let progress = logic.createEmptyProgress();

  for (let stage = 1; stage <= TOTAL; stage += 1) {
    progress = logic.recordSolved(progress, stage, TOTAL);
  }

  assert.deepEqual(progress, {
    solvedStages: Array.from({ length: TOTAL }, (_, index) => index + 1),
    completed: true
  });
  assert.equal(logic.getNextStage(progress, TOTAL), null);
});

test("stageState reflects locked, ready and fired states", () => {
  const empty = logic.createEmptyProgress();

  assert.equal(logic.stageState(empty, 1, TOTAL, true), "ready");
  assert.equal(logic.stageState(empty, 2, TOTAL, true), "locked");
  assert.equal(logic.stageState(empty, 1, TOTAL, false), "locked");
  assert.equal(logic.stageState({ solvedStages: [1] }, 1, TOTAL, true), "fired");
  assert.equal(logic.stageState({ solvedStages: [1] }, 2, TOTAL, true), "ready");
});

test("normalizeText is tolerant of case, whitespace, punctuation and umlauts", () => {
  assert.equal(logic.normalizeText("  BleiGießen "), "bleigiessen");
  assert.equal(logic.normalizeText("Gute   Vorsätze!"), "gute vorsaetze");
  assert.equal(logic.normalizeText("Fußball"), "fussball");
  assert.equal(logic.normalizeText("First-Footing"), "first footing");
  assert.equal(logic.normalizeText("Sekt, bitte!"), "sekt bitte");
  assert.equal(logic.normalizeText("   "), "");
  assert.equal(logic.normalizeText(null), "");
});

test("checkAnswer validates multiple-choice answers", () => {
  const stage = { type: "mc", correctIndex: 2 };

  assert.equal(logic.checkAnswer(stage, "2"), true);
  assert.equal(logic.checkAnswer(stage, 2), true);
  assert.equal(logic.checkAnswer(stage, "0"), false);
  assert.equal(logic.checkAnswer(stage, undefined), false);
  assert.equal(logic.checkAnswer(stage, null), false);
  assert.equal(logic.checkAnswer(stage, ""), false);
  assert.equal(logic.checkAnswer(stage, "abc"), false);
  assert.equal(logic.checkAnswer(null, "2"), false);
});

test("checkAnswer validates text answers against accepted variants", () => {
  const stage = {
    type: "text",
    answer: "Bleigießen",
    acceptedAnswers: ["Bleigiessen"]
  };

  assert.equal(logic.checkAnswer(stage, "bleigießen"), true);
  assert.equal(logic.checkAnswer(stage, "  Bleigiessen "), true);
  assert.equal(logic.checkAnswer(stage, "Bleiguss"), false);
  assert.equal(logic.checkAnswer(stage, ""), false);
});

test("stage 10 accepts both Silvester and Sylvester spellings", () => {
  const stage = {
    type: "text",
    answer: "Silvester",
    acceptedAnswers: ["Sylvester", "Silvesterabend"]
  };

  assert.equal(logic.checkAnswer(stage, "Silvester"), true);
  assert.equal(logic.checkAnswer(stage, "Sylvester"), true);
  assert.equal(logic.checkAnswer(stage, "silvesterabend"), true);
});

test("isPlayableDate ignores the calendar when countdown is disabled", () => {
  assert.equal(
    logic.isPlayableDate(new Date(2026, 5, 15, 12, 0, 0), false),
    true
  );
});

test("isPlayableDate only allows 31 December and 1 January when enabled", () => {
  assert.equal(
    logic.isPlayableDate(new Date(2026, 11, 31, 0, 0, 0), true),
    true
  );
  assert.equal(
    logic.isPlayableDate(new Date(2026, 11, 31, 23, 59, 59), true),
    true
  );
  assert.equal(logic.isPlayableDate(new Date(2027, 0, 1, 0, 0, 0), true), true);
  assert.equal(
    logic.isPlayableDate(new Date(2027, 0, 1, 23, 59, 59), true),
    true
  );
  assert.equal(logic.isPlayableDate(new Date(2027, 0, 2, 0, 0, 0), true), false);
  assert.equal(
    logic.isPlayableDate(new Date(2026, 11, 30, 23, 59, 59), true),
    false
  );
  assert.equal(logic.isPlayableDate(new Date(2026, 5, 15, 12, 0, 0), true), false);
});

test("isPlayableDate rejects invalid dates when countdown is enabled", () => {
  assert.equal(logic.isPlayableDate(new Date("nope"), true), false);
});

test("serializeProgress and parseProgress round-trip safely", () => {
  const progress = { solvedStages: [1, 2, 3], completed: false };
  const serialized = logic.serializeProgress(progress);

  assert.equal(JSON.parse(serialized).version, logic.PROGRESS_VERSION);
  assert.deepEqual(logic.parseProgress(serialized, TOTAL), progress);
  assert.deepEqual(logic.parseProgress("not-json", TOTAL), {
    solvedStages: [],
    completed: false
  });
  assert.deepEqual(logic.parseProgress(null, TOTAL), {
    solvedStages: [],
    completed: false
  });
});

test("parseProgress accepts raw arrays and sanitizes gaps", () => {
  assert.deepEqual(logic.parseProgress([1, 2, 3], TOTAL), {
    solvedStages: [1, 2, 3],
    completed: false
  });
  assert.deepEqual(logic.parseProgress("[1, 2, 3]", TOTAL), {
    solvedStages: [1, 2, 3],
    completed: false
  });
  assert.deepEqual(logic.parseProgress({ solvedStages: [2, 3] }, TOTAL), {
    solvedStages: [],
    completed: false
  });
});
