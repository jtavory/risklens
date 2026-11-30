import test from "node:test";
import assert from "node:assert/strict";
import {
  portfolio,
  simulate,
  eal,
  score,
  layer,
  level,
  mitigation,
} from "../lib/model.mjs";
import { seedData } from "../lib/seed.mjs";
import { mutate } from "../lib/mutations.mjs";
import { csv, registerCSV, reportLines } from "../lib/exports.mjs";
const r = {
  ...seedData().risks[0],
  frequency: 2,
  impact: 1000,
  control: 25,
  likelihood: 5,
  severity: 4,
};
test("Financial and ordinal measures use distinct inputs", () => {
  assert.equal(eal(r), 1500);
  assert.equal(score(r), 15);
  assert.equal(level(r), "Critical");
  assert.deepEqual(portfolio([r]), {
    exposure: 1500,
    baseline: 2000,
    score: 60,
    critical: 1,
    effect: 25,
  });
});
test("Empty portfolios, zero frequency, full control", () => {
  assert.equal(portfolio([]).score, 0);
  assert.equal(simulate([{ ...r, frequency: 0 }], 100).mean, 0);
  assert.equal(simulate([{ ...r, control: 100 }], 100).p99, 0);
});
test("Policy deductible and exhaustion boundaries conserve loss", () => {
  for (const [loss, paid] of [
    [0, 0],
    [100, 0],
    [199, 99],
    [1100, 1000],
    [5000, 1000],
  ])
    assert.deepEqual(layer(loss, { deductible: 100, limit: 1000 }), {
      transferred: paid,
      retained: loss - paid,
    });
});
test("First-year treatment economics, including retention", () => {
  assert.deepEqual(mitigation(r, { cost: 150, reduction: 20 }), {
    saved: 300,
    net: 150,
    roi: 1,
  });
  assert.equal(mitigation(r, { cost: 0, reduction: 0 }).roi, null);
});
for (const stress of [false, true])
  test("Simulated mean reconciles with closed form, stress=" + stress, () => {
    const s = simulate([r], 20000, 42, stress);
    assert.ok(Math.abs(s.mean - 1500) < 45);
    assert.ok(s.p05 <= s.p50 && s.p50 <= s.p95 && s.p95 <= s.p99);
    s.curve.slice(1).forEach((v, i) => {
      assert.ok(v.loss >= s.curve[i].loss);
      assert.ok(v.prob <= s.curve[i].prob);
    });
    assert.equal(s.curve.at(-1).prob, 0);
  });
test("Fixed seed is reproducible and invalid run sizes rejected", () => {
  assert.deepEqual(simulate([r], 100), simulate([r], 100));
  for (const n of [0, 99, 20001, 200.5]) assert.throws(() => simulate([], n));
  assert.throws(() => simulate([], 100, -1));
});
test("Creates, edits and deletes preserve historical assessments", () => {
  const d = seedData();
  mutate(
    d,
    { kind: "risks", op: "create", values: r },
    "2026-11-21",
    () => "test",
  );
  mutate(d, {
    kind: "risks",
    op: "edit",
    id: "R-test",
    values: { ...r, impact: 2000 },
  });
  assert.equal(d.history.at(-2).risk.impact, 1000);
  assert.equal(d.history.at(-1).risk.impact, 2000);
  mutate(d, { kind: "risks", op: "delete", id: "R-test" });
  assert.equal(d.history.at(-1).event, "Deleted");
  assert.equal(d.risks.length, 12);
});
test("Rejects linked deletes and invalid dates, numbers, attributes and relations", () => {
  const d = seedData();
  assert.throws(() => mutate(d, { kind: "risks", op: "delete", id: r.id }));
  for (const values of [
    { due: "2026-02-30" },
    { control: 101 },
    { likelihood: 2.5 },
    { frequency: NaN },
    { name: "  " },
    { category: "Other" },
  ])
    assert.throws(() =>
      mutate(d, { kind: "risks", op: "create", values: { ...r, ...values } }),
    );
  assert.throws(() =>
    mutate(d, {
      kind: "policies",
      op: "create",
      values: { ...d.policies[0], riskId: "missing" },
    }),
  );
});
test("Register CSV quotes input and neutralizes spreadsheet formula prefixes", () => {
  assert.equal(csv([["=1+1", 'a,"b"', -3]]), '\uFEFF"\'=1+1","a,""b""","-3"');
  assert.match(registerCSV([r]), /1500/);
  assert.ok(reportLines(seedData()).some((x) => x.includes("3,172,475")));
});
test("Synthetic seed reconciles to historical exposure and incident totals", () => {
  const d = seedData();
  assert.equal(portfolio(d.risks).exposure, 3172475);
  assert.equal(
    d.incidents.reduce((a, i) => a + i.loss, 0),
    369000,
  );
  assert.equal(d.history.length, 72);
  assert.equal(
    portfolio(d.history.slice(-12).map((h) => h.risk)).exposure,
    3172475,
  );
});
