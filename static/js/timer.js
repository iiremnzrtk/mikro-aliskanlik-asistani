/**
 * LumiFlow Odak & Mola Zamanlayıcısı, 20-20-20 Göz Dinlendirme ve Mikro Mola Kartları
 * Harici tarih/saat kütüphanesi kullanılmaz.
 */

(() => {
  const RING_RADIUS = 94;
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
  const EYE_REST_INTERVAL_SEC = 20 * 60; // 20 dakika
  const EYE_REST_DURATION_SEC = 20; // 20 saniye
  const DEFAULT_DOC_TITLE = "LumiFlow — Mikro-Alışkanlık & Enerji Denge Asistanı";
  const SOUND_STORAGE_KEY = "lumiflow_sound_muted";

  function playGentleChime(isMuted) {
    if (isMuted) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const notes = [523.25, 659.25]; // C5 -> E5 yumuşak pastel zil
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.14);
        gain.gain.setValueAtTime(0.001, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.14 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.6);
      });
    } catch (_) {
      // Ses izni yoksa sessizce devam et
    }
  }

  function formatMMSS(totalSeconds) {
    const safe = Math.max(0, Math.floor(totalSeconds));
    const mins = String(Math.floor(safe / 60)).padStart(2, "0");
    const secs = String(safe % 60).padStart(2, "0");
    return `${mins}:${secs}`;
  }

  function getMascot() {
    return window.lumiApp ? window.lumiApp.mascot : null;
  }

  function getTimeSlot() {
    if (window.lumiApp && typeof window.lumiApp.getTimeSlot === "function") {
      return window.lumiApp.getTimeSlot();
    }
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "Sabah";
    if (hour >= 12 && hour < 17) return "Öğleden Sonra";
    if (hour >= 17 && hour < 22) return "Akşam";
    return "Gece";
  }

  document.addEventListener("DOMContentLoaded", () => {
    // Zamanlayıcı DOM elemanları
    const phaseBadge = document.getElementById("timerPhaseBadge");
    const presetButtons = document.querySelectorAll(".preset-btn");
    const customForm = document.getElementById("customRhythmForm");
    const customFocusInput = document.getElementById("customFocusInput");
    const customBreakInput = document.getElementById("customBreakInput");
    const ringProgress = document.getElementById("timerRingProgress");
    const timerDisplay = document.getElementById("timerDisplay");
    const timerSubLabel = document.getElementById("timerSubLabel");
    const timerSoftTag = document.getElementById("timerSoftTag");
    const activeMicroTaskPill = document.getElementById("activeMicroTaskPill");
    const startPauseBtn = document.getElementById("timerStartPauseBtn");
    const resetBtn = document.getElementById("timerResetBtn");
    const completeBtn = document.getElementById("timerCompleteBtn");
    const timerStatus = document.getElementById("timerStatus");

    // 20-20-20 Göz Dinlendirme DOM elemanları
    const eyeRestBanner = document.getElementById("eyeRestBanner");
    const eyeRestCountdown = document.getElementById("eyeRestCountdown");
    const eyeRestProgressBar = document.getElementById("eyeRestProgressBar");
    const eyeRestSkipBtn = document.getElementById("eyeRestSkipBtn");
    const eyeRestCountBadge = document.getElementById("eyeRestCountBadge");
    const eyeRestQuickBtn = document.getElementById("eyeRestQuickBtn");
    const soundToggleBtn = document.getElementById("soundToggleBtn");
    const ambientToggleBtn = document.getElementById("ambientToggleBtn");
    const sessionGoalInput = document.getElementById("sessionGoalInput");

    // Tam Ekran Geri Sayım DOM elemanları
    const timerFullscreenBtn = document.getElementById("timerFullscreenBtn");
    const fsOverlay = document.getElementById("fullscreenTimerOverlay");
    const fsPhaseBadge = document.getElementById("fsPhaseBadge");
    const fsGoalPill = document.getElementById("fsGoalPill");
    const fsRingProgress = document.getElementById("fsRingProgress");
    const fsTimerDisplay = document.getElementById("fsTimerDisplay");
    const fsSubLabel = document.getElementById("fsSubLabel");
    const fsStartPauseBtn = document.getElementById("fsStartPauseBtn");
    const fsAmbientBtn = document.getElementById("fsAmbientBtn");
    const fsCompleteBtn = document.getElementById("fsCompleteBtn");
    const fsResetBtn = document.getElementById("fsResetBtn");
    const fsExitBtn = document.getElementById("fsExitBtn");
    const FS_RING_CIRCUMFERENCE = 2 * Math.PI * 122;

    function openFullscreenTimer() {
      if (!fsOverlay) return;
      fsOverlay.hidden = false;
      document.body.style.overflow = "hidden";
      updateTimerUI();
    }

    function closeFullscreenTimer() {
      if (!fsOverlay || fsOverlay.hidden) return;
      fsOverlay.hidden = true;
      document.body.style.overflow = "";
    }

    let ambientCtx = null;
    let ambientSource = null;
    let ambientActive = false;

    function toggleAmbientSound() {
      if (ambientActive) {
        if (ambientSource) {
          try { ambientSource.stop(); } catch (_) {}
          ambientSource = null;
        }
        if (ambientCtx) {
          try { ambientCtx.close(); } catch (_) {}
          ambientCtx = null;
        }
        ambientActive = false;
        if (ambientToggleBtn) {
          ambientToggleBtn.textContent = "🎧 Ortam Sesi";
          ambientToggleBtn.setAttribute("aria-pressed", "false");
          ambientToggleBtn.classList.remove("is-active-ambient");
        }
        if (fsAmbientBtn) {
          fsAmbientBtn.textContent = "🎧 Ortam Sesi";
        }
        return;
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      try {
        ambientCtx = new AudioCtx();
        const bufferSize = ambientCtx.sampleRate * 2;
        const buffer = ambientCtx.createBuffer(1, bufferSize, ambientCtx.sampleRate);
        const data = buffer.getChannelData(0);
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          data[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = data[i];
          data[i] *= 0.18;
        }
        ambientSource = ambientCtx.createBufferSource();
        ambientSource.buffer = buffer;
        ambientSource.loop = true;

        const filter = ambientCtx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 420;

        ambientSource.connect(filter);
        filter.connect(ambientCtx.destination);
        ambientSource.start(0);

        ambientActive = true;
        if (ambientToggleBtn) {
          ambientToggleBtn.textContent = "🎧 Ortam Sesi Açık";
          ambientToggleBtn.setAttribute("aria-pressed", "true");
          ambientToggleBtn.classList.add("is-active-ambient");
        }
        if (fsAmbientBtn) {
          fsAmbientBtn.textContent = "🎧 Ortam Sesi Açık";
        }
      } catch (_) {
        ambientActive = false;
      }
    }

    // Mikro Mola & Geri Dönüş DOM elemanları
    const microBreakCards = document.querySelectorAll(".microbreak-item");
    const activeBreakPanel = document.getElementById("activeBreakPanel");
    const activeBreakTitle = document.getElementById("activeBreakTitle");
    const activeBreakCountdown = document.getElementById("activeBreakCountdown");
    const activeBreakGuide = document.getElementById("activeBreakGuide");
    const activeBreakProgressBar = document.getElementById("activeBreakProgressBar");
    const activeBreakFinishBtn = document.getElementById("activeBreakFinishBtn");
    const activeBreakCancelBtn = document.getElementById("activeBreakCancelBtn");
    const returnFeedbackPanel = document.getElementById("returnFeedbackPanel");
    const returnButtons = document.querySelectorAll(".return-btn");
    const breakStatus = document.getElementById("breakStatus");
    const bs = (fn, a, b) => window.LumiBreakStudio && window.LumiBreakStudio[fn] && window.LumiBreakStudio[fn](a, b);

    if (!ringProgress || !timerDisplay) return;

    ringProgress.style.strokeDasharray = String(RING_CIRCUMFERENCE);

    const state = {
      focusMin: 25,
      breakMin: 5,
      isSoftMode: false,
      phase: "idle", // "idle" | "focus" | "break"
      running: false,
      remainingSec: 25 * 60,
      totalPhaseSec: 25 * 60,
      elapsedFocusSec: 0,
      sessionId: null,
      eyeRestCount: 0,
      eyeRestActive: false,
      eyeRestRemainingSec: EYE_REST_DURATION_SEC,
      eyeRestEndAtMs: 0,
      eyeRestWasFocusRunning: false,
      nextEyeRestAtSec: EYE_REST_INTERVAL_SEC,
      phaseEndAtMs: 0,
      lastTickAtMs: 0,
      soundMuted: localStorage.getItem(SOUND_STORAGE_KEY) === "1",
      mainIntervalId: null,
      eyeRestIntervalId: null,
      // Mikro Mola durumu
      activeBreak: null, // { breakType, durationSec, remainingSec, endAtMs, title }
      breakIntervalId: null,
      pendingReturnBreak: null, // { breakType, durationSec }
    };

    function syncSoundBtnUI() {
      if (!soundToggleBtn) return;
      soundToggleBtn.textContent = state.soundMuted ? "🔕 Ses Kapalı" : "🔔 Ses Açık";
      soundToggleBtn.setAttribute("aria-pressed", String(state.soundMuted));
    }

    function setStatus(el, message, isError = false) {
      if (!el) return;
      el.classList.toggle("is-error", isError);
      el.textContent = message;
    }

    function updateRingUI() {
      const ratio = state.totalPhaseSec > 0 ? state.remainingSec / state.totalPhaseSec : 1;
      const clampedRatio = Math.max(0, Math.min(1, ratio));
      const offset = RING_CIRCUMFERENCE * (1 - clampedRatio);
      ringProgress.style.strokeDashoffset = String(offset);
      ringProgress.classList.toggle("is-break", state.phase === "break");
      const formatted = formatMMSS(state.remainingSec);
      timerDisplay.textContent = formatted;

      if (fsRingProgress) {
        fsRingProgress.style.strokeDashoffset = String(FS_RING_CIRCUMFERENCE * (1 - clampedRatio));
        fsRingProgress.classList.toggle("is-break", state.phase === "break");
      }
      if (fsTimerDisplay) {
        fsTimerDisplay.textContent = formatted;
      }
    }

    function updateTimerUI() {
      const phaseLabelMap = {
        idle: "Hazır",
        focus: state.running ? "Odak Aktif" : "Duraklatıldı",
        break: state.running ? "Mola Aktif" : "Mola Duraklatıldı",
      };

      phaseBadge.textContent = state.eyeRestActive
        ? "20-20-20 Göz Molası"
        : phaseLabelMap[state.phase] || "Hazır";
      phaseBadge.dataset.phase = state.eyeRestActive ? "eye-rest" : state.phase;

      timerSubLabel.textContent =
        state.phase === "break"
          ? `Mola · ${state.breakMin} dk`
          : `Odak · ${state.focusMin} dk / ${state.breakMin} dk mola`;

      timerSoftTag.hidden = !state.isSoftMode;
      eyeRestCountBadge.textContent = `👀 20-20-20: ${state.eyeRestCount}`;

      if (state.phase === "idle") {
        startPauseBtn.textContent = "Başlat";
        completeBtn.disabled = true;
      } else if (state.running) {
        startPauseBtn.textContent = "Duraklat";
        completeBtn.disabled = state.phase !== "focus";
      } else {
        startPauseBtn.textContent = "Devam Et";
        completeBtn.disabled = state.phase !== "focus";
      }

      updateRingUI();
      if (fsPhaseBadge) {
        fsPhaseBadge.textContent = phaseBadge.textContent;
        fsPhaseBadge.dataset.phase = phaseBadge.dataset.phase;
      }
      if (fsSubLabel) fsSubLabel.textContent = timerSubLabel.textContent;
      if (fsStartPauseBtn) fsStartPauseBtn.textContent = startPauseBtn.textContent;
      if (fsCompleteBtn) fsCompleteBtn.disabled = completeBtn.disabled;
      if (fsGoalPill) {
        const goalTxt = sessionGoalInput ? sessionGoalInput.value.trim() : "";
        if (goalTxt) {
          fsGoalPill.textContent = `🎯 ${goalTxt}`;
          fsGoalPill.hidden = false;
        } else {
          fsGoalPill.hidden = true;
        }
      }
      if (state.running && state.phase !== "idle") {
        const prefix = state.phase === "break" ? "Mola" : "Odak";
        document.title = `${formatMMSS(state.remainingSec)} · ${prefix} · LumiFlow`;
      } else {
        document.title = DEFAULT_DOC_TITLE;
      }
    }

    function applyRhythm(focusMin, breakMin, isSoftMode = false, presetKey = null) {
      if (state.phase !== "idle" || state.running) {
        stopMainInterval();
        state.phase = "idle";
        state.running = false;
        state.elapsedFocusSec = 0;
        state.nextEyeRestAtSec = EYE_REST_INTERVAL_SEC;
        state.sessionId = null;
      }

      state.focusMin = focusMin;
      state.breakMin = breakMin;
      state.isSoftMode = isSoftMode;
      state.totalPhaseSec = focusMin * 60;
      state.remainingSec = focusMin * 60;

      presetButtons.forEach((btn) => {
        const key = btn.dataset.preset;
        const active = presetKey
          ? key === presetKey
          : (focusMin === 25 && breakMin === 5 && key === "25-5") ||
            (focusMin === 45 && breakMin === 10 && key === "45-10") ||
            (!(focusMin === 25 && breakMin === 5) &&
              !(focusMin === 45 && breakMin === 10) &&
              key === "custom");
        btn.classList.toggle("is-active", active);
      });

      customFocusInput.value = String(focusMin);
      customBreakInput.value = String(breakMin);
      updateTimerUI();
    }

    function stopMainInterval() {
      if (state.mainIntervalId) {
        clearInterval(state.mainIntervalId);
        state.mainIntervalId = null;
      }
    }

    async function startBackendSession() {
      try {
        const res = await fetch("/api/sessions/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            time_slot: getTimeSlot(),
            planned_focus_min: state.focusMin,
            planned_break_min: state.breakMin,
            is_soft_mode: state.isSoftMode,
          }),
        });
        if (!res.ok) {
          throw new Error("Oturum sunucuya kaydedilemedi.");
        }
        const data = await res.json();
        state.sessionId = data.id;
        setStatus(timerStatus, `Odak oturumu başlatıldı (#${data.id}).`);
      } catch (err) {
        state.sessionId = null;
        setStatus(
          timerStatus,
          "Çevrimdışı mod: Zamanlayıcı yerel olarak çalışıyor.",
          false
        );
      }
    }

    async function completeBackendSession(actualFocusMin) {
      if (!state.sessionId) {
        const mascot = getMascot();
        if (mascot) {
          const rew = mascot.awardLocalSessionRewards
            ? mascot.awardLocalSessionRewards(actualFocusMin, state.eyeRestCount)
            : null;
          const rewardNote = rew
            ? ` +${rew.xpGained} XP ve Kızıl Pandan için ödül yiyecekler kazandın 🎋✨`
            : " Şimdi kısa bir mola ver 🌸";
          mascot.setMood(
            "happy",
            `${actualFocusMin} dakikalık odak bloğunu tamamladın!${rewardNote}`
          );
        }
        return;
      }

      const sessionId = state.sessionId;
      try {
        const res = await fetch(`/api/sessions/${sessionId}/complete`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            actual_focus_min: actualFocusMin,
            eye_rest_2020_count: state.eyeRestCount,
          }),
        });
        if (!res.ok) {
          throw new Error("Oturum tamamlanamadı.");
        }
        const data = await res.json();
        const mascot = getMascot();
        if (mascot) {
          if (data.pet && typeof mascot.renderPetUI === "function") {
            mascot.renderPetUI(data.pet);
          }
          mascot.setMood(data.mascot_mood, data.mascot_message);
        }
        if (Array.isArray(data.newly_earned_badges) && data.newly_earned_badges.length > 0) {
          window.dispatchEvent(
            new CustomEvent("lumi:badges-earned", {
              detail: { badges: data.newly_earned_badges },
            })
          );
        }
        window.dispatchEvent(new CustomEvent("lumi:data-updated"));
        setStatus(
          timerStatus,
          `Oturum #${sessionId} tamamlandı · ${actualFocusMin} dk odak, ${state.eyeRestCount} göz molası.`
        );
      } catch (err) {
        const mascot = getMascot();
        if (mascot && typeof mascot.awardLocalSessionRewards === "function") {
          mascot.awardLocalSessionRewards(actualFocusMin, state.eyeRestCount);
          mascot.setMood(
            "happy",
            `${actualFocusMin} dk odak tamamlandı! Kızıl Pandan için ödüller çantana eklendi 🎋`
          );
        }
        setStatus(timerStatus, "Oturum yerel olarak tamamlandı.", false);
      }
    }

    function startMainInterval() {
      stopMainInterval();
      const now = Date.now();
      state.lastTickAtMs = now;
      state.phaseEndAtMs = now + state.remainingSec * 1000;

      state.mainIntervalId = setInterval(() => {
        if (!state.running || state.eyeRestActive) return;

        const tickNow = Date.now();
        const deltaSec = Math.max(1, Math.round((tickNow - state.lastTickAtMs) / 1000));
        state.lastTickAtMs = tickNow;

        if (state.phase === "focus") {
          state.elapsedFocusSec += deltaSec;
        }
        state.remainingSec = Math.max(0, Math.ceil((state.phaseEndAtMs - tickNow) / 1000));

        // Her 20 dakikada bir 20-20-20 göz dinlendirme uyarısı (arka planda sekme kalsa bile kaçırmaz)
        if (
          state.phase === "focus" &&
          state.remainingSec > 0 &&
          state.elapsedFocusSec >= state.nextEyeRestAtSec
        ) {
          state.nextEyeRestAtSec += EYE_REST_INTERVAL_SEC;
          triggerEyeRest(true);
        }

        if (state.remainingSec <= 0) {
          state.remainingSec = 0;
          closeFullscreenTimer();
          updateTimerUI();
          handlePhaseComplete();
          return;
        }

        updateTimerUI();
      }, 500);
    }

    async function handlePhaseComplete() {
      stopMainInterval();
      state.running = false;
      playGentleChime(state.soundMuted);

      if (state.phase === "focus") {
        const actualMin = Math.max(1, Math.round(state.elapsedFocusSec / 60));
        await completeBackendSession(actualMin);

        // Otomatik olarak mola fazına geç
        state.phase = "break";
        state.totalPhaseSec = state.breakMin * 60;
        state.remainingSec = state.breakMin * 60;
        state.running = true;
        updateTimerUI();
        startMainInterval();
      } else if (state.phase === "break") {
        state.phase = "idle";
        state.totalPhaseSec = state.focusMin * 60;
        state.remainingSec = state.focusMin * 60;
        state.elapsedFocusSec = 0;
        updateTimerUI();

        promptReturnDifficulty(
          "Nefes",
          Math.min(1800, Math.max(10, state.breakMin * 60)),
          "Mola süren doldu! Mola sonrası işe geri dönüş ne kadar kolaydı?"
        );
      }
    }

    // 20-20-20 Göz Dinlendirme Akışı
    function stopEyeRestInterval() {
      if (state.eyeRestIntervalId) {
        clearInterval(state.eyeRestIntervalId);
        state.eyeRestIntervalId = null;
      }
    }

    function finishEyeRest(completed) {
      stopEyeRestInterval();
      state.eyeRestActive = false;
      eyeRestBanner.hidden = true;
      bs("clearActivity");
      bs("close");

      const mascot = getMascot();
      if (completed) {
        state.eyeRestCount += 1;
        playGentleChime(state.soundMuted);
        if (mascot) {
          mascot.setMood(
            state.phase === "focus" ? "focused" : "calm",
            "Harika! 20 saniyelik göz dinlendirme tamamlandı. Kaldığımız yerden devam edebiliriz ✨"
          );
        }
      } else if (mascot) {
        mascot.setMood(
          state.phase === "focus" ? "focused" : "calm",
          "Göz molası atlandı. İhtiyaç duyduğunda tekrar başlatabilirsin."
        );
      }

      if (state.eyeRestWasFocusRunning && state.phase === "focus") {
        state.running = true;
        startMainInterval();
      }
      state.eyeRestWasFocusRunning = false;
      updateTimerUI();
    }

    function triggerEyeRest(fromFocusInterval = false) {
      if (state.eyeRestActive) return;

      state.eyeRestWasFocusRunning = fromFocusInterval || state.running;
      if (state.running) {
        state.running = false;
        stopMainInterval();
      }

      state.eyeRestActive = true;
      state.eyeRestRemainingSec = EYE_REST_DURATION_SEC;
      state.eyeRestEndAtMs = Date.now() + EYE_REST_DURATION_SEC * 1000;
      eyeRestBanner.hidden = false;
      eyeRestCountdown.textContent = `${EYE_REST_DURATION_SEC} sn`;
      eyeRestProgressBar.style.width = "100%";

      const mascot = getMascot();
      if (mascot) {
        mascot.setMood(
          "gentle",
          "20 dakika doldu! Şimdi 20 saniye boyunca yaklaşık 6 metre uzağa bakarak gözlerini dinlendir 👀"
        );
      }
      updateTimerUI();
      bs("open", { mode: "eye-rest", countdownText: `${EYE_REST_DURATION_SEC} sn`, isEyeRest: true });

      stopEyeRestInterval();
      state.eyeRestIntervalId = setInterval(() => {
        const rem = Math.max(0, Math.ceil((state.eyeRestEndAtMs - Date.now()) / 1000));
        state.eyeRestRemainingSec = rem;
        const pct = Math.max(0, (rem / EYE_REST_DURATION_SEC) * 100);
        eyeRestCountdown.textContent = `${rem} sn`;
        eyeRestProgressBar.style.width = `${pct}%`;
        bs("updateStep", `${rem} sn`, pct);

        if (rem <= 0) {
          finishEyeRest(true);
        }
      }, 150);
    }

    // Mikro Mola Kartları & Geri Dönüş Sorusu
    function stopBreakInterval() {
      if (state.breakIntervalId) {
        clearInterval(state.breakIntervalId);
        state.breakIntervalId = null;
      }
    }

    function clearActiveBreakCards() {
      microBreakCards.forEach((card) => card.classList.remove("is-active"));
    }

    function promptReturnDifficulty(breakType, durationSec, mascotPrompt) {
      state.pendingReturnBreak = { breakType, durationSec };
      returnFeedbackPanel.hidden = false;
      returnButtons.forEach((btn) => {
        btn.disabled = false;
      });
      bs("showReturnPrompt");
      const mascot = getMascot();
      if (mascot) {
        mascot.setMood("gentle", mascotPrompt);
      }
    }

    function finishMicroBreak(cancelled = false) {
      stopBreakInterval();
      const finished = state.activeBreak;
      state.activeBreak = null;
      activeBreakPanel.hidden = true;
      clearActiveBreakCards();
      bs("clearActivity");

      if (cancelled || !finished) {
        bs("close");
        setStatus(breakStatus, "Mikro mola iptal edildi.");
        return;
      }

      playGentleChime(state.soundMuted);
      promptReturnDifficulty(
        finished.breakType,
        finished.durationSec,
        "Mola süren doldu! Mola sonrası işe geri dönüş ne kadar kolaydı?"
      );
    }

    function startMicroBreak(cardEl) {
      const breakType = cardEl.dataset.breakType;
      const durationSec = Number(cardEl.dataset.duration) || 45;
      const title = cardEl.dataset.title || breakType;
      const guide = cardEl.dataset.guide || "";

      stopBreakInterval();
      clearActiveBreakCards();
      cardEl.classList.add("is-active");
      returnFeedbackPanel.hidden = true;
      setStatus(breakStatus, "");

      state.activeBreak = {
        breakType,
        durationSec,
        remainingSec: durationSec,
        endAtMs: Date.now() + durationSec * 1000,
        title,
      };

      activeBreakPanel.hidden = false;
      activeBreakTitle.textContent = title;
      activeBreakGuide.textContent = guide;
      activeBreakCountdown.textContent = formatMMSS(durationSec);
      activeBreakProgressBar.style.width = "100%";

      const mascot = getMascot();
      if (mascot) mascot.setMood("gentle", `${title} molası başladı (${durationSec} sn). Lumi seninle 🌿`);
      bs("open", { breakType, title, guideText: guide, countdownText: formatMMSS(durationSec) });

      state.breakIntervalId = setInterval(() => {
        if (!state.activeBreak) return;
        const rem = Math.max(0, Math.ceil((state.activeBreak.endAtMs - Date.now()) / 1000));
        state.activeBreak.remainingSec = rem;
        const pct = (rem / state.activeBreak.durationSec) * 100;
        activeBreakCountdown.textContent = formatMMSS(rem);
        activeBreakProgressBar.style.width = `${pct}%`;
        bs("updateStep", formatMMSS(rem), pct);

        if (rem <= 0) {
          finishMicroBreak(false);
        }
      }, 150);
    }

    async function submitReturnDifficulty(difficulty) {
      if (!state.pendingReturnBreak) return;

      const { breakType, durationSec } = state.pendingReturnBreak;
      returnButtons.forEach((btn) => {
        btn.disabled = true;
      });
      setStatus(breakStatus, "Mola geri bildirimi kaydediliyor...");

      try {
        const res = await fetch("/api/breaks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            session_id: state.sessionId || null,
            time_slot: getTimeSlot(),
            break_type: breakType,
            duration_sec: durationSec,
            return_difficulty: difficulty,
          }),
        });
        if (!res.ok) {
          const errPayload = await res.json().catch(() => ({}));
          throw new Error(errPayload.detail || "Mola kaydedilemedi.");
        }
        const data = await res.json();
        const mascot = getMascot();
        const hasBadges =
          Array.isArray(data.newly_earned_badges) &&
          data.newly_earned_badges.length > 0;
        if (mascot) {
          mascot.setMood(hasBadges ? "celebrate" : "calm", data.mascot_message);
        }
        if (hasBadges) {
          window.dispatchEvent(
            new CustomEvent("lumi:badges-earned", {
              detail: { badges: data.newly_earned_badges },
            })
          );
        }
        window.dispatchEvent(new CustomEvent("lumi:data-updated"));
        returnFeedbackPanel.hidden = true;
        bs("close");
        state.pendingReturnBreak = null;
        setStatus(
          breakStatus,
          `Mola kaydedildi (#${data.id}) · ${breakType} (${difficulty}).`
        );
      } catch (err) {
        returnButtons.forEach((btn) => {
          btn.disabled = false;
        });
        setStatus(
          breakStatus,
          err.message || "Sunucuya bağlanılamadı, tekrar deneyin.",
          true
        );
      }
    }

    // Event Listeners: Zamanlayıcı
    presetButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = btn.dataset.preset;
        if (preset === "custom") {
          customForm.hidden = !customForm.hidden;
          presetButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
          return;
        }
        customForm.hidden = true;
        const fMin = Number(btn.dataset.focus) || 25;
        const bMin = Number(btn.dataset.break) || 5;
        applyRhythm(fMin, bMin, false, preset);
        setStatus(timerStatus, `${fMin}/${bMin} ritmi seçildi.`);
      });
    });

    customForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fMin = Math.min(120, Math.max(5, Number(customFocusInput.value) || 25));
      const bMin = Math.min(60, Math.max(1, Number(customBreakInput.value) || 5));
      customForm.hidden = true;
      applyRhythm(fMin, bMin, false, "custom");
      setStatus(timerStatus, `Özel ritim uygulandı: ${fMin} dk odak / ${bMin} dk mola.`);
    });

    startPauseBtn.addEventListener("click", async () => {
      if (state.eyeRestActive) return;

      if (state.phase === "idle") {
        state.phase = "focus";
        state.totalPhaseSec = state.focusMin * 60;
        state.remainingSec = state.focusMin * 60;
        state.elapsedFocusSec = 0;
        state.nextEyeRestAtSec = EYE_REST_INTERVAL_SEC;
        state.eyeRestCount = 0;
        state.running = true;
        updateTimerUI();

        const mascot = getMascot();
        if (mascot) {
          const goalText = sessionGoalInput ? sessionGoalInput.value.trim() : "";
          if (goalText && activeMicroTaskPill && activeMicroTaskPill.hidden) {
            activeMicroTaskPill.textContent = `🎯 ${goalText}`;
            activeMicroTaskPill.title = goalText;
            activeMicroTaskPill.hidden = false;
          }
          mascot.setMood(
            state.isSoftMode ? "gentle" : "focused",
            goalText
              ? `"${goalText}" hedefiyle ${state.focusMin} dakikalık odak başladı. Yanındayım!`
              : `${state.focusMin} dakikalık odak oturumu başladı. Yanındayım!`
          );
        }
        await startBackendSession();
        startMainInterval();
        openFullscreenTimer();
        return;
      }

      state.running = !state.running;
      if (state.running) {
        startMainInterval();
        setStatus(timerStatus, "Zamanlayıcı devam ediyor.");
      } else {
        stopMainInterval();
        setStatus(timerStatus, "Zamanlayıcı duraklatıldı.");
      }
      updateTimerUI();
    });

    resetBtn.addEventListener("click", () => {
      closeFullscreenTimer();
      const wasActiveFocus = state.phase === "focus" && state.elapsedFocusSec >= 5;
      stopMainInterval();
      stopEyeRestInterval();
      state.eyeRestActive = false;
      eyeRestBanner.hidden = true;
      state.phase = "idle";
      state.running = false;
      state.elapsedFocusSec = 0;
      state.totalPhaseSec = state.focusMin * 60;
      state.remainingSec = state.focusMin * 60;
      state.sessionId = null;
      updateTimerUI();
      setStatus(timerStatus, "Zamanlayıcı sıfırlandı.");
      if (wasActiveFocus) {
        const mascot = getMascot();
        if (mascot && typeof mascot.triggerMoodEvent === "function") {
          mascot.triggerMoodEvent("session_aborted");
        }
      }
    });

    completeBtn.addEventListener("click", async () => {
      if (state.phase !== "focus") return;
      stopMainInterval();
      state.running = false;
      const actualMin = Math.max(0, Math.round(state.elapsedFocusSec / 60));
      await completeBackendSession(actualMin);
      state.phase = "idle";
      state.elapsedFocusSec = 0;
      state.totalPhaseSec = state.focusMin * 60;
      state.remainingSec = state.focusMin * 60;
      updateTimerUI();
    });

    eyeRestQuickBtn.addEventListener("click", () => {
      triggerEyeRest(false);
    });

    eyeRestSkipBtn.addEventListener("click", () => {
      finishEyeRest(false);
    });

    // Event Listeners: Mikro Mola Kartları
    microBreakCards.forEach((card) => {
      card.addEventListener("click", () => {
        startMicroBreak(card);
      });
    });

    activeBreakFinishBtn.addEventListener("click", () => {
      finishMicroBreak(false);
    });

    activeBreakCancelBtn.addEventListener("click", () => {
      finishMicroBreak(true);
    });

    returnButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const difficulty = btn.dataset.difficulty;
        if (difficulty) {
          submitReturnDifficulty(difficulty);
        }
      });
    });

    // Check-in önerisi geldiğinde ritmi otomatik uyarla
    window.addEventListener("lumi:recommendation", (event) => {
      const rec = event.detail && event.detail.recommendation;
      if (!rec) return;
      if (state.phase === "idle") {
        customForm.hidden = true;
        applyRhythm(
          Number(rec.focus_min) || 25,
          Number(rec.break_min) || 5,
          Boolean(rec.soft_mode_active)
        );
        setStatus(
          timerStatus,
          `Önerilen ritim yüklendi: ${rec.focus_min} dk odak / ${rec.break_min} dk mola.`
        );
      }
    });

    window.addEventListener("lumi:micro-task-selected", (event) => {
      if (!activeMicroTaskPill) return;
      const task = event.detail && event.detail.task;
      if (task) {
        activeMicroTaskPill.textContent = `🌸 ${task}`;
        activeMicroTaskPill.title = task;
        activeMicroTaskPill.hidden = false;
      } else {
        activeMicroTaskPill.textContent = "";
        activeMicroTaskPill.hidden = true;
      }
    });

    if (soundToggleBtn) {
      soundToggleBtn.addEventListener("click", () => {
        state.soundMuted = !state.soundMuted;
        localStorage.setItem(SOUND_STORAGE_KEY, state.soundMuted ? "1" : "0");
        syncSoundBtnUI();
      });
    }

    if (ambientToggleBtn) {
      ambientToggleBtn.addEventListener("click", toggleAmbientSound);
    }

    if (timerFullscreenBtn) {
      timerFullscreenBtn.addEventListener("click", openFullscreenTimer);
    }
    if (fsExitBtn) {
      fsExitBtn.addEventListener("click", closeFullscreenTimer);
    }
    if (fsStartPauseBtn) {
      fsStartPauseBtn.addEventListener("click", () => startPauseBtn.click());
    }
    if (fsAmbientBtn) {
      fsAmbientBtn.addEventListener("click", toggleAmbientSound);
    }
    if (fsCompleteBtn) {
      fsCompleteBtn.addEventListener("click", () => {
        closeFullscreenTimer();
        completeBtn.click();
      });
    }
    if (fsResetBtn) {
      fsResetBtn.addEventListener("click", () => resetBtn.click());
    }
    bs("setCallbacks", { onDone: (e) => e && finishEyeRest(true) });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && fsOverlay && !fsOverlay.hidden && !bs("isOpen")) closeFullscreenTimer(); });

    // İlk yükleme
    syncSoundBtnUI();
    updateTimerUI();
  });
})();
