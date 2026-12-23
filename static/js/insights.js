/**
 * LumiFlow Faz 5: Rozet Kutlama Modalı, Rozet Galerisi & Haftalık Trend Ekranı
 * XSS güvenliği için tüm dinamik metinler textContent ile eklenir.
 */

(() => {
  const BADGE_ICONS = {
    seedling: "🌱",
    seed: "🌱",
    eye: "👀",
    moon: "🌙",
    ribbon: "🎀",
    sparkles: "✨",
    flame: "🔥",
    heart: "💜",
  };

  const DAY_NAMES_TR = {
    Monday: "Pazartesi",
    Tuesday: "Salı",
    Wednesday: "Çarşamba",
    Thursday: "Perşembe",
    Friday: "Cuma",
    Saturday: "Cumartesi",
    Sunday: "Pazar",
  };

  function getBadgeIcon(iconKey) {
    return BADGE_ICONS[iconKey] || "🌟";
  }

  function localizeDayName(dayName) {
    if (!dayName) return "";
    return DAY_NAMES_TR[dayName] || dayName;
  }

  function formatShortDate(dateStr) {
    if (!dateStr) return "-";
    const parts = String(dateStr).split("-");
    if (parts.length !== 3) return String(dateStr);
    return `${parts[2]}.${parts[1]}.${parts[0]}`;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const tabButtons = document.querySelectorAll(".view-tab-btn");
    const tabPanels = document.querySelectorAll(".tab-panel");
    const refreshBtn = document.getElementById("refreshTrendsBtn");

    const insightTextEl = document.getElementById("weeklyInsightText");
    const metricTotalFocus = document.getElementById("metricTotalFocus");
    const metricTotalSessions = document.getElementById("metricTotalSessions");
    const metricTotalEyeRests = document.getElementById("metricTotalEyeRests");
    const metricBadgeCount = document.getElementById("metricBadgeCount");

    const badgeSummaryPill = document.getElementById("badgeSummaryPill");
    const badgeGalleryGrid = document.getElementById("badgeGalleryGrid");
    const trendsStatus = document.getElementById("trendsStatus");
    const trendsTableBody = document.getElementById("weeklyTrendsTableBody");

    // Kutlama modalı elemanları
    const celebrationModal = document.getElementById("badgeCelebrationModal");
    const celebrationIcon = document.getElementById("celebrationBadgeIcon");
    const celebrationTitle = document.getElementById("celebrationBadgeTitle");
    const celebrationDesc = document.getElementById("celebrationBadgeDesc");
    const celebrationMascotMsg = document.getElementById("celebrationMascotMsg");
    const celebrationCloseBtn = document.getElementById("celebrationCloseBtn");

    const celebrationQueue = [];
    let isShowingModal = false;

    function switchTab(targetTab) {
      tabButtons.forEach((btn) => {
        const active = btn.dataset.tab === targetTab;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });
      tabPanels.forEach((panel) => {
        panel.hidden = panel.dataset.tabPanel !== targetTab;
      });
      if (targetTab === "trends") {
        loadWeeklyTrends();
      }
    }

    function showNextBadgeCelebration() {
      if (!celebrationModal || isShowingModal || celebrationQueue.length === 0) {
        return;
      }

      const badge = celebrationQueue.shift();
      isShowingModal = true;

      celebrationIcon.textContent = getBadgeIcon(badge.icon_key);
      celebrationTitle.textContent = badge.title || "Yeni Rozet";
      celebrationDesc.textContent = badge.description || "";
      celebrationMascotMsg.textContent = badge.mascot_celebration || "";

      celebrationModal.hidden = false;
      if (celebrationCloseBtn) {
        celebrationCloseBtn.focus();
      }

      if (window.lumiApp && window.lumiApp.mascot) {
        window.lumiApp.mascot.setMood("celebrate", badge.mascot_celebration);
      }
    }

    function closeBadgeCelebration() {
      if (!celebrationModal) return;
      celebrationModal.hidden = true;
      isShowingModal = false;
      if (celebrationQueue.length > 0) {
        showNextBadgeCelebration();
      }
    }

    function enqueueBadges(badges) {
      if (!Array.isArray(badges) || badges.length === 0) return;
      badges.forEach((b) => celebrationQueue.push(b));
      showNextBadgeCelebration();
    }

    function renderBadgeGallery(allBadges) {
      if (!badgeGalleryGrid) return;
      badgeGalleryGrid.innerHTML = "";

      const list = Array.isArray(allBadges) ? allBadges : [];
      const earnedCount = list.filter((b) => Boolean(b.earned_at)).length;

      if (badgeSummaryPill) {
        badgeSummaryPill.textContent = `${earnedCount} / ${list.length || 5} Açıldı`;
      }
      if (metricBadgeCount) {
        metricBadgeCount.textContent = `${earnedCount} / ${list.length || 5}`;
      }

      list.forEach((badge) => {
        const isEarned = Boolean(badge.earned_at);
        const tile = document.createElement("div");
        tile.className = `badge-tile ${isEarned ? "is-earned" : "is-locked"}`;

        const iconEl = document.createElement("div");
        iconEl.className = "badge-tile-icon";
        iconEl.setAttribute("aria-hidden", "true");
        iconEl.textContent = getBadgeIcon(badge.icon_key);

        const titleEl = document.createElement("h3");
        titleEl.className = "badge-tile-title";
        titleEl.textContent = badge.title;

        const descEl = document.createElement("p");
        descEl.className = "badge-tile-desc";
        descEl.textContent = badge.description;

        const statusEl = document.createElement("span");
        statusEl.className = "badge-tile-status";
        statusEl.textContent = isEarned ? "Kazanıldı ✨" : "Kilitli";

        tile.append(iconEl, titleEl, descEl, statusEl);
        badgeGalleryGrid.appendChild(tile);
      });
    }

    function createBarCell(labelText, percent, isEnergy = false) {
      const td = document.createElement("td");
      td.className = "trend-bar-cell";

      const labelRow = document.createElement("div");
      labelRow.className = "trend-bar-label";
      const spanVal = document.createElement("span");
      spanVal.textContent = labelText;
      labelRow.appendChild(spanVal);

      const track = document.createElement("div");
      track.className = "trend-bar-track";

      const fill = document.createElement("div");
      fill.className = `trend-bar-fill${isEnergy ? " is-energy" : ""}`;
      const clamped = Math.max(4, Math.min(100, Math.round(percent)));
      fill.style.width = `${percent > 0 ? clamped : 0}%`;

      track.appendChild(fill);
      td.append(labelRow, track);
      return td;
    }

    function renderTrendsTable(rows) {
      if (!trendsTableBody) return;
      trendsTableBody.innerHTML = "";

      if (!Array.isArray(rows) || rows.length === 0) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 6;
        td.textContent =
          "Son 7 güne ait henüz odak oturumu bulunmuyor. İlk oturumunu tamamladığında trendler burada görünecek.";
        tr.appendChild(td);
        trendsTableBody.appendChild(tr);
        return;
      }

      const maxFocusMin = Math.max(
        60,
        ...rows.map((r) => Number(r.total_focus_min) || 0)
      );

      rows.forEach((row) => {
        const tr = document.createElement("tr");

        // 1. Tarih / Gün
        const dateTd = document.createElement("td");
        const dateMain = document.createElement("span");
        dateMain.className = "trend-date-main";
        dateMain.textContent = formatShortDate(row.session_date);
        const daySub = document.createElement("span");
        daySub.className = "trend-day-sub";
        daySub.textContent = localizeDayName(row.day_name);
        dateTd.append(dateMain, daySub);

        // 2. Saat Dilimi
        const slotTd = document.createElement("td");
        const slotPill = document.createElement("span");
        slotPill.className = "trend-slot-pill";
        slotPill.textContent = row.time_slot || "-";
        slotTd.appendChild(slotPill);

        // 3. Odak Süresi (Hafif CSS Progress Bar)
        const focusMin = Number(row.total_focus_min) || 0;
        const sessions = Number(row.total_sessions) || 0;
        const focusTd = createBarCell(
          `${focusMin} dk (${sessions} oturum)`,
          (focusMin / maxFocusMin) * 100,
          false
        );

        // 4. Ort. Enerji & Odak
        const avgEnergy = row.avg_energy != null ? Number(row.avg_energy) : null;
        const avgFocus = row.avg_focus != null ? Number(row.avg_focus) : null;
        const energyText =
          avgEnergy !== null && avgFocus !== null
            ? `Enerji ${avgEnergy.toFixed(1)} · Odak ${avgFocus.toFixed(1)}`
            : avgEnergy !== null
              ? `Enerji ${avgEnergy.toFixed(1)} / 5`
              : "Veri yok";
        const energyPct = avgEnergy !== null ? (avgEnergy / 5) * 100 : 0;
        const energyTd = createBarCell(energyText, energyPct, true);

        // 5. 20-20-20 Göz Molası
        const eyeTd = document.createElement("td");
        eyeTd.textContent = `👀 ${Number(row.total_eye_rests) || 0}`;

        // 6. En İyi Toparlayan Mola
        const breakTd = document.createElement("td");
        if (row.best_recovery_break) {
          const breakPill = document.createElement("span");
          breakPill.className = "trend-break-pill";
          breakPill.textContent = row.best_recovery_break;
          breakTd.appendChild(breakPill);
        } else {
          breakTd.textContent = "—";
        }

        tr.append(dateTd, slotTd, focusTd, energyTd, eyeTd, breakTd);
        trendsTableBody.appendChild(tr);
      });
    }

    function renderSummaryMetrics(rows) {
      const list = Array.isArray(rows) ? rows : [];
      const totalFocus = list.reduce((acc, r) => acc + (Number(r.total_focus_min) || 0), 0);
      const totalSessions = list.reduce((acc, r) => acc + (Number(r.total_sessions) || 0), 0);
      const totalEyes = list.reduce((acc, r) => acc + (Number(r.total_eye_rests) || 0), 0);

      if (metricTotalFocus) metricTotalFocus.textContent = `${totalFocus} dk`;
      if (metricTotalSessions) metricTotalSessions.textContent = String(totalSessions);
      if (metricTotalEyeRests) metricTotalEyeRests.textContent = String(totalEyes);
    }

    async function loadWeeklyTrends() {
      if (trendsStatus) {
        trendsStatus.classList.remove("is-error");
        trendsStatus.textContent = "Haftalık veriler güncelleniyor...";
      }

      try {
        const res = await fetch("/api/trends/weekly");
        if (!res.ok) {
          throw new Error("Haftalık trend verileri alınamadı.");
        }
        const data = await res.json();

        if (insightTextEl) {
          insightTextEl.textContent = data.mascot_insight || "";
        }
        renderSummaryMetrics(data.rows);
        renderBadgeGallery(data.all_badges);
        renderTrendsTable(data.rows);

        if (trendsStatus) {
          trendsStatus.textContent = "";
        }
      } catch (err) {
        if (trendsStatus) {
          trendsStatus.classList.add("is-error");
          trendsStatus.textContent =
            err.message || "Trend verileri yüklenemedi. Veritabanı bağlantısını kontrol edin.";
        }
      }
    }

    // Event Listeners
    tabButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        switchTab(btn.dataset.tab);
      });
    });

    if (refreshBtn) {
      refreshBtn.addEventListener("click", () => {
        loadWeeklyTrends();
      });
    }

    if (celebrationCloseBtn) {
      celebrationCloseBtn.addEventListener("click", closeBadgeCelebration);
    }

    if (celebrationModal) {
      celebrationModal.addEventListener("click", (event) => {
        if (event.target === celebrationModal) {
          closeBadgeCelebration();
        }
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && celebrationModal && !celebrationModal.hidden) {
        closeBadgeCelebration();
      }
    });

    window.addEventListener("lumi:badges-earned", (event) => {
      const badges = event.detail && event.detail.badges;
      enqueueBadges(badges);
      loadWeeklyTrends();
    });

    window.addEventListener("lumi:data-updated", () => {
      const trendsPanel = document.getElementById("trendsTabPanel");
      if (trendsPanel && !trendsPanel.hidden) {
        loadWeeklyTrends();
      }
    });
  });
})();
