/**
 * LumiFlow Aktif Maskot Kontrolcüsü
 * 4 ruh hali (calm, focused, gentle, celebrate) ve konuşma balonu geçişleri.
 */

const MOOD_META = {
  calm: {
    label: "Sakin & Dengeli",
    bodyFill: "#EDE4FA",
    cheekFill: "#FADADD",
    glowColor: "#D8C7F0",
  },
  focused: {
    label: "Derin Odak",
    bodyFill: "#D8C7F0",
    cheekFill: "#F7C8D0",
    glowColor: "#B99CE4",
  },
  gentle: {
    label: "Şefkatli & Yumuşak Mod",
    bodyFill: "#FADADD",
    cheekFill: "#F7C8D0",
    glowColor: "#F7C8D0",
  },
  celebrate: {
    label: "Kutlama Zamanı!",
    bodyFill: "#EDE4FA",
    cheekFill: "#F7C8D0",
    glowColor: "#FADADD",
  },
};

function buildMascotSvg(mood) {
  const safeMood = MOOD_META[mood] ? mood : "calm";
  const palette = MOOD_META[safeMood];

  let eyesAndMouth = "";
  let extras = "";

  if (safeMood === "calm") {
    eyesAndMouth = `
      <path d="M52 72 Q58 67 64 72" fill="none" stroke="#3B2D4A" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M84 72 Q90 67 96 72" fill="none" stroke="#3B2D4A" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M67 86 Q74 92 81 86" fill="none" stroke="#3B2D4A" stroke-width="3" stroke-linecap="round"/>
    `;
    extras = `
      <circle cx="32" cy="46" r="3" fill="#D8C7F0" opacity="0.85"/>
      <circle cx="116" cy="52" r="2.5" fill="#FADADD" opacity="0.9"/>
    `;
  } else if (safeMood === "focused") {
    eyesAndMouth = `
      <circle cx="58" cy="71" r="4.8" fill="#3B2D4A"/>
      <circle cx="90" cy="71" r="4.8" fill="#3B2D4A"/>
      <circle cx="59.6" cy="69.4" r="1.6" fill="#FFFFFF"/>
      <circle cx="91.6" cy="69.4" r="1.6" fill="#FFFFFF"/>
      <path d="M51 62 L64 64" fill="none" stroke="#3B2D4A" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M97 62 L84 64" fill="none" stroke="#3B2D4A" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M68 86 Q74 89 80 86" fill="none" stroke="#3B2D4A" stroke-width="2.8" stroke-linecap="round"/>
    `;
    extras = `
      <path d="M74 22 L76.8 29 L84 31.5 L76.8 34 L74 41 L71.2 34 L64 31.5 L71.2 29 Z" fill="#B99CE4"/>
      <circle cx="116" cy="42" r="3" fill="#D8C7F0"/>
    `;
  } else if (safeMood === "gentle") {
    eyesAndMouth = `
      <path d="M52 70 Q58 75 64 70" fill="none" stroke="#3B2D4A" stroke-width="3" stroke-linecap="round"/>
      <path d="M84 70 Q90 75 96 70" fill="none" stroke="#3B2D4A" stroke-width="3" stroke-linecap="round"/>
      <path d="M69 86 Q74 90 79 86" fill="none" stroke="#3B2D4A" stroke-width="2.8" stroke-linecap="round"/>
    `;
    extras = `
      <path d="M112 42 C112 38 118 38 118 42 C118 38 124 38 124 42 C124 47 118 51 118 51 C118 51 112 47 112 42 Z" fill="#F7C8D0"/>
      <circle cx="30" cy="54" r="3" fill="#FADADD"/>
    `;
  } else {
    // celebrate
    eyesAndMouth = `
      <path d="M52 72 L58 65 L64 72" fill="none" stroke="#3B2D4A" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M84 72 L90 65 L96 72" fill="none" stroke="#3B2D4A" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M64 84 Q74 96 84 84 Z" fill="#F7C8D0" stroke="#3B2D4A" stroke-width="2.6" stroke-linejoin="round"/>
    `;
    extras = `
      <path d="M28 40 L30 45 L35 47 L30 49 L28 54 L26 49 L21 47 L26 45 Z" fill="#F7C8D0"/>
      <path d="M118 36 L120.5 42 L126.5 44 L120.5 46.5 L118 52 L115.5 46.5 L109.5 44 L115.5 42 Z" fill="#B99CE4"/>
      <circle cx="42" cy="28" r="2.8" fill="#D8C7F0"/>
      <circle cx="105" cy="28" r="2.8" fill="#FADADD"/>
    `;
  }

  return `
    <svg class="mascot-svg" viewBox="0 0 148 148" role="img" aria-label="Lumi maskot (${palette.label})">
      <defs>
        <radialGradient id="lumiGrad" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="65%" stop-color="${palette.bodyFill}"/>
          <stop offset="100%" stop-color="${palette.glowColor}"/>
        </radialGradient>
      </defs>
      <!-- Yumuşak gölge -->
      <ellipse cx="74" cy="126" rx="34" ry="8" fill="#3B2D4A" opacity="0.08"/>
      <!-- Lumi gövde -->
      <path d="M74 30 C102 30 118 52 118 78 C118 103 101 116 74 116 C47 116 30 103 30 78 C30 52 46 30 74 30 Z"
            fill="url(#lumiGrad)" stroke="#3B2D4A" stroke-width="2.4" stroke-opacity="0.16"/>
      <!-- Kulak / tepe kıvrımları -->
      <circle cx="46" cy="40" r="10" fill="${palette.bodyFill}"/>
      <circle cx="102" cy="40" r="10" fill="${palette.bodyFill}"/>
      <!-- Yanaklar -->
      <ellipse cx="47" cy="80" rx="7.5" ry="4.5" fill="${palette.cheekFill}" opacity="0.85"/>
      <ellipse cx="101" cy="80" rx="7.5" ry="4.5" fill="${palette.cheekFill}" opacity="0.85"/>
      ${eyesAndMouth}
      ${extras}
    </svg>
  `;
}

class LumiMascot {
  constructor({ stageEl, bubbleEl, moodTagEl }) {
    this.stageEl = stageEl;
    this.bubbleEl = bubbleEl;
    this.moodTagEl = moodTagEl;
    this.currentMood = "calm";
    this._bubbleTimer = null;
  }

  setMood(mood, message) {
    const safeMood = MOOD_META[mood] ? mood : "calm";
    this.currentMood = safeMood;

    if (this.stageEl) {
      this.stageEl.dataset.mood = safeMood;
      this.stageEl.innerHTML = buildMascotSvg(safeMood);
    }

    if (this.moodTagEl) {
      this.moodTagEl.textContent = MOOD_META[safeMood].label;
    }

    if (typeof message === "string" && message.trim().length > 0) {
      this.say(message);
    }
  }

  say(message) {
    if (!this.bubbleEl) return;

    if (this._bubbleTimer) {
      clearTimeout(this._bubbleTimer);
    }

    this.bubbleEl.classList.add("is-updating");
    this._bubbleTimer = setTimeout(() => {
      this.bubbleEl.textContent = message;
      this.bubbleEl.classList.remove("is-updating");
    }, 160);
  }
}

window.LumiMascot = LumiMascot;
