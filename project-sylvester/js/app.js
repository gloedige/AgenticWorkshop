(function () {
  "use strict";

  const CONFIG = window.SYLVESTER_CONFIG || {};
  const LOGIC = window.SylvesterLogic;
  const STAGES = Array.isArray(window.STAGES)
    ? window.STAGES.slice().sort((a, b) => a.stage - b.stage)
    : [];
  const TOTAL = STAGES.length;
  const BATTERY_COLUMNS = 4;
  const BATTERY_ROWS = Math.max(1, Math.ceil(TOTAL / BATTERY_COLUMNS));
  const STORAGE_KEY = CONFIG.progressStorageKey || "sylvester.progress.v1";

  const STATE_LABELS = {
    locked: "verriegelt",
    ready: "bereit",
    fired: "gezündet"
  };
  const STATE_ICONS = {
    locked: "🔒",
    ready: "🔥",
    fired: "✨"
  };

  const elements = {
    battery: document.getElementById("battery"),
    progressTrack: document.querySelector(".progress__track"),
    progressFill: document.getElementById("progress-fill"),
    progressText: document.getElementById("progress-text"),
    progressHint: document.getElementById("progress-hint"),
    statusMessage: document.getElementById("status-message"),
    completionBanner: document.getElementById("completion-banner"),
    rewardToast: document.getElementById("reward-toast"),
    resetButton: document.getElementById("reset-button"),
    storageWarning: document.getElementById("storage-warning"),
    dialog: document.getElementById("task-dialog"),
    form: document.getElementById("task-form"),
    dialogEyebrow: document.getElementById("dialog-eyebrow"),
    dialogTitle: document.getElementById("dialog-title"),
    dialogClose: document.getElementById("dialog-close"),
    taskContent: document.getElementById("task-content"),
    feedback: document.getElementById("dialog-feedback"),
    submitButton: document.getElementById("submit-button")
  };

  if (!LOGIC) {
    elements.battery.textContent =
      "Die Spiel-Logik konnte nicht geladen werden.";
    return;
  }

  let activeStage = null;
  let toastTimer = 0;
  let storageWarningShown = false;
  let speedclickSession = null;
  let memorySession = null;
  let feedbackToken = 0;
  let progress = loadProgress();

  function isPlayable() {
    return LOGIC.isPlayableDate(new Date(), Boolean(CONFIG.countdownEnabled));
  }

  function render() {
    const playable = isPlayable();
    progress = LOGIC.sanitizeProgress(progress, TOTAL);
    const solvedCount = progress.solvedStages.length;
    const nextStage = LOGIC.getNextStage(progress, TOTAL);

    elements.progressText.textContent = `${solvedCount} von ${TOTAL} Lunten gezündet`;
    elements.progressHint.hidden = solvedCount > 0 || !playable;
    elements.progressFill.style.width = TOTAL
      ? `${(solvedCount / TOTAL) * 100}%`
      : "0%";
    elements.progressTrack.setAttribute("aria-valuenow", String(solvedCount));
    elements.progressTrack.setAttribute("aria-valuemax", String(TOTAL));

    elements.battery.replaceChildren();

    STAGES.forEach((stage) => {
      const state = LOGIC.stageState(progress, stage.stage, TOTAL, playable);

      const item = document.createElement("li");
      item.className = `stage stage--${state}`;
      if (stage.stage === TOTAL) {
        item.classList.add("stage--finale");
      }

      // 4x3 top-down battery: stage 1 sits in the bottom-left corner,
      // stage 12 in the top-right corner.
      const stageIndex = stage.stage - 1;
      item.style.gridColumn = String((stageIndex % BATTERY_COLUMNS) + 1);
      item.style.gridRow = String(
        BATTERY_ROWS - Math.floor(stageIndex / BATTERY_COLUMNS)
      );

      const button = document.createElement("button");
      button.type = "button";
      button.className = "stage__button";
      button.dataset.stage = String(stage.stage);
      button.disabled = state !== "ready";
      const finaleLabel = stage.stage === TOTAL ? ", Finale" : "";
      button.setAttribute(
        "aria-label",
        `${stage.fuseLabel || `Lunte ${stage.stage}`}, Stufe ${stage.stage} von ${TOTAL}${finaleLabel}, ${STATE_LABELS[state]}`
      );

      const tube = document.createElement("span");
      tube.className = "stage__tube";
      tube.setAttribute("aria-hidden", "true");

      const cavity = document.createElement("span");
      cavity.className = "stage__cavity";

      const fuse = document.createElement("span");
      fuse.className = "stage__fuse";

      const number = document.createElement("span");
      number.className = "stage__number";
      number.textContent = String(stage.stage);

      const icon = document.createElement("span");
      icon.className = "stage__icon";
      icon.textContent = STATE_ICONS[state];

      cavity.append(fuse);
      tube.append(cavity, number, icon);

      const label = document.createElement("span");
      label.className = "stage__label";
      label.textContent = stage.fuseLabel || `Lunte ${stage.stage}`;

      if (stage.stage === TOTAL) {
        const finaleTag = document.createElement("span");
        finaleTag.className = "stage__finale-tag";
        finaleTag.textContent = "Finale";
        label.append(finaleTag);
      }

      button.append(tube, label);
      item.append(button);
      elements.battery.append(item);
    });

    if (progress.completed && playable) {
      showCompletionBanner();
    } else {
      hideCompletionBanner();
    }

    if (playable) {
      hideStatus();
    } else {
      showStatus(CONFIG.lockedMessage || "Die Batterie ist noch verriegelt.");
    }
  }

  function openStage(stageNumber) {
    const playable = isPlayable();
    if (!playable) {
      return;
    }

    const stage = STAGES.find((entry) => entry.stage === stageNumber);
    if (!stage) {
      return;
    }
    if (LOGIC.stageState(progress, stageNumber, TOTAL, playable) !== "ready") {
      return;
    }

    // A queued close event from a previously escaped dialog must not leak
    // timers or feedback into the newly opened dialog.
    stopSpeedclickSession();
    stopMemorySession();
    feedbackToken += 1;

    activeStage = stage;
    elements.dialogEyebrow.textContent = `${stage.fuseLabel || `Lunte ${stage.stage}`} · Stufe ${stage.stage} von ${TOTAL}`;
    elements.dialogTitle.textContent = stage.question;
    elements.feedback.textContent = "";
    elements.feedback.classList.remove("task-feedback--error");
    elements.taskContent.replaceChildren();

    elements.submitButton.hidden = true;

    if (stage.type === "mc") {
      buildMultipleChoice(stage);
      elements.submitButton.hidden = false;
    } else if (stage.type === "text") {
      buildTextAnswer();
      elements.submitButton.hidden = false;
    } else if (stage.type === "memory") {
      buildMemory(stage);
    } else if (stage.type === "speedclick") {
      buildSpeedclick(stage);
    } else {
      const message = document.createElement("p");
      message.className = "task-content__message";
      message.textContent = "Dieser Aufgabentyp ist noch nicht verfügbar.";
      elements.taskContent.append(message);
    }

    elements.dialog.showModal();
    window.requestAnimationFrame(() => {
      if (stage.type === "speedclick" && speedclickSession) {
        placeSpeedclickTargets(speedclickSession, 0);
        startSpeedclickTimer();
      }
      const firstInteractive = elements.taskContent.querySelector(
        "input, button"
      );
      if (firstInteractive) {
        firstInteractive.focus();
      } else {
        elements.dialogClose.focus();
      }
    });
  }

  function buildMultipleChoice(stage) {
    const fieldset = document.createElement("fieldset");
    fieldset.className = "options";

    const legend = document.createElement("legend");
    legend.className = "sr-only";
    legend.textContent = "Antwort auswählen";
    fieldset.append(legend);

    stage.options.forEach((option, index) => {
      const label = document.createElement("label");
      label.className = "option";

      const input = document.createElement("input");
      input.className = "option__input";
      input.type = "radio";
      input.name = "answer";
      input.value = String(index);
      input.required = true;

      const mark = document.createElement("span");
      mark.className = "option__mark";
      mark.setAttribute("aria-hidden", "true");

      const text = document.createElement("span");
      text.className = "option__text";
      text.textContent = option;

      label.append(input, mark, text);
      fieldset.append(label);
    });

    elements.taskContent.append(fieldset);
  }

  function buildTextAnswer() {
    const label = document.createElement("label");
    label.className = "field-label";
    label.htmlFor = "text-answer";
    label.textContent = "Deine Antwort";

    const input = document.createElement("input");
    input.id = "text-answer";
    input.className = "text-input";
    input.name = "answer";
    input.type = "text";
    input.autocomplete = "off";
    input.required = true;
    input.placeholder = "Antwort eintippen …";

    elements.taskContent.append(label, input);
  }

  function buildSpeedclick(stage) {
    const targetCount = Math.max(
      2,
      Math.min(9, Number(stage.targetCount) || 6)
    );
    const timeLimit = Math.max(3000, Number(stage.timeLimitMs) || 15000);

    const wrapper = document.createElement("div");
    wrapper.className = "minigame minigame--speedclick";

    const toolbar = document.createElement("div");
    toolbar.className = "minigame__toolbar";

    const status = document.createElement("p");
    status.id = "speedclick-status";
    status.className = "minigame__status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.textContent = `Bereit — du hast ${Math.round(
      timeLimit / 1000
    )} Sekunden. Beginne mit Ziel 1.`;

    const timer = document.createElement("p");
    timer.id = "speedclick-timer";
    timer.className = "minigame__timer";
    timer.setAttribute("aria-hidden", "true");
    timer.textContent = LOGIC.formatSeconds(timeLimit / 1000);

    toolbar.append(status, timer);

    const arena = document.createElement("div");
    arena.className = "speedclick__arena";
    arena.setAttribute("role", "group");
    arena.setAttribute("aria-label", "Spielfeld mit nummerierten Zielen");

    const untimedLabel = document.createElement("label");
    untimedLabel.className = "minigame__option";

    const untimed = document.createElement("input");
    untimed.type = "checkbox";
    untimed.id = "speedclick-untimed";

    const untimedText = document.createElement("span");
    untimedText.textContent = "Ohne Zeitdruck";

    untimedLabel.append(untimed, untimedText);
    wrapper.append(toolbar, arena, untimedLabel);
    elements.taskContent.append(wrapper);

    const targets = [];
    for (let number = 1; number <= targetCount; number += 1) {
      const target = document.createElement("button");
      target.type = "button";
      target.className = "speedclick__target";
      target.dataset.number = String(number);
      target.setAttribute("aria-label", `Ziel ${number}`);

      const rocket = document.createElement("span");
      rocket.className = "speedclick__rocket";
      rocket.setAttribute("aria-hidden", "true");
      rocket.textContent = "🚀";

      const badge = document.createElement("span");
      badge.className = "speedclick__number";
      badge.setAttribute("aria-hidden", "true");
      badge.textContent = String(number);

      target.append(rocket, badge);
      arena.append(target);
      targets.push(target);
    }

    speedclickSession = {
      stage,
      targetCount,
      timeLimit,
      targets,
      arena,
      status,
      timer,
      untimed,
      next: 1,
      locked: false,
      finished: false,
      untimedMode: false,
      startedAt: 0,
      timerId: 0,
      resetId: 0
    };

    arena.addEventListener("click", (event) => {
      const target = event.target.closest(".speedclick__target");
      if (
        !target ||
        target.disabled ||
        !speedclickSession ||
        speedclickSession.locked
      ) {
        return;
      }
      handleSpeedclickTarget(Number(target.dataset.number), target);
    });

    untimed.addEventListener("change", () => {
      if (
        !speedclickSession ||
        speedclickSession.finished ||
        speedclickSession.locked
      ) {
        return;
      }
      speedclickSession.untimedMode = untimed.checked;
      if (untimed.checked) {
        stopSpeedclickTimer();
        speedclickSession.timer.textContent = "ohne Zeit";
        speedclickSession.status.textContent =
          "Ohne Zeitdruck — beginne mit Ziel 1.";
      } else {
        startSpeedclickTimer();
        speedclickSession.status.textContent = `Zeit läuft — du hast ${Math.round(
          speedclickSession.timeLimit / 1000
        )} Sekunden.`;
      }
    });
  }

  function placeSpeedclickTargets(session, attempts) {
    if (!session || session !== speedclickSession) {
      return;
    }
    if (layoutSpeedclickTargets(session)) {
      return;
    }
    if (attempts < 6) {
      window.requestAnimationFrame(() => {
        placeSpeedclickTargets(session, attempts + 1);
      });
    }
  }

  function layoutSpeedclickTargets(session) {
    if (!session) {
      return false;
    }
    const width = session.arena.clientWidth;
    const height = session.arena.clientHeight;
    if (!width || !height) {
      return false;
    }

    const count = session.targetCount;
    const columns = count <= 6 ? 3 : Math.ceil(count / 2);
    const rows = Math.ceil(count / columns);
    const cellWidth = width / columns;
    const cellHeight = height / rows;
    const size = Math.max(
      42,
      Math.min(58, cellWidth - 12, cellHeight - 12)
    );

    const slots = [];
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        slots.push({ row, column });
      }
    }

    const shuffledSlots = LOGIC.shuffle(slots).slice(0, count);
    session.targets.forEach((target, index) => {
      const slot = shuffledSlots[index];
      const jitterX = (cellWidth - size) * (0.2 + Math.random() * 0.6);
      const jitterY = (cellHeight - size) * (0.2 + Math.random() * 0.6);
      const left = slot.column * cellWidth + jitterX;
      const top = slot.row * cellHeight + jitterY;

      target.style.width = `${size}px`;
      target.style.height = `${size}px`;
      target.style.left = `${Math.max(6, Math.min(width - size - 6, left))}px`;
      target.style.top = `${Math.max(6, Math.min(height - size - 6, top))}px`;
    });

    return true;
  }

  function startSpeedclickTimer() {
    const session = speedclickSession;
    if (!session || session.finished) {
      return;
    }
    stopSpeedclickTimer();
    session.startedAt = Date.now();
    session.timer.textContent = LOGIC.formatSeconds(session.timeLimit / 1000);

    if (session.untimedMode) {
      session.timer.textContent = "ohne Zeit";
      return;
    }

    session.timerId = window.setInterval(() => {
      if (!speedclickSession || speedclickSession !== session || session.finished) {
        return;
      }
      const remaining = session.timeLimit - (Date.now() - session.startedAt);
      session.timer.textContent = LOGIC.formatSeconds(
        Math.max(0, remaining) / 1000
      );
      if (remaining <= 0) {
        failSpeedclick("Die Zeit ist abgelaufen — Blindgänger!");
      }
    }, 200);
  }

  function stopSpeedclickTimer() {
    if (speedclickSession) {
      window.clearInterval(speedclickSession.timerId);
      speedclickSession.timerId = 0;
    }
  }

  function handleSpeedclickTarget(number, target) {
    const session = speedclickSession;
    if (!session || session.finished || session.locked) {
      return;
    }

    if (number !== session.next) {
      failSpeedclick("Blindgänger — die Reihenfolge stimmt nicht!");
      return;
    }

    target.disabled = true;
    target.classList.add("speedclick__target--hit");
    session.next += 1;
    session.status.textContent = `${session.next - 1} von ${session.targetCount} getroffen.`;

    if (session.next > session.targetCount) {
      session.finished = true;
      stopSpeedclickTimer();
      window.clearTimeout(session.resetId);
      solveActiveStage(session.stage);
    }
  }

  function failSpeedclick(message) {
    const session = speedclickSession;
    if (!session || session.finished || session.locked) {
      return;
    }

    session.locked = true;
    stopSpeedclickTimer();
    showFeedback(message, true);
    session.arena.classList.remove("shake");
    void session.arena.offsetWidth;
    session.arena.classList.add("shake");

    window.clearTimeout(session.resetId);
    session.resetId = window.setTimeout(() => {
      if (!speedclickSession || speedclickSession !== session) {
        return;
      }
      resetSpeedclickAttempt();
    }, 1300);
  }

  function resetSpeedclickAttempt() {
    const session = speedclickSession;
    if (!session || session.finished) {
      return;
    }

    session.next = 1;
    session.locked = false;
    session.targets.forEach((target) => {
      target.disabled = false;
      target.classList.remove("speedclick__target--hit");
    });
    session.arena.classList.remove("shake");
    session.status.textContent = session.untimedMode
      ? "Neuer Versuch — ohne Zeitdruck, beginne mit Ziel 1."
      : `Neuer Versuch — du hast wieder ${Math.round(
          session.timeLimit / 1000
        )} Sekunden.`;
    elements.feedback.textContent = "";
    elements.feedback.classList.remove("task-feedback--error");
    placeSpeedclickTargets(session, 0);
    startSpeedclickTimer();
  }

  function stopSpeedclickSession() {
    if (!speedclickSession) {
      return;
    }
    window.clearInterval(speedclickSession.timerId);
    window.clearTimeout(speedclickSession.resetId);
    speedclickSession = null;
  }

  function buildMemory(stage) {
    const pairs = Math.max(1, Number(stage.pairs) || 8);
    const symbols =
      Array.isArray(stage.symbols) && stage.symbols.length > 0
        ? stage.symbols
        : ["🚀", "🐷", "🍀", "🥂", "🕛", "🎆", "⭐", "🪙"];
    const deck = LOGIC.createMemoryDeck(symbols, pairs);
    const pairCount = Math.floor(deck.length / 2);

    const wrapper = document.createElement("div");
    wrapper.className = "minigame minigame--memory";

    const status = document.createElement("p");
    status.id = "memory-status";
    status.className = "minigame__status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.textContent = `0 von ${pairCount} Paaren gefunden.`;

    const grid = document.createElement("div");
    grid.className = "memory__grid";
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", "Memory-Karten");

    const cards = [];
    deck.forEach((cardData, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "memory__card";
      card.dataset.cardId = String(cardData.id);
      card.dataset.symbol = cardData.symbol;
      card.setAttribute("aria-label", `Karte ${index + 1}, verdeckt`);
      card.setAttribute("aria-pressed", "false");

      const back = document.createElement("span");
      back.className = "memory__face memory__face--back";
      back.setAttribute("aria-hidden", "true");
      back.textContent = "✦";

      const front = document.createElement("span");
      front.className = "memory__face memory__face--front";
      front.setAttribute("aria-hidden", "true");
      front.textContent = cardData.symbol;

      card.append(back, front);
      grid.append(card);
      cards.push({ data: cardData, element: card, index: index + 1 });
    });

    wrapper.append(status, grid);
    elements.taskContent.append(wrapper);

    memorySession = {
      stage,
      pairs: pairCount,
      cards,
      status,
      matchedPairs: 0,
      first: null,
      locked: false,
      finished: false,
      timeoutId: 0
    };

    grid.addEventListener("click", (event) => {
      const button = event.target.closest(".memory__card");
      if (
        !button ||
        button.disabled ||
        !memorySession ||
        memorySession.locked
      ) {
        return;
      }
      const card = memorySession.cards.find(
        (entry) => entry.element === button
      );
      if (card) {
        flipMemoryCard(card);
      }
    });
  }

  function revealMemoryCard(card, reveal) {
    card.element.classList.toggle("is-flipped", reveal);
    card.element.setAttribute("aria-pressed", String(reveal));
    if (!card.element.classList.contains("is-matched")) {
      card.element.setAttribute(
        "aria-label",
        reveal
          ? `Karte ${card.index}, ${card.data.symbol}`
          : `Karte ${card.index}, verdeckt`
      );
    }
  }

  function flipMemoryCard(card) {
    const session = memorySession;
    if (!session || session.finished || session.locked) {
      return;
    }
    if (
      card.element.classList.contains("is-flipped") ||
      card.element.classList.contains("is-matched")
    ) {
      return;
    }

    revealMemoryCard(card, true);

    if (!session.first) {
      session.first = card;
      return;
    }

    const first = session.first;
    session.first = null;
    session.locked = true;

    if (first.data.symbol === card.data.symbol) {
      first.data.matched = true;
      card.data.matched = true;
      first.element.classList.add("is-matched");
      card.element.classList.add("is-matched");
      first.element.disabled = true;
      card.element.disabled = true;
      first.element.setAttribute(
        "aria-label",
        `Karte ${first.index}, ${first.data.symbol}, gefunden`
      );
      card.element.setAttribute(
        "aria-label",
        `Karte ${card.index}, ${card.data.symbol}, gefunden`
      );
      session.matchedPairs += 1;
      session.status.textContent = `Paar gefunden — ${session.matchedPairs} von ${session.pairs}.`;
      showFeedback("Paar gefunden!", false);
      session.locked = false;

      const allMatched = LOGIC.areAllPairsMatched(
        session.cards.map((entry) => entry.data)
      );
      if (allMatched) {
        session.finished = true;
        solveActiveStage(session.stage);
      }
      return;
    }

    showFeedback("Kein Paar — versuch's noch mal.", true);
    session.timeoutId = window.setTimeout(() => {
      if (!memorySession || memorySession !== session) {
        return;
      }
      revealMemoryCard(first, false);
      revealMemoryCard(card, false);
      session.locked = false;
      elements.feedback.textContent = "";
      elements.feedback.classList.remove("task-feedback--error");
    }, 700);
  }

  function stopMemorySession() {
    if (!memorySession) {
      return;
    }
    window.clearTimeout(memorySession.timeoutId);
    memorySession = null;
  }

  function solveActiveStage(stage) {
    progress = LOGIC.recordSolved(progress, stage.stage, TOTAL);
    saveProgress(progress);
    closeDialog();
    render();
    showReward(stage.reward);

    if (progress.completed) {
      runFinale();
    } else {
      focusAfterSolve();
    }
  }

  function runFinale() {
    if (
      !window.SylvesterFinale ||
      typeof window.SylvesterFinale.run !== "function"
    ) {
      focusAfterSolve();
      return;
    }

    window.SylvesterFinale.run({
      soundStorageKey: CONFIG.soundStorageKey || "sylvester.sound.v1",
      onClose: () => {
        elements.resetButton.focus();
      }
    });
  }

  function cleanupDialog() {
    stopSpeedclickSession();
    stopMemorySession();
    feedbackToken += 1;
    activeStage = null;
    elements.form.reset();
    elements.taskContent.replaceChildren();
    elements.feedback.textContent = "";
    elements.feedback.classList.remove("task-feedback--error");
    elements.form.classList.remove("shake");
  }

  function closeDialog() {
    if (elements.dialog.open) {
      cleanupDialog();
      elements.dialog.close();
    }
  }

  function showFeedback(message, isError) {
    // Clear first so repeated identical errors are announced again by
    // screen readers that only react to actual text changes.
    const token = (feedbackToken += 1);
    elements.feedback.textContent = "";
    elements.feedback.classList.toggle("task-feedback--error", Boolean(isError));
    window.requestAnimationFrame(() => {
      if (token === feedbackToken && elements.dialog.open) {
        elements.feedback.textContent = message;
      }
    });
  }

  function showReward(message) {
    if (!message) {
      return;
    }
    window.clearTimeout(toastTimer);
    elements.rewardToast.classList.add("reward-toast--visible");
    elements.rewardToast.textContent = message;
    toastTimer = window.setTimeout(() => {
      elements.rewardToast.classList.remove("reward-toast--visible");
    }, 2800);
  }

  function showCompletionBanner() {
    elements.completionBanner.hidden = false;
    elements.completionBanner.textContent =
      "🎆 Die Batterie ist komplett — alle zwölf Lunten sind gezündet!";
  }

  function hideCompletionBanner() {
    elements.completionBanner.hidden = true;
    elements.completionBanner.textContent = "";
  }

  function showStatus(message) {
    elements.statusMessage.hidden = false;
    elements.statusMessage.textContent = message;
  }

  function hideStatus() {
    elements.statusMessage.textContent = "";
    elements.statusMessage.hidden = true;
  }

  function loadProgress() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return LOGIC.parseProgress(raw, TOTAL);
    } catch (error) {
      showStorageWarning();
      return LOGIC.createEmptyProgress();
    }
  }

  function saveProgress(nextProgress) {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        LOGIC.serializeProgress(nextProgress)
      );
    } catch (error) {
      showStorageWarning();
    }
  }

  function showStorageWarning() {
    if (storageWarningShown || !elements.storageWarning) {
      return;
    }
    storageWarningShown = true;
    elements.storageWarning.hidden = false;
  }

  function scrollToStage(stageNumber) {
    window.requestAnimationFrame(() => {
      const target = elements.battery.querySelector(
        `button[data-stage="${stageNumber}"]`
      );
      if (!target) {
        return;
      }
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      target.scrollIntoView({
        block: "nearest",
        behavior: reduceMotion ? "auto" : "smooth"
      });
    });
  }

  function focusReadyStage() {
    window.requestAnimationFrame(() => {
      const ready = elements.battery.querySelector(".stage--ready button");
      if (ready) {
        ready.focus();
      }
    });
  }

  function focusAfterSolve() {
    if (progress.completed) {
      elements.resetButton.focus();
    } else {
      focusReadyStage();
    }
  }

  elements.battery.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-stage]");
    if (!button || button.disabled) {
      return;
    }
    openStage(Number(button.dataset.stage));
  });

  elements.form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!activeStage) {
      return;
    }
    if (activeStage.type !== "mc" && activeStage.type !== "text") {
      return;
    }

    const formData = new FormData(elements.form);
    const answer = formData.get("answer");

    if (!LOGIC.checkAnswer(activeStage, answer)) {
      showFeedback("Blindgänger — versuch's noch mal!", true);
      elements.form.classList.remove("shake");
      // Force the animation to restart.
      void elements.form.offsetWidth;
      elements.form.classList.add("shake");
      return;
    }

    solveActiveStage(activeStage);
  });

  elements.dialogClose.addEventListener("click", closeDialog);

  elements.dialog.addEventListener("close", () => {
    // A queued close event must not wipe a dialog that was opened again
    // immediately after the previous one was solved.
    if (!elements.dialog.open) {
      cleanupDialog();
    }
  });

  elements.resetButton.addEventListener("click", () => {
    const confirmed = window.confirm(
      "Fortschritt wirklich zurücksetzen? Alle gezündeten Lunten gehen verloren."
    );
    if (!confirmed) {
      return;
    }

    progress = LOGIC.createEmptyProgress();
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      showStorageWarning();
    }
    hideCompletionBanner();
    render();
    showReward("Neue Runde — die Batterie ist wieder bereit. 🔥");
    scrollToStage(1);
    focusReadyStage();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      render();
    }
  });

  window.addEventListener("resize", () => {
    if (speedclickSession) {
      placeSpeedclickTargets(speedclickSession, 0);
    }
  });

  function scheduleMidnightRefresh() {
    if (!CONFIG.countdownEnabled) {
      return;
    }
    const now = new Date();
    const nextMidnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
      0,
      0,
      1
    );
    const delay = Math.max(1000, nextMidnight.getTime() - now.getTime());
    window.setTimeout(() => {
      render();
      scheduleMidnightRefresh();
    }, delay);
  }

  scheduleMidnightRefresh();
  render();
})();
