(function () {
  "use strict";
  var C = window.PromptCore, TPL = window.PromptTemplates;
  var KEY = "prompt-builder-draft-v1", SAVED = "prompt-builder-saved-v1";
  var p = load(), saved = loadSaved(), cat = "All";

  function load() { try { var r = localStorage.getItem(KEY); if (r) return C.sanitize(JSON.parse(r)); } catch (e) { /* ignore */ } return C.blank(); }
  function loadSaved() { try { var r = JSON.parse(localStorage.getItem(SAVED) || "[]"); return Array.isArray(r) ? r.slice(0, 30).map(function (x) { return { title: String(x.title || "Untitled").slice(0, 80), p: C.sanitize(x.p) }; }) : []; } catch (e) { return []; } }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(p)); localStorage.setItem(SAVED, JSON.stringify(saved)); } catch (e) { /* ignore */ } }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function say(m) { $("toast").textContent = m; }

  function fillFields() {
    ["role", "goal", "context", "format"].forEach(function (k) { $(k).value = p[k]; });
    $("style").innerHTML = C.STYLES.map(function (s) { return '<option value="' + s[0] + '"' + (p.style === s[0] ? " selected" : "") + ">" + s[1] + "</option>"; }).join("");
    renderLists();
  }
  function renderLists() {
    $("constraints").innerHTML = p.constraints.map(function (c, i) {
      return '<div class="row"><input type="text" data-c="' + i + '" value="' + esc(c) + '" placeholder="Example: Keep it under 150 words." aria-label="Constraint ' + (i + 1) + '"><button type="button" class="btn small danger" data-del-c="' + i + '">Remove</button></div>';
    }).join("");
    $("examples").innerHTML = p.examples.map(function (e, i) {
      return '<div class="ex"><label>Input<textarea rows="2" data-ei="' + i + '">' + esc(e.input) + '</textarea></label><label>Output<textarea rows="2" data-eo="' + i + '">' + esc(e.output) + '</textarea></label><button type="button" class="btn small danger" data-del-e="' + i + '">Remove</button></div>';
    }).join("");
  }
  function refresh() {
    var s = C.score(p), text = C.build(p);
    $("overall").textContent = s.overall;
    $("overall").className = "big " + (s.overall >= 80 ? "good" : s.overall >= 55 ? "mid" : "low");
    $("label").textContent = s.label;
    $("bars").innerHTML = [["Clarity", s.clarity], ["Specificity", s.specificity], ["Constraints", s.constraints]].map(function (b) {
      return '<div class="bar"><span>' + b[0] + '</span><div class="track"><i style="width:' + b[1] + '%"></i></div><strong>' + b[1] + "</strong></div>";
    }).join("");
    $("tips").innerHTML = s.tips.length ? s.tips.map(function (t) { return "<li><b>" + t.area + "</b> " + esc(t.text) + "</li>"; }).join("") : '<li class="good">No tips. This prompt covers the basics.</li>';
    $("preview").textContent = text || "Your prompt appears here as you type.";
    var words = (text.match(/\S+/g) || []).length;
    $("count").textContent = words + " words · about " + Math.max(0, Math.round(words * 1.3)) + " tokens (rough estimate)";
    persist();
  }

  function renderLib() {
    var cats = ["All"].concat(Array.from(new Set(TPL.map(function (t) { return t.category; }))));
    $("cats").innerHTML = cats.map(function (c) { return '<button type="button" class="chip' + (c === cat ? " on" : "") + '" data-cat="' + c + '">' + c + "</button>"; }).join("");
    $("tpls").innerHTML = TPL.filter(function (t) { return cat === "All" || t.category === cat; }).map(function (t) {
      var sc = C.score(C.sanitize(t.p)).overall;
      return '<button type="button" class="tpl" data-tpl="' + t.id + '"><small>' + t.category + " · score " + sc + "</small><strong>" + esc(t.title) + "</strong><span>" + esc(t.blurb) + "</span></button>";
    }).join("");
    $("mine-wrap").hidden = !saved.length;
    $("mine").innerHTML = saved.map(function (s, i) {
      return '<div class="tpl mine"><button type="button" class="linkish" data-mine="' + i + '"><strong>' + esc(s.title) + '</strong><span>Load</span></button><button type="button" class="link" data-del-mine="' + i + '">Delete</button></div>';
    }).join("");
  }

  function copy(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t);
    return new Promise(function (res, rej) { var a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); res(); } catch (e) { rej(e); } a.remove(); });
  }
  function dl(name, t, mime) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([t], { type: mime })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400); }

  ["role", "goal", "context", "format"].forEach(function (k) { $(k).addEventListener("input", function (e) { p[k] = e.target.value; refresh(); }); });
  $("style").addEventListener("change", function (e) { p.style = e.target.value; refresh(); });
  $("form").addEventListener("input", function (e) {
    var t = e.target;
    if (t.hasAttribute("data-c")) p.constraints[+t.getAttribute("data-c")] = t.value;
    if (t.hasAttribute("data-ei")) p.examples[+t.getAttribute("data-ei")].input = t.value;
    if (t.hasAttribute("data-eo")) p.examples[+t.getAttribute("data-eo")].output = t.value;
    refresh();
  });
  $("form").addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t) return;
    if (t.id === "add-constraint") { p.constraints.push(""); renderLists(); var l = $("constraints").querySelectorAll("input"); if (l.length) l[l.length - 1].focus(); }
    else if (t.id === "add-example") { p.examples.push({ input: "", output: "" }); renderLists(); }
    else if (t.hasAttribute("data-del-c")) { p.constraints.splice(+t.getAttribute("data-del-c"), 1); renderLists(); }
    else if (t.hasAttribute("data-del-e")) { p.examples.splice(+t.getAttribute("data-del-e"), 1); renderLists(); }
    refresh();
  });
  $("copy").addEventListener("click", function () { copy(C.build(p)).then(function () { say("Copied the prompt."); }, function () { say("Copy failed. Select the text and copy it."); }); });
  $("dl-txt").addEventListener("click", function () { dl("prompt.txt", C.build(p) + "\n", "text/plain"); say("Downloaded .txt"); });
  $("dl-md").addEventListener("click", function () { dl("prompt.md", C.toMarkdown(p), "text/markdown"); say("Downloaded .md"); });
  $("dl-json").addEventListener("click", function () { dl("prompt.json", C.toJSON(p), "application/json"); say("Downloaded .json"); });
  $("save").addEventListener("click", function () {
    var title = (p.goal || p.role || "Untitled").trim().replace(/\s+/g, " ").slice(0, 48);
    saved.unshift({ title: title || "Untitled", p: JSON.parse(JSON.stringify(p)) }); saved = saved.slice(0, 30);
    persist(); renderLib(); say("Saved to My prompts.");
  });
  $("clear").addEventListener("click", function () { if (window.confirm("Clear all fields?")) { p = C.blank(); fillFields(); refresh(); say("Cleared."); } });
  $("import-file").addEventListener("change", function (e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    var r = new FileReader(); r.onload = function () { try { p = C.fromText(String(r.result)); fillFields(); refresh(); say("Imported."); } catch (err) { say("Could not import: " + err.message); } }; r.readAsText(f);
  });
  $("cats").addEventListener("click", function (e) { var b = e.target.closest("[data-cat]"); if (b) { cat = b.getAttribute("data-cat"); renderLib(); } });
  document.querySelector(".lib").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-tpl")) {
      var t = TPL.filter(function (x) { return x.id === b.getAttribute("data-tpl"); })[0];
      if (t) { p = C.sanitize(JSON.parse(JSON.stringify(t.p))); fillFields(); refresh(); say("Loaded \"" + t.title + "\"."); window.scrollTo({ top: 0, behavior: "smooth" }); }
    } else if (b.hasAttribute("data-mine")) { p = C.sanitize(saved[+b.getAttribute("data-mine")].p); fillFields(); refresh(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    else if (b.hasAttribute("data-del-mine")) { saved.splice(+b.getAttribute("data-del-mine"), 1); persist(); renderLib(); }
  });

  window.PromptApp = { state: function () { return p; } };
  fillFields(); refresh(); renderLib();
})();
