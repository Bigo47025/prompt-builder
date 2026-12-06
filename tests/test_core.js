const assert = require("assert");
const C = require("../assets/js/core.js");
const T = require("../assets/js/templates.js");

assert.ok(T.length >= 8, "template library");
T.forEach((t) => {
  const p = C.sanitize(t.p);
  const s = C.score(p);
  assert.ok(s.overall >= 70, t.id + " scores " + s.overall);
  ["markdown", "xml", "plain"].forEach((style) => assert.ok(C.build(Object.assign({}, p, { style })).length > 100, t.id + " " + style));
  assert.deepStrictEqual(C.fromText(C.toMarkdown(p)), p, t.id + " markdown round trip");
  assert.deepStrictEqual(C.fromText(C.toJSON(p)), p, t.id + " json round trip");
});

// a weak prompt scores low and gets tips; adding detail raises the score
const weak = C.score(C.sanitize({ goal: "write something good" }));
assert.ok(weak.overall < 35 && weak.tips.length >= 4, "weak prompt");
const better = C.score(C.sanitize({
  role: "You are a patient math tutor for beginners.", goal: "Explain fractions to a ten-year-old so they can add 1/2 and 1/4.",
  context: "The learner struggles with abstract ideas and likes pizza analogies. They have 15 minutes and no calculator.",
  constraints: ["Use under 120 words.", "Do not use the word 'denominator' without defining it.", "Use a friendly tone.", "If you are unsure, say so."],
  format: "Three short steps, then one practice question.", examples: [{ input: "1/2 + 1/4", output: "Cut a pizza..." }]
}));
assert.ok(better.overall > weak.overall + 40, "better prompt scores higher: " + better.overall);
assert.strictEqual(C.score(C.blank()).label, "Empty");
assert.ok(/<role>/.test(C.build(C.sanitize({ role: "x", style: "xml" }))));
assert.throws(() => C.fromText("nope"));
console.log("test_core.js ok");
