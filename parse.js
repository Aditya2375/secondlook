(function (root) {
  var CODES = {
    "1": { label: "Deductible", plain: "The plan applied this to your deductible, so you pay it before the plan starts paying.", todo: "Check the amount against your plan's deductible and how much of it you had already met this year." },
    "2": { label: "Coinsurance", plain: "This is your share of the cost, a percentage of the allowed amount.", todo: "Check the percentage against your plan documents and ask for the allowed amount the percentage was taken from." },
    "3": { label: "Copay", plain: "This is the fixed amount your plan says you pay for this kind of visit.", todo: "Check the copay for that visit type, and whether the visit was billed as a higher level than it was." },
    "4": { label: "Procedure code and modifier do not match", plain: "The billing code and the modifier sent with it do not go together in the payer's rules.", todo: "This is usually a billing error on the provider's side. Ask the provider to review the modifier and rebill, and ask the plan to hold the claim while they do." },
    "5": { label: "Procedure code and place of service do not match", plain: "The place of service on the claim does not fit the code that was billed.", todo: "Ask the provider whether the claim was sent with the wrong place of service, and to correct and resubmit it." },
    "6": { label: "Code does not match patient age", plain: "The payer says this code is not used for someone your age.", todo: "Ask the provider to check the code and the date of birth on the claim." },
    "7": { label: "Code does not match diagnosis", plain: "The diagnosis on the claim does not support the service that was billed.", todo: "Ask the provider to send the full diagnosis list, and ask the plan which diagnosis it would accept for this service." },
    "8": { label: "Diagnosis does not match procedure", plain: "The diagnosis and the procedure do not line up in the payer's rules.", todo: "Ask the provider for the documentation that links the diagnosis to the service." },
    "11": { label: "Diagnosis does not support this procedure", plain: "The plan says the diagnosis on the claim does not justify the procedure.", todo: "Ask for the clinical criteria the plan used, and ask the provider to send supporting notes." },
    "16": { label: "Claim is missing information", plain: "The claim did not have something the payer needed to process it.", todo: "Ask exactly what was missing, in writing. Then get it from the provider and ask for the claim to be reopened rather than refiled from scratch." },
    "18": { label: "Duplicate claim", plain: "The payer says it already has this claim.", todo: "Ask which claim number it matched, and whether the earlier one was paid. If the earlier one was denied, ask for a review of that one instead of a new claim." },
    "22": { label: "Another payer may be responsible", plain: "The plan thinks another insurer covers this first.", todo: "Confirm which plan is primary. If it is this one, send the coordination of benefits details and ask them to reprocess." },
    "27": { label: "Coverage had ended", plain: "The plan says coverage was not active on the date of service.", todo: "Send proof of coverage for that date: your card, the enrollment record, or the payment receipt for that month." },
    "29": { label: "Filed too late", plain: "The payer says the claim arrived after its filing limit.", todo: "Ask for the filing limit in writing and send proof of when the claim was first submitted. If the delay was the plan's or the provider's fault, say so in the appeal." },
    "31": { label: "Patient not identified as a member", plain: "The member ID or name on the claim did not match the plan's records.", todo: "Check the member ID character by character, then ask the provider to refile with the correct one." },
    "45": { label: "Charge above the allowed amount", plain: "The provider billed more than the plan allows. The plan pays its share of the allowed amount, not the billed amount.", todo: "Ask for the allowed amount in writing. You generally owe your cost share of the allowed amount, not the full billed charge." },
    "49": { label: "Not a covered benefit", plain: "The plan says this service is not in your benefit package.", todo: "Ask for the plan section that excludes it, and whether any exception or rider applies." },
    "50": { label: "Not medically necessary", plain: "The plan's reviewer decided the service was not medically necessary for you.", todo: "Ask for the clinical criteria used to decide it was not medically necessary, and the name and credentials of the reviewer. Ask your clinician for notes that answer those criteria, and ask for a peer-to-peer review." },
    "55": { label: "Procedure not primary to diagnosis", plain: "The plan says the procedure is not the main service for that diagnosis.", todo: "Ask the provider to send the notes that show why the procedure was the main service." },
    "96": { label: "Non-covered charge", plain: "The plan has classed this as not covered.", todo: "Ask which plan provision makes it non-covered, in writing." },
    "97": { label: "Included in another service", plain: "The plan says this was already paid as part of another service on the same claim.", todo: "Ask which service it was bundled into and whether the documentation supports separate billing." },
    "109": { label: "Wrong payer", plain: "This payer says the claim does not belong to them.", todo: "Confirm the correct payer for that date of service, then send it there and keep the rejection as proof." },
    "119": { label: "Benefit maximum reached", plain: "You have used up the plan's limit for this benefit.", todo: "Ask for the running total and the date the limit resets, and whether any exception applies." },
    "151": { label: "Too many of the same service", plain: "The plan says the number or frequency of visits is more than it covers.", todo: "Ask for the frequency limit in writing, and ask the clinician to document why more were needed." },
    "197": { label: "Prior authorization was not on file", plain: "The plan says it was never asked to approve this before the care happened.", todo: "Ask for the list of services that need prior authorization, and whether a retrospective review is allowed. For urgent or emergency care, say so plainly in the appeal." },
    "198": { label: "Prior authorization missing for urgent care", plain: "The plan says the urgent service was not authorized in advance.", todo: "Ask for a retrospective review and point out that urgent care often cannot wait for authorization." },
    "204": { label: "Not covered under the current plan", plain: "The plan says this service or drug is not in your current benefit plan.", todo: "Ask which plan document excludes it, and whether a formulary exception or alternative is available." },
    "234": { label: "Not paid separately", plain: "The plan says this is part of another service and is not paid on its own.", todo: "Ask which service it was combined with and whether the notes support separate payment." },
    "B7": { label: "Provider not eligible", plain: "The plan says the provider was not eligible to be paid on that date.", todo: "Ask whether the provider was in network on that date. If you were told they were, send whatever you were given." },
    "M62": { label: "Authorization code missing or invalid", plain: "An authorization code was missing or did not match what the plan has.", todo: "Ask the provider for the authorization number they were given and send it in writing." }
  };

  var CODE_RE = /\b(CO|PR|OA|PI|CR)[\s\-]?([0-9]{1,3}|[A-Z][0-9])\b/gi;
  var BARE_RE = /\bcode\s*#?\s*([0-9]{1,3})\b/gi;
  var DATE_RES = [
    /\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+([0-9]{1,2}),?\s+([0-9]{4})\b/g,
    /\b([0-9]{1,2})\/([0-9]{1,2})\/([0-9]{2,4})\b/g,
    /\b([0-9]{4})-([0-9]{2})-([0-9]{2})\b/g
  ];
  var MONTHS = ["january","february","march","april","may","june","july","august","september","october","november","december"];

  function clean(text) {
    return String(text || "").replace(/\r/g, "").replace(/[ \t]+/g, " ").trim();
  }

  function toDate(m, d, y) {
    var year = Number(y);
    if (year < 100) year += year > 70 ? 1900 : 2000;
    var dt = new Date(Date.UTC(year, Number(m) - 1, Number(d)));
    return isNaN(dt.getTime()) ? null : dt;
  }

  function findDates(text) {
    var found = [];
    var i, m;
    for (i = 0; i < DATE_RES.length; i++) {
      var re = new RegExp(DATE_RES[i].source, "g");
      while ((m = re.exec(text)) !== null) {
        var dt = null;
        if (i === 0) {
          dt = toDate(MONTHS.indexOf(m[1].toLowerCase()) + 1, m[2], m[3]);
        } else if (i === 1) {
          dt = toDate(m[1], m[2], m[3]);
        } else {
          dt = toDate(m[2], m[3], m[1]);
        }
        if (dt) found.push({ at: m.index, iso: dt.toISOString().slice(0, 10), raw: m[0] });
      }
    }
    found.sort(function (a, b) { return a.at - b.at; });
    var seen = {};
    return found.filter(function (f) {
      if (seen[f.iso]) return false;
      seen[f.iso] = true;
      return true;
    });
  }

  function findCodes(text) {
    var out = [];
    var seen = {};
    var m;
    var re = new RegExp(CODE_RE.source, "gi");
    while ((m = re.exec(text)) !== null) {
      var group = m[1].toUpperCase();
      var num = m[2].toUpperCase();
      var key = group + "-" + num;
      if (seen[key]) continue;
      seen[key] = true;
      out.push({ key: key, group: group, code: num });
    }
    var bare = new RegExp(BARE_RE.source, "gi");
    while ((m = bare.exec(text)) !== null) {
      var n = m[1];
      if (seen["CO-" + n] || seen["PR-" + n]) continue;
      seen["CO-" + n] = true;
      out.push({ key: "CO-" + n, group: "CO", code: n });
    }
    return out;
  }

  function findField(text, patterns) {
    for (var i = 0; i < patterns.length; i++) {
      var m = patterns[i].exec(text);
      if (m && m[1]) return clean(m[1]);
    }
    return "";
  }

  function findWindow(text) {
    var m = /(?:appeal|reconsideration|grievance|request for review)[^.]{0,120}?(\d{1,3})\s*(?:calendar\s*)?days/i.exec(text);
    if (m) return { days: Number(m[1]), raw: clean(m[0]) };
    var m2 = /within\s+(\d{1,3})\s*(?:calendar\s*)?days/i.exec(text);
    if (m2) return { days: Number(m2[1]), raw: clean(m2[0]) };
    return null;
  }

  function findAmounts(text) {
    var out = [];
    var re = /\$\s?([0-9][0-9,]*(?:\.[0-9]{2})?)/g;
    var m;
    while ((m = re.exec(text)) !== null) {
      var v = m[1].replace(/,/g, "");
      if (out.indexOf(v) === -1) out.push(v);
    }
    return out;
  }

  function parseLetter(raw) {
    var text = clean(raw);
    var codes = findCodes(text);
    var dates = findDates(text);
    var window = findWindow(text);
    var amounts = findAmounts(text);
    var claim = findField(text, [
      /claim\s*(?:number|no\.?|#|id)\s*[:#]?\s*([A-Z0-9][A-Z0-9-]{3,})/i,
      /claim\s*[:#]\s*([A-Z0-9][A-Z0-9-]{3,})/i
    ]);
    var member = findField(text, [
      /member\s*(?:id|number|no\.?|#)\s*[:#]?\s*([A-Z0-9][A-Z0-9-]{3,})/i
    ]);
    var service = findField(text, [
      /(?:date of service|service date|dos)\s*[:#]?\s*([A-Za-z0-9,\/\- ]{6,24})/i
    ]);
    var plan = findField(text, [
      /(?:health plan|plan name|payer|insurer)\s*[:\-]\s*([A-Za-z0-9&.,'\- ]{3,60})/i
    ]);
    if (!plan) {
      var lines = String(raw || "").split(/\n/);
      for (var i = 0; i < lines.length && i < 6; i++) {
        var line = clean(lines[i]);
        if (line.length >= 4 && line.length <= 60 && /\b(health plan|health insurance|insurance|health)$/i.test(line)) {
          plan = line;
          break;
        }
      }
    }
    return {
      text: text,
      codes: codes,
      dates: dates,
      window: window,
      amounts: amounts,
      claim: claim,
      member: member,
      service: service,
      plan: plan
    };
  }

  function explain(parsed) {
    return parsed.codes.map(function (c) {
      var info = CODES[c.code] || null;
      return {
        key: c.key,
        known: !!info,
        label: info ? info.label : "Code " + c.key,
        plain: info ? info.plain : "This code is not in the list this page carries. Look the number up in the standard claim adjustment reason code list and read your letter's own wording next to it.",
        todo: info ? info.todo : "Ask the plan, in writing, what this code means for your claim and what would make it payable."
      };
    });
  }

  function deadline(parsed, today) {
    var base = today ? new Date(today) : new Date();
    if (!parsed.window) {
      return {
        known: false,
        text: "Your letter does not state a deadline this page can read. Call the number on the letter, ask for the appeal window in writing, and put your request in writing today so the date is on record."
      };
    }
    var last = parsed.dates.length ? parsed.dates[parsed.dates.length - 1] : null;
    if (!last) {
      return {
        known: false,
        text: "The letter gives a " + parsed.window.days + " day window but no date this page can read. Count from the date printed on the letter and send the appeal before it runs out."
      };
    }
    var from = new Date(last.iso + "T00:00:00Z");
    var due = new Date(from.getTime() + parsed.window.days * 86400000);
    var left = Math.ceil((due.getTime() - Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate())) / 86400000);
    return {
      known: true,
      days: parsed.window.days,
      from: last.iso,
      due: due.toISOString().slice(0, 10),
      left: left,
      text: "The letter states a " + parsed.window.days + " day window. Counting from " + last.raw + ", it closes on " + due.toISOString().slice(0, 10) + (left >= 0 ? ", which is " + left + " days from today." : ", which has already passed. Ask for a late appeal to be accepted and explain why it is late.")
    };
  }

  function checklist(parsed) {
    var items = ["Ask for the full claim file, including the codes that were paid and denied on the same claim."];
    var seen = {};
    parsed.codes.forEach(function (c) {
      var info = CODES[c.code];
      if (!info) return;
      if (seen[c.code]) return;
      seen[c.code] = true;
      items.push(info.todo);
    });
    if (parsed.codes.some(function (c) { return c.code === "50" || c.code === "197" || c.code === "198"; })) {
      items.push("Ask for the name and credentials of the reviewer who made the decision.");
      items.push("Ask whether an external review is available if the internal appeal is refused.");
    }
    items.push("Keep a copy of everything you send, with the date it went out.");
    return items;
  }

  function letter(parsed, fields) {
    fields = fields || {};
    var name = fields.name || "[your name]";
    var address = fields.address || "[your address]";
    var today = fields.today || new Date().toISOString().slice(0, 10);
    var plan = fields.plan || parsed.plan || "[plan name]";
    var claim = fields.claim || parsed.claim || "[claim number]";
    var member = fields.member || parsed.member || "[member id]";
    var service = fields.service || parsed.service || "[date of service]";
    var codes = parsed.codes.map(function (c) { return c.key; }).join(", ") || "[codes]";
    var asks = checklist(parsed).map(function (t, i) { return (i + 1) + ". " + t; }).join("\n");
    return [
      name,
      address,
      today,
      "",
      "To: Appeals department, " + plan,
      "",
      "Re: internal appeal of denied claim",
      "Member: " + member,
      "Claim number: " + claim,
      "Date of service: " + service,
      "Denial codes: " + codes,
      "",
      "I am writing to appeal the denial of this claim. I am asking for a full and fair review of the decision, and for the documents the plan relied on.",
      "",
      "What I am asking for:",
      asks,
      "",
      "Please send your decision in writing, with the specific plan provisions and clinical criteria used, and tell me how to ask for an external review if this appeal is refused.",
      "",
      "Thank you,",
      name
    ].join("\n");
  }

  var API = {
    codes: CODES,
    parseLetter: parseLetter,
    explain: explain,
    deadline: deadline,
    checklist: checklist,
    letter: letter
  };

  if (typeof module !== "undefined" && module.exports) module.exports = API;
  root.SecondLook = API;
})(typeof window !== "undefined" ? window : this);
