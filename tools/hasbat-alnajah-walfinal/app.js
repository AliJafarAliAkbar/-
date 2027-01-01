(() => {
  "use strict";
  const form = document.getElementById("grade-form");
  const error = document.getElementById("form-error");
  const results = document.getElementById("results");
  const fields = {
    earned: document.getElementById("course-earned"),
    courseMax: document.getElementById("course-max"),
    finalMax: document.getElementById("final-max"),
    pass: document.getElementById("pass-mark"),
    target: document.getElementById("target-mark")
  };
  const byId = id => document.getElementById(id);
  const number = value => Number(value);
  const fmt = value => Number.isInteger(value) ? String(value) : String(Number(value.toFixed(2)));
  const show = (id, value) => { byId(id).textContent = value; };

  // أزرار التوزيعات الشائعة
  const presetButtons = document.querySelectorAll(".preset-btn");
  presetButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const course = btn.dataset.course;
      const final = btn.dataset.final;
      fields.courseMax.value = course;
      fields.finalMax.value = final;

      // تمييز الزر النشط
      presetButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  // تمييز الزر الافتراضي (40/60)
  const defaultPreset = document.querySelector('.preset-btn[data-course="40"]');
  if (defaultPreset) defaultPreset.classList.add("active");

  function readAndValidate() {
    const earned = number(fields.earned.value);
    const courseMax = number(fields.courseMax.value);
    const finalMax = number(fields.finalMax.value);
    const pass = number(fields.pass.value);
    const targetText = fields.target.value.trim();
    const target = targetText === "" ? null : number(targetText);
    const required = [fields.earned, fields.courseMax, fields.finalMax, fields.pass];

    if (required.some(input => input.value.trim() === "")) {
      throw new Error("يرجى ملء جميع الحقول المطلوبة.");
    }
    if ([earned, courseMax, finalMax, pass].some(v => !Number.isFinite(v)) || (target !== null && !Number.isFinite(target))) {
      throw new Error("يرجى إدخال أرقام صحيحة.");
    }
    if (courseMax <= 0 || finalMax <= 0) {
      throw new Error("الدرجة الكلية لأعمال السنة والفاينل يجب أن تكون أكبر من صفر.");
    }
    if (earned < 0 || earned > courseMax) {
      throw new Error("درجة أعمال السنة يجب أن تكون بين صفر ودرجتها الكلية.");
    }
    const totalMax = courseMax + finalMax;
    if (pass < 0 || pass > totalMax) {
      throw new Error("درجة النجاح يجب أن تكون بين صفر ومجموع درجات المادة.");
    }
    if (target !== null && (target < 0 || target > totalMax)) {
      throw new Error("الدرجة المستهدفة يجب أن تكون بين صفر ومجموع درجات المادة.");
    }
    if (target !== null && target < pass) {
      throw new Error("الدرجة المستهدفة أقل من درجة النجاح؛ ارفعها أو اترك الحقل فارغاً.");
    }
    return { earned, courseMax, finalMax, pass, target, totalMax };
  }

  function render(data) {
    const { earned, finalMax, pass, target, totalMax } = data;
    const passNeeded = pass - earned;
    const maxPossible = earned + finalMax;
    const minFinal = Math.max(0, passNeeded);

    show("pass-needed", minFinal > finalMax ? "غير ممكن" : fmt(minFinal));
    show("pass-detail", minFinal > finalMax
      ? "حتى الدرجة الكاملة بالفاينل ما تكفي للنجاح."
      : minFinal === 0
        ? "درجتك الحالية تحقق حد النجاح بالفعل."
        : "من أصل " + fmt(finalMax) + " درجة بالفاينل.");

    show("max-total", fmt(maxPossible) + " / " + fmt(totalMax));

    const targetCard = byId("target-card");
    if (target === null) {
      targetCard.hidden = true;
    } else {
      targetCard.hidden = false;
      const needed = Math.max(0, target - earned);
      show("target-needed", needed > finalMax ? "غير ممكن" : fmt(needed));
      show("target-detail", needed > finalMax
        ? "الدرجة المستهدفة أعلى من أقصى مجموع ممكن."
        : needed === 0
          ? "وصلت إلى الدرجة المستهدفة قبل الفاينل."
          : "من أصل " + fmt(finalMax) + " درجة بالفاينل.");
    }

    const message = byId("result-message");
    if (maxPossible < pass) {
      message.textContent = "تنبيه: حتى لو أخذت الدرجة الكاملة بالفاينل، مجموعك ما راح يوصل درجة النجاح المدخلة.";
    } else if (earned >= pass) {
      message.textContent = "ممتاز! مجموع أعمال السنة وحده بلغ درجة النجاح. راجع تعليمات مادتك إذا كان مطلوب نجاح بالفاينل.";
    } else if (minFinal <= finalMax * 0.5) {
      message.textContent = "وضعك جيد. تقدر تنجح بسهولة إذا ركزت بالفاينل.";
    } else {
      message.textContent = "تقدر تحقق النجاح إذا حصلت على الدرجة المطلوبة أو أكثر بالفاينل.";
    }

    results.hidden = false;
    results.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    error.textContent = "";
    try {
      render(readAndValidate());
    } catch (err) {
      results.hidden = true;
      error.textContent = err.message || "حدث خطأ، تحقق من الدرجات المدخلة.";
    }
  });

  form.addEventListener("reset", () => {
    error.textContent = "";
    results.hidden = true;
    byId("target-card").hidden = false;

    // إعادة تمييز الزر الافتراضي
    presetButtons.forEach(b => b.classList.remove("active"));
    const defaultPreset = document.querySelector('.preset-btn[data-course="40"]');
    if (defaultPreset) defaultPreset.classList.add("active");
  });
})();