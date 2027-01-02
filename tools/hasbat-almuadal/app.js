(function () {
  "use strict";

  var STORAGE_KEY = "mihwar-hasbat-almuadal";
  var form = document.getElementById("add-form");
  var errorEl = document.getElementById("form-error");
  var listEl = document.getElementById("course-list");
  var emptyState = document.getElementById("empty-state");
  var listCount = document.getElementById("list-count");
  var resultPanel = document.getElementById("result-panel");
  var gpaValue = document.getElementById("gpa-value");
  var unitsValue = document.getElementById("units-value");
  var coursesValue = document.getElementById("courses-value");
  var gpaNote = document.getElementById("gpa-note");
  var clearBtn = document.getElementById("clear-all");

  var courses = loadCourses();

  function loadCourses() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      return JSON.parse(raw);
    } catch (e) {
      return [];
    }
  }

  function saveCourses() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
    } catch (e) {}
  }

  function makeEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }

  function calcGpa() {
    if (!courses.length) {
      return { gpa: 0, units: 0, count: 0 };
    }
    var totalPoints = 0;
    var totalUnits = 0;
    for (var i = 0; i < courses.length; i++) {
      var c = courses[i];
      totalPoints += c.grade * c.units;
      totalUnits += c.units;
    }
    var gpa = totalUnits > 0 ? totalPoints / totalUnits : 0;
    return { gpa: gpa, units: totalUnits, count: courses.length };
  }

  function gpaMessage(gpa) {
    if (gpa >= 90) return "ممتاز — أداء عالي جداً";
    if (gpa >= 80) return "جيد جداً";
    if (gpa >= 70) return "جيد";
    if (gpa >= 60) return "مقبول";
    if (gpa >= 50) return "ضعيف — يحتاج تحسين";
    return "راسب في المعدل الحالي";
  }

  function render() {
    listEl.innerHTML = "";

    if (!courses.length) {
      emptyState.hidden = false;
      listCount.textContent = "لا توجد مواد بعد.";
      resultPanel.hidden = true;
      return;
    }

    emptyState.hidden = true;
    listCount.textContent = courses.length + " مادة مسجلة";

    var stats = calcGpa();
    resultPanel.hidden = false;
    gpaValue.textContent = stats.gpa.toFixed(2);
    unitsValue.textContent = String(stats.units);
    coursesValue.textContent = String(stats.count);
    gpaNote.textContent = gpaMessage(stats.gpa);

    for (var i = 0; i < courses.length; i++) {
      var c = courses[i];
      var row = makeEl("div", "course-row");

      var info = makeEl("div", "course-info");
      info.appendChild(makeEl("div", "course-name", c.name));
      info.appendChild(makeEl("div", "course-meta", c.grade + " / 100  ·  " + c.units + " وحدة"));
      row.appendChild(info);

      var delBtn = makeEl("button", "course-delete", "×");
      delBtn.type = "button";
      delBtn.setAttribute("data-idx", String(i));
      delBtn.title = "حذف";
      delBtn.setAttribute("aria-label", "حذف المادة");
      row.appendChild(delBtn);

      listEl.appendChild(row);
    }

    var buttons = listEl.querySelectorAll(".course-delete");
    for (var b = 0; b < buttons.length; b++) {
      buttons[b].addEventListener("click", onDelete);
    }
  }

  function onDelete(e) {
    var idx = Number(e.currentTarget.getAttribute("data-idx"));
    if (isNaN(idx) || idx < 0 || idx >= courses.length) return;
    courses.splice(idx, 1);
    saveCourses();
    render();
  }

  function onSubmit(e) {
    e.preventDefault();
    e.stopPropagation();
    errorEl.textContent = "";

    var name = (document.getElementById("course-name").value || "").trim();
    var grade = Number(document.getElementById("course-grade").value);
    var units = Number(document.getElementById("course-units").value);

    if (!name) {
      errorEl.textContent = "يرجى إدخال اسم المادة.";
      return false;
    }
    if (isNaN(grade) || grade < 0 || grade > 100) {
      errorEl.textContent = "الدرجة يجب أن تكون بين 0 و 100.";
      return false;
    }
    if (isNaN(units) || units < 1) {
      errorEl.textContent = "عدد الوحدات غير صحيح.";
      return false;
    }

    courses.push({ name: name, grade: grade, units: units });
    saveCourses();
    form.reset();
    document.getElementById("course-units").value = "3";
    render();
    return false;
  }

  function onClear() {
    if (!courses.length) return;
    if (confirm("هل أنت متأكد من مسح كل المواد؟")) {
      courses = [];
      saveCourses();
      render();
    }
  }

  if (form) form.addEventListener("submit", onSubmit);
  if (clearBtn) clearBtn.addEventListener("click", onClear);

  render();
})();