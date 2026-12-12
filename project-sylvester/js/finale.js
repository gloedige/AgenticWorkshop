(function (global) {
  "use strict";

  const NORMAL_DURATION_MS = 15000;
  const REDUCED_DURATION_MS = 3000;
  const MAX_PARTICLES = 700;
  const STAR_COUNT = 80;
  const SALVO_TIMES = [3200, 5200, 7200, 9200, 11200];
  const PALETTE = [
    "#ffd166",
    "#ff9f1c",
    "#ff5d5d",
    "#7ce3b0",
    "#8ec5ff",
    "#ffa8e0",
    "#ffffff"
  ];

  let dialog = null;
  let canvas = null;
  let context = null;
  let titleElement = null;
  let subtitleElement = null;
  let countdownElement = null;
  let soundToggle = null;
  let runState = null;
  let soundStorageKey = "sylvester.sound.v1";

  function ensureElements() {
    if (dialog) {
      return;
    }

    dialog = document.getElementById("finale-dialog");
    canvas = document.getElementById("finale-canvas");
    titleElement = document.getElementById("finale-title");
    subtitleElement = document.getElementById("finale-subtitle");
    countdownElement = document.getElementById("finale-countdown");
    soundToggle = document.getElementById("finale-sound-toggle");

    if (!dialog || !canvas || !soundToggle) {
      return;
    }

    context = canvas.getContext("2d");
    dialog.addEventListener("close", handleDialogClose);
    soundToggle.addEventListener("change", handleSoundChange);
    window.addEventListener("resize", handleResize);
  }

  function readSoundPreference() {
    try {
      return window.localStorage.getItem(soundStorageKey) === "on";
    } catch (error) {
      return false;
    }
  }

  function saveSoundPreference(enabled) {
    try {
      window.localStorage.setItem(soundStorageKey, enabled ? "on" : "off");
    } catch (error) {
      // Sound still works for this run; the preference just cannot persist.
    }
  }

  function run(options) {
    ensureElements();
    if (!dialog || !context || !soundToggle) {
      return;
    }
    if (dialog.open) {
      return;
    }

    const settings = options || {};
    if (settings.soundStorageKey) {
      soundStorageKey = settings.soundStorageKey;
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const soundEnabled = readSoundPreference();
    soundToggle.checked = soundEnabled;

    runState = {
      reduceMotion,
      soundEnabled,
      startedAt: window.performance.now(),
      duration: reduceMotion ? REDUCED_DURATION_MS : NORMAL_DURATION_MS,
      particles: [],
      rockets: [],
      stars: createStars(),
      salvoIndex: 0,
      rafId: 0,
      closeTimerId: 0,
      countdownTimerId: 0,
      audio: null,
      onClose:
        typeof settings.onClose === "function" ? settings.onClose : null
    };

    resetVisuals();
    dialog.showModal();

    if (soundEnabled) {
      startAudio(runState);
      if (reduceMotion) {
        playBoom(runState);
      }
    }

    if (reduceMotion) {
      showGreeting();
      runState.closeTimerId = window.setTimeout(
        closeFromTimer,
        REDUCED_DURATION_MS
      );
      return;
    }

    startCountdown(runState);
    startCanvas(runState);
    runState.closeTimerId = window.setTimeout(
      closeFromTimer,
      NORMAL_DURATION_MS
    );
  }

  function closeFromTimer() {
    if (dialog && dialog.open) {
      dialog.close();
    }
  }

  function handleDialogClose() {
    if (!runState) {
      return;
    }
    const callback = runState.onClose;
    cleanupRun();
    if (callback) {
      callback();
    }
  }

  function cleanupRun() {
    if (!runState) {
      return;
    }
    window.cancelAnimationFrame(runState.rafId);
    window.clearTimeout(runState.closeTimerId);
    window.clearInterval(runState.countdownTimerId);
    if (runState.audio) {
      try {
        runState.audio.close();
      } catch (error) {
        // Audio context already closed.
      }
    }
    runState = null;
    resetVisuals();
  }

  function resetVisuals() {
    if (!dialog) {
      return;
    }
    titleElement.classList.remove("is-visible");
    subtitleElement.classList.remove("is-visible");
    countdownElement.classList.remove("is-visible");
    countdownElement.textContent = "";
    if (context && canvas) {
      context.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function startCountdown(state) {
    let value = 3;
    countdownElement.textContent = String(value);
    countdownElement.classList.add("is-visible");

    state.countdownTimerId = window.setInterval(() => {
      value -= 1;
      if (value > 0) {
        countdownElement.textContent = String(value);
        return;
      }
      window.clearInterval(state.countdownTimerId);
      state.countdownTimerId = 0;
      countdownElement.classList.remove("is-visible");
      countdownElement.textContent = "";
      showGreeting();
    }, 1000);
  }

  function showGreeting() {
    if (!runState) {
      return;
    }
    countdownElement.classList.remove("is-visible");
    titleElement.classList.add("is-visible");
    subtitleElement.classList.add("is-visible");
  }

  function createStars() {
    return Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random(),
      y: Math.random(),
      radius: 0.5 + Math.random() * 1.3,
      alpha: 0.3 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2
    }));
  }

  function resizeCanvas() {
    if (!canvas || !context) {
      return;
    }
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function handleResize() {
    if (runState && !runState.reduceMotion) {
      resizeCanvas();
    }
  }

  function startCanvas(state) {
    resizeCanvas();
    const loop = () => {
      if (!runState || runState !== state) {
        return;
      }
      const elapsed = window.performance.now() - state.startedAt;
      triggerSalvos(state, elapsed);
      updateRockets(state);
      updateParticles(state);
      drawScene(state);
      state.rafId = window.requestAnimationFrame(loop);
    };
    state.rafId = window.requestAnimationFrame(loop);
  }

  function triggerSalvos(state, elapsed) {
    while (
      state.salvoIndex < SALVO_TIMES.length &&
      elapsed >= SALVO_TIMES[state.salvoIndex]
    ) {
      spawnSalvo(state);
      if (state.soundEnabled) {
        playBoom(state);
      }
      state.salvoIndex += 1;
    }
  }

  function spawnSalvo(state) {
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    const rocketCount = 1 + Math.floor(Math.random() * 2);

    for (let index = 0; index < rocketCount; index += 1) {
      const startX = width * (0.15 + Math.random() * 0.7);
      const targetX = width * (0.15 + Math.random() * 0.7);
      const targetY = height * (0.12 + Math.random() * 0.34);
      state.rockets.push({
        startX,
        startY: height + 10,
        targetX,
        targetY,
        x: startX,
        y: height + 10,
        progress: 0,
        speed: 0.022 + Math.random() * 0.008,
        color: randomColor(),
        trail: []
      });
    }
  }

  function updateRockets(state) {
    const remaining = [];

    state.rockets.forEach((rocket) => {
      rocket.progress += rocket.speed;
      const progress = Math.min(1, rocket.progress);
      rocket.x = rocket.startX + (rocket.targetX - rocket.startX) * progress;
      rocket.y = rocket.startY + (rocket.targetY - rocket.startY) * progress;
      rocket.trail.push({ x: rocket.x, y: rocket.y });
      if (rocket.trail.length > 8) {
        rocket.trail.shift();
      }

      if (rocket.progress >= 1) {
        burst(state, rocket.targetX, rocket.targetY, rocket.color);
        return;
      }
      remaining.push(rocket);
    });

    state.rockets = remaining;
  }

  function burst(state, x, y, color) {
    const available = MAX_PARTICLES - state.particles.length;
    if (available <= 0) {
      return;
    }
    const count = Math.min(
      available,
      50 + Math.floor(Math.random() * 40)
    );

    for (let index = 0; index < count; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.2 + Math.random() * 4.2;
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.008 + Math.random() * 0.012,
        size: 1 + Math.random() * 2,
        color: Math.random() < 0.35 ? randomColor() : color
      });
    }
  }

  function updateParticles(state) {
    state.particles = state.particles.filter((particle) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.035;
      particle.vx *= 0.985;
      particle.vy *= 0.985;
      particle.life -= particle.decay;
      return particle.life > 0;
    });
  }

  function drawScene(state) {
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    const time = window.performance.now() / 1000;

    context.globalCompositeOperation = "source-over";
    context.fillStyle = "rgba(5, 7, 20, 0.26)";
    context.fillRect(0, 0, width, height);

    state.stars.forEach((star) => {
      const alpha =
        star.alpha * (0.65 + 0.35 * Math.sin(time * 2 + star.phase));
      context.beginPath();
      context.arc(star.x * width, star.y * height, star.radius, 0, Math.PI * 2);
      context.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      context.fill();
    });

    context.globalCompositeOperation = "lighter";
    state.rockets.forEach((rocket) => drawRocket(rocket));
    state.particles.forEach((particle) => drawParticle(particle));
    context.globalCompositeOperation = "source-over";
  }

  function drawRocket(rocket) {
    if (rocket.trail.length > 1) {
      context.beginPath();
      context.moveTo(rocket.trail[0].x, rocket.trail[0].y);
      rocket.trail.forEach((point) => {
        context.lineTo(point.x, point.y);
      });
      context.strokeStyle = "rgba(255, 220, 140, 0.35)";
      context.lineWidth = 2;
      context.stroke();
    }

    context.beginPath();
    context.arc(rocket.x, rocket.y, 2.6, 0, Math.PI * 2);
    context.fillStyle = "#fff1c1";
    context.fill();
  }

  function drawParticle(particle) {
    context.globalAlpha = Math.max(0, particle.life);
    context.beginPath();
    context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    context.fillStyle = particle.color;
    context.fill();
    context.globalAlpha = 1;
  }

  function randomColor() {
    return PALETTE[Math.floor(Math.random() * PALETTE.length)];
  }

  function startAudio(state) {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return;
    }
    try {
      state.audio = new AudioContextClass();
      if (state.audio.state === "suspended") {
        state.audio.resume().catch(() => {});
      }
    } catch (error) {
      state.audio = null;
    }
  }

  function handleSoundChange() {
    if (!runState) {
      return;
    }
    runState.soundEnabled = soundToggle.checked;
    saveSoundPreference(soundToggle.checked);

    if (!soundToggle.checked) {
      return;
    }
    if (!runState.audio) {
      startAudio(runState);
    }
    if (runState.audio && runState.audio.state === "suspended") {
      runState.audio.resume().catch(() => {});
    }
    playBoom(runState);
  }

  function playBoom(state) {
    if (!state.audio || !state.soundEnabled) {
      return;
    }

    const audio = state.audio;
    const now = audio.currentTime;

    const master = audio.createGain();
    master.gain.setValueAtTime(0.22, now);
    master.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
    master.connect(audio.destination);

    const oscillator = audio.createOscillator();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(120, now);
    oscillator.frequency.exponentialRampToValueAtTime(38, now + 0.9);
    oscillator.connect(master);
    oscillator.start(now);
    oscillator.stop(now + 1.3);

    const noiseBuffer = audio.createBuffer(
      1,
      Math.floor(audio.sampleRate * 0.6),
      audio.sampleRate
    );
    const noiseData = noiseBuffer.getChannelData(0);
    for (let index = 0; index < noiseData.length; index += 1) {
      noiseData[index] =
        (Math.random() * 2 - 1) * (1 - index / noiseData.length);
    }

    const noise = audio.createBufferSource();
    noise.buffer = noiseBuffer;
    const noiseGain = audio.createGain();
    noiseGain.gain.setValueAtTime(0.1, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    noise.connect(noiseGain);
    noiseGain.connect(audio.destination);
    noise.start(now);
  }

  global.SylvesterFinale = { run };
})(typeof window !== "undefined" ? window : globalThis);
