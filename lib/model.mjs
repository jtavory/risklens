export const categories = [
  "Operational",
  "Financial",
  "Technology",
  "Strategic",
  "Compliance",
];
export const colors = ["#14675e", "#618aa8", "#607568", "#c08e60", "#9093ae"];
export const lifecycle = ["Monitoring", "In progress", "Planned", "Complete"];
export const strategies = ["Reduction", "Avoidance", "Retention", "Transfer"];
export const inherent = (r) => r.likelihood * r.severity;
export const score = (r) => inherent(r) * (1 - r.control / 100);
export const gross = (r) => r.frequency * r.impact;
export const eal = (r) => gross(r) * (1 - r.control / 100);
export const sum = (xs, fn) => xs.reduce((a, x) => a + fn(x), 0);
export const level = (r) =>
  score(r) >= 15
    ? "Critical"
    : score(r) >= 9
      ? "High"
      : score(r) >= 4
        ? "Moderate"
        : "Low";
export function mitigation(r, p) {
  const saved = (eal(r) * p.reduction) / 100,
    net = saved - p.cost;
  return { saved, net, roi: p.cost ? net / p.cost : null };
}
export function layer(loss, p) {
  const transferred = Math.min(Math.max(0, loss - p.deductible), p.limit);
  return { transferred, retained: loss - transferred };
}
export function portfolio(rs) {
  const exposure = sum(rs, eal),
    baseline = sum(rs, gross);
  return {
    exposure,
    baseline,
    score: rs.length ? (sum(rs, score) * 4) / rs.length : 0,
    critical: rs.filter((r) => level(r) === "Critical").length,
    effect: baseline ? (1 - exposure / baseline) * 100 : 0,
  };
}
export function simulate(rs, iterations = 5000, seed = 42, stress = false) {
  if (!Number.isInteger(iterations) || iterations < 100 || iterations > 20000)
    throw Error("Choose 100–20,000 iterations.");
  if (!Number.isInteger(seed) || seed < 0 || seed > 2147483647)
    throw Error("Seed must be an integer from 0 to 2147483647.");
  let state = seed >>> 0;
  const u = () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return (state + 0.5) / 4294967296;
  };
  const totals = [];
  let total = 0;
  for (let i = 0; i < iterations; i++) {
    let x = 0;
    const shock = stress ? (u() < 0.2 ? 2 : 0.75) : 1;
    for (const r of rs) {
      const cutoff = Math.exp(-r.frequency * shock);
      let prod = 1;
      while ((prod *= u()) > cutoff) {
        const z = Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u());
        x += r.impact * (1 - r.control / 100) * Math.exp(0.8 * z - 0.32);
      }
    }
    totals.push(x);
    total += x;
  }
  totals.sort((a, b) => a - b);
  const quantile = (p) => totals[Math.max(0, Math.ceil(p * iterations) - 1)];
  return {
    mean: total / iterations,
    p05: quantile(0.05),
    p50: quantile(0.5),
    p95: quantile(0.95),
    p99: quantile(0.99),
    curve: Array.from({ length: 51 }, (_, i) => {
      const loss = quantile(i / 50);
      let lo = 0,
        hi = iterations;
      while (lo < hi) {
        let mid = (lo + hi) >> 1;
        if (totals[mid] <= loss) lo = mid + 1;
        else hi = mid;
      }
      return { loss, prob: 1 - lo / iterations };
    }),
    iterations,
    seed,
    stress,
  };
}
