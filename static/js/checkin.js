/**
 * Başlangıç Check-in Kartı & Oturum Ritim Önerisi Akışı
 */

const ENERGY_LABELS = {
  1: "Çok Düşük",
  2: "Düşük",
  3: "Orta",
  4: "İyi",
  5: "Yüksek",
};

const FOCUS_LABELS = {
  1: "Dağınık",
  2: "Zorlanıyor",
  3: "Dengeli",
  4: "Net",
  5: "Derin",
};

function detectDefaultTimeSlot() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Sabah";
  if (hour >= 12 && hour < 17) return "Öğleden Sonra";
  if (hour >= 17 && hour < 22) return "Akşam";
  return "Gece";
}

function getGreetingForSlot(slot) {
  switch (slot) {
    case "Sabah":
      return "Günaydın! Yeni güne nazikçe başlayalım. Şu an enerjin ve odağın nasıl?";
    case "Öğleden Sonra":
      return "Öğleden sonra ritmine hoş geldin! Enerjini ve odağını tek tıkla paylaşır mısın?";
    case "Akşam":
      return "İyi akşamlar! Günün bu saatinde zihnine en uygun tempoyu birlikte seçelim.";
    default:
      return "Gece sessizliğinde buradayım. Kendini yormadan en uygun ritmi ayarlayalım.";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const mascot = new window.LumiMascot({
    stageEl: document.getElementById("mascotStage"),
    bubbleEl: document.getElementById("mascotBubble"),
    moodTagEl: document.getElementById("mascotMoodTag"),
  });

  const state = {
    timeSlot: detectDefaultTimeSlot(),
    energy: null,
    focus: null,
    selectedMicroTask: null,
    lastCheckinId: null,
  };

  async function loadTodaySummary() {
    const focusEl = document.getElementById("todayFocusMin");
    const sessionsEl = document.getElementById("todaySessions");
    const eyeEl = document.getElementById("todayEyeRests");
    const breaksEl = document.getElementById("todayBreaks");
    if (!focusEl) return;

    try {
      const res = await fetch("/api/today");
      if (!res.ok) return;
      const data = await res.json();
      focusEl.textContent = `${data.total_focus_min || 0} dk`;
      if (sessionsEl) sessionsEl.textContent = String(data.completed_sessions || 0);
      if (eyeEl) eyeEl.textContent = String(data.total_eye_rests || 0);
      if (breaksEl) breaksEl.textContent = String(data.total_breaks || 0);
    } catch (_) {
      // Çevrimdışı durumda sessizce geç
    }
  }

  window.lumiApp = {
    mascot,
    getTimeSlot: () => state.timeSlot,
  };

  const slotButtons = document.querySelectorAll(".slot-btn");
  const energyButtons = document.querySelectorAll('[data-scale="energy"] .rate-btn');
  const focusButtons = document.querySelectorAll('[data-scale="focus"] .rate-btn');
  const submitBtn = document.getElementById("checkinSubmitBtn");
  const statusEl = document.getElementById("checkinStatus");
  const recPanel = document.getElementById("recommendationPanel");
  const recModeName = document.getElementById("recModeName");
  const recRhythmPill = document.getElementById("recRhythmPill");
  const softModeNotice = document.getElementById("softModeNotice");
  const microTasksWrap = document.getElementById("microTasksWrap");
  const microTaskList = document.getElementById("microTaskList");

  function syncSlotUI() {
    slotButtons.forEach((btn) => {
      const active = btn.dataset.slot === state.timeSlot;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function updateSubmitState() {
    submitBtn.disabled = !(state.energy && state.focus);
  }

  function previewMoodFromInputs() {
    if (!state.energy && !state.focus) return;
    if ((state.energy && state.energy <= 2) || (state.focus && state.focus <= 2)) {
      mascot.setMood(
        "gentle",
        "Düşük enerji veya odak hissettiğinde tempoyu yumuşatabiliriz; senin hızında ilerleyeceğiz."
      );
    } else if (state.energy >= 4 && state.focus >= 4) {
      mascot.setMood(
        "focused",
        "Harika bir odak potansiyeli görünüyor! Hazırsan önerini oluşturayım."
      );
    } else {
      mascot.setMood(
        "calm",
        "Dengeli bir başlangıç için harika. Puanlarını seçip ritmini alabilirsin."
      );
    }
  }

  slotButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.timeSlot = btn.dataset.slot;
      syncSlotUI();
      mascot.say(getGreetingForSlot(state.timeSlot));
      window.dispatchEvent(
        new CustomEvent("lumi:slot-changed", { detail: { timeSlot: state.timeSlot } })
      );
    });
  });

  energyButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.energy = Number(btn.dataset.value);
      energyButtons.forEach((item) => {
        const selected = Number(item.dataset.value) === state.energy;
        item.classList.toggle("is-selected", selected);
        item.classList.toggle("is-soft-level", selected && state.energy <= 2);
        item.setAttribute("aria-pressed", String(selected));
      });
      document.getElementById("energyHint").textContent = ENERGY_LABELS[state.energy];
      updateSubmitState();
      previewMoodFromInputs();
    });
  });

  focusButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.focus = Number(btn.dataset.value);
      focusButtons.forEach((item) => {
        const selected = Number(item.dataset.value) === state.focus;
        item.classList.toggle("is-selected", selected);
        item.classList.toggle("is-soft-level", selected && state.focus <= 2);
        item.setAttribute("aria-pressed", String(selected));
      });
      document.getElementById("focusHint").textContent = FOCUS_LABELS[state.focus];
      updateSubmitState();
      previewMoodFromInputs();
    });
  });

  function renderRecommendation(recommendation) {
    recPanel.hidden = false;
    const isSoft = Boolean(recommendation.soft_mode_active);
    recPanel.classList.toggle("is-soft", isSoft);
    if (softModeNotice) {
      softModeNotice.hidden = !isSoft;
    }
    recModeName.textContent = recommendation.mode_name;
    recRhythmPill.textContent = `${recommendation.focus_min} dk Odak · ${recommendation.break_min} dk Mola`;

    microTaskList.innerHTML = "";
    const tasks = Array.isArray(recommendation.micro_tasks) ? recommendation.micro_tasks : [];
    if (tasks.length > 0) {
      microTasksWrap.hidden = false;
      tasks.forEach((taskText) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "micro-task-chip";
        chip.textContent = taskText;
        chip.addEventListener("click", async () => {
          state.selectedMicroTask = taskText;
          microTaskList.querySelectorAll(".micro-task-chip").forEach((el) => {
            el.classList.toggle("is-chosen", el === chip);
          });
          mascot.say(`Harika seçim: "${taskText}" ile nazikçe başlayalım 🌸`);
          window.dispatchEvent(
            new CustomEvent("lumi:micro-task-selected", { detail: { task: taskText } })
          );
          if (state.lastCheckinId) {
            try {
              await fetch(`/api/checkin/${state.lastCheckinId}/micro-task`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ selected_micro_task: taskText }),
              });
            } catch (_) {
              // Ağ hatasında yerel seçim korunur
            }
          }
        });
        microTaskList.appendChild(chip);
      });
    } else {
      microTasksWrap.hidden = true;
      state.selectedMicroTask = null;
      window.dispatchEvent(
        new CustomEvent("lumi:micro-task-selected", { detail: { task: null } })
      );
    }
  }

  submitBtn.addEventListener("click", async () => {
    if (!state.energy || !state.focus) return;

    submitBtn.disabled = true;
    statusEl.classList.remove("is-error");
    statusEl.textContent = "Ritim önerin hazırlanıyor...";

    try {
      const response = await fetch("/api/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          time_slot: state.timeSlot,
          energy_level: state.energy,
          focus_score: state.focus,
          selected_micro_task: state.selectedMicroTask,
        }),
      });

      if (!response.ok) {
        const errPayload = await response.json().catch(() => ({}));
        throw new Error(errPayload.detail || "Check-in kaydedilemedi.");
      }

      const data = await response.json();
      state.lastCheckinId = data.id;
      const rec = data.recommendation;
      mascot.setMood(rec.mascot_mood, rec.mascot_message);
      renderRecommendation(rec);
      window.dispatchEvent(
        new CustomEvent("lumi:recommendation", {
          detail: { recommendation: rec, timeSlot: state.timeSlot },
        })
      );
      window.dispatchEvent(new CustomEvent("lumi:data-updated"));
      statusEl.textContent = `Check-in kaydedildi (#${data.id}) · ${data.time_slot}`;
    } catch (error) {
      statusEl.classList.add("is-error");
      statusEl.textContent =
        error.message || "Sunucuya bağlanılamadı. Veritabanının açık olduğundan emin olun.";
    } finally {
      updateSubmitState();
    }
  });

  window.addEventListener("lumi:data-updated", loadTodaySummary);

  // İlk açılış
  syncSlotUI();
  mascot.setMood("calm", getGreetingForSlot(state.timeSlot));
  updateSubmitState();
  loadTodaySummary();
});
