/**
 * LumiFlow Kızıl Panda Maskot & Besleme Motoru
 * Kullanıcının paylaştığı Kızıl Panda fotoğrafını dinamik duygu ifadeleri,
 * seviye/XP, tokluk/mutluluk barları ve besleme sistemiyle yönetir.
 */

const PET_STORAGE_KEY = "lumiflow_pet_state_v1";

const MOOD_META = {
  calm: { label: "Sakin & Dengeli", badge: "🌿" },
  focused: { label: "Derin Odak", badge: "🎯" },
  gentle: { label: "Şefkatli & Yumuşak", badge: "🌸" },
  happy: { label: "Çok Mutlu!", badge: "😊" },
  celebrate: { label: "Kutlama Zamanı!", badge: "🎉" },
  sad: { label: "Biraz Üzgün & Aç", badge: "🥺" },
  angry: { label: "Küstüm / Kızgın!", badge: "😤" },
  eating: { label: "Keyifle Yiyor!", badge: "😋" },
};

const DEFAULT_PET_STATE = {
  pet_name: "Lumi",
  level: 1,
  xp: 20,
  xp_to_next: 100,
  hunger: 65,
  happiness: 75,
  mood: "calm",
  bamboo_count: 2,
  apple_count: 1,
  berry_count: 0,
  total_feeds: 0,
};

const LOCAL_FOOD_CFG = {
  bamboo: {
    key: "bamboo_count",
    label: "Taze Bambu Yaprağı",
    hunger: 20,
    happiness: 12,
    xp: 15,
    emoji: "🎋",
    reaction: "Kıtır kıtır taze bambu! Kızıl Pandan Lumi çok mutlu oldu 🎋✨",
  },
  apple: {
    key: "apple_count",
    label: "Tatlı Kırmızı Elma",
    hunger: 30,
    happiness: 20,
    xp: 25,
    emoji: "🍎",
    reaction: "Mis gibi elma! Lumi yanaklarını şişirip keyifle çiğniyor 🍎💛",
  },
  berry: {
    key: "berry_count",
    label: "Altın Çilek",
    hunger: 45,
    happiness: 30,
    xp: 45,
    emoji: "🍓",
    reaction: "Vay canına, Altın Çilek! Lumi sevinçten zıplıyor 🍓🌟",
  },
};

class LumiMascot {
  constructor({ stageEl, bubbleEl, moodTagEl }) {
    this.stageEl = stageEl;
    this.bubbleEl = bubbleEl;
    this.moodTagEl = moodTagEl;
    this.currentMood = "calm";
    this._bubbleTimer = null;
    this.petState = this._loadLocalPet();
    this.fox3d = window.Fox3DStage && this.stageEl ? new window.Fox3DStage(this.stageEl) : null;
  }

  spawnParticles(emoji = "💜", count = 4) {
    const layer = document.getElementById("foxParticleLayer");
    if (!layer) return;
    for (let i = 0; i < count; i += 1) {
      const span = document.createElement("span");
      span.className = "fox-float-particle";
      span.textContent = emoji;
      span.style.left = `${22 + Math.random() * 56}%`;
      span.style.animationDelay = `${i * 0.08}s`;
      layer.appendChild(span);
      setTimeout(() => span.remove(), 1450);
    }
  }

  _loadLocalPet() {
    try {
      const raw = localStorage.getItem(PET_STORAGE_KEY);
      if (raw) {
        return { ...DEFAULT_PET_STATE, ...JSON.parse(raw) };
      }
    } catch (_) {
      // ignore
    }
    return { ...DEFAULT_PET_STATE };
  }

  _saveLocalPet(pet) {
    this.petState = { ...pet };
    try {
      localStorage.setItem(PET_STORAGE_KEY, JSON.stringify(this.petState));
    } catch (_) {
      // ignore
    }
  }

