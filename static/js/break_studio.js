/**
 * LumiFlow Tam Ekran Rehberli Mola & Göz Dinlendirme Stüdyosu
 * 3D Mor Tilki Lumi ile birlikte nefes alma, esneme ve 20-20-20 göz dinlendirme akışını yönetir.
 */

(() => {
  class BreakStudioController {
    constructor() {
      this.overlay = null;
      this.fox = null;
      this.mode = null;
      this.isEyeRest = false;
      this.startedAtMs = 0;
      this.handlers = { onDone: null, onSkip: null, onReturn: null };
      this._ensureDom();
    }

    _ensureDom() {
      if (this.overlay) return;
      if (!document.querySelector('link[href="/static/css/break_studio.css"]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "/static/css/break_studio.css";
        document.head.appendChild(link);
      }
      const el = document.createElement("div");
      el.id = "fullscreenBreakOverlay";
      el.className = "fs-break-overlay";
      el.hidden = true;
      el.setAttribute("role", "dialog");
      el.setAttribute("aria-modal", "true");
      el.setAttribute("aria-label", "Lumi ile Tam Ekran Mola");
      el.innerHTML = `
        <div class="fs-timer-topbar">
          <div id="fsBreakBrandPill" class="fs-brand-pill">👀 20-20-20 Göz Dinlendirme</div>
          <span id="fsBreakPhaseBadge" class="phase-badge" data-phase="break">Lumi ile Birlikte</span>
          <button id="fsBreakMinimizeBtn" type="button" class="fs-exit-btn" title="Tam ekrandan küçült (ESC)">✕ Küçült (ESC)</button>
        </div>
        <div class="fs-break-center">
          <div id="fsBreakCuePill" class="fs-break-cue-pill">👀 6 metre uzağa bak · Lumi ile gözlerini dinlendir</div>
          <div class="fs-break-stage-wrap">
            <div id="fsBreakAura" class="fs-break-aura" aria-hidden="true"></div>
            <div id="fsBreakMascotStage" class="fs-break-mascot-stage" role="region" aria-label="3D Mor Tilki Lumi Mola Rehberi"></div>
          </div>
          <div class="fs-break-timer-block">
            <div id="fsBreakCountdown" class="fs-break-countdown">20 sn</div>
            <p id="fsBreakGuideText" class="fs-break-guide"></p>
            <div class="fs-break-progress-track"><div id="fsBreakProgressBar" class="fs-break-progress-bar"></div></div>
          </div>
          <div id="fsBreakControls" class="fs-controls">
            <button id="fsBreakDoneBtn" type="button" class="primary-btn fs-main-btn">✓ Tamamla</button>
            <button id="fsBreakSkipBtn" type="button" class="ghost-btn fs-ctrl-btn">Atla</button>
          </div>
          <div id="fsBreakReturnPanel" class="fs-break-return-panel" hidden>
            <p class="fs-break-return-prompt">🦊 Lumi soruyor: <strong>"Mola sonrası işe geri dönüş ne kadar kolaydı?"</strong></p>
            <div class="return-btn-group" role="group" aria-label="Mola sonrası işe geri dönüş zorluğu">
              <button type="button" class="return-btn fs-return-btn" data-difficulty="Kolay">🌿 Kolay</button>
              <button type="button" class="return-btn fs-return-btn" data-difficulty="Orta">🌤️ Orta</button>
              <button type="button" class="return-btn fs-return-btn" data-difficulty="Zor">🌊 Zor</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(el);
      this.overlay = el;
      this.brandPill = el.querySelector("#fsBreakBrandPill");
      this.cuePill = el.querySelector("#fsBreakCuePill");
      this.aura = el.querySelector("#fsBreakAura");
      this.stageEl = el.querySelector("#fsBreakMascotStage");
      this.countdownEl = el.querySelector("#fsBreakCountdown");
      this.guideEl = el.querySelector("#fsBreakGuideText");
      this.progressEl = el.querySelector("#fsBreakProgressBar");
      this.controlsEl = el.querySelector("#fsBreakControls");
      this.doneBtn = el.querySelector("#fsBreakDoneBtn");
      this.skipBtn = el.querySelector("#fsBreakSkipBtn");
      this.returnPanel = el.querySelector("#fsBreakReturnPanel");
      this.returnBtns = el.querySelectorAll(".fs-return-btn");

      el.querySelector("#fsBreakMinimizeBtn").addEventListener("click", () => this.close());
      this.doneBtn.addEventListener("click", () => {
        if (this.handlers.onDone) this.handlers.onDone(this.isEyeRest);
        else if (!this.isEyeRest) document.getElementById("activeBreakFinishBtn")?.click();
      });
      this.skipBtn.addEventListener("click", () => {
        if (this.isEyeRest) document.getElementById("eyeRestSkipBtn")?.click();
        else document.getElementById("activeBreakCancelBtn")?.click();
      });
      this.returnBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const diff = btn.dataset.difficulty;
          if (!diff) return;
          document.querySelector(`#returnFeedbackPanel .return-btn[data-difficulty="${diff}"]`)?.click();
        });
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && this.isOpen()) this.close();
      });
    }

    isOpen() {
      return Boolean(this.overlay && !this.overlay.hidden);
    }

    setCallbacks({ onDone, onSkip, onReturn }) {
      this.handlers = { onDone, onSkip, onReturn };
    }

    _syncMascotActivity(activity, phase = "inhale", progress = 0) {
      if (this.fox) this.fox.setBreakActivity(activity, phase, progress);
      const mascot = window.lumiApp ? window.lumiApp.mascot : null;
      if (mascot && mascot.fox3d) {
        mascot.fox3d.setBreakActivity(activity, phase, progress);
      }
    }

    open({ mode, breakType, title, brandText, guideText, countdownText, isEyeRest }) {
      this._ensureDom();
      const modeMap = { Nefes: "breath", Esneme: "stretch", "Göz Dinlendirme": "eye-rest" };
      const iconMap = { Nefes: "🌬️", Esneme: "🧘", "Göz Dinlendirme": "👀" };
      this.mode = mode || modeMap[breakType] || "eye-rest";
      this.isEyeRest = Boolean(isEyeRest);
      this.startedAtMs = Date.now();
      const cfg = window.LumiPetConfig || { species: "fox", name: "Lumi", emoji: "🦊" };
      this.brandPill.textContent = brandText || (isEyeRest ? "👀 20-20-20 Göz Dinlendirme" : `${iconMap[breakType] || "🌿"} ${title || breakType}`);
      const badgeEl = this.overlay.querySelector("#fsBreakPhaseBadge");
      if (badgeEl) badgeEl.textContent = `${cfg.name} ile Birlikte`;
      this.guideEl.textContent = guideText || `20 saniye boyunca yaklaşık 6 metre uzağa bakarak ${cfg.name} ile gözlerini dinlendir.`;
      this.countdownEl.textContent = countdownText;
      this.progressEl.style.width = "100%";
      this.doneBtn.textContent = isEyeRest ? "✓ Tamamladım" : "✓ Molayı Bitir";
      this.skipBtn.textContent = isEyeRest ? "Atla" : "Vazgeç";
      this.controlsEl.hidden = false;
      this.returnPanel.hidden = true;
      this.returnBtns.forEach((b) => { b.disabled = false; });

      this.overlay.hidden = false;
      document.body.style.overflow = "hidden";

      if (!this.fox && window.Fox3DStage && this.stageEl) {
        this.fox = new window.Fox3DStage(this.stageEl, cfg.species);
      }
      if (this.fox) {
        this.fox.setSpecies(cfg.species);
        this.fox.setMood("gentle");
        this.fox.resize();
      }
      this.updateStep(countdownText, 100);
    }

    updateStep(countdownText, pct) {
      if (countdownText !== undefined) this.countdownEl.textContent = countdownText;
      if (pct !== undefined) this.progressEl.style.width = `${pct}%`;

      const elapsedSec = Math.max(0, (Date.now() - this.startedAtMs) / 1000);
      if (this.mode === "breath") {
        const cycleSec = elapsedSec % 19;
        let phase = "inhale";
        let progress = 0;
        let cue = "🌬️ Burundan Nefes Al · 4 sn";
        if (cycleSec < 4) {
          phase = "inhale";
          progress = cycleSec / 4;
          cue = `🌬️ Burundan Nefes Al · ${Math.ceil(4 - cycleSec)} sn`;
        } else if (cycleSec < 11) {
          phase = "hold";
          progress = (cycleSec - 4) / 7;
          cue = `✨ Nefesini Tut · ${Math.ceil(11 - cycleSec)} sn`;
        } else {
          phase = "exhale";
          progress = (cycleSec - 11) / 8;
          cue = `🍃 Yavaşça Nefes Ver · ${Math.ceil(19 - cycleSec)} sn`;
        }
        this.cuePill.textContent = cue;
        this.aura.className = `fs-break-aura is-${phase}`;
        this._syncMascotActivity("breath", phase, progress);
      } else if (this.mode === "eye-rest") {
        const cues = [
          "👀 Yaklaşık 6 metre uzağa bak · Lumi ile gözlerini dinlendir",
          "✨ Gözlerini yavaşça kırp ve omuzlarını gevşet",
          "🌿 Ekrandan uzaklaşıp sabit bir noktaya yumuşakça odaklan",
        ];
        this.cuePill.textContent = cues[Math.floor(elapsedSec / 6) % cues.length];
        this.aura.className = "fs-break-aura is-eye-rest";
        this._syncMascotActivity("eye-rest");
      } else if (this.mode === "stretch") {
        const cues = [
          "🧘 Omuzlarını kulaklarından uzaklaştırıp geriye yuvarla",
          "🧘 Başını Lumi ile birlikte sağa nazikçe eğ",
          "🧘 Başını Lumi ile birlikte sola nazikçe eğ ve nefes al",
        ];
        this.cuePill.textContent = cues[Math.floor(elapsedSec / 7) % cues.length];
        this.aura.className = "fs-break-aura is-stretch";
        this._syncMascotActivity("stretch");
      }
    }

    showReturnPrompt() {
      this._syncMascotActivity(null);
      if (!this.isOpen()) return;
      this.controlsEl.hidden = true;
      this.cuePill.textContent = "✨ Mola Tamamlandı! Harika hissettirdi";
      this.countdownEl.textContent = "00:00";
      this.progressEl.style.width = "0%";
      this.aura.className = "fs-break-aura is-eye-rest";
      const cfg = window.LumiPetConfig || { name: "Lumi", emoji: "🦊" };
      const promptEl = this.returnPanel.querySelector(".fs-break-return-prompt");
      if (promptEl) {
        promptEl.innerHTML = `${cfg.emoji} <strong class="fs-ret-name"></strong> soruyor: <strong>"Mola sonrası işe geri dönüş ne kadar kolaydı?"</strong>`;
        promptEl.querySelector(".fs-ret-name").textContent = cfg.name;
      }
      this.returnPanel.hidden = false;
      this.returnBtns.forEach((b) => { b.disabled = false; });
      if (this.fox) this.fox.setMood("happy");
    }

    setReturnDisabled(disabled) {
      this.returnBtns.forEach((b) => { b.disabled = disabled; });
    }

    clearActivity() {
      this._syncMascotActivity(null);
    }

    close() {
      if (!this.overlay || this.overlay.hidden) return;
      this.overlay.hidden = true;
      const fsTimer = document.getElementById("fullscreenTimerOverlay");
      if (!fsTimer || fsTimer.hidden) {
        document.body.style.overflow = "";
      }
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    window.LumiBreakStudio = new BreakStudioController();
  });
})();
