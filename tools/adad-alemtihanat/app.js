(function () {
  "use strict";

  var STORAGE_KEY = "mihwar-adad-alemtihanat";
  var form = document.getElementById("add-form");
  var errorEl = document.getElementById("form-error");
  var listEl = document.getElementById("exam-list");
  var emptyState = document.getElementById("empty-state");
  var countEl = document.getElementById("exam-count");
  var clearBtn = document.getElementById("clear-all");

  var exams = loadExams();
  var timerId = null;

  function loadExams() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      return JSON.parse(raw);
    } catch (e) {
      return [];
    }
  }

  function saveExams() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(exams));
    } catch (e) {}
  }

  function makeEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }

  function getDiff(targetDate) {
    var now = new Date().getTime();
    var target = new Date(targetDate).getTime();
    return target - now;
  }

  function formatCountdown(diffMs) {
    if (diffMs <= 0) {
      return { text: "انتهى", label: "الامتحان فات", status: "passed" };
    }

    var totalMinutes = Math.floor(diffMs / 60000);
    var days = Math.floor(totalMinutes / (60 * 24));
    var hours = Math.floor((totalMinutes % (60 * 24)) / 60);
    var mins = totalMinutes % 60;

    var text = "";
    if (days > 0) {
      text = days + " يوم";
      if (hours > 0) text += " و " + hours + " ساعة";
    } else if (hours > 0) {
      text = hours + " ساعة";
      if (mins > 0) text += " و " + mins + " د";
    } else {
      text = mins + " دقيقة";
    }

    var status = days <= 2 ? "urgent" : "normal";
    return { text: text, label: "متبقي", status: status };
  }

  function formatDisplayDate(iso) {
    try {
      var d = new Date(iso);
      var options = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
      var dateStr = d.toLocaleDateString("ar-IQ", options);
      var hours = String(d.getHours()).padStart(2, "0");
      var mins = String(d.getMinutes()).padStart(2, "0");
      return dateStr + " — " + hours + ":" + mins;
    } catch (e) {
      return iso;
    }
  }

  function render() {
    listEl.innerHTML = "";

    if (!exams || exams.length === 0) {
      emptyState.hidden = false;
      countEl.textContent = "لا توجد امتحانات بعد.";
      return;
    }

    emptyState.hidden = true;
    countEl.textContent = exams.length + " امتحان مسجل";

    // Sort: soonest first
    var sorted = exams.map(function (ex, idx) {
      return { name: ex.name, date: ex.date, note: ex.note || "", idx: idx };
    }).sort(function (a, b) {
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });

    for (var i = 0; i < sorted.length; i++) {
      var item = sorted[i];
      var diff = getDiff(item.date);
      var cd = formatCountdown(diff);

      var card = makeEl("div", "exam-card");
      if (cd.status === "urgent") card.className += " urgent";
      if (cd.status === "passed") card.className += " passed";

      var info = makeEl("div", "exam-info");
      info.appendChild(makeEl("div", "exam-name", item.name));
      info.appendChild(makeEl("div", "exam-date", formatDisplayDate(item.date)));
      if (item.note) {
        info.appendChild(makeEl("div", "exam-note", item.note));
      }
      card.appendChild(info);

      var countdown = makeEl("div", "exam-countdown");
      countdown.appendChild(makeEl("div", "countdown-value", cd.text));
      countdown.appendChild(makeEl("div", "countdown-label", cd.label));
      card.appendChild(countdown);

      var delBtn = makeEl("button", "exam-delete", "×");
      delBtn.type = "button";
      delBtn.setAttribute("data-idx", String(item.idx));
      delBtn.title = "حذف";
      delBtn.setAttribute("aria-label", "حذف الامتحان");
      card.appendChild(delBtn);

      listEl.appendChild(card);
    }

    var buttons = listEl.querySelectorAll(".exam-delete");
    for (var b = 0; b < buttons.length; b++) {
      buttons[b].addEventListener("click", onDelete);
    }
  }

  function onDelete(e) {
    var idx = Number(e.currentTarget.getAttribute("data-idx"));
    if (isNaN(idx) || idx < 0 || idx >= exams.length) return;
    exams.splice(idx, 1);
    saveExams();
    render();
  }

  function onSubmit(e) {
    e.preventDefault();
    e.stopPropagation();
    errorEl.textContent = "";

    var name = (document.getElementById("exam-name").value || "").trim();
    var dateVal = document.getElementById("exam-date").value;
    var timeVal = document.getElementById("exam-time").value || "09:00";
    var note = (document.getElementById("exam-note").value || "").trim();

    if (!name || !dateVal) {
      errorEl.textContent = "يرجى إدخال اسم المادة وتاريخ الامتحان.";
      return false;
    }

    var iso = dateVal + "T" + timeVal + ":00";
    var target = new Date(iso);
    if (isNaN(target.getTime())) {
      errorEl.textContent = "التاريخ أو الوقت غير صحيح.";
      return false;
    }

    exams.push({
      name: name,
      date: target.toISOString(),
      note: note
    });

    saveExams();
    form.reset();
    document.getElementById("exam-time").value = "09:00";
    render();
    return false;
  }

  function onClear() {
    if (!exams || exams.length === 0) return;
    if (confirm("هل أنت متأكد من مسح كل الامتحانات؟")) {
      exams = [];
      saveExams();
      render();
    }
  }

  if (form) form.addEventListener("submit", onSubmit);
  if (clearBtn) clearBtn.addEventListener("click", onClear);

  render();

  // Update countdown every minute
  timerId = setInterval(function () {
    if (exams && exams.length > 0) render();
  }, 60000);
})();