(function (root) {
  "use strict";

  var STYLES = [["markdown", "Markdown sections"], ["xml", "XML tags"], ["plain", "Plain paragraph"]];

  function blank() {
    return { role: "", goal: "", context: "", constraints: [], format: "", examples: [], style: "markdown" };
  }
  function s(v, n) { return String(v == null ? "" : v).slice(0, n || 4000); }
  function sanitize(x) {
    var b = blank();
    if (!x || typeof x !== "object") return b;
    b.role = s(x.role, 600); b.goal = s(x.goal, 1500); b.context = s(x.context, 4000); b.format = s(x.format, 1200);
    b.constraints = (Array.isArray(x.constraints) ? x.constraints : []).slice(0, 25).map(function (c) { return s(c, 400); });
    b.examples = (Array.isArray(x.examples) ? x.examples : []).slice(0, 8).map(function (e) { return { input: s(e && e.input, 1500), output: s(e && e.output, 1500) }; });
    b.style = ["markdown", "xml", "plain"].indexOf(x.style) >= 0 ? x.style : "markdown";
    return b;
  }

  function cleanConstraints(p) { return p.constraints.map(function (c) { return c.trim(); }).filter(Boolean); }
  function cleanExamples(p) { return p.examples.filter(function (e) { return e.input.trim() || e.output.trim(); }); }

  function build(p) {
    var cons = cleanConstraints(p), ex = cleanExamples(p);
    var role = p.role.trim(), goal = p.goal.trim(), ctx = p.context.trim(), fmt = p.format.trim();
    var o = [];
    if (p.style === "xml") {
      if (role) o.push("<role>\n" + role + "\n</role>");
      if (goal) o.push("<goal>\n" + goal + "\n</goal>");
      if (ctx) o.push("<context>\n" + ctx + "\n</context>");
      if (cons.length) o.push("<constraints>\n" + cons.map(function (c) { return "- " + c; }).join("\n") + "\n</constraints>");
      if (fmt) o.push("<output_format>\n" + fmt + "\n</output_format>");
      if (ex.length) o.push("<examples>\n" + ex.map(function (e, i) { return "<example id=\"" + (i + 1) + "\">\n<input>" + e.input.trim() + "</input>\n<output>" + e.output.trim() + "</output>\n</example>"; }).join("\n") + "\n</examples>");
      return o.join("\n\n");
    }
    if (p.style === "plain") {
      var sent = [];
      if (role) sent.push(/^you are\b/i.test(role) ? role.replace(/\.?$/, ".") : "You are " + role.replace(/\.?$/, "."));
      if (goal) sent.push("Your goal: " + goal.replace(/\.?$/, "."));
      if (ctx) sent.push("Context: " + ctx.replace(/\.?$/, "."));
      if (cons.length) sent.push("Follow these rules: " + cons.map(function (c) { return c.replace(/\.$/, ""); }).join("; ") + ".");
      if (fmt) sent.push("Respond like this: " + fmt.replace(/\.?$/, "."));
      if (ex.length) sent.push("For example: " + ex.map(function (e) { return "if the input is \"" + e.input.trim() + "\", the output is \"" + e.output.trim() + "\""; }).join("; and ") + ".");
      return sent.join(" ");
    }
    if (role) o.push("# Role\n" + (/^you are\b/i.test(role) ? role : "You are " + role));
    if (goal) o.push("# Goal\n" + goal);
    if (ctx) o.push("# Context\n" + ctx);
    if (cons.length) o.push("# Constraints\n" + cons.map(function (c) { return "- " + c; }).join("\n"));
    if (fmt) o.push("# Output format\n" + fmt);
    if (ex.length) o.push("# Examples\n" + ex.map(function (e, i) { return "Example " + (i + 1) + "\nInput: " + e.input.trim() + "\nOutput: " + e.output.trim(); }).join("\n\n"));
    return o.join("\n\n");
  }

  var VAGUE = /\b(good|nice|great|better|best|proper(ly)?|appropriate(ly)?|interesting|some|stuff|things|etc|whatever|as needed|if possible|try to|a bit|kind of|sort of|relevant|decent|engaging)\b/gi;
  var VERBS = /^(write|draft|summari[sz]e|explain|compare|plan|create|build|list|rewrite|review|analy[sz]e|translate|suggest|generate|extract|classify|outline|help|turn|convert|find|give|make|design|prepare|answer|teach|critique|brainstorm|edit|proofread|ask|run|practice|report|show|tell|rank|pick|choose)\b/i;

  function wc(t) { var m = String(t).trim().match(/\S+/g); return m ? m.length : 0; }
  function clampN(n) { return Math.max(0, Math.min(100, Math.round(n))); }
  function hasNumber(t) { return /\b\d+(\.\d+)?\b|\b(one|two|three|four|five|six|seven|eight|nine|ten)\b/i.test(t); }

  function score(p) {
    var cons = cleanConstraints(p), ex = cleanExamples(p);
    var goal = p.goal.trim(), role = p.role.trim(), ctx = p.context.trim(), fmt = p.format.trim();
    var all = [goal, role, ctx, fmt].concat(cons).join(" ");
    var allNoQuotes = all.replace(/'[^']*'|"[^"]*"/g, " ");
    var tips = [];

    // Clarity: is it clear what to do and what comes back?
    var c = 0, gw = wc(goal);
    if (goal) c += 22;
    if (VERBS.test(goal)) c += 14; else if (goal) tips.push({ area: "clarity", text: "Start the goal with an action verb such as write, summarize, compare or plan." });
    if (gw >= 8 && gw <= 70) c += 14; else if (goal) tips.push({ area: "clarity", text: gw < 8 ? "The goal is very short. Add what the result is for and who will read it." : "The goal is long. Aim for one or two sentences and move detail into context." });
    if (role) c += 12; else tips.push({ area: "clarity", text: "Add a role, such as 'You are a patient math tutor', so the answer has a point of view." });
    if (fmt) c += 18; else tips.push({ area: "clarity", text: "Say what the answer should look like: bullets, a table, a word limit, headings." });
    var vagueList = allNoQuotes.match(VAGUE) || [], vague = vagueList.length;
    c += Math.max(0, 14 - vague * 5);
    if (vague) tips.push({ area: "clarity", text: "Vague words found (" + Array.from(new Set(vagueList.map(function (w) { return w.toLowerCase(); }))).slice(0, 4).join(", ") + "). Replace them with something measurable." });
    var sentences = all.split(/[.!?]+\s/).filter(Boolean), avg = sentences.length ? wc(all) / sentences.length : 0;
    if (avg > 30) { c -= 8; tips.push({ area: "clarity", text: "Some sentences are very long. Split them so each gives one instruction." }); }

    // Specificity: concrete details
    var sp = 0, cw = wc(ctx);
    if (cw >= 25) sp += 30; else if (cw >= 10) sp += 18; else { sp += cw ? 8 : 0; tips.push({ area: "specificity", text: "Add context: who the audience is, what you already know, and why you need this." }); }
    if (hasNumber(goal + " " + fmt + " " + cons.join(" "))) sp += 22; else tips.push({ area: "specificity", text: "Add at least one number, like a word limit, a count of items or a time frame." });
    if (ex.length >= 2) sp += 28; else if (ex.length === 1) { sp += 18; tips.push({ area: "specificity", text: "A second example helps the model see the pattern, not just one case." }); } else tips.push({ area: "specificity", text: "Add an example of an input and the output you want." });
    if (wc(role) >= 6) sp += 10; else if (role) sp += 4;
    if (/\b(audience|readers?|beginners?|experts?|students?|customers?|shoppers?|managers?|child(ren)?|team|learners?|adults?|travell?ers|leads?)\b/i.test(all)) sp += 10; else tips.push({ area: "specificity", text: "Name the audience, such as beginners, busy managers or customers." });

    // Constraints
    var k = 0;
    if (cons.length >= 3) k += 35; else if (cons.length >= 1) { k += 18; tips.push({ area: "constraints", text: "Add more constraints. Three to five is a good range." }); } else tips.push({ area: "constraints", text: "Add constraints: what to include, what to avoid, and how long." });
    if (cons.some(function (x) { return /\b(do not|don't|never|avoid|without|no )\b/i.test(x); })) k += 20; else if (cons.length) tips.push({ area: "constraints", text: "Add at least one 'do not' rule to block the most likely mistake." });
    if (cons.some(function (x) { return /\b(words?|sentences?|bullets?|paragraphs?|characters?|minutes?|items?|lines?)\b/i.test(x) && hasNumber(x); }) || /\b\d+\s*(words?|sentences?|bullets?|paragraphs?|items?)\b/i.test(fmt)) k += 25; else tips.push({ area: "constraints", text: "Set a length limit, such as 'under 150 words' or 'five bullets'." });
    if (cons.some(function (x) { return /\b(tone|voice|style|formal|casual|friendly|plain)\b/i.test(x); }) || /\b(tone|voice|style)\b/i.test(ctx)) k += 10;
    if (cons.some(function (x) { return /\b(if you (are )?(unsure|don't know|cannot)|say so|ask|not sure)\b/i.test(x); })) k += 10; else tips.push({ area: "constraints", text: "Tell it what to do when unsure, such as 'say so instead of guessing'." });

    var clarity = clampN(c), specificity = clampN(sp), constraints = clampN(k);
    var overall = clampN((clarity + specificity + constraints) / 3);
    var label = overall >= 80 ? "Strong" : overall >= 60 ? "Good start" : overall >= 35 ? "Needs detail" : "Just beginning";
    if (!role && !goal && !ctx && !fmt && !cons.length && !ex.length) { clarity = specificity = constraints = overall = 0; label = "Empty"; tips = [{ area: "clarity", text: "Pick a template below, or start with the goal." }]; }
    return { clarity: clarity, specificity: specificity, constraints: constraints, overall: overall, label: label, tips: tips.slice(0, 8) };
  }

  function toMarkdown(p) {
    return "# Prompt\n\n```text\n" + build(p) + "\n```\n\n## Fields\n\n```json prompt-builder\n" + JSON.stringify(p, null, 2) + "\n```\n";
  }
  function fromText(t) {
    t = String(t || "").trim();
    var d;
    if (t.charAt(0) === "{") d = JSON.parse(t);
    else { var m = t.match(/```json prompt-builder\s*\n([\s\S]*?)\n```/); if (!m) throw new Error("No prompt found in that text."); d = JSON.parse(m[1]); }
    if (d && d.format === "prompt-builder" && d.prompt) d = d.prompt;
    return sanitize(d);
  }
  function toJSON(p) { return JSON.stringify({ format: "prompt-builder", version: 1, prompt: p }, null, 2); }

  var api = { STYLES: STYLES, blank: blank, sanitize: sanitize, build: build, score: score, toMarkdown: toMarkdown, toJSON: toJSON, fromText: fromText };
  if (typeof module === "object" && module.exports) module.exports = api;
  root.PromptCore = api;
})(typeof self !== "undefined" ? self : this);
