(function () {
  "use strict";

  var fields = {
    fullName: document.getElementById("full-name"),
    major: document.getElementById("major"),
    university: document.getElementById("university"),
    stage: document.getElementById("stage"),
    phone: document.getElementById("phone"),
    email: document.getElementById("email"),
    summary: document.getElementById("summary"),
    skills: document.getElementById("skills"),
    experience: document.getElementById("experience"),
    languages: document.getElementById("languages")
  };

  var pv = {
    name: document.getElementById("pv-name"),
    major: document.getElementById("pv-major"),
    uni: document.getElementById("pv-uni"),
    contact: document.getElementById("pv-contact"),
    summary: document.getElementById("pv-summary"),
    skills: document.getElementById("pv-skills"),
    experience: document.getElementById("pv-experience"),
    languages: document.getElementById("pv-languages")
  };

  var sec = {
    summary: document.getElementById("sec-summary"),
    skills: document.getElementById("sec-skills"),
    experience: document.getElementById("sec-experience"),
    languages: document.getElementById("sec-languages")
  };

  var printBtn = document.getElementById("print-btn");
  var resetBtn = document.getElementById("reset-btn");

  function val(el) {
    return (el && el.value ? el.value : "").trim();
  }

  function update() {
    var name = val(fields.fullName) || "اسمك هنا";
    var major = val(fields.major);
    var uni = val(fields.university);
    var stage = val(fields.stage);
    var phone = val(fields.phone);
    var email = val(fields.email);
    var summary = val(fields.summary);
    var skills = val(fields.skills);
    var experience = val(fields.experience);
    var languages = val(fields.languages);

    pv.name.textContent = name;
    pv.major.textContent = major || "التخصص";

    var uniLine = [];
    if (uni) uniLine.push(uni);
    if (stage) uniLine.push(stage);
    pv.uni.textContent = uniLine.join(" — ");

    var contactLine = [];
    if (phone) contactLine.push(phone);
    if (email) contactLine.push(email);
    pv.contact.textContent = contactLine.join(" | ");

    if (summary) {
      sec.summary.hidden = false;
      pv.summary.textContent = summary;
    } else {
      sec.summary.hidden = true;
    }

    if (skills) {
      sec.skills.hidden = false;
      pv.skills.textContent = skills;
    } else {
      sec.skills.hidden = true;
    }

    pv.experience.innerHTML = "";
    if (experience) {
      sec.experience.hidden = false;
      var lines = experience.split("\n");
      for (var i = 0; i < lines.length; i++) {
        var line = lines[i].trim();
        if (!line) continue;
        var li = document.createElement("li");
        li.textContent = line;
        pv.experience.appendChild(li);
      }
    } else {
      sec.experience.hidden = true;
    }

    if (languages) {
      sec.languages.hidden = false;
      pv.languages.textContent = languages;
    } else {
      sec.languages.hidden = true;
    }
  }

  var keys = Object.keys(fields);
  for (var i = 0; i < keys.length; i++) {
    var el = fields[keys[i]];
    if (el) {
      el.addEventListener("input", update);
      el.addEventListener("change", update);
    }
  }

  if (printBtn) {
    printBtn.addEventListener("click", function () {
      window.print();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      setTimeout(update, 0);
    });
  }

  update();
})();