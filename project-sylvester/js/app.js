(function () {
  "use strict";

  const CONFIG = window.SYLVESTER_CONFIG || {};
  const LOGIC = window.SylvesterLogic;
  const STAGES = Array.isArray(window.STAGES)
    ? window.STAGES.slice().sort((a, b) => a.stage - b.stage)
    : [];
  const TOTAL = STAGES.length;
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
    elements.progressHint.hidden = solvedCount > 0;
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
      // Stage 1 sits at the bottom of the battery, stage N at the top.
      item.style.gridRow = String(TOTAL + 1 - stage.stage);

      const button = document.createElement("button");
      button.type = "button";
      button.className = "stage__button";
      button.dataset.stage = String(stage.stage);
      button.disabled = state !== "ready";
      button.setAttribute(
        "aria-label",
        `${stage.fuseLabel || `Lunte ${stage.stage}`}, Stufe ${stage.stage} von ${TOTAL}, ${STATE_LABELS[state]}`
      );

      const number = document.createElement("span");
      number.className = "stage__number";
      number.setAttribute("aria-hidden", "true");
      number.textContent = String(stage.stage);

      const label = document.createElement("span");
      label.className = "stage__label";
      label.textContent = stage.fuseLabel || `Lunte ${stage.stage}`;

      const fuse = document.createElement("span");
      fuse.className = "stage__fuse";
      fuse.setAttribute("aria-hidden", "true");

      const icon = document.createElement("span");
      icon.className = "stage__icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = STATE_ICONS[state];

      button.append(number, label, fuse, icon);
      item.append(button);
      elements.battery.append(item);
    });

    if (progress.completed) {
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

    activeStage = stage;
    elements.dialogEyebrow.textContent = `${stage.fuseLabel || `Lunte ${stage.stage}`} · Stufe ${stage.stage} von ${TOTAL}`;
    elements.dialogTitle.textContent = stage.question;
    elements.feedback.textContent = "";
    elements.feedback.classList.remove("task-feedback--error");
    elements.taskContent.replaceChildren();

    if (stage.type === "mc") {
      buildMultipleChoice(stage);
    } else if (stage.type === "text") {
      buildTextAnswer();
    } else {
      const message = document.createElement("p");
      message.className = "task-content__message";
      message.textContent = "Dieser Aufgabentyp ist noch nicht verfügbar.";
      elements.taskContent.append(message);
    }

    elements.dialog.showModal();
    window.requestAnimationFrame(() => {
      const firstInput = elements.taskContent.querySelector("input");
      if (firstInput) {
        firstInput.focus();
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

  function cleanupDialog() {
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
    elements.feedback.textContent = "";
    elements.feedback.classList.toggle("task-feedback--error", Boolean(isError));
    window.requestAnimationFrame(() => {
      if (elements.dialog.open) {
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

    const solvedStage = activeStage;
    progress = LOGIC.recordSolved(progress, solvedStage.stage, TOTAL);
    saveProgress(progress);
    closeDialog();
    render();
    showReward(solvedStage.reward);
    focusAfterSolve();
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
