(function () {
  "use strict";

  var form = document.getElementById("cite-form");
  var errorEl = document.getElementById("form-error");
  var resultPanel = document.getElementById("result-panel");
  var citationOutput = document.getElementById("citation-output");
  var resultStyleLabel = document.getElementById("result-style-label");
  var copyBtn = document.getElementById("copy-btn");
  var copyMsg = document.getElementById("copy-msg");
  var btnApa = document.getElementById("btn-apa");
  var btnIeee = document.getElementById("btn-ieee");

  var currentStyle = "apa";
  var lastCitation = "";

  function setStyle(style) {
    currentStyle = style;
    if (style === "apa") {
      btnApa.className = "style-btn active";
      btnIeee.className = "style-btn";
    } else {
      btnIeee.className = "style-btn active";
      btnApa.className = "style-btn";
    }
  }

  function formatAuthorApa(author) {
    if (!author) return "";
    var parts = author.trim().split(/\s+/);
    if (parts.length === 1) return parts[0];
    var last = parts[parts.length - 1];
    var initials = parts.slice(0, -1).map(function (p) {
      return p.charAt(0).toUpperCase() + ".";
    }).join(" ");
    return last + ", " + initials;
  }

  function buildApa(data) {
    var author = formatAuthorApa(data.author);
    var year = data.year ? "(" + data.year + ")" : "(n.d.)";
    var title = data.title || "";
    var publisher = data.publisher || "";
    var url = data.url || "";

    var parts = [];
    if (author) parts.push(author);
    parts.push(year + ".");

    if (data.type === "article") {
      parts.push(title + ".");
      if (publisher) parts.push(publisher + ".");
    } else if (data.type === "website") {
      parts.push(title + ".");
      if (publisher) parts.push(publisher + ".");
    } else if (data.type === "thesis") {
      parts.push(title + " [Thesis].");
      if (publisher) parts.push(publisher + ".");
    } else {
      // book
      parts.push(title + ".");
      if (publisher) parts.push(publisher + ".");
    }

    if (url) parts.push(url);

    return parts.join(" ");
  }

  function buildIeee(data) {
    var author = data.author || "";
    var title = data.title || "";
    var year = data.year || "n.d.";
    var publisher = data.publisher || "";
    var url = data.url || "";

    var parts = [];
    if (author) parts.push(author + ",");

    if (data.type === "article") {
      parts.push(".\"" + title + ".\"");
      if (publisher) parts.push(publisher + ",");
      parts.push(year + ".");
    } else if (data.type === "website") {
      parts.push(".\"" + title + ".\"");
      if (publisher) parts.push(publisher + ",");
      parts.push(year + ".");
    } else if (data.type === "thesis") {
      parts.push(".\"" + title + ".\" [Thesis],");
      if (publisher) parts.push(publisher + ",");
      parts.push(year + ".");
    } else {
      parts.push(".\"" + title + ".\"");
      if (publisher) parts.push(publisher + ",");
      parts.push(year + ".");
    }

    if (url) parts.push("[Online]. Available: " + url);

    return parts.join(" ");
  }

  function onSubmit(e) {
    e.preventDefault();
    e.stopPropagation();
    errorEl.textContent = "";
    copyMsg.hidden = true;

    var data = {
      type: document.getElementById("source-type").value,
      author: (document.getElementById("author").value || "").trim(),
      title: (document.getElementById("title").value || "").trim(),
      year: (document.getElementById("year").value || "").trim(),
      publisher: (document.getElementById("publisher").value || "").trim(),
      url: (document.getElementById("url").value || "").trim()
    };

    if (!data.title) {
      errorEl.textContent = "يرجى إدخال عنوان المصدر.";
      return false;
    }

    if (currentStyle === "apa") {
      lastCitation = buildApa(data);
      resultStyleLabel.textContent = "بصيغة APA";
    } else {
      lastCitation = buildIeee(data);
      resultStyleLabel.textContent = "بصيغة IEEE";
    }

    citationOutput.textContent = lastCitation;
    resultPanel.hidden = false;
    resultPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    return false;
  }

  function onCopy() {
    if (!lastCitation) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastCitation).then(function () {
        copyMsg.hidden = false;
        setTimeout(function () { copyMsg.hidden = true; }, 2000);
      }).catch(function () {
        fallbackCopy();
      });
    } else {
      fallbackCopy();
    }
  }

  function fallbackCopy() {
    var range = document.createRange();
    range.selectNodeContents(citationOutput);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    try {
      document.execCommand("copy");
      copyMsg.hidden = false;
      setTimeout(function () { copyMsg.hidden = true; }, 2000);
    } catch (e) {}
    sel.removeAllRanges();
  }

  if (btnApa) btnApa.addEventListener("click", function () { setStyle("apa"); });
  if (btnIeee) btnIeee.addEventListener("click", function () { setStyle("ieee"); });
  if (form) form.addEventListener("submit", onSubmit);
  if (copyBtn) copyBtn.addEventListener("click", onCopy);
})();