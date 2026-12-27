/**
 * LumiFlow 3D Maskot Karakter Seçici & Özel İsimlendirme Modülü
 * Kullanıcı Tilki, Maymun, Ayı, Sincap, Panda veya Tavşan seçip isim verebilir.
 */

(() => {
  const SPECIES_KEY = "lumiflow_pet_species_v1";
  const NAME_KEY = "lumiflow_pet_name_v1";

  const SPECIES_LIST = [
    { id: "fox", label: "Tilki", emoji: "🦊" },
    { id: "monkey", label: "Maymun", emoji: "🐒" },
    { id: "bear", label: "Ayı", emoji: "🐻" },
    { id: "squirrel", label: "Sincap", emoji: "🐿️" },
    { id: "panda", label: "Panda", emoji: "🐼" },
    { id: "rabbit", label: "Tavşan", emoji: "🐰" },
  ];

  function getMeta(id) {
    return SPECIES_LIST.find((s) => s.id === id) || SPECIES_LIST[0];
  }

  function loadConfig() {
    let species = "fox";
    let name = "Lumi";
    try {
      const s = localStorage.getItem(SPECIES_KEY);
      if (s && SPECIES_LIST.some((item) => item.id === s)) species = s;
      const n = localStorage.getItem(NAME_KEY);
      if (n && n.trim()) name = n.trim().slice(0, 20);
    } catch (_) {}
    const meta = getMeta(species);
    window.LumiPetConfig = { species, name, emoji: meta.emoji, label: meta.label };
    return window.LumiPetConfig;
  }

  function saveConfig(species, name) {
    const meta = getMeta(species);
    const cleanName = (name || "Lumi").trim().slice(0, 20) || "Lumi";
    try {
      localStorage.setItem(SPECIES_KEY, meta.id);
      localStorage.setItem(NAME_KEY, cleanName);
    } catch (_) {}
    window.LumiPetConfig = { species: meta.id, name: cleanName, emoji: meta.emoji, label: meta.label };
    return window.LumiPetConfig;
  }

  function applyToApp(cfg, announce = false) {
    const mascot = window.lumiApp ? window.lumiApp.mascot : null;
    if (mascot && mascot.fox3d) {
      mascot.fox3d.setSpecies(cfg.species);
      if (announce) {
        mascot.fox3d.triggerPlay();
        mascot.spawnParticles(cfg.emoji, 4);
        mascot.setMood("happy", `Merhaba! Ben ${cfg.label} dostun ${cfg.name}. Birlikte odaklanmaya hazırım! ${cfg.emoji}`);
      }
    }
    if (window.LumiBreakStudio && window.LumiBreakStudio.fox) {
      window.LumiBreakStudio.fox.setSpecies(cfg.species);
    }

    const hintEl = document.querySelector(".fox-stage-hint");
    if (hintEl) hintEl.textContent = `🖱️ 3D ${cfg.label} ${cfg.name}'yi döndürmek için sürükle`;

    const playIco = document.querySelector("#foxDanceBtn .btn-ico");
    if (playIco) playIco.textContent = cfg.emoji;

    const fsEnc = document.getElementById("fsMascotEncouragement");
    if (fsEnc) fsEnc.textContent = `${cfg.emoji} ${cfg.label} dostun ${cfg.name} seninle birlikte odaklanıyor...`;
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!document.querySelector('link[href="/static/css/pet_customizer.css"]')) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "/static/css/pet_customizer.css";
      document.head.appendChild(link);
    }

    const actionBar = document.querySelector(".fox-action-bar");
    const mascotCard = document.querySelector(".mascot-card");
    if (!mascotCard || !actionBar) return;

    let cfg = loadConfig();

    const box = document.createElement("div");
    box.className = "pet-customizer-box";
    box.setAttribute("aria-label", "Maskot Karakteri ve İsim Seçimi");
    box.innerHTML = `
      <div class="pet-name-row">
        <span id="petIdentityPill" class="pet-identity-pill"></span>
        <button id="petRenameToggleBtn" type="button" class="pet-rename-btn">✏️ İsim Ver</button>
      </div>
      <form id="petRenameForm" class="pet-rename-form" hidden>
        <input id="petRenameInput" type="text" class="pet-rename-input" maxlength="20" placeholder="Maskotuna isim ver..." aria-label="Maskot adı" />
        <button type="submit" class="pet-rename-save">Kaydet</button>
      </form>
      <div class="pet-species-grid" role="group" aria-label="3D Karakter Seçimi">
        ${SPECIES_LIST.map(
          (s) => `<button type="button" class="species-btn" data-species="${s.id}">${s.emoji} ${s.label}</button>`
        ).join("")}
      </div>
    `;

    mascotCard.insertBefore(box, actionBar);

    const identityPill = box.querySelector("#petIdentityPill");
    const renameToggleBtn = box.querySelector("#petRenameToggleBtn");
    const renameForm = box.querySelector("#petRenameForm");
    const renameInput = box.querySelector("#petRenameInput");
    const speciesBtns = box.querySelectorAll(".species-btn");

    function renderBox() {
      identityPill.innerHTML = `${cfg.emoji} <span class="pet-custom-name"></span> <span class="pet-species-tag">${cfg.label}</span>`;
      identityPill.querySelector(".pet-custom-name").textContent = cfg.name;
      renameInput.value = cfg.name;
      speciesBtns.forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.species === cfg.species);
      });
    }

    renderBox();

    speciesBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        cfg = saveConfig(btn.dataset.species, cfg.name);
        renderBox();
        applyToApp(cfg, true);
      });
    });

    renameToggleBtn.addEventListener("click", () => {
      renameForm.hidden = !renameForm.hidden;
      if (!renameForm.hidden) {
        renameInput.value = cfg.name;
        renameInput.focus();
        renameInput.select();
      }
    });

    renameForm.addEventListener("submit", (e) => {
      e.preventDefault();
      cfg = saveConfig(cfg.species, renameInput.value);
      renameForm.hidden = true;
      renderBox();
      applyToApp(cfg, true);
    });

    // checkin.js lumiApp'i başlattıktan hemen sonra seçili karakteri uygula
    setTimeout(() => applyToApp(cfg, false), 80);
  });
})();