  setMood(mood, message) {
    const safeMood = MOOD_META[mood] ? mood : "calm";
    this.currentMood = safeMood;

    if (this.stageEl) {
      this.stageEl.dataset.mood = safeMood;
    }
    if (this.fox3d) {
      this.fox3d.setMood(safeMood);
    }

    if (this.moodTagEl) {
      const meta = MOOD_META[safeMood];
      this.moodTagEl.textContent = `${meta.badge} ${meta.label}`;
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
    }, 150);
  }

  renderPetUI(pet) {
    if (!pet) return;
    this._saveLocalPet(pet);

    const levelEl = document.getElementById("petLevelBadge");
    const xpBarEl = document.getElementById("petXpBar");
    const xpTextEl = document.getElementById("petXpText");
    const hungerValEl = document.getElementById("petHungerVal");
    const hungerBarEl = document.getElementById("petHungerBar");
    const happyValEl = document.getElementById("petHappinessVal");
    const happyBarEl = document.getElementById("petHappinessBar");

    const bambooEl = document.getElementById("foodCountBamboo");
    const appleEl = document.getElementById("foodCountApple");
    const berryEl = document.getElementById("foodCountBerry");

    const xpToNext = pet.xp_to_next || pet.level * 100 || 100;
    const xpPct = Math.min(100, Math.round(((pet.xp || 0) / xpToNext) * 100));

    if (levelEl) levelEl.textContent = `🌟 Seviye ${pet.level}`;
    if (xpBarEl) xpBarEl.style.width = `${xpPct}%`;
    if (xpTextEl) xpTextEl.textContent = `${pet.xp} / ${xpToNext} XP`;

    if (hungerValEl) hungerValEl.textContent = `${pet.hunger}%`;
    if (hungerBarEl) {
      hungerBarEl.style.width = `${pet.hunger}%`;
      hungerBarEl.classList.toggle("is-low", pet.hunger < 35);
    }
    if (happyValEl) happyValEl.textContent = `${pet.happiness}%`;
    if (happyBarEl) {
      happyBarEl.style.width = `${pet.happiness}%`;
      happyBarEl.classList.toggle("is-low", pet.happiness < 35);
    }

    if (bambooEl) bambooEl.textContent = String(pet.bamboo_count || 0);
    if (appleEl) appleEl.textContent = String(pet.apple_count || 0);
    if (berryEl) berryEl.textContent = String(pet.berry_count || 0);

    document.querySelectorAll(".food-btn").forEach((btn) => {
      const fType = btn.dataset.food;
      const cfg = LOCAL_FOOD_CFG[fType];
      if (!cfg) return;
      const count = Number(pet[cfg.key] || 0);
      btn.disabled = count <= 0;
    });
  }

  async syncPetFromServer() {
    try {
      const res = await fetch("/api/mascot/state");
      if (!res.ok) throw new Error("offline");
      const pet = await res.json();
      this.renderPetUI(pet);
      if (pet.mood === "sad" || pet.mood === "angry") {
        this.setMood(
          pet.mood,
          pet.mood === "angry"
            ? "Kızıl Pandan birazcık küstü! Onu sev ya da bir bambu ile besle 😤🎋"
            : "Karnım biraz acıktı, bir odak bloğu tamamlayıp beni besler misin? 🥺"
        );
      }
    } catch (_) {
      this.renderPetUI(this.petState);
    }
  }

  async feed(foodType) {
    const cfg = LOCAL_FOOD_CFG[foodType];
    if (!cfg) return;

    try {
      const res = await fetch("/api/mascot/feed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ food_type: foodType }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        if (res.status === 400 && err.detail) {
          this.setMood("sad", err.detail);
          return;
        }
        throw new Error("offline");
      }
      const data = await res.json();
      if (this.fox3d) this.fox3d.triggerEat();
      this.spawnParticles(cfg.emoji, 5);
      this.setMood("eating", data.mascot_message);
      this.renderPetUI(data.pet);
      setTimeout(() => {
        this.setMood(data.mascot_mood);
      }, 1300);
    } catch (_) {
      // Çevrimdışı yedek besleme
      const pet = { ...this.petState };
      if ((pet[cfg.key] || 0) <= 0) {
        this.setMood("sad", `Envanterde ${cfg.label} kalmadı! Odak oturumu tamamlayarak kazanabilirsin.`);
        return;
      }
      pet[cfg.key] -= 1;
      pet.hunger = Math.min(100, pet.hunger + cfg.hunger);
      pet.happiness = Math.min(100, pet.happiness + cfg.happiness);
      pet.xp += cfg.xp;
      pet.total_feeds += 1;
      let leveledUp = false;
      while (pet.xp >= pet.level * 100) {
        pet.xp -= pet.level * 100;
        pet.level += 1;
        leveledUp = true;
      }
      pet.xp_to_next = pet.level * 100;
      pet.mood = leveledUp ? "celebrate" : "happy";

      this.renderPetUI(pet);
      if (this.fox3d) this.fox3d.triggerEat();
      this.spawnParticles(cfg.emoji, 5);
      const msg = leveledUp ? `Seviye ${pet.level} oldu! 🎉 ${cfg.reaction}` : cfg.reaction;
      this.setMood("eating", msg);
      setTimeout(() => {
        this.setMood(pet.mood);
      }, 1300);
    }
  }

  async triggerMoodEvent(eventType) {
    try {
      const res = await fetch("/api/mascot/mood-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event_type: eventType }),
      });
      if (!res.ok) throw new Error("offline");
      const data = await res.json();
      if (eventType === "pet") {
        if (this.fox3d) this.fox3d.triggerPet();
        this.spawnParticles("💜", 5);
      }
      this.renderPetUI(data.pet);
      this.setMood(data.mascot_mood, data.mascot_message);
    } catch (_) {
      const pet = { ...this.petState };
      if (eventType === "pet") {
        if (this.fox3d) this.fox3d.triggerPet();
        this.spawnParticles("💜", 5);
        pet.happiness = Math.min(100, pet.happiness + 4);
        pet.mood = pet.happiness >= 60 ? "happy" : "calm";
        this.renderPetUI(pet);
        this.setMood(pet.mood, "Lumi başını okşamanı çok sevdi! Mırıl mırıl keyfi yerine geldi 🐾💜");
      } else {
        pet.happiness = Math.max(0, pet.happiness - 12);
        pet.mood = "angry";
        this.renderPetUI(pet);
        this.setMood("angry", "Hey! Odak oturumunu yarıda bıraktın, Kızıl Pandan birazcık küstü 😤🎋");
      }
    }
  }

  awardLocalSessionRewards(actualFocusMin, eyeRestCount) {
    const pet = { ...this.petState };
    const bamboo = actualFocusMin >= 5 ? (actualFocusMin >= 45 ? 2 : 1) : 0;
    const apple = actualFocusMin >= 25 ? 1 : 0;
    const berry = actualFocusMin >= 45 ? 1 : 0;
    const xpGained = Math.max(5, actualFocusMin) + eyeRestCount * 5;

    pet.bamboo_count += bamboo;
    pet.apple_count += apple;
    pet.berry_count += berry;
    pet.xp += xpGained;
    pet.hunger = Math.max(0, pet.hunger - 5);
    pet.happiness = Math.min(100, pet.happiness + 10);
    while (pet.xp >= pet.level * 100) {
      pet.xp -= pet.level * 100;
      pet.level += 1;
    }
    pet.xp_to_next = pet.level * 100;
    pet.mood = "happy";
    this.renderPetUI(pet);
    return { xpGained, bamboo, apple, berry };
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const foodButtons = document.querySelectorAll(".food-btn");
  const patBtn = document.getElementById("petActionBtn");
  const danceBtn = document.getElementById("foxDanceBtn");
  const spinBtn = document.getElementById("foxSpinBtn");
  const previewButtons = document.querySelectorAll(".mood-pill-btn");

  foodButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (window.lumiApp && window.lumiApp.mascot) {
        window.lumiApp.mascot.feed(btn.dataset.food);
      }
    });
  });

  if (patBtn) {
    patBtn.addEventListener("click", () => {
      if (window.lumiApp && window.lumiApp.mascot) {
        window.lumiApp.mascot.triggerMoodEvent("pet");
      }
    });
  }

  if (danceBtn) {
    danceBtn.addEventListener("click", () => {
      const mascot = window.lumiApp && window.lumiApp.mascot;
      if (mascot && mascot.fox3d) {
        mascot.fox3d.triggerPlay();
        mascot.spawnParticles("✨", 4);
        mascot.setMood("happy", "Yaşasın! Birlikte oyun oynamak harika hissettiriyor 🦊✨");
      }
    });
  }

  if (spinBtn) {
    spinBtn.addEventListener("click", () => {
      const mascot = window.lumiApp && window.lumiApp.mascot;
      if (mascot && mascot.fox3d) {
        mascot.fox3d.triggerSpin();
        mascot.spawnParticles("🌀", 3);
        mascot.say("Vuhuu! 360° dönüş tamamlandı 🌀🦊");
      }
    });
  }

  previewButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mood = btn.dataset.previewMood;
      const mascot = window.lumiApp && window.lumiApp.mascot;
      if (!mascot) return;
      const msgMap = {
        happy: "Çok mutluyum! Birlikte harika bir odak ritmi yakaladık 😊✨",
        celebrate: "Kutlama zamanı! Hedeflerine bir adım daha yaklaştın 🎉🦊",
        sad: "Birazcık üzgünüm ve karnım acıktı... Bana bir bambu verir misin? 🥺🎋",
        angry: "Hımm! Odak bloğunu yarıda bırakınca birazcık kızgın olabiliyorum 😤💢",
      };
      mascot.setMood(mood, msgMap[mood] || "");
    });
  });

  // İlk senkronizasyon (checkin.js lumiApp'i kurduktan hemen sonra)
  setTimeout(() => {
    if (window.lumiApp && window.lumiApp.mascot) {
      window.lumiApp.mascot.syncPetFromServer();
    }
  }, 60);
});

window.LumiMascot = LumiMascot;
