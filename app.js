(function () {
  var el = {
    letter: document.getElementById("letter"),
    explain: document.getElementById("explain"),
    sample: document.getElementById("sample"),
    clear: document.getElementById("clear"),
    output: document.getElementById("output"),
    empty: document.getElementById("empty"),
    results: document.getElementById("results"),
    codes: document.getElementById("codes"),
    deadline: document.getElementById("deadline"),
    checklist: document.getElementById("checklist"),
    letterout: document.getElementById("letterout"),
    yourname: document.getElementById("yourname"),
    youraddress: document.getElementById("youraddress"),
    rebuild: document.getElementById("rebuild"),
    copy: document.getElementById("copy"),
    download: document.getElementById("download")
  };

  var parsed = null;

  var SAMPLE = [
    "NORTHFIELD HEALTH PLAN",
    "Explanation of benefits and denial notice",
    "Member ID: M88421",
    "Claim Number: CL-9931",
    "Date of service: 12/04/2026",
    "Denial date: December 18, 2026",
    "Billed amount: $1,240.00",
    "",
    "The service billed on this claim has been denied for the following reasons:",
    "CO-197: Precertification/authorization/notification absent.",
    "CO-50: Non-covered, not deemed a medical necessity by the payer.",
    "",
    "If you disagree with this decision you may appeal within 180 days of the date of this notice.",
    "Send appeals to Northfield Health Plan, Appeals Unit, PO Box 4412."
  ].join("\n");

  function render() {
    var info = window.SecondLook.explain(parsed);
    el.codes.innerHTML = "";
    if (!info.length) {
      var none = document.createElement("li");
      none.textContent = "No denial codes were found in this text. The letter may use words instead of codes; the appeal letter below still works.";
      el.codes.appendChild(none);
    }
    info.forEach(function (item) {
      var li = document.createElement("li");
      var head = document.createElement("div");
      var code = document.createElement("span");
      code.className = "code";
      code.textContent = item.key;
      var label = document.createElement("span");
      label.className = "label";
      label.textContent = item.label;
      head.appendChild(code);
      head.appendChild(label);
      var plain = document.createElement("p");
      plain.textContent = item.plain;
      var todo = document.createElement("p");
      todo.className = "todo";
      todo.textContent = item.todo;
      li.appendChild(head);
      li.appendChild(plain);
      li.appendChild(todo);
      el.codes.appendChild(li);
    });

    el.deadline.textContent = window.SecondLook.deadline(parsed).text;

    el.checklist.innerHTML = "";
    window.SecondLook.checklist(parsed).forEach(function (item) {
      var li = document.createElement("li");
      li.textContent = item;
      el.checklist.appendChild(li);
    });

    rebuild();
    el.empty.hidden = true;
    el.results.hidden = false;
  }

  function rebuild() {
    if (!parsed) return;
    el.letterout.value = window.SecondLook.letter(parsed, {
      name: el.yourname.value.trim(),
      address: el.youraddress.value.trim()
    });
  }

  el.explain.addEventListener("click", function () {
    var text = el.letter.value.trim();
    if (!text) {
      el.letter.focus();
      return;
    }
    parsed = window.SecondLook.parseLetter(text);
    render();
  });

  el.sample.addEventListener("click", function () {
    el.letter.value = SAMPLE;
    parsed = window.SecondLook.parseLetter(SAMPLE);
    render();
  });

  el.clear.addEventListener("click", function () {
    el.letter.value = "";
    parsed = null;
    el.results.hidden = true;
    el.empty.hidden = false;
    el.letter.focus();
  });

  el.rebuild.addEventListener("click", rebuild);
  el.yourname.addEventListener("input", rebuild);
  el.youraddress.addEventListener("input", rebuild);

  el.copy.addEventListener("click", function () {
    var text = el.letterout.value;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        el.copy.textContent = "Copied";
        setTimeout(function () { el.copy.textContent = "Copy letter"; }, 1500);
      });
    } else {
      el.letterout.select();
      document.execCommand("copy");
    }
  });

  function loadFromQuery() {
    var mode = new URLSearchParams(location.search).get("demo");
    if (mode !== "sample" && mode !== "letter") return;
    el.letter.value = SAMPLE;
    parsed = window.SecondLook.parseLetter(SAMPLE);
    if (mode === "letter") {
      el.yourname.value = "A. Kulkarni";
      el.youraddress.value = "Bengaluru, India";
    }
    render();
    window.scrollTo(0, 0);
  }

  el.download.addEventListener("click", function () {
    var blob = new Blob([el.letterout.value], { type: "text/plain" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "appeal-letter.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });
  loadFromQuery();
})();
