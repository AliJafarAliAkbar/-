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
    } catch (e) {
      return [];
    }
  }

  function saveLessons() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lessons));
  }

  function timeToMinutes(t) {
    const parts = t.split(":");
    return Number(parts[0]) * 60 + Number(parts[1]);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&")
      .replace(/</g, "<")
      .replace(/>/g, ">")
      .replace(/"/g, """);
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

    const byDay = {};
    for (let i = 0; i < 7; i++) {
      byDay[i] = [];
    }

    lessons.forEach(function (lesson, idx) {
      byDay[lesson.day].push({
        name: lesson.name,
        day: lesson.day,
        from: lesson.from,
        to: lesson.to,
        note: lesson.note,
        idx: idx
      });
    });

    DAYS.forEach(function (dayName, dayIndex) {
      const dayLessons = byDay[dayIndex];
      if (dayLessons.length === 0) return;

      dayLessons.sort(function (a, b) {
        return timeToMinutes(a.from) - timeToMinutes(b.from);
      });

      const card = document.createElement("div");
      card.className = "day-card";

      const header = document.createElement("div");
      header.className = "day-header";
      header.innerHTML = "<span>" + dayName + "</span><span>" + dayLessons.length + " محاضرة</span>";
      card.appendChild(header);

      const body = document.createElement("div");
      body.className = "day-body";

      dayLessons.forEach(function (lesson) {
        const item = document.createElement("div");
        item.className = "lesson";

        let noteHtml = "";
        if (lesson.note) {
          noteHtml = "<div class=\"lesson-note\">" + escapeHtml(lesson.note) + "</div>";
        }

        item.innerHTML =
          "<div class=\"lesson-info\">" +
            "<div class=\"lesson-name\">" + escapeHtml(lesson.name) + "</div>" +
            "<div class=\"lesson-time\">" + lesson.from + " – " + lesson.to + "</div>" +
            noteHtml +
          "</div>" +
          "<button class=\"lesson-delete\" type=\"button\" data-idx=\"" + lesson.idx + "\" title=\"حذف\" aria-label=\"حذف المحاضرة\">×</button>";

        body.appendChild(item);
      });

      card.appendChild(body);
      grid.appendChild(card);
    });

    grid.querySelectorAll(".lesson-delete").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const idx = Number(btn.getAttribute("data-idx"));
        lessons.splice(idx, 1);
        saveLessons();
        render();
      });
    });
  }

  form.addEventListener("submit", function (e) {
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
      name: name,
      day: Number(day),
      from: from,
      to: to,
      note: note
    });

    saveLessons();
    form.reset();
    render();
  });

  clearBtn.addEventListener("click", function () {
    if (lessons.length === 0) return;
    if (confirm("هل أنت متأكد من مسح كل المحاضرات؟")) {
      lessons = [];
      saveLessons();
      render();
    }
  });

  printBtn.addEventListener("click", function () {
    window.print();
  });

  render();
})();