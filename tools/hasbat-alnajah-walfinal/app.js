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

  function readAndValidate() {
    const earned = number(fields.earned.value);
    const courseMax = number(fields.courseMax.value);
    const finalMax = number(fields.finalMax.value);
    const pass = number(fields.pass.value);
    const targetText = fields.target.value.trim();
    const target = targetText === "" ? null : number(targetText);
    const required = [fields.earned, fields.courseMax, fields.finalMax, fields.pass];
    if (required.some(input => input.value.trim() === "")) throw new Error("يرجى ملء جميع الحقول المطلوبة.");
    if ([earned, courseMax, finalMax, pass].some(v => !Number.isFinite(v)) || (target !== null && !Number.isFinite(target))) throw new Error("يرجى إدخال أرقام صحيحة.");
    if (courseMax <= 0 || finalMax <= 0) throw new Error("الدرجة الكلية لأعمال السنة والفاينل يجب أن تكون أكبر من صفر.");
    if (earned < 0 || earned > courseMax) throw new Error("درجة أعمال السنة يجب أن تكون بين صفر ودرجتها الكلية.");
    const totalMax = courseMax + finalMax;
    if (pass < 0 || pass > totalMax) throw new Error("درجة النجاح يجب أن تكون بين صفر ومجموع درجات المادة.");
    if (target !== null && (target < 0 || target > totalMax)) throw new Error("الدرجة المستهدفة يجب أن تكون بين صفر ومجموع درجات المادة.");
    if (target !== null && target < pass) throw new Error("الدرجة المستهدفة أقل من درجة النجاح؛ ارفعها أو اترك الحقل فارغاً.");
    return {earned, courseMax, finalMax, pass, target, totalMax};
  }

  function render(data) {
    const {earned, finalMax, pass, target, totalMax} = data;
    const passNeeded = pass - earned;
    const maxPossible = earned + finalMax;
    const minFinal = Math.max(0, passNeeded);
    show("pass-needed", minFinal > finalMax ? "غير ممكن" : fmt(minFinal));
    show("pass-detail", minFinal > finalMax
      ? "حتى الدرجة الكاملة بالفاينل لا تكفي للوصول إلى النجاح."
      : minFinal === 0 ? "درجتك الحالية تحقق حد النجاح بالفعل." : "من أصل " + fmt(finalMax) + " درجة بالفاينل.");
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
        : needed === 0 ? "وصلت إلى الدرجة المستهدفة قبل الفاينل." : "من أصل " + fmt(finalMax) + " درجة بالفاينل.");
    }

    const message = byId("result-message");
    if (maxPossible < pass) {
      message.textContent = "تنبيه: حتى إذا حصلت على الدرجة الكاملة بالفاينل، فلن يصل مجموعك إلى درجة النجاح المدخلة.";
    } else if (earned >= pass) {
      message.textContent = "ممتاز! مجموع أعمال السنة وحده بلغ درجة النجاح التي أدخلتها. راجع تعليمات مادتك للتأكد من شروط اجتياز الفاينل إن وجدت.";
    } else {
      message.textContent = "تقدر تحقق النجاح إذا حصلت على الدرجة المطلوبة أو أكثر في الفاينل.";
    }
    results.hidden = false;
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
  });
})();