(function () {
  "use strict";

  var DAYS = ["السبت", "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
  var STORAGE_KEY = "mihwar-jadwal-derasi";

  var form = document.getElementById("add-form");
  var errorEl = document.getElementById("form-error");
  var grid = document.getElementById("schedule-grid");
  var emptyState = document.getElementById("empty-state");
  var countEl = document.getElementById("schedule-count");
  var clearBtn = document.getElementById("clear-all");
  var printBtn = document.getElementById("print-btn");

  var lessons = loadLessons();

  function loadLessons() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      return JSON.parse(raw);
    } catch (e) {
      return [];
    }
  }

  function saveLessons() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lessons));
    } catch (e) {
      // ignore storage errors
    }
  }

  function timeToMinutes(t) {
    if (!t) return 0;
    var parts = t.split(":");
    return Number(parts[0]) * 60 + Number(parts[1] || 0);
  }

  function makeEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }

  function render() {
    grid.innerHTML = "";

    if (!lessons || lessons.length === 0) {
      emptyState.hidden = false;
      countEl.textContent = "لا توجد محاضرات بعد.";
      return;
    }

    emptyState.hidden = true;
    countEl.textContent = lessons.length + " محاضرة مسجلة";

    var byDay = {};
    for (var i = 0; i < 7; i++) byDay[i] = [];

    for (var j = 0; j < lessons.length; j++) {
      var lesson = lessons[j];
      var dayKey = Number(lesson.day);
      if (!byDay[dayKey]) byDay[dayKey] = [];
      byDay[dayKey].push({
        name: lesson.name,
        day: dayKey,
        from: lesson.from,
        to: lesson.to,
        note: lesson.note || "",
        idx: j
      });
    }

    for (var d = 0; d < 7; d++) {
      var dayLessons = byDay[d];
      if (!dayLessons || dayLessons.length === 0) continue;

      dayLessons.sort(function (a, b) {
        return timeToMinutes(a.from) - timeToMinutes(b.from);
      });

      var card = makeEl("div", "day-card");
      var header = makeEl("div", "day-header");
      header.appendChild(makeEl("span", null, DAYS[d]));
      header.appendChild(makeEl("span", null, dayLessons.length + " محاضرة"));
      card.appendChild(header);

      var body = makeEl("div", "day-body");

      for (var k = 0; k < dayLessons.length; k++) {
        var item = dayLessons[k];
        var row = makeEl("div", "lesson");

        var info = makeEl("div", "lesson-info");
        info.appendChild(makeEl("div", "lesson-name", item.name));
        info.appendChild(makeEl("div", "lesson-time", item.from + " – " + item.to));
        if (item.note) {
          info.appendChild(makeEl("div", "lesson-note", item.note));
        }
        row.appendChild(info);

        var delBtn = makeEl("button", "lesson-delete", "×");
        delBtn.type = "button";
        delBtn.setAttribute("data-idx", String(item.idx));
        delBtn.title = "حذف";
        delBtn.setAttribute("aria-label", "حذف المحاضرة");
        row.appendChild(delBtn);

        body.appendChild(row);
      }

      card.appendChild(body);
      grid.appendChild(card);
    }

    var deleteButtons = grid.querySelectorAll(".lesson-delete");
    for (var b = 0; b < deleteButtons.length; b++) {
      deleteButtons[b].addEventListener("click", onDeleteClick);
    }
  }

  function onDeleteClick(e) {
    var idx = Number(e.currentTarget.getAttribute("data-idx"));
    if (isNaN(idx) || idx < 0 || idx >= lessons.length) return;
    lessons.splice(idx, 1);
    saveLessons();
    render();
  }

  function onSubmit(e) {
    e.preventDefault();
    e.stopPropagation();
    errorEl.textContent = "";

    var nameInput = document.getElementById("subject-name");
    var dayInput = document.getElementById("subject-day");
    var fromInput = document.getElementById("subject-from");
    var toInput = document.getElementById("subject-to");
    var noteInput = document.getElementById("subject-note");

    var name = (nameInput.value || "").trim();
    var day = dayInput.value;
    var from = fromInput.value;
    var to = toInput.value;
    var note = (noteInput.value || "").trim();

    if (!name || day === "" || !from || !to) {
      errorEl.textContent = "يرجى ملء جميع الحقول المطلوبة.";
      return false;
    }

    if (timeToMinutes(to) <= timeToMinutes(from)) {
      errorEl.textContent = "وقت النهاية يجب أن يكون بعد وقت البداية.";
      return false;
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
    return false;
  }

  function onClear() {
    if (!lessons || lessons.length === 0) return;
    if (confirm("هل أنت متأكد من مسح كل المحاضرات؟")) {
      lessons = [];
      saveLessons();
      render();
    }
  }

  function onPrint() {
    window.print();
  }

  if (form) {
    form.addEventListener("submit", onSubmit);
  }
  if (clearBtn) {
    clearBtn.addEventListener("click", onClear);
  }
  if (printBtn) {
    printBtn.addEventListener("click", onPrint);
  }

  render();
})();