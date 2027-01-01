(() => {
  "use strict";

  const DAYS = ["السبت", "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
  const STORAGE_KEY = "mihwar-jadwal-derasi";

  const form = document.getElementById("add-form");
  const errorEl = document.getElementById("form-error");
  const grid = document.getElementById("schedule-grid");
  const emptyState = document.getElementById("empty-state");
  const countEl = document.getElementById("schedule-count");
  const clearBtn = document.getElementById("clear-all");
  const printBtn = document.getElementById("print-btn");

  let lessons = loadLessons();

  function loadLessons() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveLessons() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lessons));
  }

  function timeToMinutes(t) {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  }

  function formatTime(t) {
    return t; // already HH:MM
  }

  function render() {
    grid.innerHTML = "";

    if (lessons.length === 0) {
      emptyState.hidden = false;
      countEl.textContent = "لا توجد محاضرات بعد.";
      return;
    }

    emptyState.hidden = true;
    countEl.textContent = lessons.length + " محاضرة مسجلة";

    // Group by day
    const byDay = {};
    DAYS.forEach((_, i) => { byDay[i] = []; });
    lessons.forEach((lesson, idx) => {
      byDay[lesson.day].push({ ...lesson, idx });
    });

    DAYS.forEach((dayName, dayIndex) => {
      const dayLessons = byDay[dayIndex];
      if (dayLessons.length === 0) return;

      // Sort by time
      dayLessons.sort((a, b) => timeToMinutes(a.from) - timeToMinutes(b.from));

      const card = document.createElement("div");
      card.className = "day-card";

      const header = document.createElement("div");
      header.className = "day-header";
      header.innerHTML = `<span>${dayName}</span><span>${dayLessons.length} محاضرة</span>`;
      card.appendChild(header);

      const body = document.createElement("div");
      body.className = "day-body";

      dayLessons.forEach(lesson => {
        const item = document.createElement("div");
        item.className = "lesson";
        item.innerHTML = `
          <div class="lesson-info">
            <div class="lesson-name">${escapeHtml(lesson.name)}</div>
            <div class="lesson-time">${formatTime(lesson.from)} – ${formatTime(lesson.to)}</div>
            ${lesson.note ? `<div class="lesson-note">${escapeHtml(lesson.note)}</div>` : ""}
          </div>
          <button class="lesson-delete" type="button" data-idx="${lesson.idx}" title="حذف" aria-label="حذف المحاضرة">×</button>
        `;
        body.appendChild(item);
      });

      card.appendChild(body);
      grid.appendChild(card);
    });

    // Delete handlers
    grid.querySelectorAll(".lesson-delete").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.idx);
        lessons.splice(idx, 1);
        saveLessons();
        render();
      });
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&")
      .replace(/</g, "<")
      .replace(/>/g, ">")
      .replace(/"/g, """);
  }

  form.addEventListener("submit", e => {
    e.preventDefault();
    errorEl.textContent = "";

    const name = document.getElementById("subject-name").value.trim();
    const day = document.getElementById("subject-day").value;
    const from = document.getElementById("subject-from").value;
    const to = document.getElementById("subject-to").value;
    const note = document.getElementById("subject-note").value.trim();

    if (!name || day === "" || !from || !to) {
      errorEl.textContent = "يرجى ملء جميع الحقول المطلوبة.";
      return;
    }

    if (timeToMinutes(to) <= timeToMinutes(from)) {
      errorEl.textContent = "وقت النهاية يجب أن يكون بعد وقت البداية.";
      return;
    }

    lessons.push({
      name,
      day: Number(day),
      from,
      to,
      note
    });

    saveLessons();
    form.reset();
    render();
  });

  clearBtn.addEventListener("click", () => {
    if (lessons.length === 0) return;
    if (confirm("هل أنت متأكد من مسح كل المحاضرات؟")) {
      lessons = [];
      saveLessons();
      render();
    }
  });

  printBtn.addEventListener("click", () => {
    window.print();
  });

  // Initial render
  render();
})();