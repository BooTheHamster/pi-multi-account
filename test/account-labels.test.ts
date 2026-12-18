import assert from "node:assert/strict";
import test from "node:test";
import { accountLabel, normalizeAccountLabels, updateAccountLabels, validAccountLabel } from "../account-labels.ts";

test("account labels accept Unicode and spaces but reject controls and empty values", () => {
	for (const name of ["Personal Plus", "Рабочая команда", "👩‍💻 Team", "漢字"]) assert.equal(validAccountLabel(name), true);
	for (const name of ["", " ", "x\ny", "x\ty", "x\x1b[31m", "x\u202ey", "x".repeat(161)]) assert.equal(validAccountLabel(name), false);
});

test("invalid configured labels fall back without affecting the provider ID", () => {
	const labels = normalizeAccountLabels({ a: "Work", b: "\x1b", c: 42 });
	assert.equal(accountLabel(labels, "a", "original"), "Work");
	assert.equal(accountLabel(labels, "b", "original"), "original");
	assert.equal(accountLabel(labels, "missing"), "missing");
	assert.deepEqual(normalizeAccountLabels([]), {});
});

test("updates preserve unrelated labels, reject malformed storage, and do not mutate inputs", () => {
	const original = { a: "One", unknown: 42 };
	const changed = updateAccountLabels(original, ["a"], "Two");
	assert.deepEqual(changed, { a: "Two", unknown: 42 });
	assert.deepEqual(original, { a: "One", unknown: 42 });
	assert.deepEqual(updateAccountLabels(changed, ["a"]), { unknown: 42 });
	assert.throws(() => updateAccountLabels([], ["a"], "A"));
	assert.deepEqual(updateAccountLabels(undefined, ["__proto__"], "Safe"), { ["__proto__"]: "Safe" });
});
